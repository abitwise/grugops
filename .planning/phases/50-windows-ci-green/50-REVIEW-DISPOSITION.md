---
phase: 50
review: 50-REVIEW.md
titles: json
findings:
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "`run-bounded` still prints \"process tree killed\" while a descendant runs, and the changelog says it cannot"
  - id: WR-07
    severity: warning
    disposition: fixed
    title: "The new Windows cases send SIGKILL to pids after those processes are known to be gone"
  - id: WR-08
    severity: warning
    disposition: fixed
    title: "Shipped text states as fact that an outside stop on Windows leaves the command running, and the phase's own evidence contradicts it"
  - id: IN-03
    severity: info
    disposition: open
    title: "The explicit reporter list turns off vitest's GitHub annotations"
  - id: IN-04
    severity: info
    disposition: open
    title: "A two-second wall-clock bound now runs on the release-blocking Windows leg"
  - id: IN-06
    severity: info
    disposition: open
    title: "The comment above the `uncaughtException` handler is false"
  - id: IN-07
    severity: info
    disposition: open
    title: "A second `taskkill` overwrites the answer of the one that worked"
  - id: IN-08
    severity: info
    disposition: open
    title: "The probe's name filter is described as a substring, but vitest reads it as a regular expression"
  - id: IN-09
    severity: info
    disposition: open
    title: "The silent-skip census counts a conditional `ctx.skip(condition, reason)` as if it always ended the case"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "The installer's adapter render still has the non-ASCII Windows copy fault that the phase fixed for the kit copy"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "`run-bounded` prints \"process tree killed\" when the Windows kill failed"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "A failed artifact upload turns a release-blocking test leg red"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "The `test` job has no `timeout-minutes`, and a release now waits on its Windows leg"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "The Windows probe is green for a file or test name that does not exist"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Five cases can still pass without asserting, and the census cannot see them"
  - id: IN-02
    severity: info
    disposition: open
    title: "The release step name still names only the ubuntu job"
  - id: IN-05
    severity: info
    disposition: open
    title: "Impossible-state guard: `realPathNative` falls back when `realpathSync.native` is missing"
open: 8
total: 17
recorded: 2026-12-24T21:08:33.333Z
---

# Phase 50: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-06 | warning | fixed | plan 50-23 (98795585); its tests are green in ci run 51760916536 (main, 3f24ee07) |
| WR-07 | warning | fixed | plan 50-23 (b6cf510e); its tests are green in ci run 51760916536 (main, 3f24ee07) |
| WR-08 | warning | fixed | plan 50-23 (e649bb1e, 61c6ac81); its tests are green in ci run 51760916536 (main, 3f24ee07) |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-06 | info | open | - |
| IN-07 | info | open | - |
| IN-08 | info | open | - |
| IN-09 | info | open | - |
| WR-01 | warning | fixed | plan 50-19 (24734205, 9abdc97c); its tests are green in ci run 51636620020 (main, bf85c80e) (not in the current review) |
| WR-02 | warning | fixed | plan 50-18 (b3a86036, f959353b); its tests are green in ci run 51636620020 (main, bf85c80e) (not in the current review) |
| WR-03 | warning | fixed | plan 50-19 (301ccf02); its tests are green in ci run 51636620020 (main, bf85c80e) (not in the current review) |
| WR-04 | warning | fixed | plan 50-19 (301ccf02); its tests are green in ci run 51636620020 (main, bf85c80e) (not in the current review) |
| WR-05 | warning | fixed | plan 50-19 (301ccf02); its tests are green in ci run 51636620020 (main, bf85c80e) (not in the current review) |
| IN-01 | info | fixed | plan 50-17 (2c015249, a53ce361); its tests are green in ci run 51636620020 (main, bf85c80e) (not in the current review) |
| IN-02 | info | open | - (not in the current review) |
| IN-05 | info | open | - (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
