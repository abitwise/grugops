---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-11-30T16:35:00Z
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
  warning: 2
  info: 4
  total: 6
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after gap closure 46-19)

**Reviewed:** 2026-11-30T16:35:00Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of `git diff e25275ef..HEAD` on the six files of plan 46-19. That plan closed the prior review's WR-10 and IN-17 to IN-21. Each changed file was read in full, along with `.github/workflows/ci.yml` for context.

What was run:
- `npm run freshness`: all 103 committed `.js` files match a rebuild of their sources, including `scripts/release-ci-gate.js`.
- `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts`: 197 tests pass. The full suite was not run.
- `gh run list --help` was read. It confirms that `--commit`, `--event` and `--workflow` exist, so the command CONTRIBUTING.md gives before tagging is valid. Its default `--limit` is 20.

There are no blockers. The six prior findings are closed (see below). The two new warnings come from the WR-10 fix and the IN-21 fix:
- The gate now fails at once with the red-CI step on any completed ci run that has no `test (ubuntu-latest)` job. Nothing ties that job name to `ci.yml`, so a renamed or re-shaped matrix would make every release fail as "CI is red" (WR-11).
- The new check before tagging only finds cancelled runs, and the run list it uses cannot show the state of the ubuntu job (WR-12).

### Status of the prior findings

- **WR-10, fixed.** `CiRunSeen` now carries `status` and `conclusion`. `pollOnce` checks that each is a string or null (`release-ci-gate.ts:409-414`). `ciGateVerdict` fails at once on a completed push run on the SHA with no counted job (`:262-278`), and only runs that have not completed keep the wait (`:281-288`). Tests V1-V9 and L1-L5 cover the red and re-run remedies, the null status, the other-SHA and pull_request exclusions, and the real rc.1 shape.
- **IN-17, fixed.** The guard is now an invariant that throws (`:306-310`). It cannot be reached: a pass needs a tag-push run in `onSha`, and an empty `missingJob` means every run in `onSha` has a counted job. `main()`'s catch turns the throw into a FAIL line and `RERUN_NEXT_STEP`.
- **IN-18, fixed.** All three files give the same list ("cancelled, stale, action_required, skipped or any other conclusion that is not red CI") and the same first step for each conclusion. The re-run reason says "not red CI by the gate's rule". Agreement tests are at `release-workflow.test.ts:534-573`.
- **IN-19, fixed** as a header note only (`release-ci-gate.ts:53-58`), as the maintainer chose.
- **IN-20, fixed.** The test now checks for a sentence rather than the bare word (see IN-23 for what that sentence actually says).
- **IN-21, fixed.** CONTRIBUTING.md step 2 now says "branch runs included" and gives a `gh run list` check (see WR-12 for how far that check goes).

## Warnings

### WR-11: Nothing ties `REQUIRED_CI_JOB` to `ci.yml`, and since WR-10 a missing job name now fails every release at once as "CI is red"

**File:** `scripts/release-ci-gate.ts:143`, `:262-272`; `.github/workflows/ci.yml:28-34`
**Issue:** The gate looks for the job by its literal name, `"test (ubuntu-latest)"`. `ci.yml` produces that name from `name: test (${{ matrix.os }})` and `os: [ubuntu-latest, windows-latest]`. No test checks that the two still match. A grep for `REQUIRED_CI_JOB` and `test (ubuntu-latest)` across `scripts/*.test.ts` finds only the gate's own tests and a prose assertion.

Before 46-19, a name mismatch made the gate wait until the deadline and then end with the re-run step. Now every listed ci push run completes without a counted job, so `finishedWithoutJob` holds every run. Today every run concludes `failure` because of the windows leg, so `RED_RUN_CONCLUSIONS` matches and the gate ends at once with `RED_CI_NEXT_STEP`: "CI is red on the tagged commit ... fix the code and ship the fix as the next version". The tests may be fully green when this happens, so the message misdiagnoses the problem and costs a version number.

Any of these ordinary future changes to `ci.yml` would trigger it:
- adding a Node-version dimension to the matrix, which renames the job to `test (ubuntu-latest, 22)`;
- renaming the job;
- splitting the windows leg into its own job (CAP-02/HOST-02 work).

If the windows leg is fixed first, runs conclude `success` instead and the remedy becomes "rerun". The step then says no re-run is known to change it, so it is still the next version and the cause is still not named.

**Fix:** Add an agreement test in `release-workflow.test.ts` that pins the gate's job name to what ci.yml produces:
```ts
it("ci.yml still produces the job name the release gate requires (REQUIRED_CI_JOB)", () => {
  const test = jobBlock(CI, "test").map((l) => l.trim());
  expect(test).toContain("name: test (${{ matrix.os }})");
  expect(test.find((l) => l.startsWith("os: ["))).toMatch(/\bubuntu-latest\b/);
  expect(REQUIRED_CI_JOB).toBe("test (ubuntu-latest)");
});
```
Optionally, add the job's name to the FAIL reason for a completed run without the job: "... without a test (ubuntu-latest) job; check that ci.yml still names it". Then a mismatch can be told apart from a real start-up failure.

