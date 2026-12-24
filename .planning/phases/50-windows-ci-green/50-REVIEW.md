---
phase: 50-windows-ci-green
reviewed: 2026-12-24T21:10:00Z
depth: standard
files_reviewed: 18
files_reviewed_list:
  - .github/workflows/ci.yml
  - .github/workflows/windows-probe.yml
  - CHANGELOG.md
  - install/canonical-path.test.ts
  - install/install.js
  - install/install.test.ts
  - install/install.ts
  - install/mode-census.test.ts
  - scripts/board-read.test.ts
  - scripts/check-foundation-guards.test.ts
  - scripts/check-platform-shapes.test.ts
  - scripts/compactor.test.ts
  - scripts/context-io.test.ts
  - scripts/kit-model.test.ts
  - scripts/release-workflow.test.ts
  - scripts/runnable-ref/run-bounded.js
  - scripts/runnable-ref/run-bounded.test.ts
  - scripts/runnable-ref/run-bounded.ts
findings:
  critical: 0
  warning: 3
  info: 6
  total: 9
  necessity: 0
status: issues_found
---

# Phase 50: Code Review Report

**Reviewed:** 2026-12-24T21:10:00Z
**Depth:** standard
**Files Reviewed:** 18
**Status:** issues_found

## Summary

This review covers `34956c03..HEAD` (HEAD `332a967b`), the changes that close findings of the earlier review. `run-bounded.ts`, `ci.yml` and `windows-probe.yml` were read in full. In the other files, the changed hunks and the code around them were read. New findings start at CR-01, WR-06 and IN-06. IN-03 and IN-04 are earlier findings that still hold.

No Critical finding. Three Warnings:

- WR-06: `run-bounded` can still print `process tree killed` while a descendant runs, and the changelog now says it cannot.
- WR-07: new Windows test cases send SIGKILL to pids after those processes are known to be gone.
- WR-08: three shipped texts state as fact a Windows behaviour that the phase's own test evidence contradicts.

**The earlier findings, judged from the code**

| Id | Verdict |
|----|---------|
| WR-01 | Fixed in `install/install.ts:6210-6213`. The new test says that it proves nothing on Linux or macOS. |
| WR-02 | Fixed for a kill that failed, was refused or timed out. One case remains, with a different cause: WR-06. |
| WR-03 | Fixed. Only the upload step has `continue-on-error`, and a test pins that. |
| WR-04 | Fixed. 240 minutes is above the slowest measured leg (197) and below the release gate's wait (250). |
| WR-05 | Fixed. A missing, excluded or uncollected file is refused, and so is a name filter that ran nothing. |
| IN-01 | Fixed at all six sites it named. |
| IN-02, IN-05 | Not judged: their files (`release.yml`, `scripts/context-io.ts`) are outside this scope. |
| IN-03, IN-04 | Still hold; see below. |

**Verified by running**

- `tsc` into a scratch folder gave the committed `install.js` and `run-bounded.js`, byte for byte.
- On Linux, `run-bounded.js` was run on the scope route and the group route, and on the Windows route with `process.platform` overridden.
- WR-06 and IN-07 were reproduced.

**Not verified**

- Nothing was run on Windows, and no test suite was run.
- CI and probe run ids are quoted from the repository's records. They were not checked against GitHub.

## Narrative Findings (AI reviewer)

## Warnings

### WR-06: `run-bounded` still prints "process tree killed" while a descendant runs, and the changelog says it cannot

**Classification:** WARNING
**File:** `scripts/runnable-ref/run-bounded.ts:930-938`, `scripts/runnable-ref/run-bounded.ts:65-69`, `CHANGELOG.md:57-61`
**Issue:** Off the scope route, `treeGone()` looks only at the command's process group. A descendant that called `setsid` has left the group, so it survives the kill and the check does not see it. Reproduced on Linux with PATH set to an empty folder:

```
run-bounded.js --time 1 -- /bin/sh -c '/usr/bin/setsid /usr/bin/sleep 17.31 >/dev/null 2>&1 & /usr/bin/sleep 20'
run-bounded: stopped at time limit 1 s (process tree killed)      exit 124
```

`sleep 17.31` was still running afterwards. With a systemd scope, the same command left nothing behind.

