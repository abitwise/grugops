---
phase: 46-one-command-install-and-install-migrate-docs
verified: 2026-11-30T16:50:00Z
status: human_needed
score: 8/9 must-haves verified
covered_files:
  - .github/workflows/ci.yml
  - .github/workflows/packed-install.yml
  - .github/workflows/release.yml
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-01-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-01-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-02-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-02-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-03-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-03-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-04-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-04-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-05-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-05-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-06-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-06-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-07-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-07-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-08-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-08-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-09-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-09-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-10-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-10-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-11-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-11-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-12-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-12-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-13-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-13-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-14-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-14-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-15-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-15-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-16-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-16-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-17-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-17-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-18-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-18-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-19-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-19-SUMMARY.md
  - CONTRIBUTING.md
  - README.md
  - docs/how-it-works.md
  - docs/usage.md
  - install/README.md
  - install/grugops.js
  - install/grugops.ts
  - install/install.js
  - install/install.ts
  - install/uninstall.js
  - install/uninstall.ts
  - install/user-file.js
  - install/user-file.ts
  - package.json
  - scripts/release-ci-gate.js
  - scripts/release-ci-gate.test.ts
  - scripts/release-ci-gate.ts
  - scripts/release-workflow.test.ts
covered_digest: "v3:sha256:84d8c362af2ac8a4eb4a2fa6247f10bef0ac4564a0455b11c82268241c80aea0"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/9
  gaps_closed:
    - "G-46-9: WR-10 (a listed ci push run that completed without a test (ubuntu-latest) job now fails the gate at once, red for failure, startup_failure or no conclusion, the re-run step otherwise; only a run that has not completed keeps the wait), IN-17 (the unreachable wait is now a fail-closed assertion), IN-18 (one list of re-run conclusions and a remedy for each, in the gate header, release.yml and CONTRIBUTING.md), IN-19 (header note), IN-20 (rule-carrying test), IN-21 (CONTRIBUTING check before tagging) are fixed in code, tests and documents"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "A release cannot stage unless ordinary CI passed on the tagged commit: every counted test (ubuntu-latest) job of every ci push run on that commit completed with success, a ci run from the push of the tag itself is among them, and a run that completed without the job fails the gate at once (the ci-passed job gates publish)"
    test: "On the next real release tag, watch the release run: ci-passed must poll the ci runs, wait for the tag-push run to be listed and for every ubuntu test job to finish, and publish must wait for it. Note whether the tag-push ci run is already listed at the first poll and what the log's [seen: ...] tail shows"
    expected: "ci-passed concludes success only after the tag-push ci run (head_branch equal to the tag) is listed and every ci push run's ubuntu test job on the tagged commit concluded success; publish does not start before"
    why_human: "Inside a real release run the gate has never executed. Unit tests use injected fetch, sleep and clock. I ran the compiled gate against the live GitHub API with a user token for the rc.1 commit again in this round (PASS naming runs 46276278011 and 46271687399, both of which have a run-level conclusion of failure from the windows leg and a green ubuntu job, so the run-level check is proven not to over-fire on the real shape). It does not prove the job's own GITHUB_TOKEN with actions: read, the 30-second polling over a 36 to 48 minute wait, the rate-limit headers, or the run-listing timing after a real tag push"
