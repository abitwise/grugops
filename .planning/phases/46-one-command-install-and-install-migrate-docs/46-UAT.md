---
status: diagnosed
phase: 46-one-command-install-and-install-migrate-docs
source: [46-VERIFICATION.md]
started: 2026-11-29T16:30:00Z
updated: 2026-11-29T17:45:00Z
---

## Current Test

[testing complete]

## Tests

### 1. On npmjs.com, open the grugops package settings and confirm the publishing access lockdown (require two-factor authentication, disallow tokens)
expected: The package requires 2FA and disallows tokens (D-05)
result: issue
reported: "Currently \"Require two-factor authentication or a granular access token with bypass 2fa enabled\" option is selected."
severity: major

### 2. Open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and read what the page shows about provenance
expected: A provenance badge or attestation linking to the release run 46276277925
result: pass
note: "Checked by the agent on 2026-11-29 from the registry data the package page renders: GET registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0-rc.1 returns a publish attestation and an SLSA v1 provenance attestation (sigstore bundles). The SLSA predicate names builder github-hosted, invocation https://github.com/abitwise/grugops/actions/runs/46276277925/attempts/1, workflow .github/workflows/release.yml at refs/tags/v3.1.0-rc.1. The rendered badge on npmjs.com itself was not viewed." 

### 3. In Claude Code, run /plugin marketplace add abitwise/grugops#v3.1.0-rc.1, then /plugin install grugops@grugops
expected: The marketplace resolves the tag pin and the plugin installs as grugops
result: pass
note: "Checked by the agent on 2026-11-29 on Claude Code 2.1.332 with the CLI equivalents in an isolated CLAUDE_CONFIG_DIR (scratch): `claude plugin marketplace add 'abitwise/grugops#v3.1.0-rc.1'` cloned with ref v3.1.0-rc.1 and added marketplace grugops; `claude plugin install grugops@grugops` installed it; `claude plugin list` shows grugops@grugops Version 3.1.0-rc.1, enabled; the marketplace clone's `git describe --tags` is v3.1.0-rc.1. The interactive /plugin slash form was not driven." 

### 4. Read the PROJECT.md Out of Scope amendment (line 297) and Key Decisions row S-03 (line 339)
expected: The wording matches what the maintainer decided: no global binary documented or required, npm i -g unsupported
result: pass
note: "Maintainer replied \"Test 4 - yes\" after reading PROJECT.md line 297 and Key Decisions row S-03 as quoted by the agent." 

### 5. Decide what to do with dist-tag latest (3.1.0-rc.0, no bin) and the permanent 0.0.0-stage version
expected: A recorded human decision: move latest to a working version, or accept it until 3.1.0, and deprecate or keep 0.0.0-stage
result: pass
reported: "Test 5 - done"
note: "Decision: move latest to 3.1.0-rc.1, deprecate 3.1.0-rc.0 and 0.0.0-stage (the agent's recommended commands, run by the maintainer). Verified by the agent on 2026-11-29: npm view grugops dist-tags = {latest: 3.1.0-rc.1, next: 3.1.0-rc.1}; 3.1.0-rc.0 deprecated \"does not install; use the version in the README\"; 0.0.0-stage deprecated \"placeholder from staged publishing; not a release\"; 3.1.0-rc.1 not deprecated." 

### 6. Triage warnings WR-01 to WR-04 in 46-REVIEW.md (all disposition: open)
expected: Each marked fixed, deferred or skipped by a human, or a follow-up plan
result: issue
reported: "Test 6 - go with recommended options"
severity: major
note: "Recommended options were fix for all four: WR-01 refuse a target that does not exist; WR-02 at least warn when the install marker is in a different folder than the chosen target; WR-03 a release gate that CI passed on the tagged commit, before 3.1.0; WR-04 bind the publish job to a protected environment. Recorded as an issue so the four fixes become gap-closure plans; 46-REVIEW-DISPOSITION.md stays open until they land." 

## Summary

