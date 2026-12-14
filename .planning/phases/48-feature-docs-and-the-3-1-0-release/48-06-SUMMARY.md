---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 06
subsystem: release-docs
tags: [changelog, semver, keep-a-changelog, release-notes, vitest]

requires:
  - phase: 48-feature-docs-and-the-3-1-0-release
    provides: "docs/upstream-sources.md and docs/consultant.md (48-01, 48-02), the README upgrade line and the R-14 disclosure (48-03), the version-agreement rule (48-04, 48-05)"
provides:
  - "The whole 3.1.0 entry under CHANGELOG.md `## [Unreleased]`: opening, Added, Changed, Removed, Security"
  - "The `3.1.0` paragraph of the CHANGELOG versions note: a recorded SemVer exception naming both breaks and their fixes (D-09)"
  - "install/README.md's SemVer sentence naming 2.2.0 and 3.1.0 as recorded exceptions"
  - "The two flow-guidance-text cases that read 3.0.0's Fixed and Security text now slice from `## [3.0.0]`"
affects: [48-07, 48-10, 48-12]

actuals:
  tokens: 5200
  tasks: 3
  commits: 3
plan_head_before: e7d9b66dcbcd5a8454b24877d375d0c01add175c
plan_head_after: a47c514b0e15a889dacf5cf4b4a2434096b5037b

tech-stack:
  added: []
  patterns:
    - "A CHANGELOG test that reads a released entry slices from that entry's own heading, never from `[Unreleased]`"
    - "Count-sensitive test files run in a detached worktree at HEAD with the edits copied in; count gates run on a clean export"

key-files:
  created: []
  modified:
    - CHANGELOG.md
    - install/README.md
    - scripts/flow-guidance-text.test.ts

key-decisions:
  - "The 3.1.0 entry stays under `## [Unreleased]` for rc.3; plan 48-10 cuts `## [3.1.0] - <date>` and dates the versions-note paragraph"
  - "Release-workflow staging is stated in present tense with `3.1.0-rc.1` as the first staged version, since the `npm-release` environment requirement came only before rc.2"
  - "The UP-05 live injection round (44-UAT test 1) is not claimed in the entry; 44-VERIFICATION.md leaves it behavior-unverified, so the entry states instruction-following as a role rule only"
  - "The non-Claude sub-agent paths point to docs/usage.md for live status; the entry types no `verified live` phrase and no date"

patterns-established:
  - "Release notes trace each line to a ROADMAP success criterion, a VERIFICATION truth or a SECURITY row; anything those leave open stays `UNKNOWN - verify`"

requirements-completed: [DOC-03]

coverage:
  - id: D1
    description: "The 3.0.0 Fixed and Security cases in scripts/flow-guidance-text.test.ts slice from `## [3.0.0]` and still pass with `[Unreleased]` holding the 3.1.0 entry"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "npx vitest run --maxWorkers=1 scripts/flow-guidance-text.test.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "The CHANGELOG versions note records 3.1.0 as a MINOR release with two breaks, the fix for each, the reason, and that SemVer applies again from the release after it; install/README.md names 2.2.0 and 3.1.0 as recorded exceptions"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "grep -n '^> `3.1.0` (tag `v3.1.0`)' CHANGELOG.md; grep -n 'a breaking change bumps MAJOR' install/README.md (none)"
        status: pass
      - kind: unit
        ref: "npx vitest run --maxWorkers=1 scripts/install-docs.test.ts scripts/version-agreement.test.ts; node scripts/version-agreement.js v3.1.0-rc.2"
        status: pass
    human_judgment: false
  - id: D3
    description: "The 3.1.0 entry under [Unreleased] holds Added, Changed, Removed and Security in order, names both breaks and fixes, R-19, R-14, provenance UNKNOWN - verify and rc.0 to rc.3, and passes the docs gates"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "node -e order check from 48-06-PLAN Task 3 (sorted true, missing [])"
        status: pass
      - kind: unit
        ref: "scripts/check-banned-claims.test.ts and six other CHANGELOG-reading test files in a detached worktree at HEAD (814 cases)"
        status: pass
      - kind: other
        ref: "clean export: check-public-docs-vocabulary 47, check-banned-claims 306, check-state-paths; check-story-docs, check-claim-anchors, check-diff-disposition in the tree"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every line of the 3.1.0 entry claims no more than the phase VERIFICATION and SECURITY files show (prohibition DOC-03: no overstated host path, no provenance claim)"
    requirement: DOC-03
    verification: []
    human_judgment: true
    rationale: "Fidelity of prose to its sources is a reading judgment; no gate compares release notes with VERIFICATION truths"