human_verification:
  - test: "Immediately before the next release tag, replace the trusted publisher with one that requires the environment (npm trust revoke, then npm trust github grugops --file release.yml --repo abitwise/grugops --env npm-release --allow-stage-publish) (CONTRIBUTING.md step 4)"
    expected: "npm trust list grugops shows the environment npm-release; the next tag run stages through it"
    why_human: "npm-side account action needing the maintainer's 2FA; an agent can neither run nor read it. Deliberately deferred to just before the next tag (a new configuration expires in 2 days). UAT test 2 recorded 'skipped' on purpose"
  - test: "On npmjs.com confirm what 'Require two-factor authentication and disallow bypass 2fa tokens (recommended)' blocks, and that trusted publishing still works under it (UAT test 3, blocked)"
    expected: "Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (record this as a narrower guarantee); the next staged publish proves OIDC publishing still works"
    why_human: "The maintainer confirmed the label by typed name; whether npm's label equals D-05's intent is UNKNOWN - verify and an agent cannot read the setting. Needs the next staged publish"
  - test: "Read CONTRIBUTING.md 'Each release' steps 2 and 5 (plan 46-19 coverage item D4 and plan 46-18 item D5): the run-level rule, the check before tagging, the one list of re-run conclusions and the four per-conclusion first steps"
    expected: "Step 2 says every ci push run on the commit counts, branch runs included, gives the gh run list check and says a run that completed without the ubuntu job fails the gate at once; step 5 lists cancelled, stale, action_required, skipped or any other conclusion that is not red CI with a first step for each, limits the re-run to ci-passed alone, only when it is the only failed job, and sends a red packed-install to the next version"
    why_human: "Wording quality is a judgment; I read the text (lines 129-205) and it matches the code and release.yml, but the maintainer's reading is the stated acceptance"
  - test: "Triage the two new warnings WR-11 and WR-12 and the info items IN-22 to IN-25 of the incremental review (46-REVIEW.md, 2026-11-30T16:35Z; WR-11 and the four info items are in 46-REVIEW-DISPOSITION.md as open): fix, defer or skip each before the next release tag"
    expected: "Each marked fixed, deferred or skipped by a human. WR-11 first: the gate matches the literal job name test (ubuntu-latest) and nothing pins it to ci.yml, so a renamed or reshaped matrix now fails every release at once with the red-CI step 'fix the code and ship as the next version' although the code is fine. WR-12: the pre-tag check in CONTRIBUTING.md (gh run list) cannot show the ubuntu job's result and finds only cancelled runs"
    why_human: "Both are real, confirmed against code (ci.yml lines 27-34 build the name from a matrix with no test tying it to REQUIRED_CI_JOB). Neither stages red code or breaks a roadmap criterion or requirement; WR-11 can misdiagnose a release as red CI and cost a version number. Whether to fix now or after the next release is a maintainer decision"
  - test: "Optionally open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and look at the rendered provenance badge"
    expected: "A provenance badge linking to release run 46276277925"
    why_human: "UAT test 5 passed on registry attestation data; the rendered page was not viewed"
---

# Phase 46: One-command install and install --migrate docs Verification Report

**Phase Goal:** A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Verified:** 2026-11-30T16:50:00Z
**Status:** human_needed
**Re-verification:** Yes, after gap closure G-46-9 (plan 46-19)

