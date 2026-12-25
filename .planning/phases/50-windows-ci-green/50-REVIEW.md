---
phase: 50-windows-ci-green
reviewed: 2026-12-25T12:35:48Z
depth: standard
files_reviewed: 32
files_reviewed_list:
  - CHANGELOG.md
  - docs/usage.md
  - hooks/hook-entry.js
  - hooks/hook-entry.ts
  - install/install.test.ts
  - install/user-file.js
  - install/user-file.ts
  - scripts/check-platform-shapes.js
  - scripts/check-platform-shapes.ts
  - scripts/context-io.js
  - scripts/context-io.ts
  - scripts/runnable-ref/claim.js
  - scripts/runnable-ref/claim.ts
  - scripts/runnable-ref/host-protection.js
  - scripts/runnable-ref/host-protection.test.ts
  - scripts/runnable-ref/host-protection.ts
  - scripts/runnable-ref/note-read-sites.test.ts
  - scripts/runnable-ref/note.js
  - scripts/runnable-ref/note.ts
  - scripts/runnable-ref/recover.js
  - scripts/runnable-ref/recover.ts
  - scripts/runnable-ref/run-bounded.js
  - scripts/runnable-ref/run-bounded.test.ts
  - scripts/runnable-ref/run-bounded.ts
  - scripts/runnable-ref/state-check.js
  - scripts/runnable-ref/state-check.ts
  - scripts/runnable-ref/state-roll.js
  - scripts/runnable-ref/state-roll.ts
  - scripts/runnable-ref/trace-render.js
  - scripts/runnable-ref/trace-render.ts
  - scripts/runnable-ref/upstream.js
  - scripts/runnable-ref/upstream.ts
findings:
  critical: 0
  warning: 2
  info: 10
  total: 12
  necessity: 1
status: issues_found
---

# Phase 50: Code Review Report

**Reviewed:** 2026-12-25T12:35:48Z
**Depth:** standard
**Files Reviewed:** 32
**Status:** issues_found

## Summary

This review covers `26d32793..HEAD` (HEAD `ecf2803f`), the changes of plans 50-21 to 50-24. `run-bounded.ts` and `install/user-file.ts` were read in full. In the other files, the changed hunks and the code around them were read. New findings start at CR-01, WR-09 and IN-10.

No Critical finding. The file-id change (W50-T269) is sound in the five places it changed, and no other product code reads `ino` as a plain number. Two Warnings, both about what the shipped text says of `run-bounded`:

- WR-09: in a systemd scope the last line still says `process tree killed` while a process the command started runs on. A nested `run-bounded` is enough to cause it.
- WR-10: three shipped texts say Windows has no stop signal a program can catch. The Node documentation says otherwise for Ctrl-C and for closing the console window.

**The earlier findings, judged from the code**

| Id | Verdict |
|----|---------|
| WR-06 | Fixed for the case it named. On the group route the line is now `process group killed` (`run-bounded.ts:437`, `474-476`), and a `setsid` case pins it (`run-bounded.test.ts:1470`). The scope route has the same fault with another cause: WR-09. |
| WR-07 | Fixed. The unchecked `leftovers` list is gone. `goneWithin` forgets a pid it saw gone, `stopMade` and `endPid` signal only an entry that `stillSame` accepts, and `withStagedStop` tracks only pids that ran as run-bounded exited (`run-bounded.test.ts:99-107`, `646-676`, `1304-1318`). A narrow remainder: IN-11. |
| WR-08 | Fixed. The changelog, `docs/usage.md:38` and the header (97-102) now say that the command ends with run-bounded and that a process it started can keep running. A case measures both. The reason the texts give is wrong: WR-10. |
| WR-01 to WR-05, IN-01 | Judged fixed in the previous review. The code that fixed WR-02 (`treeAfterStop`, `treeGone`) was read again and still does so. The other fixes were not judged again; no changed hunk in this review touches them. |
| IN-02 | Still present: `release.yml:187`. |
| IN-03 | Still present: `ci.yml:196`, `windows-probe.yml:109`. |
| IN-04 | Still present: `run-bounded.test.ts:844`. |
| IN-05 | Still present: `scripts/context-io.ts:5450-5453`. |
| IN-06 | Still present: `run-bounded.ts:446-447`. |
| IN-07 | Still present: `run-bounded.ts:701-713`. |
| IN-08 | Still present: `windows-probe.yml:49`, `130-132`. |
| IN-09 | Still present: `check-platform-shapes.test.ts:1162-1163`, `1254`. |

IN-02, IN-03, IN-08 and IN-09 are in files outside this review's list. Those files were opened only to judge these findings.

**Verified by running (Linux, Node v26.14.0)**

- `tsc` into a scratch folder gave all 13 committed `.js` files of the list, byte for byte.
- WR-09 and IN-10 were reproduced. Every process started for that has ended.

**Not verified**

- Nothing was run on Windows or macOS, and no test suite was run.
- CI and probe run ids come from the repository's records. They were not checked against GitHub.

## Narrative Findings (AI reviewer)

## Warnings

### WR-09: In a systemd scope, `run-bounded` still says "process tree killed" while a process the command started runs on

