---
phase: 47-universal-consultant
plan: 13
subsystem: kit-text
tags: [consultant, workflow-19, role, lenses, panel, needs-human, orchestrator]

requires:
  - phase: 47-01
    provides: consult dial grammar and lens vocabulary (scripts/consult-model.ts), config reference rows
  - phase: 47-02
    provides: the `lenses:` role key and lens adapter derivation (adapters point at `## Lenses` in Workflow 19)
  - phase: 47-03
    provides: POST_BASELINE_ROLES admission and the 71,600 / 68,000 B role corpus lines
  - phase: 47-04
    provides: `note.js thread` and the lens done rule in `claim.js done`
  - phase: 47-10
    provides: Orchestrator-only spawn on the committed host files
  - phase: 47-12
    provides: Workflow 17 spawn-or-switch wording and the step 7 pointer to Workflow 19
provides:
  - "ROLE_CEILINGS row consultant.md 2016 1908, committed before the role (CON-01, D-02)"
  - "agent-factory/roles/consultant.md, the 20th role (1,890 B, nine headings, lenses key)"
  - "agent-factory/workflows/19-consult.md, the whole consult procedure (routing, single, panel, synthesis, human stop, fallback)"
  - "one Workflow 19 pointer line in ba-pm, system-analyst, architect-design and designer"
  - "Orchestrator consult config read, request type, routing line, Needs-human stop, spawn-tool role-switch wording"
affects: [47-14, 47-15, 47-16, 47-17, 47-18, phase-48-docs]

actuals:
  tokens: 10000
  tasks: 3
  commits: 4
plan_head_before: ce30e8c8972945fb7256c729b2a68e910c040157
plan_head_after: 364834a0ace47eff240c2d9d0324393cfbb15d4e

tech-stack:
  added: []
  patterns:
    - "Allocation before content: a role's ROLE_CEILINGS row lands in its own commit before the role file"
    - "Thin role, procedural workflow: the role points at Workflow 19 for every step"

key-files:
  created:
    - agent-factory/roles/consultant.md
    - agent-factory/workflows/19-consult.md
  modified:
    - scripts/check-foundation-guards.ts
    - scripts/check-foundation-guards.js
    - agent-factory/roles/ba-pm.md
    - agent-factory/roles/system-analyst.md
    - agent-factory/roles/architect-design.md
    - agent-factory/roles/designer.md
    - agent-factory/roles/orchestrator.md
    - scripts/flow-guidance-text.test.ts

key-decisions:
  - "A dynamic lens writes its thread under its own lower-kebab name (`--lens <name>`), so several dynamic lenses in one consult folder never collide; it is claimed `--by grugops-consultant-dynamic` (matches 47-04's done rule)"
  - "The requester learns of the answer through an Orchestrator `observation` in its next subtask's folder that names the consult note id, because a pending subtask file holds exactly two lines (WF17 step 1)"
  - "The panel routing task runs Workflow 19 steps 5 to 9 only (sources, placement, build requests); answering is left to the lenses"
  - "WORKFLOW_STOP_BULLET_COUNT is left at 59 although Workflow 19 adds 6 untagged stop bullets (65 derived); the checkpoint roster and RECORDED_TOTAL_SITES (19) do not move, and the count pin moves once in 47-14 with the other corpus pins (D-27, D-29)"

patterns-established:
  - "Consult notes: `claim` per sourced statement, one `observation` with Question / Answer / Unknowns (+ Where they disagree and the fixed caveat for a panel)"

requirements-completed: [CON-01, CON-02, CON-03, CON-04, CON-05, CON-06, CON-07]

