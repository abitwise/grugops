---
phase: 46-one-command-install-and-install-migrate-docs
verified: 2026-11-30T20:15:00Z
status: human_needed
score: 8/10 must-haves verified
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
covered_digest: "v3:sha256:f0fb4873b6f439eafdca294a11f89676e007d07d7326fefe85cfb9bebf837502"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/9
  gaps_closed:
    - "G-46-11: WR-11 (ci.yml's ubuntu job name is derived and pinned to REQUIRED_CI_JOB by an agreement test; each jobless-run FAIL item says to check ci.yml), WR-12 (CONTRIBUTING step 2 prints each run's test (ubuntu-latest) job state), IN-22 (header gives the true reason), IN-23 (release.yml states the cancelled-job rule and a test asserts it), IN-24 (a skipped job or run, one header sentence on run-level timed_out), IN-25 (module-scope CONTRIBUTING, GATE, joined) are fixed in code, tests and documents"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "A release cannot stage unless ordinary CI passed on the tagged commit: every counted test (ubuntu-latest) job of every ci push run on that commit completed with success, a ci run from the push of the tag itself is among them, a run that completed without the job fails the gate at once, and the job name the gate requires is the one ci.yml produces (the ci-passed job gates publish)"
    test: "On the next real release tag, watch the release run: ci-passed must poll the ci runs, wait for the tag-push run to be listed and for every ubuntu test job to finish, and publish must wait for it. Note whether the tag-push ci run is already listed at the first poll and what the log's [seen: ...] tail shows"
    expected: "ci-passed concludes success only after the tag-push ci run (head_branch equal to the tag) is listed and every ci push run's ubuntu test job on the tagged commit concluded success; publish does not start before"
    why_human: "Inside a real release run the gate has never executed. Unit tests use injected fetch, sleep and clock. I ran the compiled gate against the live GitHub API with a user token for the rc.1 commit again (PASS naming runs 46276278011 and 46271687399). That does not prove the job's own GITHUB_TOKEN with actions: read, the 30-second polling over a 36 to 48 minute wait, the rate-limit headers, or the run-listing timing after a real tag push"
human_verification:
  - test: "Immediately before the next release tag, replace the trusted publisher with one that requires the environment (npm trust revoke, then npm trust github grugops --file release.yml --repo abitwise/grugops --env npm-release --allow-stage-publish) (CONTRIBUTING.md step 4)"
    expected: "npm trust list grugops shows the environment npm-release; the next tag run stages through it"
    why_human: "npm-side account action needing the maintainer's 2FA; an agent can neither run nor read it. Deliberately deferred to just before the next tag (a new configuration expires in 2 days). UAT test 2 recorded 'skipped' on purpose"
  - test: "On npmjs.com confirm what 'Require two-factor authentication and disallow bypass 2fa tokens (recommended)' blocks, and that trusted publishing still works under it (UAT test 3, blocked)"
    expected: "Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (record this as a narrower guarantee); the next staged publish proves OIDC publishing still works"
    why_human: "Whether npm's label equals D-05's intent is UNKNOWN - verify and an agent cannot read the setting. Needs the next staged publish"
  - test: "Before the next release tag, run the CONTRIBUTING.md step-2 check once on the commit to be tagged and read step 2 (plan 46-20 coverage item D3)"
    expected: "The loop prints one line per ci push run with the test (ubuntu-latest) job state; the text reads correctly. See WR-13: the line prints missing for a run whose jobs are not created yet and for a completed run without the job, and the text says a queued run is fine and also that every run must be completed/success"
    why_human: "Wording quality is a judgment, and WR-13 shows the wording is imprecise for one case. I ran the command read-only on the rc.1 commit: two completed/success lines"
  - test: "Triage WR-13, IN-26, IN-27 and IN-28 of the incremental review (46-REVIEW.md, 2026-11-30T19:50Z; all four open in 46-REVIEW-DISPOSITION.md): fix, defer or skip each before the next release tag"
    expected: "Each marked fixed, deferred or skipped by a human. WR-13 first: CONTRIBUTING step 2's check prints only the ubuntu job's state, so a run still queued and a run that completed without the job both print missing, though the gate waits for the first and fails the second at once; the text calls the first fine and tells the maintainer to re-run the second (gh run rerun refuses an in-progress run)"
    why_human: "WR-13 is a documentation defect in a manual pre-tag check; it breaks no roadmap criterion or requirement (see 'Open review findings'). Whether to fix now or after the next release is a maintainer decision"
  - test: "Optionally open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and look at the rendered provenance badge"
    expected: "A provenance badge linking to release run 46276277925"
    why_human: "UAT test 5 passed on registry attestation data; the rendered page was not viewed"