**Classification:** WARNING
**File:** `scripts/runnable-ref/run-bounded.ts:474-476`, `944-953`, header `65-68`, `73-88` and `92-94`; `CHANGELOG.md:57-64`
**Issue:** On the scope route, `treeGone()` looks only at the run's own scope. A process that moved to another systemd unit and to another process group survives the stop and is not seen. A nested `run-bounded` does exactly this: it starts its command detached and in a scope of its own. Reproduced with a systemd user scope:

```
node run-bounded.js --time 2 -- node run-bounded.js --time 9 -- /usr/bin/sleep 8.471
run-bounded: stopped at time limit 2 s (process tree killed)      exit 124
```

`sleep 8.471` was still running afterwards, in `grugops-bounded-3063675-389f49c3.scope`, the scope of the inner run. As a control, a `setsid` child with no nested run was gone after the stop.

The nesting is not far-fetched. Every role is told to run long commands through `run-bounded`, and a script or test suite run that way can call `run-bounded` itself, as this repository's own tests do.

Three shipped statements are therefore false or incomplete:

- the changelog names "two kinds of process" that can outlive a stop that worked, and neither is this one;
- the header says the line speaks of the tree "only when that is known";
- the header's residuals name no case for the scope route.

In a scope, the inner run's own time and memory limits still end the survivor. Without a scope, the outer stop kills the inner `run-bounded` with SIGKILL, so the inner command runs on with no limit at all. That was reproduced too. The line there says `process group killed`, which is true.

**Fix:** Name what was checked on this route as well, as WR-06 did for the group:

```ts
/** The same in a systemd scope, where only the run's own scope was checked. */
const SCOPE_KILLED = "systemd scope killed";

function killedWords(): string {
  if (route?.kind === "group") return GROUP_KILLED;
  return route?.kind === "scope" ? SCOPE_KILLED : TREE_KILLED;
}
```

`stoppedUnexpectedly` (line 467) builds its own words from the route and needs the same change. So do the test helper `killedWords`, the memory-limit case at `run-bounded.test.ts:450` and `install/install.test.ts:12370-12373`.

If the line must keep its words, correct the changelog and the header instead. For example: "In a systemd scope, a process that moved to another unit, such as the command of a nested `run-bounded`, can also outlive the stop." Either way, record that a nested run off the scope route leaves the inner command with no limit, and add a nested case that pins the chosen words.

### WR-10: Shipped text says Windows has no stop signal a program can catch, but Node delivers Ctrl-C and console close there

**Classification:** WARNING
**File:** `CHANGELOG.md:85-88`, `docs/usage.md:38`, `scripts/runnable-ref/run-bounded.ts:97-98`, against `scripts/runnable-ref/run-bounded.ts:1166-1175`
**Issue:** All three texts say that stopping `run-bounded` from outside on Windows "gives it no chance to run its own stop, because Windows has no stop signal a program can catch". The Node 22 documentation (process, "Signal events") says:

- "`'SIGINT'` from the terminal is supported on all platforms";
- "`'SIGHUP'` is generated on Windows when the console window is closed", with about 10 seconds before Windows ends the program.

Only SIGTERM is never received there. `run-bounded` registers its SIGINT and SIGHUP listeners on every system, with no platform check, and each calls `stopTree()`, which runs `taskkill` on the Windows route. By the code, Ctrl-C in its console therefore does run its own stop.

What is true is narrower: a stop sent by another program, such as `child.kill()` or a host CLI that ends the process, cannot be caught. That is the case the test measures. A Windows user who reads the present text is told that the one outside stop that should clean up does not exist. No run of Ctrl-C on Windows is on record, so the live result is `UNKNOWN - verify`.

**Fix:** Limit the statement in all three places. For example:

```
stopping `run-bounded.js` from another program gives it no chance to run its own stop, because Windows
ends the process at once. (Ctrl-C in its own console does reach it, by the Node documentation; a live
run is `UNKNOWN - verify`.)
```

## Info

### IN-02: The release step name still names only the ubuntu job

**File:** `.github/workflows/release.yml:187`
**Issue:** This earlier finding still holds. The step reads `ci passed on the tagged commit (test (ubuntu-latest) concluded success)`, but the gate requires both legs. A maintainer who sees it red because of Windows is sent to the wrong job.
**Fix:** Rename it to `ci passed on the tagged commit (both test legs concluded success)`.

### IN-03: The explicit reporter list turns off vitest's GitHub annotations

**File:** `.github/workflows/ci.yml:196`, `.github/workflows/windows-probe.yml:109`
**Issue:** This earlier finding still holds. The installed vitest adds its `github-actions` reporter only when no reporter is given (`node_modules/vitest/dist/chunks/coverage.DM_a_rWm.js:456-457`). Both commands pass `--reporter=default --reporter=json`, so a failed test gets no annotation on the run page.
**Fix:** Add `--reporter=github-actions` to both commands, and update the command strings pinned in `scripts/release-workflow.test.ts`.

### IN-04: A two-second wall-clock bound runs on the release-blocking Windows leg

