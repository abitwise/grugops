---
title: On Windows, an outside stop of run-bounded leaves its command running
created: 2026-12-21
severity: medium
area: scripts/runnable-ref/run-bounded.ts
found_during: phase 50 plan 50-03
---

## What

On POSIX, a SIGINT, SIGTERM or SIGHUP sent to `run-bounded.js` stops the command's process tree, then run-bounded prints `stopped by <SIGNAL> (process tree killed)` and exits 128 plus the signal number.

On Windows, there is no SIGTERM a process can listen for. Node's `subprocess.kill('SIGTERM')` ends the target at once ("the process will always be killed forcefully and abruptly", Node child_process docs; "'SIGTERM' is not supported on Windows, it can be listened on", Node process docs). So run-bounded's listener never runs, and the command it started keeps running until something else ends it. The time limit and the tree kill (`taskkill /T /F` by its absolute path) are not affected: both pass on windows-latest (probe runs 50815650897 and 50817852127).

The two tests `a termination signal to run-bounded stops the child's tree (D-07) > the default route / the no-scope route: SIGTERM kills the child and run-bounded exits 143 with the named last line` skip on win32 with triage ids W50-T184 and W50-T185 (decided by the named human at the 50-03 checkpoint, option option-a).

## Measured

2026-12-25, plan 50-23, windows-probe 51716637629 at e649bb1e (windows-latest), by the case `an outside SIGKILL of run-bounded: what keeps running is what the header says (review WR-08)` in `scripts/runnable-ref/run-bounded.test.ts`:

- The command itself ends with run-bounded. This differs from the words under "What", which stay as they were written. By the libuv source (deps/uv/src/win/process.c in Node v22.24.0), Node puts a child that is not detached in a job object that ends it when its parent exits.
- A detached process that the command started still runs, and the time limit no longer applies to it.

So a watchdog would now have to stop only what the command started. When the watchdog looks, the command may already be gone, so `taskkill /PID <command pid> /T` may find no tree to walk (`UNKNOWN - verify`). This todo stays pending.

## Candidate fix

On Windows, run-bounded starts a small detached watchdog next to the command. The watchdog waits for run-bounded's own pid to end. If run-bounded ended without reaching its own finish (an outside stop), the watchdog runs `taskkill /PID <command pid> /T /F` by its absolute path, then exits.

Risks to settle in a plan: the watchdog is a new process with its own lifecycle and leftover risk; it must not kill a reused pid (compare the command's start time before the kill); it must end when run-bounded ends normally; and it needs its own Windows tests on windows-latest.

## Check

On Windows with Node 22+, in a checkout of the repo:

```
npx vitest run scripts/runnable-ref/run-bounded.test.ts -t "SIGTERM kills the child"
```

Pass, once fixed: the two cases run unskipped on win32 and the child is gone after the outside stop, or the cases are rewritten to assert the watchdog's stop.
