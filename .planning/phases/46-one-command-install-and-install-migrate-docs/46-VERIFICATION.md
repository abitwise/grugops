---
phase: 46-one-command-install-and-install-migrate-docs
verified: 2026-11-30T10:40:00Z
status: human_needed
score: 7/8 must-haves verified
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
covered_digest: "v3:sha256:b4d7993f2feb6943a9de1e740e0b85f0d426c2818372568f18127f97bf39d7df"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 6/7
  gaps_closed:
    - "G-46-4: WR-05 (strict CI gate pass rule), WR-06 (rate limits, 90-minute wait, two next steps), IN-14 (flag-less remove command), IN-15 (release.yml comments name the tag ruleset) are fixed in code, tests and documents"
    - "UAT test 1: environment npm-release deployment rule is now type tag (v*) and an active tag ruleset exists, read back today with gh api"
    - "CONTRIBUTING.md release record now carries the 2026-11-30 repository settings"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "A release cannot stage unless ordinary CI passed on the tagged commit, with the strict rule that every counted test (ubuntu-latest) job has completed with success (the ci-passed job gates publish)"
    test: "On the next real release tag, watch the release run: ci-passed must poll the ci runs' test (ubuntu-latest) jobs and publish must wait for it; also note whether the tag-push ci run is already listed at the first poll"
    expected: "ci-passed concludes success only after every ci push run's ubuntu test job on the tagged commit concluded success; publish does not start before"
    why_human: "The gate was exercised only with injected fetch, sleep and clock in release-ci-gate.test.ts and shape-checked in release-workflow.test.ts, and ciGateVerdict was called directly by me. It has never run inside a real release run, so the live GitHub Actions response shapes, the actions: read token, the 30-second polling, the rate-limit headers and the run-listing timing (WR-07) are unproven. Presence checks cannot see a live API mismatch"
human_verification:
  - test: "Immediately before the next release tag, replace the trusted publisher with one that requires the environment (npm trust revoke, then npm trust github grugops --file release.yml --repo abitwise/grugops --env npm-release --allow-stage-publish) (CONTRIBUTING.md step 4)"
    expected: "npm trust list grugops shows the environment npm-release; the next tag run stages through it"
    why_human: "npm-side account action needing the maintainer's 2FA; an agent can neither run nor read it. Deliberately deferred to just before the next tag (a new configuration expires in 2 days). UAT test 2 recorded 'skipped' on purpose"
  - test: "On npmjs.com confirm what 'Require two-factor authentication and disallow bypass 2fa tokens (recommended)' blocks, and that trusted publishing still works under it (UAT test 3, blocked)"
    expected: "Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (record this as a narrower guarantee); the next staged publish proves OIDC publishing still works"
    why_human: "The maintainer confirmed the label by typed name; whether npm's label equals D-05's intent is UNKNOWN - verify and an agent cannot read the setting. Needs the next staged publish"
  - test: "Triage the new review findings WR-07, WR-08, WR-09 and IN-16 in 46-REVIEW.md (all open in 46-REVIEW-DISPOSITION.md): fix, defer or skip each"
    expected: "Each marked fixed, deferred or skipped by a human, or turned into a follow-up plan, before the next release tag; the strongest reason to act first is WR-07 (the gate can pass on a green main-push run without ever reading the tag-push run) and WR-08 (a cancelled ci run is reported as red CI, whose remedy costs a version number)"
    why_human: "These are review warnings about the strength and remedies of the release gate. None breaks a roadmap criterion or a requirement, but each can cost a version number or let a red tag-push run slip past the gate (human approval of the staged version remains the backstop). Whether to fix now or after the next release is a maintainer decision"
  - test: "Optionally open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and look at the rendered provenance badge"
    expected: "A provenance badge linking to release run 46276277925"
    why_human: "UAT test 5 passed on registry attestation data; the rendered page was not viewed"
---

# Phase 46: One-command install and install --migrate docs Verification Report

**Phase Goal:** A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Verified:** 2026-11-30T10:40:00Z
**Status:** human_needed
**Re-verification:** Yes, after gap closure G-46-4 (plans 46-15, 46-16, 46-17)

