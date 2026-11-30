---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-11-30T10:26:23Z
depth: standard
files_reviewed: 11
files_reviewed_list:
  - .github/workflows/release.yml
  - CONTRIBUTING.md
  - install/agents-record.test.ts
  - install/message-references.test.ts
  - install/target-rules.test.ts
  - install/uninstall.js
  - install/uninstall.ts
  - scripts/release-ci-gate.js
  - scripts/release-ci-gate.test.ts
  - scripts/release-ci-gate.ts
  - scripts/release-workflow.test.ts
findings:
  critical: 0
  warning: 3
  info: 1
  total: 4
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after gap closure 46-15..46-17)

**Reviewed:** 2026-11-30T10:26:23Z
**Depth:** standard
**Files Reviewed:** 11
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of the changes since `357e8ceb`: plan 46-15 (WR-05, WR-06), plan 46-16 (IN-14, IN-15) and plan 46-17 (the CONTRIBUTING.md release record). The review read each changed file in full around the diff.

What was run:
- `npm run freshness` reported all 103 committed `.js` files fresh, so `install/uninstall.js` and `scripts/release-ci-gate.js` match their `.ts`.
- `scripts/release-ci-gate.test.ts` and `scripts/release-workflow.test.ts` pass (113 tests).
- The `IN-14|WR-02` tests in `install/target-rules.test.ts` pass (20 tests).
- `install/agents-record.test.ts` and `install/message-references.test.ts` pass (243 tests). The two census rows changed only their reason text; neither count moved.
- A read-only `gh api` call on ci run 46276278011 and release run 46276277925 showed `head_branch: "v3.1.0-rc.1"`, `event: "push"` and the same `created_at` for both. WR-07 relies on this.

There are no blockers. The three new warnings all sit in the release CI gate and its documented remedies:
- WR-07: the gate never checks that the tag-push run exists, yet the documents say it "always waits for it".
- WR-08: a `cancelled` ci job is reported as red CI, so its remedy costs a version number.
- WR-09: "Re-run failed jobs" also re-runs a red `packed-install`, which D-07 says must not happen.

### Status of the prior findings

- **WR-05: fixed in the code, with a remaining gap (WR-07).** `ciGateVerdict` (`release-ci-gate.ts:177-201`) now returns `wait` while any counted job is not `completed`, even next to a success. It fails at once on any counted non-success and passes only when every counted job is `completed/success`. The old test "passes when one run succeeded and another is still in progress" is inverted, and new loop tests reproduce the main-push-green, tag-push-running case in both directions (`release-ci-gate.test.ts`, `twoRunsPoll1`). The header, `release.yml` (both comment blocks) and CONTRIBUTING.md step 2 now state the strict rule. The rule only covers runs the gate can already see, though, and the claim that the gate "always waits" for the tag-push run is not enforced (WR-07).
- **WR-06: fixed.**
  - The default wait is 90 minutes and the largest allowed is 110; the job timeout is 120. A test pins `timeout-minutes >= MAX_TIMEOUT_MINUTES + 5`.
  - A 429, and a 403 that has `x-ratelimit-remaining: 0` or a `retry-after` header, are transient. The pause is `retry-after`, else `x-ratelimit-reset`, else 60 s, and never less than one poll. A pause that would end after the deadline fails at once without sending another request.
  - `fetchJson` returns exactly those three headers.
  - Every failure now ends with `RED_CI_NEXT_STEP` or `RERUN_NEXT_STEP`. CONTRIBUTING.md quotes both word for word, and a test holds that.
  - `release-workflow.test.ts` checks that every "up to N minutes" in the three documents equals `DEFAULT_TIMEOUT_MINUTES`.
  - WR-08 and WR-09 cover two gaps in how the failures are sorted into the two remedies.
