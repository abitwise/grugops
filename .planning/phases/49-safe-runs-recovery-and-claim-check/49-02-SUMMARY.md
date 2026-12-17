---
phase: 49-safe-runs-recovery-and-claim-check
plan: 02
subsystem: role-adapters
status: complete
tags: [bounded-run, hand-back, problem-report, PROBE_POINTER, adapters, run-docs, BOUND-03, BOUND-04, RECOV-05]
requires:
  - phase: 49-01
    provides: tools/grugops/run-bounded.js (built as scripts/runnable-ref/run-bounded.js), RUN_BOUNDED_EXIT 124/123/125
provides:
  - "`## Bounded runs and hand-back` in agent-factory/roles/_role-switch-protocol.md: the probe rule, the hand-back rule and the problem-report form, written once"
  - "PROBE_POINTER in install/host-tools.ts, rendered into 157 role adapters on six hosts"
  - "Workflow 17 step 8: the Orchestrator names each problem report to the human and leaves that claim in place"
  - "docs/usage.md `## Keep the Orchestrator running when a command runs out of memory`"
affects: [49-03, 49-04, 49-05, 49-06, 49-07, role adapters, Workflow 17]
actuals:
  tokens: 17117
  tasks: 3
  commits: 4
plan_head_before: 72fa10160406e47c2dc522f92d4ab64eabc9c1cd
plan_head_after: 666af777b6b81d5eb124840d9203ca6a7a258f88
tech-stack:
  added: []
  patterns:
    - "One fixed-literal pointer constant in install/host-tools.ts, rendered by both generators, so the rule text lives once and every adapter points at it"
    - "A problem report is an ordinary observation note with a fixed first body line, not a new note kind"
key-files:
  created:
    - docs/audit/29-style-dispositions/49-02.md
  modified:
    - agent-factory/roles/_role-switch-protocol.md
    - install/host-tools.ts
    - install/host-tools.js
    - scripts/generate-role-adapters.ts
    - scripts/generate-role-adapters.js
    - scripts/host-subagents.ts
    - scripts/host-subagents.js
    - scripts/adapter-byte-baseline.test.ts
    - scripts/generate-role-adapters.test.ts
    - scripts/host-subagents.test.ts
    - scripts/runnable-ref/note.test.ts
    - scripts/flow-guidance-text.test.ts
    - agent-factory/workflows/17-task-claim.md
    - docs/usage.md
    - ".claude/agents/*.md (27), .codex/agents/*.toml, .agents/agents/*/agent.md, .opencode/agents/*.md, .github/agents/*.agent.md, .pi/agents/*.md (26 each)"
key-decisions:
  - "PROBE_POINTER sits directly before the Safety line in Claude Code adapters (the Safety line stays last) and is the last paragraph of every role sub-agent body on the other five hosts"
  - "The five launch entries do not carry PROBE_POINTER: the doctor checks them byte for byte through POINTER_LINE, so on those hosts the Orchestrator itself does not get the pointer"
  - "A problem report is an `observation` whose body opens `problem-report: task: ` or `problem-report: environment: `; the role does not run `claim.js done` for that task"
  - "Workflow 17 step 8 leaves a reported task's claim in place until a human answers and keeps refilling other work; no stop bullet is added (WORKFLOW_STOP_BULLET_COUNT stays 69)"
  - "In docs/usage.md only run-bounded on Linux is marked as run by the kit's tests; every other method is `UNKNOWN - verify`"
patterns-established:
  - "Pointer constant beside KIT_ROUTE: fixed literal, no install-time value (T-34-13, T-49-06), typed again in full in each pinning test"
