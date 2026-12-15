---
phase: 48
review: 48-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "The `<version>` placeholder rule does not end where `npxPinOf` ends a version, so `<version>.**`, `<version>.</code>` and `<version>.,` are flagged"
  - id: WR-02
    severity: warning
    disposition: open
    title: "CHANGELOG link references were not moved for 3.1.0"
  - id: WR-03
    severity: warning
    disposition: open
    title: "The 3.1.0 entry says every release candidate was published under `next`, but the release record shows `latest` held `rc.0`, `rc.1` and `rc.2`"
  - id: WR-04
    severity: warning
    disposition: open
    title: "\"What grugops guarantees\" says the reader program holds a guarantee whose agent half is only a role rule"
  - id: WR-05
    severity: warning
    disposition: open
    title: "The 3.1.0 release record does not say who ran the tag push, a step the rules keep from agents"
  - id: IN-01
    severity: info
    disposition: open
    title: "Stale comment in two flow-guidance cases"
  - id: IN-02
    severity: info
    disposition: open
    title: "`CLAUDE.md` names a `v3.1` milestone tag that does not exist"
  - id: IN-03
    severity: info
    disposition: open
    title: "The kit README links the new pages at `main`, not at the installed version"
  - id: IN-04
    severity: info
    disposition: open
    title: "The NPX_VERSION_SHAPE single-source guard finds only a byte-identical copy of the new grammar"
  - id: IN-05
    severity: info
    disposition: open
    title: "`NEWER_NODE_ONLY` has no exit condition"
  - id: IN-06
    severity: info
    disposition: open
    title: "The 3.1.0 entry does not mention the red Windows unit-test leg"
  - id: IN-07
    severity: info
    disposition: open
    title: "The consultant page says lens threads are \"never committed\" with no condition"
open: 12
total: 12
recorded: 2026-12-15T14:36:53.400Z
---

# Phase 48: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |
| IN-07 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
