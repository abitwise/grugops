# GSD Debug Knowledge Base

Resolved debug sessions. Used by `gsd-debugger` to surface known-pattern hypotheses at the start of new investigations.

---

## run-bounded-sigterm-race — run-bounded dies by Node's default SIGTERM action when signalled on its first stderr line
- **Date:** 2026-12-20
- **Error patterns:** expected null to be 143, exit code null, signal SIGTERM, SIGTERM on first stderr line, stderr holds only the first line, no `stopped by` line, CI-only flaky, timing race, signal before process.on, default signal disposition, run-bounded, IN-01, systemd scope
- **Root cause(s):** scripts/runnable-ref/run-bounded.ts printed its first stderr line (the limits line) before it registered the SIGINT, SIGTERM and SIGHUP listeners, so a caller that signals as soon as that line appears can land in the gap where Node's default action ends the process at once (exit code null, no `stopped by` line); contributing condition: a schedule in which the parent's kill lands inside the gap, more likely on a busy CI runner
- **Fix:** the first-line say() and the notes loop moved to just after the listener loop, immediately before the spawn; the header contract states the listeners are in place before the first line; a census case pins the order in run-bounded.ts and run-bounded.js; run-bounded.js rebuilt with npm run build (commit 38a2c937; CI run 50633908704, job test (ubuntu-latest) success)
- **Files changed:** scripts/runnable-ref/run-bounded.ts, scripts/runnable-ref/run-bounded.js, scripts/runnable-ref/run-bounded.test.ts
- **Why not caught:** the IN-01 case is a timing test that fails only when the parent's kill lands in the gap, which an idle local machine rarely gives; it passed locally and on CI at 6ba936e9, and no gate checked the structural order (signal listeners before the first observable output)
- **Recurrence guard:** scripts/runnable-ref/run-bounded.test.ts: "the SIGINT, SIGTERM and SIGHUP listeners are registered before the first line is printed, in run-bounded.ts and .js" (census case, red on the old order every time); KB pattern: any process that signals readiness by output must install its signal handlers before that output
---

