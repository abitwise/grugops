---
phase: 49
review: 49-REVIEW.md
titles: json
findings:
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
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "One checkout git cannot snapshot stops salvage of all later ones"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "A human's unrelated worktree can stop every recover.js command"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "A worktree that lost its `.git` file is skipped silently or read as the checkout above it"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "The 20-second limit can make salvage impossible in a large repository"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "A removal can drop commits that only the worktree's reflog still holds"
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "The same edits on a moved HEAD are refused as \"other content\""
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
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Some systemd units are left behind"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "Exit 123 and 124 can be the command's own"
open: 0
total: 18
recorded: 2026-12-17T11:02:01.222Z
---

# Phase 49: Code Review Disposition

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

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
