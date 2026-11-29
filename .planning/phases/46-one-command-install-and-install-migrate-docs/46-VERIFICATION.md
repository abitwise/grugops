---
phase: 46-one-command-install-and-install-migrate-docs
verified: 2026-11-29T22:40:00Z
status: human_needed
score: 6/7 must-haves verified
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
covered_digest: "v3:sha256:6d97e6a5dff60c22fa5738abf22b1d0f2a94bacef9f20cf01a283a7ab60ccecf"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 5/5
  gaps_closed:
    - "G-46-6: WR-01 (missing target refused), WR-02 (subfolder install warned and not reported complete), WR-03 (release CI gate), WR-04 (publish job names environment npm-release) are fixed in code and tests"
    - "G-46-1 (record part): the npm lockdown, the dist-tag move and the deprecations are recorded from the maintainer's typed-name reply and from npm view"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "A release cannot stage unless ordinary CI passed on the tagged commit (the ci-passed job gates publish)"
    test: "On the next real release tag, watch the release run: the ci-passed job must poll the ci run's test (ubuntu-latest) job and the publish job must wait for it"
    expected: "ci-passed concludes success only after the ci push run's ubuntu test job concluded success on the tagged commit; publish does not start before"
    why_human: "The gate was exercised only with injected fetch, sleep and clock in release-ci-gate.test.ts and shape-checked in release-workflow.test.ts. It has never run inside a real release run, so the live GitHub Actions API response shapes, the actions: read token and the 30-second polling are unproven. Presence checks cannot see a live API mismatch"
human_verification:
  - test: "Change the deployment rule of environment npm-release from ref type Branch to ref type Tag (pattern v*), then create the tag ruleset for v* (CONTRIBUTING.md 'Protecting the publish job' steps 1 and 2)"
    expected: "gh api repos/abitwise/grugops/environments/npm-release/deployment-branch-policies shows name v*, type tag; gh api repos/abitwise/grugops/rulesets lists an active tag ruleset"
    why_human: "Agents may not create or change environments or rulesets. I re-read both today with gh api GET: the only deployment rule is {name: v*, type: branch} and rulesets is []. release.yml's publish job already names npm-release, so how GitHub treats a tag-started job against a branch-type rule is UNKNOWN - verify, and the next tagged release could be refused after all gates passed (cost: a version number, per D-07)"
  - test: "Immediately before the next release tag, replace the trusted publisher with one that requires the environment (npm trust revoke, then npm trust github grugops --file release.yml --repo abitwise/grugops --env npm-release --allow-stage-publish)"
    expected: "npm trust list grugops shows the environment npm-release; the next tag run stages through it"
    why_human: "npm-side account action; an agent can neither run nor read it. Deliberately deferred to just before the next tag (2-day expiry window)"
  - test: "On npmjs.com confirm what 'Require two-factor authentication and disallow bypass 2fa tokens (recommended)' blocks, and that trusted publishing still works under it"
    expected: "Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (record this as a narrower guarantee)"
    why_human: "The maintainer confirmed the label by typed name; the plan's wording was 'disallow tokens'. Whether npm's label equals D-05's intent is UNKNOWN - verify, and an agent cannot read the setting. The next staged publish after the lockdown also proves OIDC publishing still works"
  - test: "Triage WR-05 and WR-06 (and IN-13 to IN-15) in 46-REVIEW.md; choose the strict or lenient pass rule for the CI gate and decide how GitHub rate limits and a slow CI run are handled"
    expected: "Each marked fixed, deferred or skipped by a human, or a follow-up plan; CONTRIBUTING.md and scripts/release-ci-gate.ts say the same thing"
    why_human: "46-REVIEW-DISPOSITION.md shows 17 of 21 open. WR-05: the gate passes on the first completed success, so a later red run on the same commit is ignored, while CONTRIBUTING.md says the gate fails on any non-success. WR-06: a 50-minute wait against a 36-minute CI run leaves about 14 minutes; a 429 or rate-limit 403 fails the gate at once. Neither blocks a must-have; both can cost a version number"
  - test: "Optionally open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and look at the rendered provenance badge"
    expected: "A provenance badge linking to release run 46276277925"
    why_human: "UAT test 2 passed on registry data (SLSA predicate names that run); the rendered page was not viewed"
