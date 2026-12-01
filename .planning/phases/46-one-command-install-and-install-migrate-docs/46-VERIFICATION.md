---
phase: 46-one-command-install-and-install-migrate-docs
verified: 2026-12-01T10:10:00Z
status: human_needed
score: 10/12 must-haves verified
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
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-23-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-23-SUMMARY.md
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
  - scripts/release-ci-gate.ts
  - scripts/release-workflow.test.ts
covered_digest: "v3:sha256:5b1121661266684c52bb28d1bd7e81d52debb58d558bf76c83df5c1101ae6178"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 9/12
  gaps_closed:
    - "G-46-15 remainder (plan 46-23): CONTRIBUTING.md step 2's empty-output paragraph now separates a commit not on main (do not tag; gates would fail and the version would be spent) from one on main (wait for its run, check again); the pinning test asserts both cases and refuses the old clause (review WR-14)"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "A release cannot stage unless ordinary CI passed on the tagged commit: every counted test (ubuntu-latest) job of every ci push run on that commit completed with success, a ci run from the push of the tag itself is among them, a run that completed without the job fails the gate at once, and the job name the gate requires is the one ci.yml produces (the ci-passed job gates publish)"
    test: "On the next real release tag, watch the release run: ci-passed must poll the ci runs, wait for the tag-push run to be listed and for every ubuntu test job to finish, and publish must wait for it. Note whether the tag-push ci run is already listed at the first poll and what the log's [seen: ...] tail shows"
    expected: "ci-passed concludes success only after the tag-push ci run (head_branch equal to the tag) is listed and every ci push run's ubuntu test job on the tagged commit concluded success; publish does not start before"
    why_human: "Inside a real release run the gate has never executed. Unit tests use injected fetch, sleep and clock. That does not prove the job's own GITHUB_TOKEN with actions: read, the 30-second polling over a 36 to 48 minute wait, the rate-limit headers, or the run-listing timing after a real tag push"
human_verification:
  - test: "Immediately before the next release tag, replace the trusted publisher with one that requires the environment (npm trust revoke, then npm trust github grugops --file release.yml --repo abitwise/grugops --env npm-release --allow-stage-publish) (CONTRIBUTING.md step 4 of Protecting the publish job)"
    expected: "npm trust list grugops shows the environment npm-release; the next tag run stages through it"
    why_human: "npm-side account action needing the maintainer's 2FA; an agent can neither run nor read it. Deliberately deferred to just before the next tag (a new configuration expires in 2 days). UAT test 2 recorded 'skipped' on purpose"
  - test: "On npmjs.com confirm what 'Require two-factor authentication and disallow bypass 2fa tokens (recommended)' blocks, and that trusted publishing still works under it (UAT test 3, blocked)"
    expected: "Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (record this as a narrower guarantee); the next staged publish proves OIDC publishing still works"
    why_human: "Whether npm's label equals D-05's intent is UNKNOWN - verify and an agent cannot read the setting. Needs the next staged publish"
  - test: "Run the CONTRIBUTING.md step-2 check once on the commit to be tagged and read step 2 as the maintainer (plan 46-21 item D1, plan 46-22 item D3, plan 46-23): the four meanings and the empty-output paragraph. Decide whether WR-15 (below) needs a fix before the first real release"
    expected: "One line per ci push run showing status/conclusion and the ubuntu job's state; the paragraph tells a commit not on GitHub's main from one on it, and the maintainer can tell which case they are in without guessing what 'main' means"
    why_human: "Wording quality is a judgment. Tests hold the command and some phrases, not the reading. Review WR-15 says the paragraph does not name GitHub's main (origin/main) and gives no command to tell the two cases apart"
  - test: "Triage the open review findings in 46-REVIEW-DISPOSITION.md (15 open: WR-15, IN-32, IN-33 and 12 earlier info findings)"
    expected: "Each marked fixed, deferred or skipped by a human"
    why_human: "WR-15 is a warning and IN-32, IN-33 and the earlier ones are info; none breaks a roadmap criterion or requirement, but the dispositions are the maintainer's"
  - test: "Optionally open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and look at the rendered provenance badge"
    expected: "A provenance badge linking to release run 46276277925"
    why_human: "UAT test 5 passed on registry attestation data; the rendered page was not viewed"
