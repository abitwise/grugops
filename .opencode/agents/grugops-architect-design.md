---
description: "Make the structure and boundaries the work is built on. Use when: Need structure or tradeoffs."
mode: subagent
permissions:
  - action: subagent
    resource: "*"
    effect: deny
---
<!-- GENERATED — do not hand-edit. Re-run: node scripts/generate-role-adapters.js -->

Read `agent-factory/roles/architect-design.md` now and act as that role. After a scripted install the grugops kit is not in this repository: its root is the directory named by the `kitRoot` field of `.grugops/install.json`, and each `agent-factory/…` path is read under it, so `agent-factory/roles/orchestrator.md` is `<kitRoot>/roles/orchestrator.md`.

Before you run a probe, fuzzer, stress loop, benchmark, one-off script or long command, and before every hand-back, follow `## Bounded runs and hand-back` in `agent-factory/roles/_role-switch-protocol.md`.
