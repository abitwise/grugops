# Project Research Summary

**Project:** grugops, milestone v3.2 "Branching, safe runs and roadmap"
**Domain:** file-based agent factory (markdown kit plus a TypeScript tooling layer compiled to committed `.js`, six host coding-agent CLIs)
**Researched:** 2026-12-16
**Confidence:** MEDIUM-HIGH (HIGH for repository facts and measurements; MEDIUM for GitHub, Node and systemd behaviour; LOW or `UNKNOWN - verify` for non-Claude host runtime behaviour)

## Executive Summary

v3.2 adds seven things to a mature kit: a named branching model with an `integration-branch` option, run safety and dead-state recovery after two OOM kills, a claim-on-spawn check, a host roadmap with a range forecast, a gated dynamic role agent, a green Windows CI leg, and multi-host red-team preparation. All four research files agree on the shape of the work. It needs **no new runtime or dev dependency** (Node 22 stdlib, git 2.36+, `gh`, optional OS tools that are probed for, never required). Procedure goes into workflows, contracts and the shared role protocol. Roles get zero lines or one pointer. The git host stays the hard floor, and every agent write that could reach a protected branch stays a named-human decision.

**Correction to carry into every plan: the role byte budget.** It is now 68,000 B warn / 71,600 B fail (raised by human decision 47 D-01, 2026-12-02), not the 64,000 / 67,383 quoted in the milestone brief. The corpus is 64,848 B today (3,152 B to warn, 6,752 B to fail). The corpus total is not the binding limit. The per-file ceilings are. `orchestrator.md` has 64 B of headroom, `software-engineer.md` 46 B, `ba-pm.md` 79 B, `designer.md` 14 B. `release-manager.md` has 351 B and `_role-switch-protocol.md` has no per-file ceiling. The guard forbids raising a line to reach green. Design rule for the whole milestone: no new prose in the Orchestrator, engineer or BA/PM roles. Roadmap ownership lives in a contract, the probe rule lives in `_role-switch-protocol.md` plus one generated adapter pointer sentence, and branching lives in `install/delivery.ts` and Workflow 05.

The main risks are all safety-shaped. `integration-branch` can become an unguarded path to the protected branch (squash-merge hazard, moving PR head, stricter-of-two delivery read going blind because `develop` is agent-writable). Recovery and cleanup can destroy work (plain `git worktree remove` deletes gitignored files, measured on git 2.53). Dead-claim recovery can steal a live claim across machines. The probe rule is prose-tier and does nothing on stock macOS or Windows (`timeout` is absent or a pause command). Mitigations: read the host floor before any push, add a third (fetched base branch) input to the stricter read, make every recovery and cleanup step report-and-offer only, and ship a small cross-platform bounded-run runnable instead of per-OS prose recipes.

## Key Findings

### Recommended Stack

Hold `typescript ~6.0.3` and `vitest ~4.1.x`. TS 7 and vitest 5 exist, but a compiler change rewrites committed `.js` and floods the freshness gate in the same milestone that is trying to turn Windows green. New code is four small units inside the existing runnable pattern (`scripts/runnable-ref/*.ts` to `tools/grugops/*.js`).

**Core technologies (all already present; new uses only):**
- `gh pr list/create/edit` (gh 2.x): open or update exactly one integration PR. List first, then edit or create; never `create || edit`, never parse error text.
- GitHub rulesets and branch protection: the hard floor. `host-protection.js` also reports `allowed_merge_methods` and `required_linear_history` for the base branch.
- `git worktree list --porcelain -z` (git 2.36+) plus `git status --porcelain=v1 -z --ignored`: leftover-worktree report and dead-claim evidence. Report and offer only.
- `node:child_process` `spawn` with process-group kill (POSIX) and `taskkill /T /F` (Windows) in a new `run-bounded.js`: wall-clock bound on every OS. Real memory cap only through `systemd-run --user --scope -p MemoryMax` where it exists; otherwise report `memory: not enforced - UNKNOWN - verify`. Measured: `--max-old-space-size` does not cap Buffer memory, and `ulimit -v` kills node at start.
- `path.resolve` / `path.relative` / `fs.realpathSync.native`: one canonical path predicate for Windows. The 1,097 red tests cluster on `${root}/${rel}` string joins and 8.3 short names (`RUNNER~1`).

### Expected Features