duration: 7min
completed: 2026-12-14
status: complete
---

# Phase 48 Plan 06: The 3.1.0 CHANGELOG entry Summary

**CHANGELOG.md `[Unreleased]` now holds the whole 3.1.0 entry for Phases 44 to 47.1 (Added, Changed with both breaks and their fixes, Removed, Security with the R-14 residual and provenance as `UNKNOWN - verify`), the versions note records 3.1.0 as a MINOR release with two recorded breaks, and the two 3.0.0 test cases read their own entry.**

## Performance

- **Duration:** 7 min
- **Started:** 2026-12-14T20:01:55Z
- **Completed:** 2026-12-14T20:08:56Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- The versions note gains the D-09 paragraph: `3.1.0` is cut ahead of strict SemVer like 2.2.0, names the `checkpoints.open_pr` refusal (fix: delete the key, choose a `delivery` setting) and the git-repository refusal (fix: `git init`), gives the reason, and says SemVer applies again from the release after it.
- install/README.md no longer says every break bumps MAJOR; it names 2.2.0 and 3.1.0 as recorded exceptions and links the versions note.
- The 3.1.0 entry under `[Unreleased]`, written from the named sources only (see the table below).
- The two flow-guidance-text cases (WR-14/IN-09 Fixed, WR-15 Security) slice from `## [3.0.0]` (Pitfall 4).

## Feature bullets written and their sources

| Section | Bullet | Sources |
|---------|--------|---------|
| Opening | v3.1 milestone, two recorded breaks, rc.0 to rc.3 as pre-releases under `next`, rc.0 a name claim | 48-CONTEXT D-09, D-13; ROADMAP Phase 46 SC4; install/README.md version paragraph |
| Added | Upstream sources and the pin check | ROADMAP Phase 44 SC1-SC4; 44-VERIFICATION truths 1-4; docs/upstream-sources.md |
| Added | Upstream refs in the trace | ROADMAP Phase 44 SC5, Phase 45 SC1; 45 plan 45-08 line (`UNKNOWN - verify` never a pass or failure) |
| Added | Build requests | ROADMAP Phase 45 SC2-SC4 and Notes (statuses, `escalation_days` default 10, `BR-<n>.md` path); docs/upstream-sources.md |
| Added | Architecture as input | ROADMAP Phase 45 SC5 |
| Added | The one-command install | ROADMAP Phase 46 SC1-SC2, SC5; install/README.md host flags |
| Added | Staged releases from CI | ROADMAP Phase 46 SC3-SC4; 48-CONTEXT carried D-03 to D-05; CONTRIBUTING.md rc.1 record; 46-SECURITY residuals (environment `npm-release`) |
| Added | The consultant | ROADMAP Phase 47 SC1-SC5; docs/consultant.md; factory.config.md `consult` rows |
| Added | Native role sub-agents on the other hosts | ROADMAP Phase 47 SC6-SC9; CLAUDE.md (47 D-23 Codex tool limits); docs/usage.md for live status; docs/consultant.md (consult end to end `UNKNOWN - verify`) |
| Added | The `delivery` setting | REQUIREMENTS DLV-01, DLV-05, DLV-06, DLV-08, DLV-09; 47.1-CONTEXT D-10, D-11; 47.1-VERIFICATION and 47.1-UAT test 2 (merge queue and fork `UNKNOWN - verify`) |
| Added | The agent code review | DLV-04 |
| Added | User docs for these features | 48-01, 48-02, 48-03 SUMMARYs |
| Changed | Break: `checkpoints.open_pr` retired | 47.1-CONTEXT D-12, D-29; install/delivery.ts `DELIVERY_OPEN_PR_RETIRED`; install/install.ts retired-key report; contracts/upstream.md (validator not on hosts) |
| Changed | Break: install outside a git repository | install/install.ts D-14 refusal; 48-RESEARCH Pitfall 11 |
| Changed | Narrowed Safety rule | 47.1-CONTEXT D-15; DLV-03, DLV-10; 47.1-13-RED-TEAM R-19 |
| Changed | Agent code review in every gate; delivery notice once | 47.1-CONTEXT D-11; Workflow 17 step 6 |
| Changed | Ask rules follow `delivery` | 47.1-CONTEXT D-13; DLV-07 |
| Changed | Seeded build-request folder; session-start upstream checks; AGENTS.md third root | ROADMAP Phase 45 plan 45-05; Workflow 17 step 4; AGENTS.md |
| Changed | README upgrade line; R-14 disclosure | 48-03 SUMMARY |
| Removed | `checkpoints.open_pr` | DLV-02 |
| Security | Upstream reader fence and git hardening | 44-VERIFICATION CR-01/CR-02 re-runs; ROADMAP 44 plans 44-05, 44-12, 44-13 |
| Security | Untrusted text as evidence, a role rule | docs/upstream-sources.md and docs/consultant.md "What this does not do" |
| Security | Compliance, privacy, money to a named human | ROADMAP Phase 47 SC4; 47-SECURITY AR-47-05 |
| Security | CI releases, 2FA | 46-SECURITY T-46-18, T-46-39 |
| Security | Provenance `UNKNOWN - verify` | 48-CONTEXT carried D-06 |
| Security | Accepted residuals | 47.1-13-RED-TEAM R-01, R-05, R-09, R-14, S-01; 47.1-SECURITY AR-47.1-04, AR-47.1-09; 47-SECURITY AR-47-02, AR-47-06 |