---

# Phase 46: One-command install and install --migrate docs Verification Report

**Phase Goal:** A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Verified:** 2026-11-30T20:15:00Z
**Status:** human_needed
**Re-verification:** Yes, after gap closure G-46-11 (plan 46-20)

The goal holds. Plan 46-20 did what it claimed. I read the gate's `ciGateVerdict` in the compiled `scripts/release-ci-gate.js` and the `.ts`, called the compiled verdict directly with four observation sets, read the gate once against the live GitHub API, ran the CONTRIBUTING.md step-2 command read-only on the rc.1 commit, re-read CONTRIBUTING.md steps 2 and 5 and the relevant `release.yml` and `release-workflow.test.ts` lines, and re-ran the targeted tests, the freshness check and the type check. Nothing in the install, update, check, migrate and remove path changed in this round: `git diff 7ab5ef70..HEAD -- install package.json README.md docs` is empty. The round's changes are confined to the release gate, its two test files, `release.yml` and `CONTRIBUTING.md`. What remains needs a human: two npm-side steps, the first in-run execution of the CI gate, a read of the step-2 check, and triage of the new review findings (WR-13 first).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `npx grugops@<version> --<agent>` from the README installs without cloning; the same form runs uninstall, update, `--check`, `--migrate`, `--dry-run`; README shows `npx.cmd` | VERIFIED (regression check) | `scripts/install-docs.test.ts` passes (909 tests in 8 files in one run today). `npm view grugops dist-tags` today: `latest` and `next` both `3.1.0-rc.1`. No `install/`, `package.json`, README or docs change since 46-19's head. The registry install run was done in 46-10 and is carried forward. |
| 2 | Refuses Node below 22, the home directory and a non-repository; from a subfolder targets the git top level; follow-ups are the versioned npx form; uninstall restores the tree | VERIFIED (regression check) | `install/target-rules.test.ts`, `install/message-references.test.ts`, `install/agents-record.test.ts` pass today. `install/` is unchanged. |
| 3 | Packed tarball carries every file the installer reads, no runtime deps, no lifecycle scripts; a packed-install test gates each release, green on ubuntu and windows | VERIFIED (regression check) | `npm run freshness` today: "All build outputs fresh: 103 committed .js file(s) match a rebuild"; `npx tsc --noEmit` exits 0. CI conclusions not re-queried for packed-install; the rc.1 `test (ubuntu-latest)` jobs are `completed/success`. |
| 4 | `npm view grugops` shows rc.0 under `next`, hand-published; afterwards CI-only trusted publishing, staged until a named human approves, no long-lived token | VERIFIED (see residuals) | `release.yml`: tag-triggered; `publish` has `needs: [packed-install, ci-passed]`; no npm token; `environment: npm-release`. Registry at rc.1 under both tags. The npm-side binding of the trusted publisher is a human step (human item 1). |
| 5 | PROJECT.md Out of Scope amendment; README plugin one-liner as a second Claude-Code-only path with one plugin name; README, usage and how-it-works name `install --migrate` and link the pre-v3 page | VERIFIED | `scripts/install-docs.test.ts` passes; unchanged since the earlier round. |
| 6 | G-46-6: WR-01 to WR-04 fixed (missing target refused, subfolder install warned, release CI gate, publish job names an environment) | VERIFIED in code and tests | `target-rules.test.ts` and `release-workflow.test.ts` pass today. |
| 7 | G-46-1: the npm package requires 2FA and disallows tokens (D-05) | ? UNCERTAIN (human-confirmed, not agent-verifiable) | Not counted in the score. UAT test 3 is `blocked` on the maintainer reading the npmjs.com setting and the next staged publish. |
| 8 | G-46-4: strict CI-gate pass rule, rate-limit and slow-run handling, flag-less uninstall command, `release.yml` comments (WR-05, WR-06, IN-14, IN-15) | VERIFIED (regression check) | Targeted tests pass; `DEFAULT_TIMEOUT_MINUTES = 90`, `MAX_TIMEOUT_MINUTES = 110`, both next-step constants exist (`release-ci-gate.js` 161-169) and are held word for word in CONTRIBUTING.md (step 5 fenced block, line 187 matches `.ts` line 180). |
| 9 | G-46-6b and G-46-9: the gate checks for the tag-push ci run (WR-07), gives a cancelled or skipped ci job the re-run remedy (WR-08), limits the re-run to `ci-passed` alone (WR-09), lists one set of re-run causes (IN-16, IN-18), fails at once on a ci push run that completed without the ubuntu job (WR-10) | VERIFIED in code, tests and documents; in-run behavior unproven (see behavior-unverified) | Direct calls to the compiled `ciGateVerdict(sha, tag, runs, observations)` today: both runs `completed/failure` at run level with a green ubuntu job each (the real rc.1 shape): `pass`, names runs 1, 2 and "run 1 is from the push of v1". A jobless `completed/startup_failure` run: `fail`/`red`. A jobless `in_progress` run: `wait`. Live read against the real API for rc.1: `PASS ... 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1`, exit 0. |
| 10 | G-46-11: the gate cannot drift from ci.yml's job name unnoticed and a missing job is named as such (WR-11); the check before tagging shows each run's `test (ubuntu-latest)` job result (WR-12); the header gives the true reasons (IN-22, IN-24); release.yml states that a cancelled ci job is not red CI and a test asserts the phrase (IN-23); one module-scope CONTRIBUTING, GATE and joined (IN-25) | VERIFIED in code, tests and documents, with a residual wording defect in the WR-12 fix (WR-13, human triage) | **WR-11:** `ci.yml` lines 27-34 build the name from `test (${{ matrix.os }})` and `os: [ubuntu-latest, windows-latest]`; `release-workflow.test.ts` has `ubuntuTestJobName` (line 88), a derivation test `the ubuntu leg of ci.yml's test job is named exactly REQUIRED_CI_JOB` (line 494) and three planted-shape tests (182-194) that return null for a second matrix dimension, an os list without ubuntu, and no test job; all pass today. The 46-20 SUMMARY records a mutation probe (ci.yml name line changed in the working tree, the agreement test went red, ci.yml restored, `git diff --exit-code` 0); I did not repeat it, and `git status` is clean. A jobless run's FAIL item now carries the hint: my direct call with a jobless `completed/failure` run gave `run 1 completed failure without a test (ubuntu-latest) job (check that ci.yml still names it)`, `remedy: red`. **WR-12:** CONTRIBUTING.md step 2 (lines 155-160) holds a `gh run view ... --jq` loop printing each run's job state or `missing`, pinned by a test (`select(.name == "${REQUIRED_CI_JOB}")`, line 650). I ran the loop read-only on the rc.1 commit: `run 46276278011 (v3.1.0-rc.1): test (ubuntu-latest) completed/success` and `run 46271687399 (main): test (ubuntu-latest) completed/success`. **IN-22/24:** header and `RERUN_NEXT_STEP` read `a skipped job or run` (`.ts` 139, 180; CONTRIBUTING 187, 204; release.yml 57). **IN-23:** release.yml line 141 "A cancelled ci job is not red CI; it takes the re-run step". **IN-25:** `CONTRIBUTING`, `GATE`, `joined` at module scope (the 46-20 SUMMARY cites `release-workflow.test.ts:34-38`; the file passes). |