**Must have (table stakes, P1):**
- Named branching model setting chosen only by a named human, with `integration-branch`: agent pushes `develop`, opens or updates one standing PR to protected `main`, a human merges it with a merge commit.
- Probe rule (time and memory bound, stop background commands before hand-back), `kitRoot` wrong-machine check and re-install fix, dead-claim leftover-edit marking as unverified `observation` notes.
- Claim-on-spawn reconciliation as a report line in `state-check.js` (not a gate).
- Roadmap v1: seed file, contract, closed stages with one `Now`, forecast as a working-day range plus confidence (never a date), size unit, follow-up marking, deterministic forecast.
- `test (windows-latest)` green.

**Should have (differentiators):**
- Integration PR body as a regenerated batch trace (ticket, gate verdict id, trace refs, config and CI changes listed first).
- Salvage of a dead agent's edit instead of discard or silent adoption.
- Worktree report that defers to Claude Code's own sweep.
- Seeded Monte Carlo forecast (P50-P85) with a split-rate range.
- Problem-report `observation` kind for unattended runs.

**Defer (v3.2.x or later):**
- GitFlow release and hotfix branches, GitLab MR mechanics, automatic token cost per point.
- Monte Carlo forecast (v1 is deterministic and byte-stable first).
- Live red-team runs (prep only here; a named human runs them).
- Dynamic role build, unless the benefit check shows a measured gain.

### Architecture Approach

All new behaviour attaches to existing authorities, never to a second grammar. `install/delivery.ts` stays the single `delivery` grammar authority and gains two keys. A new `install/roadmap.ts` is the single roadmap grammar authority, imported by the validator and embedded by generation into `state-check.js`. Workflow 17 (queue, session start) takes the recovery and cleanup steps. `state-check.ts` takes the claim-on-spawn report line and the roadmap contract. Adapters are regenerated, never hand-edited.

**Major components and v3.2 touch points:**
1. `install/delivery.ts` + Workflow 05 steps 7-8 — `model` is a checked label over `flow`, `merger`, `target`, `push_main`, not a second source of behaviour; new `pr_base` key names the host-protected branch. Step 8 opens or updates the integration PR after a push of `target`, and never merges it.
2. `_role-switch-protocol.md` `## Commands` + one pointer sentence beside `HARD_LIMIT` in `scripts/generate-role-adapters.ts` — the probe rule reaches all six hosts in both modes without touching role files.
3. Workflow 17 § Session start — dead-claim evidence note, then worktree offer, in that order (recovery before cleanup).
4. `state-check.ts` (+ embed spec) — claim-on-spawn report line (`UNQUEUED`, no exit code change) and roadmap budget and contract (`BUDGETS` 10 to 11, `roadmapBytes: 8_192`, row added to `contracts/board.md` Budgets table).
5. `install/install.ts` `writeMarker` and doctor `kitRouteFindings` — never keep a `kitRoot` that does not resolve on this machine; existence test only, no OS guessing.
6. Role card as a sealed `decision` note (only if F5 is built) — task data, never a role file.

### Critical Pitfalls

1. **Integration branch bypasses the host floor** — run `host-protection.js --branch <pr_base>` before the first push and treat `unprotected` or `UNKNOWN - verify` as stop; refuse `pr_base == target` by name; never reuse `push_main: true` for this (it drops every `git push` ask row); the PR to the base is human-merged by fixed rule, not a `merger` value. Two independent red-team passes before closing.
2. **Stricter-of-two read goes blind** — under `integration-branch` both inputs are agent-writable. Add a third input, the fetched base branch, and treat any change to `model`/`pr_base`/`target` as a loosening an agent never lands. Refuse config and CI changes inside a batch, or list them first in the PR body.
3. **Squash merge breaks a long-lived `develop`; the "fix" is a force push** — the batch PR needs the merge-commit method. Report squash-only or linear-history bases as a conflict. Never reset or force-push `develop`; fast-forward from the fetched base after each human merge.
4. **Recovery and cleanup destroy work** — never stash, clean, reset, `--force` or `branch -D`. `git worktree remove` without force deletes ignored files (thread files, `.env`). Refuse candidates holding ignored files, unmerged commits or locks. Never auto-reclaim a claim from another machine or session; report it. Never kill by process name.
5. **Windows goes green by hiding bugs** — triage each failing file as harness, product or platform. Fix the central path predicate once. No bulk `skipIf(win32)`, no blanket backslash normalization in assertions, keep product CRLF tests. Make the leg blocking the moment it is green.

Also: dynamic role must not write into any host agent directory or `agent-factory/roles/` at run time; a verifier's result enters as `claim` or `observation`, never as a `finding` stamp.

## Implications for Roadmap

### Where the four files disagree, and the recommendation