The goal holds, and the gap round did what it claimed. The five roadmap criteria and the two earlier gap-closure truths still hold. The four G-46-4 findings (WR-05, WR-06, IN-14, IN-15) are fixed in code, tests and documents, which I checked in the source and by running code, not from the summaries. The repository settings that UAT test 1 asked for are in force and I read them back. What remains needs a human (npm account steps and the first live run of the CI gate), plus four new open review findings from the incremental review that I judge to be warnings about the release gate, not failures of the phase goal.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `npx grugops@<version> --<agent>` from the README installs without cloning; the same form runs uninstall, update, `--check`, `--migrate`, `--dry-run`; README shows `npx.cmd` | VERIFIED (regression check) | `scripts/install-docs.test.ts` passes (in the 468-test targeted run). `package.json` still has `bin`. Today I ran `grugops.js --claude --yes` with `TARGET` set in a temp repository: exit 0. `npm view grugops dist-tags` gives `latest` and `next` at `3.1.0-rc.1`. The registry install run itself was done in 46-10 and is carried forward. |
| 2 | Refuses Node below 22, the home directory and a non-repository; from a subfolder targets the git top level; follow-ups are the versioned npx form; uninstall restores the tree | VERIFIED (regression check) | `install/target-rules.test.ts` passes today. The uninstall message I triggered live names the versioned npx form (`npx grugops@3.1.0-rc.1 uninstall --target ...`). Unchanged code paths otherwise (only the IN-14 remove command wording changed). |
| 3 | Packed tarball carries every file the installer reads, no runtime deps, no lifecycle scripts; a packed-install test gates each release, green on ubuntu and windows | VERIFIED (regression check) | `npm run freshness` today: 103 committed `.js` files match a rebuild; `npx tsc --noEmit` passes. `package.json` unchanged in substance by plans 46-15 to 46-17 (those touched `scripts/release-ci-gate.*`, `release.yml`, `uninstall.*`, `CONTRIBUTING.md`, tests). `scripts/release-ci-gate.js` stays excluded from the package. CI conclusions were not re-queried. |
| 4 | `npm view grugops` shows rc.0 under `next`, hand-published; afterwards CI-only trusted publishing, staged until a named human approves, no long-lived token | VERIFIED (see residuals) | `release.yml` read: tag-triggered; `gates`, `ci-passed`, `packed-install` gate `publish`; `id-token: write` on `publish` alone; no npm token; `environment: npm-release`. Registry today: versions `0.0.0-stage`, `3.1.0-rc.0`, `3.1.0-rc.1`; dist-tags `latest` and `next` both rc.1. The literal "rc.0 under next" is superseded by the release flow itself (rc.1 was staged and approved through it). The npm-side binding of the trusted publisher is a human step (item 1 below). |
| 5 | PROJECT.md Out of Scope amendment; README plugin one-liner as a second Claude-Code-only path with one plugin name; README, usage and how-it-works name `install --migrate` and link the pre-v3 page | VERIFIED | `scripts/install-docs.test.ts` passes; UAT 3 ran the marketplace pin on Claude Code 2.1.332; UAT 4 the maintainer replied "yes" to the PROJECT.md wording. |
| 6 | G-46-6: WR-01 to WR-04 are fixed (missing target refused, subfolder install warned and not reported complete, release CI gate, publish job names an environment) | VERIFIED in code and tests | Unchanged since the earlier report; `target-rules.test.ts`, `release-workflow.test.ts` pass. The live subfolder-install and uninstall run today reproduces the WR-02 behaviour (`INCOMPLETE`, exit 3). |
| 7 | G-46-1: the npm package requires 2FA and disallows tokens (D-05) | ? UNCERTAIN (human-confirmed, not agent-verifiable) | Not counted in the score. Unchanged: CONTRIBUTING.md records the maintainer's typed-name confirmation of the label "Require two-factor authentication and disallow bypass 2fa tokens (recommended)" and marks its exact effect `UNKNOWN - verify`. UAT test 3 is still `blocked` on the maintainer reading the npmjs.com setting and on the next staged publish. An agent cannot read that setting. |
| 8 | G-46-4: the CI gate's pass rule, its handling of GitHub rate limits and a slow CI run, and the documents (CONTRIBUTING.md, `release.yml`, the script header) say the same thing; WR-05, WR-06, IN-14, IN-15 are fixed | VERIFIED in code, tests and documents; live behavior of the gate unproven | **WR-05:** `ciGateVerdict(sha, observations)` in `scripts/release-ci-gate.ts` 177-201 read in full. I called the compiled `.js` directly with three observation sets: green plus in-progress gives `wait`, green plus failure gives `fail`, a lone green gives `pass`. So the strict rule is real (green next to a pending job waits). **WR-06:** default wait `DEFAULT_TIMEOUT_MINUTES = 90`, `MAX_TIMEOUT_MINUTES = 110`, `ci-passed` has `timeout-minutes: 120` in `release.yml`; 429 and 403 with `x-ratelimit-remaining: 0` or `retry-after` are waited out (header text, tests pass); two next-step constants `RED_CI_NEXT_STEP` and `RERUN_NEXT_STEP`; `release-workflow.test.ts` holds that the documents' "up to N minutes" equals the constant and that the job timeout is at least `MAX_TIMEOUT_MINUTES + 5`. **IN-14:** `uninstall.ts` 2699 builds the command with `[]`. Live: installed `--claude` into `r/sub` via `TARGET`, then from `r/sub` ran `grugops.js uninstall --codex --dry-run`: it printed `To remove that install, run \`GRUGOPS_HOME=... npx grugops@3.1.0-rc.1 uninstall --target <r>/sub\`` with no agent flag, and `== uninstall INCOMPLETE — 1 item(s) need verification ==`, exit 3. **IN-15:** both comment blocks in `release.yml` (lines 33-39 and the publish-job block) now list the tag ruleset as a condition and point to CONTRIBUTING steps 1, 2 and 4. The 46-REVIEW.md reviewer independently found all four fixed. 46-REVIEW-DISPOSITION.md shows WR-05, WR-06, IN-14, IN-15 `fixed` and IN-13 `skipped` by the maintainer. |

