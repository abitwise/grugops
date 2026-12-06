---
phase: 47
review: 47-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: open
    title: "A lens task becomes permanently un-completable after a stale sweep re-claims it"
  - id: WR-01
    severity: warning
    disposition: open
    title: "`hostSpawnFindings` misses Copilot's wildcard tool grant, so the \"fail closed\" guard passes a file that can spawn"
  - id: WR-02
    severity: warning
    disposition: open
    title: "Workflow 19 tells a lens to write its answer with `--body-file`, but the consultant role has no file-write capability and forbids other shell use"
  - id: WR-03
    severity: warning
    disposition: open
    title: "The config reference says lens adapter stems in `models.roles` are refused, and does not document the lens precedence rule"
  - id: WR-04
    severity: warning
    disposition: open
    title: "`docs/usage.md` still says roles load one at a time on every non-Claude host, contradicting its own dispatch table"
  - id: WR-05
    severity: warning
    disposition: open
    title: "Install's Pi package check recognizes only `npm:pi-subagents` sources, and a named Pi install is then refused with no override"
  - id: IN-01
    severity: info
    disposition: open
    title: "Several new or edited texts still call every non-Claude spawn path `UNKNOWN - verify` after four were verified live"
  - id: IN-02
    severity: info
    disposition: open
    title: "Retiring a stale Antigravity role file leaves its empty `grugops-<name>/` folder behind"
  - id: IN-03
    severity: info
    disposition: open
    title: "The lens `not-done` line gives a short path and no reason; the `else` branch is mis-indented"
  - id: IN-04
    severity: info
    disposition: open
    title: "Workflow 19 panel step 11 (\"Read only your own subtask and the routing observation\") contradicts step 9"
  - id: IN-05
    severity: info
    disposition: accepted
    title: "The threads ignore rule is matched only by exact text, so equivalent user rules still get a block and a doctor WARN"
---

# Phase 47 — code review disposition

Every finding starts `open`. The phase-47 gap plans (`/gsd-plan-phase 47 --gaps`) decide each one; this file records what happened to it.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-05 | info | accepted | The exact-text match is install's contract for its own rule; judging whether another `.gitignore` line covers the threads folder would need gitignore's full matching rules (negation, anchors, order), and a wrong guess would drop the block where it is needed; the extra block is harmless and the doctor line says what it checks; accepted by Olger, 2026-12-06 (47-27 Task 1 reply, verbatim: "IN-05: accept; keep — Olger") |
