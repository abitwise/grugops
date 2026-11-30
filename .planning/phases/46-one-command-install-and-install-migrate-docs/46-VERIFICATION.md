---
phase: 46-one-command-install-and-install-migrate-docs
verified: 2026-11-30T12:05:00Z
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
covered_digest: "v3:sha256:7526a6a13d28baaf3c24d3fd45b5f1e49b6ad9d1072dbf13a47cbe7c3e3c1c89"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 7/8
  gaps_closed:
    - "G-46-6b: WR-07 (the gate checks for the tag-push ci run by head_branch == GITHUB_REF_NAME and waits while a listed ci push run has no ubuntu job), WR-08 (a fail verdict carries a remedy; only failure, timed_out and no conclusion are red CI), WR-09 (re-run limited to ci-passed alone with gh run rerun --job, only when it is the only failed job), IN-16 (one five-cause re-run list in the gate header, release.yml and CONTRIBUTING.md) are fixed in code, tests and documents"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "A release cannot stage unless ordinary CI passed on the tagged commit: every counted test (ubuntu-latest) job of every ci push run on that commit completed with success, and a ci run from the push of the tag itself is among them (the ci-passed job gates publish)"
    test: "On the next real release tag, watch the release run: ci-passed must poll the ci runs, wait for the tag-push run to be listed and for every ubuntu test job to finish, and publish must wait for it. Note whether the tag-push ci run is already listed at the first poll and what the log's [seen: ...] tail shows"
    expected: "ci-passed concludes success only after the tag-push ci run (head_branch equal to the tag) is listed and every ci push run's ubuntu test job on the tagged commit concluded success; publish does not start before"
    why_human: "Inside a real release run the gate has never executed. Unit tests use injected fetch, sleep and clock. I did run the compiled gate once against the live GitHub API with a user token for the rc.1 commit (PASS naming runs 46276278011 and 46271687399), which shows the run, job and head_branch response shapes are read correctly. It does not prove the job's own GITHUB_TOKEN with actions: read, the 30-second polling over a 36 to 48 minute wait, the rate-limit headers, or the run-listing timing after a real tag push"
human_verification:
  - test: "Immediately before the next release tag, replace the trusted publisher with one that requires the environment (npm trust revoke, then npm trust github grugops --file release.yml --repo abitwise/grugops --env npm-release --allow-stage-publish) (CONTRIBUTING.md step 4)"
    expected: "npm trust list grugops shows the environment npm-release; the next tag run stages through it"
    why_human: "npm-side account action needing the maintainer's 2FA; an agent can neither run nor read it. Deliberately deferred to just before the next tag (a new configuration expires in 2 days). UAT test 2 recorded 'skipped' on purpose"
  - test: "On npmjs.com confirm what 'Require two-factor authentication and disallow bypass 2fa tokens (recommended)' blocks, and that trusted publishing still works under it (UAT test 3, blocked)"
    expected: "Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (record this as a narrower guarantee); the next staged publish proves OIDC publishing still works"
    why_human: "The maintainer confirmed the label by typed name; whether npm's label equals D-05's intent is UNKNOWN - verify and an agent cannot read the setting. Needs the next staged publish"
  - test: "Read CONTRIBUTING.md 'Each release' steps 2 and 5 and 'Never re-tag, never reuse a version' and confirm they read correctly (plan 46-18 coverage item D5; the tests hold the phrases, not the wording)"
    expected: "Step 2 says the gate checks for the tag-push run and not to cancel a ci run on the tagged commit; step 5 limits the re-run to ci-passed alone, only when it is the only failed job, and sends a red packed-install to the next version"
    why_human: "Wording quality is a judgment; I read the text (lines 129-185) and it matches the code, but the maintainer's reading is the stated acceptance"
  - test: "Triage the open review findings WR-10 and IN-17 to IN-21 in 46-REVIEW.md (all open in 46-REVIEW-DISPOSITION.md): fix, defer or skip each"
    expected: "Each marked fixed, deferred or skipped by a human before the next release tag. WR-10 first: a ci run that finished without a test (ubuntu-latest) job holds the gate for the full 90 minutes and the re-run remedy it ends with cannot clear it"
    why_human: "WR-10 is a real defect in the gate that plan 46-18 changed (I confirmed the mechanism in code and with a direct call). It costs time, never stages red code, and breaks no roadmap criterion or requirement. Whether to fix it now or after the next release is a maintainer decision"
  - test: "Optionally open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and look at the rendered provenance badge"
    expected: "A provenance badge linking to release run 46276277925"
    why_human: "UAT test 5 passed on registry attestation data; the rendered page was not viewed"
