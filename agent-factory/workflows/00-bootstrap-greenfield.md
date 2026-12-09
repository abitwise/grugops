---
kind: workflow
order: 0
cadence: both
---
# Workflow: Bootstrap greenfield

## When to use
When you have a new idea and an empty (or near-empty) repo and want the factory to stand up the project plane from scratch. grug start with idea, not with bloat. Shape the idea, write the substrate, then cut the first safe tickets. The work flows idea -> Orchestrator -> Greenfield Mapper -> AGENTS.md Scribe -> BA/PM -> System Analyst -> Architect/Design -> initial tickets. Tell the Orchestrator: "Plan this idea as greenfield: `<idea>`. Record the product, system, and architecture work as verified context, draft epics, first tickets, and seed the board."

## Agents involved
- Greenfield Mapper — shapes the raw idea into a plan (`memory-bank/greenfield-plan.md`); no board move.
- AGENTS.md Scribe — writes the root `AGENTS.md` substrate; no board move.
- BA/PM — defines product, breaks the idea into epics, sizes and prioritizes the first tickets.
- System Analyst — clarifies behavior where the design is unclear.
- Architect/Design — sets the structure, records ADRs, seeds the NFR files and their index.

Each role reads the shared verified context before it works. Each role records its results as typed notes (decision / finding / artifact-ref, with trace ids on refs) per `agent-factory/workflows/16-context-read-write.md`. Roles activate via the role-switch protocol (`agent-factory/roles/_role-switch-protocol.md`): one window, drop prior context; the shared verified context is the memory.

## Inputs required
- A raw idea or business request — the thing to stand up.
- `.grugops/factory.config.json` for `mode` / `cadence` / `default_stack` (present after bootstrap; the kit ships it).
- An empty (or near-empty) repo and `memory-bank/00-index.md` for orientation.
- `upstream` in `.grugops/factory.config.json`; a source whose `owns.areas` lists `architecture` decides the stack items it names (Workflow 20).

## Steps
1. Read each stack or architecture decision of a source that owns `architecture`, through the reader, per Workflow 20 (Greenfield Mapper). Skip this step when no source owns `architecture`. Apply each decision over `default_stack` item by item. Upstream decides the items it names, and `default_stack` fills only the rest. Apply no decision that conflicts with a floor. Leave the conflicting decision's stack item `UNKNOWN - verify`, not filled from `default_stack`. Report each conflicting decision and its floor to the Orchestrator, which routes the conflict per Workflow 20. Record in `memory-bank/greenfield-plan.md` which source and pin gave each item.
2. Draft `memory-bank/greenfield-plan.md` from the raw idea (Greenfield Mapper) — the project plan of record. Leave `memory-bank/plans/initial-plan.md` a thin stub; the greenfield plan is the planning output.
3. Write the root `AGENTS.md` (AGENTS.md Scribe). Leave the command slots at `UNKNOWN - verify` — the Scribe fills them per-project once the real commands are confirmed. Never fabricate a command here.
4. Establish the product definition (BA/PM). Record the product decisions and findings as typed notes per `agent-factory/workflows/16-context-read-write.md`.
5. Split the idea into epics and features (BA/PM).
6. Write the first epics, features and tickets to `memory-bank/plans/epics/`, `memory-bank/plans/features/` and `memory-bank/plans/tickets/` (BA/PM).
7. Clarify the behavior where the design is unclear (System Analyst). Record the clarified behavior as typed notes per Workflow 16.
8. Set the structure (Architect/Design). Record the structural decisions as typed notes per Workflow 16, and the ADRs into `memory-bank/50-decisions/`.
9. Seed the NFRs (Architect/Design). Write each NFR as its own file under `memory-bank/plans/nfr/`. Add one index line for each file to `memory-bank/plans/nfr-catalog.md`, in the form its comment shows.
10. Seed `memory-bank/plans/board.md` with the standard columns and WIP limits.
11. Confirm `.grugops/factory.config.json` is present.
12. Confirm how finished work lands (Orchestrator). When `.grugops/factory.config.json` already has a `delivery` key, skip this step and never ask again. Otherwise ask the human once the question quoted below this step, and offer four answers. (1) A pull request a human merges, the default. (2) A pull request an agent merges, where the git host allows it. (3) A fast flow, where an agent merges into the local `target` branch. (4) Choose each `delivery` key in turn. After answer 3, ask only two more questions. Ask whether to push the target (`push_main`, default no) and which merge style to use (`merge_style`, default squash). Suggest the repository's default branch as `target`. The suggestion is the branch `git symbolic-ref --short refs/remotes/origin/HEAD` names, without its remote prefix. Without one, use the branch `git config init.defaultBranch` prints, else `main`. When the suggestion breaks the `target` rule in `factory.config.md`, tell the human. Then ask the human for a branch name that meets the rule. Each answer maps onto the keys in the config reference, `factory.config.md`. Answer 1 writes `flow: pr` with `merger: human`; answer 2 writes `flow: pr` with `merger: agent`. Answer 3 always pairs `flow: local-main` with `merger: agent`, because the validator refuses `local-main` with a human merger. No answer means the default, so write nothing. Write `delivery` only from a named human's answer. Later, change it only when a named human asks in the session and gives their name. Never write or loosen `delivery` on your own initiative. Record the old and new values in a `decision` note stamped `human:<name>`, per Workflow 16. Commit the configuration change with that note. Tell the human a looser `delivery` takes effect once its commit lands on `target`. After each write, tell the human to re-run the installer, so the Claude Code ask rules follow the setting.
   > How should finished work land?

## Board moves
On `memory-bank/plans/board.md`, seed the board with its columns and per-column WIP limits. BA/PM owns the `Backlog -> Ready` exit for the first epics. The System Analyst owns the `In Analysis` exit and Architect/Design owns the `In Design` exit as the first tickets walk the early columns.

## Trace updates
BA/PM publishes each first ticket's epic and feature ids as refs on a note per Workflow 16. Architect/Design publishes the ADR ids the same way. Each note names the ticket identifier among its refs. The next trace render turns those refs into each ticket's trace file and index line. Every first ticket then traces back to a product epic and an architecture decision.

## Metrics emitted
None beyond seeding. The board and metrics counters start empty; `memory-bank/plans/metrics.md` records `Throughput` and `Lead time` once real work begins.

## Stop conditions
- The idea is too vague to map — stop and request the missing clarity from the requester. Do not invent the user, the pain, or the value.
- An upstream stack decision conflicts with a floor — BA/PM files the request at step 6, per Workflow 20. Then stop for a named human before step 7.

## Done condition
The root `AGENTS.md`, the memory-bank, `memory-bank/greenfield-plan.md` and the first tickets all exist. The product, system and architecture work is recorded as typed notes in the shared verified context per Workflow 16. `memory-bank/plans/board.md` is seeded and `.grugops/factory.config.json` is present. The `AGENTS.md` command slots remain `UNKNOWN - verify` until verified per-project.

## Commit
Commit the artifacts this workflow wrote per `agent-factory/_commit-convention.md` — branch guard first (never a protected branch; switch to `grugops/bootstrap-greenfield-<id>`), then `type(scope): summary`. The artifacts are the seeded board, the first tickets, the context notes recorded per Workflow 16, the memory-bank and the rendered trace files. This workflow never merges and never deploys.
