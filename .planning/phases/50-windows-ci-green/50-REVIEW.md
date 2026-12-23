---
phase: 50-windows-ci-green
reviewed: 2026-12-23T13:25:00Z
depth: standard
files_reviewed: 111
files_reviewed_list:
  - .github/workflows/ci.yml
  - .github/workflows/release.yml
  - .github/workflows/windows-probe.yml
  - CHANGELOG.md
  - CONTRIBUTING.md
  - docs/usage.md
  - hooks/admission-guard.test.ts
  - hooks/hook-entry.js
  - hooks/hook-entry.ts
  - install/agents-record.test.ts
  - install/claude-version-doctor.test.ts
  - install/closing-claims.test.ts
  - install/host-entries.test.ts
  - install/install.js
  - install/install.test.ts
  - install/install.ts
  - install/installer-cross-version.test.ts
  - install/installer-kit-home.test.ts
  - install/installer-marker-retention.test.ts
  - install/installer-never-installed.test.ts
  - install/installer-paths.test-support.ts
  - install/installer-prune.test.ts
  - install/installer-special-files.test.ts
  - install/installer-write-set.test.ts
  - install/kit-plan-limits.test.ts
  - install/kit-route.test.ts
  - install/launcher.test.ts
  - install/ledger.test.ts
  - install/marker-binding.test.ts
  - install/message-references.test.ts
  - install/migrate-v3-context.test.ts
  - install/migrate-v3-hazards.test.ts
  - install/migrate-v3-rollback.test.ts
  - install/migrate-v3-states.test.ts
  - install/npx-mode.test.ts
  - install/opencode-permission.test.ts
  - install/packed-install.test.ts
  - install/path-spelling-census.test.ts
  - install/pre-v3-layout.test.ts
  - install/record-truth.test.ts
  - install/skills-doctor.test.ts
  - install/target-rules.test.ts
  - install/uninstall-removal.test.ts
  - install/uninstall.js
  - install/uninstall.ts
  - install/user-file.js
  - install/user-file.ts
  - scripts/adapters-freshness.test.ts
  - scripts/admission-server.test.ts
  - scripts/board-dashboard.js
  - scripts/board-dashboard.ts
  - scripts/board-read.test.ts
  - scripts/board-watch-live.test.ts
  - scripts/board-watch.test.ts
  - scripts/check-diff-disposition.test.ts
  - scripts/check-nul-bytes.test.ts
  - scripts/check-platform-shapes.test.ts
  - scripts/check-role-rules.test.ts
  - scripts/claim.test.ts
  - scripts/context-io.js
  - scripts/context-io.test.ts
  - scripts/context-io.ts
  - scripts/frontmatter.test.ts
  - scripts/generate-role-adapters.test.ts
  - scripts/generate-runnable-embeds.js
  - scripts/generate-runnable-embeds.ts
  - scripts/kit-model.test.ts
  - scripts/nonblocking-reader-parity.test.ts
  - scripts/release-ci-gate.js
  - scripts/release-ci-gate.test.ts
  - scripts/release-ci-gate.ts
  - scripts/release-workflow.test.ts
  - scripts/runnable-ref/claim-read-sites.test.ts
  - scripts/runnable-ref/claim.js
  - scripts/runnable-ref/claim.test.ts
  - scripts/runnable-ref/claim.ts
  - scripts/runnable-ref/host-protection.test.ts
  - scripts/runnable-ref/note-read-sites.test.ts
  - scripts/runnable-ref/note.js
  - scripts/runnable-ref/note.test.ts
  - scripts/runnable-ref/note.ts
  - scripts/runnable-ref/read-sites.test.ts
  - scripts/runnable-ref/recover.js
  - scripts/runnable-ref/recover.test.ts
  - scripts/runnable-ref/recover.ts
  - scripts/runnable-ref/run-bounded.js
  - scripts/runnable-ref/run-bounded.test.ts
  - scripts/runnable-ref/run-bounded.ts
  - scripts/runnable-ref/runnable-exit-contract.test.ts
  - scripts/runnable-ref/state-check.js
  - scripts/runnable-ref/state-check.test.ts
  - scripts/runnable-ref/state-check.ts
  - scripts/runnable-ref/state-roll.js
  - scripts/runnable-ref/state-roll.test.ts
  - scripts/runnable-ref/state-roll.ts
  - scripts/runnable-ref/trace-render.js
  - scripts/runnable-ref/trace-render.test.ts
  - scripts/runnable-ref/trace-render.ts
  - scripts/runnable-ref/upstream-fixture.test-support.ts
  - scripts/runnable-ref/upstream.js
  - scripts/runnable-ref/upstream.test.ts
  - scripts/runnable-ref/upstream.ts
  - scripts/skill-twins-freshness.test.ts
  - scripts/skills-kit-text.test.ts
  - scripts/trace-freshness.test.ts
  - scripts/upstream-git.js
  - scripts/upstream-git.test.ts
  - scripts/upstream-git.ts
  - scripts/upstream-model.test.ts
  - scripts/validate-read-sites.test.ts
  - scripts/validate.test.ts
