---
status: testing
phase: 50-windows-ci-green
source: [50-VERIFICATION.md]
started: 2026-12-25T12:43:15.450Z
updated: 2026-12-25T12:43:15.450Z
---

## Current Test

number: 1
name: Read the six skip-census tags: install/installer-prune.test.ts:494, install/ledger.test.ts:646 and :760, scripts/frontmatter.test.ts:11233, scripts/runnable-ref/state-check.test.ts:996 and :1015
expected: |
  Accept that none hides a whole case, or name the one that does
awaiting: user response

## Tests

### 1. Read the six skip-census tags: install/installer-prune.test.ts:494, install/ledger.test.ts:646 and :760, scripts/frontmatter.test.ts:11233, scripts/runnable-ref/state-check.test.ts:996 and :1015
expected: Accept that none hides a whole case, or name the one that does
why_human: The plans reserve this acceptance for a named human; no reply with a typed name is on record
result: [pending]

### 2. Read the waive reason on WINDOWS.md row 321 (W50-T246)
expected: Accept the waive, or reopen the row
why_human: Accepting a coverage gap is a risk decision
result: [pending]

### 3. Confirm that you pushed main (bf85c80e..3f24ee07) for the closing run 51760916536
expected: Yes. No setting needs a change
why_human: GitHub shows the account that pushed, not who typed the command
result: [pending]

### 4. The plan 50-12 read-through: the plan 50-03 outside-stop decision and its wording, the 45-UAT test 5 record, the ledger rows left open, and the release gate's wait and timeout
expected: Confirm each, or name what to change. The outside-stop decision was taken on a behaviour that was since measured to be different
why_human: Plan 50-12 asks a named human for this
result: [pending]

### 5. Backstop truth of plan 50-13 (record only): no second vitest process ran during the phase's verifies
expected: Record only; no setting or code change
why_human: Process history cannot be read after the fact (insufficient_spec)
result: [pending]

### 6. Unverified prohibition, human review recommended (plan 50-23): decide on the sentence 'because Windows has no stop signal a program can catch' (review WR-10)
expected: Have the clause corrected in CHANGELOG.md, docs/usage.md and the run-bounded.ts header before release 3.2.0, or accept it as written
why_human: The verifier judges that the prohibition does not hold for this clause; a judgment-tier verdict is not authoritative
result: [pending]

### 7. Decide on review WR-09: in a systemd scope run-bounded says 'process tree killed' while the command of a nested run-bounded still runs
expected: Have the words or the recorded limits corrected before release 3.2.0, or accept the residual
why_human: No roadmap criterion depends on it; taking or leaving the residual is a named human's choice
result: [pending]

### 8. Unverified prohibitions, human review recommended: read the judgment-tier verdicts in the Prohibitions table
expected: Confirm them, or name the one you dispute
why_human: An LLM verdict on a judgment-tier prohibition is not authoritative
result: [pending]

## Summary

total: 8
passed: 0
issues: 0
pending: 8
skipped: 0
blocked: 0

## Gaps
