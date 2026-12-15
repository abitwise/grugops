---
phase: 47-universal-consultant
plan: 12
subsystem: docs
tags: [host-adapters, subagents, workflow-17, role-switch, install-guide, pi-subagents, codex, models-hosts]
status: complete

requires:
  - phase: 47-universal-consultant
    provides: "47-07/47-08: generated host role sets and the dispatch-table wording; 47-09: the .gitignore threads block; 47-10: the OpenCode launch permissions; 47-11: install/uninstall of host sets and the Pi refusal"
provides:
  - "Workflow 17: one spawn-or-switch rule keyed on whether a sub-agent spawn tool exists, never on a host name (D-24); no nesting or synchronous return relied on off Claude Code (D-21); a lens task ends on its lens thread per Workflow 19 (D-28)"
  - "_role-switch-protocol.md: the role switch is the mode where no spawn tool exists, not a host list"
  - "install/README.md: per-host role sub-agent paragraphs (UNKNOWN - verify: no live run), the Codex tool-limit gap, the Pi pi-subagents requirement and its two outcomes in the exit-code table, `The model dial on the other hosts`, the .gitignore block, per-agent set removal, `Degraded — no sub-agent spawn tool`, `The engineer level adapters`"
  - "factory.config.md and CLAUDE.md say the level adapters and role sets exist on every host"
affects: [47-13 consultant text (Workflow 19 named from WF17 step 7), 47-14 registration and census re-pins, 47-16..47-18 live runs (flip UNKNOWN - verify), 48 feature docs]

actuals:
  tokens: 19400
  tasks: 3
  commits: 3
plan_head_before: ee3d4b2077be5ba09963ba7c9f1bde2d8bf818c0
plan_head_after: fb952302e5cc5b19ec04f5b2e1ef47ea1e37c84e

tech-stack:
  added: []
  patterns:
    - "Kit rules name the condition (a sub-agent spawn tool exists), and host tool names live in one place, install/README.md"

key-files:
  created:
    - docs/audit/29-style-dispositions/47-12.md
  modified:
    - agent-factory/workflows/17-task-claim.md
    - agent-factory/roles/_role-switch-protocol.md
    - scripts/flow-guidance-text.test.ts
    - install/README.md
    - install/install.ts
    - install/install.js
    - install/claude-version-doctor.test.ts
    - install/host-tools.test.ts
    - scripts/tier-kit-text.test.ts
    - agent-factory/config/factory.config.md
    - CLAUDE.md

key-decisions:
  - "WF17 step 4 names only Claude Code's tool (`Agent`) and sends every other host's tool to install/README.md; the flow-guidance host-name test admits that one step-4 exception and still forbids any other host name in the rule sections"
  - "Session start step 3 also moved from the `Agent`-tool condition to the spawn-tool condition, though the plan named only Inputs and Keep capacity full, so no rule in WF17 stays host-shaped"
  - "Codex's sub-agent switch is stated as `UNKNOWN - verify`: CONTEXT D-24 names `agents.enabled`, the cited config reference names `features.multi_agent`; the README names both rather than picking one"
  - "The models.hosts paragraph is a new `### The model dial on the other hosts` section after the Pi section, host-neutral, pointing at the factory.config.md sub-fields and the subagent.frontmatter.md scope authority"
  - "The renamed README heading is named by install.ts's doctor advisory, so install.ts (and install.js) changed in the same commit"

requirements-completed: []

