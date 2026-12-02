---
phase: quick-261202-hv5
plan: 01
subsystem: release-gates-and-records
tags: [WR-17, WR-18, WR-19, version-agreement, install-docs, release-record, claim-registry]
status: complete
requires: [phase-46 review 46-REVIEW.md 2026-12-02]
provides:
  - "exported npxPinOf and npxPinsIn in scripts/version-agreement.ts, the one definition of where an npx pin ends"
  - "inexactPinFindings built from npxPinsIn plus NPX_VERSION_SHAPE"
  - "C-28-004 with the dated rc.2 registry reading"
  - "completed 3.1.0-rc.2 release record (approver, environment, steps 1 to 4)"
affects: [scripts/install-docs.test.ts, scripts/version-agreement.ts, CONTRIBUTING.md, docs/audit/28-claim-registry.md]
tech-stack:
  added: []
  patterns: ["one exported pin-ending function shared by the docs guard and the release gate"]
key-files:
  created: []
  modified:
    - scripts/version-agreement.ts
    - scripts/version-agreement.js
    - scripts/version-agreement.test.ts
    - scripts/install-docs.test.ts
    - docs/audit/28-claim-registry.md
    - CONTRIBUTING.md
decisions:
  - "WR-17: the docs inexact-pin rule reads pins through npxPinsIn and judges them with NPX_VERSION_SHAPE; it keeps no version regex of its own"
  - "The two-dot pre-release pin 3.1.0-rc.1. stays quiet in the docs rule because NPX_VERSION_SHAPE admits it; that is review IN-43, left open"
metrics:
  duration: "~5 min"
  completed: 2026-12-02
estimate:
  tokens: 45000
  tasks: 3
actuals:
  tokens: 5900
  tasks: 3
  commits: 4
plan_head_before: d7c492cdcd08322eb9c75da799e26df1d3e997f7
plan_head_after: 5707bf83d7371a6fa6e0293b5187e5450d16a4db
---

# Quick 261202-hv5: Fix Phase 46 review findings WR-17, WR-18, WR-19 Summary

The docs pin rule and the version check now end an npx pin through one exported function (`npxPinsIn`), so release-version pins such as `npx grugops@3.1.0.)` agree in both. Claim row C-28-004 carries the dated rc.2 dist-tags reading. The 3.1.0-rc.2 release record names the approver, records the `npm-release` environment with its deployment, and dates steps 1 to 4.

## Commits

| Task | Commit | Message |
|------|--------|---------|
| 1 (RED) | 5e26db54 | test(quick-261202-hv5): add failing WR-17 cases for one shared npx pin ending |
| 1 (GREEN) | d70861c9 | fix(quick-261202-hv5): WR-17 one definition of where an npx pin ends |
| 2 | 85adba46 | fix(quick-261202-hv5): WR-18 claim row C-28-004 states the rc.2 registry reading |
| 3 | 5707bf83 | docs(quick-261202-hv5): WR-19 complete the 3.1.0-rc.2 release record |

## Task 1: WR-17

**RED** (`npx vitest run scripts/install-docs.test.ts scripts/version-agreement.test.ts`, at 5e26db54 before the fix): 2 files failed, 14 tests failed, 93 passed. The failures were:
- all 8 rows of the new WR-17 table (`npxPinsIn is not a function`);
- the 4 release-tail quiet cases `(run npx grugops@3.1.0.)`, `run npx grugops@3.1.0.**`, `run npx grugops@3.1.0.,` and `<code>npx grugops@3.1.0.</code>` (the HEAD rule fired);
- the new fires case `npx grugops@3.1.0-. --claude` (quiet at HEAD);
- the export case in version-agreement.test.ts (`npxPinOf is not a function`).

The release-tail and two-dot cases in version-agreement.test.ts passed at HEAD, as expected: the version check already ended those pins correctly. Only the docs rule disagreed.

**GREEN** (after the fix and `npm run build`): `npx vitest run scripts/install-docs.test.ts scripts/version-agreement.test.ts install/npx-mode.test.ts` passed 3 files, 125 tests. typecheck exited 0. freshness printed "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources." Grep gates: `export function npxPinOf` in the .ts = 1, `export function npxPinsIn` in the .js = 1, version-shape literal in non-comment lines of install-docs.test.ts = 0 (baseline 1), `from "./version-agreement.js"` = 1, and `npxPinsIn(src.readme)` is present.

**Remaining verdict difference:** `run npx grugops@3.1.0-rc.1..` is read as the pin `3.1.0-rc.1.` by both guards. The version check reports `found "3.1.0-rc.1."`. The docs rule stays quiet because NPX_VERSION_SHAPE admits a trailing `.` in a pre-release. That shape question is review IN-43 and is left for the maintainer. The test row carries a comment saying so.

## Task 2: WR-18