The goal holds. Gap round 46-19 did what it claimed. I read `ciGateVerdict`, `pollOnce` and `seen` in `scripts/release-ci-gate.ts`, called the compiled `.js` directly with ten observation sets, read the gate once against the live GitHub API, re-read CONTRIBUTING.md steps 2 and 5, release.yml and the disposition, and re-ran the targeted tests, the freshness check and the type check. Nothing in the install, update, check, migrate and remove path changed in this round (the diff `142be229..HEAD` for code touches only the release gate, its two test files, `release.yml` and `CONTRIBUTING.md`; no file under `install/`). What remains needs a human: two npm-side steps, the first in-run execution of the CI gate, a reading of the CONTRIBUTING.md wording, and triage of the new warnings WR-11 and WR-12.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `npx grugops@<version> --<agent>` from the README installs without cloning; the same form runs uninstall, update, `--check`, `--migrate`, `--dry-run`; README shows `npx.cmd` | VERIFIED (regression check) | `scripts/install-docs.test.ts` passes today. `npm view grugops dist-tags` today: `latest` and `next` both `3.1.0-rc.1`. No `install/*` file changed in 46-19. The registry install run itself was done in 46-10 and is carried forward. |
| 2 | Refuses Node below 22, the home directory and a non-repository; from a subfolder targets the git top level; follow-ups are the versioned npx form; uninstall restores the tree | VERIFIED (regression check) | `install/target-rules.test.ts`, `install/message-references.test.ts`, `install/agents-record.test.ts` pass today (896 tests across 8 files in one run). `install/` is unchanged. |
| 3 | Packed tarball carries every file the installer reads, no runtime deps, no lifecycle scripts; a packed-install test gates each release, green on ubuntu and windows | VERIFIED (regression check) | `npm run freshness` today: 103 committed `.js` files match a rebuild; `npx tsc --noEmit` exits 0. CI conclusions were not re-queried. |
| 4 | `npm view grugops` shows rc.0 under `next`, hand-published; afterwards CI-only trusted publishing, staged until a named human approves, no long-lived token | VERIFIED (see residuals) | `release.yml`: tag-triggered; `publish` has `needs: [packed-install, ci-passed]`; no npm token; `environment: npm-release`. Registry at rc.1 under both tags. The npm-side binding of the trusted publisher is a human step (item 1). |
| 5 | PROJECT.md Out of Scope amendment; README plugin one-liner as a second Claude-Code-only path with one plugin name; README, usage and how-it-works name `install --migrate` and link the pre-v3 page | VERIFIED | `scripts/install-docs.test.ts` passes; UAT 3 and 4 results from the earlier round unchanged. |
| 6 | G-46-6: WR-01 to WR-04 fixed (missing target refused, subfolder install warned, release CI gate, publish job names an environment) | VERIFIED in code and tests | `target-rules.test.ts` and `release-workflow.test.ts` pass today. |
| 7 | G-46-1: the npm package requires 2FA and disallows tokens (D-05) | ? UNCERTAIN (human-confirmed, not agent-verifiable) | Not counted in the score. UAT test 3 is `blocked` on the maintainer reading the npmjs.com setting and the next staged publish. |
| 8 | G-46-4: strict CI-gate pass rule, rate-limit and slow-run handling, flag-less uninstall command, `release.yml` comments (WR-05, WR-06, IN-14, IN-15) | VERIFIED (regression check) | Targeted tests pass; `DEFAULT_TIMEOUT_MINUTES = 90`, `MAX_TIMEOUT_MINUTES = 110`, both next-step constants exist and are held word for word in CONTRIBUTING.md. |
| 9 | G-46-6b and G-46-9: the release CI gate checks for the tag-push ci run (WR-07), gives a cancelled or skipped ci job the re-run remedy (WR-08), limits the re-run to `ci-passed` alone (WR-09), lists one set of re-run causes in the gate header, `release.yml` and `CONTRIBUTING.md` (IN-16, IN-18), and fails at once on a ci push run that completed without the ubuntu job (WR-10) | VERIFIED in code, tests and documents; in-run behavior unproven (see behavior-unverified) | **WR-10:** `CiRunSeen` carries `status` and `conclusion`, validated string-or-null in `pollOnce` (lines 409-414 area; a wrong type is a fatal read, then the re-run step). I called the compiled `ciGateVerdict` with ten sets. A tag-push run green plus a jobless completed `startup_failure` run: `fail`/`red`, reason names run 12, `startup_failure` and "without". Jobless `cancelled`: `fail`/`rerun`, "not red CI by the gate's rule". Jobless completed with null conclusion: `fail`/`red`. Jobless `timed_out`: `fail`/`rerun`. Jobless `in_progress` or null status: `wait`. A lone jobless `startup_failure` run: `fail`/`red` before the tag run is listed. Both runs green at job level with a run-level `failure` (the real rc.1 shape): `pass`. A bad job plus a jobless cancelled run: `fail`/`red` (red wins across jobs and runs). **IN-17:** the unreachable wait is now `if (counted.length === 0) throw` before the pass, which `main()`'s catch turns into FAIL plus `RERUN_NEXT_STEP`; `grep -F "(a guard)"` finds nothing. **IN-18:** `RERUN_NEXT_STEP` carries the per-conclusion remedies (cancelled or stale: re-run that ci run; action_required: approve it; skipped and any other: next version); the FAIL reason says "not red CI by the gate's rule"; CONTRIBUTING.md step 5 lists the same set and the same four first steps. **IN-19/20/21:** header note, rule-carrying test, and step 2's "branch runs included" plus `gh run list --workflow ci.yml --commit <sha> --event push` are present. Live read: `GH_TOKEN=$(gh auth token) ... GITHUB_SHA=a9de9a47... GITHUB_REF_NAME=v3.1.0-rc.1 node scripts/release-ci-gate.js` printed `PASS ... runs: 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1`, exit 0. I confirmed with `gh api` that both runs are `completed`/`failure` at run level, so the run-level check applies only to runs with no counted job, as designed. |

