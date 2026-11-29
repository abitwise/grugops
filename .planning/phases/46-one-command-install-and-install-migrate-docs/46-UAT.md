---
status: testing
phase: 46-one-command-install-and-install-migrate-docs
source: [46-VERIFICATION.md]
started: 2026-11-29T16:30:00Z
updated: 2026-11-29T16:30:00Z
---

## Current Test

number: 1
name: On npmjs.com, open the grugops package settings and confirm the publishing access lockdown (require two-factor authentication, disallow tokens)
expected: |
  The package requires 2FA and disallows tokens (D-05)
awaiting: user response

## Tests

### 1. On npmjs.com, open the grugops package settings and confirm the publishing access lockdown (require two-factor authentication, disallow tokens)
expected: The package requires 2FA and disallows tokens (D-05)
result: [pending]

### 2. Open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and read what the page shows about provenance
expected: A provenance badge or attestation linking to the release run 46276277925
result: [pending]

### 3. In Claude Code, run /plugin marketplace add abitwise/grugops#v3.1.0-rc.1, then /plugin install grugops@grugops
expected: The marketplace resolves the tag pin and the plugin installs as grugops
result: [pending]

### 4. Read the PROJECT.md Out of Scope amendment (line 297) and Key Decisions row S-03 (line 339)
expected: The wording matches what the maintainer decided: no global binary documented or required, npm i -g unsupported
result: [pending]

### 5. Decide what to do with dist-tag latest (3.1.0-rc.0, no bin) and the permanent 0.0.0-stage version
expected: A recorded human decision: move latest to a working version, or accept it until 3.1.0, and deprecate or keep 0.0.0-stage
result: [pending]

### 6. Triage warnings WR-01 to WR-04 in 46-REVIEW.md (all disposition: open)
expected: Each marked fixed, deferred or skipped by a human, or a follow-up plan
result: [pending]

## Summary

total: 6
passed: 0
issues: 0
pending: 6
skipped: 0
blocked: 0

## Gaps