Only the mechanism line of C-28-004 changed. The refuted clause (`latest` still points at `3.1.0-rc.0`) was replaced with the 2026-12-02 reading from the CONTRIBUTING.md rc.2 record, `{"latest": "3.1.0-rc.1", "next": "3.1.0-rc.2"}`, plus the not-claimed clause about the README's version `3.1.0-rc.2`. Counts in the section: stale clause 0, rc.2 JSON 1, README-version clause 1. claim-anchors, banned-claims and residual-citations each printed ALL CHECKS PASSED. The commit changed one line in one file.

## Task 3: WR-19, commands run and values read

All calls were read-only GET or local git. No npm command was run.

| Command | Values printed |
|---------|----------------|
| `gh api 'repos/abitwise/grugops/deployments?environment=npm-release'` | one deployment: id 8220938673, ref `v3.1.0-rc.2`, sha d503842af98825f5cba6a4a4085f35b95fa439e0, created 2026-12-02T08:45:02Z, creator `abitwise`, environment `npm-release` |
| `gh api repos/abitwise/grugops/actions/runs/46318231622` | name `ci`, event `push`, head_branch `main`, created 2026-11-29T22:31:15Z, actor `abitwise`, head_sha 5d1cb5363f8cff4ed2c2f23549b63627c0e1332e |
| `gh api repos/abitwise/grugops/actions/runs/46839014507` | `ci`, push, branch `v3.1.0-rc.2`, created 2026-12-02T08:11:19Z, actor `abitwise` |
| `gh api repos/abitwise/grugops/actions/runs/46839014514` | `release`, push, branch `v3.1.0-rc.2`, created 2026-12-02T08:11:19Z, actor `abitwise`, conclusion `success` |
| `gh api 'repos/abitwise/grugops/actions/runs?branch=main&event=push&created=2026-11-29T20:00:00Z..2026-11-29T22:31:15Z&per_page=100'` | one run in the window, 46318231622, which contains ad5fe7a7. This confirms it is the earliest `main` push run after the commit date |
| `git show v3.1.0-rc.2:.github/workflows/release.yml` | `environment: npm-release` at line 220 |
| `git merge-base --is-ancestor ad5fe7a7 5d1cb5363f8c` | ancestor (yes); ad5fe7a7 is in v3.1.0-rc.2 and not in v3.1.0-rc.1; dated 2026-11-29T20:15:19Z |

Every value matched the planner's measurements. No discrepancy was found.

Changes in CONTRIBUTING.md:
- **Step-4 bullet:** says the maintainer replaced the trusted publisher before the tag (UAT test 2) and that the tag-push runs were created at 2026-12-02T08:11:19Z. The exact time of the change is marked `UNKNOWN - verify`.
- **New steps 1 to 3 bullet:** says plainly that an agent did step 1's tag rule and step 2 at the maintainer's instruction "1: apply it".
- **New environment (step 5) bullet:** gives deployment 8220938673 and the release run link.
- **Approval bullet:** says "Olger ran `npm stage approve` for stage id `c91857e5-...`" and that he stated it on 2026-12-02. It makes no two-factor claim.
- **Provenance bullet:** now says Olger saw "Built and signed on GitHub Actions" on 2026-12-02. It makes no claim that the page links to a run.
- **The two older settings records:** both now point to the rc.2 record for step 4.

Gates: the install-docs, release-workflow and public-docs-vocabulary tests passed (3 files, 218 tests). check:public-docs and check:banned-claims printed ALL CHECKS PASSED. CHANGELOG.md and the phase 46 files are unchanged.

## Overall verification

- The five test files passed (270 tests).
- typecheck, freshness, claim-anchors, banned-claims, residual-citations and public-docs all exited 0.
- `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` printed ALL CHECKS PASSED.
- `node scripts/version-agreement.js` printed `PASS version agreement: 3.1.0-rc.2 in 11 places`.
- `git diff --name-only d7c492cd..HEAD -- . ':!.planning'` lists exactly the six files in files_modified.

## UNKNOWN - verify

- The exact time the trusted publisher was replaced for 3.1.0-rc.2 (step 4).
- Which account created the environment `npm-release` on 2026-11-29. The record gives only its creation time and points to the 2026-11-29 settings record.
- Whether the rc.2 approval used two-factor authentication. This was not stated, so it is not claimed.

## Deviations from Plan

None. The plan was executed as written. The one addition was an extra read-only `gh api` runs-list call, which confirmed that run 46318231622 is the earliest `main` push run containing ad5fe7a7.

## Left for the maintainer

- Review findings IN-40 to IN-44, including IN-43 (whether NPX_VERSION_SHAPE should refuse a trailing `.` in a pre-release).
- The triage of UAT test 24.

## Self-Check: PASSED

- All six modified files exist.
- Commits 5e26db54, d70861c9, 85adba46 and 5707bf83 are ancestors of HEAD.
