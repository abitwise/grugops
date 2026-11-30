---
status: partial
phase: 46-one-command-install-and-install-migrate-docs
source: [46-VERIFICATION.md]
started: 2026-11-29T22:29:10Z
updated: 2026-11-30T10:39:21.625Z
---

## Current Test

[testing complete]

## Tests

### 1. Change the npm-release deployment rule to type Tag (v*) and create the v* tag ruleset
expected: gh api repos/abitwise/grugops/environments/npm-release/deployment-branch-policies shows name v*, type tag; gh api repos/abitwise/grugops/rulesets lists an active tag ruleset (CONTRIBUTING.md "Protecting the publish job" steps 1 and 2). Read back 2026-11-29: rule {name: v*, type: branch}, rulesets []. Risk: the next tag-started publish may be refused after all gates pass.
result: pass
source: agent-applied at the maintainer's instruction ("1: apply it")
note: "Read-back 2026-11-29T22:35Z before the change: {name: v*, type: branch}; rulesets []. On 2026-11-30 the agent applied CONTRIBUTING.md steps 1-2 with gh api: added deployment policy 68834987 {name: v*, type: tag}, deleted branch policy 68786790, created ruleset 28377435 'release tags v*' (target tag, enforcement active, include refs/tags/v*, rules creation/update/deletion, bypass RepositoryRole 5 = admin, always). Read-back after: deployment-branch-policies = [{v*, tag}]; rulesets = [28377435 active tag]. Required reviewers on the environment were not added (optional in step 1). The CONTRIBUTING.md release record does not yet say when these steps were done."

### 2. Immediately before the next release tag, bind the npm trusted publisher to the environment npm-release
expected: npm trust list grugops shows the environment npm-release; the next tag run stages through it (deferred on purpose: a new trusted-publisher configuration expires in 2 days without a publish)
result: skipped
reason: "Deferred to the next release tag on purpose (a trusted-publisher configuration expires in 2 days without a publish); maintainer reply: '2: skip'. npm trust list needs the maintainer's 2FA, so the agent could not read it."

### 3. Confirm what "Require two-factor authentication and disallow bypass 2fa tokens (recommended)" blocks, and that trusted publishing still works under it
expected: Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (recorded as a narrower guarantee); the next staged publish proves OIDC publishing still works
result: blocked
blocked_by: release-build
reason: "Maintainer reply: '3: blocked'. Needs the npmjs.com setting read by the maintainer and the next staged publish."

### 4. Triage WR-05 and WR-06 (and IN-13 to IN-15) in 46-REVIEW.md
expected: Each marked fixed, deferred or skipped by a human, or turned into a follow-up plan; CONTRIBUTING.md and scripts/release-ci-gate.ts say the same thing about the CI gate's pass rule, GitHub rate limits and a slow CI run
result: issue
reported: "4: as suggested."
severity: major
note: "Agent's suggestion the maintainer accepted: fix WR-05 (strict pass rule), fix WR-06 (429 and rate-limit 403 are retryable, longer wait, CONTRIBUTING separates red CI from timeout or API refusal), skip IN-13 (the maintainer's earlier choice: a note, not a refusal), fix IN-14 (agent-free uninstall command), fix IN-15 (release.yml comments name the tag ruleset). IN-13 is recorded as skipped in 46-REVIEW-DISPOSITION.md."
retest: "2026-11-30: G-46-4 resolved by 46-15/46-16/46-17; 46-REVIEW-DISPOSITION.md marks WR-05, WR-06, IN-14, IN-15 fixed and IN-13 skipped; targeted tests 409/409 pass."

### 5. (Optional) Look at the rendered provenance badge on https://www.npmjs.com/package/grugops/v/3.1.0-rc.1
expected: A provenance badge linking to release run 46276277925
result: pass
source: agent-checked
note: "2026-11-29 agent read the registry data the badge renders from: `npm view grugops@3.1.0-rc.1 dist.attestations` gives predicateType https://slsa.dev/provenance/v1; the decoded SLSA statement from https://registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0-rc.1 names invocationId https://github.com/abitwise/grugops/actions/runs/46276277925/attempts/1, ref refs/tags/v3.1.0-rc.1, workflow .github/workflows/release.yml. The rendered page itself was not looked at (optional item)."

### 6. Triage the new review findings WR-07, WR-08, WR-09 and IN-16 in 46-REVIEW.md
expected: Each marked fixed, deferred or skipped by a human, or turned into a follow-up plan, before the next release tag (all four are open in 46-REVIEW-DISPOSITION.md)
result: issue
reported: "pass, fix all findings"
severity: major
note: "The maintainer triaged all four as fix (the agent's suggestion: WR-07, WR-08, WR-09, IN-16 fixed in one gap-closure plan before the next release tag). Recorded as an issue so the fixes get a plan, as test 4 was."
source: 46-VERIFICATION.md re-verification 2026-11-30 human_verification item 3

