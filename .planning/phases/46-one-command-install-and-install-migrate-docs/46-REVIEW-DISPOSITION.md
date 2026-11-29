---
phase: 46
review: 46-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "A stray `TARGET` environment variable redirects the install, and a nonexistent target inside a repository passes the not-a-repository refusal"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "The new top-level default hides an install that an earlier version wrote into a subfolder; uninstall reports \"complete\" after removing nothing"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "The release gates do not require CI to have passed on the tagged commit"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "The OIDC publish job is not bound to a protected environment, so the gates can be bypassed by an edited `release.yml`"
  - id: IN-01
    severity: info
    disposition: open
    title: "The `latest` dist-tag points at a version that does not install"
  - id: IN-02
    severity: info
    disposition: open
    title: "A plain `vX.Y.Z` tag always stages under `latest`, even for an older release line"
  - id: IN-03
    severity: info
    disposition: open
    title: "`concurrency: group: release` cancels a pending release when a third tag is pushed"
  - id: IN-04
    severity: info
    disposition: open
    title: "The publish job checks out the repository for no reason, and checkouts keep credentials"
  - id: IN-05
    severity: info
    disposition: open
    title: "Actions are pinned by major tag in the job that holds `id-token: write`"
  - id: IN-06
    severity: info
    disposition: open
    title: "`ci.yml` declares no `permissions:`"
  - id: IN-07
    severity: info
    disposition: open
    title: "The version and docs guards miss some pinned or tag forms"
  - id: IN-08
    severity: info
    disposition: open
    title: "Some failure messages under npx still print the npm cache path"
  - id: IN-09
    severity: info
    disposition: open
    title: "Uninstall names the npx source as a pseudo-path"
  - id: IN-10
    severity: info
    disposition: open
    title: "Uninstall's home refusal does not say when the walk-up found the home directory"
  - id: IN-11
    severity: info
    disposition: open
    title: "The same SemVer shape is written three times, and install/README.md names a different canonical source from the version check"
  - id: IN-12
    severity: info
    disposition: open
    title: "`packed-install.test.ts` gives ten sequential npx steps a 170-second test timeout"
open: 12
total: 16
recorded: 2026-11-29T16:08:14.596Z
---

# Phase 46: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | plan 46-11 (f9b914fe, e86ec035, 92a2b61e, 7a2b5202, bd20c196, 4faf6602) |
| WR-02 | warning | fixed | plan 46-12 (684d85e1, de5ee851, 53c9d296, 802c1bf2, 14eff3fd, dec49951) |
| WR-03 | warning | fixed | plan 46-13 (54cea3ee, 0d7309b8) |
| WR-04 | warning | fixed | plan 46-13 (1713c255, ad5fe7a7, bd63cd8d); the environment and trusted-publisher steps are human steps in CONTRIBUTING.md, their state is in the release record |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |
| IN-07 | info | open | - |
| IN-08 | info | open | - |
| IN-09 | info | open | - |
| IN-10 | info | open | - |
| IN-11 | info | open | - |
| IN-12 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