| Question | Positions | Recommendation |
|----------|-----------|----------------|
| Windows early or last | PITFALLS: early, so v3.2 stops adding to the 1,097 red tests and a blocking leg guards new work. ARCHITECTURE: last, to avoid re-fixing the tests phases 49-52 add; mitigate with path-neutral helpers. FEATURES: P1, no position. | **Second.** Root causes are concentrated in a few path-composition clusters, so one predicate fix retires most of the 1,097. Doing it before Branching and Roadmap means those phases get a real Windows signal and add no Windows debt. Not first, because the major-severity OOM safety item must not wait behind a HIGH-complexity phase. |
| Safe runs first or Branching first | ARCHITECTURE: safe runs first (only `severity: major` todo; the probe rule also protects this milestone's own dogfood runs). Branching is the maintainer's open pain and the biggest safety review. | **Safe runs first.** It is cheap, protects every later run, and installer edits should land before the ask-rule review in Branching. Branching is third, after Windows. |
| Probe rule form | STACK: a `run-bounded.js` runnable. ARCHITECTURE: protocol text plus adapter pointer. PITFALLS: weigh the runnable against zero-dependency and Minimal AGENTS.md. | **Both, small.** The text lives in `_role-switch-protocol.md` and points to `run-bounded.js`. `timeout` does not work on stock macOS or Windows, so prose recipes alone are false safety. Note it changes `RUNNABLE_SET_STAMP` for all runnables. |
| Integration PR head while under review | STACK/ARCHITECTURE: push `develop`, update the one PR. PITFALLS: head can move under a reviewer. | Decide in Branching discuss-phase. Default: recommend host "dismiss stale approvals" and "require last push approval"; cut a `grugops/batch-<n>` branch only if a freeze proves necessary. |
| Field name for the protected base | ARCHITECTURE: `pr_base`. FEATURES: `host_branch`. | Use `pr_base` (matches the existing `target` grammar). Settle once in discuss-phase. |
| Dynamic role shape | ARCHITECTURE: fixed `specialist.md` plus a sealed `decision` note card. PITFALLS: fixed `dynamic.md` template plus per-task brief. STACK: state artifact plus host generic sub-agent. | They agree on the essentials: no generated role or adapter files, brief is task data, floors by reference. Choose the card-note form (it reuses WF16 sealing). Gated on a benefit check; "not built" is a valid outcome. |
| Size scale | ARCHITECTURE: reuse the existing scale (`orchestrator.md:58`: XS=1 S=2 M=3 L=5 XL=8). FEATURES: XL is split-required. | Reuse the existing scale; no new `sizing.points` dial. Reconcile the XL wording in discuss-phase. |
| Claim-on-spawn severity | FEATURES: P1 check. ARCHITECTURE and PITFALLS: report line first, never a day-one gate (pre-Phase-41 repositories have notes without claims). | Report line, no exit code change; promote only by recorded decision. |

### Recommended structure: five phases (numbering continues from 49)

#### Phase 49: Safe runs, recovery and claim check
**Rationale:** Smallest, and the only major-severity safety todo. Its probe rule bounds this milestone's own later runs. Claim-on-spawn rides here because both edit Workflow 17 and the queue readers.
**Delivers:** probe rule in `_role-switch-protocol.md` plus one generated adapter pointer; `run-bounded.js` (time bound everywhere, memory cap where available, reports what applied); isolation docs (`DefaultOOMPolicy=continue`, `CLAUDE_CODE_TOOL_MEMORY_LIMIT`, each tagged `UNKNOWN - verify` unless run live); Workflow 17 session-start recovery (unverified-edit `observation`, then a worktree report-and-offer, in that order); `kitRoot` doctor reason and `writeMarker` fix; claim-on-spawn `UNQUEUED` report line with OpenCode- and Pi-shaped fixtures; config-reference pointer small fix.
**Addresses:** F2, F3.
**Avoids:** Pitfalls 6, 7, 8, 9, 15, 16. Any `AGENTS.md` edit is its own task with claim anchors re-measured.

#### Phase 50: Windows CI green
**Rationale:** Retire the 1,097 red tests before Branching and Roadmap add more tests. One path predicate (`path.join`, `path.relative` after `realpathSync.native`, `fileURLToPath`, `pathToFileURL`) fixes the main clusters.
**Delivers:** triage ledger (harness, product, platform per failing file), central path fix, skips with recorded reasons only, `windows-latest` leg blocking when green, `.planning/WINDOWS.md` reconciled from the CI run (not by hand). Includes the Windows form of the probe rule (`run-bounded.js` on windows-latest).
**Addresses:** F6.
**Avoids:** Pitfall 13. Run vitest one suite at a time; compare by test name against the 3.1.0 baseline.

#### Phase 51: Branching model
**Rationale:** The maintainer's open pain and the safety-invariant phase. It comes after Safe runs (installer edits first) and after Windows (new tests are portable from the start). Budget 47.1-scale review.
**Delivers:** `delivery.model` and `pr_base` in `install/delivery.ts` with named refusals; Workflow 05 step 7 order and third (fetched base) input, step 8 open-or-update integration PR (merge-commit method, never merged by an agent); Workflows 00, 01, 04 text and the fifth bootstrap answer; `host-protection.js` reads merge methods and linear history for the base; ask-rule review; `install/README.md` §5 host setup including the solo-owner limit; WR-10 and WR-04 bootstrap fixes in the same workflow edit.
**Addresses:** F1.
**Avoids:** Pitfalls 1, 2, 3, 4, 5, 15. At least two independent red-team passes on "get agent work onto the base branch without a human merge". GitFlow stays out.

#### Phase 52: Host roadmap
**Rationale:** Lowest-risk feature once the forecast grammar is an allow-list. It adds workflow text and no role bytes, so it can follow Branching without conflicting on Workflow 12 and the Release Manager.
**Delivers:** seed `roadmap.md`, `contracts/roadmap.md`, `install/roadmap.ts`, `BUDGETS` row (count 10 to 11), `state-check` and validator findings, `state-roll` roll to `archive/roadmap-history.md`, metrics rows, hooks in Workflows 02, 03, 09, 10, 12, a decision on the follow-up ticket marker, deterministic range-plus-confidence forecast with a written confidence rule.
**Addresses:** F4 (v1 only).
**Avoids:** Pitfall 10. Allow-list Forecast cell grammar; render derived columns instead of hand-writing them.

#### Phase 53: Dynamic role decision, red-team prep and release 3.2.0
**Rationale:** Last because the dynamic role is gated and may be dropped, red-team prep needs the probe rule and the claim check, and the release review must run before the tag.
**Delivers:** harness audit and benefit check first, with a recorded go or no-go. If go: fixed generic role plus sealed card note plus separate evidence-based verifier, with the corpus measured first (about 67,100 B against the 68,000 warn). Red-team pack for Codex, OpenCode, Copilot and Pi (47-15 attacks adapted, scratch repositories with a local bare remote, grep gate for private names), prepared only; a named human runs it. Release `3.2.0`: CHANGELOG, docs and claim anchors reviewed before tag `v3.2.0`; fix the carried 3.1.0 notes.
**Addresses:** F5 (conditional), F7.
**Avoids:** Pitfalls 11, 12, 14 and the release-before-review error from v3.1. If F5 is dropped, this phase is red-team prep plus release and the milestone still has five phases.

### Phase Ordering Rationale

- Dependencies: probe rule and claim check bound everything after them. Windows goes before new tests land. Branching and Roadmap both edit Workflow 12 and the Release Manager, so they run in sequence. The dynamic role needs the known corpus headroom that Roadmap leaves.
- Sequential, not parallel: 49, 51 and 52 all edit `install/install.ts`, `state-check.ts` or the same workflows, and only one vitest may run at a time.
- Each workflow edit needs a `docs/audit/29-style-dispositions/` entry. Workflow 17 text is pinned by `flow-guidance-text.test.ts`. A new stop bullet moves `WORKFLOW_STOP_BULLET_COUNT`; prefer an `observation` over a new bullet.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 51 (Branching):** squash-merge hazard on a long-lived `develop`, ruleset and merge-method facts, how each host picks a worktree base, solo-owner approval limit, three-input stricter read. Run `/gsd-plan-phase --research-phase 51`.
- **Phase 53 (dynamic role):** benefit evidence does not exist yet; `/claude-api harness-audit` entry point is `UNKNOWN - verify`.
- **Phase 50 (Windows):** the `realpathSync.native` 8.3 behaviour and the `pi-subagents` detection failures (about 16 tests) need a read on windows-latest.

Phases with standard patterns (skip research-phase):
- **Phase 49 (Safe runs):** Workflow 17 text, embed generator and the `kitRouteFindings` doctor already exist; the bound-and-kill form was measured on this machine.
- **Phase 52 (Roadmap):** the `BUDGETS` table, `install/delivery.ts` shape and embed generator are established patterns.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | No new dependencies; git, gh, Claude Code, systemd and Node facts verified against vendor docs plus measurements on this machine. MEDIUM on Windows root causes (read from the CI log; one Node behaviour unverified). LOW on macOS and other-host background-command behaviour. |
| Features | MEDIUM | Practice patterns from primary authors and vendor docs; other harnesses (OpenHands, SWE-agent, Codex) are secondary and LOW. Forecast method choice is well-grounded but the follow-up marker needs a decision. |
| Architecture | HIGH | Every file, line and budget read in the repository today; the role-budget correction is measured by a live guard run. MEDIUM for the dynamic-role design (no benefit evidence). |
| Pitfalls | HIGH | Grounded in repository code, budgets, prior-milestone lessons and a self-reproduced git behaviour. MEDIUM for GitHub, Node and systemd behaviour; LOW where marked `UNKNOWN - verify`. |

**Overall confidence:** MEDIUM-HIGH

### Gaps to Address

- **Non-Claude hosts and background commands:** whether Codex, Antigravity, OpenCode, Copilot and Pi background long commands or let them outlive a sub-agent is `UNKNOWN - verify`. The probe rule is written host-neutral: bound it yourself, stop what you started.
- **Worktree base per host:** Claude Code starts `isolation: worktree` from the default branch, not the integration branch. The other five hosts are `UNKNOWN - verify`. Handle in Workflow 04 (check merge-base before the first commit) and record per host.
- **macOS and Windows memory bound:** no process-tree memory cap exists; report `not enforced`. A Windows PowerShell time-limit form needs a live check.
- **Solo-owner approvals:** a PR authored with the human's own token cannot be approved by that human. Whether a bot or GitHub App identity is the right fix is `UNKNOWN - verify`. Document it plainly; never word the floor as "protected" when it is not.
- **Follow-up ticket marker:** no ticket key marks a follow-up, and the ticket grammar is closed. Decide in Phase 52 discuss-phase whether to add a key (validator, `state-check`, migrate, readers) or detect it from an existing ref.
- **Claim-on-spawn `by` spelling on the sequential path:** whether role-switch notes carry the adapter name is `UNKNOWN - verify`; check before choosing any promotion to a finding.
- **Re-install of `KIT=` lines** when no kit file changed, and whether `install.json` is meant to be committed: test and document.
- **Private repositories on GitHub Free have no host floor.** `host-protection.js` must report `unprotected`, never `protected`.
- **Windows ledger count:** `WINDOWS.md` rows (338) and the CI failure count (1,097) disagree. Re-derive from the CI run at close.

## Sources

### Primary (HIGH confidence)
- Repository, read 2026-12-16: `AGENTS.md`; role, workflow and contract files; `install/{install,delivery,state-layout,host-tools,checkpoint-ask-rules}.ts`; `scripts/{check-foundation-guards,generate-role-adapters,generate-runnable-embeds}.ts`; `scripts/runnable-ref/{state-check,claim,host-protection}.ts`; `docs/audit/28-claim-registry.md`; `.planning/PROJECT.md`; `.planning/todos/pending/*`; `grugops-roadmap-proposal.md`.
- Live `node scripts/check-foundation-guards.js` (role corpus 64,848 B) and measurements on this machine (`systemd-run` MemoryMax kill, `--max-old-space-size` Buffer overrun, `ulimit -v` start-up death, `git worktree remove` deleting ignored files on git 2.53).
- docs.github.com (rulesets, protected branches, pull request merges), github/rest-api-description (`allowed_merge_methods`), git-scm.com `git-worktree`, local `gh --help` (2.103.3).
- code.claude.com docs: tools-reference, interactive-mode, worktrees, sub-agents, env-vars, agent-teams.
- nodejs.org v22 `child_process` docs, learn.microsoft.com `timeout` and `taskkill`, freedesktop.org systemd docs.

### Secondary (MEDIUM confidence)
- nvie GitFlow note, trunkbaseddevelopment.com, ProdPad Now/Next/Later, Vacanti and Magennis forecasting (split rate, P85), release-please standing PR, cli/cli discussion 5792 (422 on an existing PR), Node April 2024 security releases (`.cmd` EINVAL), systemd-oomd man page, claude.dev "Unhobbling agent harnesses" (2026-12-08), Anthropic "Building effective agents", Huang et al. (arXiv 2310.01798), AutoAgents (arXiv 2309.17288).

### Tertiary (LOW confidence)
- OpenHands, SWE-agent and Codex sandbox behaviour (secondary sources); Claude Code issue reports on orphaned background children and auto-backgrounding (#93794, #68647, #83627 and others; version-specific); macOS lacks `timeout` by default (no Apple source).

---
*Research completed: 2026-12-16*
*Ready for roadmap: yes*