findings:
  critical: 0
  warning: 5
  info: 5
  total: 10
  necessity: 1
status: issues_found
---

# Phase 50: Code Review Report

**Reviewed:** 2026-12-23T13:25:00Z
**Depth:** standard
**Files Reviewed:** 111
**Status:** issues_found

## Summary

First review of the phase, over `10c7af8e..HEAD` (HEAD `d08f96bb`). For the large files the review read the changed hunks and the code around them, not every line. Each `.js` beside a `.ts` was treated as its committed build and is not reported twice.

No Critical finding. Two of the phase's Windows product fixes are half done, and those matter most to users:

- WR-01: the installer still has the non-ASCII path fault in its second directory copy.
- WR-02: `run-bounded.js` still says the process tree was killed when the kill failed.

Two more findings can cost a release a rerun of a leg measured at up to 197 minutes (WR-03, WR-04). One lets the probe report green for a file it never ran (WR-05).

**The tests.** The review looked for assertions weakened to get green on Windows, skips wider than their reason, cases that pass without asserting, and helpers that hide a product fault. It found no weakened assertion that hides a product fault. Changed expectations moved to the product's own canonical spelling, or accept the host's separator for the same path. A cross-check of the Windows-only skips against the baseline failures found 47 tests that failed before and are skipped now. Each reads as an operating-system limit (FIFOs, mode bits, forbidden file names, stop signals, a POSIX `/` root). Five older cases can still pass without asserting (IN-01).

**The six `skip-census` tags are all true.** `install/ledger.test.ts` (two), `install/installer-prune.test.ts`, `scripts/frontmatter.test.ts` and the first in `scripts/runnable-ref/state-check.test.ts` assert the case's own behaviour before the return. The `asserted-arm` tag in `state-check.test.ts` asserts exit 2, empty stdout and the could-not-run line.

**Verified by running or reading a source outside the diff**

- WR-02 was reproduced on Linux with `process.platform` overridden to `win32`. It was not run on Windows.
- WR-05 was reproduced with the repository's vitest 4.1.8.
- WR-01's mechanism was read in the Node v22.24.0 source.
- The sha256 of `scripts/context-io.js` matches the value in `hooks/hook-entry.ts`.

**Not verified**

- Nothing was run on Windows, and the full suite was not run.
- The green closing run 51307278980 and its counts come from `50-TRIAGE.md`; they were not checked against GitHub.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: The installer's adapter render still has the non-ASCII Windows copy fault that the phase fixed for the kit copy

**Classification:** WARNING
**File:** `install/install.ts:6205-6209`
**Issue:** The phase added `filter: () => true` to the kit copy at line 5808. Without a filter, Node 22 copies a directory in C++ and passes the UTF-8 path to `std::filesystem` as a narrow string, which Windows reads in the ANSI code page. The recursive `cpSync` in `renderAdaptersInMirror` has no filter and the same fault. The line itself is older than the phase.

`deferred-items.md` records this call, but names only a kit checkout with a non-ASCII path as the trigger. The destination has the same problem and is the common case. `dir` comes from `mkdtempSync(join(tmpdir(), ...))`, and on Windows the temporary folder normally sits under the user profile.

Trigger: a Windows user on Node 22 whose profile folder is `C:\Users\José` runs `install --claude`. The kit copy now works. The render's sources then go to a wrongly spelled path, or the copy throws, and the render is refused. The installer fails closed: it writes no role agent file for Claude Code, Codex CLI or any other chosen host, and the run ends incomplete. No user content is lost. Pointing `TEMP` at an ASCII folder should avoid it.

