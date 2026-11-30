---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-11-30T19:50:00Z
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
  info: 3
  total: 4
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after gap closure 46-20)

**Reviewed:** 2026-11-30T19:50:00Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of `git diff 21b623b3..HEAD` on the six files of plan 46-20, which set out to close the prior review's WR-11, WR-12 and IN-22 to IN-25. Each diff hunk was read, along with the surrounding code in `scripts/release-ci-gate.ts` (the verdict function and the poll that collects job observations) and the `test` job of `.github/workflows/ci.yml`.

What was run:
- `npm run freshness`: all 103 committed `.js` files match a rebuild of their sources, including `scripts/release-ci-gate.js`.
- `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts`: 210 tests pass. The full suite was not run.
- The jq expression in CONTRIBUTING.md step 2 was run with `jq` 1.x against two sample `gh run view` objects. It is valid and prints `missing` for a run with no jobs and `in_progress/` for a running job. `gh run view --help` confirms `databaseId`, `headBranch` and `jobs` are valid `--json` fields.
- `ci.yml` runs `npx vitest run --exclude '**/scripts/e2e/**'` in its `test` job, so the new agreement test runs on every ci run.

There are no blockers. All six prior findings are closed (see below). One new warning comes from the WR-12 fix: the check before tagging prints the same word, `missing`, for a run that has not started its jobs yet and for a run that completed without them. The text around it tells the maintainer that the first is fine and the second needs a re-run. Three info items cover the WR-11 hint, a gap in the agreement test, and a claim that only holds today.

### Status of the prior findings

- **WR-11, fixed.** `ubuntuTestJobName` (`release-workflow.test.ts:88-99`) reads the test job's one four-space `name:` line and its one `os: [` list, and returns null for any shape it cannot read. The agreement test (`:494-496`) pins the result to `REQUIRED_CI_JOB`. Because ci.yml's `test` job runs this test, renaming the job makes the renamed job itself fail, so the gate's "CI is red" verdict in that case now matches a real red suite. The FAIL item for a jobless run also carries a hint (see IN-26 for its limits). Tests V10, V11 and L6 cover the renamed shape.
- **WR-12, fixed with a defect.** CONTRIBUTING.md step 2 now lists each run's `test (ubuntu-latest)` job state instead of the run conclusion. See WR-13 for a case the output cannot tell apart.
- **IN-22, fixed.** The header now says the rule treats a jobless `startup_failure` run as red "to stay safe, even when another run on the same commit started". The text that said "a defect in that commit" is gone, and a test asserts both.
- **IN-23, fixed.** release.yml now says "A cancelled ci job is not red CI; it takes the re-run step", and the test asserts that phrase and that the old sentence is gone.
- **IN-24, fixed.** The header explains why a jobless run that completed `timed_out` takes the re-run step while a counted job that concluded `timed_out` is red. "A skipped job or run" now appears in `RERUN_NEXT_STEP`, CONTRIBUTING.md and release.yml, and tests assert it in all three.
- **IN-25, fixed.** `CONTRIBUTING`, `GATE` and `joined` are defined once at module scope (`release-workflow.test.ts:34-38`), and the three copies are gone.

## Warnings

### WR-13: The check before tagging prints `missing` both for a run that has not started its jobs and for a run that completed without them, and the text calls the first fine and the second a re-run

**File:** `CONTRIBUTING.md:155-167`
**Issue:** The loop prints only the ubuntu job's `status/conclusion`, or `missing` when the run lists no such job. It does not print the run's own status or conclusion. Two different cases print the same line:
- a run still queued, or one whose jobs GitHub has not created yet. The gate waits for this one, and the text says "A run still queued or in progress is fine".
- a run that completed `startup_failure`, `failure` or with no conclusion without starting the job. The gate fails this one at once as red CI, which spends the version (`release-ci-gate.ts:280-293`).

The next sentence says to "Re-run any run whose ubuntu job did not succeed or that shows `missing`". A maintainer who re-runs a queued run gets an error from `gh run rerun`, because a run that is still in progress cannot be re-run. A maintainer who instead reads `missing` as "still queued, so fine" tags over a jobless failed run, and that is the case this check exists to catch: it costs a version number. The text also says both "Every run must show `test (ubuntu-latest) completed/success`" and "A run still queued or in progress is fine", which contradict each other for a run that has not finished.