---

# Phase 46: One-command install and install --migrate docs Verification Report

**Phase Goal:** A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Verified:** 2026-11-29T22:40:00Z
**Status:** human_needed
**Re-verification:** Yes, after gap closure plans 46-11 to 46-14 (UAT gaps G-46-1 and G-46-6)

The goal holds. The five roadmap criteria verified last time still hold, and the two UAT gaps are closed in code and in the written record. What is left needs a human: GitHub and npm settings an agent may not change, and review warnings nobody has triaged. I count none of the residuals as a gap against INST-01 to INST-10 or DOC-01. They are recorded follow-ups, with one risk to the next release (see Human Verification, item 1).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `npx grugops@<version> --<agent>` from the README installs without cloning; the same form runs uninstall, update, `--check`, `--migrate`, `--dry-run`; README shows `npx.cmd` | VERIFIED (regression check) | README lines 25-35 carry the pinned `3.1.0-rc.1` forms, `npx.cmd` on line 29, uninstall, `--dry-run`, `--migrate`. `package.json` still has `bin`. Today my launcher run: install from the repository top exits 0. `npm view grugops dist-tags` is `latest` and `next` at `3.1.0-rc.1`. Unchanged from the earlier report, which ran the command against the registry (46-10). |
| 2 | Refuses Node below 22, the home directory and a non-repository; from a subfolder targets the git top level; follow-ups are the versioned npx form; uninstall restores the tree | VERIFIED (regression check, one change) | Live today: a non-git folder gives `refusing: ... is not inside a git repository. Run git init there first`, exit 1. `target-rules.test.ts` passes (part of 159 tests, 4 files). The only change since the earlier run is the new missing-target refusal (truth 6), which only adds a refusal. |
| 3 | Packed tarball carries every file the installer reads, no runtime deps, no lifecycle scripts; a packed-install test gates each release, green on ubuntu and windows | VERIFIED (regression check) | `package.json` still has no dependencies and no lifecycle scripts. `npm run freshness` today: 103 committed `.js` files match a rebuild. `scripts/release-ci-gate.js` is excluded from the package (46-REVIEW confirms with `npm pack --dry-run`), so the new file adds nothing to the shipped set. `packed-install.yml` and its call from `release.yml` are unchanged. The CI conclusions from the earlier report were not re-queried. |
| 4 | `npm view grugops` shows rc.0 under `next`, hand-published; afterwards CI-only trusted publishing, staged until a named human approves, no long-lived token | VERIFIED (see residuals) | `release.yml` read in full: tag-triggered, `ci-passed` and `packed-install` gate `publish`, `id-token: write` only on `publish`, no `NPM_TOKEN` or `NODE_AUTH_TOKEN`, `npm stage publish` of the tested tarball. Registry today: versions `0.0.0-stage`, rc.0, rc.1; `next` rc.1, `latest` rc.1. The literal "rc.0 under next" is superseded by the release flow itself (rc.1 staged and approved through it). The npm lockdown, the environment's tag rule, the tag ruleset and the trusted publisher's environment binding are human steps (Human Verification 1 to 3); none of them is in the INST-07 text. |
| 5 | PROJECT.md Out of Scope amendment; README plugin one-liner as a second Claude-Code-only path with one plugin name; README, usage and how-it-works name `install --migrate` and link the pre-v3 page | VERIFIED | `scripts/install-docs.test.ts` 34/34 re-run today. README line 38 has the plugin line with `#v3.1.0-rc.1`. UAT test 3 ran the pin on Claude Code 2.1.332 in an isolated config: the marketplace resolved the tag and `grugops@grugops` 3.1.0-rc.1 installed. UAT test 4: the maintainer read the PROJECT.md wording and replied "yes". |
| 6 | G-46-6: WR-01 to WR-04 are fixed (maintainer chose fix for all four) | VERIFIED in code and tests; WR-04's protection is not yet in effect (human steps) | WR-01: `findRepoTop` returns null when the start is not an existing folder (`install/user-file.ts` 483-487). Live today from a repository subfolder: `--target <missing>` gives `refusing: ... is not an existing folder. grugops does not create the target folder`, exit 1, nothing created. WR-02: I installed from a subfolder `r2/sub` with `TARGET`, then ran `grugops.js uninstall --dry-run` from that subfolder: it printed `install.json ... not present, so there was nothing to remove` and `== uninstall INCOMPLETE — 1 item(s) need verification`, exit 3. Before the fix it said complete and exited 0. WR-03: `ci-passed` job with `needs: gates`, `actions: read` on that job only, `publish` has `needs: [packed-install, ci-passed]`; `scripts/release-ci-gate.ts` fails on a completed non-success, passes on a completed success, waits otherwise (read, and `release-ci-gate.test.ts` and `release-workflow.test.ts` pass). WR-04: `publish` declares `environment: npm-release`. `46-REVIEW.md` (commit 357e8ceb) independently found WR-01 to WR-04 verified fixed. `46-REVIEW-DISPOSITION.md` shows the four as `fixed`. |
| 7 | G-46-1: the npm package requires 2FA and disallows tokens (D-05) | ? UNCERTAIN (human-confirmed, not agent-verifiable) | Not counted in the score. `CONTRIBUTING.md` release record: the maintainer replied, ending with his typed name, that the active setting is "Require two-factor authentication and disallow bypass 2fa tokens (recommended)". The record keeps the label verbatim, says it differs from D-05's wording "disallow tokens", and marks its exact effect `UNKNOWN - verify`. That is honest. An agent cannot read the npmjs.com setting, and the weaker label seen in UAT ("or a granular access token with bypass 2fa enabled") is no longer the one he reports. `gh secret list` empty per the record; no token string in `.github` (earlier grep). The dist-tag and deprecation parts of the gap are verified: `npm view` today gives `latest` and `next` at rc.1, rc.0 deprecated "does not install; use the version in the README", `0.0.0-stage` deprecated "placeholder from staged publishing; not a release". |