The changelog line "it copies the kit to a folder with a non-ASCII name" is true, but such a user still cannot complete the install. No test covers a non-ASCII temporary folder.

This is a Warning and not Critical because it fails closed, with a message and a workaround, and because it was not reproduced on Windows.
**Fix:** Add the same filter, and a test that runs the install with `TEMP`, `TMP` and `TMPDIR` under a folder such as `tmp é`. `scripts/adapters-freshness.ts` has the same unfiltered call, for development and CI only.

```ts
for (const rel of GENERATOR_KIT_SOURCES) {
  // The filter keeps cpSync on Node's JS directory walk; see the kit copy (W50-T005).
  cpSync(join(GRUGOPS_SRC, ...rel.split("/")), join(dir, ...rel.split("/")), {
    recursive: true,
    filter: () => true,
  });
}
```

### WR-02: `run-bounded` prints "process tree killed" when the Windows kill failed

**Classification:** WARNING
**File:** `scripts/runnable-ref/run-bounded.ts:657-669`, `1063-1071`, `1099-1105`
**Issue:** `stopTree()` ignores the result of `taskkill`. If the child never exits, the `REAP_GRACE_MS` timer calls `finishTime()`, which always prints `stopped at time limit N s (process tree killed)`. The comment above `TASKKILL_EXE` names this false line as the original failure. The phase removed one cause, the PATH lookup, and left the false claim for every other cause: `taskkill` refused on an elevated child, its 10-second timeout, or a wrong `SystemRoot`.

Reproduced on Linux with `process.platform` overridden to `win32` and `SystemRoot` set to a folder that does not exist: `--time 1 -- /usr/bin/sleep 25` ended after 6 s with exit 124 and "process tree killed", while the `sleep` was still running.

An agent that reads the line treats the command as stopped and may start it again beside the first one.
**Fix:** Record whether the kill worked, and print a different last line when it did not or when the reap grace ran out. Keep exit 124. Update the list of last lines in the file header, and add a test for the failed kill.

```ts
let stopFailed = false;
// in stopTree(), windows route:
const r = nodeChild.spawnSync(TASKKILL_EXE, ["/PID", String(pid), "/T", "/F"], { /* as now */ });
if (r.error !== undefined || r.status !== 0) stopFailed = true;

function finishTime(): never {
  const tree = stopFailed || !childReaped
    ? `the process tree may still run, pid ${child?.pid ?? "unknown"}`
    : "process tree killed";
  return finish(`stopped at time limit ${seconds} s (${tree})`, RUN_BOUNDED_EXIT.time);
}
```

`finishSignal()` needs the same change. On the scope route `finishTime()` is also reached after a reaped child, which this keeps as it is.

### WR-03: A failed artifact upload turns a release-blocking test leg red

**Classification:** WARNING
**File:** `.github/workflows/ci.yml:199-206`
**Issue:** The comment says "This step adds no check to either leg". It does: the upload step has no `continue-on-error`, so an artifact service error or a used-up storage quota fails the `test` job. Both legs are now required, so the release gate then reads red CI on a commit whose tests all passed. A Windows rerun takes up to 197 minutes by the phase's own measurement. On ubuntu the failure also skips the next step, the freshness and repository gates. `if-no-files-found: warn` covers only a missing file.
**Fix:** Nothing later in the job reads the report, so the step can be informational.

```yaml
      - name: Upload the vitest report (every leg)
        if: always()
        continue-on-error: true
        uses: actions/upload-artifact@v4
```

### WR-04: The `test` job has no `timeout-minutes`, and a release now waits on its Windows leg

**Classification:** WARNING
**File:** `.github/workflows/ci.yml:38-44`
**Issue:** The missing timeout is older than the phase, but its effect is new. If the Windows leg hangs, the job runs to GitHub's 360-minute default. The release gate gives up at 250 minutes, so it reports a timeout while the hung job holds its runner for almost two hours more. Several suites now carry per-test bounds of several minutes and start child processes with synchronous calls, which vitest's timer cannot stop. A job bound is therefore the only real stop.
**Fix:** Set a bound above the slowest measured leg (196m58s) and below the gate's wait, for example:

```yaml
  test:
    name: test (${{ matrix.os }})
    runs-on: ${{ matrix.os }}
    timeout-minutes: 240
```

The `gates` and `publish` jobs in `release.yml` also have no timeout (pre-existing).

### WR-05: The Windows probe is green for a file or test name that does not exist

