---
phase: 51
review: 51-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "A repository without the setting and without a local `main` can no longer start a ticket"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "A ticket that brings the base in is squashed when the base moves before it lands"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "The last ticket of an epic that lands through its own pull request does not make the batch due"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "A new clone under the model stops at its first ticket, and no text leads on"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "The setup leaves the changed ask rules out of the configuration pull request, and they block the first landing"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "Two texts disagree on whether merging a held ticket's own pull request ends its hold"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The setting accepts a `target` and a `pr_base` that git cannot hold together"
open: 0
total: 7
recorded: 2026-12-29T01:00:27.091Z
---

# Phase 51: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | 51-REVIEW-FIX.md |
| WR-01 | warning | fixed | 51-REVIEW-FIX.md |
| WR-02 | warning | fixed | 51-REVIEW-FIX.md |
| WR-03 | warning | fixed | 51-REVIEW-FIX.md |
| WR-04 | warning | fixed | 51-REVIEW-FIX.md |
| WR-05 | warning | fixed | 51-REVIEW-FIX.md |
| IN-01 | info | fixed | 51-REVIEW-FIX.md |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
