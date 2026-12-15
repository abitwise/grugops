---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 07
subsystem: release
tags: [semver, version-bump, release-candidate, npm-pack, vitest, claim-registry]

requires:
  - phase: 48-feature-docs-and-the-3-1-0-release
    provides: "the 3.1.0 CHANGELOG entry under [Unreleased] (48-06), the version-agreement rule (48-04, 48-05), the census read-axis fix (48-05), the feature docs (48-01 to 48-03)"
provides:
  - "Version 3.1.0-rc.3 in all 12 version places, committed as b83fccdf and on origin's main (pushed by the maintainer)"
  - "Registry rows C-28-004, C-28-005, C-28-006, C-28-091, C-28-092 quoting the rc.3 README text, and four dated RE-MEASURED lines at rc.3 (IN-41)"
  - "Recorded pre-tag evidence: clean-clone full suite 15893 tests 0 failed, clean-export gates, freshness, local packed-install check, contents check"
affects: [48-08, 48-09, 48-10, 48-12]

actuals:
  tokens: 7750
  tasks: 3
  commits: 1
plan_head_before: da557ece20e79396cb100e5286f3ab771df18b4b
plan_head_after: b83fccdf04c8592d631292717182333357684029

tech-stack:
  added: []
  patterns:
    - "Bump the version texts in the working tree, run every pre-tag check against it, and commit the bump only once all pass"
    - "The full suite runs in a clean clone (git clone --no-local) with the bump copied in, one vitest process, --maxWorkers=1"

key-files:
  created: []
  modified:
    - package.json
    - package-lock.json
    - agent-factory/VERSION
    - .claude-plugin/plugin.json
    - README.md
    - install/README.md
    - docs/audit/28-claim-registry.md

key-decisions:
  - "The RE-MEASURED line for each row stays on its single `- mechanism:` line, because the registry parser reads one mechanism line; C-28-005's existing 2026-11-29 line is kept and the rc.3 line is added beside it"
  - "C-28-091 says the v3.1.0-rc.3 tag is `UNKNOWN - verify` until plan 48-08 reads `git ls-remote origin refs/tags/v3.1.0-rc.3`; the rc.1 tag proof is kept"
  - "The time of the npm trusted-publisher replacement (WR-21) is not established: the maintainer pointed to npmjs.com but stated no time, the public registry data cannot tell old from new publisher, and `npm trust list` needs a login this machine lacks. The CONTRIBUTING.md `UNKNOWN - verify` sentence from plan 48-05 stays unchanged"
  - "docs/consultant.md Antigravity wording confirmed by the maintainer (\"wording ok\"); unchanged"

patterns-established:
  - "Pre-tag evidence is recorded command by command with its last output line and exit code, so a reviewer can re-run the same command"

requirements-completed: [DOC-03]

coverage:
  - id: D1
    description: "Every version text reads 3.1.0-rc.3 and agrees with the tag v3.1.0-rc.3 in 12 places"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "node scripts/version-agreement.js v3.1.0-rc.3 -> PASS version agreement: 3.1.0-rc.3 in 12 places"
        status: pass
      - kind: unit
        ref: "npx vitest run --maxWorkers=1 scripts/version-agreement.test.ts scripts/install-docs.test.ts scripts/check-claim-anchors.test.ts install/package-manifest.test.ts (+ audit-model tests): 5 files, 349 passed"
        status: pass
    human_judgment: false
  - id: D2
    description: "Registry rows quote the rc.3 README text byte for byte, and C-28-004, C-28-005, C-28-091, C-28-092 each carry one RE-MEASURED 2026-12-14 at 3.1.0-rc.3 line"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "node scripts/check-claim-anchors.js -> ALL CHECKS PASSED; git grep -c 'RE-MEASURED 2026-12-14 at 3.1.0-rc.3' docs/audit/28-claim-registry.md -> 4"
        status: pass
    human_judgment: false
  - id: D3
    description: "Everything checkable before the tag is green: clean-clone full suite, clean-export gates, freshness, typecheck, packed-install check, contents check"
    requirement: DOC-03
    verification:
      - kind: integration
        ref: "clean-clone timeout 2700 npx vitest run --maxWorkers=1 --exclude '**/scripts/e2e/**' --reporter=json: tests 15893, failed 0"
        status: pass
      - kind: integration
        ref: "node scripts/packed-install-check.js --tarball grugops-3.1.0-rc.3.tgz --checkout . -> == packed install check: PASS =="
        status: pass
      - kind: other
        ref: "contents check -> unexpected unpacked: 0"
        status: pass
    human_judgment: false
  - id: D4
    description: "origin's main holds the rc.3 bump commit, pushed by the maintainer (no agent push)"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "git fetch origin main && git merge-base --is-ancestor b83fccdf origin/main && echo on-main -> on-main (2026-12-14T21:02Z)"
        status: pass
    human_judgment: true
    rationale: "Who pushed is a fact only the maintainer can attest; the fetch check proves the commit is on origin, not who pushed it"