coverage:
  - id: D1
    description: "WF17 spawn-or-switch for every host, D-21 bullet, lens completion; protocol scope"
    requirement: HOST-05
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts (203 passed, incl. the new 47-12 case)"
        status: pass
      - kind: command
        ref: "check:imperative-lexicon, check-kit-refs, check-diff-disposition (0 findings over 35/35), check:role-rules, check-foundation-guards: all ALL CHECKS PASSED"
        status: pass
    human_judgment: false
  - id: D2
    description: "install/README.md per-host sets with UNKNOWN - verify, Codex gap, Pi requirement, gitignore block, models.hosts, §6"
    requirement: HOST-06
    verification:
      - kind: unit
        ref: "scripts/tier-kit-text.test.ts, install/host-entry-docs.test.ts, install/closing-claims.test.ts, install/opencode-permission.test.ts, install/claude-version-doctor.test.ts: pass"
        status: pass
      - kind: command
        ref: "check-banned-claims, check-kit-refs, check-foundation-guards, check-public-docs-vocabulary, check-claim-anchors: ALL CHECKS PASSED; freshness 105 outputs fresh; tsc --noEmit ok"
        status: pass
    human_judgment: false
  - id: D3
    description: "CLAUDE.md stack notes name each host's set and the pi-subagents requirement"
    requirement: HOST-04
    verification:
      - kind: command
        ref: "grep -c \"spawnable-subagent model\" CLAUDE.md = 0; grep -c pi-subagents CLAUDE.md = 2; check:banned-claims pass"
        status: pass
    human_judgment: false
  - id: D4
    description: "Whether the guide reads well and claims nothing beyond the registry and the cited vendor pages"
    verification: []
    human_judgment: true
    rationale: "Wording adequacy and the Codex switch-key question are reader and live-run judgments"

duration: 20min
completed: 2026-12-03
---

# Phase 47 Plan 12: Spawn-or-switch on every host, and the install guide's host facts Summary

