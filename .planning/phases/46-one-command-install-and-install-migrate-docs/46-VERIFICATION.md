---
phase: 46-one-command-install-and-install-migrate-docs
verified: 2026-12-01T08:00:00Z
status: gaps_found
score: 9/12 must-haves verified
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
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-22-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-22-SUMMARY.md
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
covered_digest: "v3:sha256:a9e654d08fff2431ebb97e4ce9504fa239af92915d14839523c749319fa9e041"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 9/11
  gaps_closed:
    - "G-46-15 in part (plan 46-22): IN-29 (one module-scope flatOf), IN-30 (the gate header and release.yml give the lasting reason the gate ignores the windows leg; no time-bound claim in the three files), IN-31 (the step-2 meanings test pins all four meanings) are fixed in code, tests and documents"
  gaps_remaining:
    - "G-46-15 empty-output sentence: it is present but states a wrong consequence for its own example (WR-14)"
  regressions: []
gaps:
  - truth: "G-46-15: CONTRIBUTING.md step 2 says what an empty output of the check means (no ci push run is listed for that commit yet), and what the maintainer should do"
    status: partial
    reason: "The sentence exists and is pinned by a test, but it is false for the example it gives. It says that when the check prints nothing, for example because the commit is not pushed, 'the gate would wait: push it, or wait for the run to be listed'. In a release run the gate does not run alone: ci-passed has `needs: gates` (release.yml line 152), and gates runs `git merge-base --is-ancestor \"$GITHUB_SHA\" origin/main` (lines 114-118). A tag on a commit that is not on main fails gates at once, ci-passed never runs, nothing waits, and the version is spent ('Never re-tag, never reuse a version'). So the sentence tells the maintainer that tagging an unpushed commit is harmless when it burns the version. The advice 'push it' is right; the stated consequence is wrong. Review finding WR-14 (46-REVIEW.md, 2026-12-01); the disposition ledger lists it open. The orchestrator and I both confirmed it against release.yml and CONTRIBUTING.md lines 164-165."
    artifacts:
      - path: "CONTRIBUTING.md"
        issue: "lines 164-165: 'and the gate would wait: push it, or wait for the run to be listed' does not separate a commit not on main (tagging it fails gates and spends the version) from a commit already on main whose run is not listed yet (the gate would wait; safe to tag)"
      - path: "scripts/release-workflow.test.ts"
        issue: "lines 711-714: the test 'no output means no ci push run is listed for that commit yet, and the gate would wait' pins the wrong clause (toContain 'and the gate would wait: push it, or wait for the run to be listed')"
    missing:
      - "CONTRIBUTING.md step 2: separate the two cases; for a commit not yet on main say do not tag, the release run's gates job would fail its on-main check and the version would be spent, push main first; for a commit on main say wait until its run is listed and run the check again"
      - "scripts/release-workflow.test.ts: assert the new wording and `not.toContain` the old 'and the gate would wait: push it'"
      - "46-REVIEW-DISPOSITION.md: WR-14 marked fixed with the plan and commits"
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
  - test: "After WR-14 is fixed, run the CONTRIBUTING.md step-2 check once on the commit to be tagged and read step 2 (plan 46-21 item D1 and plan 46-22 item D3, the end-of-phase human checks)"
    expected: "One line per ci push run showing status/conclusion and the ubuntu job's state; the four meanings and the empty-output sentence read correctly for what is printed, and the empty-output text tells a commit not on main apart from one already on main"
    why_human: "Wording quality is a judgment. Tests hold the command and some phrases, not the reading"
  - test: "Triage the open review findings in 46-REVIEW-DISPOSITION.md (12 open before WR-14; 13 with it)"
    expected: "Each marked fixed, deferred or skipped by a human"
    why_human: "Info findings; none breaks a roadmap criterion or requirement"
  - test: "Optionally open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and look at the rendered provenance badge"
    expected: "A provenance badge linking to release run 46276277925"
    why_human: "UAT test 5 passed on registry attestation data; the rendered page was not viewed"