---

# Phase 46: One-command install and install --migrate docs Verification Report

**Phase Goal:** A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Verified:** 2026-11-30T12:05:00Z
**Status:** human_needed
**Re-verification:** Yes, after gap closure G-46-6b (plan 46-18)

The goal holds. Gap round 46-18 did what it claimed: I read the verdict function and the documents, called the compiled gate with seven observation sets, ran a live read of the gate against the real GitHub API, and re-ran the targeted tests, the freshness check and the type check. Nothing in the install, update, check, migrate and remove path changed in this round (no file under `install/` changed since commit 044f9d43; the diff `142be229..HEAD` touches six files, all in the release gate, its tests, `release.yml` and `CONTRIBUTING.md`). What remains needs a human: two npm-side steps, the first in-run execution of the CI gate, a reading of the CONTRIBUTING.md wording, and triage of one new warning (WR-10) and five info items.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `npx grugops@<version> --<agent>` from the README installs without cloning; the same form runs uninstall, update, `--check`, `--migrate`, `--dry-run`; README shows `npx.cmd` | VERIFIED (regression check) | `scripts/install-docs.test.ts` passes today. `npm view grugops dist-tags` today: `latest` and `next` both `3.1.0-rc.1`. No `install/*` file changed in plan 46-18. Registry install run itself was done in 46-10 and is carried forward. |
| 2 | Refuses Node below 22, the home directory and a non-repository; from a subfolder targets the git top level; follow-ups are the versioned npx form; uninstall restores the tree | VERIFIED (regression check) | `install/target-rules.test.ts`, `install/message-references.test.ts`, `install/agents-record.test.ts` pass today. `install/` is byte-identical to the previous report's state. |
| 3 | Packed tarball carries every file the installer reads, no runtime deps, no lifecycle scripts; a packed-install test gates each release, green on ubuntu and windows | VERIFIED (regression check) | `npm run freshness` today: 103 committed `.js` files match a rebuild; `npx tsc --noEmit` exits 0. `scripts/release-ci-gate.js` remains excluded from the package. CI conclusions were not re-queried. |
| 4 | `npm view grugops` shows rc.0 under `next`, hand-published; afterwards CI-only trusted publishing, staged until a named human approves, no long-lived token | VERIFIED (see residuals) | `release.yml` read: tag-triggered; `ci-passed` and `packed-install` gate `publish` (`needs: [packed-install, ci-passed]`, line 184); no npm token; `environment: npm-release`. Registry: `latest` and `next` at rc.1. The npm-side binding of the trusted publisher is a human step (item 1). |
| 5 | PROJECT.md Out of Scope amendment; README plugin one-liner as a second Claude-Code-only path with one plugin name; README, usage and how-it-works name `install --migrate` and link the pre-v3 page | VERIFIED | `scripts/install-docs.test.ts` passes; UAT 3 and 4 results from the earlier round unchanged. |
| 6 | G-46-6: WR-01 to WR-04 fixed (missing target refused, subfolder install warned, release CI gate, publish job names an environment) | VERIFIED in code and tests | `target-rules.test.ts` and `release-workflow.test.ts` pass today. |
| 7 | G-46-1: the npm package requires 2FA and disallows tokens (D-05) | ? UNCERTAIN (human-confirmed, not agent-verifiable) | Not counted in the score. CONTRIBUTING.md records the maintainer's typed-name confirmation of the npm label and marks its effect `UNKNOWN - verify`. UAT test 3 is `blocked` on the maintainer reading the npmjs.com setting and the next staged publish. |
| 8 | G-46-4: strict CI-gate pass rule, rate-limit and slow-run handling, flag-less uninstall command, `release.yml` comments (WR-05, WR-06, IN-14, IN-15) | VERIFIED (regression check) | Targeted tests pass; `DEFAULT_TIMEOUT_MINUTES = 90`, `MAX_TIMEOUT_MINUTES = 110`, `ci-passed` has the 120-minute job timeout, `RED_CI_NEXT_STEP` and `RERUN_NEXT_STEP` exist; `uninstall.*` is unchanged since the earlier live check. |
| 9 | G-46-6b: the release CI gate checks for the tag-push ci run (WR-07), reports a cancelled or skipped ci job with the re-run remedy and not the red-CI remedy (WR-08), limits the re-run to `ci-passed` alone and only when it is the only failed job (WR-09), and lists one set of re-run causes in the gate header, `release.yml` and `CONTRIBUTING.md` (IN-16) | VERIFIED in code, tests and documents; in-run behavior unproven (see behavior-unverified) | **WR-07:** `ciGateVerdict(sha, tag, runs, observations)` in `scripts/release-ci-gate.ts` 212-267 read in full. I called the compiled `.js` directly: a lone green main-push run gives `wait` ("no ci.yml run from the push of v1.0.0 is listed yet; ... already succeeded in run 1"); green plus a tag-push run with no jobs gives `wait`; green plus a tag-push run in progress gives `wait`; both green gives `pass` naming the tag-push run. The earlier report's reproduced weakness (lone green passes) is gone. **WR-08:** a `cancelled` counted job gives `fail` with `remedy: "rerun"`; a `failure` gives `fail` with `remedy: "red"`; the fail type carries the remedy. **WR-09:** `RERUN_NEXT_STEP` (line 140) and CONTRIBUTING step 5 (lines 164-185) say re-run `ci-passed` alone, only when it is the only failed job, with `gh run rerun --job <databaseId>`, and send a red `packed-install` to the next version; the `release.yml` header (lines 44-54) says the same. **IN-16:** the same five causes ("a timeout, an API refusal, a rate limit past the deadline, an invalid environment, or a response it could not read") appear in all three files. Live read: `GH_TOKEN=$(gh auth token) ... GITHUB_SHA=a9de9a47... GITHUB_REF_NAME=v3.1.0-rc.1 node scripts/release-ci-gate.js` printed `PASS ... runs: 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1`, exit 0. The review (46-REVIEW.md) independently found all four fixed and the `.js` byte-identical to a `tsc` build. |

