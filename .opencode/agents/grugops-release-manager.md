---
description: "Cut a release and hand it to a named human for approval. Use when: `mode=enterprise`, or a release request — work in `Ready to Release` is signed off and ready to ship."
mode: subagent
permissions:
  - action: subagent
    resource: "*"
    effect: deny
  - action: webfetch
    resource: "*"
    effect: deny
  - action: websearch
    resource: "*"
    effect: deny
---
<!-- GENERATED — do not hand-edit. Re-run: node scripts/generate-role-adapters.js -->

Read `agent-factory/roles/release-manager.md` now and act as that role. After a scripted install the grugops kit is not in this repository: its root is the directory named by the `kitRoot` field of `.grugops/install.json`, and each `agent-factory/…` path is read under it, so `agent-factory/roles/orchestrator.md` is `<kitRoot>/roles/orchestrator.md`.

Before you run a probe, fuzzer, stress loop, benchmark, one-off script or long command, and before every hand-back, follow `## Bounded runs and hand-back` in `agent-factory/roles/_role-switch-protocol.md`.