## Task Commits

1. **Task 1: Slice the 3.0.0 cases from `## [3.0.0]`, write the D-09 versions note and the install guide's SemVer exception** - `e3da28fb` (docs)
2. **Task 2: `### Added` for Phases 44 to 47.1, grouped by feature** - `0461f561` (docs)
3. **Task 3: `### Changed`, `### Removed` and `### Security`, with both breaks and R-19** - `a47c514b` (docs)

## Files Created/Modified

- `CHANGELOG.md` - the 3.1.0 versions-note paragraph and the whole entry under `[Unreleased]`
- `install/README.md` - SemVer sentence names the recorded exceptions and links the versions note
- `scripts/flow-guidance-text.test.ts` - two cases slice from `## [3.0.0]`, local renamed `v300`, failure messages say `[3.0.0]`

## Decisions Made

- The entry stays under `[Unreleased]` for rc.3; the heading and dates are plan 48-10's.
- Release staging is described in present tense, with rc.1 named as the first staged version, because the `npm-release` environment requirement was added before rc.2.
- The UP-05 live injection run is not claimed; the entry calls instruction-following a role rule, as the docs pages do.
- No "verified live" wording or dates for hosts in the entry; it links docs/usage.md instead.

## Deviations from Plan

None - plan executed exactly as written. One wording adjustment inside the plan's scope: the plan's draft for the staged-release bullet said releases are staged "under a protected environment"; the entry names the environment `npm-release` and states rc.1 as the first staged version, to match CONTRIBUTING.md.

## Issues Encountered

- `scripts/check-banned-claims.test.ts` fails 11 count-sensitive cases in the main tree because of the untracked `grugops-roadmap-proposal.md` (known, same at pre-phase HEAD). The file was run in a detached worktree at HEAD with CHANGELOG.md copied in: 141/141 pass. Six other CHANGELOG-reading test files passed there too (673 cases). The worktree was removed afterwards.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 48-10 cuts `## [3.1.0] - <date>` from `[Unreleased]` and adds the date to the versions-note paragraph; if rc.3 fails and rc.4 ships, it changes "rc.3" in the opening sentence.
- Plan 48-12 records what the npmjs.com page shows about 3.1.0 provenance; the entry's `UNKNOWN - verify` sentence stays.

## Self-Check: PASSED

- FOUND: CHANGELOG.md, install/README.md, scripts/flow-guidance-text.test.ts
- FOUND commits: e3da28fb, 0461f561, a47c514b (ancestors of HEAD)
- Acceptance re-run: Task 1 greps (0 `[Unreleased]` slices, 2 `[3.0.0]` slices, no "a breaking change bumps MAJOR"); Task 3 order check `sorted true missing []`; version agreement PASS at 3.1.0-rc.2 in 12 places.

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-14*