The file header records this limit (lines 84-85 and 89-90), and also a Windows one: a grandchild whose parent had already ended. But the changelog says the line appears "only when it knows that", and header line 66 says "only when that is known". An agent sees only the last line, not the header. The group route is the only POSIX route on macOS, in containers and on Linux without a user systemd. Tools that start a daemon commonly call `setsid`.

**Fix:** Make the words match what was checked. Keep `process tree killed` for the scope route, where systemd accounts for every process. Elsewhere, name what was seen:

```ts
/** The words for a stop whose result is known, by what the route can see. */
function killedWords(): string {
  if (route?.kind === "group") return "process group killed";
  return TREE_KILLED;
}
```

If the line must stay the same on every route, correct the changelog and header line 66 instead. For example: "It does not see a process that left the command's process group (`setsid`) where no systemd scope is used, or a Windows grandchild whose parent had already ended." Add a test with a `setsid` descendant on the no-scope route that pins the chosen words.

### WR-07: The new Windows cases send SIGKILL to pids after those processes are known to be gone

**Classification:** WARNING
**File:** `scripts/runnable-ref/run-bounded.test.ts:1193`, `1200-1203`, `577-592`, `38-45`
**Issue:** `withStagedStop` calls `track(pid)` for the command and its member. It then ends both and waits until each is gone (`endPid`). Two hooks signal the same numbers again:

- `afterEach` skips a pid only when `start !== null` and the start time differs. `startOf()` reads `/proc`, so off Linux `start` is always null and the kill is always sent.
- `afterAll` sends SIGKILL to every number in `leftovers` with no start-time check on any OS. `track` adds to that list, and the hook runs at the end of the file.

The comment at lines 558-561 says each pid is stopped "only while the start time still matches, so a reused pid is never signalled". That is false on Windows and macOS, and false for `afterAll` everywhere.

Windows can give a freed pid to a new process quickly. The later cases in this file start many processes, so a kill can hit an unrelated process of the same user. On the CI runner that would be an unexplained red on a leg the release now requires. On a developer's machine it could end any program of that user. The `afterAll` list is older than this change, but plan 50-18 added about a dozen such pids on the Windows leg. No such failure has been seen, and how often it could happen is `UNKNOWN - verify`.

**Fix:** Forget a pid once it is seen to be gone, and never signal one that cannot be identified.

```ts
/** `pid` is gone: no later hook may signal that number, which may now be another process's. */
function forget(pid: number): void {
  for (let i = made.length - 1; i >= 0; i--) if (made[i]!.pid === pid) made.splice(i, 1);
  for (let i = leftovers.length - 1; i >= 0; i--) if (leftovers[i] === pid) leftovers.splice(i, 1);
}

async function endPid(pid: number): Promise<void> {
  if (alive(pid)) {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // ended between the look and the signal
    }
  }
  expect(await goneWithin(pid, 5000), `process ${pid} of this case still runs after its cleanup`).toBe(true);
  forget(pid);
}
```

Call `forget` after the other `goneWithin(...)` checks that pass too, and correct the comment at lines 558-561.

### WR-08: Shipped text states as fact that an outside stop on Windows leaves the command running, and the phase's own evidence contradicts it

**Classification:** WARNING
**File:** `CHANGELOG.md:73-76`, `scripts/runnable-ref/run-bounded.ts:93-95`, against `scripts/runnable-ref/run-bounded.test.ts:1045-1051`
**Issue:** The changelog says "stopping `run-bounded.js` from outside leaves its command running". The `run-bounded.ts` header says the same: "nothing stops the tree". `docs/usage.md:38` repeats it (outside this file list).

The test file changed in the same phase says the opposite: "on Windows ... Node ends a child that is not detached when its parent exits (a kill-on-close job object, libuv src/win/process.c; seen in windows-probe run 51623453604)". `run-bounded` starts its Windows command without `detached` (line 1175), so that job object applies however `run-bounded` ends. The likely behaviour is that the command itself ends and processes it started may survive.

`deferred-items.md` (Plan 50-18) already records this doubt as open and `UNKNOWN - verify`. The user-facing text has no such mark, although CLAUDE.md requires unknowns to be marked. A Windows user would look for a leftover command that is probably gone, and would not be told about its children, which may be the real leftovers.

**Fix:** Measure it once on windows-latest: start `run-bounded` around a command with one detached member, end `run-bounded` with `child.kill()`, then check both pids. Then correct all three texts. Until it is measured, for example:

```
known limit remains on Windows: stopping `run-bounded.js` from outside does not run its own stop, so
processes its command started may keep running. Whether the command itself ends is `UNKNOWN - verify`.
```

## Info

### IN-03: The explicit reporter list turns off vitest's GitHub annotations

**File:** `.github/workflows/ci.yml:196`, `.github/workflows/windows-probe.yml:109`
**Issue:** This earlier finding still holds. The installed vitest adds its `github-actions` reporter only when no reporter is given (`node_modules/vitest/dist/chunks/coverage.DM_a_rWm.js:456-457`). Both commands pass `--reporter=default --reporter=json`, so a failed test gets no annotation on the run page.
**Fix:** Add `--reporter=github-actions` to both commands, and update the command strings pinned in `scripts/release-workflow.test.ts`.

### IN-04: A two-second wall-clock bound now runs on the release-blocking Windows leg

**File:** `scripts/runnable-ref/run-bounded.test.ts:695-701`
**Issue:** This earlier finding still holds; the case is unchanged. `expect(r.ms).toBeLessThan(2000)` covers two Node process starts, so one slow start on a Windows runner turns a required leg red.
**Fix:** Keep two seconds on POSIX, where `LEFTOVER_GRACE_MS` applies, and use a wide bound on Windows, where `run-bounded` looks for no leftovers.

### IN-06: The comment above the `uncaughtException` handler is false

**File:** `scripts/runnable-ref/run-bounded.ts:436-438`
**Issue:** The comment says "every binding the handler reads is declared above it". `stoppedUnexpectedly` now calls `treeAfterStop`, which reads `LEFTOVER_GRACE_MS` (713), `LEFTOVER_POLL_MS` (716) and `PROC_PID_RE` (722). `endScope` already read `RESULT_READS` (503). All are `const` declared below the handler. No failure follows today, because these are read only once a child has started, and by then the whole file has run. A later edit that trusts the comment could throw inside the handler, and Node then exits 7 instead of the promised 125.
**Fix:** Move those constants above line 438, or say that bindings read only after the spawn may be declared below.

### IN-07: A second `taskkill` overwrites the answer of the one that worked

**File:** `scripts/runnable-ref/run-bounded.ts:694-696`
**Issue:** `stopTree()` runs once per trigger. If Ctrl-C arrives after the time limit's `taskkill` exited 0 but before the child's exit event is handled, a second `taskkill` finds no such process. Its answer replaces the first. Reproduced on Linux with a stand-in for `taskkill`: the tree was killed, and the line said `the rest of its process tree may still run; taskkill exited 128`. The error is on the cautious side and the window is short.
**Fix:** Return early in the Windows branch when `taskkillAnswer === null`.

### IN-08: The probe's name filter is described as a substring, but vitest reads it as a regular expression

**File:** `.github/workflows/windows-probe.yml:49`, `.github/workflows/windows-probe.yml:110-112`
**Issue:** The input is described as "a test name substring". Vitest builds a `RegExp` from `-t` (`coverage.DM_a_rWm.js:359`). Many test names here contain parentheses, such as `the time limit stops the whole tree (BOUND-01, D-01, D-07)`. Pasted as a filter, that name does not match itself. The new check then refuses the run with "the name filter ran 0 of N tests", after the full install and build and with no hint of the cause.
**Fix:** Describe the input as a regular expression in which `(`, `)`, `[`, `.`, `+` and `?` need a backslash, and say so in the refusal text.

### IN-09: The silent-skip census counts a conditional `ctx.skip(condition, reason)` as if it always ended the case

**File:** `scripts/check-platform-shapes.test.ts:1161-1163`, `1250-1261`, limits at `1064-1079`
**Issue:** `isSkipMemberCall` accepts any `.skip(` call. This phase also uses the form `ctx.skip(process.platform === "win32", ...)`, which does nothing on other systems. A bare return after such a call, before any `expect`, is therefore not reported. The LIMITS list does not name this form. A scan of the tracked test files found no live silent pass of this kind.
**Fix:** Count a `.skip(` call for `vacuous-return` only when its first argument is absent, a string or a template. Otherwise add this form to LIMITS.

---

_Reviewed: 2026-12-24T21:10:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