---

# Phase 46: One-command install and install --migrate docs Verification Report

**Phase Goal:** A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Verified:** 2026-12-01T08:00:00Z
**Status:** gaps_found
**Re-verification:** Yes, after gap closure G-46-15 (plan 46-22)

The goal itself holds, and nothing in the install, update, check, migrate and remove path changed in this round: `git diff a415f1c3..HEAD` over `install`, `package.json`, `README.md`, `docs` and `.github` shows only `.github/workflows/release.yml` (comment lines for IN-30), and over `scripts` and `CONTRIBUTING.md` only the five files plan 46-22 names. Plan 46-22 fixed IN-29, IN-30 and IN-31 as claimed. Its one new deliverable, the step-2 empty-output sentence in CONTRIBUTING.md, is inaccurate for the example it gives (WR-14), so G-46-15 is closed in part, not in full. I set the status to `gaps_found` for that one truth. The gap is a single documentation sentence plus the test that pins it; it does not touch a roadmap success criterion or any INST/DOC requirement's behavior, but it is the exact guidance meant to stop a maintainer from burning a version, and it says the opposite for the commonest case.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `npx grugops@<version> --<agent>` from the README installs without cloning; the same form runs uninstall, update, `--check`, `--migrate`, `--dry-run`; README shows `npx.cmd` | VERIFIED (regression check) | No change to `install/`, `package.json`, README or docs since the prior report. The registry install run (46-10) is carried forward. Full suite (orchestrator, HEAD after 46-22) 13,247 of 13,250 pass; the one failure is environmental (see spot-checks). |
| 2 | Refuses Node below 22, the home directory and a non-repository; from a subfolder targets the git top level; follow-ups are the versioned npx form; uninstall restores the tree | VERIFIED (regression check) | `install/` unchanged; covered by the orchestrator's full suite. |
| 3 | Packed tarball carries every file the installer reads, no runtime deps, no lifecycle scripts; a packed-install test gates each release, green on ubuntu and windows | VERIFIED (regression check) | `npm run freshness` today: "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources"; orchestrator reports `npx tsc --noEmit` passes. `packed-install.yml` unchanged. |
| 4 | `npm view grugops` shows rc.0 under `next`, hand-published; afterwards CI-only trusted publishing, staged until a named human approves, no long-lived token | VERIFIED (see residuals) | `release.yml`: tag-triggered, `publish` needs `[packed-install, ci-passed]`, no npm token, `environment: npm-release`. Only comment lines changed this round. Binding the trusted publisher to the environment is a human step (human item 1). |
| 5 | PROJECT.md Out of Scope amendment; README plugin one-liner as a second Claude-Code-only path with one plugin name; README, usage and how-it-works name `install --migrate` and link the pre-v3 page | VERIFIED (regression check) | Unchanged. |
| 6 | G-46-6: WR-01 to WR-04 fixed (missing target refused, subfolder install warned, release CI gate, publish job names an environment) | VERIFIED in code and tests | `install/` unchanged; `release-workflow.test.ts` passes today. |
| 7 | G-46-1: the npm package requires 2FA and disallows tokens (D-05) | ? UNCERTAIN (human-confirmed, not agent-verifiable) | Not counted in the score. UAT test 3 is `blocked` on the maintainer reading the npmjs.com setting and the next staged publish. |
| 8 | G-46-4: strict CI-gate pass rule, rate-limit and slow-run handling, flag-less uninstall command, `release.yml` comments (WR-05, WR-06, IN-14, IN-15) | VERIFIED (regression check) | `release-ci-gate.test.ts` and `release-workflow.test.ts` pass (223 tests today). |
| 9 | G-46-6b and G-46-9: the gate checks for the tag-push ci run (WR-07), gives a cancelled or skipped ci job the re-run remedy (WR-08), limits the re-run to `ci-passed` alone (WR-09), fails at once on a ci push run that completed without the ubuntu job (WR-10) | VERIFIED in code, tests and documents; in-run behavior unproven (behavior-unverified) | Gate logic path unchanged since the prior round (46-22 changed only comment lines in `release-ci-gate.ts`, rebuilt `.js` fresh). The decision logic has unit-test evidence; no real release run has executed it. |
| 10 | G-46-11: the gate cannot drift from ci.yml's job name unnoticed (WR-11); the pre-tag check shows each run's `test (ubuntu-latest)` result (WR-12); true header reasons (IN-22, IN-24); cancelled-job rule in release.yml (IN-23); one module-scope CONTRIBUTING, GATE and joined (IN-25) | VERIFIED | Both test files pass today (223 tests). |
| 11 | G-46-12 and G-46-13: step-2 check prints each run's status/conclusion beside the ubuntu job's state with four meanings (WR-13); ci.yml hint scoped to runs that listed other jobs (IN-26); agreement test refuses a matrix exclude or include (IN-27); lasting reason in CONTRIBUTING (IN-28) | VERIFIED in code, tests and documents | Verified in the prior round; CONTRIBUTING.md lines 151-172 still hold the command and the four bullets, and the tests pass. The text read stays a human item. |
| 12 | G-46-15: IN-29 (one module-scope `flatOf`), IN-30 (lasting windows-leg reason, no time-bound claim in `CONTRIBUTING.md`, `release-ci-gate.ts`, `release.yml`), IN-31 (meanings test pins all four bullets), and CONTRIBUTING.md step 2 says what an empty check output means | FAILED (partial) | **IN-29:** `grep` finds one `const flatOf` in `scripts/release-workflow.test.ts` (line 42, next to `joined`). **IN-30:** `scripts/release-ci-gate.ts` lines 33-38 give the reason ("A `ci` run's own conclusion includes its `test (windows-latest)` leg ... would tie every release to that leg"); `release.yml` lines 129-131 and CONTRIBUTING.md lines 151-152 say the same; `grep -n "every run today\|failure today"` over the three files finds nothing. **IN-31:** the meanings test now asserts the bullets (commit 24f51df4); it passes. **Empty-output sentence:** present at CONTRIBUTING.md lines 164-165 and pinned at `release-workflow.test.ts` 711-714, but the consequence it states is wrong for its own example, see WR-14 below. Three of the four G-46-15 items are met; the fourth is present but inaccurate. |

