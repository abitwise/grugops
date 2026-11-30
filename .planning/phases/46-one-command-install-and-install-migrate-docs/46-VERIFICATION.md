---
phase: 46-one-command-install-and-install-migrate-docs
verified: 2026-11-30T21:58:00Z
status: human_needed
score: 9/11 must-haves verified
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
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-20-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-20-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-21-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-21-SUMMARY.md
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
covered_digest: "v3:sha256:a2a3bcff1b7a0d8fbd5053cac96b6498d55109e320c1279fa48b153158b8545e"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/10
  gaps_closed:
    - "G-46-12 and G-46-13 (plan 46-21): WR-13 (CONTRIBUTING step 2 prints each run's own status/conclusion beside the ubuntu job's state, with a four-case list of what each line means), IN-26 (the ci.yml hint only on a jobless run that listed other jobs), IN-27 (ubuntuTestJobName returns null on a matrix exclude or include), IN-28 (CONTRIBUTING gives the lasting reason the run conclusion is not enough) are fixed in code, tests and documents"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "A release cannot stage unless ordinary CI passed on the tagged commit: every counted test (ubuntu-latest) job of every ci push run on that commit completed with success, a ci run from the push of the tag itself is among them, a run that completed without the job fails the gate at once, and the job name the gate requires is the one ci.yml produces (the ci-passed job gates publish)"
    test: "On the next real release tag, watch the release run: ci-passed must poll the ci runs, wait for the tag-push run to be listed and for every ubuntu test job to finish, and publish must wait for it. Note whether the tag-push ci run is already listed at the first poll and what the log's [seen: ...] tail shows"
    expected: "ci-passed concludes success only after the tag-push ci run (head_branch equal to the tag) is listed and every ci push run's ubuntu test job on the tagged commit concluded success; publish does not start before"
    why_human: "Inside a real release run the gate has never executed. Unit tests use injected fetch, sleep and clock; direct calls of the compiled verdict and a live read with a user token pass. That does not prove the job's own GITHUB_TOKEN with actions: read, the 30-second polling over a 36 to 48 minute wait, the rate-limit headers, or the run-listing timing after a real tag push"
human_verification:
  - test: "Immediately before the next release tag, replace the trusted publisher with one that requires the environment (npm trust revoke, then npm trust github grugops --file release.yml --repo abitwise/grugops --env npm-release --allow-stage-publish) (CONTRIBUTING.md step 4 of Protecting the publish job)"
    expected: "npm trust list grugops shows the environment npm-release; the next tag run stages through it"
    why_human: "npm-side account action needing the maintainer's 2FA; an agent can neither run nor read it. Deliberately deferred to just before the next tag (a new configuration expires in 2 days). UAT test 2 recorded 'skipped' on purpose"
  - test: "On npmjs.com confirm what 'Require two-factor authentication and disallow bypass 2fa tokens (recommended)' blocks, and that trusted publishing still works under it (UAT test 3, blocked)"
    expected: "Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (record this as a narrower guarantee); the next staged publish proves OIDC publishing still works"
    why_human: "Whether npm's label equals D-05's intent is UNKNOWN - verify and an agent cannot read the setting. Needs the next staged publish"
  - test: "Before the next release tag, run the CONTRIBUTING.md step-2 check once on the commit to be tagged and read step 2 (plan 46-21 coverage item D1, the plan's end-of-phase human-check)"
    expected: "One line per ci push run showing the run's status/conclusion and the ubuntu job's state; the four-bullet list of meanings reads correctly for what is printed"
    why_human: "Wording quality is a judgment. Tests hold the command and some phrases, not the reading. I ran the command read-only earlier on the rc.1 commit (two completed/success lines) and ran the jq filter on a planted queued, jobless run (prints 'queued/: test (ubuntu-latest) missing')"
  - test: "Triage the three info findings of the incremental review after 46-21 (46-REVIEW.md, 2026-11-30T21:50Z; all open in 46-REVIEW-DISPOSITION.md): IN-29 (a second copy of flatOf in release-workflow.test.ts), IN-30 (the 'fails every run today' claim removed from CONTRIBUTING.md by IN-28 still stands at release-ci-gate.ts line 37 and release.yml line 129), IN-31 (the step-2 meanings test pins only two of the four meanings)"
    expected: "Each marked fixed, deferred or skipped by a human"
    why_human: "Info findings; none breaks a roadmap criterion or requirement. Whether to fix before the next release tag is a maintainer decision"
  - test: "Optionally open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and look at the rendered provenance badge"
    expected: "A provenance badge linking to release run 46276277925"
    why_human: "UAT test 5 passed on registry attestation data; the rendered page was not viewed"
