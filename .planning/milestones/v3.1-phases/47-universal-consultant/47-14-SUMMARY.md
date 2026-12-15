---
phase: 47-universal-consultant
plan: 14
subsystem: registration
status: complete
tags: [registration, d-27, consultant, host-subagents, census, pins]
requires:
  - 47-01..47-04 and 47-13 (the consultant role, its lenses, Workflow 19)
  - 47-05..47-12 (the host sub-agent sets, the installer and the gates that judge them)
provides:
  - "The consultant (20th role), Workflow 19, six consultant adapters and five committed host sub-agent sets, registered with every gate in one commit (D-27)"
affects: [47-15, 47-16, 47-17, 47-18, phase-48-docs]
tech-stack:
  added: []
  patterns:
    - "One regeneration commit holds every pin and generated output; follow-ups only for named misses"
    - "Census test literals move with a dated MOVED a -> b ON 2026-12-03 BY PLAN 47-14 comment, read off the failure"
key-files:
  created:
    - .claude/agents/grugops-consultant.md (and -customer, -dynamic, -finance, -regulator, -risk)
    - .codex/agents/ .agents/agents/ .opencode/agents/ .github/agents/ .pi/agents/ (26 role files each)
    - docs/reference/agents/consultant.md
    - docs/audit/29-style-dispositions/47-14.md
  modified:
    - scripts/kit-model.ts
    - scripts/model-tiers.ts
    - scripts/check-role-rules.ts
    - scripts/check-imperative-lexicon.ts
    - scripts/check-banned-claims.ts
    - scripts/check-public-docs-vocabulary.ts
    - scripts/checkpoints.ts
    - scripts/host-entries-freshness.ts
    - agent-factory/workflows/19-consult.md
    - docs/audit/28-disposition-register.md
    - docs/audit/28-safety-surface-exclusions.md
    - hooks/hook-entry.ts
    - hooks/hook-entry.js
    - package.json
    - install/*.test.ts census files (see the pin table)
decisions:
  - "host-entries freshness leaves the role sub-agent files srcHostSubagentFiles lists to the adapters freshness gate (judged there by set and bytes); a file neither generator owns stays EXTRA"
  - "check-role-rules --write-baseline expects ROLE_COUNT + 1 - POST_BASELINE_ROLES at PHASE_40_START_COMMIT, because the roles born after it cannot be in that corpus"
  - "ROLE_GROWTH in the foundation-guards corpus test moved 0.04 -> 0.02: the orchestrator (6384 B against its FAIL of 6546 B) crossed at 4%"
  - "R57 and the D-47 agent-list case delete .codex after install --codex, as a user would, because .codex (Codex CLI's detect path) is now written by the install and the cases need no agent detected"
  - "installer-write-set and ledger-provenance remove each case's scratch directory when the case ends, so the larger case sets fit /tmp"
metrics:
  duration: 106 min
  completed: 2026-12-03
  tasks: 2
  files: 214
estimate:
  tokens: 160000
  tasks: 2
actuals:
  tokens: 112000
  tasks: 2
  commits: 6
plan_head_before: 108fc4de3277ac6604a0df4b2ab5331acc054856
plan_head_after: 4ed24c8088dde111c8001f43e74f1fcb8cf10fa9
requirements-completed: []
---

# Phase 47 Plan 14: Registration (D-27) Summary

One commit registers the consultant (20th role), Workflow 19, its six adapters (base plus five lenses) and the five committed host sub-agent sets with every gate and census. Five small follow-up commits fix what the registration exposed.

Task 1 commit: 58da9060aea8c3df7e419239e3108f0c818147c6

## Commits

| Commit | What |
|--------|------|
| 58da9060 | feat: Task 1, the single D-27 regeneration: every pin, every generated output, every moved test literal |
| f243d993 | fix (defect b): host-entries stages its Pi FIFO through stageShapeOrSkip/skipLine, not mkfifo |
| 59a244cd | fix (defect c): host-entries compares the Pi settings paths through pathText (WIN-1 t3) |
| 87dc06e0 | fix (defect a): reword the six 47-10 comments the host-tools prose census flags; .js rebuilt |
| b1b5d93d | fix (defect d): installer-write-set and ledger-provenance remove each case's scratch directory |
| 4ed24c80 | fix: completes the D-27 registration of plan 47-14 (Phase 40 corpus count; *.toml tracked set) |

## Source pins (old -> new, and the output that named each)

| Pin | Old -> new | Named by |
|-----|-----------|----------|
| ROLE_COUNT (kit-model.ts) | 19 -> 20 | guards: "derived 20 role files, expected exactly 19" |
| WORKFLOW_COUNT | 20 -> 21 | guards: "derived 21 workflow files, expected exactly 20" |
| LENS_ROLE_COUNT | 0 -> 1 | guards: "derived 1 role file(s) declaring `lenses` [consultant.md], expected exactly LENS_ROLE_COUNT of 0" |
| LENS_ADAPTER_COUNT | 0 -> 5 | guards: "derived 5 lens adapter(s), expected exactly LENS_ADAPTER_COUNT of 0" |
| SPAWN_GRANT_SCAN_COUNT | 37 -> 43 | guards: "derived 43 members, expected exactly 37 (agent 27 + skill 7 + plugin-skill 7 + packaging 2)" |
| TIERED / MODEL_TIERS_COUNT (model-tiers.ts) | 18 -> 24 rows (+consultant, -customer, -dynamic, -finance sonnet; -regulator, -risk opus) | guards: "TIERED holds 18 row(s) against the 24 role stem(s)" |
| POST_BASELINE_ROLES (check-role-rules.ts) | [] -> [consultant.md] | role-rules: post-baseline roles, 1 finding |
| GOVERNED_CORPUS_COUNT (lexicon) | 72 -> 74 | "derived 74 document(s), expected exactly 72" |
| TECHNICAL_NAMES_COUNT | 79 -> 81 | "derived 81 member(s), expected exactly 79" |
| BANNED_CLAIM_SCAN_COUNT | 164 -> 303 (hostAdapters waiver removed) | "derived 303 document(s), expected exactly 164 (... claudeAdapters 34, hostAdapters 130 ...)" |
| PUBLIC_DOCS_SCAN_COUNT | 44 -> 45 | "derived 45 document(s), expected exactly 44 (... docs 33)" |
| WORKFLOW_STOP_BULLET_COUNT (checkpoints.ts) | 59 -> 65 (RECORDED_TOTAL_SITES stays 19) | "the live stop corpus holds 65 bullet(s) against the recorded 59" |
| Audit register | +consultant.md, +19-consult.md (safety_surface yes) | audit-register: both missing |
| 47-14 style dispositions | 155 rows | check-diff-disposition: "155 finding(s) over 37 elements", then "0 findings over 37/37" |
| package.json files | + .agents/agents/, .codex/agents/, .opencode/agents/, .github/agents/, .pi/agents/ | plan step 2 |

## Test literals moved (scripts)

kit-model.test (20/21, `consult`, 43, sorted adapter names, + LENS_ADAPTER_COUNT, lens premise 1/5); model-tiers.test (24, opus bucket 6 -> 8, lens stems); check-foundation-guards.test (kit mirror + 19-consult.md, ROLE_GROWTH 0.04 -> 0.02, lens cases on the committed 1/5, host_spawn 26 per host); check-role-rules.test (21/21, 20/20, files 21, post-baseline cases); check-banned-claims.test (hostAdapters mirror part, 130 members, empty-part RED, counts 2 and 1); adapter-byte-baseline.test (consultant new-role record, five lens records, coordinator Degraded divergence); audit-prepass 40 -> 42; trace-instructions 88 -> 90; check-imperative-lexicon.test 72 -> 74, ROLE_PART_COUNT 20 -> 21; adapters-freshness levels mirror +5; host-entries-freshness fake root + install/kit-source.js; check-diff-disposition "two block views" bound 3 -> 20.

## Test literals moved (install census)

| Pin | Old -> new | Named by |
|-----|-----------|----------|
| installer-cross-version RECORDED_FILE_COUNT (+WHY) | 50 -> 187 | "expected 187 to be 50" (removal side 186) |
| installer-never-installed WRITE_PATH_COUNT | 124 -> 290 | "expected 290 to be 124" |
| installer-never-installed KIT_PATH_COUNT | 28 -> 34 | "expected 34 to be 28" |
| installer-special-files READ_PATH_COUNT | 85 -> 222 | "expected 222 to be 85" |
| installer-user-edit INSTALLED_FILE_COUNT | 83 -> 220 | "expected 220 to be 83" |
| record-truth REMOVABLE_COUNT | 52 -> 189 | "expected 189 to be 52" |
| record-truth CREATED_POINTER_COUNT | 2 -> 3 (.gitignore) | ".github/copilot-instructions.md .gitignore CLAUDE.md: expected 3 to be 2" |
| uninstall-removal KIT_PATH_COUNT | 28 -> 34 | "expected 34 to be 28" |
| uninstall-removal per-agent oracle rowData | + subagents.adapterDir for every row but claude | "--antigravity removed .agents/agents/grugops-agents-md-scribe, which Antigravity CLI's registry data does not hold" |
| ledger-provenance CREATED / REMOVED_DIRS | 22 -> 153 / 22 -> 51 | "expected 153 to be 22", then "expected 51 to be 22" |
| install.test file ownership | 22 -> 153 | measured |
| install.test temp-mirror consumers | 3 -> 4 | "expected 'interpolating consumers: 4'" |
| install.test Pi template cases | expect .pi/agents (derived from the committed folder) | "expected [ …(28) ] to deeply equal [ 'grugops-orchestrator.md', …(1) ]" |
| agents-record REMOVAL_EXEMPT | + retireStaleHostSubagents "remove" | "a removal sentence is not classed" |
| agents-record removal-matcher hits / table / install.ts | 153 -> 154 / 105 -> 106 / 64 -> 65 | "expected 154 to be 153" |
| agents-record CHOKEPOINT_TABLE, CHOKEPOINT_CALLS | + writeHostSubagentFile x2; 15 -> 17 | "expected { …(25) } to deeply equal { …(24) }" |
| agents-record DOCTOR_REACH_SIZE / WR24_REACH_SIZE | 79 -> 81 / 69 -> 71 | "expected 81 to be 79", "expected 71 to be 69" |
| agents-record CONTEXT_CALLS install agentCommand | 19 -> 20 | "agentCommand calls: expected 20 to be 19" |
| agents-record ENV_READ_TABLE | + HOME :: piSubagentsDeclared | "an environment read no ENV_READ_TABLE row classes" |
| host-tools WRITE_OWNER_CALLS | + refreshable@doctorThreadsIgnore | "expected { …(12) } to deeply equal { …(11) }" |
| host-tools codex closing line | names `.codex/agents/ (26 recorded)` | the run's closing line |
| agent-flag-census EXEMPT_COUNT | 9 -> 10 | "exempt sites: 10" |
| mode-census SCRIPTS_TEST_FILE_COUNT | 93 -> 94 | "the scanned set changed: 94 files" |
| mode-census SCRIPTS_CHMOD_COUNT | 47 -> 51 | "expected 51 to be 47" (adapters-freshness 2, check-foundation-guards 2) |
| message-references | +3 COMMAND rows, +2 RERUN rows; install.ts 49 -> 52 and 67 -> 69; builder argument 34 -> 35; non-command rows 19 -> 20 | three and two unclassified fragments |
| installer-fs-census CLASSIFIED_SITES | + install.ts:retireStaleHostSubagents:unlinkSync | "UNCLASSIFIED install.ts:retireStaleHostSubagents:unlinkSync x1" |

Role corpus total 63808 B over 21/21. WARN states: designer.md 2841 B >= 2799 B, orchestrator.md 6384 B >= 6195 B, orchestrator adapter 3561 B >= 3072 B.

## Verification

- Task 1 verify on HEAD: guards exit 0, `ALL CHECKS PASSED`, `1 role file(s) declare lenses (expected 1)`; lexicon, banned-claims, public-docs, audit-register, role-rules, check-diff-disposition, check-kit-refs exit 0; validate exit 0 with no FAIL; every freshness gate and typecheck exit 0; build-parity 0.
- Acceptance: the `git show --name-only` grep on 58da9060 prints 4; 6 consultant adapters, all `model: inherit`, no effort line; codex 26, opencode 27, copilot 27, pi 26, antigravity 26; MODEL_TIERS_COUNT 24; no model line in any host set file but the orchestrator.
- Task 2: targeted scripts suites 1871 passed, 0 failed. `npx vitest run install/`: 5092 passed, 1 failed, the known `installer-fs-census` `UNCLASSIFIED node:fs export openAsBlobSync` (red at HEAD on this Node version). The orchestrator's extra files plus host-tools-prose, generate-host-entries and host-entries-freshness: 2305 passed, 0 failed.

## Deviations from Plan

### Auto-fixed Issues

1. **[Rule 1 - Bug] Workflow 19's `<folder>` placeholder tripped SCTX-05.** The `>` matched the redirect token. Fixed by spelling it `{folder}`, as WF18 spells `{task}`. Part of 58da9060.
2. **[Rule 3 - Blocking] host-entries freshness named 111 host role files EXTRA.** It walks each entry's parent folder. It now leaves out the files srcHostSubagentFiles lists, which freshness:adapters judges; an unreadable set is a named failure. Part of 58da9060.
3. **[Rule 3] Two install premises lost "no agent detected".** install --codex now writes `.codex/agents/`, and `.codex` is Codex CLI's detect path. agents-record R57 and the install.test D-47 agent-list case now delete `.codex` after the install. The Pi R18/R35 premises now cover `.pi/agents/`. Part of 58da9060.
4. **Defect (b), f243d993.** host-entries.test spawned mkfifo, which scripts/uat-gate-exit-contract.test.ts refuses. It now uses stageShapeOrSkip("FIFO", ...) and skipLine.
5. **Defect (c), 59a244cd.** Three 47-11 assertions in host-entries.test compared a node:path-built path with output, which path-spelling-census (t3) refuses. Both sides now go through pathText.
6. **Defect (a), 87dc06e0.** I reworded six comments the host-tools prose census flags. Three said "five hosts" (Rule A). Three listed three of the four other hosts (Rule B). The stale "until plan 47-14" sentence in guard_host_spawn now says the sets are committed.
7. **Defect (d), b1b5d93d.** With the committed sets, installer-write-set grew to 1581 cases and ledger-provenance R1 to 153 x 3 installs. Both kept every case directory until afterAll, and /tmp filled with ENOSPC (1074 and 417 false reds). Each case now removes its own scratch directory. The two files then ran 2157 passed, 0 failed.
8. **Registration follow-up, 4ed24c80.** The Task 2 run named two misses:
   - check-role-rules `--write-baseline` checked the corpus at PHASE_40_START_COMMIT against ROLE_COUNT + 1 and refused (20 files against 21). It now subtracts POST_BASELINE_ROLES. I rebuilt the .js and regenerated the hook manifest.
   - The banned-claims THE MISSING DIRECTION case read only *.md and *.json from git, so it named the 26 tracked `.codex/agents/*.toml` files as intruders. It now reads *.toml as well.

## Known Stubs

None.

## Deferred Issues

- `install/installer-fs-census.test.ts` `openAsBlobSync`: red at HEAD on this Node version. It is left for plan 47-18's full-suite comparison.
- `npm run check:flip-manifest` exits 1 at HEAD too, because the archived phase-33 manifest is missing. This is pre-existing and not from this plan.

## Requirements

CON-01, CON-08 and HOST-01 are declared again by plan 47-18, so they are not marked Complete here.

## Self-Check: PASSED

All six commits are ancestors of HEAD. The created files exist: the six consultant adapters, the host set folders, docs/reference/agents/consultant.md and docs/audit/29-style-dispositions/47-14.md.
