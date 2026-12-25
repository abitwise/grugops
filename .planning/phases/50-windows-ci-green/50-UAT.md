---
status: complete
phase: 50-windows-ci-green
source: [50-VERIFICATION.md]
started: 2026-12-25T12:43:15.450Z
updated: 2026-12-25T18:05:06.087Z
---

## Current Test

[testing complete]

## Tests

### 1. Read the six skip-census tags: install/installer-prune.test.ts:494, install/ledger.test.ts:646 and :760, scripts/frontmatter.test.ts:11233, scripts/runnable-ref/state-check.test.ts:996 and :1015
expected: Accept that none hides a whole case, or name the one that does
why_human: The plans reserve this acceptance for a named human; no reply with a typed name is on record
precheck: "2026-12-25, agent reading, not an acceptance: none hides a whole case. In all six the assertions stand before the return (ledger.test.ts:760 has seven expect lines before it, state-check.test.ts:1015 asserts the Windows result itself), and the five cases that hold the six tags have status passed in both reports of ci run 51760916536."
result: pass
accepted_by: "accepted by Olger, 2026-12-25"
reply: "1 accept, 2 accept, 4 confirm, 6 fix before 3.2.0, 7 fix before 3.2.0, 8 confirm, Olger"

### 2. Read the waive reason on WINDOWS.md row 321 (W50-T246)
expected: Accept the waive, or reopen the row
why_human: Accepting a coverage gap is a risk decision
result: pass
accepted_by: "accepted by Olger, 2026-12-25"
note: "Waive of WINDOWS.md row 321 (W50-T246) accepted. Shown with the question: Windows cannot store the file permission change the check needs, and the check runs on Ubuntu."
reply: "1 accept, 2 accept, 4 confirm, 6 fix before 3.2.0, 7 fix before 3.2.0, 8 confirm, Olger"

### 3. Confirm that you pushed main (bf85c80e..3f24ee07) for the closing run 51760916536
expected: Yes. No setting needs a change
why_human: GitHub shows the account that pushed, not who typed the command
result: pass
source: agent check of the session record
note: "2026-12-25. The Claude Code session record 14859551 holds the user's own typed `! git push origin main` at 2026-12-25T09:11:51Z; the local reflog of origin/main moves to 3f24ee07 by push at 09:11:54Z. Run 51760916536 is a push run on main at 3f24ee07, actor abitwise. Settled from records; not a named human's reply."

### 4. The plan 50-12 read-through: the plan 50-03 outside-stop decision and its wording, the 45-UAT test 5 record, the ledger rows left open, and the release gate's wait and timeout
expected: Confirm each, or name what to change. The outside-stop decision was taken on a behaviour that was since measured to be different
why_human: Plan 50-12 asks a named human for this
result: pass
accepted_by: "confirmed by Olger, 2026-12-25"
note: "Four records confirmed. (1) Outside stop on Windows: the skip and recorded limit stay, on the measured behaviour (the command ends, a detached process it started can keep running). (2) 45-UAT test 5 is a pass on CI evidence, not a human acceptance; its stale Summary count was corrected in b11fd580. (3) Ledger rows 115, 163, 237, 253, 315, 318 and 322 stay open. (4) The release gate wait of 250 min and job timeout of 270 min stay."
reply: "1 accept, 2 accept, 4 confirm, 6 fix before 3.2.0, 7 fix before 3.2.0, 8 confirm, Olger"

### 5. Backstop truth of plan 50-13 (record only): no second vitest process ran during the phase's verifies
expected: Record only; no setting or code change
why_human: Process history cannot be read after the fact (insufficient_spec)
result: pass
accepted_by: "accepted by Olger, 2026-12-25"
note: "What is accepted is that this truth stays UNPROVEN; the pass is not evidence that no second vitest process ran. Record only, cannot be shown after the fact. On 2026-12-25 an agent scan of the session transcripts found no overlapping vitest commands, but that scan is not complete (it also missed known scratch-branch pushes), so it proves nothing. vitest.config.ts holds maxWorkers 1 and fileParallelism false. No setting or code change is needed."
reply: "A accept, B run the check, C accept both, D add, Olger"

### 6. Unverified prohibition, human review recommended (plan 50-23): decide on the sentence 'because Windows has no stop signal a program can catch' (review WR-10)
expected: Have the clause corrected in CHANGELOG.md, docs/usage.md and the run-bounded.ts header before release 3.2.0, or accept it as written
why_human: The verifier judges that the prohibition does not hold for this clause; a judgment-tier verdict is not authoritative
result: skipped
reason: "Deferred follow-up: 6 fix before 3.2.0. Decided by Olger, 2026-12-25: correct the clause before release 3.2.0. Not fixed yet."
reply: "1 accept, 2 accept, 4 confirm, 6 fix before 3.2.0, 7 fix before 3.2.0, 8 confirm, Olger"

### 7. Decide on review WR-09: in a systemd scope run-bounded says 'process tree killed' while the command of a nested run-bounded still runs
expected: Have the words or the recorded limits corrected before release 3.2.0, or accept the residual
why_human: No roadmap criterion depends on it; taking or leaving the residual is a named human's choice
result: skipped
reason: "Deferred follow-up: 7 fix before 3.2.0. Decided by Olger, 2026-12-25: correct the words and the recorded limits before release 3.2.0. Not fixed yet."
reply: "1 accept, 2 accept, 4 confirm, 6 fix before 3.2.0, 7 fix before 3.2.0, 8 confirm, Olger"

### 8. Unverified prohibitions, human review recommended: read the judgment-tier verdicts in the Prohibitions table
expected: Confirm them, or name the one you dispute
why_human: An LLM verdict on a judgment-tier prohibition is not authoritative
precheck: "2026-12-25, agent reading, not an acceptance. Rechecked from git: package files and agent-factory/roles unchanged since f56198bc; continue-on-error only on the report upload; no kill target or exit call changed in run-bounded.ts by plans 50-18 and 50-23; plan 50-22 does not touch install.ts; the note-read-sites change adds no skip or retry; origin has only main; no acceptance by name stands in the phase records. The pushes of main that the report could not read: the last eight updates of origin/main in the local reflog each follow the user's own typed push within three seconds."
result: pass
accepted_by: "confirmed by Olger, 2026-12-25"
note: "Confirmed with the one verdict that does not hold, the plan 50-23 clause of review WR-10, which test 6 sends to a fix."
reply: "1 accept, 2 accept, 4 confirm, 6 fix before 3.2.0, 7 fix before 3.2.0, 8 confirm, Olger"

## Summary

total: 8
passed: 6
issues: 0
pending: 0
skipped: 2
blocked: 0

## Gaps

## Deferred Follow-Ups

- test: 6
  idea: "6 fix before 3.2.0"
  scope: "Correct 'because Windows has no stop signal a program can catch' in CHANGELOG.md, docs/usage.md and the header of scripts/runnable-ref/run-bounded.ts (review WR-10)"
  deferred_at: 2026-12-25
- test: 7
  idea: "7 fix before 3.2.0"
  scope: "run-bounded says 'process tree killed' in a systemd scope while the command of a nested run-bounded still runs; correct the words and record the limit (review WR-09)"
  deferred_at: 2026-12-25
