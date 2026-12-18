---
status: testing
phase: 49-safe-runs-recovery-and-claim-check
source: [49-VERIFICATION.md]
started: 2026-12-18T13:34:22Z
updated: 2026-12-18T13:34:22Z
---

## Current Test

number: 1
name: Start a real host session (Claude Code first) in a repository with a dead agent's leftovers: a stale claim whose process is gone, an uncommitted edit, a leftover agent worktree. Watch the Orchestrator follow Workflow 17 session-start steps 2 to 6.
expected: |
  It runs the sweep, runs `recover.js salvage` for each `dead` or `reclaimed` line, records an unverified `observation` note naming the branch, offers the worktrees once with the fingerprint, asks the human before any removal, and adopts before each re-spawn.
awaiting: user response

## Tests

### 1. Start a real host session (Claude Code first) in a repository with a dead agent's leftovers: a stale claim whose process is gone, an uncommitted edit, a leftover agent worktree. Watch the Orchestrator follow Workflow 17 session-start steps 2 to 6.
expected: It runs the sweep, runs `recover.js salvage` for each `dead` or `reclaimed` line, records an unverified `observation` note naming the branch, offers the worktrees once with the fingerprint, asks the human before any removal, and adopts before each re-spawn.
result: [pending]

### 2. Run `node tools/grugops/run-bounded.js --time 3 -- <command that spawns children>` on macOS and on Windows (PowerShell), and stop a whole tree.
expected: The whole process tree is gone at the limit, exit 124, last stderr line `stopped at time limit`.
result: [pending]

### 3. Try each start method in docs/usage.md `Keep the Orchestrator running when a command runs out of memory` against a real out-of-memory kill of a child.
expected: The Orchestrator survives the child's kill with the method applied.
result: [pending]

### 4. On Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi, check whether a shell command can see a process id for its session.
expected: A claim records a usable `pid`, so the sweep can class a leftover claim `dead` there.
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
