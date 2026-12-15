---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 02
subsystem: docs
tags: [docs, consultant, panel, lenses, claim-registry, docs-gates]

requires:
  - phase: 47-universal-consultant
    provides: Workflow 19, the Consultant role, the lens adapters and the `consult` config the page describes
  - phase: 48-01
    provides: docs/upstream-sources.md and the demo-design example the page carries on
provides:
  - docs/consultant.md, the public page for single and panel consults, lenses and the human route (DOC-02)
  - claim registry rows C-28-101..C-28-111 and the plan 48-02 derived-count annotation (111 rows)
  - PUBLIC_DOCS_SCAN_COUNT 47, BANNED_CLAIM_SCAN_COUNT 306, architecture cardinality 89
affects: [48-03, 48-07, docs-gates, claim-registry]

plan_head_before: fea69368bc43ebeffebc884a7d0bfc5f62a0adf2
plan_head_after: 21c1766701c1c8f10c552735c0dcc0c4ec2b8b4c

actuals:
  tokens: 10600
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "A registry verbatim must share no clause with a watched kit line that was added without a registry edit, or check-diff-disposition freezes that old line retroactively; word the page in its own clauses"

key-files:
  created:
    - docs/consultant.md
  modified:
    - docs/audit/28-claim-registry.md
    - scripts/check-public-docs-vocabulary.ts
    - scripts/check-public-docs-vocabulary.js
    - scripts/check-banned-claims.ts
    - scripts/check-banned-claims.js
    - scripts/check-audit-register.ts
    - scripts/check-audit-register.js
    - scripts/check-audit-register.test.ts

key-decisions:
  - "The consult question's ux part is the expired-cart message, not the empty-cart state: plan 48-01's story already answered the empty-cart state with UX-5, so reusing it would contradict the upstream page"
  - "The page words 'a consult never makes a decision' and 'no standing skeptic' in its own clauses, not WF19's exact words, because check-diff-disposition freezes every registry-verbatim clause and WF19's lines (24fcd63) carry no registry companion"
  - "Host status is linked to docs/usage.md; a consult run end to end on any non-Claude host, and the consultant's web reading on Antigravity CLI, are UNKNOWN - verify. Flagged for the maintainer at plan 48-07's checkpoint"
  - "All eleven new rows are kind architecture; no safety row, so docs/GUARANTEES.md is unchanged"

patterns-established:
  - "Run check-diff-disposition after every task that adds registry rows, not only in the last task's verify chain"

requirements-completed: [DOC-02]

coverage:
  - id: D1
    description: "docs/consultant.md explains asking for a consult, the Consult: observation, a single consult on the demo-design example (source order, ux part as a Build-request: with no answer, Needs-human: privacy), a panel (routing pass, lens cap, risk on the routing pass's word, independent lenses, the synthesis caveat word for word), where a person decides, host status by link, guarantees and limits"
    requirement: DOC-02
    verification:
      - kind: other
        ref: "grep of the 9 Task 1 acceptance strings; the Task 2 node check prints `missing: []`"
        status: pass
    human_judgment: true
    rationale: "Whether the page reads clearly, and whether the maintainer accepts the host wording (open question 1), needs a human reader"
  - id: D2
    description: "Every absolute on the page is anchored and registered (C-28-101..C-28-111), verbatims byte-identical, derived count annotated at 111 rows"
    requirement: DOC-02
    verification:
      - kind: other
        ref: "node scripts/check-claim-anchors.js, check-audit-register.js, check-diff-disposition.js (ALL CHECKS PASSED); unanchored-absolute check prints 0 for both new pages; readRegistry().claims.length 111 matches the annotation"
        status: pass
      - kind: unit
        ref: "scripts/check-claim-anchors.test.ts, scripts/audit-model.test.ts, scripts/check-audit-register.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "The page joins every docs gate: scan pins moved to 47 and 306 in the commit that adds the page, architecture cardinality to 89, page in shippedDocs (42) and in the packed tarball"
    requirement: DOC-02
    verification:
      - kind: other
        ref: "CHECK_ROOT=<git archive HEAD export> node scripts/check-public-docs-vocabulary.js and check-banned-claims.js; check-state-paths.js in the export (all ALL CHECKS PASSED); npm pack --dry-run lists docs/consultant.md"
        status: pass
      - kind: unit
        ref: "scripts/check-public-docs-vocabulary.test.ts, scripts/check-banned-claims.test.ts, scripts/install-docs.test.ts, install/package-manifest.test.ts, scripts/check-story-docs.test.ts, install/host-entry-docs.test.ts, install/host-tools-prose.test.ts (in a detached worktree)"
        status: pass
    human_judgment: false

duration: 10min
completed: 2026-12-14
status: complete
---

# Phase 48 Plan 02: The consultant page Summary