---

# Phase 46: One-command install and install --migrate docs Verification Report

**Phase Goal:** A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Verified:** 2026-11-30T21:58:00Z
**Status:** human_needed
**Re-verification:** Yes, after gap closure G-46-12 and G-46-13 (plan 46-21)

The goal holds. Plan 46-21 did what it claimed. This round I read `ciGateVerdict` in `scripts/release-ci-gate.ts`, called the compiled verdict in `scripts/release-ci-gate.js` with three observation sets, read the new CONTRIBUTING.md step 2 text and ran its jq filter on a planted queued run, read `ubuntuTestJobName` and its new tests, re-ran the two targeted test files and the freshness check, and diffed the tree against the prior report's commit. Nothing in the install, update, check, migrate and remove path changed: `git diff 9d8e6910..HEAD` over `install`, `package.json`, `README.md`, `docs` and `.github` is empty. The five files plan 46-21 changed are CONTRIBUTING.md, `scripts/release-ci-gate.ts`/`.js`, `scripts/release-ci-gate.test.ts` and `scripts/release-workflow.test.ts`. What remains needs a human: two npm-side steps, the first in-run execution of the CI gate, a read of the step-2 check, and triage of three new info findings.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `npx grugops@<version> --<agent>` from the README installs without cloning; the same form runs uninstall, update, `--check`, `--migrate`, `--dry-run`; README shows `npx.cmd` | VERIFIED (regression check) | No change to `install/`, `package.json`, README or docs since the prior report's commit. The registry install run (46-10) is carried forward. Full suite (orchestrator, HEAD bd8c259a) 13,241 of 13,244 pass; the one failure is environmental, see spot-checks. |
| 2 | Refuses Node below 22, the home directory and a non-repository; from a subfolder targets the git top level; follow-ups are the versioned npx form; uninstall restores the tree | VERIFIED (regression check) | `install/` unchanged since the prior report; covered by the orchestrator's full suite. |
| 3 | Packed tarball carries every file the installer reads, no runtime deps, no lifecycle scripts; a packed-install test gates each release, green on ubuntu and windows | VERIFIED (regression check) | `npm run freshness` today: "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources"; orchestrator reports `npx tsc --noEmit` passes. `packed-install.yml` unchanged. |
| 4 | `npm view grugops` shows rc.0 under `next`, hand-published; afterwards CI-only trusted publishing, staged until a named human approves, no long-lived token | VERIFIED (see residuals) | `release.yml`: tag-triggered, `publish` needs `[packed-install, ci-passed]`, no npm token, `environment: npm-release`; workflows unchanged this round. The npm-side binding of the trusted publisher is a human step (human item 1). |
| 5 | PROJECT.md Out of Scope amendment; README plugin one-liner as a second Claude-Code-only path with one plugin name; README, usage and how-it-works name `install --migrate` and link the pre-v3 page | VERIFIED (regression check) | Unchanged since the earlier round. |
| 6 | G-46-6: WR-01 to WR-04 fixed (missing target refused, subfolder install warned, release CI gate, publish job names an environment) | VERIFIED in code and tests | `install/` and workflows unchanged; `release-workflow.test.ts` passes today. |
| 7 | G-46-1: the npm package requires 2FA and disallows tokens (D-05) | ? UNCERTAIN (human-confirmed, not agent-verifiable) | Not counted in the score. UAT test 3 is `blocked` on the maintainer reading the npmjs.com setting and the next staged publish. |
| 8 | G-46-4: strict CI-gate pass rule, rate-limit and slow-run handling, flag-less uninstall command, `release.yml` comments (WR-05, WR-06, IN-14, IN-15) | VERIFIED (regression check) | `release-ci-gate.test.ts` and `release-workflow.test.ts` pass (217 tests); next-step constants quoted word for word in CONTRIBUTING.md step 5 (lines 187-188 against the `.ts`), held by a test. |
| 9 | G-46-6b and G-46-9: the gate checks for the tag-push ci run (WR-07), gives a cancelled or skipped ci job the re-run remedy (WR-08), limits the re-run to `ci-passed` alone (WR-09), lists one set of re-run causes (IN-16, IN-18), fails at once on a ci push run that completed without the ubuntu job (WR-10) | VERIFIED in code, tests and documents; in-run behavior unproven (see behavior-unverified) | Direct call of the compiled `ciGateVerdict` today: a completed run without the job, no jobs listed, gives `fail`/`red`; a `completed/failure` run without the job gives `fail`/`red`; an `in_progress` run without the job gives `wait`. The 46-21 SUMMARY records a live read for the rc.1 commit with PASS; I did not repeat the live read this round (it was repeated in the earlier round and the gate logic path is unchanged apart from the hint text). |
| 10 | G-46-11: the gate cannot drift from ci.yml's job name unnoticed and a missing job is named as such (WR-11); the check before tagging shows each run's `test (ubuntu-latest)` job result (WR-12); true header reasons (IN-22, IN-24); release.yml states the cancelled-job rule (IN-23); one module-scope CONTRIBUTING, GATE and joined (IN-25) | VERIFIED | Closed in the previous round; `ci.yml` lines 27-34 still build the name from `test (${{ matrix.os }})` with `os: [ubuntu-latest, windows-latest]` and `ubuntuTestJobName` derives it; both test files pass today. |
| 11 | G-46-12 and G-46-13: the step-2 check prints each run's own `status/conclusion` beside the ubuntu job's state and tells a run not yet finished (gate waits) from one that completed without the job (gate fails at once), without contradicting itself (WR-13); the ci.yml hint appears only for a run that listed other jobs (IN-26); the agreement test fails on a matrix exclude or include (IN-27); CONTRIBUTING gives the lasting reason the run conclusion is not enough (IN-28) | VERIFIED in code, tests and documents; the text reading is a human item | **WR-13:** CONTRIBUTING.md lines 157-160 hold the loop asking `gh run view ... --json databaseId,headBranch,status,conclusion,jobs` and printing `run <id> (<branch>) <status>/<conclusion>: test (ubuntu-latest) <state>|missing`. I ran the jq filter on a planted queued jobless run: `run 1 (main) queued/: test (ubuntu-latest) missing`. The four-bullet list (lines 164-172) keys on the ubuntu job first and the run state second: not `completed` and ubuntu job not completed or missing: gate waits, check again; ubuntu job completed with another conclusion: gate fails at once, re-run once the run is `completed`; run `completed` and job missing: gate fails at once, re-run. This matches `ciGateVerdict` (not completed + no counted job = wait; completed + no counted job = fail). The old contradiction ("every run must show completed/success" with "a queued run is fine", and the `--json databaseId,headBranch,jobs` field list) is gone; the 46-21 executor says it was removed on purpose. **IN-26:** `release-ci-gate.ts` lines 283-297: `listedJobs(r.id)` gates the hint. Direct calls: jobless run with no listed jobs: reason "run 1 completed startup_failure without a test (ubuntu-latest) job", no hint; run whose listed jobs were only `test (ubuntu-latest, 22)`: "... without a test (ubuntu-latest) job (it listed other jobs; check that ci.yml still names it)". Both `fail`/`red`. **IN-27:** `release-workflow.test.ts` line 94 returns null on an `exclude:` or `include:` line in the test job's block; the test at line 206 plants both shapes against `ubuntuTestJobName` and expects null; passes. **IN-28:** CONTRIBUTING.md lines 151-153: "A run's own conclusion includes the `test (windows-latest)` leg, which the gate ignores, so it does not show whether the ubuntu job passed". No "today" claim remains in CONTRIBUTING.md (`grep today` finds none there). Disposition ledger marks WR-13, IN-26, IN-27, IN-28 `fixed`. |

