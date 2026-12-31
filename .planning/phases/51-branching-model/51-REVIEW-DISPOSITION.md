---
phase: 51
review: 51-REVIEW.md
titles: json
findings:
  - id: WR-17
    severity: warning
    disposition: open
    title: "The way off an older checkout commits the new ticket's plan, notes and claim onto the older branch"
  - id: WR-18
    severity: warning
    disposition: open
    title: "Workflow 05 reads a record that is only staged as tracked, and moves the person's open work to another branch"
  - id: IN-02
    severity: info
    disposition: open
    title: "A word given before the merge does not release a held ticket when its pull request is squashed"
  - id: IN-03
    severity: info
    disposition: open
    title: "The human's answer at setup is lost when nobody makes the first commit"
  - id: IN-04
    severity: info
    disposition: open
    title: "The changelog ties the new stop to one kind of repository, and does not name the new look at the index"
  - id: IN-05
    severity: info
    disposition: open
    title: "The human's switch for a deleted integration branch does not ask what the checkout tracks"
  - id: WR-14
    severity: warning
    disposition: fixed
    title: "A record that is only staged reads as tracked, and the setup commits it"
  - id: WR-15
    severity: warning
    disposition: fixed
    title: "The commit guard passes while no branch is checked out, and the new steps leave the folder in that state"
  - id: WR-16
    severity: warning
    disposition: fixed
    title: "With a deleted integration branch that tracks the record, \"as in case (d)\" fetches first, and a pruning fetch removes the work it is to save"
  - id: WR-09
    severity: warning
    disposition: fixed
    title: "The branch guard no longer protects the host's default branch when the remote also has a `main`"
  - id: WR-10
    severity: warning
    disposition: fixed
    title: "The first-commit question makes a `main` with no shared history when the remote already has commits"
  - id: WR-11
    severity: warning
    disposition: fixed
    title: "The setup's own last step overwrites and deletes the installer's record when an existing `develop` tracks it"
  - id: WR-12
    severity: warning
    disposition: fixed
    title: "Under `github-flow`, `trunk` and without an answer, the unignored record is a missing check at the landing"
  - id: WR-13
    severity: warning
    disposition: fixed
    title: "`pr_base` from the integration branch's own copy reaches `git fetch` without a check of the name"
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "The setup commits `.grugops/install.json`, which the install guide says to keep out of git"
  - id: WR-07
    severity: warning
    disposition: fixed
    title: "An old clone takes the former default branch, because the rule trusts a stale `origin/HEAD`"
  - id: WR-08
    severity: warning
    disposition: fixed
    title: "A new repository without an answer at setup still stops at its first ticket, and the way out it names does not work"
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
open: 6
total: 24
recorded: 2026-12-31T00:50:57.340Z
---

# Phase 51: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-17 | warning | open | - |
| WR-18 | warning | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| WR-14 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-15 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-16 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-09 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-10 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-11 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-12 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-13 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-06 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-07 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-08 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| CR-01 | critical | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-01 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-02 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-03 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-04 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| WR-05 | warning | fixed | 51-REVIEW-FIX.md (not in the current review) |
| IN-01 | info | fixed | 51-REVIEW-FIX.md (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
