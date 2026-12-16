---
title: Run a harness audit for improvement ideas
created: 2026-12-15
severity: low
area: agent-factory/ (roles, workflows), AGENTS.md, install/ (adapters)
found_during: phase 48 close; the maintainer's request
audit_acknowledged:
  milestone: v3.1
  at: 2026-12-15
resolves_phase: 53
---

## What

Run the harness audit (`/claude-api harness-audit`) on grugops to find improvement ideas, following https://claude.dev/blog/unhobbling-agent-harnesses/#applying-this-guidance (not yet read; what it recommends is `UNKNOWN - verify`).

Turn each finding worth doing into its own todo or a phase item; record the ones not taken with the reason.