requirements-completed: [BOUND-03, BOUND-04, RECOV-05]
coverage:
  - id: D1
    description: "The probe rule, the hand-back rule and the problem-report form are written once, in `## Bounded runs and hand-back` of _role-switch-protocol.md, with no other role file changed and the role corpus at 66,023 B"
    requirement: BOUND-03
    verification:
      - kind: other
        ref: "npm run check:role-rules && npm run check:imperative-lexicon && node scripts/check-diff-disposition.js"
        status: pass
      - kind: other
        ref: "git diff --quiet f28dade2 -- agent-factory/roles ':!agent-factory/roles/_role-switch-protocol.md'"
        status: pass
    human_judgment: false
  - id: D2
    description: "All 157 role adapters on six hosts carry PROBE_POINTER exactly once, in its fixed position; launch entries unchanged"
    requirement: BOUND-03
    verification:
      - kind: unit
        ref: "scripts/generate-role-adapters.test.ts#every adapter, scratch and live, carries the bounded-run pointer exactly once, as its own paragraph directly before the Safety line (49-02)"
        status: pass
      - kind: unit
        ref: "scripts/host-subagents.test.ts#the bounded-run pointer (49-02, BOUND-03)"
        status: pass
      - kind: unit
        ref: "scripts/adapter-byte-baseline.test.ts#every adapter both trees carry is byte-identical to the baseline"
        status: pass
      - kind: other
        ref: "pointer gate from the plan: adapters 157, without exactly one pointer 0; npm run freshness:adapters; npm run freshness:host-entries"
        status: pass
    human_judgment: false
  - id: D3
    description: "A problem report is an ordinary observation written by the committed note.js, and Workflow 17 step 8 names it to the human and leaves the claim"
    requirement: RECOV-05
    verification:
      - kind: unit
        ref: "scripts/runnable-ref/note.test.ts#a problem report is an ordinary observation (49-02, RECOV-05)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#names each problem report to the human at the close in step 8, leaves that claim in place and keeps refilling, with no stop bullet (plan 49-02; RECOV-05)"
        status: pass
      - kind: unit
        ref: "scripts/checkpoints.test.ts (WORKFLOW_STOP_BULLET_COUNT 69)"
        status: pass
    human_judgment: false
  - id: D4
    description: "docs/usage.md lists six methods for keeping the Orchestrator running through a child's out-of-memory kill, in a fixed order, each with its own status"
    requirement: BOUND-04
    verification:
      - kind: other
        ref: "section gate from the plan: bullets 6, unmarked 0; npm run check:claim-anchors"
        status: pass
    human_judgment: true
    rationale: "Every method except run-bounded on Linux is UNKNOWN - verify. A human who wants a method marked verified must run it live on a machine of their choice and record the date, machine and version (the plan's human-check)."
duration: 9min
completed: 2026-12-17
---

# Phase 49 Plan 02: The bounded-run rule, its pointer in every adapter, problem reports and run docs Summary

**One `## Bounded runs and hand-back` section in the role-switch protocol, pointed at by a fixed `PROBE_POINTER` constant in all 157 role adapters on six hosts. Problem reports are observation notes that Workflow 17 step 8 names to the human. A run-docs section lists six ways to keep the Orchestrator running through an out-of-memory kill.**

## Performance

- **Duration:** 9 min
- **Started:** 2026-12-17T08:00:42Z
- **Completed:** 2026-12-17T08:10:07Z
- **Tasks:** 3
- **Files modified:** 172 (157 generated adapters, 15 source, test and doc files)

## Accomplishments

