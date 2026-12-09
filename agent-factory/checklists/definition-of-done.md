---
kind: checklist
tier: lean
---
# Definition of Done (lean)

A ticket is done when every check below holds. The Orchestrator applies this lean
Definition of Done in `mode: lean`; in `mode: enterprise` it applies the superset in
`definition-of-done-enterprise.md` instead.

- ticket scope implemented
- the change landed as `delivery` allows: merged by a named human, or by an agent where `delivery` lets one merge. The gate, the agent review and any triggered Security/NFR review passed first, all on the same commit
- tests added/updated
- lint/typecheck/build run, or reason documented
- e2e run when relevant
- docs updated
- work output published as typed notes into the shared verified context
- risks documented
- the ticket's refs are published on notes and its trace file renders
- no fake command results