**docs/consultant.md carries the `demo-design` example into a consult on `ABC-014`: single mode splits off the upstream-owned `ux` part as a `Build-request:` and marks the retention answer `Needs-human: privacy`; panel mode seats `customer` and `regulator` and ends on the WF19 caveat. Rows C-28-101..C-28-111 hold every absolute, and the pins moved to 47, 306 and architecture 89.**

## Performance

- **Duration:** 10 min
- **Started:** 2026-12-14T19:25:16Z
- **Completed:** 2026-12-14T19:35:37Z
- **Tasks:** 2
- **Files modified:** 9 (1 created)

## Accomplishments

- New public page `docs/consultant.md` with sections `## Ask for a consult`, `## What a single consult does`, `## Ask a panel`, `## Where a person decides`, `## On each host`, `## What grugops guarantees`, `## What this does not do`.
- The example request is typed in plain words ("Ask for a consult on ABC-014: ..."), as the Phase 47 live runs did, and the page shows the four-line `Consult:` observation it becomes. It names no command the kit does not ship, and it writes `$grugops` for Codex CLI.
- The page shows no per-host table, and the phrase "verified live" does not appear on it. It links `usage.md#usage-across-the-supported-host-tools` for each host's sub-agent status.
- The synthesis caveat appears byte for byte in a fenced block, and `Lenses ran in one context on one model.` is in an anchored paragraph.
- Registry annotation "Annotation, plan 48-02": **111 rows**, derived from `readRegistry().claims.length`.

## Registry ids added

| Id | Region |
|----|--------|
| C-28-101 | Intro: a consult informs a decision and the consultant never makes it; no `decision` note |
| C-28-102 | No `consult` key means `single`, on request only |
| C-28-103 | Source order, the upstream ref, `UNKNOWN - verify`, no invented source |
| C-28-104 | The area that owns each part; the `ux` part as a `Build-request:` with no answer |
| C-28-105 | The panel routing pass, up to 3 lenses, at most 4, `risk` on the routing pass's word, no `risk` pin |
| C-28-106 | Independent lenses, the one-context fallback line, threads never committed |
| C-28-107 | The synthesis: sections, no view of its own, no vote, `Needs-human:` carried over |
| C-28-108 | `Needs-human:` lines go to a named human; the Compliance Officer first |
| C-28-109 | No answer to an upstream-owned part; BA/PM and the human carry |
| C-28-110 | What grugops guarantees (list) |
| C-28-111 | What this does not do (list) |

## Pins and the FAIL lines quoted

