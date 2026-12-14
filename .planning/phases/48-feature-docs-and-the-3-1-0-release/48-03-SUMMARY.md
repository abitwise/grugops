---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 03
subsystem: docs
tags: [docs, upstream-sources, consultant, delivery, claim-registry, style-dispositions, docs-gates]

requires:
  - phase: 48-01
    provides: docs/upstream-sources.md, the page the link lines point to
  - phase: 48-02
    provides: docs/consultant.md, the page the link lines point to; next free id C-28-112, architecture cardinality 89
  - phase: 47.1-configurable-fast-flow-to-local-main
    provides: red-team R-14 and R-16 and accepted risk AR-47.1-04, transferred to the Phase 48 delivery docs
provides:
  - link lines to both feature pages on README.md, docs/README.md, docs/usage.md, docs/how-it-works.md, docs/concepts.md and agent-factory/README.md (D-01, D-02, D-03)
  - the anchored README "Upgrading from 3.0.x" line (D-11), registry row C-28-112 (kind install)
  - the anchored R-14 disclosure in docs/how-it-works.md, registry row C-28-113 (kind architecture)
  - the R-16 heading and example title, and the install/README.md part of WR-09
  - CLAIM_KIND_CARDINALITY install 17 and architecture 90, with their mirrors; registry annotation at 113 rows
  - docs/audit/29-style-dispositions/48-03.md
affects: [48-07, 48-10, 48-13, docs-gates, claim-registry]

plan_head_before: 0b5e4893fb5506b049582f7a3c7c0dd74bd74667
plan_head_after: 0a52932a07d168d06b2af50710d481b6efc87318

actuals:
  tokens: 7300
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Adding a section to a watched file can make the diff against the disposition base pair an unchanged heading with a different base line; record that pair as two 'kept word for word' rows"

key-files:
  created:
    - docs/audit/29-style-dispositions/48-03.md
  modified:
    - README.md
    - docs/README.md
    - docs/usage.md
    - docs/how-it-works.md
    - docs/concepts.md
    - examples/03-ticket-to-pr.md
    - agent-factory/README.md
    - install/README.md
    - docs/audit/28-claim-registry.md
    - scripts/check-audit-register.ts
    - scripts/check-audit-register.js
    - scripts/check-audit-register.test.ts

key-decisions:
  - "The README 3.0.x line says the structure validator refuses checkpoints.open_pr and the installer reports it, leaves the file untouched and goes on; it names no version, so it does not move with the version bumps"
  - "The R-14 paragraph sits after C-28-054 as its own anchored region (C-28-113, kind architecture), so the safety row C-28-054 stays byte-unchanged"
  - "The link lines on usage, how-it-works, concepts, docs/README and the kit README carry no absolute, so they need no registry row"
  - "The CLAUDE.md part of WR-09 is not touched here; it waits for plan 48-13's decision checkpoint"

patterns-established:
  - "Run check-diff-disposition after each task, and expect diff-alignment rows when a section is inserted before an existing heading of a watched file"

requirements-completed: [DOC-02, DOC-03]

coverage:
  - id: D1
    description: "README.md Where to go next and docs/README.md list both feature pages; docs/usage.md, docs/how-it-works.md and docs/concepts.md each have a short linking section; agent-factory/README.md links both pages by full blob/main URL"
    requirement: DOC-02
    verification:
      - kind: other
        ref: "grep acceptance checks of Tasks 1 to 3; node scripts/check-story-docs.js (ALL CHECKS PASSED)"
        status: pass
      - kind: unit
        ref: "scripts/check-story-docs.test.ts, scripts/install-docs.test.ts (detached worktree)"
        status: pass
    human_judgment: true
    rationale: "Whether the link wording reads well on each page needs a human reader"
  - id: D2
    description: "README.md Quickstart carries the anchored Upgrading from 3.0.x line naming both breaks and their fixes; registry row C-28-112 (kind install) cites the refusal texts and the tests that hold them; install cardinality 16 -> 17"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "node scripts/check-claim-anchors.js, check-audit-register.js (ALL CHECKS PASSED); refusal text 'install declares 16 but the registry carries 17'"
        status: pass
      - kind: unit
        ref: "scripts/check-audit-register.test.ts, scripts/check-claim-anchors.test.ts"
        status: pass
    human_judgment: true
    rationale: "Whether a 3.0.x user can act on the line without reading further is a reader judgment"
  - id: D3
    description: "R-16: usage.md heading 'Take a ticket from a branch to its landing', example title 'Ticket to PR (default delivery)'; R-14: anchored paragraph C-28-113 in docs/how-it-works.md 'Who merges, and who deploys', architecture cardinality 89 -> 90"
    requirement: DOC-02
    verification:
      - kind: other
        ref: "grep acceptance checks of Task 2; check-claim-anchors (C-28-054 verbatim unchanged)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts, install/host-entry-docs.test.ts, scripts/check-audit-register.test.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "install/README.md Degraded tier states the Antigravity CLI failures and the 2026-12-07 pass with the registry note; docs/concepts.md and agent-factory/README.md edits dispositioned in 48-03.md; per-page unanchored-absolute counts equal the HEAD baselines"
    requirement: DOC-02
    verification:
      - kind: other
        ref: "node scripts/check-diff-disposition.js (ALL CHECKS PASSED); the plan's per-page absolute check (all six pages equal); grep 'the Antigravity CLI run failed' install/README.md prints nothing"
        status: pass
      - kind: unit
        ref: "install/host-entry-docs.test.ts, install/host-tools-prose.test.ts, scripts/check-diff-disposition.test.ts"
        status: pass
    human_judgment: false

