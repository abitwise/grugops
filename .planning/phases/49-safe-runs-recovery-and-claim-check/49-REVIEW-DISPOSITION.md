---
phase: 49
review: 49-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "The fresh worktree that step 4 makes for the new agent is offered for removal at step 5"
  - id: WR-02
    severity: warning
    disposition: open
    title: "An lstat error other than ENOENT on one index-marked path stops `worktrees` for all worktrees and makes salvage refuse the whole checkout"
  - id: WR-03
    severity: warning
    disposition: open
    title: "A worktree folder that keeps a dangling `.git` file but has no record is saved under the main checkout's name and never listed"
  - id: WR-04
    severity: warning
    disposition: open
    title: "A misspelled `bounded_run` key leaves the built-in ceiling in force with no note (WR-07 partly open)"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "The count-of-three human gate and the fresh-worktree rule have no path for a `reclaimed` task"
  - id: WR-06
    severity: warning
    disposition: open
    title: "Two new run-bounded tests depend on machine speed (same class as WR-13)"
  - id: IN-01
    severity: info
    disposition: open
    title: "`listed.includes(r)` compares objects from two separate `git worktree list` calls, so it never matches"
  - id: IN-02
    severity: info
    disposition: open
    title: "After a successful second try, the refusal always reads \"its .git file is missing or damaged\", whatever made the first check fail"
  - id: IN-03
    severity: info
    disposition: open
    title: "The role protocol gives two rules for a process left running"
  - id: IN-04
    severity: info
    disposition: open
    title: "The scope route's PATH search differs from execvp for empty or unset PATH"
  - id: IN-05
    severity: info
    disposition: open
    title: "`markReturnedCopy` inherits atomicWrite's Windows fallback, which can leave no copy of the subtask"
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "Salvage fails whenever `.claude/worktrees` is gitignored"
  - id: CR-02
    severity: critical
    disposition: fixed
    title: "A re-spawned claim still reads as dead, so another session takes it"
  - id: CR-03
    severity: critical
    disposition: fixed
    title: "Salvage reports `nothing to salvage` over real uncommitted edits"
  - id: WR-07
    severity: warning
    disposition: fixed
    title: "A malformed config raises the human's ceiling"
  - id: WR-08
    severity: warning
    disposition: fixed
    title: "A time limit above about 24.8 days stops the command at once"
  - id: WR-09
    severity: warning
    disposition: fixed
    title: "A process left in the background outlives the run, with no limit off the scope route"
  - id: WR-10
    severity: warning
    disposition: fixed
    title: "UNQUEUED accuses agents that did take a claim"
  - id: WR-11
    severity: warning
    disposition: fixed
    title: "`release` cannot resolve a `kept` claim"
  - id: WR-12
    severity: warning
    disposition: fixed
    title: "The workflow's done condition contradicts the new sweep rule"
  - id: WR-13
    severity: warning
    disposition: fixed
    title: "Two run-bounded test assumptions depend on the machine"
open: 9
total: 21
recorded: 2026-12-18T13:28:32.780Z
---

# Phase 49: Code Review Disposition

The table below is the record for the round-2 review (49-REVIEW.md, 2026-12-18, diff base 3adfa362). Rows marked `(not in the current review)` are round-1 findings. Round 2 reuses the ids WR-01 to WR-06, IN-01 and IN-02 for different findings, so the gate script dropped those eight round-1 decisions. They are restored by hand in the round-1 record at the end of this file.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | plan 49-18 (eeffe9f7, a16dbc02, 87551fc4) |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | fixed | plan 49-19 (72e3979d) |
| WR-06 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| CR-01 | critical | fixed | plan 49-09 (a4ff2df0) (not in the current review) |
| CR-02 | critical | fixed | plans 49-11 and 49-13 (59c6de7b, 309ac03c, 8cefdfd3) (not in the current review) |
| CR-03 | critical | fixed | plan 49-09 (a4ff2df0, a3c00db6) (not in the current review) |
| WR-07 | warning | fixed | plan 49-14 (1fc0365b) (not in the current review) |
| WR-08 | warning | fixed | plan 49-14 (94a38b66) (not in the current review) |
| WR-09 | warning | fixed | plans 49-15 and 49-16 (1e478306, 48d97c91, 97f18df0, 484db8fb); closed by reporting and an Orchestrator decision (D-25), not by an automatic stop (not in the current review) |
| WR-10 | warning | fixed | plans 49-12 and 49-13 (30e32292, 04d79ffa) (not in the current review) |
| WR-11 | warning | fixed | plans 49-12 and 49-13 (8cce9ee5, 04d79ffa) (not in the current review) |
| WR-12 | warning | fixed | plan 49-13 (8cefdfd3) (not in the current review) |
| WR-13 | warning | fixed | plan 49-14 (068adf8f) (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.

## Round 1 record (review of 2026-12-17 at 3adfa362, restored by hand)

Copied verbatim from this file as committed before the round-2 gate ran (`git show f37a63e6:.planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW-DISPOSITION.md`). All 18 round-1 findings are fixed. The titles are in that commit's frontmatter and in `git show 3adfa362:.planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW.md`.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | plan 49-09 (a4ff2df0) |
| CR-02 | critical | fixed | plans 49-11 and 49-13 (59c6de7b, 309ac03c, 8cefdfd3) |
| CR-03 | critical | fixed | plan 49-09 (a4ff2df0, a3c00db6) |
| WR-01 | warning | fixed | plan 49-10 (5a7ee1fc) |
| WR-02 | warning | fixed | plan 49-10 (5a7ee1fc) |
| WR-03 | warning | fixed | plan 49-10 (19f953cc) |
| WR-04 | warning | fixed | plan 49-09 (a3c00db6) |
| WR-05 | warning | fixed | plan 49-10 (948a95d0) |
| WR-06 | warning | fixed | plan 49-10 (5a7ee1fc) |
| WR-07 | warning | fixed | plan 49-14 (1fc0365b) |
| WR-08 | warning | fixed | plan 49-14 (94a38b66) |
| WR-09 | warning | fixed | plans 49-15 and 49-16 (1e478306, 48d97c91, 97f18df0, 484db8fb); closed by reporting and an Orchestrator decision (D-25), not by an automatic stop |
| WR-10 | warning | fixed | plans 49-12 and 49-13 (30e32292, 04d79ffa) |
| WR-11 | warning | fixed | plans 49-12 and 49-13 (8cce9ee5, 04d79ffa) |
| WR-12 | warning | fixed | plan 49-13 (8cefdfd3) |
| WR-13 | warning | fixed | plan 49-14 (068adf8f) |
| IN-01 | info | fixed | plan 49-15 (48d97c91) |
| IN-02 | info | fixed | plan 49-16 (97f18df0) |