**Score:** 9/12 truths verified. Truth 7 is UNCERTAIN (human-confirmed, not agent-verifiable) and truth 12 is FAILED (partial); truth 9 is the behavior-unverified one but counts as verified on its static claims, as in the prior report.

`behavior_unverified: 1`. The gate's decision logic has unit evidence but no real release run has executed it. Not FAILED; carried in `behavior_unverified_items` and the human list.

### WR-14 judged: is the 46-22 deliverable's sentence wrong?

Yes. I checked it against the workflow, not against `ciGateVerdict` alone.

- CONTRIBUTING.md lines 164-165: "If the check prints nothing, no `ci` push run is listed for that commit yet (for example, it is not pushed), and the gate would wait: push it, or wait for the run to be listed."
- `release.yml` line 152: `ci-passed` has `needs: gates`. Lines 114-118: `gates` runs `git fetch origin main` then `git merge-base --is-ancestor "$GITHUB_SHA" origin/main`.
- For the sentence's own example, a commit not pushed to `main`, pushing the tag fails `gates`, `ci-passed` never starts, nothing waits, and CONTRIBUTING's own "Never re-tag, never reuse a version" rule spends the version.
- The only case where "the gate would wait" is true is a commit already on `main` whose `ci` run is not listed yet. That is safe to tag. The sentence does not tell the two cases apart.
- The pinning test (lines 711-714) asserts the wrong clause, so the suite is green on a wrong statement.

The sentence's advice ("push it") is right; its stated consequence is wrong. The disposition ledger (`46-REVIEW-DISPOSITION.md` line 195) lists WR-14 `open`. A one-sentence documentation fix plus one test assertion closes it; the review gave suggested wording. This is a gap of the plan's own deliverable, so I did not move it to human-only items.

