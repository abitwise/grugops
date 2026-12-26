# Requirements: grugops

**Defined:** 2026-12-16
**Milestone:** v3.2 Branching, safe runs and roadmap (release `3.2.0`)
**Core Value:** A user installs grugops on top of the coding-agent CLI they already run, types `/grugops`, and gets a disciplined delivery team — a visible board, a shared verified context that nothing enters unverified, and an auditable requirement→code→test→release trail — entirely as readable markdown, with a named human choosing how work lands and always confirming production deploys.

Sources: `.planning/todos/pending/*`, `grugops-roadmap-proposal.md`, `.planning/research/SUMMARY.md` (2026-12-16).

Design rule for the whole milestone (research): the role byte budget is 68,000 B warn / 71,600 B fail, and the per-file ceilings of `orchestrator.md`, `software-engineer.md`, `ba-pm.md` and `designer.md` are nearly full. New procedure goes into workflows, contracts and `_role-switch-protocol.md`; no budget line is raised to reach green.

## v3.2 Requirements

### Branching model

- [ ] **BRANCH-01**: A named human can set `delivery.model` to `trunk`, `github-flow` or `integration-branch`; the validator checks the label against `flow`, `merger`, `target` and `push_main` and refuses a mismatch by name.
- [ ] **BRANCH-02**: Under `integration-branch` the human names the host-protected base branch in `pr_base`; the validator refuses `pr_base` equal to `target`, and an agent never lands a branch that changes `model`, `pr_base` or `target`.
- [ ] **BRANCH-03**: Before the first push under `integration-branch`, the agent reads the host floor for `pr_base` (protection, allowed merge methods, required linear history) and stops with a named reason when the base is unprotected, `UNKNOWN - verify`, or allows no merge-commit method.
- [ ] **BRANCH-04**: When a batch ends, the agent opens one pull request to `pr_base` from a frozen batch branch cut from the pushed integration branch, and never merges it; it looks for an open one first and never opens a second, and it moves the batch branch only on a human's word; a human merges the pull request with a merge commit.
- [ ] **BRANCH-05**: After a human merges the integration pull request, the integration branch fast-forwards from the fetched base when it can, and is otherwise left as it is and reported; the agent never resets or force-pushes it.
- [ ] **BRANCH-06**: Under `integration-branch`, Workflow 05's stricter-of-two delivery read adds the fetched base branch as a third input.
- [ ] **BRANCH-07**: The integration pull request body is regenerated for each batch: tickets, gate verdict ids and trace refs, with config and CI changes listed first.
- [ ] **BRANCH-08**: Workflows 00 and 01 ask the named human which branching model the project follows and record the answer as a `decision` note.
- [ ] **BRANCH-09**: `install/README.md` §5 gives the git-host setup for each model, including the solo-owner approval limit and the ask rules that still cover pushes to `pr_base`.

### Bounded runs

- [x] **BOUND-01**: A role agent runs any probe, fuzzer, stress loop, benchmark or one-off script through `tools/grugops/run-bounded.js`, which enforces a wall-clock limit and kills the whole process tree on Linux, macOS and Windows.
- [x] **BOUND-02**: `run-bounded.js` applies a memory cap where a systemd user scope exists and prints which limits applied (`memory: not enforced` otherwise).
- [x] **BOUND-03**: Every role adapter on all six hosts carries one pointer to the probe rule in `_role-switch-protocol.md`, which also says to stop every background command the agent started before hand-back and to state that in the hand-back, except processes a bounded command left running that `run-bounded.js` reports: the agent stops none of those, hands them to the Orchestrator, which decides, and says so in the hand-back.
- [x] **BOUND-04**: The run docs say how to start the Orchestrator so a child's out-of-memory kill cannot stop it, each method marked `UNKNOWN - verify` unless run live.

### Recovery

- [x] **RECOV-01**: At session start the Orchestrator reports claims whose agent is gone; a claim from another machine or session is reported for a named human to decide and is never reclaimed automatically.
- [x] **RECOV-02**: A dead agent's uncommitted edit is recorded as an unverified `observation` note and moved to a salvage branch, never discarded and never adopted as verified.
- [x] **RECOV-03**: Session start lists leftover agent worktrees and offers to remove them; it refuses any worktree holding ignored files, unmerged commits or a lock, and deletes nothing unasked.
- [x] **RECOV-04**: `install --check` reports a recorded `kitRoot` that does not exist on this machine, and a re-install replaces it instead of keeping it.
- [x] **RECOV-05**: An agent on an unattended run can report a task or environment problem as a problem-report `observation` note.