duration: 52min
completed: 2026-12-14
status: complete
---

# Phase 48 Plan 07: Version bump to 3.1.0-rc.3 and pre-tag verification Summary

**All 12 version places read `3.1.0-rc.3` (commit `b83fccdf`), the registry rows quote the rc.3 README text with dated RE-MEASURED lines, a clean-clone full suite ran 15893 tests with 0 failures, every gate and the local packed-install check passed, and the maintainer pushed `main` (fetch check prints `on-main`).**

## Performance

- **Duration:** 52 min wall clock, start to verification, including the checkpoint wait for the maintainer's push
- **Started:** 2026-12-14T20:10:51Z
- **Completed:** 2026-12-14T21:02:58Z (checkpoint answered and verified)
- **Tasks:** 3 (2 auto, 1 checkpoint:human-action, gate blocking-human)
- **Files modified:** 7

## Accomplishments

- Version texts bumped from `3.1.0-rc.2` to `3.1.0-rc.3` in the same places the rc.2 bump `8c222a02` changed: `package.json`, `package-lock.json` (lines 3 and 9, by hand), `agent-factory/VERSION`, `.claude-plugin/plugin.json`, README.md pins and `#v3.1.0-rc.3`, install/README.md, and the registry verbatims.
- Review IN-41: C-28-004, C-28-005, C-28-091 and C-28-092 each say what was re-measured at rc.3 (local packed-install check, clean-clone suite, version agreement) and what is carried forward (the registry copy and the five CI `packed-install` jobs last seen at rc.2; the rc.3 registry install is plan 48-09's).
- The baseline full-suite failure from 47.1 (census read axis) is gone; the suite is fully green on a clean clone.
- The maintainer pushed `main`; the rc.3 bump commit is on origin.

## Pre-tag evidence (Task 2, all exit 0)

| Check | Command | Result |
|-------|---------|--------|
| Version agreement | `node scripts/version-agreement.js v3.1.0-rc.3` | `PASS version agreement: 3.1.0-rc.3 in 12 places` |
| No rc.2 left | `git grep -n "3\.1\.0-rc\.2" -- package.json agent-factory/VERSION .claude-plugin/plugin.json README.md install/README.md` | prints nothing |
| Task 1 tests | `npx vitest run --maxWorkers=1` on version-agreement, install-docs, check-claim-anchors, package-manifest, audit-model tests | `Test Files 5 passed (5)`, `Tests 349 passed (349)` |
| Full suite, clean clone | `git clone -q --no-local .` with the bump files copied in; `timeout 2700 npx vitest run --maxWorkers=1 --exclude '**/scripts/e2e/**' --reporter=json` (20:11:32Z to 20:51:26Z) | tests 15893, failed 0 (passed 15891, pending 2, suites 1825, failed suites 0); no EDQUOT artifacts. Baseline 47.1: 15,880 tests, 1 failure (census read axis), now fixed |
| Clean-export: vocabulary | `CHECK_ROOT=<export> node scripts/check-public-docs-vocabulary.js` | `PASS AUDIT-02: 47 public document(s)...` |
| Clean-export: banned claims | `CHECK_ROOT=<export> node scripts/check-banned-claims.js` | `PASS banned claims: 0 findings over 306/306 elements` |
| Clean-export: state paths | `node scripts/check-state-paths.js` (in the export) | `PASS: 1654 file(s) scanned, zero sites and zero legacy paths outside the allow-list` |
| Freshness | `npm run freshness` | `All build outputs fresh: 107 committed .js file(s) match a rebuild of their sources.` |
| Freshness: guarantees | `npm run freshness:guarantees` | `Guarantees fresh: docs/GUARANTEES.md matches a fresh regeneration.` |
| Freshness: catalog | `npm run freshness:catalog` | `Reference fresh: compared 28 page(s), 0 difference(s)...` |
| Freshness: adapters | `npm run freshness:adapters` | `Adapters fresh: 27 adapter(s) compared in .claude/agents, 0 byte difference(s), directory listings set-equal.` |
| Claim anchors | `node scripts/check-claim-anchors.js` | `ALL CHECKS PASSED` |
| Audit register | `node scripts/check-audit-register.js` | `ALL CHECKS PASSED` |
| Story docs | `node scripts/check-story-docs.js` | `ALL CHECKS PASSED` |
| Diff disposition | `node scripts/check-diff-disposition.js` | `ALL CHECKS PASSED` |
| Typecheck | `npm run typecheck` | no output, exit 0 |
| Pack | `npm pack` | `grugops-3.1.0-rc.3.tgz`, 429 files, sha256 `b620100d2e9198a776720cbaa105bc893a57e34d1352be187db4a6803ee6d27d` |
| Packed install | `node scripts/packed-install-check.js --tarball <tgz> --checkout .` (Node v26.14.0) | PASS tarball, dry-run, install, reinstall (repository 281 entries and kit home 176 entries byte-identical), check, update, migrate, twin, uninstall-dry-run, uninstall; `== packed install check: PASS ==` |
| Contents | third verify command of Task 2 | added 604, packed 429, unpacked 446; `unexpected unpacked: 0` |

Scratch evidence (not committed): `/tmp/claude-1000/s/555055097482/scratchpad/rc3-full.json`, `rc3-full.log`, `rc3-gates.log`, `rc3-packed.log` in the same directory.

## Task 3: the maintainer's push and answers

**Bump SHA:** `b83fccdf04c8592d631292717182333357684029`

**Verification, run by the executor on 2026-12-14T21:02Z:**

```
$ git fetch origin main && git merge-base --is-ancestor b83fccdf origin/main && echo on-main
From github.com:abitwise/grugops
 * branch              main       -> FETCH_HEAD
on-main
```

`git rev-parse origin/main` prints `b83fccdf04c8592d631292717182333357684029`. The orchestrator reports 27 commits were pushed (dd8c7df7 to b83fccdf). No agent pushed.

**The maintainer's reply, verbatim (2026-12-14):**

> 1. pushed ; 2. you can check time from npmjs.com ; 3. wording ok

**Answer 2 (WR-21, trusted-publisher replacement time): what was checked, by the orchestrator, on 2026-12-14**

- Public registry data (`npm view grugops` and the rc.2 attestation bundle): `3.1.0-rc.2` published 2026-12-02T11:50:52.541Z; `_npmUser` "GitHub Actions" with `trustedPublisher.id: github` and `oidcConfigId` redacted (`***`) for both rc.1 and rc.2; approver `oeselgtech`. The SLSA provenance names workflow `.github/workflows/release.yml` at `refs/tags/v3.1.0-rc.2`, commit `d503842af98825f5cba6a4a4085f35b95fa439e0`, run https://github.com/abitwise/grugops/actions/runs/46839014514/attempts/1.
- The provenance does not carry the deployment environment, and the redacted config id cannot tell the old publisher from the new one.
- `npm trust list grugops` needs an npm login; this machine is not logged in (E401). The trusted-publisher settings page on npmjs.com needs the maintainer's login.
- Result: the time of the replacement is not established by public data, and the reply states no time. Per the plan, the `UNKNOWN - verify` sentence from plan 48-05 in CONTRIBUTING.md (lines 287 to 292, "Whether it was in place before the tag push at 2026-12-02T08:11:19Z, and so for the stage at 08:45Z, is `UNKNOWN - verify`.") stays unchanged.
- Note for plan 48-09: the maintainer named npmjs.com as the source. If he reads the time there and states it, 48-09 may write his words and the date of his reply into the rc.2 record.

**Answer 3:** "wording ok". docs/consultant.md is unchanged.

## Task Commits

1. **Task 1: Bump every version text to 3.1.0-rc.3, with the registry verbatims and the IN-41 re-measured lines** - `b83fccdf` (chore)
2. **Task 2: Pre-tag verification** - no commit of its own; the bump was committed in `b83fccdf` only after every check passed
3. **Task 3: The maintainer pushes main** - no commit (human action; verified by the fetch check)

**Plan metadata:** the docs commit that adds this SUMMARY, STATE.md and ROADMAP.md

## Files Created/Modified

- `package.json` - `version` 3.1.0-rc.3
- `package-lock.json` - lines 3 and 9 only
- `agent-factory/VERSION` - 3.1.0-rc.3, one trailing LF
- `.claude-plugin/plugin.json` - `version` 3.1.0-rc.3
- `README.md` - `grugops version` line, `npx grugops@` and `npx.cmd grugops@` pins, `#v3.1.0-rc.3`
- `install/README.md` - `**Version:` line and the `v3.1.0-rc.3` tag mention
- `docs/audit/28-claim-registry.md` - verbatims of C-28-004, C-28-006, C-28-091, C-28-092 (and C-28-005), four RE-MEASURED lines, C-28-091 caveat pin and tag `UNKNOWN - verify`

## Decisions Made

- RE-MEASURED lines stay on each row's single `- mechanism:` line (the registry parser reads one mechanism line).
- C-28-091's rc.3 tag existence is `UNKNOWN - verify` until plan 48-08 reads the remote tag; the rc.1 tag proof stays.
- `claude plugin validate .` was not re-run at rc.3; C-28-091 already says so, and that is carried forward.
- WR-21 stays `UNKNOWN - verify` (see Task 3 above).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - plan criterion defect] RE-MEASURED line count**
- **Found during:** Task 1
- **Issue:** The acceptance criterion expected `grep -c "RE-MEASURED"` to rise by at least 3, on the premise that C-28-005 had no RE-MEASURED line. It already had "RE-MEASURED 2026-11-29" on its single mechanism line, and `grep -c` counts lines, not occurrences, so adding a second dated text to that same line does not raise the line count. Lines went 20 to 22; occurrences 44 to 48.
- **Fix:** None to the content. The intent is met: each of C-28-004, C-28-005, C-28-091 and C-28-092 carries exactly one "RE-MEASURED 2026-12-14 at 3.1.0-rc.3 (plan 48-07)". The mechanism was not split onto two lines, because the parser reads one `- mechanism:` line.
- **Files modified:** docs/audit/28-claim-registry.md
- **Verification:** `git grep -c "RE-MEASURED 2026-12-14 at 3.1.0-rc.3" docs/audit/28-claim-registry.md` prints 4; check-claim-anchors and check-audit-register pass.
- **Committed in:** b83fccdf