### Open review findings

| Finding | What it is | Blocks a must-have? | Classification |
|---------|-----------|---------------------|----------------|
| WR-14 | The empty-output sentence says "the gate would wait" for an unpushed commit | Yes, truth 12 (G-46-15 empty-output item) | Warning, listed as gap |
| IN-29, IN-30, IN-31 | Fixed by plan 46-22 (disposition `fixed`, confirmed by the incremental review) | n/a | Closed |
| Earlier info findings | IN-01 to IN-13 and others, 12 open before WR-14 | No | Open info, unchanged; IN-13 skipped by the maintainer at UAT |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/release-workflow.test.ts` | one module-scope `flatOf`; all four meanings asserted; no-time-bound-claim test; empty-output assertion | VERIFIED for IN-29, IN-30, IN-31; STUB-LIKE for the empty-output assertion | Passes (223 tests across the two files). The assertion at lines 711-714 pins a wrong sentence (WR-14). |
| `CONTRIBUTING.md` | step 2 empty-output sentence | FAILED (partial) | Present, wrong consequence for an unpushed commit |
| `scripts/release-ci-gate.ts` / `.js` | header gives the lasting reason; `.js` rebuilt | VERIFIED | lines 33-38; `npm run freshness`: 103 fresh |
| `.github/workflows/release.yml` | comment lines 129-131 give the lasting reason | VERIFIED | comment-only change; read |
| `46-REVIEW-DISPOSITION.md` | IN-29, IN-30, IN-31 `fixed` | VERIFIED | lines 196-198; WR-14 `open` at line 195 |
| `install/*`, `package.json`, README, docs | unchanged by 46-22 | VERIFIED (regression check) | no diff since a415f1c3 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `release.yml ci-passed` | `scripts/release-ci-gate.js` | `run: node scripts/release-ci-gate.js` | WIRED | workflow unchanged apart from comments; in-run behavior unproven |
| `release.yml publish` | `ci-passed`, `packed-install` | `needs: [packed-install, ci-passed]` | WIRED | unchanged |
| `ci.yml` test job name | `REQUIRED_CI_JOB` | `ubuntuTestJobName` compared in `release-workflow.test.ts` | WIRED | passes |
| CONTRIBUTING step 2 empty-output sentence | `release.yml` `gates` then `ci-passed` | the release run's job order | NOT_WIRED (statement contradicts the workflow) | The plan checked the sentence against `ciGateVerdict` check 3 alone, not against `needs: gates` and the on-main check |
| `CONTRIBUTING.md` next-step quotes | the two constants | word-for-word, held by `release-workflow.test.ts` | WIRED | passes |

### Data-Flow Trace (Level 4)

Not applicable: nothing renders dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Targeted tests | `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts` | 2 files, 223 passed | PASS |
| Build freshness | `npm run freshness` | 103 committed `.js` fresh | PASS |
| One `flatOf` | `grep -n "flatOf = " scripts/release-workflow.test.ts` | one definition, line 42 | PASS |
| No time-bound claim | `grep -n "every run today\|failure today" CONTRIBUTING.md scripts/release-ci-gate.ts .github/workflows/release.yml` | no match | PASS |
| `gates` job fails an unpushed tagged commit | read `release.yml` lines 105-118 and 152 | `ci-passed` `needs: gates`; `gates` runs `merge-base --is-ancestor $GITHUB_SHA origin/main` | CONFIRMS WR-14 |
| Types and full suite | not re-run by me. Orchestrator on HEAD (code at 04bc5085): `npx tsc --noEmit` passes; full suite 13,250 tests, 13,247 passed, 1 failed, 2 pending, no EDQUOT | the single failure is `install/installer-fs-census.test.ts` ("every node:fs export whose name may mark a content read is classified", `openAsBlobSync`): Node v26 on this machine; same known environmental red as the earlier baseline; 46-22 touched no file under `install/` | PASS (pre-existing, environmental; taken from the orchestrator's report) |

### Probe Execution

No `probe-*.sh` is declared or present for this phase. Step 7c: SKIPPED (no probes).

### Requirements Coverage

All 11 IDs (INST-01 to INST-10, DOC-01) are claimed by plan frontmatter across 46-01 to 46-22 (46-22 claims INST-07 only) and are mapped to Phase 46 in REQUIREMENTS.md as `Complete`. No orphans.

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| INST-01 | 46-04, 46-05, 46-09, 46-10 | SATISFIED | Truth 1 |
| INST-02 | 46-04, 46-05, 46-08, 46-11, 46-12, 46-16 | SATISFIED | Truth 1 |
| INST-03 | 46-04, 46-06 | SATISFIED | Truth 2 |
| INST-04 | 46-02, 46-03, 46-11, 46-12, 46-16 | SATISFIED | Truths 2, 6, 8 |
| INST-05 | 46-05, 46-12 | SATISFIED | Truth 2 |
| INST-06 | 46-01, 46-06, 46-07 | SATISFIED | Truth 3 |
| INST-07 | 46-01, 46-07, 46-09, 46-10, 46-13 to 46-22 | SATISFIED for behavior; the release-maintainer guidance in CONTRIBUTING step 2 has one wrong sentence (WR-14); hardening still needs human step 1 and the first in-run gate execution | Truths 4, 8 to 12 |
| INST-08 | 46-08 | SATISFIED | PROJECT.md wording; maintainer "yes" (UAT 4) |
| INST-09 | 46-08, 46-09 | SATISFIED | README plugin line; UAT 3 |
| INST-10 | 46-06, 46-08, 46-09, 46-10 | SATISFIED | README `npx.cmd`; Windows packed-install jobs |
| DOC-01 | 46-08, 46-09 | SATISFIED | Truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `CONTRIBUTING.md` | 164-165 | WR-14: a statement contradicted by `release.yml` (gates before ci-passed) | Warning | A maintainer could tag an unpushed commit believing the gate waits, and spend a version |
| `scripts/release-workflow.test.ts` | 711-714 | pins the wrong clause | Warning | the suite stays green on a wrong statement |
| the six files changed by 46-22 | n/a | TBD, FIXME, XXX markers | none | none found |

### Human Verification Required

See the `human_verification` and `behavior_unverified_items` lists in the frontmatter. Compared with the earlier report: the step-2 read now waits for the WR-14 fix; the IN-29 to IN-31 triage item is closed (fixed by plan 46-22); the npm trusted-publisher step, the npm lockdown label, the first in-run gate execution and the optional provenance badge are unchanged. I have not marked the npm lockdown label or the trusted-publisher step verified. I pushed no tag, re-ran no workflow, changed no GitHub or npm setting, made no network calls, and did not edit `46-UAT.md` or `46-REVIEW-DISPOSITION.md`.

### Gaps Summary

One gap: truth 12, G-46-15, partial. Plan 46-22 fixed IN-29, IN-30 and IN-31, and the tests and `npm run freshness` back that. The empty-output sentence it added says that an unpushed commit makes the gate wait, but `gates` fails the run first and spends the version. Fix the sentence to separate a commit not on `main` (do not tag, push `main` first) from a commit on `main` whose run is not listed yet (wait, run the check again), change the pinning test to the new wording, and mark WR-14 fixed in the disposition ledger. Then run the step-2 check once on the commit to be tagged and read the text (human item 3).

The phase goal, a pinned `npx grugops@<version>` command that installs, updates, checks, migrates and removes, is unaffected by this gap.

Out of scope and unchanged: `test (windows-latest)` failures (CAP-02, HOST-02) and the environmental `openAsBlobSync` failure in the full suite (Node v26 on this machine; pre-existing).

---

_Verified: 2026-12-01T08:00:00Z_
_Verifier: Claude (gsd-verifier)_