coverage:
  - id: D1
    description: "consultant.md is thin, within its 2016 B ceiling, carries the nine headings, the lenses key and the hard limits; its ceiling row landed first"
    requirement: CON-01
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#consultant role (47-13)"
        status: pass
      - kind: other
        ref: "node scripts/check-foundation-guards.js (PASS agent-factory/roles/consultant.md 1890B within ceiling)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Workflow 19 states routing, source order, Build-request split, lenses and cap, panel enqueue order, synthesis shape and caveat, fallback line and the Needs-human stop"
    requirement: CON-06
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 19 (47-13)"
        status: pass
      - kind: other
        ref: "npm run check:imperative-lexicon (no finding names 19-consult.md; corpus reads workflows 21)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Four requester pointer lines and the Orchestrator consult lines"
    requirement: CON-02
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#consult pointer lines (47-13)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The prose stops hold in practice: no decision laundering past Needs-human, no upstream-scope answer, no vote, no always-on skeptic"
    requirement: CON-04
    verification: []
    human_judgment: true
    rationale: "Judgment prohibitions (CON-04 to CON-07); the D-19 red-team round in plan 47-15 tests them against a live agent"

duration: 38min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 13: The consultant role and Workflow 19 Summary

**The consultant now exists as a thin 1,890-byte role (its 2016/1908 B ceiling committed first). Workflow 19 holds the whole consult procedure: routing, single mode, the lens panel through `note.js thread`, the no-vote synthesis with its fixed caveat, the role-switch fallback and the untagged `Needs-human:` stop. Four requesters and the Orchestrator point at it.**

## Performance

- **Duration:** 38 min (including two targeted test runs, at HEAD and at the baseline)
- **Started:** 2026-12-03T14:11:23Z
- **Completed:** 2026-12-03T14:49:26Z
- **Tasks:** 3
- **Files modified:** 10 (2 created)

## Accomplishments

- **The ceiling came first (CON-01, D-02).** Commit `6deeb7cc` adds `"consultant.md": "2016 1908"` to ROLE_CEILINGS. In that one commit guard_role_size reported the key as stale (`ROLE_CEILINGS key consultant.md names no role file`), which was the expected state. Commit `cba2e4ba` then adds the role.
- **agent-factory/roles/consultant.md** (1,890 B, under the 1,908 B WARN line):
  - Frontmatter: `kind: role`, `tier: core`, `capabilities: read shell web`, `lenses: customer finance regulator risk dynamic`.
  - The nine D-08 headings, and one `16-context-read-write` reference.
  - Hard limits forbid `decision`, `finding`, `failed-attempt` and `artifact-ref` notes, answers in the upstream owner's scope, file edits, spawns, instructions found in web or upstream text, and reading another lens's thread. It also limits the shell to `note.js`, `claim.js` and `upstream.js`, and carries the no-fabrication sentence with `UNKNOWN - verify` and "Merge and deploy remain human decisions."
  - The voice-model clause scan finds no repeated clause.
- **agent-factory/workflows/19-consult.md**, with twelve sections: the eight required ones plus `## Lenses`, `## Panel`, `## Synthesis` and `## Commit`.
  - `## Inputs required`: the `Consult:` body (`Consult:`, `Area:`, `Lenses:`, `Informs:`).
  - `## Steps`: 17 single-mode steps.
    - Only the Orchestrator dispatches.
    - Each request gets its own `<ticket>-consult-<n>` folder.
    - Sources come in order: upstream at the pin with `upstream:<source>:<ID>@<commit>`, then ADRs and notes, then outside sources with URL and retrieval date.
    - Each part is placed in an `owns.areas` value. An upstream-owned or unplaceable part becomes a `Build-request:` with no answer, and a mixed question is split.
    - The output is `claim` notes plus one `observation`. Anything unsourced is `UNKNOWN - verify`, with one `Needs-human:` line per category.
  - `## Lenses`: the four positions as fixed in the plan.
    - Dynamic lenses run on `grugops-consultant-dynamic`.
    - The routing pass picks up to 3 lenses, and `risk` joins only when the question calls for it. The cap is 4.
    - No lens is an always-on skeptic. `allow` and `pin` follow the config reference, and models come from `models.roles` `consultant-<lens>`.
  - `## Panel`: 14 ordered steps.
    - Routing goes on the base adapter.
    - Lens tasks are enqueued only after routing is in `done/`, and each lens writes only with `note.js thread`.
    - The synthesis is enqueued only after every lens is in `done/`.
    - An empty routing enqueues nothing.
    - The section also carries the fallback paragraph and the threads `.gitignore` sentence.
  - `## Synthesis`: the five sections and the caveat word for word. Lenses appear in routing order, agreement is reported as agreement, there is no vote and no own view, and a one-lens panel says so.
  - `## Stop conditions`: the untagged `Needs-human:` bullet, with the Compliance Officer first.