### 7. First live run of the release CI gate on the next real release tag
expected: ci-passed concludes success only after every ci push run's test (ubuntu-latest) job on the tagged commit concluded success; publish does not start before; note whether the tag-push ci run is already listed at the first poll
result: blocked
blocked_by: release-build
reason: "Needs the next real release tag; 46-VERIFICATION.md behavior_unverified_items (the gate has only run with injected fetch, sleep and clock)."
source: 46-VERIFICATION.md re-verification 2026-11-30 behavior_unverified_items

## Summary

total: 7
passed: 2
issues: 2
pending: 0
skipped: 1
blocked: 2

## Gaps

- gap_id: G-46-4
  truth: "The CI gate's pass rule, its handling of GitHub rate limits and a slow CI run, and the docs (CONTRIBUTING.md, scripts/release-ci-gate.ts header) say the same thing; review findings WR-05, WR-06, IN-14 and IN-15 are fixed"
  status: resolved
  reason: "User reported: 4: as suggested. (fix WR-05, WR-06, IN-14, IN-15; skip IN-13)"
  severity: major
  test: 4
  root_cause: "Diagnosed by the phase code review (46-REVIEW.md, 2026-11-29); see per-finding causes in artifacts"
  artifacts:
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-05: ciGateVerdict (~115-131) returns pass once any counted job succeeded, even while another counted job on the same commit is queued or in progress, so a red run finishing later is ignored; the header (~46-50) says the opposite"
    - path: "scripts/release-ci-gate.test.ts"
      issue: "WR-05: case 'passes when one run succeeded and another is still in progress' pins the lenient rule"
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-06: getList treats every non-2xx, non-5xx status as fatal, including 429 and rate-limit 403; fetchJson drops the headers needed to tell them apart; the 50-minute wait leaves ~14 minutes over the measured 36-minute ubuntu job"
    - path: ".github/workflows/release.yml"
      issue: "WR-06: ci-passed job timeout-minutes and wait budget (~109-131); IN-15: comment blocks (~33-35, ~146-154) say environment plus trusted publisher suffice and omit the v* tag ruleset"
    - path: "CONTRIBUTING.md"
      issue: "WR-05: ~131-136 describes a strict rule the code does not apply; WR-06: ~150-152 gives a timeout or API refusal the same remedy (new version) as red CI, though nothing was staged"
    - path: "install/uninstall.ts"
      issue: "IN-14: line 2696 builds the 'to remove that install' command from this run's agent flags, not the agents the subfolder install recorded"
  missing:
    - "WR-05 strict rule: pass only when every counted job has completed and none failed; wait otherwise; update the unit test, the script header and CONTRIBUTING.md to match"
    - "WR-06: treat 429, and 403 with x-ratelimit-remaining: 0 or retry-after, as transient (fetchJson returns those headers); raise the job timeout-minutes and the default wait together, wait below the job timeout (or count from the ci run's run_started_at); CONTRIBUTING.md separates red CI (next version) from timeout or API refusal (re-run failed jobs on the same release run)"
    - "IN-14: build the uninstall command with no agent flag, as install's warning does (install.ts ~747)"
    - "IN-15: both release.yml comment blocks add that a tag ruleset limits who may create v* tags (CONTRIBUTING.md step 2)"
    - "CONTRIBUTING.md release record: steps 1 and 2 of 'Protecting the publish job' were applied 2026-11-30 (policy 68834987, ruleset 28377435) by the agent at the maintainer's instruction"
  debug_session: "none: diagnosis taken from 46-REVIEW.md and re-checked against the code on 2026-11-30 (ciGateVerdict 115-131, getList 163-164, DEFAULT_TIMEOUT_MINUTES 69 with job timeout-minutes 60, uninstall.ts 2696)"
  resolved_by: 46-17-PLAN.md
  resolved_at: 2026-11-30
  resolution_note: "Closed by plans 46-15, 46-16 and 46-17 (all carry gap_ids [G-46-4] and have SUMMARYs); 46-17 is the last of the three. Re-verification 2026-11-30T10:40Z lists G-46-4 under gaps_closed. Agent re-ran the targeted tests 2026-11-30 10:36: release-ci-gate, release-workflow, target-rules, message-references, agents-record, 5 files, 409 passed."