**Score:** 6/7 truths verified (1 present and behavior-unverified, see below; 1 human-confirmed). Truth 7 is excluded from the score and routed to human verification.

The `behavior_unverified` count of 1 is the CI gate inside truth 6 (WR-03): the gate's logic is covered by injected-dependency unit tests, but it has never run in a real release run. It is not FAILED, and the code is present and wired.

### Residuals: gaps or recorded follow-ups?

I read these against the phase's must-haves and requirements, not against the review's ideal state.

| Residual (read back today with `gh api` and `npm view`) | Against a must-have? | Classification |
|---|---|---|
| Environment `npm-release` exists, its only deployment rule is `v*` of type `branch`, not `tag` | INST-07 says "trusted publishing and staging approved by a named human". Neither the requirement nor roadmap criterion 4 mentions an environment. The environment is the WR-04 hardening the maintainer added in review | Recorded human follow-up. Risk to the next tag: `release.yml` already names the environment, and the current rule may refuse a tag-started job after the gates passed. Not tested, `UNKNOWN - verify` in CONTRIBUTING.md. Human item 1 |
| No `v*` tag ruleset (`rulesets` returns `[]`) | Same. CONTRIBUTING.md calls the ruleset "required", release.yml's comments (IN-15) omit it | Recorded human follow-up |
| Trusted publisher not yet bound to the environment | Same. Deliberately deferred to just before the next tag, because a new configuration expires in 2 days | Recorded human follow-up. Human item 2 |
| npm lockdown label differs from D-05's wording | D-05 is a phase decision, and the maintainer confirmed the label by typed name | Recorded, exact effect `UNKNOWN - verify`. Human item 3 |
| WR-05 and WR-06 (new), IN-13 to IN-15, IN-01 to IN-12 | None of them breaks a roadmap criterion or a requirement | Warnings, human triage. Human item 4 |