**Score:** 9/11 truths verified. Truth 7 (human-confirmed, not agent-verifiable) is UNCERTAIN; truth 9 (present and wired, behavior unproven in a real release run) is the behavior-unverified one. Truths 10 and 11 share the same unproven in-run risk through the gate they document but are verified on their own claims.

`behavior_unverified: 1`. The gate's decision logic has behavioral evidence (unit tests with injected fetch, sleep and clock; direct calls of the compiled verdict; an earlier live read that passed). That does not prove the job's own `GITHUB_TOKEN` with `actions: read`, the long poll, or the listing timing after a real tag push. Not FAILED; carried in `behavior_unverified_items` and the human list.

### Open review findings: do they block the goal?

The incremental review after 46-21 (46-REVIEW.md, 2026-11-30T21:50Z) found 0 critical, 0 warning, 3 info, and confirmed WR-13, IN-26, IN-27, IN-28 fixed. Disposition: 15 of 44 open.

| Finding | What it is | Blocks the phase goal or a must-have? | Classification |
|---------|-----------|----------------------------------------|----------------|
| IN-29 | `release-workflow.test.ts` line 643 defines a `flatOf` that duplicates another copy IN-25 had cut to one | No | Info |
| IN-30 | The claim that the windows leg "fails every run today" is gone from CONTRIBUTING.md but remains at `release-ci-gate.ts` line 37 and `release.yml` line 129 (confirmed by grep) | No; comments only | Info |
| IN-31 | The step-2 meanings test pins two of the four meanings | No | Info |
| Earlier info findings | IN-01 to IN-13 and others | No | Open info, unchanged; IN-13 skipped by the maintainer at UAT |

