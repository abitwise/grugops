---
kind: protocol
tier: core
---
# Role-switch protocol

This file is the single source for how a role activates. Every entry point names it by path; nobody else copies the steps.

The default is one context window with sequential role-load: the Orchestrator loads each role's file into the same window in turn. Where no sub-agent spawn tool exists (sub-agents switched off, the minimal markdown install, an older host version), it is the only mode. Where a spawn tool exists, the Orchestrator spawns role agents instead (Workflow 17 step 4). On Claude Code it is the coordinator, the orchestrator adapter with `coordinator: true`. They get the same roles, the same shared context and the same gates; only the dispatch differs. The steps below are the same in both modes.

## The 5 steps

When a role activates, run these five steps in order.

1. Print `▶ entering <ROLE>` so the window shows which role holds the work.
2. Read the role's file, `agent-factory/roles/<role>.md`, plus the shared verified context it needs.
   Pull that context on demand per Workflow 16 (`agent-factory/workflows/16-context-read-write.md`).
   Use a skill the role names only when the host lists it. A listed `<plugin>:<name>` counts as `<name>`. Otherwise take the role's fallback at once. Never search the disk for a skill. `AGENTS.md` says which rules win over a skill.
   Read nothing else: no other role's scratch, no scrolling back through the conversation.
3. Drop the instructions and scratch context of the role that ran before.
4. Do the one job; publish its output as typed notes per Workflow 16.
   Publish decisions as `decision` notes, and risks as `finding` or `observation`.
   Publish deliverables as `artifact-ref` where step 3 of Workflow 16 admits one, and otherwise as an `observation` carrying their refs.
   Each note carries the trace ids in its `refs` field. Publish several one-kind notes, never one large packet.
   Write each note with `node tools/grugops/note.js add`, per step 3 of Workflow 16.
   The Orchestrator already claimed queued work per Workflow 17 (`agent-factory/workflows/17-task-claim.md`), in this role's adapter name.
   When the work was queued, run `node tools/grugops/claim.js done <task>` once its notes are published. Workflows 16 and 17 hold the mechanics.
5. Print `■ exiting <ROLE>`; control returns to the Orchestrator.
   The Orchestrator reads the role's published notes, never its running chatter.

## The invariant

A role's only memory of earlier roles is the shared verified context, read per Workflow 16, never the running conversation. If a fact is not published as a note, the next role does not know it. Each role starts from the verified context, so one role's scratch never leaks into the next, even in one window.

Only the coordinator spawns, and only on Claude Code. In either mode the invariant holds: drop prior context, and treat the shared verified context as the only memory.

## Bounded runs and hand-back

Run every probe, fuzzer, stress loop, benchmark or one-off script through `node tools/grugops/run-bounded.js -- <command> [args]`.
Route any command likely to outlast the host's tool timeout the same way. Gate commands keep their own runner.
Pass `--time <seconds>` or `--memory <size>` only to ask for other limits, never above the ceilings.
Read its first line for the limits that applied. Its last line tells a limit (`stopped at ...`) from the command's own exit code (`finished with exit ...`).
On a `left running:` line, stop nothing it names, even before a hand-back: the Orchestrator decides. Publish an `observation` note per Workflow 16. Open its body with `left-running: <task-id>`, then copy the whole line, and say it in the hand-back.
If `tools/grugops/run-bounded.js` is absent, do not run the probe, and name the scripted install in the hand-back.

Stop only what you started, by its process id, never by its name.
Before every hand-back, stop each background command you started. Say in the hand-back which you stopped, or that you started none.

When a task or environment problem stops the work, publish an `observation` note per Workflow 16.
Open its body with `problem-report: task: <one line>` or `problem-report: environment: <one line>`.
Then say what you tried and what a human needs to decide. Leave secrets and credentials out.
Do not run `claim.js done` for a task the problem stopped.
