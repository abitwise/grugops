---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-11-30T11:25:00Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - .github/workflows/release.yml
  - CONTRIBUTING.md
  - scripts/release-ci-gate.js
  - scripts/release-ci-gate.test.ts
  - scripts/release-ci-gate.ts
  - scripts/release-workflow.test.ts
findings:
  critical: 0
  warning: 1
  info: 5
  total: 6
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after gap closure 46-18)

**Reviewed:** 2026-11-30T11:25:00Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of `git diff 142be229..HEAD` on the six files of plan 46-18. That plan fixed the prior review's WR-07, WR-08, WR-09 and IN-16. Each changed file was read in full around the diff.

What was run:
- `release-ci-gate.ts` was compiled with `tsc` into a scratch directory. The output matches the committed `scripts/release-ci-gate.js` byte for byte, so the `.js` is fresh.
- `scripts/release-ci-gate.test.ts` and `scripts/release-workflow.test.ts` pass (152 tests). The full suite was not run, because one is already running on this tree.
- `gh run rerun --help` (gh 2.103.3) was read. It confirms the CONTRIBUTING.md wording: `--job` needs the `databaseId`, not the number in the job page's URL, and `--job` re-runs "a specific job ID from a run, including dependencies".
- `.github/workflows/ci.yml` was read. It runs on every `push` (tags included), sets `fail-fast: false`, and has no `concurrency` and no `timeout-minutes`. Nothing in ci.yml cancels a run by itself, so the cancelled case comes only from a human or from GitHub.

There are no blockers. All four prior findings are closed (details below). One new warning comes from the WR-07 fix: a listed ci run that completed without the required job now holds the gate for the whole deadline, and the re-run step cannot clear it (WR-10). The five Info items are about how closely the documents match the code and how strong the tests are.

### Status of the prior findings

- **WR-07: fixed.** `ciGateVerdict` now takes `tag` and the listed `runs` (`release-ci-gate.ts:212-267`). It waits while any listed push run on the commit has no counted job (`:232-241`). It also waits until a listed push run on the commit has `headBranch === tag` (`:242-246`). `runCiGate` checks that `GITHUB_REF_NAME` is not empty (`:405`). `pollOnce` refuses a `head_branch` that is neither a string nor null (`:357-359`). The tag never enters a URL; a test checks that. The tests cover both cases from the prior review: a green main-push run on its own gives `wait`, and a green run next to a listed run with no jobs gives `wait`. Both are covered at the verdict level and in the polling loop, including the timeout when the tag-push run never appears. The header, both `release.yml` blocks and CONTRIBUTING.md step 2 no longer say "always waits", and a test holds that. One side effect is WR-10.
- **WR-08: fixed.** A `fail` verdict now carries `remedy` (`:173`). Only `failure`, `timed_out` and a null conclusion are red (`:176`, `:222`). If both red and non-red conclusions are present, red wins. `runCiGate` picks the next-step line from `remedy` (`:456`). The parameterised test checks the remedy for every conclusion. CONTRIBUTING step 2 gained "Do not cancel a `ci` run on the tagged commit; a cancelled run fails the gate."
- **WR-09: fixed.** `RERUN_NEXT_STEP`, `release.yml:46-55` and CONTRIBUTING step 5 now limit the re-run to `ci-passed` alone, and only when it is the release run's only failed job. They name `gh run rerun --job <databaseId>` and send a red `packed-install` to D-07. A test checks that CONTRIBUTING.md contains neither `--failed` nor "Re-run failed jobs".
- **IN-16: fixed.** The gate header, `release.yml:50-52` and CONTRIBUTING step 5 all list the same five gate causes: "a timeout, an API refusal, a rate limit past the deadline, an invalid environment, or a response it could not read". A test checks all three files. IN-18 notes a smaller remaining gap about which job conclusions are listed.

## Warnings