**Classification:** WARNING
**File:** `.github/workflows/windows-probe.yml:87-97`
**Issue:** The loop checks the shape of each path, not that the file exists. Vitest treats positional arguments as filters and drops one that matches nothing, as long as another matches. Both cases were run with the repository's vitest 4.1.8:

- `scripts/upstream-model.test.ts scripts/no-such-file.test.ts` ran one file, did not mention the other, and exited 0.
- `-t "zzz no such name"` skipped all 256 tests and exited 0.

The workflow header says the run proves that "the named test files ... pass or fail". One misspelled path among several gives a green run that never tested that file. A path under `scripts/e2e/` is dropped the same way by the `--exclude`.
**Fix:** Refuse a missing or excluded file in the loop, and fail when a name filter ran nothing.

```bash
            if [ ! -f "$f" ]; then
              echo "refused: $f does not exist at this commit"
              exit 2
            fi
            case "$f" in *scripts/e2e/*) echo "refused: $f is in the excluded e2e lane"; exit 2;; esac
```

After vitest, when `NAME_FILTER` is set, read `numPassedTests + numFailedTests` from `vitest-report.json` and exit 2 when it is 0.

## Info

### IN-01: Five cases can still pass without asserting, and the census cannot see them

**File:** `install/canonical-path.test.ts:271,276,282,289`, `scripts/check-foundation-guards.test.ts:16254`
**Issue:** The four `isOwnLink` cases do `if (own === null) return;` (or `rel`) when the host refused a symbolic link. The skip row is printed by a helper at collection time, so the census finds no print beside the return. The fifth returns when a mode-000 directory is still readable. The census header states this limit ("a bare return with no printed row and no platform condition is not caught"), but the live sites are not listed anywhere. The four link cases do run on `windows-latest` today, by the phase's log check, so this affects root shells and developer machines without the link privilege. Both files are outside the phase's changed set. In a changed file, `scripts/board-read.test.ts:903` returns silently as root, while its sibling cases use `it.skipIf(IS_ROOT)`.
**Fix:** Replace each bare return with `ctx.skip("W50-T...: <reason>")`, and use `it.skipIf(IS_ROOT)` at `board-read.test.ts:902`.

### IN-02: The release step name still names only the ubuntu job

**File:** `.github/workflows/release.yml:187`
**Issue:** The step reads `ci passed on the tagged commit (test (ubuntu-latest) concluded success)`, but the gate now requires both legs. A maintainer who sees this step red because of Windows is told to look at the wrong job. No test checks the name.
**Fix:** Rename it to `ci passed on the tagged commit (both test legs concluded success)`.

### IN-03: The explicit reporter list turns off vitest's GitHub annotations

**File:** `.github/workflows/ci.yml:193`
**Issue:** Vitest 4.1.8 adds its `github-actions` reporter only when no reporter is given (`node_modules/vitest/dist/chunks/coverage.DM_a_rWm.js:454-458`). With `--reporter=default --reporter=json`, a failed test no longer gets an annotation on the run page. The same is true of `windows-probe.yml:93`.
**Fix:** Add `--reporter=github-actions`, and update the exact command string pinned in `scripts/release-workflow.test.ts`.

### IN-04: A two-second wall-clock bound now runs on the release-blocking Windows leg

**File:** `scripts/runnable-ref/run-bounded.test.ts:694-700`
**Issue:** `expect(r.ms).toBeLessThan(2000)` covers two Node process starts and was skipped on Windows before this phase. The phase had to raise other bounds because Windows runners were slow. One slow start here turns the leg red. It passed in the recorded runs.
**Fix:** Keep two seconds on POSIX, where `LEFTOVER_GRACE_MS` applies, and use a wide bound on Windows, where `run-bounded` looks for no leftovers.

### IN-05: Impossible-state guard: `realPathNative` falls back when `realpathSync.native` is missing

**File:** `scripts/context-io.ts:5450-5453`
**Category:** necessity
**Issue:** `realpathSync.native` exists in every Node version the project supports (`package.json` engines `>=22`), so the fallback should not run. If it did, it would silently bring back the 8.3 short-name mismatch this function was written to remove. This is Info because `engines` is a stated floor, not one checked at run time. The same shape exists in older code in this file.
**Fix:** `return realpathSync.native(p);`, then regenerate the embeds and the manifest hash.

---

_Reviewed: 2026-12-23T13:25:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