**Score:** 8/9 truths verified (truth 7 is human-confirmed and excluded from the score, routed to human verification). One of the verified truths, the CI gate (9, also 6's WR-03 and 8), is present and wired but behavior-unverified inside a real release run, see below.

`behavior_unverified: 1`. The gate's decision logic has behavioral evidence (the unit tests pass with injected fetch, sleep and clock, I called `ciGateVerdict` directly, and I read the real GitHub Actions API once with a user token and the gate PASSed on rc.1's two runs). That upgrades the response-shape risk but not the in-run risk: the job's own `GITHUB_TOKEN` with `actions: read`, the long poll and the run-listing timing after a real tag push have never run. It is not FAILED. It is recorded in `behavior_unverified_items` and the human list.

### Open review findings: do they block the goal?

| Finding | What it is (confirmed against code) | Blocks the phase goal? | Classification |
|---------|--------------------------------------|------------------------|----------------|
| WR-10 | `pollOnce` keeps only `id`, `event`, `head_sha` and `head_branch` of each run, so a ci push run that finished without a `test (ubuntu-latest)` job (for example `startup_failure`) is treated as "jobs not listed yet" and holds the gate to the 90-minute deadline; the timeout line names no conclusion, so the re-run step it ends with cannot clear it. I reproduced the verdict side: green main-push run plus a listed tag-push run with no counted job gives `wait`, which repeats until the deadline | No. The goal is a user's one-command install, update, check, migrate and remove; the roadmap criteria and INST-07 ask for trusted publishing and staging approved by a named human. WR-10 can cost up to two 90-minute release attempts and misleading guidance, but nothing red can stage, because the gate passes only on all-success | Warning, human triage. A fix is described in the review (read run `status` and `conclusion`) |
| IN-17 | Unreachable "no counted job" guard in `ciGateVerdict` | No | Info |
| IN-18 | Documented conclusion lists do not cover every conclusion sent to the re-run step; a re-run cannot change `skipped` or `action_required` | No | Info |
| IN-19 | A branch named like the tag satisfies the tag-push check | No (same commit, same `ci.yml`) | Info |
| IN-20 | A workflow test checks only that the word "cancelled" appears | No | Info |
| IN-21 | A cancelled ci run on the commit from a feature-branch push still counts and may be too old to re-run | No | Info |
| IN-13 | Stray `TARGET` redirect in checkout mode | No | Skipped by the maintainer at UAT |
| IN-01 to IN-12 | Earlier info findings | No | Open info, unchanged |