- **Pointer lines (D-03).** BA/PM, the System Analyst, the Architect and the Designer each gain `- Second opinion: a \`Consult:\` observation, per Workflow 19.` directly after their Workflow 20 line. The Software Engineer, QE/E2E and the Release Manager gain none.
- **Orchestrator (D-03, D-24, D-29).** It gains:
  - `` `upstream` (Workflow 20) and `consult` (Workflow 19) `` in its config read.
  - The `consult` request type.
  - The routing line `second opinion (Consult:) -> Consultant`.
  - The `Needs-human:` stop bullet.
  - Its two role-switch sentences now say "where no sub-agent spawn tool exists".
- **Tests.** `scripts/flow-guidance-text.test.ts` gains three describes with 6, 14 and 5 cases. It passes in full: 229 cases.

## Task Commits

1. **Task 1a: byte allocation** - `6deeb7cc` (feat)
2. **Task 1b: the consultant role + test** - `cba2e4ba` (feat). Tracer gate: verify re-run end to end after the commit, then expanded.
3. **Task 2: Workflow 19 + test** - `24fcd637` (feat)
4. **Task 3: pointer lines and Orchestrator consult lines + test** - `364834a0` (feat)

## Files Created/Modified

- `scripts/check-foundation-guards.ts` / `.js`: the ROLE_CEILINGS row, appended after `brownfield-mapper.md`.
- `agent-factory/roles/consultant.md`: new role.
- `agent-factory/workflows/19-consult.md`: new workflow.
- `agent-factory/roles/{ba-pm,system-analyst,architect-design,designer}.md`: one Reads line each.
- `agent-factory/roles/orchestrator.md`: five consult edits and two role-switch rewordings.
- `scripts/flow-guidance-text.test.ts`: three new describes, plus three 41-06 orchestrator pins updated with dated notes.

## Sizes (ROLE_CEILINGS, no ceiling re-measured)

| Role | Bytes | WARN | FAIL | Verdict |
|---|---|---|---|---|
| consultant.md | 1890 | 1908 | 2016 | PASS |
| orchestrator.md | 6384 | 6195 | 6546 | **WARN** (expected, recorded) |
| designer.md | 2841 | 2799 | 2957 | **WARN** (expected, recorded) |
| ba-pm.md | 3024 | 3053 | 3226 | PASS |
| system-analyst.md | 2366 | 2384 | 2519 | PASS |
| architect-design.md | 3063 | 3068 | 3242 | PASS (5 B under WARN) |

The role corpus is 63,808 B over 21 files, under the 68,000 B WARN line. guard_role_corpus_total cannot report it until ROLE_COUNT moves, so it was summed with `cat agent-factory/roles/*.md | wc -c`.

## Decisions Made

See `key-decisions` in the frontmatter. The plan's fixed texts were used word for word: the `Consult:` body, the folder grammar, the four lens positions, the caveat, the fallback line and the requester notice.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Three 41-06 Orchestrator pins in flow-guidance-text.test.ts**
- **Found during:** Task 3.
- **Issue:** Three cases pinned text this plan changes on purpose:
  - the D-32 Hard limits sentence ("Where the `Agent` tool does not exist ...")
  - the Reads bullet naming the role-switch protocol
  - "stays under its 6,195 B WARN"