**Fix:** Print the run's own state next to the job's, and say what each combination means:
```sh
gh run view "$id" --json databaseId,headBranch,status,conclusion,jobs --jq '"run \(.databaseId) (\(.headBranch)) \(.status)/\(.conclusion): test (ubuntu-latest) " + ([.jobs[] | select(.name == "test (ubuntu-latest)") | "\(.status)/\(.conclusion)"] | if length == 0 then "missing" else join(", ") end)'
```
Then reword: "Each run must end with `completed/success` for its ubuntu job. A run that is not yet `completed` is fine; the gate waits for it, so check again before you tag if you can. Re-run a `completed` run whose ubuntu job did not succeed or shows `missing`." Add an assertion in `release-workflow.test.ts` that the command asks for the run's `status` and `conclusion`.

## Info

### IN-26: The ci.yml hint is added to every jobless run, so it cannot tell a renamed job from a run that never started one

**File:** `scripts/release-ci-gate.ts:284-289`, `:451-458`
**Issue:** The poll keeps every job of every run as an observation, not only the ubuntu job (`:451-458`). So the verdict knows whether a jobless run listed other jobs. A run with a renamed ubuntu job lists jobs (`test (ubuntu-latest, 22)`, `test (windows-latest)`). A run that completed `startup_failure`, or one cancelled while still queued (V2), lists none. The hint "(check that ci.yml still names it)" is added to both. In the second case it sends the maintainer to look for a ci.yml naming problem that does not exist. The prior review asked for a hint so that a mismatch "can be told apart from a real start-up failure"; an unconditional hint does not do that.
**Fix:** Add the hint only when the run listed at least one job:
```ts
const hasJobs = (runId: number) => observations.some((o) => o.runId === runId);
...finishedWithoutJob.map((r) =>
  `run ${r.id} completed ${r.conclusion ?? "with no conclusion"} without a ${REQUIRED_CI_JOB} job` +
  (hasJobs(r.id) ? ` (it listed other jobs; check that ${CI_WORKFLOW_FILE} still names it)` : ""),
),
```
Update V1 to V3 and V4 to expect no hint, and keep V10, V11 and L6 expecting it.

### IN-27: The agreement test reads the `os` list but not a matrix `exclude` or `include`, so a matrix that drops the ubuntu leg still passes

**File:** `scripts/release-workflow.test.ts:88-99`
**Issue:** `ubuntuTestJobName` checks that `ubuntu-latest` is an element of the one `os: [` line and fills in the name. If ci.yml later adds `exclude: - os: ubuntu-latest` (or an `include` that changes the legs), GitHub creates no ubuntu job, but the helper still returns `test (ubuntu-latest)` and the test passes. No ubuntu job then runs the suite, so nothing in CI turns red, and every release would fail at once with the red-CI step on green code. The helper's own comment says "a shape it cannot read fails rather than passes", and this is a shape it reads wrongly. The risk is low, because removing the ubuntu leg would be a deliberate change.
**Fix:** Return null when the test job's block has an `exclude:` or `include:` line under `matrix:`:
```ts
if (block.some((line) => /^\s*(exclude|include):/.test(line))) return null;
```
Add a planted-input case for it next to the other `ciShape` cases.

### IN-28: CONTRIBUTING.md states that every ci run concludes `failure` "today", which will become false without anything flagging it

**File:** `CONTRIBUTING.md:151-153`
**Issue:** "The run list shows only each run's own conclusion, which is `failure` for every run today because of the windows leg". When the windows leg is fixed (CAP-02, HOST-02), this sentence becomes false, and no test or comment points back to it. The instruction after it stays right either way, because a run's conclusion includes the windows leg whether it is red or green.
**Fix:** Give the lasting reason instead: "A run's own conclusion includes the `test (windows-latest)` leg, which the gate ignores, so it does not show whether the ubuntu job passed. Before you tag, check the `test (ubuntu-latest)` job of each run."

---

_Reviewed: 2026-11-30T19:50:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
