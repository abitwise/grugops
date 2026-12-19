---
phase: 49
review: 49-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: deferred
    title: "Under `flow: pr`, a ticket started during a D-32 session lands against a branch that is not its pull request's, often the literal name `none`"
  - id: WR-01
    severity: warning
    disposition: deferred
    title: "The Orchestrator's records commit takes whatever the returned agent left staged in its worktree"
  - id: WR-02
    severity: warning
    disposition: deferred
    title: "\"Before the commit above\" points back to the Orchestrator's later commit, not the landing's own commit"
  - id: WR-03
    severity: warning
    disposition: deferred
    title: "The new rules read \"the ticket's task folders\" and \"the ticket's `worktree:` notes\", but no rule says which folders those are, and the note names no ticket"
  - id: WR-04
    severity: warning
    disposition: deferred
    title: "When the D-32 rule is off, the next agent of a ticket is not pointed at the chain's tip, so the ticket's D-32 commits are stranded and the landing is blocked"
  - id: WR-05
    severity: warning
    disposition: deferred
    title: "Tasks of no ticket still start every agent from `HEAD`, and their records go to a branch no step lands"
  - id: WR-06
    severity: warning
    disposition: deferred
    title: "Session compaction's checkpoint commit has no allowed route while the rule is on"
  - id: IN-01
    severity: info
    disposition: deferred
    title: "Two assertion messages say \"lacks\" where the assertion checks that the commit is present"
  - id: IN-02
    severity: info
    disposition: deferred
    title: "No case derives `<start>` from the kit's order; each passes the start ref by hand"
  - id: IN-03
    severity: info
    disposition: deferred
    title: "The local-main case writes a `worktree:` note that does not match the kit's span"
  - id: IN-04
    severity: info
    disposition: deferred
    title: "The route can commit a still-claimed queue file without its `claim.md`, and never copies `now-running.md`"
open: 0
total: 11
recorded: 2026-12-19T20:57:01.039Z
---

# Phase 49: Code Review Disposition

The table below is the record for the round-5 review (49-REVIEW.md, 2026-12-19, diff base 859889f1), which covers only the changes made by gap-closure plans 49-22, 49-23 and 49-24. Round 5 reuses the ids CR-01, WR-01 to WR-06 and IN-01 to IN-04 for new findings; the earlier findings with those ids are recorded in the sections below. This ledger was built by hand rather than by the disposition script, which drops archived round sections and takes earlier decisions for reused ids.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| WR-01 | warning | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| WR-02 | warning | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| WR-03 | warning | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| WR-04 | warning | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| WR-05 | warning | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| WR-06 | warning | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| IN-01 | info | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| IN-02 | info | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| IN-03 | info | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |
| IN-04 | info | deferred | backlog 999.19 (D-35: phase closed by decision 2026-12-19, plan 49-25 not run) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.

## Round 4 record (review of 2026-12-19 at diff base 212dbf16, moved here by hand)

Moved here by hand from the top of this file when the round-5 review was recorded; rows and dispositions unchanged. The table below is the record for the round-4 review (49-REVIEW.md, 2026-12-19, diff base 212dbf16), which covers only the changes made by gap-closure plans 49-20 and 49-21. Round 4 reuses the ids CR-01, WR-01 to WR-06 and IN-01 to IN-04 for new findings; the earlier findings with those ids are recorded in the sections below.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | plan 49-22 (b0d492ce, 2ecbc6a7, 6575f71b), plan 49-24 (9c65bfe1) |
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | fixed | plan 49-23 (19165a9f, c3a740ca), plan 49-24 (77c18a72) |
| WR-04 | warning | fixed | plan 49-23 (19165a9f) |
| WR-05 | warning | open | - |
| WR-06 | warning | open | - |
| WR-07 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |

## Round 3 record (review of 2026-12-18 at diff base f37a63e6, moved here by hand)

Moved here by hand from the top of this file when the round-4 review was recorded; rows and dispositions unchanged. The table below is the record for the round-3 review (49-REVIEW.md, 2026-12-18, diff base f37a63e6), which covers only the changes made by gap-closure plans 49-18 and 49-19. Round 3 reuses the ids CR-01, WR-01 to WR-06 and IN-01 to IN-06 for new findings; the round-1 and round-2 findings with those ids are recorded in the sections below. This ledger was built by hand rather than by the disposition script, which drops archived round sections.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | plan 49-20 (85523225) |
| WR-01 | warning | fixed | plan 49-20 (36bccd44, bdf88cc6), plan 49-21 (229376bd) |
| WR-02 | warning | fixed | plan 49-21 (f18915d8) |
| WR-03 | warning | fixed | plan 49-21 (f18915d8) |
| WR-04 | warning | fixed | plan 49-20 (36bccd44, bdf88cc6) |
| WR-05 | warning | fixed | plan 49-20 (86c12ea3, ecdacc8a) |
| WR-06 | warning | fixed | plan 49-21 (f18915d8) |
| IN-01 | info | fixed | plan 49-20 (36bccd44, bdf88cc6) |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |

## Round 2 record (review of 2026-12-18 at diff base 3adfa362, moved here by hand)

Moved here by hand from the top of this file when the round-3 review was recorded; rows and dispositions unchanged. The table below is the record for the round-2 review (49-REVIEW.md, 2026-12-18, diff base 3adfa362). Rows marked `(not in the current review)` are round-1 findings. Round 2 reuses the ids WR-01 to WR-06, IN-01 and IN-02 for different findings, so the gate script dropped those eight round-1 decisions. They are restored by hand in the round-1 record at the end of this file.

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
