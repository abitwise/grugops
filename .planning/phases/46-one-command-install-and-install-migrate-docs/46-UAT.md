---
status: testing
phase: 46-one-command-install-and-install-migrate-docs
source: [46-VERIFICATION.md]
started: 2026-11-29T22:29:10Z
updated: 2026-11-29T22:29:10Z
---

## Current Test

number: 1
name: Change the npm-release deployment rule to type Tag (v*) and create the v* tag ruleset
expected: |
  gh api repos/abitwise/grugops/environments/npm-release/deployment-branch-policies shows name v*, type tag; gh api repos/abitwise/grugops/rulesets lists an active tag ruleset
awaiting: user response

## Tests

### 1. Change the npm-release deployment rule to type Tag (v*) and create the v* tag ruleset
expected: gh api repos/abitwise/grugops/environments/npm-release/deployment-branch-policies shows name v*, type tag; gh api repos/abitwise/grugops/rulesets lists an active tag ruleset (CONTRIBUTING.md "Protecting the publish job" steps 1 and 2). Read back 2026-11-29: rule {name: v*, type: branch}, rulesets []. Risk: the next tag-started publish may be refused after all gates pass.
result: [pending]

### 2. Immediately before the next release tag, bind the npm trusted publisher to the environment npm-release
expected: npm trust list grugops shows the environment npm-release; the next tag run stages through it (deferred on purpose: a new trusted-publisher configuration expires in 2 days without a publish)
result: [pending]

### 3. Confirm what "Require two-factor authentication and disallow bypass 2fa tokens (recommended)" blocks, and that trusted publishing still works under it
expected: Either the label refuses every token (D-05 met in full) or only granular bypass-2FA tokens (recorded as a narrower guarantee); the next staged publish proves OIDC publishing still works
result: [pending]

### 4. Triage WR-05 and WR-06 (and IN-13 to IN-15) in 46-REVIEW.md
expected: Each marked fixed, deferred or skipped by a human, or turned into a follow-up plan; CONTRIBUTING.md and scripts/release-ci-gate.ts say the same thing about the CI gate's pass rule, GitHub rate limits and a slow CI run
result: [pending]

### 5. (Optional) Look at the rendered provenance badge on https://www.npmjs.com/package/grugops/v/3.1.0-rc.1
expected: A provenance badge linking to release run 46276277925
result: [pending]

## Summary

total: 5
passed: 0
issues: 0
pending: 5
skipped: 0
blocked: 0

## Gaps