### WR-10: A listed ci run that completed without a `test (ubuntu-latest)` job holds the gate for the whole deadline, and the re-run step it ends with cannot clear it

**File:** `scripts/release-ci-gate.ts:232-241`, `scripts/release-ci-gate.ts:351-360`, `scripts/release-ci-gate.ts:88-90`, `CONTRIBUTING.md:176-177`
**Issue:** The WR-07 fix makes any listed push run on the commit that has no counted job return `wait` (`:234-241`). `pollOnce` never reads the run's `status` or `conclusion` (`:352-360` keep only `id`, `event`, `head_sha` and `head_branch`). So the gate cannot tell a run whose jobs are not listed yet from a run that has finished and will never have the job. Before 46-18, a run like that next to a green run did not affect the verdict, which was the WR-07 gap. Now it holds the gate. Two ways a finished run can have no jobs:
- A ci run that ended with `startup_failure` has no jobs.
- A ci run cancelled while it was still queued may have none either (`UNKNOWN - verify` whether GitHub lists cancelled jobs for such a run).

In both cases the gate polls for the full 90 minutes and then logs `FAIL ci-passed: timed out ... each has no test (ubuntu-latest) job yet`, followed by `RERUN_NEXT_STEP`. That line tells the maintainer to re-run a ci run only "if the FAIL line names a ci run that was cancelled, skipped, stale or waiting for approval". The timeout line names no conclusion, so the maintainer goes straight to "re-run this ci-passed job alone". That re-run sees the same jobless run and waits another 90 minutes. A `startup_failure` at the tagged commit is a defect in that commit's ci.yml, which is red-CI territory (the next version). Yet the gate reports it as "CI is not known to be red". The header (`:89-90`) documents the hold ("A run that completed without that job holds the gate until the deadline"). It does not say that the re-run remedy it then gives cannot succeed. Nothing unsafe can stage, because the gate still passes only on all-success. The cost is up to two 90-minute release attempts, plus remedy guidance that loops.
**Fix:** Read the run-level state the runs list already returns, and decide on a finished run with no required job at once:
```ts
// CiRunSeen: add status: string; conclusion: string | null  (validate like the job fields)
const finishedWithoutJob = missingJob.filter((r) => r.status === "completed");
if (finishedWithoutJob.length > 0) {
  const named = finishedWithoutJob.map((r) => `run ${r.id} completed ${r.conclusion ?? "with no conclusion"} without a ${REQUIRED_CI_JOB} job`).join("; ");
  const red = finishedWithoutJob.some((r) => r.conclusion === null || r.conclusion === "failure" || r.conclusion === "startup_failure");
  return { verdict: "fail", reason: `${CI_WORKFLOW_FILE} on ${sha}: ${named}`, remedy: red ? "red" : "rerun" };
}
// only runs that are not completed fall through to the existing "listed but not judged yet" wait
```
Add loop tests: a green tag-push run next to a run that is `completed/startup_failure` with an empty jobs list fails at once with `RED_CI_NEXT_STEP`, and one that is `completed/cancelled` with an empty jobs list fails at once with `RERUN_NEXT_STEP`, naming the run. Update the header's WHAT COUNTS paragraph to match.

## Info

### IN-17: The "no counted job at all" guard in `ciGateVerdict` cannot be reached

**File:** `scripts/release-ci-gate.ts:247-249`
**Issue:** The guard is reached only when `tagRuns` is not empty, so `onSha` is not empty, and `missingJob` is empty, so every run in `onSha` has a counted job. `counted` is therefore never empty there. Observations take `headSha` and `event` from their run (`:368-375`), so the filters agree. The docstring calls it "a guard" (`:208`), but it is dead code, and no test can reach it through the public inputs.
**Fix:** Remove it, or keep it as a single commented assertion so later edits to the earlier checks do not silently depend on it.

### IN-18: The documented conclusion lists do not cover every conclusion the code sends to the re-run step, and "re-run that ci run first" cannot help some of the ones listed