total: 6
passed: 4
issues: 2
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-46-1
  truth: "The npm package grugops requires 2FA and disallows tokens (D-05)"
  status: failed
  reason: "User reported: Currently \"Require two-factor authentication or a granular access token with bypass 2fa enabled\" option is selected."
  severity: major
  test: 1
  root_cause: "The human step in CONTRIBUTING.md 'After the first approval' (set publishing access to require 2FA and disallow tokens, D-05) was never applied on npmjs.com; the package still uses the weaker 'Require two-factor authentication or a granular access token with bypass 2fa enabled'. The release record lists the lockdown as 'not confirmed, UNKNOWN - verify'. No code defect: an agent cannot change or read this setting (registry account action)."
  artifacts:
    - path: "npmjs.com package grugops → Settings → Publishing access"
      issue: "weaker option selected (granular tokens with bypass-2FA may publish)"
    - path: "CONTRIBUTING.md:124-125"
      issue: "release record says lockdown not confirmed"
  missing:
    - "Named human selects 'Require two-factor authentication and disallow tokens' on npmjs.com (agent cannot)"
    - "After the human confirms, record the lockdown, date and confirming human in the CONTRIBUTING.md release record"
    - "Also refresh the release record's dist-tag lines (CONTRIBUTING.md:33-34, 116-117): latest moved to 3.1.0-rc.1 and 3.1.0-rc.0 / 0.0.0-stage deprecated on 2026-11-29 (UAT test 5)"
  debug_session: ""

- gap_id: G-46-6
  truth: "Code review warnings WR-01 to WR-04 in 46-REVIEW.md are fixed (maintainer chose fix for all four)"
  status: failed
  reason: "User reported: Test 6 - go with recommended options"
  severity: major
  test: 6
  root_cause: "Four defects reproduced in 46-REVIEW.md and confirmed against current code on 2026-11-29: (WR-01) install.ts defaultTarget() reads process.env.TARGET before the findRepoTop walk-up, and findRepoTop walks up through folders that do not exist, so a missing TARGET/--target inside a repository passes the D-14 not-a-repository check and mkdirp creates it; (WR-02) both install.ts defaultTarget() and uninstall.ts:318 now default to the git top level, so an install an older version wrote into a subfolder is not found: uninstall prints 'uninstall complete' and exits 0 having removed nothing, and install lays down a second copy at the top level; (WR-03) release.yml gates check version, on-main, freshness and packed install but never that the ci workflow succeeded on GITHUB_SHA (line 23 defers to 'ordinary CI on main'); (WR-04) the release.yml publish job (line 105) declares no environment:, so the npm trusted publisher cannot require one and an edited release.yml on any branch can stage a version that skips the gates."
  artifacts:
    - path: "install/install.ts:607-613"
      issue: "defaultTarget: env TARGET first; nonexistent target accepted"
    - path: "install/user-file.ts:478-489"
      issue: "findRepoTop walks up through nonexistent folders"
    - path: "install/uninstall.ts:318"
      issue: "top-level default ignores a subfolder install marker; reports complete after removing nothing"
    - path: ".github/workflows/release.yml:23,62-91"
      issue: "no gate that ci passed on the tagged commit"
    - path: ".github/workflows/release.yml:105-111"
      issue: "publish job has no protected environment"
    - path: "CONTRIBUTING.md (trusted publisher setup, Optional hardening)"
      issue: "setup steps do not name an environment; tag ruleset optional"
  missing:
    - "WR-01: refuse a --target or TARGET that does not exist as a directory (before the D-14 check); under npx say on stderr when TARGET came from the environment"
    - "WR-02: at least warn (install and uninstall) when cwd or a folder between cwd and the top level holds .grugops/install.json but the chosen target differs; uninstall must not report complete when the marker it would act on is elsewhere"
    - "WR-03: release gate step that fails unless the required ci jobs concluded success on GITHUB_SHA (checks: read on that job only, SHA via env), or run npm test in the gates job"
    - "WR-04: add environment: npm-release to the publish job; document the human steps to create the environment restricted to v* tags and to set the npm trusted publisher to require it; make the tag ruleset required in CONTRIBUTING"
    - "Tests for WR-01 and WR-02 (red first); update 46-REVIEW-DISPOSITION.md WR-01..04 to fixed when they land"
  debug_session: ""