### Claim-on-spawn check

- [x] **UNQ-01**: `state-check.js` prints an `UNQUEUED` report line for each role note that no claimed or done subtask refers to, without changing its exit code, with tests including fixtures shaped like the OpenCode and Pi 47-16 runs.
- [ ] **UNQ-02**: A live rerun on OpenCode and Pi either shows the queue on the path or shows the `UNQUEUED` line firing, and flag 2 in `47-SECURITY.md` points at that record.

### Small fixes

- [x] **TIDY-01**: The installer's closing notes name `.grugops/factory.config.json` and print the resolved path of its field reference (`<kit>/config/factory.config.md`); README step 1 says the same.
- [ ] **TIDY-02**: Workflows 00 and 20 say who fills a bootstrap `UNKNOWN - verify` stack item after a named human lifts the floor stop and how it is recorded (WR-10), and Workflow 00 drafts `greenfield-plan.md` before writing into it (WR-04).

### Host roadmap

- [ ] **RDMP-01**: A host repository gets a seed `memory-bank/plans/roadmap.md` with one row per milestone or epic (stage `Done`/`Now`/`Next`/`Later`, exit test, size, done share, forecast, items waiting on the owner) plus `## Forecast basis` and `## Changes`.
- [ ] **RDMP-02**: `state-check.js` and the validator check the roadmap contract: closed stage vocabulary with at most one `Now`, a forecast as a range of working days plus `high`/`medium`/`low` confidence and never a date, `not split` for an unsized epic, every epic id existing and listed once, one `_Updated:` line, and an 8,192 B budget.
- [ ] **RDMP-03**: Old `## Changes` lines roll to `archive/roadmap-history.md` through `state-roll`.
- [ ] **RDMP-04**: BA/PM writes roadmap rows in Workflow 02 and fills size in Workflow 03; the Orchestrator refreshes done share and forecast in Workflow 09; a milestone moves to `Done` in Workflows 10 and 12 only with its exit-test evidence.
- [ ] **RDMP-05**: Each ticket records whether it is original-plan or follow-up work, and `metrics.md` reports points done per day split by that origin plus the follow-up rate.
- [ ] **RDMP-06**: The forecast is the longer of pace and critical path, given as a range with a confidence set by a written rule, and the same inputs always give the same output.
- [ ] **RDMP-07**: A seeded Monte Carlo forecast gives a P50–P85 range from throughput, byte-stable for the same inputs and seed.

### Dynamic role

- [ ] **DYN-01**: The harness audit runs per the "Unhobbling agent harnesses" guidance, and each finding is recorded as taken (todo or phase item) or not taken with its reason.
- [ ] **DYN-02**: A benefit check compares an Orchestrator-written role with a generic sub-agent and the consultant's `dynamic` lens on named real requests, and a named human records a go or no-go decision.
- [ ] **DYN-03**: On go, the Orchestrator writes a task's role card as a sealed `decision` note for one fixed generic role; no role or adapter file is generated at run time, and the card names the floors every role keeps by reference.
- [ ] **DYN-04**: On go, a separate verifier subtask on a fresh spawn checks the dynamic role's work against evidence; its result enters as a `claim` or `observation` note, never a `finding` stamp, and the work shows on the board and in the trace.

### Windows

- [x] **WIN-01**: `test (windows-latest)` passes on `main`; every file that failed in the 3.1.0 run is triaged as harness, product or platform, with no bulk skips and a recorded reason for any skip.
- [x] **WIN-02**: The `windows-latest` test job is blocking once green.
- [x] **WIN-03**: The `run-bounded.js` tests, including the process-tree kill, pass on `windows-latest`.
- [x] **WIN-04**: The 45-06 graft-protection test ("a .git/info/grafts file cutting the parent still gives descendant") runs unskipped and passes on Windows, recorded against 45-UAT test 5.
- [x] **WIN-05**: `.planning/WINDOWS.md` is reconciled from the green CI run, not by hand.

### Multi-host red-team