**Score:** 8/10 truths verified. Truth 7 (human-confirmed, not agent-verifiable) and truth 9 (present and wired, behavior unproven in a real release run) are the two excluded from `verified_truths`; truth 10 is VERIFIED, though it shares the same unproven in-run behavior as 9 and its WR-12 text has the residual defect WR-13.

`behavior_unverified: 1`. The gate's decision logic has behavioral evidence: unit tests pass with injected fetch, sleep and clock, I called `ciGateVerdict` directly, and I read the real GitHub Actions API once with a user token and the gate PASSed on rc.1's two runs. That upgrades the response-shape risk but not the in-run risk (the job's own `GITHUB_TOKEN` with `actions: read`, the long poll, the run-listing timing after a real tag push). It is not FAILED and is carried in `behavior_unverified_items` and the human list. WR-11's agreement test is a CI-time check on file text; it is behaviorally exercised by the planted-shape and derivation tests.

### Open review findings: do they block the goal?

The incremental review after 46-20 (46-REVIEW.md, 19:50Z) found 0 critical, 1 warning, 3 info, and confirmed WR-11, WR-12 (fixed with a defect, now WR-13), IN-22, IN-23, IN-24 and IN-25 fixed. Disposition: 41 findings, 16 open.

| Finding | What it is | Blocks the phase goal or a must-have? | Classification |
|---------|-----------|----------------------------------------|----------------|
| WR-13 | CONTRIBUTING.md step 2's pre-tag check (lines 155-167) prints the ubuntu job's `status/conclusion` or `missing`, never the run's own status or conclusion. A run still queued (or whose jobs are not created yet) and a run that completed `startup_failure`/`failure`/no conclusion without the job both print `missing`. The gate waits for the first and fails the second at once as red. The text says "A run still queued or in progress is fine" and "Every run must show `completed/success`", and says to re-run any run that shows `missing`; `gh run rerun` refuses a run still in progress | No. See below | Warning, human triage |
| IN-26 | The ci.yml hint is added to every jobless run, including one that listed no jobs at all (a start-up failure), so it can mislead | No | Info |
| IN-27 | `ubuntuTestJobName` does not read a matrix `exclude` or `include`, so a matrix that drops the ubuntu leg would still pass the agreement test (low risk, deliberate change) | No | Info |
| IN-28 | CONTRIBUTING.md says every run concludes `failure` "today", which becomes false once the windows leg is fixed (CAP-02, HOST-02) | No | Info |
| IN-13 | Stray `TARGET` redirect in checkout mode | No | Skipped by the maintainer at UAT |
| Earlier info findings | IN-01 to IN-12 and others | No | Open info, unchanged |

**WR-13 on its merits.** I confirmed it against the text and the code. The loop at CONTRIBUTING.md 157-160 selects only `.jobs[] | select(.name == "test (ubuntu-latest)")` and does not request the run's `status` or `conclusion`. `ciGateVerdict` (`release-ci-gate.js` 203-215) treats the two cases differently: a listed push run that is not `completed` and has no counted job waits, one that is `completed` without the job fails at once. So the claim is accurate: the printed line cannot tell them apart, and the sentence "A run still queued or in progress is fine ... Re-run any run ... that shows `missing`" is ambiguous for a run that has not finished.

It does not block a must-have, for these reasons:
- The phase goal and roadmap criteria concern installing, updating, checking, migrating and removing grugops with one pinned command. None depends on the pre-tag check.
- The only requirement near this text, INST-07 (staged publishing behind human approval and passing CI), is enforced by the gate itself, which behaves correctly in both cases (wait versus fail at once). The check in CONTRIBUTING.md is an optional manual convenience before the tag; the gate remains the control.
- The failure mode of WR-13 is safe-side or cheap: re-running a queued run errors out harmlessly, and tagging over a jobless failed run is caught by the gate, which spends a version number at worst. Nothing red stages.
- G-46-11's truth text asks the check to "show each run's `test (ubuntu-latest)` job result", and it does (verified live).

It is not an acceptable thing to leave unseen, though: it is a real defect in the fix this round made, it sits in the one document a maintainer follows at release time, and the maintainer's own UAT pattern has been to fix each round's findings before the next tag. So it goes to the human triage list (human item 4) with a fix suggested by the review (print the run's `status` and `conclusion`, reword, add a test assertion). It is a documentation-only fix, so cheap to land before the next tag.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/release-ci-gate.ts` / `.js` | ci.yml hint on jobless FAIL items, true header reasons, `a skipped job or run` | VERIFIED | `.ts` lines 139, 180, 287; `.js` fresh (`npm run freshness`: 103 fresh); the compiled verdict gives the hint on a jobless run (direct call) |
| `scripts/release-workflow.test.ts` | `ubuntuTestJobName`, derivation test, planted shapes, module-scope constants, IN-23 assertion | VERIFIED | lines 88, 182-194, 494, 650; passes today |
| `scripts/release-ci-gate.test.ts` | hint assertions on V1-V4, V10, V11, L6; no hint on counted-job items | VERIFIED | passes today (8 files, 909 tests) |
| `CONTRIBUTING.md` | step 2 per-run check, step 5 quoted `RERUN_NEXT_STEP`, `skipped job or run` | VERIFIED, with WR-13 wording defect | read lines 125-215; next-step lines match `.ts` word for word (held by a test) |
| `.github/workflows/release.yml` | cancelled-job rule stated directly, `a skipped job or run` | VERIFIED | lines 57 and 141; comments only |
| `46-REVIEW-DISPOSITION.md` | WR-11, WR-12, IN-22 to IN-25 `fixed` with plan 46-20's commits | VERIFIED | rows at lines 183-188 name plan 46-20 and commits; WR-13, IN-26 to IN-28 open |
| `install/*`, `package.json`, README, docs | unchanged by plan 46-20 | VERIFIED (regression check) | empty diff since 7ab5ef70 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `release.yml ci-passed` | `scripts/release-ci-gate.js` | `run: node scripts/release-ci-gate.js` | WIRED | read; in-run behavior unproven (behavior-unverified item) |
| `release.yml publish` | `ci-passed`, `packed-install` | `needs: [packed-install, ci-passed]` | WIRED | read |
| `ci.yml` test job name | `REQUIRED_CI_JOB` | derived by `ubuntuTestJobName`, compared in `release-workflow.test.ts` | WIRED | test passes; planted shapes fail closed |
| jobless-run FAIL item | ci.yml hint | `CI_WORKFLOW_FILE` in the reason template | WIRED | direct call shows the hint |
| fail verdict `remedy` | `RED_CI_NEXT_STEP` / `RERUN_NEXT_STEP` | `remedy` field | WIRED | direct calls show `red`; unchanged by 46-20 |
| `CONTRIBUTING.md` next-step quotes | the two constants | word-for-word, held by `release-workflow.test.ts` | WIRED | tests pass |

### Data-Flow Trace (Level 4)

Not applicable: nothing renders dynamic data. The data that matters is the installed tree, the printed messages and the gate's verdicts, all exercised above. The gate's data source is the real GitHub Actions API, read live (see spot-checks).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Verdicts with the new hint | called `ciGateVerdict` of `scripts/release-ci-gate.js` with four observation sets | real-shape (run-level failure, green ubuntu job): `pass`; renamed job (runs listed with only `test (ubuntu-latest, 22)`): `fail`/`red` with the ci.yml hint; jobless `startup_failure`: `fail`/`red` with hint; jobless `in_progress`: `wait` | PASS |
| Live gate read | `GH_TOKEN=$(gh auth token) GITHUB_REPOSITORY=abitwise/grugops GITHUB_SHA=a9de9a47... GITHUB_REF_NAME=v3.1.0-rc.1 node scripts/release-ci-gate.js` | `PASS ... 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1`, exit 0 (read-only; user token, not the job token) | PASS |
| CONTRIBUTING step-2 check | the loop at CONTRIBUTING.md 157-160, run read-only on the rc.1 commit | two lines, both `test (ubuntu-latest) completed/success` | PASS |
| Targeted tests | `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts scripts/install-docs.test.ts scripts/version-agreement.test.ts install/target-rules.test.ts install/agents-record.test.ts install/message-references.test.ts scripts/check-foundation-guards.test.ts` | 8 files, 909 passed (TMPDIR in the scratchpad) | PASS |
| Build freshness | `npm run freshness` | 103 committed `.js` fresh | PASS |
| Types | `npx tsc --noEmit` | exit 0 | PASS |
| Registry state | `npm view grugops dist-tags` | `latest` and `next` at `3.1.0-rc.1` | PASS |
| Full suite | not re-run by me (over 20 minutes, EDQUOT risk). Orchestrator's gate on HEAD after 46-20: 13,237 tests, 13,234 passed, 1 failed, 2 pending, no EDQUOT | the single failure is `install/installer-fs-census.test.ts` ("every node:fs export whose name may mark a content read is classified", `openAsBlobSync`): Node v26.12.1 on this machine adds an fs export the census does not classify. Known environmental red already in the 46-09 baseline; 46-20 touched no file under `install/` | PASS (pre-existing, environmental; taken from the orchestrator's report) |

### Probe Execution

No `probe-*.sh` is declared or present for this phase. Step 7c: SKIPPED (no probes).

### Requirements Coverage

All 11 IDs (INST-01 to INST-10, DOC-01) are claimed by plan frontmatter (a read of every `requirements:` block across 46-01 to 46-20 gives exactly these 11) and mapped to Phase 46 in REQUIREMENTS.md as `Complete` (lines 141-151). No orphans. Plan 46-20 claims INST-07 only and adds no new ID.

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| INST-01 | 46-04, 46-05, 46-09, 46-10 | SATISFIED | Truth 1 |
| INST-02 | 46-04, 46-05, 46-08, 46-11, 46-12, 46-16 | SATISFIED | Truth 1 |
| INST-03 | 46-04, 46-06 | SATISFIED | Truth 2 (`install/` unchanged) |
| INST-04 | 46-02, 46-03, 46-11, 46-12, 46-16 | SATISFIED | Truths 2, 6, 8 |
| INST-05 | 46-05, 46-12 | SATISFIED | Truth 2 |
| INST-06 | 46-01, 46-06, 46-07 | SATISFIED | Truth 3 |
| INST-07 | 46-01, 46-07, 46-09, 46-10, 46-13, 46-14, 46-15, 46-17, 46-18, 46-19, 46-20 | SATISFIED; hardening still needs human step 1 (trusted publisher bound to the environment) and the first in-run gate execution | Truths 4, 8, 9, 10 |
| INST-08 | 46-08 | SATISFIED | PROJECT.md wording; maintainer "yes" (UAT 4, earlier round) |
| INST-09 | 46-08, 46-09 | SATISFIED | README plugin line; UAT 3 |
| INST-10 | 46-06, 46-08, 46-09, 46-10 | SATISFIED | README `npx.cmd`; Windows packed-install jobs (earlier run) |
| DOC-01 | 46-08, 46-09 | SATISFIED | Truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/release-ci-gate.ts`, `.github/workflows/release.yml`, `CONTRIBUTING.md` | n/a | TBD, FIXME, XXX markers | none | grep over the three files found no match |
| `CONTRIBUTING.md` | 155-167 | WR-13: the pre-tag check prints `missing` for two cases the gate treats differently; text contradicts itself for a run not yet completed | Warning | documentation precision in a manual check; the gate is the control |
| `scripts/release-ci-gate.ts` | 284-289, 451-458 | IN-26: hint added to jobless runs that listed no jobs | Info | may mislead |
| `scripts/release-workflow.test.ts` | 88-99 | IN-27: matrix `exclude`/`include` not read | Info | low-risk gap |
| `CONTRIBUTING.md` | 151-153 | IN-28: "today" will go stale | Info | document drift |

### Human Verification Required

See the `human_verification` and `behavior_unverified_items` lists in the frontmatter. Compared with the earlier report:

| Earlier item | Now |
|---|---|
| Trusted publisher bound to the environment | Still open, deferred on purpose to just before the next tag (UAT 2 skipped) |
| npm lockdown label | Still open (UAT 3 blocked) |
| First live run of the CI gate | Still open; the live read was repeated (rc.1 PASS), still needs an in-run execution (UAT 7 blocked) |
| Read CONTRIBUTING steps 2 and 5 | Replaced by the step-2 check read (plan 46-20 item D3), now including WR-13 |
| Triage WR-11, WR-12, IN-22 to IN-25 | Closed: fixed by plan 46-20; G-46-11's resolution still has to be recorded in 46-UAT.md by `/gsd-verify-work` (this verification did not edit that file) |
| New: triage WR-13, IN-26 to IN-28 | Open |
| Provenance badge | Passed on registry data; rendered page optional |

Items that only a human can do stay human items: the npm lockdown label and the trusted-publisher step before the next release tag. I have not marked either verified. I pushed no tag, re-ran no workflow, changed no GitHub or npm setting and approved no stage (plan prohibition D-03); the only network calls were read-only `gh run list`, `gh run view`, `gh auth token`, the gate's own GETs and `npm view`.

### Gaps Summary

No must-have failed and no blocker was found. Status is `human_needed` because the ordered decision tree gives human items priority over `passed`: two npm-side human steps, the first in-run execution of the CI gate, the step-2 wording read, and triage of WR-13 and the info findings.

G-46-11 is closed. ci.yml's ubuntu job name is derived and pinned to the gate's constant by a test that fails ordinary CI on drift, a jobless run's FAIL item asks to check ci.yml, CONTRIBUTING step 2 checks each run's ubuntu job, the header, release.yml and `RERUN_NEXT_STEP` give true reasons and one wording, and the test file holds its constants once. The one thing to act on before the next release tag is WR-13, a wording defect the WR-12 fix introduced; it does not defeat the phase goal, a pinned `npx grugops@<version>` command that installs, updates, checks, migrates and removes, which the registry and the carried-forward live runs demonstrate.

Out of scope and unchanged: `test (windows-latest)` failures (CAP-02, HOST-02) and the environmental `openAsBlobSync` failure in the full suite (Node v26.12.1 on this machine; pre-existing).

---

_Verified: 2026-11-30T20:15:00Z_
_Verifier: Claude (gsd-verifier)_