duration: 8min
completed: 2026-12-14
status: complete
---

# Phase 48 Plan 03: Link lines, the 3.0.x upgrade line and the transferred delivery items Summary

**Every existing page D-01 to D-03 names now links docs/upstream-sources.md and docs/consultant.md. README.md warns 3.0.x users in one anchored line (C-28-112): delete `checkpoints.open_pr` and choose a `delivery` setting, and run `git init` first. docs/how-it-works.md discloses residual R-14 in an anchored paragraph (C-28-113), and the install guide's Degraded tier now matches the registry on Antigravity CLI.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-12-14T19:37:57Z
- **Completed:** 2026-12-14T19:45:42Z
- **Tasks:** 3
- **Files modified:** 13 (1 created)

## Accomplishments

- README.md `## Where to go next`: one line each for `[Upstream sources](docs/upstream-sources.md)` and `[The consultant](docs/consultant.md)`, after the Usage line. No new section (D-02).
- README.md Quickstart step 1: `**Upgrading from 3.0.x:**` sits between the C-28-092 and C-28-091 paragraphs. It names both breaks with their fixes and names no version (D-11).
- docs/README.md lists both pages. The example link now reads `Ticket to PR (default delivery)`.
- docs/usage.md: the heading reads `### Take a ticket from a branch to its landing` (R-16), and a new `## Upstream sources and the consultant` section sits before `## Copy-paste Orchestrator prompts`.
- examples/03-ticket-to-pr.md line 1: `# Example: Ticket to PR (default delivery)` (R-16).
- docs/how-it-works.md: new `## Upstream sources and second opinions` before `## Upgrading a repository installed before 3.0`. In `## Who merges, and who deploys`, the anchored R-14 paragraph sits after C-28-054, which is byte-unchanged. It says that a host with only a scripted install has no gate stamp (R-41-10), so an agent merge lands on the agent's own gate report (R-14). Under `flow: pr` with `merger: agent` it points to the git host's required status checks, and it says a `local-main` merge is local with no host check before it.
- docs/concepts.md and agent-factory/README.md: an `## Upstream sources and the consultant` section in each. The kit README uses full `https://github.com/abitwise/grugops/blob/main/docs/...` URLs (D-03).
- install/README.md `### Degraded — no sub-agent spawn tool`: the Antigravity CLI path failed its runs on 2026-12-03 and 2026-12-06 (GAP-47-16-AG) and passed a third run. The paragraph quotes the registry note "verified live on 2026-12-07 on Antigravity CLI 1.5.25" (WR-09, install/README part).

## Registry ids added, plans 48-01 to 48-03 (DOC-02 ordering edge)

The ids rise in the order the pages were written, and within each page in page order. No id repeats, and none is skipped.

| Plan | Ids | Page |
|------|-----|------|
| 48-01 | C-28-093 .. C-28-100 | docs/upstream-sources.md |
| 48-02 | C-28-101 .. C-28-111 | docs/consultant.md |
| 48-03 | C-28-112 | README.md, the Upgrading from 3.0.x line (`kind: install`) |
| 48-03 | C-28-113 | docs/how-it-works.md, the R-14 paragraph (`kind: architecture`) |

The plan 48-03 annotation records **113 rows**, from `readRegistry().claims.length`. None of the rows is `kind: safety`, so docs/GUARANTEES.md is unchanged (`npm run freshness:guarantees` passes).

Cardinalities, from each gate refusal's own text:
- `install declares 16 but the registry carries 17`: `install` 16 -> 17, and `MIRROR_INSTALL_CLAIMS` with it (Task 1).
- `architecture declares 89 but the registry carries 90`: `architecture` 89 -> 90, and `MIRROR_ARCHITECTURE_CLAIMS` with it (Task 2).

## Disposition rows (docs/audit/29-style-dispositions/48-03.md)

The base commit is `e8d7802`, read from 00-base.md and not moved. Seven rows, one per clause the gate printed:

| file | line | clause | disposition |
|------|------|--------|-------------|
| agent-factory/README.md | 80 | `upstream sources and consultant` (after) | added |
| agent-factory/README.md | 82 | `see upstream sources and consultant in grugops docs` (after) | added |
| agent-factory/README.md | 84 | `copy paste orchestrator prompts` (after) | kept word for word (diff alignment) |
| agent-factory/README.md | 110 | `copy paste orchestrator prompts` (before) | kept word for word (diff alignment) |
| docs/concepts.md | 45 | `upstream sources and consultant` (after) | added |
| docs/concepts.md | 47 | `repository can declare upstream design source ... informs decision` (after) | added |
| docs/concepts.md | 47 | `see upstream sources and consultant` (after) | added |