**Score:** 7/8 truths verified (1 of them present and behavior-unverified, see below; truth 7 is human-confirmed and excluded from the score, routed to human verification).

The `behavior_unverified` count of 1 is the CI gate inside truth 8 (and truth 6's WR-03): its logic is covered by injected-dependency unit tests and by my direct call of `ciGateVerdict`, but it has never run inside a real release run, so the live API shapes and the run-listing timing are unproven. It is not FAILED, and the code is present and wired.

### Repository settings (UAT test 1), read back today

| Setting | Read back with `gh api` today | Matches the 46-17 record |
|---------|-------------------------------|--------------------------|
| `npm-release` deployment rule | one rule, `{name: "v*", type: "tag"}` | yes (policy 68834987, type tag) |
| Rulesets | one: id 28377435, "release tags v*", target `tag`, enforcement `active` | yes |

The earlier report's top risk (the environment's rule being a branch rule, so a tag-started publish might be refused) is therefore removed for the GitHub side. `CONTRIBUTING.md` lines 279-304 carry the record ("Repository settings, 2026-11-30"), and it states what the agent changed and what it left unchanged (required reviewers not added; step 4 open). Whether a tag-started job passes the tag rule is still only proven by the next real tag run.

### Open review findings: do they block the goal?

I read each against the roadmap criteria and requirements INST-01 to INST-10 and DOC-01, not against the review's ideal state.

| Finding | What it is (confirmed against code) | Blocks the phase goal? | Classification |
|---------|--------------------------------------|------------------------|----------------|
| WR-07 | The gate counts only observations it has seen. With a green main-push run listed and the tag-push run not yet listed, a lone green gives `pass` (I reproduced this: `ciGateVerdict` with one completed/success job returns `pass`). The documents say the gate "always waits" for the tag-push run, which holds only by timing. | No. The goal is install and release hygiene for a user; INST-07's text asks for trusted publishing and staging approved by a named human, and the human approval stays the backstop. | Warning, human triage. A cheap fix is described in the review (record the head branch, require the tag-push run). |
| WR-08 | `cancelled` or `skipped` conclusion goes down the red-CI path (I reproduced: `cancelled` gives `fail`), whose remedy is the next version | No | Warning: can cost a version number when a human cancels a duplicate ci run |
| WR-09 | The re-run remedy says re-run failed jobs, which would also re-run a red `packed-install`, against D-07 | No | Warning: a document and remedy wording issue |
| IN-16 | Re-run causes listed in `release.yml` and CONTRIBUTING.md leave out two cases the code sends to the re-run step | No | Info |
| IN-13 | Stray `TARGET` redirect in checkout mode | No | Skipped by the maintainer at UAT |
| IN-01 to IN-12 | Earlier info findings | No | Open info, unchanged |