### WR-12: The check before tagging only looks for cancelled runs, and `gh run list` cannot show the ubuntu job's state

**File:** `CONTRIBUTING.md:150-155`
**Issue:** Step 2 says every ci push run on the commit counts, branch runs included. It then tells the maintainer to run `gh run list --workflow ci.yml --commit <sha> --event push` "and re-run any that was cancelled". The strict rule also fails the gate when a branch run on the same SHA has:
- a `test (ubuntu-latest)` job that concluded `failure` or `timed_out`, or completed with no conclusion. This is red CI and costs a version. A flaky test on a feature-branch push of the same commit is enough, even when the `main` run is green.
- a run that completed `startup_failure`, `failure` or with no conclusion and has no ubuntu job. This is also red.
- a `stale`, `action_required` or `skipped` conclusion.

The check does not mention any of these. It also cannot find them. `gh run list` prints the run-level conclusion, and every ci run today concludes `failure` because of the windows leg. So a run whose ubuntu job failed looks the same in that list as a run whose ubuntu job passed. The check is meant to stop a release that has no chance from being tagged, and it misses the case that costs a version.

**Fix:** Check the ubuntu job of each run, not the run:
```sh
for id in $(gh run list --workflow ci.yml --commit <sha> --event push --json databaseId --jq '.[].databaseId'); do
  gh run view "$id" --json jobs,conclusion --jq '"\(.conclusion) " + ([.jobs[] | select(.name == "test (ubuntu-latest)") | .conclusion] | tostring)'
done
```
Then reword the step: "Every run must show a `test (ubuntu-latest)` job that concluded `success`. Re-run any run whose ubuntu job did not succeed or that has no ubuntu job (within 30 days). If one cannot be re-run, make a new commit before tagging."

## Info

### IN-22: The stated reason for treating a jobless `startup_failure` run as red does not hold when another run on the same commit started

**File:** `scripts/release-ci-gate.ts:100-102`, `:211`; `scripts/release-ci-gate.test.ts:302-308` (V1)
**Issue:** The header says such a run is red CI "because a ci.yml that fails to start on the tagged commit is a defect in that commit". Test V1 encodes this exact situation: run 11 (the tag push) started and its ubuntu job went green, and run 12 on the same SHA and event concluded `startup_failure`. Both runs used the same `ci.yml` at the same commit, and one of them started, so the start-up failure cannot come from the commit. A start-up failure on GitHub's side is still treated as red and costs a version. The policy is the maintainer's choice (UAT test 9) and fails safe, because nothing is staged. The problem is the comment's reason, which is wrong in the case the tests cover.
**Fix:** Either keep the rule and give the true reason in the comment ("the rule treats it as red to stay safe, even when another run on the commit started; re-running that ci run within 30 days and then tagging a new version is the remedy"), or classify a jobless `startup_failure` as `rerun` when another counted run on the same SHA has a job.

### IN-23: The IN-20 test asserts a sentence that says every failure staged nothing, not that a cancelled job is not red

**File:** `scripts/release-workflow.test.ts:528-531`; `.github/workflows/release.yml:138-139`
**Issue:** The asserted text is "any other failure staged nothing, including a cancelled ci job". A red-CI failure also stages nothing, so the only thing in this sentence that carries the rule is the word "other". The test passes as long as the sentence survives in any context.
**Fix:** In release.yml, state the rule directly ("A cancelled ci job is not red CI; it takes the re-run step") and assert that phrase.

### IN-24: The run-level and job-level remedies differ for `timed_out`, and the re-run line says "skipped job" where the FAIL line can name a skipped run

**File:** `scripts/release-ci-gate.ts:204`, `:211`, `:163`; `scripts/release-ci-gate.test.ts:335`
**Issue:**
- A job that concluded `timed_out` is red (`RED_CONCLUSIONS`). A run that completed `timed_out` with no ubuntu job takes the re-run step (V4 pins this). The header does not explain why the two differ.
- `RERUN_NEXT_STEP` says "if it names a skipped job". A run that completed `skipped` produces "run N completed skipped without a test (ubuntu-latest) job". That lands in "any other conclusion", so the outcome is the same, but the wording does not match.

**Fix:** Add one sentence to the header saying why a run-level `timed_out` is not red. Write "a skipped job or run" in `RERUN_NEXT_STEP`, CONTRIBUTING.md and release.yml.

### IN-25: `release-workflow.test.ts` repeats the same helper and file reads in three describe blocks

**File:** `scripts/release-workflow.test.ts:461-465`, `:486-490`, `:535-539`
**Issue:** `joined`, `CONTRIBUTING` and `GATE` are each defined three times with the same bodies. A change to the line-joining rule (for example to also strip `*` for JSDoc lines) has to be made three times, and if one copy is missed, the blocks silently disagree about what the documents say.
**Fix:** Move `CONTRIBUTING`, `GATE` and `joined` to module scope next to `RELEASE`, and reuse them.

---

_Reviewed: 2026-11-30T16:35:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
