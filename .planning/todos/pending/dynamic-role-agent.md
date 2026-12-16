---
title: Explore a dynamic role agent the Orchestrator writes for out-of-the-ordinary work
created: 2026-12-15
severity: low
area: agent-factory/roles/orchestrator.md, install/host-tools.ts (sub-agent sets), agent-factory/roles/consultant.md
found_during: phase 48 close; the maintainer's request
audit_acknowledged:
  milestone: v3.1
  at: 2026-12-15
resolves_phase: 53
---

## The idea (the maintainer's words)

"dynamic role agent that solves out of the box things instead of generic subagent - if it gives any benefit. Basically orchestrator generates role and task for it and it verifies it's own work or orchestrator spawns verifier also."

## First question: does it give any benefit?

Before building, compare with what exists: the fixed role set, the consultant's `dynamic` lens (Phase 47), and the generic sub-agent a host spawns when no role fits. Name a few real requests no current role covers, and check whether a written-on-the-fly role does better than a generic sub-agent on them.

## If yes, things to settle

- Where the generated role text lives and whether it is kept (single-source rule: role text lives once).
- How it is bounded: tools, limits, and the floors every role honors (git host floor, no production deploy without a named human, no fabrication).
- Verification: the agent checks its own work, or the Orchestrator spawns a separate verifier (preferred where the work is risky).
- How it shows on the board and in the trace.