- **IN-14: fixed.** `uninstall.ts:2699` builds the command with `[]`, so it names no agent flag, as install's warning does. Four new tests cover it: `--claude`, `--codex` under DRY_RUN (the printed command is run and removes `repo/sub`'s marker), the npx form, and the markers-at-both case (the stderr command is run and removes `repo/sub`'s install). The census reason text was updated. The `.js` is fresh.
- **IN-15: fixed.** Both `release.yml` comment blocks (`:34-39`, `:158-165`) now list the tag ruleset as the third condition and point to CONTRIBUTING steps 1, 2 and 4. The 46-17 record shows steps 1 and 2 applied on 2026-11-30, with the read-back values. Step 4 (the trusted publisher's environment requirement) is still open and is listed as open.
- **IN-13** (a stray `TARGET` that names an existing folder, in checkout mode) is outside this diff. It is still open as the maintainer's choice and is not counted again here.

## Warnings

### WR-07: The gate never checks that the tag-push ci run exists, so "the gate always waits for it" holds only by timing

**File:** `scripts/release-ci-gate.ts:41-44,72-84,177-201,279-307`, `CONTRIBUTING.md:136-137`, `.github/workflows/release.yml:26-27,114-115`
**Issue:** The strict rule only judges the jobs the gate can already see. `ciGateVerdict` counts observations, and an observation exists only for a job that has been listed. Two cases fall through:
1. **The tag-push run is not listed yet.** In the normal flow the main-push run on the commit is already green, so on the first poll the gate sees a single counted job, `completed/success`, and returns `pass`. The tag-push run is never read. That is the WR-05 scenario.
2. **A listed run has no `test (ubuntu-latest)` job yet.** It adds no counted observation. `seen()` (`:310-320`) logs "no test (ubuntu-latest) job yet" for it, but the verdict ignores it, so a green run next to it gives `pass`.

The header rules both cases out by timing. It cites one sample (run 46276278011 and its job, both created at 15:04:03Z) and the 27 s `gates` job. GitHub does not promise when a workflow run is created after a push event, and run creation is delayed during GitHub incidents. Yet CONTRIBUTING step 2, both release.yml comments and the header all say the gate "always waits" for the tag-push run. No test covers either case.

The fix is cheap. The runs API carries the tag: the read-only call above showed `head_branch: "v3.1.0-rc.1"` for the tag-push ci run. GitHub sets `GITHUB_REF_NAME` in every step.
**Fix:** Require a counted run from the tag push, and let a listed run with no required job hold the gate.
```ts
// runCiGate: const tag = env.GITHUB_REF_NAME ?? "";  (validate it as non-empty, like GITHUB_SHA)
// pollOnce: record run.head_branch (a string) on each observation, and keep a list of run ids seen.
export function ciGateVerdict(sha: string, tag: string, runs: readonly SeenRun[], observations: readonly CiJobObservation[]): CiGateVerdict {
  // ...existing bad/fail check first...
  const onSha = runs.filter((r) => r.headSha === sha && r.event === "push");
  const missingJob = onSha.filter((r) => !counted.some((o) => o.runId === r.id));
  if (missingJob.length > 0) return { verdict: "wait", reason: `run ${missingJob.map((r) => r.id).join(", ")} has no ${REQUIRED_CI_JOB} job yet` };
  if (!onSha.some((r) => r.headBranch === tag)) return { verdict: "wait", reason: `no ${CI_WORKFLOW_FILE} run from the push of ${tag} is listed yet` };
  // ...existing pending / pass logic...
}
```
Add two tests: (a) a green main-push run alone, with `GITHUB_REF_NAME` set to the tag, gives `wait`; (b) a green run next to a listed run whose jobs list is empty gives `wait`. Keep the 90-minute deadline as the backstop for a tag-push run that never appears.

### WR-08: A `cancelled` (or `skipped`) ci job ends with the red-CI step, so a non-code event costs a version number

**File:** `scripts/release-ci-gate.ts:177-183,379-382`, `scripts/release-ci-gate.test.ts:133-139`, `CONTRIBUTING.md:165-166`
**Issue:** Every counted job that completed with something other than `success` gives the verdict `fail`. `runCiGate` then always logs `RED_CI_NEXT_STEP`: "CI is red on the tagged commit ... fix the code and ship the fix as the next version". CONTRIBUTING describes that line as "a `test (ubuntu-latest)` job on the tagged commit failed".

A `cancelled` conclusion says nothing about the code. It means a human pressed Cancel, or GitHub cancelled the run. The strict rule makes this more likely to come up: CONTRIBUTING now says the release always waits for the tag-push run and "can start without waiting for the `main` push run to finish". A maintainer who cancels the duplicate main-push run on the same commit to save runner minutes fails the gate with the red-CI remedy, and D-07 then burns the version. The header's own test for the remedies ("NEXT STEP ... A timeout, an API refusal ... says nothing about the code") applies to `cancelled` as well. `skipped` cannot happen to an unconditional matrix job today, but it would be reported the same way.
**Fix:** Sort the conclusions into the two remedies. Only `failure` and `timed_out` (and a completed job with no conclusion) should be red CI. `cancelled`, `skipped`, `stale` and `action_required` should give a `fail` that ends with `RERUN_NEXT_STEP`, worded as: re-run or wait for the ci run on that commit, then re-run the failed release jobs. For example, return `{ verdict: "fail", remedy: "red" | "rerun" }` from `ciGateVerdict` and pick the line from `remedy`. Update the parameterised test at `release-ci-gate.test.ts:133` to check the remedy for each conclusion, and add a sentence to CONTRIBUTING step 2: "Do not cancel a `ci` run on the tagged commit; a cancelled run fails the gate."

### WR-09: The re-run remedy says "re-run the failed jobs", which also re-runs a red `packed-install`, against D-07

**File:** `scripts/release-ci-gate.ts:124-125`, `CONTRIBUTING.md:167-171,194-196`, `.github/workflows/release.yml:43-47`
**Issue:** `ci-passed` and `packed-install` both need only `gates`, so they run in parallel and can both fail in the same run. When `ci-passed` fails with `RERUN_NEXT_STEP`, CONTRIBUTING says to use GitHub's **Re-run failed jobs** or `gh run rerun <run-id> --failed`. Those re-run every failed job, so a `packed-install` that went red (a real install failure on Windows, or a flaky one) gets another attempt. If that attempt passes, `publish` stages.

D-07, as written in the same files, says that when "a run fails after the tag is pushed, the fix ships as the next version". The exception was written for a `ci-passed` failure that says nothing about the code, not for a red packed install. Neither the next-step line nor the CONTRIBUTING bullet requires `ci-passed` to be the only failed job.
**Fix:** Scope the remedy to `ci-passed`.
- CONTRIBUTING step 5, the re-run bullet: "Re-run only when `ci-passed` is the run's only failed job. If `packed-install` also failed, follow 'Never re-tag, never reuse a version'." Name the targeted form, `gh run rerun --job <ci-passed job id>`, which re-runs that job and the jobs that depend on it (`publish`) and nothing else.
- `RERUN_NEXT_STEP`: "...the maintainer may re-run this ci-passed job when it is the run's only failed job..." The line is quoted word for word in CONTRIBUTING, and `release-workflow.test.ts` checks that, so update both together.
- release.yml `:43-47`: the same condition.

## Info

### IN-16: The re-run causes listed in release.yml and CONTRIBUTING leave out two cases the code sends to the re-run step

**File:** `.github/workflows/release.yml:44`, `CONTRIBUTING.md:167-168`, `scripts/release-ci-gate.ts:337-340,359-365`
**Issue:** Both documents list the re-run causes as "a timeout, a GitHub API refusal or a response it could not read". The code also ends with `RERUN_NEXT_STEP` in two other cases:
- a rate limit whose pause would end after the deadline (`:359-365`);
- an invalid environment (`:337-340`).

The header (`:88-90`) lists all five causes. A maintainer reading a "rate limit ... ends after the deadline" log line against CONTRIBUTING cannot find that case in the list.
**Fix:** Use the header's list in both documents: "a timeout, an API refusal, a rate limit past the deadline, an invalid environment, or a response it could not read".

---

_Reviewed: 2026-11-30T10:26:23Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