- gap_id: G-46-6b
  gap_id_note: "Fresh id: the 2026-11-29 UAT used G-46-6 for WR-01 to WR-04, closed by plans 46-11 to 46-14 (gap_ids [G-46-6]); reusing it would let reconciliation credit this gap to those plans."
  truth: "The release CI gate waits for the tag-push ci run and for every listed run's test (ubuntu-latest) job; only failure, timed_out or no conclusion counts as red CI; the re-run remedy applies only when ci-passed is the run's only failed job; CONTRIBUTING.md, release.yml and the script header list the same re-run causes (review findings WR-07, WR-08, WR-09, IN-16 fixed)"
  status: failed
  reason: "User reported: pass, fix all findings (WR-07, WR-08, WR-09, IN-16)"
  severity: major
  test: 6
  root_cause: "Diagnosed by the incremental phase code review (46-REVIEW.md, 2026-11-30T10:26Z); per-finding causes in artifacts"
  artifacts:
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-07: ciGateVerdict(sha, observations) (~177) judges only jobs already listed; it has no tag and no run list, so a green main-push run alone passes before the tag-push run is listed, and a listed run with no test (ubuntu-latest) job adds nothing (seen() ~310 only logs it); runCiGate reads GITHUB_SHA (~328) but not GITHUB_REF_NAME; pollOnce drops run.head_branch"
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-08: ~179 counts every completed non-success conclusion as bad, and ~381 always logs RED_CI_NEXT_STEP, so cancelled/skipped/stale/action_required burn a version number"
    - path: "scripts/release-ci-gate.ts"
      issue: "WR-09: RERUN_NEXT_STEP (~124) says the maintainer may re-run the failed jobs, which also re-runs a red packed-install (D-07)"
    - path: "scripts/release-ci-gate.test.ts"
      issue: "WR-07: no test for a lone green main-push run or a listed run with no jobs; WR-08: the parameterised conclusion test (~133) does not check the remedy"
    - path: "scripts/release-workflow.test.ts"
      issue: "WR-09: ~480-481 checks CONTRIBUTING.md quotes RED_CI_NEXT_STEP and RERUN_NEXT_STEP word for word, so the line and the doc change together"
    - path: "CONTRIBUTING.md"
      issue: "WR-07: step 2 (~136-137) says the gate always waits for the tag-push run; WR-08: ~165-166 describes red CI only as a failed job, no 'do not cancel' line; WR-09: re-run bullet ~167-175 and ~194-196 use 'Re-run failed jobs' / gh run rerun --failed; IN-16: ~167-168 lists three re-run causes, not five"
    - path: ".github/workflows/release.yml"
      issue: "WR-07: comments ~26-27, ~114-115 say the gate always waits; WR-09/IN-16: ~43-47 re-run comment lacks the ci-passed-only condition and lists three causes"
  missing:
    - "WR-07: runCiGate validates GITHUB_REF_NAME as non-empty; pollOnce records head_branch and the run ids seen; ciGateVerdict waits while a listed push run on the sha has no counted job, and while no run with head_branch == tag is listed; keep the 90-minute deadline as backstop; tests (a) lone green main-push run with the tag set gives wait, (b) green run next to a listed run with no jobs gives wait; header and docs say the gate waits for the tag-push run by check, not by timing"
    - "WR-08: ciGateVerdict returns a remedy: failure, timed_out and a completed job with no conclusion are red; cancelled, skipped, stale and action_required are fail with the re-run remedy; runCiGate picks the line from the remedy; parameterised test checks the remedy per conclusion; CONTRIBUTING step 2 adds 'Do not cancel a ci run on the tagged commit; a cancelled run fails the gate'"
    - "WR-09: RERUN_NEXT_STEP and the CONTRIBUTING re-run bullet allow a re-run only when ci-passed is the run's only failed job, otherwise follow 'Never re-tag, never reuse a version'; name gh run rerun --job <ci-passed job id>; release.yml ~43-47 says the same; release-workflow.test.ts still passes on the word-for-word quote"
    - "IN-16: CONTRIBUTING.md and release.yml use the header's five causes: a timeout, an API refusal, a rate limit past the deadline, an invalid environment, or a response it could not read"
    - "46-REVIEW-DISPOSITION.md marks WR-07, WR-08, WR-09, IN-16 fixed with the plan and commits; release-ci-gate.js rebuilt and fresh"
  debug_session: "none: diagnosis taken from 46-REVIEW.md and re-checked against the code on 2026-11-30 (ciGateVerdict signature ~177, bad filter ~179, RED_CI_NEXT_STEP log ~381, RERUN_NEXT_STEP ~124, CONTRIBUTING ~162-175, release.yml ~44-45, release-workflow.test.ts ~480-481)"