- `agent-factory/roles/_role-switch-protocol.md` gains `## Bounded runs and hand-back` (16 clauses). It tells every role to run probes, fuzzers, stress loops, benchmarks, one-off scripts and long commands through `node tools/grugops/run-bounded.js -- <command> [args]`. It also tells roles to keep gate commands on their own runner and to read exit 124 and 123 as the limits. A role stops only what it started, by process id. Before every hand-back it stops its background commands and says which it stopped. When a problem stops the work, it publishes a `problem-report:` observation and does not run `claim.js done`. No other role file changed. The role corpus is 66,023 B, under the 68,000 B warn line.
- `PROBE_POINTER` in `install/host-tools.ts` is a fixed literal beside KIT_ROUTE. `generate-role-adapters` renders it as its own paragraph directly before the Safety line in all 27 Claude Code adapters, the coordinator included. `host-subagents` makes it the last paragraph of every role sub-agent body on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi (5 x 26). The five launch entries are byte-unchanged (`freshness:host-entries`: 7 entries, 0 differences).
- Workflow 17 step 8: when a returned agent's notes hold an `observation` whose body opens `problem-report:`, the Orchestrator names it to the human. It leaves that task's claim in place, does not re-spawn the task until a human answers, and keeps refilling other ready work. No stop bullet was added.
- `docs/usage.md` gains `## Keep the Orchestrator running when a command runs out of memory`, after `## Start a session`. It lists six methods in a fixed order: run-bounded, `DefaultOOMPolicy=continue`, a separate scope or window, `CLAUDE_CODE_TOOL_MEMORY_LIMIT`, `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS`, and systemd-oomd. It also names `--max-old-space-size` and `ulimit -v` as settings that are not methods.

## Task Commits

1. **Task 1 (tracer): the probe rule once, its pointer in all 157 adapters**: `5af38e35` (feat)
2. **Task 2: the Orchestrator reads problem reports at each close**: `7b4c2dea` (test, RED), then `b208516d` (feat, GREEN)
3. **Task 3: run docs for an out-of-memory kill**: `666af777` (docs)

## Files Created/Modified

- `agent-factory/roles/_role-switch-protocol.md`: the new section, the one source of the rules.
- `install/host-tools.ts` / `.js`: `PROBE_POINTER` and its doc comment.
- `scripts/generate-role-adapters.ts` / `.js`, `scripts/host-subagents.ts` / `.js`: render the pointer.
- 157 generated adapters: regenerated by `npm run generate:adapters`, never edited by hand.
- `scripts/adapter-byte-baseline.test.ts`: `RECORDED_PROBE_POINTER`, a dated record (plan 49-02, BOUND-03) of the inserted paragraph, applied after the Safety-line record. No comparison was weakened.
- `scripts/generate-role-adapters.test.ts`, `scripts/host-subagents.test.ts`: cases for the pointer. Each checks that the pointer appears exactly once and sits in its fixed position. The order checked is the publish-notes line, then the pointer, then the Safety line. Lens and non-lens bodies are both checked, and all 130 committed role sub-agent files are counted.
- `scripts/runnable-ref/note.test.ts`, `scripts/flow-guidance-text.test.ts`: the problem-report note and the step 8 pins.
- `agent-factory/workflows/17-task-claim.md`: step 8 sentences.
- `docs/usage.md`: the run-docs section.
- `docs/audit/29-style-dispositions/49-02.md`: 19 rows, 16 for the protocol and 3 for Workflow 17 step 8.

## Verification

- Tracer gate (interactive, `end-of-phase`, automated-only verify): before expansion, the plan re-ran the whole Task 1 verify. That covered build, `freshness:adapters`, the four test files (194 passed), role-rules, the imperative lexicon, the foundation guards, the pointer gate (`adapters 157, without exactly one pointer 0`) and the disposition gate. All passed.
- Plan level: `npm run build`, `freshness:adapters` (27 compared, 0 differences) and `freshness:host-entries` (7 compared, 0 differences) all pass. One vitest invocation over the seven plan files gave 7 files and 823 passed. `check-diff-disposition`, `check:role-rules`, `check:imperative-lexicon`, `check:claim-anchors` and `check-foundation-guards` print ALL CHECKS PASSED.
- Docs tests that read `docs/usage.md` (install-docs, check-uat-oracles, check-audit-register): 156 passed. `check-uat-oracles.js` and `check-audit-register.js` print ALL CHECKS PASSED.
- `check:public-docs` and `check:banned-claims` each fail only on their scan-count pins (48/47 and 307/306). The extra document is the untracked `grugops-roadmap-proposal.md`, the same out-of-scope noise plan 49-01 recorded. Neither gate names `docs/usage.md` or any adapter. The banned-claims scan covered all 34 Claude Code and 130 host adapters with no finding.