None of these breaks a must-have. WR-07 to WR-09 are real (WR-07 and WR-08 I reproduced by calling the compiled verdict function), they sit in the release gate that this gap round just changed, and the maintainer should decide before the next release tag whether to fix them. They are recorded as human item 3, not as gaps against the phase goal. One honest caveat: the gap round's own premise (a strict rule that always waits for the tag-push run) is not fully enforced by the code (WR-07), though the documents state it as fact. That is a documentation-versus-code mismatch on a release safeguard, not a failure of an install goal.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/release-ci-gate.ts` / `.js` | strict rule, rate-limit handling, two next steps | VERIFIED | read in full for the verdict and constants; `.js` fresh (`npm run freshness`: 103 fresh) |
| `scripts/release-ci-gate.test.ts`, `scripts/release-workflow.test.ts` | tests pinning the strict rule, the 120/90 minutes, document agreement | VERIFIED | pass (7 files, 468 tests, today) |
| `.github/workflows/release.yml` | `ci-passed` (120-minute timeout, `actions: read`), `publish` in `npm-release`, comments naming the ruleset | VERIFIED | read |
| `install/uninstall.ts` / `.js` | flag-less remove command | VERIFIED | line 2699 read; run live; `.js` fresh |
| `CONTRIBUTING.md` | release record with the 2026-11-30 settings, strict rule and two remedies | VERIFIED | read lines around 131-175 and 279-304; matches `gh api` today |
| `46-REVIEW-DISPOSITION.md` | WR-05, WR-06, IN-14, IN-15 `fixed`; IN-13 `skipped` | VERIFIED | frontmatter read; 16 open of 25 |
| `package.json`, `install/user-file.*`, `install/install.*`, README, docs | unchanged from the earlier report | VERIFIED (regression check) | docs test and target-rules test pass |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `release.yml ci-passed` | `scripts/release-ci-gate.js` | `run: node scripts/release-ci-gate.js`, token in `env:` | WIRED | read; live API behavior unproven (behavior-unverified item) |
| `release.yml publish` | `ci-passed`, `packed-install` | `needs: [packed-install, ci-passed]` | WIRED | read |
| `release.yml publish` | environment `npm-release` | `environment: npm-release` | WIRED, and the environment's rule is now type tag | read and `gh api` |
| `CONTRIBUTING.md` next-step quotes | `RED_CI_NEXT_STEP`, `RERUN_NEXT_STEP` | word-for-word, held by `release-workflow.test.ts` | WIRED | tests pass |
| `uninstall.ts` walk-up warning | `agentCommand(..., [])` | flag-less command | WIRED | live output |

### Data-Flow Trace (Level 4)