None of the three affects installing, updating, checking, migrating or removing grugops, or INST-07's gate behavior. They go to maintainer triage (human item 4).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `CONTRIBUTING.md` | step 2 command with status and conclusion, four meanings, lasting reason | VERIFIED | read lines 140-215; command and bullets as described in truth 11 |
| `scripts/release-ci-gate.ts` / `.js` | ci.yml hint only when the run listed other jobs | VERIFIED | `.ts` lines 283-297; `.js` fresh (`npm run freshness`: 103 fresh); compiled verdict probed |
| `scripts/release-ci-gate.test.ts` | hint assertions adjusted for no-job runs | VERIFIED | passes (217 tests in the two files) |
| `scripts/release-workflow.test.ts` | exclude/include refusal, step-2 assertions, no old WR-12 assertions | VERIFIED | lines 94, 206-209, 643-665; passes |
| `46-REVIEW-DISPOSITION.md` | WR-13, IN-26, IN-27, IN-28 `fixed`; IN-29 to IN-31 `open` | VERIFIED | read |
| `install/*`, `package.json`, README, docs, `.github/*` | unchanged by plan 46-21 | VERIFIED (regression check) | empty diff since 9d8e6910 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `release.yml ci-passed` | `scripts/release-ci-gate.js` | `run: node scripts/release-ci-gate.js` | WIRED | workflow unchanged; in-run behavior unproven |
| `release.yml publish` | `ci-passed`, `packed-install` | `needs: [packed-install, ci-passed]` | WIRED | unchanged |
| `ci.yml` test job name | `REQUIRED_CI_JOB` | `ubuntuTestJobName` compared in `release-workflow.test.ts` | WIRED | passes; planted shapes (including exclude/include) fail closed |
| jobless-run FAIL item | ci.yml hint | `listedJobs` + `CI_WORKFLOW_FILE` | WIRED | direct calls show the hint only when other jobs were listed |
| step-2 command | `REQUIRED_CI_JOB` | `select(.name == "${REQUIRED_CI_JOB}")` in the test | WIRED | line 665 |
| `CONTRIBUTING.md` next-step quotes | the two constants | word-for-word, held by `release-workflow.test.ts` | WIRED | passes |

### Data-Flow Trace (Level 4)

