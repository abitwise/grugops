---
phase: 49
review: 49-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: open
    title: "Under `flow: pr`, a ticket started during a D-32 session lands against a branch that is not its pull request's, often the literal name `none`"
  - id: WR-01
    severity: warning
    disposition: open
    title: "The Orchestrator's records commit takes whatever the returned agent left staged in its worktree"
  - id: WR-02
    severity: warning
    disposition: open
    title: "\"Before the commit above\" points back to the Orchestrator's later commit, not the landing's own commit"
  - id: WR-03
    severity: warning
    disposition: open
    title: "The new rules read \"the ticket's task folders\" and \"the ticket's `worktree:` notes\", but no rule says which folders those are, and the note names no ticket"
  - id: WR-04
    severity: warning
    disposition: open
    title: "When the D-32 rule is off, the next agent of a ticket is not pointed at the chain's tip, so the ticket's D-32 commits are stranded and the landing is blocked"
  - id: WR-05
    severity: warning
    disposition: open
    title: "Tasks of no ticket still start every agent from `HEAD`, and their records go to a branch no step lands"
  - id: WR-06
    severity: warning
    disposition: open
    title: "Session compaction's checkpoint commit has no allowed route while the rule is on"
  - id: IN-01
    severity: info
    disposition: open
    title: "Two assertion messages say \"lacks\" where the assertion checks that the commit is present"
  - id: IN-02
    severity: info
    disposition: open
    title: "No case derives `<start>` from the kit's order; each passes the start ref by hand"
  - id: IN-03
    severity: info
    disposition: open
    title: "The local-main case writes a `worktree:` note that does not match the kit's span"
  - id: IN-04
    severity: info
    disposition: open
    title: "The route can commit a still-claimed queue file without its `claim.md`, and never copies `now-running.md`"
  - id: WR-07
    severity: warning
    disposition: fixed
    title: "Any `decision` note resets the salvage-left count, not only the human's answer, and the WR-06 test makes that the rule"
  - id: IN-05
    severity: info
    disposition: open
  - id: IN-06
    severity: info
    disposition: open
  - id: CR-02
    severity: critical
    disposition: fixed
  - id: CR-03
    severity: critical
    disposition: fixed
  - id: WR-08
    severity: warning
    disposition: fixed
  - id: WR-09
    severity: warning
    disposition: fixed
  - id: WR-10
    severity: warning
    disposition: fixed
  - id: WR-11
    severity: warning
    disposition: fixed
  - id: WR-12
    severity: warning
    disposition: fixed
  - id: WR-13
    severity: warning
    disposition: fixed
open: 13
total: 22
recorded: 2026-12-19T20:57:01.039Z
---

# Phase 49: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | open | - |
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| WR-06 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| WR-07 | warning | fixed | plan 49-14 (1fc0365b) (not in the current review) |
| IN-05 | info | open | - (not in the current review) |
| IN-06 | info | open | - (not in the current review) |
| CR-02 | critical | fixed | plans 49-11 and 49-13 (59c6de7b, 309ac03c, 8cefdfd3) (not in the current review) |
| CR-03 | critical | fixed | plan 49-09 (a4ff2df0, a3c00db6) (not in the current review) |
| WR-08 | warning | fixed | plan 49-14 (94a38b66) (not in the current review) |
| WR-09 | warning | fixed | plans 49-15 and 49-16 (1e478306, 48d97c91, 97f18df0, 484db8fb); closed by reporting and an Orchestrator decision (D-25), not by an automatic stop (not in the current review) |
| WR-10 | warning | fixed | plans 49-12 and 49-13 (30e32292, 04d79ffa) (not in the current review) |
| WR-11 | warning | fixed | plans 49-12 and 49-13 (8cce9ee5, 04d79ffa) (not in the current review) |
| WR-12 | warning | fixed | plan 49-13 (8cefdfd3) (not in the current review) |
| WR-13 | warning | fixed | plan 49-14 (068adf8f) (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