**Workflow 17 and the role-switch protocol now give one rule for every host (spawn with the host's sub-agent tool, else switch roles), and install/README.md tells a user what each host's role sub-agent set is, what Codex cannot enforce, what Pi needs, and that every non-Claude spawn path is `UNKNOWN - verify: no live run`.**

## Performance

- **Duration:** about 20 min of edits and commits (13:48Z to 14:08Z), plus a long background test run
- **Tasks:** 3
- **Files modified:** 12 (1 created)

## Accomplishments

- **Workflow 17.**
  - Step 4 spawns with the host's sub-agent tool where one exists. It names `Agent` for Claude Code and points to `install/README.md` for the other hosts' tools. It keeps "non-fork sub-agent" scoped to Claude Code and otherwise switches role per the protocol.
  - `## Inputs required`, `## Keep capacity full` and `## Session start` step 3 now turn on "a sub-agent spawn tool" (D-24).
  - `## Platform depth and width` gains one bullet: off Claude Code there is no nesting and no synchronous return, only the Orchestrator spawns, OpenCode and Pi run sub-agents in the background, and results are read from `done/` and the shared context (D-21).
  - Step 7 says a consultant lens task completes on its lens thread per Workflow 19 (D-28).
- **`_role-switch-protocol.md`.** The five hosts are no longer named as non-spawning. Sequential role-load is the only mode where no spawn tool exists: sub-agents off, the minimal install, or an older host version.
- **Disposition file.** `docs/audit/29-style-dispositions/47-12.md` has 12 rows. The gate reported 12 findings, then 0. No `## Stop conditions` or `## Commit` clause changed.
- **install/README.md, host sections.** Each non-Claude "Using grugops on" section now says what install writes for that host's role sub-agents, the spawn tool, the role-switch fallback and `UNKNOWN - verify: no live run`.
  - **Codex:** the tool-limit gap, and the git host as the hard floor (D-23).
  - **Antigravity:** the folder layout and `mainAgent: false`. Web reading there is `UNKNOWN - verify`.
  - **OpenCode:** `mode: subagent` and the deny rules. The launch agent may spawn only `grugops-*` agents, and sub-agents run in the background. The stale "a `description` and `mode: primary`" sentence is fixed (47-10 deferred item 1).
  - **Copilot:** `user-invocable: false` and no `agent` tool on role files.
  - **Pi:** the `pi-subagents` requirement, where install looks (including `PI_CODING_AGENT_DIR`), the quoted refusal, the remedy, the review-the-source note, the Pi 1.2.0 floor, project trust, the exit 1 and exit 3 outcomes, and two `UNKNOWN - verify` items (`.agents/**/*.md` discovery and web tools) (D-25).
- **install/README.md, other sections.**
  - The exit-code rows `1` and `3` carry the two Pi outcomes.
  - New `### The model dial on the other hosts` section: `models.hosts`, and no reasoning effort written off Claude Code (D-33).
  - "What the installer touches" gains the `.gitignore` threads block, with its exact three lines, how it is shared and how uninstall reverses it, plus each host's sub-agent directory.
  - Undo gains per-agent removal of a host's set.
  - §6 has `### Degraded — no sub-agent spawn tool` (three cases) and `### The engineer level adapters`, which says every host's set carries the level adapters.
- **factory.config.md.** The `**The level adapters on the other hosts.**` paragraph replaces "exist on Claude Code only". Off Claude Code the level's model comes only from `models.hosts`, and with no map the adapter inherits the session's model.
- **CLAUDE.md.**
  - § Stack Patterns now says the five hosts get generated role sets, names their spawn tools, says each path is `UNKNOWN - verify` until a live run, and keeps the role switch as the fallback.
  - The § 6 host table names each host's set. The Codex row states the tool-limit gap, and the Pi row says `install --pi` requires `pi-subagents` and never installs it.
  - The GSD sections and the start-here line are unchanged.

## Task Commits

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 (tracer) | WF17 and the protocol: spawn-or-switch for every host | 2ac191be | agent-factory/workflows/17-task-claim.md, agent-factory/roles/_role-switch-protocol.md, docs/audit/29-style-dispositions/47-12.md, scripts/flow-guidance-text.test.ts |
| 2 | The install guide's host sets, gaps and requirements | 6fd5aeee | install/README.md, install/install.ts, install/install.js, install/claude-version-doctor.test.ts, install/host-tools.test.ts, scripts/tier-kit-text.test.ts, agent-factory/config/factory.config.md |
| 3 | CLAUDE.md stack notes | fb952302 | CLAUDE.md |

Tracer gate: after Task 1, its verify ran again end to end (lexicon, kit-refs, diff-disposition, role-rules, foundation guards all ALL CHECKS PASSED) before Task 2 started.

## Verification

- Acceptance greps:

  | Check | Result |
  | --- | --- |
  | `install/README.md` in WF17 | 1 (in step 4) |
  | `(Codex, Antigravity, OpenCode, Copilot, Pi) it is the only mode` in the protocol | 0 |
  | `lens thread` in WF17 | 1 |
  | `pi install npm:pi-subagents` in README | 3 |
  | `### The engineer level adapters (Claude Code only)` | 0 |
  | `cannot restrict tools` | 1 |
  | `session still loads roles one at a time` | 0 |
  | `spawnable-subagent model` in CLAUDE.md | 0 |
  | `pi-subagents` in CLAUDE.md | 2 |
- Gates: `check:imperative-lexicon`, `check-kit-refs`, `check-diff-disposition` (0 findings over 35/35), `check:role-rules`, `check-foundation-guards`, `check-banned-claims`, `check-public-docs-vocabulary`, `check-claim-anchors`, `check-story-docs` and `check-residual-citations` all exit 0 with ALL CHECKS PASSED. `node scripts/freshness.js`: 105 outputs fresh. `tsc --noEmit` passes.
- The plan's named tests (tier-kit-text, host-tools-prose, host-entry-docs, closing-claims, message-references, opencode-permission), plus claude-version-doctor, host-tools and flow-guidance-text, pass except the census pins listed below.
- A broader run of the 45 test files that read install/README.md or factory.config.md gave 4834 passed, 20 failed and 2 skipped. Every failure is listed below and none comes from this plan. Three files that are not on the expected list were run again at this plan's `plan_head_before` in a scratch worktree, and gave the same 6 failures there.

## Expected reds (for plan 47-14); none moved or added by this plan

This plan moved no count pin or census row. The install.ts edit changes the text of one string (the doctor advisory names the renamed README heading). The MSG-1 (c)/(f) unclassified rows and counts are byte-identical to 47-11's list: 34 -> 35 builder rows, 69 -> 72 binary fragments, the `re-run install.js`, Pi refusal and `this set was written` rows.

Red before this plan and still red, unchanged:
- `install/message-references.test.ts` MSG-1 (c) x3 and (f): 47-09 and 47-11 rows, as 47-11 lists them.
- `install/host-tools.test.ts` write-owner census: `refreshable@doctorThreadsIgnore` (47-09).
- `install/install.test.ts`: "a never-installed target is changed by zero bytes" (`.gitignore`, 22 -> 23), and "the temp-mirror disclaimer has ONE authority" (3 -> 4, 47-11).
- `install/host-tools-prose.test.ts` TypeScript arm: six Rule A and Rule B findings in comments 47-10 added (see deferred-items.md "Found by 47-12" item 1).
- `install/installer-special-files.test.ts` READ_PATHS: 85 -> 86 (measured red at plan_head_before).
- `scripts/uat-gate-exit-contract.test.ts`, four cases: `install/host-entries.test.ts:832` spawns `mkfifo` (47-11; measured red at plan_head_before).
- `scripts/context-io.test.ts` 31-37 WR-36 route 0, and `scripts/floor-invariance.test.ts` K9 and closure cardinality: hook-manifest-driven.
- `scripts/catalog-freshness.test.ts` x2 and `scripts/generate-catalog.test.ts` x2: catalog freshness, waiting for regeneration in 47-14.

## Deviations from Plan

### Auto-fixed Issues

1. **[Rule 1 - Bug] The renamed README heading is quoted by install.ts.**
   - Found during: Task 2.
   - Issue: `install/install.ts` prints a doctor advisory that names `install/README.md "The engineer level adapters (Claude Code only)"`. Renaming the heading would leave the message pointing at a heading that no longer exists.
   - Fix: the message now names `"The engineer level adapters"`. install.js was rebuilt, and freshness reports 105 fresh.
   - Files: install/install.ts, install/install.js, install/claude-version-doctor.test.ts. Commit: 6fd5aeee.
2. **[Rule 3 - Blocking] Tests pinned the old wording.**
   - `scripts/flow-guidance-text.test.ts` pinned the old `Agent`-tool sentences, and its host-name test forbade any host in `## Steps`. The pins now hold the new sentences. The host test allows only step 4's Claude Code naming and still forbids every other host there. One new case pins step 4, the D-21 bullet and the lens line. (2ac191be)
   - `install/host-tools.test.ts` read the § 6 "Degraded" section by its old heading. (6fd5aeee)
3. **Scope additions inside the plan's files.**
   - WF17 `## Session start` step 3 also had the `Agent`-tool condition and now uses the spawn-tool condition. Its disposition row says why.
   - The Pi "What grugops does not write" bullet said install "adds two files under `.pi/`". It now says "Besides the role sub-agent set below".
4. **Codex switch key.** The plan says sub-agents are off when `agents.enabled` is false. The cited config reference and `install/host-tools.ts` name `features.multi_agent`. The README names both and marks the key as `UNKNOWN - verify`, so it does not pick one without a source (deferred-items.md "Found by 47-12" item 2).

### Left logged, not fixed

- 47-08 item 1 is still open: the "non-spawning" paragraphs in adapters.md and usage.md are outside this plan's file list, and usage.md is claim-anchored.
- The § 6 lead in install/README.md still says the tier comes from sensing the `Agent` tool. It matches the coordinator tier text that this plan does not own.

## Requirements

HOST-05, HOST-06, HOST-02 and HOST-04 are not marked Complete in REQUIREMENTS.md, because later plans in this phase (47-14 and 47-16 to 47-18) still declare them.

## Known Stubs

None. Every `UNKNOWN - verify` added here is a deliberate marker for a live run that has not happened (D-26), not a stub. Plans 47-16 to 47-18 resolve them.

## Threat Flags

None. The plan adds no endpoint, auth path or schema; T-47-32 to T-47-34 are mitigated in the text as the register says.

## Self-Check: PASSED

- Files: docs/audit/29-style-dispositions/47-12.md exists; all modified files committed.
- Commits: 2ac191be, 6fd5aeee, fb952302 are ancestors of HEAD.