Nothing here makes a requirement unmet. CONTRIBUTING.md states each state in its own words without claiming more than was read back (checked against my own `gh api` output today: the record matches). The honest reading is that the protective settings of WR-04 are not in force yet, and the record says so.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `package.json` | publishable `grugops`, `bin`, `files`, no deps or lifecycle scripts | VERIFIED | unchanged in substance; excludes `scripts/release-ci-gate.js` from the package |
| `install/user-file.ts` / `.js` | `findRepoTop` (existing-folder rule), `markerFoldersBelowTop` | VERIFIED | read; `.js` fresh (`npm run freshness`: 103 fresh) |
| `install/install.ts`, `uninstall.ts` / `.js` | missing-target refusal, subfolder-install warning, uninstall exit 3 | VERIFIED | exercised live (truth 6) |
| `scripts/release-ci-gate.ts` / `.js` / `.test.ts` | CI gate with injected deps | VERIFIED | read, tests pass; never run live |
| `.github/workflows/release.yml` | gates, `ci-passed`, `packed-install`, `publish` in `npm-release` | VERIFIED | read in full |
| `CONTRIBUTING.md` | "Protecting the publish job", release record, settings record | VERIFIED | steps present; record matches `gh api` and `npm view` read today |
| `46-REVIEW-DISPOSITION.md` | WR-01 to WR-04 `fixed` | VERIFIED | frontmatter shows `fixed` for the four, 17 of 21 open |
| `README.md`, `docs/usage.md`, `docs/how-it-works.md`, `install/README.md` | Install and migrate docs | VERIFIED | `install-docs.test.ts` 34/34 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `release.yml ci-passed` | `scripts/release-ci-gate.js` | `run: node scripts/release-ci-gate.js`, token in `env:` | WIRED | read; live API behaviour unproven (behavior-unverified item) |
| `release.yml publish` | `ci-passed`, `packed-install` | `needs: [packed-install, ci-passed]` | WIRED | read |
| `release.yml publish` | GitHub environment `npm-release` | `environment: npm-release` | WIRED in the file; the environment's rule type is `branch` (Human item 1) | read and `gh api` |
| `install.ts` / `uninstall.ts` | `findRepoTop`, `markerFoldersBelowTop` | import and call | WIRED | live refusal and warning outputs |
| `package.json bin` | `install/grugops.js` | npx | WIRED | registry rc.1 (46-10); launcher run today |

### Data-Flow Trace (Level 4)

Not applicable: nothing renders dynamic data. The data that matters is the installed tree and the printed messages, both exercised live above.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Missing target refused (WR-01) | `grugops.js --claude --yes --dry-run --target <missing>` from a repository subfolder | `not an existing folder`, exit 1 | PASS |
| Non-repository refused | same without `--target`, from a non-git folder | `not inside a git repository`, exit 1 | PASS |
| Install from the top level | `grugops.js --claude --yes` | exit 0 | PASS |
| Uninstall over a subfolder install (WR-02) | install with `TARGET=r2/sub`, then `grugops.js uninstall --dry-run` from `r2/sub` | `INCOMPLETE`, exit 3 | PASS |
| Targeted tests | `npx vitest run install/target-rules.test.ts scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts scripts/version-agreement.test.ts` | 4 files, 159 tests passed | PASS |
| Docs guard | `npx vitest run scripts/install-docs.test.ts` | 34 passed | PASS |
| Build freshness | `npm run freshness` | 103 committed `.js` files fresh | PASS |
| Registry state | `npm view grugops dist-tags`, `@3.1.0-rc.0 deprecated`, `@0.0.0-stage deprecated`, `versions` | matches the record | PASS |
| Repository settings | `gh api .../environments/npm-release/deployment-branch-policies` and `.../rulesets` | one rule `v*` type `branch`; `[]` | matches the record; confirms the open follow-ups |
| Full suite | not re-run (over 20 minutes). Saved result from after 46-13: 13108 tests, 13101 passed, 5 failed, 2 skipped | the 5 failures match by name the known environment baseline in 46-09-SUMMARY.md (readUserFile unix socket, installer-fs-census `openAsBlobSync`, skills-doctor ESC/BEL, two context-io 31-15 cases); none concerns phase 46 | PASS (as baseline) |

### Probe Execution

No `probe-*.sh` is declared or present for this phase. Step 7c: SKIPPED (no probes).

### Requirements Coverage