**File:** `scripts/runnable-ref/run-bounded.test.ts:839-844`
**Issue:** This earlier finding still holds; the case is unchanged. `expect(r.ms).toBeLessThan(2000)` covers two Node process starts, so one slow start on a Windows runner turns a required leg red.
**Fix:** Keep two seconds on POSIX, where `LEFTOVER_GRACE_MS` applies, and use a wide bound on Windows, where `run-bounded` looks for no leftovers.

### IN-05: Impossible-state guard: `realPathNative` falls back when `realpathSync.native` is missing

**File:** `scripts/context-io.ts:5450-5453`
**Category:** necessity
**Issue:** This earlier finding still holds; the function is unchanged. `realpathSync.native` exists in every Node version the project supports (`package.json` engines `>=22`), so the fallback should not run. If it did, it would silently bring back the 8.3 short-name mismatch the function was written to remove. This is Info because `engines` is a stated floor, not one this function checks.
**Fix:** `return realpathSync.native(p);`, then regenerate the embeds and the manifest hash.

### IN-06: The comment above the `uncaughtException` handler is false

**File:** `scripts/runnable-ref/run-bounded.ts:446-447`
**Issue:** This earlier finding still holds. The comment says "every binding the handler reads is declared above it". Through `treeAfterStop` and `endScope`, the handler reads `RESULT_READS` (518), `LEFTOVER_GRACE_MS` (728), `LEFTOVER_POLL_MS` (731) and `PROC_PID_RE` (737), all `const` declared below it. Nothing fails today, because these are read only once a child has started. A later edit that trusts the comment could throw inside the handler.
**Fix:** Move those constants above line 448, or say that bindings read only after the spawn may be declared below.

### IN-07: A second `taskkill` overwrites the answer of the one that worked

**File:** `scripts/runnable-ref/run-bounded.ts:701-713`
**Issue:** This earlier finding still holds; the branch is unchanged. If Ctrl-C arrives after the time limit's `taskkill` exited 0 but before the child's exit event is handled, a second `taskkill` finds no such process, and its answer replaces the first. The line then says that the rest of the tree may still run, although it was killed. The error is on the cautious side and the window is short.
**Fix:** Return early in the Windows branch when `taskkillAnswer === null`.

### IN-08: The probe's name filter is described as a substring, but vitest reads it as a regular expression

**File:** `.github/workflows/windows-probe.yml:49`, `.github/workflows/windows-probe.yml:130-132`
**Issue:** This earlier finding still holds. The input is described as "a test name substring", but vitest builds a `RegExp` from `-t`. Many test names here contain parentheses, so a pasted name does not match itself. The probe then refuses the run after the full install and build, with no hint of the cause.
**Fix:** Describe the input as a regular expression in which `(`, `)`, `[`, `.`, `+` and `?` need a backslash, and say so in the refusal text.

### IN-09: The silent-skip census counts a conditional `ctx.skip(condition, reason)` as if it always ended the case

**File:** `scripts/check-platform-shapes.test.ts:1162-1163`, `1254`, limits at `1064-1079`
**Issue:** This earlier finding still holds; the file is unchanged. `isSkipMemberCall` accepts any `.skip(` call, also `ctx.skip(process.platform === "win32", ...)`, which does nothing on other systems. A bare return after such a call, before any `expect`, is not reported, and LIMITS does not name this form.
**Fix:** Count a `.skip(` call for `vacuous-return` only when its first argument is absent, a string or a template. Otherwise add this form to LIMITS.

### IN-10: `setsid` is not the only way out of the process group, but the text names no other

**File:** `CHANGELOG.md:61-63`, `scripts/runnable-ref/run-bounded.ts:86-88`, `92-93`, `126-127`
**Issue:** The changelog says that with no scope the process that can outlive a stop is "one that called `setsid`", and the header says the same. A shell with job control gives each background job a group of its own with `setpgid`, and that job escapes as well. Reproduced with PATH set to an empty folder:

```
run-bounded.js --time 1 -- /bin/bash -c 'set -m; /usr/bin/sleep 9.373 >/dev/null 2>&1 & /usr/bin/sleep 20'
run-bounded: stopped at time limit 1 s (process group killed)      exit 124
```

`sleep 9.373` was still running, in the command's session but in its own group. The last line itself is true; only the explanation is too narrow.
**Fix:** Write "one that left the command's process group, by `setsid` or as a job of a shell with job control".

### IN-11: Two cases track a pid only after the stop that should have ended it

**File:** `scripts/runnable-ref/run-bounded.test.ts:136`, `490`, comment at `628-631`
**Issue:** Both cases run `run-bounded` to its end, then read the pid from a file and call `track(pid)`. By then the process should be gone. If its number was already given to another process, `track` records that stranger, on Linux with the stranger's own start time, and `afterEach` then sends it SIGKILL. The comment says that on Linux "a reused pid is not signalled", which does not hold here. The window is a few milliseconds, and no such failure has been seen. `withStagedStop` avoids this by tracking only pids that ran as run-bounded exited.
**Fix:** Have the process write its start time beside its pid, and track it with that time. Otherwise name this window in the comment.

---

_Reviewed: 2026-12-25T12:35:48Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
