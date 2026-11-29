---
status: complete
phase: 46-one-command-install-and-install-migrate-docs
source: [46-VERIFICATION.md]
started: 2026-11-29T16:30:00Z
updated: 2026-11-29T17:37:37.829Z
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
  artifacts: []
  missing: []

- gap_id: G-46-6
  truth: "Code review warnings WR-01 to WR-04 in 46-REVIEW.md are fixed (maintainer chose fix for all four)"
  status: failed
  reason: "User reported: Test 6 - go with recommended options"
  severity: major
  test: 6
  artifacts: []
  missing: []