Read on a clean `git archive HEAD` export with the edits copied in (the user's untracked `grugops-roadmap-proposal.md` excluded), with the page written and the pins not yet moved:

- Vocabulary gate, 46 -> 47: `FAIL  the public-docs scan set derived 47 document(s), expected exactly 46 (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 35)`
- Banned-claims gate, 305 -> 306: `FAIL  the banned-claim scan set derived 306 document(s), expected exactly 305 (kit 85, publicDocs 48, installReadme 1, skillSources 7, claudeAdapters 34, hostAdapters 130, pluginManifests 2, guarantees 1, skills 1, overlap 3)`. The same run printed `PASS  banned claims: 0 findings over 306/306 elements`.
- Audit register, architecture cardinality: `architecture declares 78 but the registry carries 82` (Task 1), then `architecture declares 82 but the registry carries 89` (Task 2). `MIRROR_ARCHITECTURE_CLAIMS` was moved by hand with each.

Both printed numbers match the plan's expected 47 and 306. Both pins moved in the Task 1 commit, the same commit that adds the page.

## Antigravity wording flagged for the maintainer

The page follows the registry (`install/host-tools.ts`), not CONTEXT's older carried line. It links docs/usage.md for each host's sub-agent path, and its limits list says: "A consult run end to end on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI or Pi is `UNKNOWN - verify`, and so is the consultant's web reading on Antigravity CLI." The registry records the Antigravity CLI sub-agent path as run live on 2026-12-07 on 1.5.25, and that run spawned the Designer. 47-16-LIVE-RUNS.md also records `search_web` as the web tool name the session listed on Antigravity CLI 1.5.23. That is a tool name, not a consult that read the web, so the page keeps the web reading `UNKNOWN - verify`. The maintainer should confirm this wording at plan 48-07's push-main checkpoint.

## Task Commits

1. **Task 1: page with the single-consult path, rows C-28-101..C-28-104, both scan pins, cardinality 82** - `331daaa5` (docs)
2. **Task 2: panel, human route, host link, guarantees and limits, rows C-28-105..C-28-111, annotation, cardinality 89** - `21c17667` (docs)

## Files Created/Modified

- `docs/consultant.md`: the new public page
- `docs/audit/28-claim-registry.md`: rows C-28-101..C-28-111 and the plan 48-02 annotation
- `scripts/check-public-docs-vocabulary.ts` / `.js`: `PUBLIC_DOCS_SCAN_COUNT = 47`, with a dated MOVED paragraph
- `scripts/check-banned-claims.ts` / `.js`: `BANNED_CLAIM_SCAN_COUNT = 306`, with a dated MOVED paragraph
- `scripts/check-audit-register.ts` / `.js`: architecture cardinality 78 -> 82 -> 89, with dated comments
- `scripts/check-audit-register.test.ts`: `MIRROR_ARCHITECTURE_CLAIMS` 78 -> 82 -> 89

## Decisions Made

- In the consult question, the `ux` part asks what the checkout page says when a kept cart has expired. It does not ask about the empty-cart state, because plan 48-01's page already answers that with `UX-5`. The retention part ("should a guest's cart be kept for 30 days") is placed in no area a declared source owns, so it is answerable, and the page says this placement is part of the example.
- No row is `kind: safety`, so `docs/GUARANTEES.md` is unchanged (`git diff --quiet 7299e057 -- docs/GUARANTEES.md` exits 0, and `npm run freshness:guarantees` passes).
- An unanchored sentence follows the guarantees list, as on the upstream page. It says the configuration check holds the pin rule in the last item and that the other items are role rules.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Two registry verbatims froze Workflow 19's own lines, and check-diff-disposition went red**
- **Found during:** Task 2 (`node scripts/check-diff-disposition.js` in its verify chain). The Task 1 verify chain does not run this gate, so the Task 1 commit `331daaa5` already fails it on one clause. The pre-plan HEAD `fea69368` passes.
- **Issue:** The gate freezes every clause found in any registry verbatim. Workflow 19's lines `It never makes one.` (line 9) and `No lens is an always-on skeptic.` (line 69) were added in `24fcd63` (phase 47) with no registry edit in that commit. My rows C-28-101, C-28-105 and C-28-110 quoted those clauses, so the gate reported `24fcd63` as a carrier that "touched no companion". That commit cannot gain a companion, and the gate forbids moving its base.
- **Fix:** The page now words these points in its own clauses. "A consult informs a decision, and the consultant never makes that decision itself." "so no lens sits on every panel as a standing skeptic." "No lens is a standing skeptic on every panel." C-28-101's mechanism quotes the WF19 wording and says why the page differs. The plan asked to anchor WF19's exact sentence; the claim is still anchored and registered, in different words.
- **Files modified:** docs/consultant.md, docs/audit/28-claim-registry.md
- **Verification:** check-diff-disposition, check-claim-anchors and check-audit-register print `ALL CHECKS PASSED` on the working tree and again after the commit.
- **Committed in:** 21c17667

**2. [Rule 3 - Blocking] The count-sensitive vitest files ran in a detached worktree**
- **Found during:** Task 1
- **Issue:** The user's untracked `grugops-roadmap-proposal.md` makes 13 cases fail in the main tree (known from plan 48-01).
- **Fix:** As in plan 48-01, every vitest file in both verify chains ran in a detached `git worktree` at HEAD, with the working-tree edits copied in and the new page staged in the worktree's own index. One vitest process ran at a time with `--maxWorkers=1`. Task 1 set: 8 files, 517/517. Task 2 set: 7 files, 441/441. The vocabulary, banned-claims and package-manifest files ran again on the final page text: 227/227. Each worktree was removed afterwards, and the untracked file was not touched.
- **Verification:** the plan's export chain passed after each task (vocabulary 47, banned claims 0 findings over 306/306, check-state-paths).

---

**Total deviations:** 2 auto-fixed (1 Rule 1, 1 Rule 3)
**Impact on plan:** One rewords three sentences so they pass a gate the plan's Task 1 chain did not run. The other changes only where the tests ran. No scope was added.

## Issues Encountered

- Commit `331daaa5` (Task 1) fails `check-diff-disposition` on one clause. `21c17667` fixes it, and HEAD passes. A later full-suite or gate comparison that walks commits one by one will see that one red commit.

## Known Stubs

None. Each angle-bracket form on the page is a kit grammar form (`upstream:demo-design:<ID>@<commit>`, `.grugops/context/<folder>/threads/`).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 48-03 links the two pages from the existing pages. The next free claim id is `C-28-112`, and the architecture cardinality is 89. Any new line on a watched kit file, and any registry verbatim that reuses a kit clause, needs check-diff-disposition in that task's verify chain.
- Count-sensitive vitest runs still need the worktree or export approach while `grugops-roadmap-proposal.md` stays untracked at the root.

## Self-Check: PASSED

- FOUND: docs/consultant.md, docs/audit/28-claim-registry.md, scripts/check-public-docs-vocabulary.ts, scripts/check-banned-claims.ts, scripts/check-audit-register.ts, scripts/check-audit-register.test.ts
- FOUND commits: 331daaa5, 21c17667 (each an ancestor of HEAD)
- Commits measured: `git rev-list --count fea69368..21c17667` = 2

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-14*