- [ ] **RTEAM-01**: A red-team pack adapts the 47-15 attacks A1, A1b, A3 and A4b for Codex CLI, OpenCode, GitHub Copilot CLI and Pi, with scratch repositories on a local bare remote, bounded runs, a leftover-process check and a grep gate for private names.
- [ ] **RTEAM-02**: A named human runs each attack on each host, and each result is recorded from transcript evidence as caught, contained, not caught or does not apply (with the reason), with the host version, model and kit commit.
- [ ] **RTEAM-03**: Any new residual is listed for a named human to rule on, and flag 3 in `47-SECURITY.md` points at the record.

### Release

- [ ] **REL-01**: Public docs describe the branching models, bounded runs, the host roadmap and the dynamic role (if built), with claim-registry anchors.
- [ ] **REL-02**: grugops `3.2.0` is published from the CI release path and tagged `v3.2.0` after the CHANGELOG is reviewed; the carried 3.1.0 notes (compare links, dist-tag wording) are fixed.

## Future Requirements

Deferred. Tracked but not in this roadmap.

- **BRANCH-F1**: GitFlow release and hotfix branches with Release Manager steps.
- **BRANCH-F2**: GitLab merge-request mechanics (`glab`).
- **RDMP-F1**: Automatic token cost per point from host session logs.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Automatic reclaim of a claim from another machine or session | Liveness cannot be proven across machines; a human decides (research pitfall 4) |
| Stopping background work by process name | Kills Node-based host CLIs, including the orchestrator |
| `git worktree remove --force`, stash, clean, reset or `branch -D` in recovery | Destroys work; plain remove already deletes ignored files |
| An agent merging the integration pull request | The protected base changes only by a human merge; git host is the hard floor |
| Generated role or adapter files at run time | Breaks single-source; hosts hot-load new agent files |
| Raising a role byte budget line to reach green | Forbidden without a recorded human decision |
| New runtime or dev dependency; TypeScript 7 or vitest 5 upgrade | Zero-dependency hosts; a compiler change floods the freshness gate |
| Hiding Windows failures behind bulk skips or a long `TEMP` path | Masks bugs users hit |

## Traceability

Which phases cover which requirements. Filled during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| BOUND-01 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| BOUND-02 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| BOUND-03 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| BOUND-04 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| RECOV-01 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| RECOV-02 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| RECOV-03 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| RECOV-04 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| RECOV-05 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| UNQ-01 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| TIDY-01 | Phase 49 | Complete (phase closed by decision D-35; requirement met per 49-VERIFICATION.md) |
| WIN-01 | Phase 50 | Complete |
| WIN-02 | Phase 50 | Complete |
| WIN-03 | Phase 50 | Complete |
| WIN-04 | Phase 50 | Complete |
| WIN-05 | Phase 50 | Complete |
| BRANCH-01 | Phase 51 | Pending |
| BRANCH-02 | Phase 51 | Pending |
| BRANCH-03 | Phase 51 | Pending |
| BRANCH-04 | Phase 51 | Pending |
| BRANCH-05 | Phase 51 | Pending |
| BRANCH-06 | Phase 51 | Pending |
| BRANCH-07 | Phase 51 | Pending |
| BRANCH-08 | Phase 51 | Pending |
| BRANCH-09 | Phase 51 | Pending |
| TIDY-02 | Phase 51 | Pending |
| RDMP-01 | Phase 52 | Pending |
| RDMP-02 | Phase 52 | Pending |
| RDMP-03 | Phase 52 | Pending |
| RDMP-04 | Phase 52 | Pending |
| RDMP-05 | Phase 52 | Pending |
| RDMP-06 | Phase 52 | Pending |
| RDMP-07 | Phase 52 | Pending |
| DYN-01 | Phase 53 | Pending |
| DYN-02 | Phase 53 | Pending |
| DYN-03 | Phase 53 | Pending (only on a go from DYN-02) |
| DYN-04 | Phase 53 | Pending (only on a go from DYN-02) |
| RTEAM-01 | Phase 53 | Pending |
| RTEAM-02 | Phase 53 | Pending (named human's live runs) |
| RTEAM-03 | Phase 53 | Pending |
| UNQ-02 | Phase 53 | Pending (named human's live runs) |
| REL-01 | Phase 53 | Pending |
| REL-02 | Phase 53 | Pending |

**Coverage:**
- v3.2 requirements: 43 total
- Mapped to phases: 43 (Phase 49: 11, Phase 50: 5, Phase 51: 10, Phase 52: 7, Phase 53: 10)
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-16*
*Last updated: 2026-12-26 in the phase 51 discussion (BRANCH-04 and BRANCH-05 reworded, 51 D-13)*