## Per-page unanchored-absolute counts

All six equal their HEAD baselines: README.md 4, docs/usage.md 7, docs/how-it-works.md 1, docs/concepts.md 0, docs/README.md 2, agent-factory/README.md 0.

## WR-09, CLAUDE.md part

This plan does not touch CLAUDE.md. `git diff --quiet 0b5e4893 HEAD -- CLAUDE.md` exits 0. Its Antigravity lines and version note wait for plan 48-13's decision checkpoint.

## Task Commits

1. **Task 1: README and docs/README link lines, the anchored 3.0.x line, C-28-112, install 17** - `94ba4d0d` (docs)
2. **Task 2: usage and how-it-works link sections, R-16 titles, R-14 paragraph C-28-113, architecture 90** - `b588dcf7` (docs)
3. **Task 3: concepts and kit README sections, dispositions, the install/README Degraded sentence, the annotation** - `0a52932a` (docs)

## Files Created/Modified

- `README.md`: two Where-to-go-next lines and the anchored Upgrading from 3.0.x line
- `docs/README.md`: two page lines, and the example link text qualified
- `docs/usage.md`: the R-16 heading and the linking section
- `docs/how-it-works.md`: the linking section and the anchored R-14 paragraph
- `docs/concepts.md`, `agent-factory/README.md`: the linking sections
- `examples/03-ticket-to-pr.md`: the qualified title
- `install/README.md`: the Degraded tier's Antigravity CLI sentence
- `docs/audit/28-claim-registry.md`: rows C-28-112 and C-28-113, and the plan 48-03 annotation
- `docs/audit/29-style-dispositions/48-03.md`: the disposition rows
- `scripts/check-audit-register.ts` / `.js` / `.test.ts`: the cardinalities and mirrors, with dated comments

## Decisions Made

- The 3.0.x line uses only the refusal facts: the structure validator refuses the key, and the installer reports it, leaves the file untouched and goes on (its exit code is not changed). The row's WHAT THIS ROW STILL DOES NOT CLAIM says the validator does not run on a host.
- The R-14 paragraph is a separate anchored region after C-28-054, not an edit of it, so the safety row stays byte-identical.
- The R-14 row's mechanism cites WF05 step 5 (the host paragraph, residual R-41-10) and step 8 (residual R-14), with the flow-guidance-text cases that hold their text, and says the act is prose tier. Its WHAT THIS ROW STILL DOES NOT CLAIM says grugops does not check, read or configure the host's required status checks.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Two diff-alignment rows for an unchanged heading**
- **Found during:** Task 3 (`node scripts/check-diff-disposition.js`)
- **Issue:** The new section on agent-factory/README.md sits before `## Copy-paste Orchestrator prompts`. The diff against base `e8d7802` then pairs that heading with a different base line, so the gate printed it as one added clause (line 84) and one removed clause (line 110), though its text is unchanged.
- **Fix:** Two rows with disposition **kept word for word.**, and a paragraph in 48-03.md that explains the alignment. The plan expected only `added` rows.
- **Files modified:** docs/audit/29-style-dispositions/48-03.md
- **Verification:** check-diff-disposition prints `ALL CHECKS PASSED` on the working tree and again on the committed HEAD.
- **Committed in:** 0a52932a

**2. [Rule 3 - Blocking] Vitest ran in a detached worktree, and the export gates used a scratchpad folder**
- **Found during:** Task 1
- **Issue:** The user's untracked `grugops-roadmap-proposal.md` makes count-sensitive cases fail in the main tree.
- **Fix:** As in plans 48-01 and 48-02, each task's vitest files ran in a detached `git worktree` at HEAD. The edits were copied in, `node_modules` was symlinked, and the worktree was removed afterwards. One process ran at a time with `--maxWorkers=1`. Results: Task 1, 4 files, 253/253. Task 2, 6 files, 684/684. Task 3, 6 files, 744/744. The plan's export chain ran unchanged, except that `mktemp` made its folder under the session scratchpad. It passed after each task: vocabulary 47, banned claims 0 findings over 306/306, and check-state-paths.
- **Verification:** the counts stayed 47 and 306. The untracked file was not touched.

---

**Total deviations:** 2 auto-fixed (both Rule 3)
**Impact on plan:** One adds two rows for a heading the diff realigned. The other changes only where the tests ran. No scope was added.

## Issues Encountered

None. check-diff-disposition passed after each task, so no intermediate commit fails it.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The next free claim id is `C-28-114`. The cardinalities are `install` 17 and `architecture` 90, and the registry has 113 rows.
- The README 3.0.x line names no version, so the version bumps in plans 48-07 and 48-10 do not touch its verbatim. C-28-004, C-28-005, C-28-006, C-28-091 and C-28-092 still quote the version.
- Plan 48-13 still owns the CLAUDE.md part of WR-09.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/48-03.md, README.md, docs/how-it-works.md, agent-factory/README.md, install/README.md
- FOUND commits: 94ba4d0d, b588dcf7, 0a52932a (each an ancestor of HEAD)
- Commits measured: `git rev-list --count 0b5e4893..0a52932a` = 3

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-14*