**File:** `scripts/release-ci-gate.ts:141`, `scripts/release-ci-gate.ts:222-228`, `CONTRIBUTING.md:172-177`, `.github/workflows/release.yml:50`
**Issue:**
- The code sends every non-success conclusion that is not red to the re-run step. That includes `neutral` and any value outside today's list (a test pins `startup_failure` and `neutral` as `rerun`). The FAIL reason then says "that conclusion says nothing about the code", which is a claim the code cannot back for an unknown value.
- CONTRIBUTING (`:172-173`) and release.yml (`:50`) list only `cancelled`, `skipped`, `stale` and `action_required`. CONTRIBUTING's own sub-bullet (`:176`) narrows that further to "cancelled or skipped".
- Re-running a ci run cannot turn a `skipped` job (skipped by an `if:`) or an `action_required` job (it needs an approval) into `success`. A maintainer who follows the line re-runs `ci-passed` and gets the same failure.

Nothing unsafe stages either way. The remedy text just does not match every case.
**Fix:** Make the three lists the same. Word the unknown-conclusion reason neutrally ("this conclusion is not red CI by the gate's rule"). For `action_required`, say "approve the ci run" rather than "re-run". For `skipped`, say that a re-run will not change it and that the fix ships as the next version.

### IN-19: The tag-push check cannot tell a tag push from a push of a branch with the same name

**File:** `scripts/release-ci-gate.ts:46-48`, `scripts/release-ci-gate.ts:242`
**Issue:** `head_branch` is the short ref name for both branch and tag pushes, and the runs API has no field that says which kind of ref it was. A ci run from a branch named `v3.1.0` pushed at the tagged commit satisfies `r.headBranch === tag`. The gate could then pass before the real tag-push run is listed, which brings back the WR-07 timing gap in that one case. The `v*` tag ruleset limits tags, not branches. The impact is small, because that run tests the same commit with the same ci.yml. The header's "which is the tag name for a tag push" is still the only basis for the check.
**Fix:** Note the limit in the header. Optionally refuse to pass when more than one listed run has `headBranch === tag`.

### IN-20: The test "release.yml says a cancelled ci job is not red CI" only checks that the word appears

**File:** `scripts/release-workflow.test.ts:528-530`
**Issue:** `expect(joined(RELEASE).toLowerCase()).toContain("cancelled")` would also pass if release.yml said a cancelled job *is* red CI. The test's name claims more than it checks.
**Fix:** Assert a phrase that carries the rule, for example `toContain("any other failure staged nothing, including a cancelled ci job")`. Or assert that "cancelled" appears in the re-run-causes sentence and not in the red-CI parenthesis `(\`failure\`, \`timed_out\` or no conclusion)`.

### IN-21: A ci run cancelled on the commit before it was chosen for the tag still counts, and may be too old to re-run

**File:** `scripts/release-ci-gate.ts:218-219`, `CONTRIBUTING.md:146`, `CONTRIBUTING.md:176-177`
**Issue:** Every ci push run on `GITHUB_SHA` is counted, whatever branch it came from. That includes a feature-branch run that was later fast-forwarded to main. A run cancelled before anyone knew this commit would be tagged fails the gate with the re-run remedy, and "Do not cancel a `ci` run on the tagged commit" (`:146`) cannot prevent that. GitHub allows a re-run only up to 30 days after a run started (CONTRIBUTING `:182` cites this). An older cancelled run therefore cannot be re-run, the gate can never pass on that commit, and the only way out is a new commit and a new version, for a reason unrelated to the code.
**Fix:** In CONTRIBUTING step 2, say that every ci push run on the commit counts, including branch runs, and to check for cancelled runs on the commit before tagging (`gh run list --workflow ci.yml --commit <sha>`). Or, if the maintainer prefers, have the gate count only runs whose `headBranch` is `main` or the tag.

---

_Reviewed: 2026-11-30T11:25:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