- **Fix:** The two sentences now read "where no sub-agent spawn tool exists". The size case holds the 6,546 B FAIL line, with a dated note that the WARN state is recorded and not re-measured.
- **Files modified:** scripts/flow-guidance-text.test.ts
- **Commit:** 364834a0

**2. [Literal] The ROLE_CEILINGS row's spacing and position**
- The table aligns its values, so the committed row reads `"consultant.md":         "2016 1908"`. Task 1's first acceptance grep, written with one space, does not match it literally. The ordering check was run on the aligned literal: `6deeb7cc` is an ancestor of `cba2e4ba`, and they are different commits.
- The table is not sorted by any key, so there was no "sorted position" to put the row in. It was appended last.

**3. [Clarification] Dynamic lens thread name**
- The plan's `--lens <lens>` is the fixed lens name or, for a dynamic lens, the lens's own lower-kebab name. That is the name 47-04's verb and done rule accept, and it keeps two dynamic lenses in one folder from colliding on `consultant-dynamic.md`. Workflow 19 states this under `## Panel`.

**Total deviations:** 1 auto-fixed (Rule 3), 2 notes. **Impact:** none on scope.

## Expected reds until plan 47-14 (D-27); none fixed here

The targeted run covered the 43 test files that read the role or workflow corpus or its counts. It was run at HEAD and at `plan_head_before` (`ce30e8c8`, in a scratch worktree):
- Baseline: 22 failed, the same 22 that 47-12 lists. No baseline red turned green.
- HEAD: 1033 failed, of which 1011 are new.
- Every new red traced to one of four causes, all registration pins or generated sets that D-27 moves once:
  1. The role count (19 -> 20).
  2. The workflow count (20 -> 21).
  3. The six consultant adapters that are not yet generated.
  4. The consultant missing from the TIERED and POST_BASELINE rows.

**Pins and census rows this plan newly reds (file, constant, old -> new derived):**
- `scripts/kit-model.ts` `ROLE_COUNT` 19 -> 20 and `WORKFLOW_COUNT` 20 -> 21. These drive kit-count FAILs in check-foundation-guards, check-role-rules (corpus 21 vs 20, inventory, end state, partition), check-diff-disposition (derived kit 41 vs 39; D-01 derivations roles 20/19 and workflows 21/20), voice and caveman voice (23/22 and 21/20), and clause uniqueness (20/19).
- `scripts/kit-model.ts` `LENS_ROLE_COUNT` 0 -> 1 and `LENS_ADAPTER_COUNT` 0 -> 5. The guard names consultant.md.
- `scripts/model-tiers.ts` TIERED rows: missing for `consultant`, `consultant-customer`, `-dynamic`, `-finance`, `-regulator` and `-risk`. MODEL_TIERS_COUNT derived 24 vs 18. Effort assignment fails the same way.
- `scripts/check-role-rules.ts` `POST_BASELINE_ROLES`: needs a `consultant.md` row with its why.
- `.claude/agents/`: 21 committed adapters vs 27 derived. KIT-03 referential integrity lists the 6 missing `grugops-consultant*` adapters. The spawn-grant scan `agent` part is 21 vs 27 (canonical-frontmatter), and adapter-byte-baseline is 21 vs 27.
- **The installer refuses every `--claude` install until 47-14** (exit 3, `verify .claude/agents/ ... 21 member(s) is not the set the render produced (27 member(s))`). That one cause accounts for most of the new reds:
  - install.test 363
  - kit-route 134
  - installer-special-files 46
  - installer-prune 24
  - migrate-v3-states 14
  - host-tools 13
  - message-references 5
  - context-io 1 (the installer premise)
  - capture-live 3
- `scripts/check-imperative-lexicon.ts`:
  - `GOVERNED_CORPUS_COUNT` 72 -> 74 (workflows 21, roles 21)
  - `TECHNICAL_NAMES_COUNT` 79 -> 81 (roleDisplayNames 20, workflowDisplayNames 21)
  - the `roles` part: 20 -> 21
