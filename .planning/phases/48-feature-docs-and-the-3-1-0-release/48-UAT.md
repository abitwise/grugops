---
status: testing
phase: 48-feature-docs-and-the-3-1-0-release
source: [48-VERIFICATION.md]
started: 2026-12-15T14:41:11Z
updated: 2026-12-15T14:41:11Z
---

## Current Test

number: 1
name: Confirm who ran `git tag v3.1.0 f35dd658...` and `git push origin v3.1.0`
expected: |
  The maintainer typed both commands himself (for example through the session's direct-shell input), so the plan prohibition 'MUST NOT push a tag' and the Who-does-what rule held; or, if an agent ran them on his instruction, record the deviation next to the 3.1.0 PASS verdict
awaiting: user response

## Tests

### 1. Confirm who ran `git tag v3.1.0 f35dd658...` and `git push origin v3.1.0`
expected: The maintainer typed both commands himself (for example through the session's direct-shell input), so the plan prohibition 'MUST NOT push a tag' and the Who-does-what rule held; or, if an agent ran them on his instruction, record the deviation next to the 3.1.0 PASS verdict
result: [pending]

### 2. Accept, or close, the four items left `UNKNOWN - verify` by design (D-06)
expected: A person records either acceptance or a later check of: the provenance panel on the npmjs.com page for grugops@3.1.0, the trusted-publisher settings (`npm trust list` needs a one-time password), package lockdown, and a live run of `/plugin marketplace add abitwise/grugops#v3.1.0`
result: [pending]

## Summary

total: 2
passed: 0
issues: 0
pending: 2
skipped: 0
blocked: 0

## Gaps