## Decisions Made

- Where the pointer sits, why the launch entries are left out, the problem-report form, and step 8 leaving the claim in place: see `key-decisions` in the frontmatter. Two of these were the planner's call and are flagged in the plan. One is RECOV-05's "leave the claim until a human answers", where a human may prefer a re-spawn after an environment problem clears. The other is the launch-entry scope.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Accuracy] The two Claude Code settings are documented on the env-vars page, not the settings page**
- **Found during:** Task 3, step 1 (vendor check)
- **Issue:** The plan named code.claude.com/docs/en/settings. That page does not list `CLAUDE_CODE_TOOL_MEMORY_LIMIT` or `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS`. Both are on code.claude.com/docs/en/env-vars, and the memory cap is detailed in tools-reference.
- **Fix:** Each bullet cites the env-vars page with its retrieval date, 2026-12-17. The text follows the page: one cap for the whole session, Linux and WSL, v2.1.233 or later, and a changed value applies only after you start `claude` again.
- **Commit:** 666af777

**2. [Rule 1 - Accuracy] The separate-scope method does not keep the Orchestrator's own children out**
- **Found during:** Task 3
- **Issue:** The plan's text for method (c) said a child's kill "stays out of" the host CLI's own scope or window. Research Pitfall 8 and measurement M7 show that children inherit their parent's cgroup. So commands the Orchestrator's session starts still share its scope.
- **Fix:** The bullet says that a separate scope or window keeps commands from other windows out of the Orchestrator's scope. Its own commands still share that scope unless they run through run-bounded. The bullet stays `UNKNOWN - verify`.
- **Commit:** 666af777

**3. [Plan detail] Host settings are two bullets, so the section has six**
- The plan's item (d), "each host setting confirmed in step 1", became one bullet per setting. Each bullet carries its own trade-off and status. The fixed order holds: run-bounded, then the user manager's policy, then a separate scope or window, then host settings, then systemd-oomd.

**4. [TDD note] The note.js case passes at RED by design**
- RECOV-05 adds no writer behaviour: a problem report is an ordinary observation. So the `note.test.ts` case is a regression pin and passed before the change. The RED for Task 2 is the `flow-guidance-text.test.ts` step 8 case. It failed on its planned assertion: step 8 did not contain the sentence. It passed after the Workflow 17 edit. `workflow.tdd_mode` is false, so the RED record was not run through the evidence classifier.

**5. [Plan detail] The disposition gate named no clause, and rows were written anyway**
- The role-rule inventory stand-in admits the 16 new protocol clauses, so the gate reported 0 findings before any row existed. The plan asks for one row per named clause. The rows were written anyway, in the 48-03 shape and matched by the gate's normalized clause text, as the audit record of why each clause was added. Stand-in admissions dropped from 998 to 982 once the rows matched. The 3 Workflow 17 clauses did fail the gate without rows, and their rows close them.

---

**Total deviations:** 2 auto-fixed for accuracy (Rule 1), 3 plan-detail notes.
**Impact on plan:** The deviations keep the docs honest and change no scope.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. The plan adds instruction text, one fixed-literal constant and docs. There is no new endpoint, file access or trust boundary beyond the plan's threat model (T-49-06 to T-49-09).

## User Setup Required

None. To mark a run-docs method as verified, a human must run it live and record the date, machine and version. Until then each stays `UNKNOWN - verify`.

## Next Phase Readiness

- The rule assumes `tools/grugops/run-bounded.js` exists in a host repository. The installer plan of this phase lays it down. Until then the protocol tells a role to skip the probe and name the scripted install.
- At verification, confirm the BOUND-03 scope reading: the Orchestrator launch entries on the five other hosts keep only the start-here pointer.

## Self-Check: PASSED

- Created file `docs/audit/29-style-dispositions/49-02.md` exists.
- Commits 5af38e35, 7b4c2dea, b208516d and 666af777 are ancestors of HEAD (4 commits from the ledger base 72fa1016).