All 11 IDs (INST-01 to INST-10, DOC-01) are claimed by plan frontmatter and mapped to Phase 46 in REQUIREMENTS.md, with `[x]` and `Complete` for each, including INST-04. No orphans.

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| INST-01 | 46-04, 46-05, 46-09, 46-10 | SATISFIED | Truth 1 |
| INST-02 | 46-04, 46-05, 46-08, 46-11, 46-12 | SATISFIED | Truth 1; launcher dispatch |
| INST-03 | 46-04, 46-06 | SATISFIED | Node floor first import, node-floor tests and Node 20 CI job (earlier run) |
| INST-04 | 46-02, 46-03, 46-11, 46-12 | SATISFIED | Truths 2 and 6; live refusals today |
| INST-05 | 46-05, 46-12 | SATISFIED | Truth 2 |
| INST-06 | 46-01, 46-06, 46-07 | SATISFIED | Truth 3 |
| INST-07 | 46-01, 46-07, 46-09, 46-10, 46-13, 46-14 | SATISFIED; hardening of the publish job still needs human steps | Truth 4; Residuals table |
| INST-08 | 46-08 | SATISFIED | PROJECT.md lines 297 and 339; maintainer replied "yes" (UAT 4) |
| INST-09 | 46-08, 46-09 | SATISFIED | README line 38; the pin was run by the agent in UAT 3 |
| INST-10 | 46-06, 46-08, 46-09, 46-10 | SATISFIED | README line 29; Windows packed-install jobs green in the earlier report |
| DOC-01 | 46-08, 46-09 | SATISFIED | Truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `scripts/release-ci-gate.ts`, `install/user-file.ts`, `.github/workflows/release.yml` | n/a | TBD, FIXME or XXX markers | none found | clean (grep count 0 in each) |
| `scripts/release-ci-gate.ts` | 115-131 | WR-05: passes on the first completed success; a later red run on the same commit is ignored. `CONTRIBUTING.md` says the gate fails on any non-success | Warning | Does not break INST-07 (human approval is the backstop), but code and document disagree |
| `scripts/release-ci-gate.ts`, `release.yml` | 39-44, 109-131 | WR-06: 50-minute wait against a 36-minute CI run; 429 and rate-limit 403 fail the gate at once | Warning | A transient GitHub-side failure costs a version number under the documented remedy |
| `install/install.ts` | 612-616 | IN-13: a stray `TARGET` naming an existing folder still redirects a checkout-mode install silently | Info | maintainer chose a note, not a refusal; README documents it |
| `install/uninstall.ts` | 2695 | IN-14: printed removal command carries this run's agent flags | Info | wording |
| `.github/workflows/release.yml` | 33-35, 146-154 | IN-15: comments omit the tag ruleset that CONTRIBUTING.md calls required | Info | documentation |

### Human Verification Required

See the `human_verification` and `behavior_unverified_items` lists in the frontmatter. The earlier report's six items are resolved as follows:

| Earlier item | Now |
|---|---|
| npmjs.com lockdown | The maintainer confirmed the active label by typed name. Effect of that label: `UNKNOWN - verify` (item 3) |
| Provenance display on npmjs.com | UAT passed on registry attestation data; the rendered badge is an optional look (item 5) |
| Plugin marketplace pin | UAT passed (agent ran the CLI equivalents on Claude Code 2.1.332) |
| PROJECT.md wording | UAT passed (maintainer: "Test 4 - yes") |
| `latest` and `0.0.0-stage` | Decided and verified: `latest` moved to rc.1; rc.0 and `0.0.0-stage` deprecated |
| WR-01 to WR-04 triage | Fixed in code (truth 6) |

New items: the environment's rule type and the tag ruleset (item 1), the trusted-publisher binding (item 2), WR-05 and WR-06 triage (item 4), and the first live run of the CI gate (behavior-unverified).

### Gaps Summary

No must-have failed and no blocker was found. Status is `human_needed` because the ordered decision tree gives human items priority over `passed`.

The thing to act on first is not a code defect. `release.yml`'s `publish` job names `npm-release`, whose only deployment rule is a branch rule for `v*` and not a tag rule, and no tag ruleset exists. Until the maintainer changes the rule to ref type Tag (CONTRIBUTING.md steps 1 and 2), a tag-started publish may be refused after all gates passed, which under D-07 costs a version number. This is a risk to the next release, not to this phase's goal, which the registry already demonstrates (rc.1 installed from the registry and staged through the pipeline).

Out of scope and unchanged: `test (windows-latest)` failures (CAP-02) and the five environment-caused baseline failures in the full suite.

---

_Verified: 2026-11-29T22:40:00Z_
_Verifier: Claude (gsd-verifier)_