Not applicable: nothing renders dynamic data. The data that matters is the installed tree, printed messages and the gate's verdicts, exercised above.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Verdicts with scoped hint | imported `ciGateVerdict` from the compiled `scripts/release-ci-gate.js` and called it with three observation sets | no-jobs jobless run: `fail`/`red`, no hint; renamed-job run: `fail`/`red`, hint present; `in_progress` jobless run: `wait` | PASS |
| Step-2 jq filter | the filter from CONTRIBUTING.md line 159 on a planted queued run with no jobs | `run 1 (main) queued/: test (ubuntu-latest) missing` | PASS |
| Targeted tests | `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts` | 2 files, 217 passed | PASS |
| Build freshness | `npm run freshness` | 103 committed `.js` fresh | PASS |
| Types and full suite | not re-run by me. Orchestrator on HEAD (code at bd8c259a): `npx tsc --noEmit` passes; full suite 13,244 tests, 13,241 passed, 1 failed, 2 pending, no EDQUOT | the single failure is `install/installer-fs-census.test.ts` ("every node:fs export whose name may mark a content read is classified", `openAsBlobSync`): Node v26.12.1 on this machine; same known environmental red as the 46-20 baseline; 46-21 touched no file under `install/` | PASS (pre-existing, environmental; taken from the orchestrator's report) |

### Probe Execution

No `probe-*.sh` is declared or present for this phase. Step 7c: SKIPPED (no probes).

### Requirements Coverage

All 11 IDs (INST-01 to INST-10, DOC-01) are claimed by plan frontmatter across 46-01 to 46-21 (a read of every `requirements:` block gives exactly these 11; 46-21 claims INST-07 only) and are mapped to Phase 46 in REQUIREMENTS.md as `Complete` (lines 141-151). No orphans.

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| INST-01 | 46-04, 46-05, 46-09, 46-10 | SATISFIED | Truth 1 |
| INST-02 | 46-04, 46-05, 46-08, 46-11, 46-12, 46-16 | SATISFIED | Truth 1 |
| INST-03 | 46-04, 46-06 | SATISFIED | Truth 2 (`install/` unchanged) |
| INST-04 | 46-02, 46-03, 46-11, 46-12, 46-16 | SATISFIED | Truths 2, 6, 8 |
| INST-05 | 46-05, 46-12 | SATISFIED | Truth 2 |
| INST-06 | 46-01, 46-06, 46-07 | SATISFIED | Truth 3 |
| INST-07 | 46-01, 46-07, 46-09, 46-10, 46-13 to 46-21 | SATISFIED; hardening still needs human step 1 (trusted publisher bound to the environment) and the first in-run gate execution | Truths 4, 8, 9, 10, 11 |
| INST-08 | 46-08 | SATISFIED | PROJECT.md wording; maintainer "yes" (UAT 4, earlier round) |
| INST-09 | 46-08, 46-09 | SATISFIED | README plugin line; UAT 3 |
| INST-10 | 46-06, 46-08, 46-09, 46-10 | SATISFIED | README `npx.cmd`; Windows packed-install jobs (earlier run) |
| DOC-01 | 46-08, 46-09 | SATISFIED | Truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| the five files changed by 46-21 | n/a | TBD, FIXME, XXX markers | none | no unreferenced debt marker found by the review or in my reads |
| `scripts/release-workflow.test.ts` | 643 | IN-29: second `flatOf` | Info | duplication |
| `scripts/release-ci-gate.ts`, `.github/workflows/release.yml` | 37, 129 | IN-30: "today" claim about the windows leg | Info | may go stale |
| `scripts/release-workflow.test.ts` | 645-665 | IN-31: two of four meanings pinned | Info | weaker test |

### Human Verification Required

See the `human_verification` and `behavior_unverified_items` lists in the frontmatter. Compared with the earlier report:

| Earlier item | Now |
|---|---|
| Trusted publisher bound to the environment | Still open, deferred on purpose to just before the next tag (UAT 2 skipped) |
| npm lockdown label | Still open (UAT 3 blocked) |
| First live run of the CI gate | Still open (UAT 7 blocked) |
| Read the step-2 check (D3) | Now plan 46-21 item D1: WR-13 is fixed, the text still needs a human read |
| Triage WR-13, IN-26 to IN-28 | Closed: fixed by plan 46-21; G-46-12 and G-46-13 still need their resolution recorded in 46-UAT.md by `/gsd-verify-work` (this verification did not edit that file) |
| New: triage IN-29 to IN-31 | Open |
| Provenance badge | Passed on registry data; rendered page optional |

I have not marked the npm lockdown label or the trusted-publisher step verified. I pushed no tag, re-ran no workflow, changed no GitHub or npm setting and approved no stage; this round made no network calls.

### Gaps Summary

No must-have failed and no blocker was found. Status is `human_needed` because the ordered decision tree gives human items priority over `passed`: two npm-side human steps, the first in-run execution of the CI gate, the step-2 wording read, and triage of three info findings.

G-46-12 and G-46-13 are closed. The pre-tag check prints each run's status and conclusion beside the ubuntu job's state and says what each combination means, matching the gate's wait-versus-fail-at-once rule; the ci.yml hint is scoped to runs that listed other jobs; the agreement test refuses a matrix exclude or include; and CONTRIBUTING.md gives the lasting reason instead of a claim true only today. The phase goal, a pinned `npx grugops@<version>` command that installs, updates, checks, migrates and removes, is unaffected by this round.

Out of scope and unchanged: `test (windows-latest)` failures (CAP-02, HOST-02) and the environmental `openAsBlobSync` failure in the full suite (Node v26.12.1 on this machine; pre-existing).

---

_Verified: 2026-11-30T21:58:00Z_
_Verifier: Claude (gsd-verifier)_