Not applicable: nothing renders dynamic data. The data that matters is the installed tree, the printed messages and the gate's verdicts, all exercised above.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Strict gate rule | called `ciGateVerdict` of `scripts/release-ci-gate.js` with green plus in-progress / green plus failure / lone green / lone cancelled | `wait` / `fail` / `pass` / `fail` | PASS (matches the strict rule; the last two confirm WR-07 and WR-08 as real) |
| IN-14 live | install `--claude` into `r/sub` with `TARGET`, then `uninstall --codex --dry-run` from `r/sub` | flag-less remove command; `INCOMPLETE`, exit 3 | PASS |
| Targeted tests | `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts install/target-rules.test.ts scripts/install-docs.test.ts scripts/version-agreement.test.ts install/agents-record.test.ts install/message-references.test.ts` | 7 files, 468 passed | PASS |
| Build freshness | `npm run freshness` | 103 committed `.js` fresh | PASS |
| Types | `npx tsc --noEmit` | no errors | PASS |
| Repository settings | `gh api .../environments/npm-release/deployment-branch-policies`, `.../rulesets` | `{v*, tag}`; one active tag ruleset | PASS |
| Registry state | `npm view grugops dist-tags`, `versions` | latest and next rc.1; 0.0.0-stage, rc.0, rc.1 | PASS |
| Full suite | not run (over 30 minutes; EDQUOT risk). Saved result of plan 46-16 after the last code change: 13140 tests, 13133 passed, 5 failed, 2 skipped | the 5 failures match by name the known baseline reds in 46-09-SUMMARY.md (readUserFile unix socket, installer-fs-census `openAsBlobSync`, skills-doctor ESC/BEL, two context-io 31-15 cases); none concerns phase 46. Only `CONTRIBUTING.md` changed in source afterwards and the five test files that read it pass | PASS (as baseline; taken from the orchestrator's report, not re-run by me) |

### Probe Execution

No `probe-*.sh` is declared or present for this phase. Step 7c: SKIPPED (no probes).

### Requirements Coverage

All 11 IDs (INST-01 to INST-10, DOC-01) are claimed by plan frontmatter and mapped to Phase 46 in REQUIREMENTS.md as `[x]` / `Complete`. No orphans. The earlier cross-reference is unchanged: plans 46-15 to 46-17 are gap closures for the same IDs (INST-07 hardening of the gate), and they add no new ID.

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| INST-01 | 46-04, 46-05, 46-09, 46-10 | SATISFIED | Truth 1 |
| INST-02 | 46-04, 46-05, 46-08, 46-11, 46-12 | SATISFIED | Truth 1 |
| INST-03 | 46-04, 46-06 | SATISFIED | Node floor tests (earlier run) |
| INST-04 | 46-02, 46-03, 46-11, 46-12, 46-16 | SATISFIED | Truths 2, 6, 8 (IN-14 live) |
| INST-05 | 46-05, 46-12 | SATISFIED | Truth 2 |
| INST-06 | 46-01, 46-06, 46-07 | SATISFIED | Truth 3 |
| INST-07 | 46-01, 46-07, 46-09, 46-10, 46-13, 46-14, 46-15, 46-17 | SATISFIED; hardening of the publish job still needs human step 4 and the first live gate run | Truths 4, 8; Repository settings table |
| INST-08 | 46-08 | SATISFIED | PROJECT.md wording; maintainer "yes" (UAT 4) |
| INST-09 | 46-08, 46-09 | SATISFIED | README plugin line; UAT 3 |
| INST-10 | 46-06, 46-08, 46-09, 46-10 | SATISFIED | README `npx.cmd`; Windows packed-install jobs (earlier run) |
| DOC-01 | 46-08, 46-09 | SATISFIED | Truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/release-ci-gate.ts`, `install/uninstall.ts`, `install/user-file.ts`, `.github/workflows/release.yml`, `CONTRIBUTING.md` | n/a | TBD, FIXME, XXX markers | none found | clean (grep gave no match) |
| `scripts/release-ci-gate.ts` | 177-201, 279-307 | WR-07: lone green passes without reading the tag-push run | Warning | documents claim an enforcement the code does not make; human approval remains the backstop |
| `scripts/release-ci-gate.ts` | 177-183, 379-382 | WR-08: `cancelled` reported as red CI | Warning | can cost a version number |
| `scripts/release-ci-gate.ts`, `CONTRIBUTING.md`, `release.yml` | 124-125, 167-171 | WR-09: "re-run failed jobs" can re-run a red packed-install | Warning | remedy wording against D-07 |
| `CONTRIBUTING.md`, `release.yml` | 167-168, 44 | IN-16: re-run causes list incomplete | Info | documentation |

### Human Verification Required

See the `human_verification` and `behavior_unverified_items` lists in the frontmatter. Compared with the earlier report:

| Earlier item | Now |
|---|---|
| Environment rule type and tag ruleset (item 1) | Done and read back today (UAT 1 passed, agent-applied at the maintainer's instruction) |
| Trusted publisher bound to the environment (item 2) | Still open, deferred on purpose to just before the next tag (UAT 2 skipped) |
| npm lockdown label (item 3) | Still open (UAT 3 blocked) |
| WR-05, WR-06 triage (item 4) | Closed: both fixed; IN-14 and IN-15 fixed; IN-13 skipped |
| Provenance badge (item 5) | Passed on registry data (UAT 5); rendered page optional |
| First live run of the CI gate (behavior-unverified) | Still open, now also covers the strict rule and rate-limit handling |
| New: triage WR-07, WR-08, WR-09, IN-16 | Open |

Items that only a human can do stay human items: UAT test 3 (npm's lockdown label) and the trusted-publisher step 4 before the next release tag. I have not marked either verified.

### Gaps Summary

No must-have failed and no blocker was found. Status is `human_needed` because the ordered decision tree gives human items priority over `passed`: two npm-side human steps, the first live run of the CI gate, and the triage of the new review warnings.

G-46-4 is closed. The strict pass rule, the rate-limit and wait handling, the flag-less uninstall command and the release.yml comments are in the code and documents, and the targeted tests, freshness check and type check pass today. The one thing to act on before the next release tag is not a defect in the phase goal: the incremental review's WR-07 and WR-08 show that the release gate is weaker than the documents say (a lone green run passes without the tag-push run being read; a cancelled run is reported as red CI). Fixing them, or recording them as deferred, is the maintainer's call. The phase goal itself, a pinned `npx grugops@<version>` command that installs, updates, checks, migrates and removes, is demonstrated by the registry (rc.1 installed from the registry and staged through the pipeline) and by the live runs above.

Out of scope and unchanged: `test (windows-latest)` failures (CAP-02, HOST-02) and the five environment-caused baseline failures in the full suite.

---

_Verified: 2026-11-30T10:40:00Z_
_Verifier: Claude (gsd-verifier)_
