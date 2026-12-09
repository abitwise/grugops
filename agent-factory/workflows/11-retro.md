---
kind: workflow
order: 11
cadence: both
---
# Workflow: Retro

## When to use
Run this to learn from the metrics and improve the factory itself. It applies to **both** cadences — at the end of a sprint in scrum, and monthly (light) in kanban. The Orchestrator selects when it fires, based on `config.cadence` and `mode`. grug look at numbers, not vibes — find the waste, fix the factory. The flow: `memory-bank/plans/metrics.md` + board history -> Factory Coach -> the top 1–3 wastes recorded as verified context -> 1–3 improvement tickets tagged `factory`.

## Agents involved
- Factory Coach — reads the metrics and runs the retro from the values, not opinion. Factory Coach names the top wastes, records the retro notes, and creates the improvement tickets for the factory itself.

The Factory Coach reads the shared verified context before it works. The Factory Coach records its results as typed notes (decision / finding / artifact-ref, with trace ids on refs) per `agent-factory/workflows/16-context-read-write.md`. Roles activate via the role-switch protocol (`agent-factory/roles/_role-switch-protocol.md`): one window, drop prior context; the shared verified context is the memory.

## Inputs required
- `memory-bank/plans/metrics.md` — the delivery metrics the retro acts on (the frozen 9, e.g. `Throughput`, `Cycle time`, `Rework rate`).
- The board history on `memory-bank/plans/board.md` — where flow stalled, what sat blocked, what was reworked.
- `.grugops/factory.config.json` for `mode` (the retro is light in lean) and `cadence`.

## Steps
1. Read `memory-bank/plans/metrics.md` and the board history (Factory Coach) — run the retro from the values, not the vibes.
2. Identify the top 1–3 wastes — rework, escaped defects, slow gates, or where flow stalled. Tie each waste to a metric value.
3. Record the retro as typed notes per Workflow 16. The notes hold the metrics snapshot, the top wastes, and Keep / Stop / Start. The snapshot cites the frozen `memory-bank/plans/metrics.md` names.
4. Create 1–3 improvement tickets for the factory itself, written to `memory-bank/plans/tickets/` and tagged `factory`. Tie each one to a waste the data showed.

## Board moves
None — the Factory Coach causes no column transition of its own on `memory-bank/plans/board.md`. The improvement tickets it creates enter the `Backlog` like any other captured work, to be refined and pulled later.

## Trace updates
The Factory Coach publishes each `factory`-tagged improvement ticket ID as a ref on a retro note per Workflow 16. That note also names the metric or waste that prompted the ticket. The next trace render turns those refs into each ticket's trace file and index line. Each factory improvement then traces back to its waste.

## Metrics emitted
The retro reads `memory-bank/plans/metrics.md` rather than closing work. It surfaces a subset of the frozen 9 to ground its findings — for example `Throughput`, `Cycle time`, and `Rework rate`. Report the values exactly as they stand; never fake a count or a trend, and do not invent a metric.

## Stop conditions
- There is not enough metric history to identify a real waste — record that as a typed note per Workflow 16. Defer the finding. Do not invent waste the data does not show or gold-plate the factory.

## Done condition
The retro is recorded as typed notes per Workflow 16 — the metrics snapshot, the top 1–3 wastes, and Keep / Stop / Start. 1–3 improvement tickets tagged `factory` are created in `memory-bank/plans/tickets/`. Every finding cites a value in `memory-bank/plans/metrics.md`; in lean mode the retro is kept light.

## Commit
Commit the artifacts this workflow wrote per `agent-factory/_commit-convention.md` — branch guard first (never a protected branch; switch to `grugops/retro-<id>`), then `type(scope): summary`. The artifacts are the retro notes recorded per Workflow 16, the `factory`-tagged improvement tickets and the rendered trace files. This workflow never merges and never deploys.