**Score:** 8/9 truths verified (truth 7 is human-confirmed and excluded from the score, routed to human verification). The CI gate (truth 9, also 6's WR-03 and 8) is present and wired but behavior-unverified inside a real release run.

`behavior_unverified: 1`. The gate's decision logic has behavioral evidence: unit tests pass with injected fetch, sleep and clock, I called `ciGateVerdict` directly, and I read the real GitHub Actions API once with a user token and the gate PASSed on rc.1's two runs. That upgrades the response-shape risk but not the in-run risk (the job's own `GITHUB_TOKEN` with `actions: read`, the long poll, the run-listing timing after a real tag push). It is not FAILED and is carried in `behavior_unverified_items` and the human list.

### Open review findings: do they block the goal?

The incremental review after 46-19 (46-REVIEW.md, 16:35Z) found 0 critical, 2 warning, 4 info, and confirmed WR-10 and IN-17 to IN-21 fixed. Disposition (75e7949f): 37 findings, 18 open.

| Finding | What it is | Blocks the phase goal? | Classification |
|---------|-----------|------------------------|----------------|
| WR-11 | `REQUIRED_CI_JOB` is the literal `test (ubuntu-latest)`; `ci.yml` builds it from `name: test (${{ matrix.os }})` and `os: [ubuntu-latest, windows-latest]` (I read lines 27-34). No test ties them. Since WR-10 a rename makes every listed run completed-without-job, and because every run now concludes `failure` (windows leg) it ends at once with the red-CI step, a misdiagnosis | No. It costs a release attempt or a version number on a future rename; nothing red stages. The roadmap criteria and INST-07 are met | Warning, human triage |
| WR-12 | The pre-tag check in CONTRIBUTING.md (`gh run list`) shows only cancelled runs and cannot show the ubuntu job's result | No (documentation reach) | Warning, human triage |
| IN-22 to IN-25 | Reason text for a jobless `startup_failure`, an IN-20 test that asserts a sentence about staging rather than about cancelled jobs, differing `timed_out` remedies at run and job level, a repeated test helper | No | Info |
| IN-13 | Stray `TARGET` redirect in checkout mode | No | Skipped by the maintainer at UAT |
| IN-01 to IN-12 | Earlier info findings | No | Open info, unchanged |

None breaks a must-have. WR-11 and WR-12 are real and sit in the release gate this round changed, so they go to the maintainer before the next release tag (human item 4). The IN-23 note matters to the plan's own acceptance: IN-20 is marked fixed, but the reviewer reports the replacement assertion still does not say a cancelled job is not red. It is info-level and does not change the verdict.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/release-ci-gate.ts` / `.js` | run status and conclusion read, at-once fail, fail-closed assertion, neutral reason, one list | VERIFIED | `ciGateVerdict`, `pollOnce`, `seen` and the header read; `.js` fresh (`npm run freshness`: 103 fresh); no new import (only `./is-entry.js`) |
| `scripts/release-ci-gate.test.ts`, `scripts/release-workflow.test.ts` | tests pinning WR-10, IN-17 to IN-21 and document agreement | VERIFIED | 8 files, 896 tests pass today (these two plus install-docs, version-agreement, target-rules, agents-record, message-references and check-foundation-guards) |
| `.github/workflows/release.yml` | comments with the run-level rule and the one list | VERIFIED | `startup_failure` and the five causes present (lines 53, 137); wiring unchanged |
| `CONTRIBUTING.md` | steps 2 and 5, the two next-step lines, the check before tagging | VERIFIED | read lines 125-205; the fenced next-step lines match `RED_CI_NEXT_STEP` and `RERUN_NEXT_STEP` word for word |
| `46-REVIEW-DISPOSITION.md` | WR-10, IN-17 to IN-21 `fixed` with plan 46-19's commits | VERIFIED | rows at lines 169-174 name plan 46-19 and commits; the file now also holds WR-11 and later findings (open 18 of 37) |
| `install/*`, `package.json`, README, docs | unchanged by plan 46-19 | VERIFIED (regression check) | no `install/` file in the plan's commit range; docs and target-rule tests pass |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `release.yml ci-passed` | `scripts/release-ci-gate.js` | `run: node scripts/release-ci-gate.js` | WIRED | read; in-run behavior unproven (behavior-unverified item) |
| `release.yml publish` | `ci-passed`, `packed-install` | `needs: [packed-install, ci-passed]` | WIRED | read |
| `pollOnce` run status and conclusion | `ciGateVerdict` at-once fail | `CiRunSeen.status` / `.conclusion` | WIRED | proven by direct calls and the live read |
| fail verdict `remedy` | `runCiGate` choice of `RED_CI_NEXT_STEP` or `RERUN_NEXT_STEP` | `remedy` field | WIRED | direct calls show `red` and `rerun` as designed |
| `CONTRIBUTING.md` next-step quotes | `RED_CI_NEXT_STEP`, `RERUN_NEXT_STEP` | word-for-word, held by `release-workflow.test.ts` | WIRED | tests pass |

### Data-Flow Trace (Level 4)

Not applicable: nothing renders dynamic data. The data that matters is the installed tree, the printed messages and the gate's verdicts, all exercised above. The gate's data source is the real GitHub Actions API, read live (see spot-checks).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Run-level check and remedies | called `ciGateVerdict` of `scripts/release-ci-gate.js` with ten observation sets | startup_failure jobless `fail/red`; cancelled jobless `fail/rerun`; null-conclusion jobless `fail/red`; timed_out jobless `fail/rerun`; in_progress and null-status jobless `wait`; lone startup_failure `fail/red`; both green jobs with run-level failure `pass`; job cancelled `fail/rerun`; job failure plus jobless cancelled `fail/red` | PASS |
| Live gate read | `GH_TOKEN=$(gh auth token) GITHUB_REPOSITORY=abitwise/grugops GITHUB_SHA=a9de9a47... GITHUB_REF_NAME=v3.1.0-rc.1 node scripts/release-ci-gate.js` | `PASS ... 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1`, exit 0 (read-only; user token, not the job token) | PASS |
| Real run shape | `gh api .../workflows/ci.yml/runs?head_sha=a9de9a47...&event=push` | both runs `completed`/`failure`, attempt 1; the gate passes anyway because each has a green ubuntu job | PASS |
| Targeted tests | `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts scripts/install-docs.test.ts scripts/version-agreement.test.ts install/target-rules.test.ts install/agents-record.test.ts install/message-references.test.ts scripts/check-foundation-guards.test.ts` | 8 files, 896 passed (TMPDIR in the scratchpad) | PASS |
| Build freshness | `npm run freshness` | 103 committed `.js` fresh | PASS |
| Types | `npx tsc --noEmit` | exit 0 | PASS |
| Registry state | `npm view grugops dist-tags` | `latest` and `next` at `3.1.0-rc.1` | PASS |
| Full suite | not re-run by me (over 10 minutes, EDQUOT risk). Orchestrator's post-merge gate on HEAD after 46-19: 13,224 tests, 13,221 passed, 1 failed, 2 pending, no EDQUOT | the single failure is `install/installer-fs-census.test.ts` ("UNCLASSIFIED node:fs export openAsBlobSync"): Node v26.12.1 on this machine adds an fs export the census does not classify. It is the known environmental red already in the 46-09 baseline, and 46-19 changed no file under `install/` | PASS (pre-existing, environmental; taken from the orchestrator's report) |

### Probe Execution

No `probe-*.sh` is declared or present for this phase. Step 7c: SKIPPED (no probes).

### Requirements Coverage

All 11 IDs (INST-01 to INST-10, DOC-01) are claimed by plan frontmatter (grep of every `requirements:` block gives exactly these 11) and mapped to Phase 46 in REQUIREMENTS.md as `[x]` / `Complete`. No orphans. Plan 46-19 claims INST-07 only and adds no new ID.

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| INST-01 | 46-04, 46-05, 46-09, 46-10 | SATISFIED | Truth 1 |
| INST-02 | 46-04, 46-05, 46-08, 46-11, 46-12 | SATISFIED | Truth 1 |
| INST-03 | 46-04, 46-06 | SATISFIED | Node floor tests (`install/` unchanged) |
| INST-04 | 46-02, 46-03, 46-11, 46-12, 46-16 | SATISFIED | Truths 2, 6, 8 |
| INST-05 | 46-05, 46-12 | SATISFIED | Truth 2 |
| INST-06 | 46-01, 46-06, 46-07 | SATISFIED | Truth 3 |
| INST-07 | 46-01, 46-07, 46-09, 46-10, 46-13, 46-14, 46-15, 46-17, 46-18, 46-19 | SATISFIED; hardening still needs human step 1 (trusted publisher bound to the environment) and the first in-run gate execution | Truths 4, 8, 9 |
| INST-08 | 46-08 | SATISFIED | PROJECT.md wording; maintainer "yes" (UAT 4, earlier round) |
| INST-09 | 46-08, 46-09 | SATISFIED | README plugin line; UAT 3 |
| INST-10 | 46-06, 46-08, 46-09, 46-10 | SATISFIED | README `npx.cmd`; Windows packed-install jobs (earlier run) |
| DOC-01 | 46-08, 46-09 | SATISFIED | Truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/release-ci-gate.ts`, `.github/workflows/release.yml`, `CONTRIBUTING.md` | n/a | TBD, FIXME, XXX markers | none | grep over the three files found no match |
| `scripts/release-ci-gate.ts` | 143, 262-278 | WR-11: the required job name is not pinned to `ci.yml`; a rename fails every release at once as red CI | Warning | misdiagnosis and a possibly spent version; nothing red stages |
| `CONTRIBUTING.md` | step 2 | WR-12: the pre-tag check cannot show the ubuntu job's result | Warning | documentation reach only |
| `scripts/release-workflow.test.ts` | n/a | IN-23: the IN-20 assertion checks a sentence about staging, not about a cancelled job | Info | weak test |

### Human Verification Required

See the `human_verification` and `behavior_unverified_items` lists in the frontmatter. Compared with the earlier report:

| Earlier item | Now |
|---|---|
| Trusted publisher bound to the environment | Still open, deferred on purpose to just before the next tag (UAT 2 skipped) |
| npm lockdown label | Still open (UAT 3 blocked) |
| First live run of the CI gate | Still open; the live read was repeated (response shape and the run-level `failure` plus green job case proven), still needs an in-run execution (UAT 7 blocked) |
| Read CONTRIBUTING steps 2 and 5 | Still open, now also covers the run-level rule, the check before tagging and the four per-conclusion steps |
| Triage WR-10 and IN-17 to IN-21 | Closed: fixed by plan 46-19; G-46-9's resolution still has to be recorded in 46-UAT.md by `/gsd-verify-work` (this plan did not edit that file) |
| New: triage WR-11, WR-12, IN-22 to IN-25 | Open |
| Provenance badge | Passed on registry data; rendered page optional |

Items that only a human can do stay human items: the npm lockdown label and the trusted-publisher step before the next release tag. I have not marked either verified. I pushed no tag, re-ran no workflow, changed no GitHub or npm setting and approved no stage (plan prohibition D-03); the only network calls were read-only `gh api`, `gh auth token` and `npm view`.

### Gaps Summary

No must-have failed and no blocker was found. Status is `human_needed` because the ordered decision tree gives human items priority over `passed`: two npm-side human steps, the first in-run execution of the CI gate, the wording read the plan asked for, and triage of the new warnings WR-11 and WR-12.

G-46-9 is closed. A ci run that completed without the ubuntu job now ends the gate at once with a remedy that fits its conclusion; the unreachable wait is a fail-closed assertion; the gate header, `release.yml` and `CONTRIBUTING.md` give one list with a first step for each conclusion; and the real rc.1 shape (run-level `failure`, green ubuntu job) still passes. The one thing to act on before the next release tag is WR-11, which the maintainer can fix, defer or skip; it does not defeat the phase goal, a pinned `npx grugops@<version>` command that installs, updates, checks, migrates and removes, which the registry and the carried-forward live runs demonstrate.

Out of scope and unchanged: `test (windows-latest)` failures (CAP-02, HOST-02) and the environmental `openAsBlobSync` failure in the full suite (Node v26.12.1 on this machine; pre-existing).

---

_Verified: 2026-11-30T16:50:00Z_
_Verifier: Claude (gsd-verifier)_
