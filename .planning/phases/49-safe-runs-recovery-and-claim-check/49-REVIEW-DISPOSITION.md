---
phase: 49
review: 49-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: open
    title: "Salvage fails whenever `.claude/worktrees` is gitignored"
  - id: CR-02
    severity: critical
    disposition: open
    title: "A re-spawned claim still reads as dead, so another session takes it"
  - id: CR-03
    severity: critical
    disposition: open
    title: "Salvage reports `nothing to salvage` over real uncommitted edits"
  - id: WR-01
    severity: warning
    disposition: open
    title: "One checkout git cannot snapshot stops salvage of all later ones"
  - id: WR-02
    severity: warning
    disposition: open
    title: "A human's unrelated worktree can stop every recover.js command"
  - id: WR-03
    severity: warning
    disposition: open
    title: "A worktree that lost its `.git` file is skipped silently or read as the checkout above it"
  - id: WR-04
    severity: warning
    disposition: open
    title: "The 20-second limit can make salvage impossible in a large repository"
  - id: WR-05
    severity: warning
    disposition: open
    title: "A removal can drop commits that only the worktree's reflog still holds"
  - id: WR-06
    severity: warning
    disposition: open
    title: "The same edits on a moved HEAD are refused as \"other content\""
  - id: WR-07
    severity: warning
    disposition: open
    title: "A malformed config raises the human's ceiling"
  - id: WR-08
    severity: warning
    disposition: open
    title: "A time limit above about 24.8 days stops the command at once"
  - id: WR-09
    severity: warning
    disposition: open
    title: "A process left in the background outlives the run, with no limit off the scope route"
  - id: WR-10
    severity: warning
    disposition: open
    title: "UNQUEUED accuses agents that did take a claim"
  - id: WR-11
    severity: warning
    disposition: open
    title: "`release` cannot resolve a `kept` claim"
  - id: WR-12
    severity: warning
    disposition: open
    title: "The workflow's done condition contradicts the new sweep rule"
  - id: WR-13
    severity: warning
    disposition: open
    title: "Two run-bounded test assumptions depend on the machine"
  - id: IN-01
    severity: info
    disposition: open
    title: "Some systemd units are left behind"
  - id: IN-02
    severity: info
    disposition: open
    title: "Exit 123 and 124 can be the command's own"
open: 18
total: 18
recorded: 2026-12-17T11:02:01.222Z
---

# Phase 49: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | open | - |
| CR-02 | critical | open | - |
| CR-03 | critical | open | - |
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| WR-06 | warning | open | - |
| WR-07 | warning | open | - |
| WR-08 | warning | open | - |
| WR-09 | warning | open | - |
| WR-10 | warning | open | - |
| WR-11 | warning | open | - |
| WR-12 | warning | open | - |
| WR-13 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