---

**Total deviations:** 1 (plan criterion defect; no change of scope)
**Impact on plan:** None on the release. The criterion's wording was wrong about the starting state; the four rows say what the plan asked.

## Issues Encountered

None. The full suite had no EDQUOT artifacts and no failures.

## Authentication Gates

- `npm trust list grugops` returned E401 (this machine has no npm login). It was a read-only check for answer 2, not a task step; no login was requested, and the result is recorded as `UNKNOWN - verify` above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 48-08: tag `v3.1.0-rc.3` (a human pushes it) after re-reading release.yml lines 88-89, 220, 257, 269; then read `git ls-remote origin refs/tags/v3.1.0-rc.3` and update C-28-091's `UNKNOWN - verify`.
- Plan 48-09: the rc.3 registry install and the rc.2 record; WR-21 may be filled from the maintainer's own words if he reads the time on npmjs.com and states it.

## Self-Check: PASSED

- FOUND: package.json, package-lock.json, agent-factory/VERSION, .claude-plugin/plugin.json, README.md, install/README.md, docs/audit/28-claim-registry.md
- FOUND commit: b83fccdf (ancestor of HEAD and of origin/main)
- Commit count measured from the ledger: `git rev-list --count da557ece..HEAD` = 1
- Task 3 verification: `on-main`

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-14*