---

# Phase 46: One-command install and install --migrate docs Verification Report

**Phase Goal:** A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Verified:** 2026-12-01T10:10:00Z
**Status:** human_needed
**Re-verification:** Yes, after gap closure G-46-15 remainder (plan 46-23)

Plan 46-23 closes the one gap the prior report listed. The goal itself holds and nothing in the install, update, check, migrate and remove path moved: `git diff c17177ca..HEAD` over `install`, `package.json`, `README.md`, `docs` and `.github` is empty, and over `scripts` and `CONTRIBUTING.md` it shows only `scripts/release-workflow.test.ts` (+8/-3) and `CONTRIBUTING.md` (+4/-2, one hunk). No FAILED truth, no missing artifact, no unwired link, and no debt marker remain. The status is `human_needed` because human-only items stay open (trusted publisher, npm lockdown, the maintainer's step-2 read, the first in-run gate execution) and one truth is present but behavior-unverified.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `npx grugops@<version> --<agent>` from the README installs without cloning; the same form runs uninstall, update, `--check`, `--migrate`, `--dry-run`; README shows `npx.cmd` | VERIFIED (regression check) | No diff under `install/`, `package.json`, README or docs since c17177ca. The registry install run (46-10) is carried forward. Orchestrator full suite on HEAD: 13,247 of 13,250 pass; the one failure is environmental (see spot-checks). |
| 2 | Refuses Node below 22, the home directory and a non-repository; from a subfolder targets the git top level; follow-ups are the versioned npx form; uninstall restores the tree | VERIFIED (regression check) | `install/` unchanged. |
| 3 | Packed tarball carries every file the installer reads, no runtime deps, no lifecycle scripts; a packed-install test gates each release, green on ubuntu and windows | VERIFIED (regression check) | `npm run freshness` today: "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources". `packed-install.yml` unchanged. |
| 4 | `npm view grugops` shows rc.0 under `next`, hand-published; afterwards CI-only trusted publishing, staged until a named human approves, no long-lived token | VERIFIED (see residuals) | `release.yml` unchanged: tag-triggered, `publish` needs `[packed-install, ci-passed]`, no npm token, `environment: npm-release`. Binding the trusted publisher to the environment is a human step (human item 1). |
| 5 | PROJECT.md Out of Scope amendment; README plugin one-liner as a second Claude-Code-only path with one plugin name; README, usage and how-it-works name `install --migrate` and link the pre-v3 page | VERIFIED (regression check) | Unchanged. |
| 6 | G-46-6: WR-01 to WR-04 fixed (missing target refused, subfolder install warned, release CI gate, publish job names an environment) | VERIFIED in code and tests | `install/` unchanged; `release-workflow.test.ts` passes today. |
| 7 | G-46-1: the npm package requires 2FA and disallows tokens (D-05) | ? UNCERTAIN (human-confirmed, not agent-verifiable) | Not counted in the score. UAT test 3 is `blocked` on the maintainer reading the npmjs.com setting and the next staged publish. |
| 8 | G-46-4: strict CI-gate pass rule, rate-limit and slow-run handling, flag-less uninstall command, `release.yml` comments (WR-05, WR-06, IN-14, IN-15) | VERIFIED (regression check) | `release-ci-gate.test.ts` and `release-workflow.test.ts`: 223 tests pass today. |
| 9 | G-46-6b and G-46-9: the gate checks for the tag-push ci run (WR-07), gives a cancelled or skipped ci job the re-run remedy (WR-08), limits the re-run to `ci-passed` alone (WR-09), fails at once on a ci push run that completed without the ubuntu job (WR-10) | ? PRESENT_BEHAVIOR_UNVERIFIED | Gate logic and `.js` unchanged this round. Decision logic has unit-test evidence; no real release run has executed it. Not counted in the score; carried in `behavior_unverified_items`. |
| 10 | G-46-11: gate cannot drift from ci.yml's job name unnoticed (WR-11); pre-tag check shows each run's `test (ubuntu-latest)` result (WR-12); true header reasons (IN-22, IN-24); cancelled-job rule in release.yml (IN-23); one module-scope CONTRIBUTING, GATE and joined (IN-25) | VERIFIED | Both test files pass today (223 tests). |
| 11 | G-46-12 and G-46-13: step-2 check prints each run's status/conclusion beside the ubuntu job's state with four meanings (WR-13); ci.yml hint scoped to runs that listed other jobs (IN-26); agreement test refuses a matrix exclude or include (IN-27); lasting reason in CONTRIBUTING (IN-28) | VERIFIED | CONTRIBUTING.md lines 151-180 still hold the command and the four bullets (lines 170-177); tests pass. The text read stays a human item. |
| 12 | G-46-15: IN-29 (one module-scope `flatOf`), IN-30 (lasting windows-leg reason), IN-31 (meanings test pins all four bullets), and CONTRIBUTING.md step 2 says what an empty check output means and what the maintainer should do, separating a commit not on `main` from one on `main` (WR-14) | VERIFIED | IN-29, IN-30, IN-31 carried from the prior round (tests green, `npm run freshness` fresh). Empty-output paragraph, CONTRIBUTING.md lines 164-167: "If the check prints nothing, no `ci` push run is listed for that commit yet. If the commit is not on `main` yet, do not tag: the release run's `gates` job would fail its on-main check and the version would be spent. Push `main` first. If it is on `main`, wait until its run is listed and run the check again." This matches `release.yml`: `ci-passed` has `needs: gates` (line 152) and `gates` runs `git merge-base --is-ancestor "$GITHUB_SHA" origin/main` (lines 114-118). The old clause "and the gate would wait: push it" is gone. Test at `release-workflow.test.ts` 711-719 asserts all five phrases and `not.toContain("and the gate would wait: push it")`. Disposition ledger: WR-14 `fixed`, "plan 46-23 (298e7b32, d4e5ce44)" (line 210). |

**Score:** 10/12 truths verified. Truth 7 is UNCERTAIN and truth 9 is PRESENT_BEHAVIOR_UNVERIFIED; neither counts toward the score and neither is FAILED. `behavior_unverified: 1`.

### Plan 46-23 must-haves, checked against the tree

| Must-have | Result | Evidence |
|-----------|--------|----------|
| Paragraph after the fenced block says empty output means no run listed, then separates the two cases | MET | CONTRIBUTING.md lines 164-167, read directly. |
| Old clause gone; test refuses it with `not.toContain` | MET | `grep` of the clause finds nothing in CONTRIBUTING.md; test line 718 holds the `not.toContain`. (I did not run the plan's put-the-clause-back probe; the assertion is read and present.) |
| Rewritten test failed against the pre-fix CONTRIBUTING.md in its own red commit, passes after | MET | Commit order is 298e7b32 (test) then d4e5ce44 (docs) then 7ce5f9c7 (disposition). I put `git show c17177ca:CONTRIBUTING.md` in the working tree and ran the test: it failed ("expected ... to contain 'if the commit is not on main yet, do ...'"). I restored the file; `git status` is clean. With the current file the test passes. |
| The on-main line behaves as the paragraph says (exit 1 on unpushed HEAD, 0 on origin/main) | NOT RE-RUN | The reviewer reports `git merge-base --is-ancestor HEAD origin/main` fails in this working copy (7 commits ahead). The workflow lines are read and match; I did not re-execute the line. |
| Only the old two-line paragraph changed in CONTRIBUTING.md (one hunk `-164,2 +164,4`) | MET | `git diff c17177ca..HEAD --stat`: CONTRIBUTING.md 6 lines (+4/-2); the fenced block, bullets and other steps are as before. |

### Review WR-15 weighed: does it block the phase goal or the G-46-15 truth?

No. It is a warning, not a blocker, and I record it explicitly rather than absorb it.

- **Phase goal.** The goal is the user's pinned `npx grugops@<version>` install, update, check, migrate and remove path. WR-15 is about maintainer-facing release guidance in CONTRIBUTING.md and touches none of it.
- **G-46-15 truth.** The truth as written (and the plan's must-have) asks that step 2 say what an empty output means and separate a commit not on `main` from one on `main`. The paragraph does both, and both consequences are true against `release.yml`. WR-14 was a false statement; WR-15 is an imprecision, not a falsehood. The prior gap closed on a false-statement standard.
- **What WR-15 is right about.** "On `main`" does not say GitHub's `main` (`origin/main`, which is what `gates` tests after `git fetch origin main`), and no command tells the two cases apart. A maintainer holding unpushed commits on the local `main` can read "it is on `main`", wait for a run that never appears, and tag. Step 2's first words, "Push `main`." (line 134), cut against that path but do not remove it. The failure it describes is the one WR-14 set out to prevent, reached by a narrower route, so I would fix it before the first real release.
- **Why it stays a warning.** It does not break a roadmap criterion or any INST/DOC requirement's behavior, the `gates` job still fails the run before anything stages (nothing is published wrongly), and the cost is a spent version, which D-07 already treats as a recoverable, documented event. IN-32 (the on-main condition is stated only inside the empty-output paragraph) and IN-33 (no stop point on waiting) are info.
- **Routing.** It is folded into human item 3 (the maintainer's step-2 read) and item 4 (triage) so the maintainer decides whether to fix it now. I did not mark it fixed, deferred or skipped, and I did not edit the disposition ledger. If the maintainer wants it closed first, the review's suggested wording (one `git merge-base` command plus a test pin) is a small follow-up plan.

### Deferred Items

None. No later milestone phase is identified as covering WR-15; it stays an open review finding.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `CONTRIBUTING.md` | step 2 empty-output paragraph separating the two cases | VERIFIED | lines 164-167; one hunk since c17177ca |
| `scripts/release-workflow.test.ts` | rewritten test asserting both cases and the `not.toContain` | VERIFIED | lines 710-719; passes (223 tests across the two files); fails against the pre-fix CONTRIBUTING.md |
| `46-REVIEW-DISPOSITION.md` | WR-14 `fixed` | VERIFIED | lines 18-21 and 210 |
| `scripts/release-ci-gate.ts` / `.js` | unchanged; `.js` fresh | VERIFIED | `npm run freshness`: 103 fresh |
| `.github/workflows/release.yml` | unchanged this round; `gates` on-main check and `ci-passed needs: gates` | VERIFIED | lines 114-118 and 152 read |
| `install/*`, `package.json`, README, docs | unchanged by 46-23 | VERIFIED (regression check) | empty diff since c17177ca |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| CONTRIBUTING step 2 empty-output paragraph | `release.yml` `gates` then `ci-passed` | the release run's job order and the on-main check | WIRED | statement now agrees with the workflow (the prior NOT_WIRED is resolved) |
| `release.yml ci-passed` | `scripts/release-ci-gate.js` | `run: node scripts/release-ci-gate.js` | WIRED | unchanged; in-run behavior unproven |
| `release.yml publish` | `ci-passed`, `packed-install` | `needs: [packed-install, ci-passed]` | WIRED | unchanged |
| `ci.yml` test job name | `REQUIRED_CI_JOB` | `ubuntuTestJobName` compared in `release-workflow.test.ts` | WIRED | passes |
| `CONTRIBUTING.md` next-step quotes | the two constants | word-for-word, held by `release-workflow.test.ts` | WIRED | passes |

### Data-Flow Trace (Level 4)

Not applicable: nothing renders dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Targeted tests | `npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts` | 2 files, 223 passed | PASS |
| Build freshness | `npm run freshness` | 103 committed `.js` fresh | PASS |
| New test is red against the old paragraph | put `c17177ca:CONTRIBUTING.md` in the tree, run `-t "review WR-14"`, restore | 1 failed, 96 skipped; file restored, `git status` clean | PASS (red then green) |
| Diff scope of 46-23 | `git diff c17177ca..HEAD --stat -- install package.json README.md docs .github scripts CONTRIBUTING.md` | `CONTRIBUTING.md` and `scripts/release-workflow.test.ts` only | PASS |
| Types and full suite | not re-run by me. Orchestrator on HEAD after 46-23: `npx tsc --noEmit` passes; 13,250 tests, 13,247 passed, 1 failed, 2 pending, no EDQUOT | the single failure is `install/installer-fs-census.test.ts` ("every node:fs export whose name may mark a content read is classified", `openAsBlobSync`): Node v26 on this machine; same known environmental red as the earlier baseline; 46-23 touched no file under `install/` | PASS (pre-existing, environmental; taken from the orchestrator's report) |

### Probe Execution

No `probe-*.sh` is declared or present for this phase. Step 7c: SKIPPED (no probes).

### Requirements Coverage

All 11 IDs (INST-01 to INST-10, DOC-01) are claimed by plan frontmatter across 46-01 to 46-23 (46-23 claims INST-07) and are mapped to Phase 46 in REQUIREMENTS.md as `Complete`. No orphans.

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| INST-01 | 46-04, 46-05, 46-09, 46-10 | SATISFIED | Truth 1 |
| INST-02 | 46-04, 46-05, 46-08, 46-11, 46-12, 46-16 | SATISFIED | Truth 1 |
| INST-03 | 46-04, 46-06 | SATISFIED | Truth 2 |
| INST-04 | 46-02, 46-03, 46-11, 46-12, 46-16 | SATISFIED | Truths 2, 6, 8 |
| INST-05 | 46-05, 46-12 | SATISFIED | Truth 2 |
| INST-06 | 46-01, 46-06, 46-07 | SATISFIED | Truth 3 |
| INST-07 | 46-01, 46-07, 46-09, 46-10, 46-13 to 46-23 | SATISFIED for behavior and for the step-2 guidance as written; hardening still needs human step 1 and the first in-run gate execution; WR-15 is an open warning on the guidance's precision | Truths 4, 8 to 12 |
| INST-08 | 46-08 | SATISFIED | PROJECT.md wording; maintainer "yes" (UAT 4) |
| INST-09 | 46-08, 46-09 | SATISFIED | README plugin line; UAT 3 |
| INST-10 | 46-06, 46-08, 46-09, 46-10 | SATISFIED | README `npx.cmd`; Windows packed-install jobs |
| DOC-01 | 46-08, 46-09 | SATISFIED | Truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `CONTRIBUTING.md` | 164-167 | WR-15: "on `main`" undefined; no command to tell the two cases apart | Warning | A maintainer with unpushed local `main` commits could take the "wait" branch; fix suggested in 46-REVIEW.md |
| `CONTRIBUTING.md` | 150-151, 164-171 | IN-32: on-main condition stated only inside the empty-output paragraph | Info | none beyond WR-15 |
| `CONTRIBUTING.md` | 166-167 | IN-33: no stop point for waiting | Info | none |
| the three files changed by 46-23 | n/a | TBD, FIXME, XXX markers | none | none found |

### Human Verification Required

See the `human_verification` and `behavior_unverified_items` lists in the frontmatter. Compared with the prior report: the step-2 read no longer waits on a fix (WR-14 is fixed) and now also covers WR-15; the triage item counts 15 open findings; the npm trusted-publisher step, the npm lockdown label, the first in-run gate execution and the optional provenance badge are unchanged. I have not marked any of them done. I pushed no tag, re-ran no workflow, changed no GitHub or npm setting, made no network calls, and did not edit `46-UAT.md` or `46-REVIEW-DISPOSITION.md`.

### Gaps Summary

No gaps. G-46-15 is closed in full by plan 46-23: the paragraph is true against `release.yml`, the test pins it and went red against the old text, and the ledger marks WR-14 fixed. WR-15 is recorded as an open warning, weighed above, that does not block the phase goal or the G-46-15 truth. The phase is `human_needed`, not `passed`, because of the human-only items and the one behavior-unverified truth.

Out of scope and unchanged: `test (windows-latest)` failures (CAP-02, HOST-02) and the environmental `openAsBlobSync` failure in the full suite (Node v26 on this machine; pre-existing).

---

_Verified: 2026-12-01T10:10:00Z_
_Verifier: Claude (gsd-verifier)_