None breaks a must-have. WR-10 is real and sits in the release gate this round changed, so it goes to the maintainer before the next release tag (human item 4).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/release-ci-gate.ts` / `.js` | tag-push check, remedy by conclusion, five-cause list | VERIFIED | `ciGateVerdict` and the header read in full; `.js` fresh (`npm run freshness`: 103 fresh) |
| `scripts/release-ci-gate.test.ts`, `scripts/release-workflow.test.ts` | tests pinning WR-07 to WR-09, IN-16 and document agreement | VERIFIED | pass (7 files, 507 tests, today) |
| `.github/workflows/release.yml` | `ci-passed` wired to `node scripts/release-ci-gate.js` (line 157), `publish` needs both gates, comments carry the five causes and the scoped re-run | VERIFIED | read lines 20-75 and the job lines |
| `CONTRIBUTING.md` | "Each release" steps 2 and 5 and the two next-step lines match the constants | VERIFIED | read lines 120-200; quotes match `RED_CI_NEXT_STEP` and `RERUN_NEXT_STEP` word for word |
| `46-REVIEW-DISPOSITION.md` | WR-07, WR-08, WR-09, IN-16 `fixed`; WR-10, IN-17 to IN-21 `open` | VERIFIED | grep: WR-07/08/09/IN-16 `fixed` by plan 46-18 commits; WR-10 and IN-17 `open` |
| `install/*`, `package.json`, README, docs | unchanged by plan 46-18 | VERIFIED (regression check) | `git log 044f9d43..HEAD -- install` is empty; docs, target-rules and agents-record tests pass |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `release.yml ci-passed` | `scripts/release-ci-gate.js` | `run: node scripts/release-ci-gate.js` (line 157) | WIRED | read; in-run behavior unproven (behavior-unverified item) |
| `release.yml publish` | `ci-passed`, `packed-install` | `needs: [packed-install, ci-passed]` (line 184) | WIRED | read |
| `release-ci-gate.ts runCiGate` | `GITHUB_REF_NAME` and each run's `head_branch` | `ciGateVerdict(sha, tag, runs, observations)` | WIRED | read; live read gave the tag-push run's id |
| `CONTRIBUTING.md` next-step quotes | `RED_CI_NEXT_STEP`, `RERUN_NEXT_STEP` | word-for-word, held by `release-workflow.test.ts` | WIRED | tests pass |

### Data-Flow Trace (Level 4)

Not applicable: nothing renders dynamic data. The data that matters is the installed tree, the printed messages and the gate's verdicts, all exercised above. The gate's data source is the real GitHub Actions API, read live once (see spot-checks).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Strict rule plus tag-push check | called `ciGateVerdict` of `scripts/release-ci-gate.js` with seven observation sets | lone main green `wait`; green plus tag run with no jobs `wait`; green plus tag run in progress `wait`; both green `pass`; cancelled `fail`/`rerun`; failure `fail`/`red`; green plus tag-push run absent of jobs `wait` | PASS |
| Live gate read | `GH_TOKEN=$(gh auth token) GITHUB_REPOSITORY=abitwise/grugops GITHUB_SHA=a9de9a47... GITHUB_REF_NAME=v3.1.0-rc.1 node scripts/release-ci-gate.js` | `PASS ... 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1`, exit 0 | PASS (read-only; user token, not the job token) |
| Targeted tests | `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts install/target-rules.test.ts scripts/install-docs.test.ts scripts/version-agreement.test.ts install/agents-record.test.ts install/message-references.test.ts` | 7 files, 507 passed | PASS |
| Build freshness | `npm run freshness` | 103 committed `.js` fresh | PASS |
| Types | `npx tsc --noEmit` | exit 0 | PASS |
| Registry state | `npm view grugops dist-tags` | `latest` and `next` at `3.1.0-rc.1` | PASS |
| Full suite | not re-run by me (over 10 minutes, EDQUOT risk). Orchestrator's post-merge gate on HEAD after plan 46-18: 13,179 tests, 13,176 passed, 1 failed, 2 pending, no EDQUOT | the single failure is `install/installer-fs-census.test.ts` ("UNCLASSIFIED node:fs export openAsBlobSync"): this machine's Node v26.12.1 adds an fs export the census does not classify. It fails identically at the pre-plan commit 044f9d43 and plan 46-18 changed no file under `install/` (I confirmed `git log 044f9d43..HEAD -- install` is empty). It is the `openAsBlobSync` entry already in the 46-09 baseline reds | PASS (pre-existing, environmental; taken from the orchestrator's report, consistent with my own checks) |

### Probe Execution

No `probe-*.sh` is declared or present for this phase. Step 7c: SKIPPED (no probes).

### Requirements Coverage

All 11 IDs (INST-01 to INST-10, DOC-01) are claimed by plan frontmatter (grep of every `requirements:` block gives exactly these 11) and mapped to Phase 46 in REQUIREMENTS.md (lines 66-79 and the traceability table, 141-151) as `[x]` / `Complete`. No orphans. Plan 46-18 claims INST-07 only and adds no new ID.

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| INST-01 | 46-04, 46-05, 46-09, 46-10 | SATISFIED | Truth 1 |
| INST-02 | 46-04, 46-05, 46-08, 46-11, 46-12 | SATISFIED | Truth 1 |
| INST-03 | 46-04, 46-06 | SATISFIED | Node floor tests (earlier run, `install/` unchanged) |
| INST-04 | 46-02, 46-03, 46-11, 46-12, 46-16 | SATISFIED | Truths 2, 6, 8 |
| INST-05 | 46-05, 46-12 | SATISFIED | Truth 2 |
| INST-06 | 46-01, 46-06, 46-07 | SATISFIED | Truth 3 |
| INST-07 | 46-01, 46-07, 46-09, 46-10, 46-13, 46-14, 46-15, 46-17, 46-18 | SATISFIED; hardening still needs human step 1 (trusted publisher bound to the environment) and the first in-run gate execution | Truths 4, 8, 9 |
| INST-08 | 46-08 | SATISFIED | PROJECT.md wording; maintainer "yes" (UAT 4, earlier round) |
| INST-09 | 46-08, 46-09 | SATISFIED | README plugin line; UAT 3 |
| INST-10 | 46-06, 46-08, 46-09, 46-10 | SATISFIED | README `npx.cmd`; Windows packed-install jobs (earlier run) |
| DOC-01 | 46-08, 46-09 | SATISFIED | Truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/release-ci-gate.ts`, `.github/workflows/release.yml`, `CONTRIBUTING.md` | n/a | TBD, FIXME, XXX markers | none | grep for TBD, FIXME, XXX over the three files found no match |
| `scripts/release-ci-gate.ts` | 232-241, 351-360 | WR-10: a finished ci run with no ubuntu job holds the gate to the deadline; the re-run remedy cannot clear it | Warning | up to two 90-minute attempts; nothing red stages |
| `scripts/release-ci-gate.ts` | 247-249 | IN-17: unreachable guard | Info | none |
| `CONTRIBUTING.md`, `release.yml`, gate header | various | IN-18: conclusion lists differ from what the code sends to the re-run step | Info | wording |

### Human Verification Required

See the `human_verification` and `behavior_unverified_items` lists in the frontmatter. Compared with the earlier report:

| Earlier item | Now |
|---|---|
| Trusted publisher bound to the environment | Still open, deferred on purpose to just before the next tag (UAT 2 skipped) |
| npm lockdown label | Still open (UAT 3 blocked) |
| Triage WR-07, WR-08, WR-09, IN-16 | Closed: fixed by plan 46-18 |
| First live run of the CI gate | Still open; narrowed by my live read of the API (response shapes proven), still needs an in-run execution (UAT 7 blocked) |
| Provenance badge | Passed on registry data; rendered page optional |
| New: read CONTRIBUTING steps 2 and 5 and the never-re-tag section | Open (plan 46-18 coverage item D5) |
| New: triage WR-10 and IN-17 to IN-21 | Open |

Items that only a human can do stay human items: the npm lockdown label and the trusted-publisher step before the next release tag. I have not marked either verified.

### Gaps Summary

No must-have failed and no blocker was found. Status is `human_needed` because the ordered decision tree gives human items priority over `passed`: two npm-side human steps, the first in-run execution of the CI gate, the wording read the plan asked for, and triage of the new warning WR-10.

G-46-6b is closed. The gate now checks for the tag-push run, the cancelled case gets its own remedy, the re-run is scoped to `ci-passed` alone, and the code, `release.yml` and `CONTRIBUTING.md` agree. The earlier report's one honest caveat (documents said the gate always waits for the tag-push run while the code did not enforce it) no longer holds. The one thing to act on before the next release tag is WR-10, which the maintainer can fix, defer or skip; it does not defeat the phase goal, a pinned `npx grugops@<version>` command that installs, updates, checks, migrates and removes, which the registry and the carried-forward live runs demonstrate.

Out of scope and unchanged: `test (windows-latest)` failures (CAP-02, HOST-02) and the environmental `openAsBlobSync` failure in the full suite (Node v26.12.1 on this machine; pre-existing at 044f9d43).

---

_Verified: 2026-11-30T12:05:00Z_
_Verifier: Claude (gsd-verifier)_