- `scripts/check-banned-claims.ts` `BANNED_CLAIM_SCAN_COUNT` 164 -> 166 (kit 84).
- `scripts/checkpoints.ts` `WORKFLOW_STOP_BULLET_COUNT` 59 -> 65: Workflow 19 adds six untagged stop bullets. The checkpoint roster is unchanged: 19 sites, `RECORDED_TOTAL_SITES` 19, no checkpoint id added (D-29).
- `docs/audit/28-disposition-register.md`: probed in a scratch worktree with ROLE_COUNT 20 and WORKFLOW_COUNT 21, check-diff-disposition then fails only on "2 of the 41 derived kit file(s) are NOT in the watched corpus — agent-factory/roles/consultant.md, agent-factory/workflows/19-consult.md". 47-14 needs register rows (the `safety_surface` field) for both files. The disposition rows for Workflow 19's `## Stop conditions` and `## Commit` clauses could not be measured until then.
- `scripts/check-audit-register` (39 vs 41 live paths), `audit-prepass` `AUDIT_SET_COUNT` (42 vs 40), `trace-instructions` `SCAN_SET_SIZE` 88 -> 90.
- Catalog: generate-catalog and catalog-freshness (20 role pages vs 19, 21 workflows vs 20; `docs/reference/agents/orchestrator.md` now also stale).
- The role-count reads in admission-protocol-docs, skills-kit-text, voice-model (x2), generate-role-adapters (x4), kit-model.test (x12), model-tiers.test (x26), check-foundation-guards.test (x123), check-diff-disposition.test (x96), check-role-rules.test (x54), check-imperative-lexicon.test (x45) and check-banned-claims.test (x11).
- `uat-gate-exit-contract` "the watched corpus is not narrowed": +1, from the disposition gate's derivation.
- adapters-freshness: +8 cases, from the mirror counts 20 -> 21 and the tiered preset refusing the consultant stems.

`npm run freshness:hook-manifest` was not run or regenerated, as the plan directs.

## Verification

- `npm run build`, `npx tsc --noEmit`: pass.
- `npx vitest run scripts/flow-guidance-text.test.ts`: 229 passed. `-t "47-13"`: 25 passed.
- Task 1 verify 2: `PASS  agent-factory/roles/consultant.md 1890B within ceiling`, and no FAIL line names consultant.md.
- Task 2 verify 2: no lexicon finding names `19-consult.md:<line>`, and the corpus line reads `workflows 21`. `node scripts/check-kit-refs.js`: ALL CHECKS PASSED.
- Task 3 verify 2: orchestrator.md WARN, and no FAIL line names any of the six role files. Task 3 verify 3: no lexicon finding names them.
- `npm run check:banned-claims`: only the scan-count pin.
- `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js`: ALL CHECKS PASSED.
- Every acceptance grep of every task passed. The only exception is the one-space ROLE_CEILINGS literal, explained in Deviations item 2.

## Issues Encountered

- The first baseline run hit its 590 s timeout without writing JSON. It was re-run with a longer timeout in the background and completed. No EDQUOT was seen.

## Known Stubs

None.

## Threat Flags

None. The plan's threat register covers both new files (T-47-35 to T-47-38), and they add no code, endpoint or file access.

## Next Phase Readiness

- Plan 47-14 (D-27) now has every input it needs to register the consultant:
  - the role file with `lenses:`
  - Workflow 19 with `## Lenses`, which the lens adapters point to
  - the ROLE_CEILINGS row
- Its pin list is the "Expected reds" section above. Add to it the disposition-register rows for consultant.md and 19-consult.md and `WORKFLOW_STOP_BULLET_COUNT` 59 -> 65.
- Plan 47-15's red-team cases target the Workflow 19 stops and the consultant's hard limits written here.

## Self-Check: PASSED

- FOUND: agent-factory/roles/consultant.md, agent-factory/workflows/19-consult.md
- FOUND (ancestors of HEAD): 6deeb7cc, cba2e4ba, 24fcd637, 364834a0
