# Feature Research

**Domain:** grugops v3.2 "Branching, safe runs and roadmap". This milestone adds to a markdown agent-factory kit that runs on top of coding-agent CLIs.
**Researched:** 2026-12-16
**Confidence:** MEDIUM overall. Host behaviour comes from vendor docs fetched today (code.claude.com, docs.github.com, git-scm.com, freedesktop.org). Practice patterns come from primary authors (nvie, trunkbaseddevelopment.com, Anthropic engineering, the claude.dev blog). Details on other harnesses (OpenHands, SWE-agent, Codex) come from secondary sources and are marked LOW. The research seam rates every `webfetch` result LOW and a cross-checked `websearch` result MEDIUM. The tags below say where a claim is a vendor doc so the reader can weigh it.

Scope note: existing grugops features are not re-researched. They include the `delivery` setting (`flow`, `merger`, `review`, `merge_style`, `push_main`, `target`), the Workflow 17 queue with its session-start TTL sweep, the board, `metrics.md`, ticket sizes `XS`..`XL`, the consultant's `dynamic` lens, and the native sub-agents. They appear here only as dependencies.

---

## Expected behaviour by feature (what comparable tools and practice do)

### F1. Branching model: `trunk`, `github-flow`, `integration-branch` (GitFlow deferred)

**How the practice works**

- **Trunk-based development.** Everyone works on one branch, the trunk. Very small teams commit straight to it. Larger teams use short-lived feature branches that "should be the product of a single dev-workstation", and each developer integrates to trunk "at least once every 24 hours". Teams either release from trunk and fix forward, or cut a release branch just in time and delete it after the release. Feature flags carry unfinished work. (trunkbaseddevelopment.com, primary)
- **GitHub flow.** Create a branch, commit and push, open a PR, address review, merge, delete the branch. Branch protection can block a merge until required reviews pass. (docs.github.com, vendor doc)
- **GitFlow.** `main` (production, every merge is a tagged release), `develop` (the integration branch), and feature, release and hotfix branches. The author's 2020 note says: "If your team is doing continuous delivery of software, I would suggest to adopt a much simpler workflow (like GitHub flow)". GitFlow still fits "software that is explicitly versioned, or if you need to support multiple versions". (nvie.com, primary.) This supports deferring GitFlow: grugops hosts that need it are the minority, and its release and hotfix branches double the landing paths.
- **Integration branch into a protected `main`.** This is GitFlow's `develop` to `main` step without the release and hotfix branches. The closest tool pattern is release-please's **standing release PR**: on each push, one PR per branch is created or updated, and merging it is the act that releases. (release-please docs via search, MEDIUM)

**GitHub facts the integration-branch model rests on** (vendor docs unless marked)

- **Squash merges suit short-lived branches only.** "Squash merging works best for short-lived branches"; on a long-running branch "later pull requests can include commits that were already squashed into the base branch", and the same conflicts must be resolved again. GitHub's advice: "For long-running branches, consider using a merge commit or rebasing the branch before opening the next pull request." **The `develop` to `main` PR therefore needs `merge` style, not grugops's default `squash`.**
- **The "automatically delete head branches" setting** would delete `develop` after its PR merges. "Branch protection rules and repository rules can also prevent branches being automatically deleted", so `develop` needs a ruleset that at least restricts deletion. That ruleset must not require a PR on `develop`, or the agent's push fails.
- **`gh pr create` does not detect an existing PR.** Running it twice tries a second PR, and the API returns 422 "A pull request already exists". The open-or-update step must first look up an open PR for head `develop` and base `main`. (cli/cli discussion plus API error shape, MEDIUM. Whether `gh pr list` accepts `--head` and `--base` together on every gh version is `UNKNOWN - verify`.)
- **A ruleset can limit the allowed merge methods**, and its bypass list can name roles, teams or apps. An agent that uses an admin bypass defeats the hard floor.

**Expected behaviour in grugops**

| Model | Where an agent lands work | What reaches the host's protected branch | Who merges into the protected branch |
|---|---|---|---|
| `trunk` | Local `main`, via today's `flow: local-main` | A push of `main`, so only where the host does not protect `main` or explicitly allows that push | Agent locally. The host decides whether a push is accepted. |
| `github-flow` | A `grugops/<wf>-<id>` branch, via today's `flow: pr` | One PR per ticket | `delivery.merger` (human by default) |
| `integration-branch` | Local `develop` (or another named branch), via a local merge after the gate | One standing PR from `develop` to `main` that the agent **opens or updates** once per batch | **Always a named human.** The agent never merges this PR. |

Behaviour for `integration-branch`:
1. The ticket gate (Workflow 05) passes, and the agent merges the work branch into local `develop` (today's `local-main` logic with `target: develop`).
2. At the end of a batch, the agent pushes `develop`. It never force-pushes, and it pushes only fast-forwards of the remote `develop`.
3. The agent looks for one open PR from `develop` to `main`. If none exists, it creates one. If one exists, it updates the body.
4. The PR body is the batch record: tickets landed since the last merge to `main`, each with its gate verdict id and trace refs.
5. A human merges with a merge commit. After the merge, the agent brings `develop` level with `main` (fast-forward or merge `main` back) before the next batch.
6. A batch closes at queue drain or when a human asks ("ship the batch"). It is never per ticket: one PR per ticket is `github-flow`.

**Grammar consequence.** `integration-branch` has two merge levels: the agent lands on `develop` (`merger: agent` locally), and a human merges the host PR. Today `flow: local-main` requires `merger: agent`, and `merger` names a single merger. The model therefore needs a separate field for the protected host branch (for example `host_branch: main` next to `target: develop`), and the rule "the PR into `host_branch` is merged by a human" must not be dialable in this model.

**What agents should not do in any model:** push to or merge into a branch the host protects; use an admin or ruleset bypass; force-push or rewrite the integration branch; open a second integration PR; edit branch protection or rulesets through the API (that is host configuration, owned by a human); pick or change the model (only a named human does, through a `human:<name>` decision note, as with `delivery` today).

**Non-GitHub hosts.** GitLab uses `glab mr create`. Its behaviour for an existing open MR from the same branch is `UNKNOWN - verify`. Where no CLI is available, the agent prints the compare URL or the exact command for a human to run.

### F2. Safe runs and recovery after an OOM kill

**What comparable harnesses do**

| Harness | Per-command time bound | Memory bound | Isolation of runaway children | Crash and leftover recovery |
|---|---|---|---|---|
| **Claude Code** (vendor docs, fetched 2026-12-16) | Foreground default 2 min (`BASH_DEFAULT_TIMEOUT_MS`), maximum 10 min. **At timeout the command is moved to the background, not stopped**, unless it starts with `sleep` or `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` is set. A background subagent's command can move after 3 minutes. In local interactive sessions **background commands have no time limit**. Unattended runs (`-p`, SDK, CI) stop them after 30 min by default, 2 h at most (v2.1.285+). | `CLAUDE_CODE_TOOL_MEMORY_LIMIT` (Linux and WSL, v2.1.233+) puts all of a session's Bash, PowerShell and Monitor commands in one memory cgroup. When they exceed it, the kernel kills a command, and "nothing in its result names the cap". Background tasks are also stopped under critical memory pressure, but only when the session has been idle for 30 min or more. | A background command started by a **foreground subagent stops when that subagent's run ends**. Commands started by the main conversation or by a background subagent keep running. On exit Claude Code cleans up background tasks, including children detached through `setsid` or `timeout`. | Worktrees under `.claude/worktrees/` are locked while an agent first runs. A periodic sweep removes old subagent and background worktrees with no changes and **releases locks whose session process has exited**. `-p` runs leave their worktrees and locks behind. A worktree that holds work is never removed without a prompt. |
| **Codex CLI** (secondary, LOW) | The shell tool takes `timeout_ms`. A feature request reports hangs when the model sets none. | None found | Seatbelt (macOS) and Landlock plus seccomp (Linux) restrict file and network access, not memory | None found |
| **OpenHands** (mirror of the config plus docs, LOW) | Default sandbox action timeout 120 s (mirror; may have changed) | Docker resource limits through runtime kwargs | Commands run **inside a Docker sandbox container**, apart from the controller | The sandbox is disposable |
| **SWE-agent** (secondary, LOW) | Per-command timeout. Runs abort after `max_consecutive_execution_timeouts`. | Container limits | SWE-ReX container runtime | The run is disposable |
| **Aider** (vendor docs) | None | None | None (runs on the host) | **Commits dirty files first**, so the AI's edits sit in their own commits; `/undo` reverts the last AI commit |
| **Claude Code agent teams** (vendor docs) | n/a | n/a | n/a | Known limitation: "Task status can lag: teammates sometimes fail to mark tasks as completed". Orphaned `claude-swarm` tmux sessions are removed by hand after checking that the lead's pid has exited. |

**The pattern.** Research harnesses get safety by **structure**: a disposable container or cgroup that is killed apart from the controller. Host-resident CLIs (Claude Code, Codex, Aider) rely on timeouts plus opt-in caps, and the Claude Code issue tracker carries many reports of orphaned `&` children that outlive timeouts (LOW, user reports). The capdesk incident matches the documented behaviour: the command passed its timeout, moved to the background, had no time limit in an interactive session, and the agent handed back without stopping it.

**systemd** (vendor docs): `OOMPolicy=` takes `continue`, `stop` or `kill`. With `stop`, "the unit's processes are terminated cleanly by the service manager". The default comes from `DefaultOOMPolicy=`. This explains why one child's OOM stopped the whole tmux scope, the orchestrator included. Whether `OOMPolicy` applies to transient scope units the way it does to services is `UNKNOWN - verify` (the services page does not say; read systemd.scope(5)). The capdesk host's `DefaultOOMPolicy=continue` fix was observed working, which suggests it does.

**Expected behaviour in grugops**

- **Probe rule** (single-source, in the shared role protocol or hard-limits section, one line in AGENTS.md):
  - Run every probe, fuzzer, sweep, benchmark or one-off script under a time limit and a memory limit. Use the form tested in capdesk: `timeout 300` with `node --max-old-space-size=4096`, which stopped the runaway at 300 s with a 430 MB peak.
  - Stop a size or depth sweep at the first shape that fails.
  - Before hand-back, stop every background command the agent started, and say in the hand-back that none are running.
  - State why the rule exists (the capdesk incident) instead of using emphasis words. The unhobbling guidance says to state when and why a kept rule applies and to avoid boosters.
- **Host-setting notes** (docs, not mechanism): name `CLAUDE_CODE_TOOL_MEMORY_LIMIT` (Linux and WSL), `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` (a timeout then stops the command; this also removes other background features), and running the orchestrator in its own scope or with `DefaultOOMPolicy=continue`. Mark each `UNKNOWN - verify` until a live run confirms it on that host. The equivalents on the other five hosts are `UNKNOWN - verify`.
- **Dead-claim recovery at session start.** The existing TTL sweep already returns stale claims to `pending/`. The addition: for each released or reclaimed claim, check its worktree or branch for uncommitted or unmerged edits. **Never adopt them silently and never discard them.** Record an `observation` note ("leftover edit from `<adapter>` on `<task>`, unverified"), keep the edit apart (a `grugops/salvage-<task>` branch or a labelled stash; Aider's dirty-commit separation is the analogue), and require a role to check it before it is reused.
- **Worktree cleanup offer.** Read `git worktree list --porcelain` (the format is stable; it shows `locked` and `prunable`) and sort each worktree into one of four groups:
  - clean and merged: offer removal;
  - holding changes: keep and report;
  - locked by a live process: leave alone;
  - locked by a dead process: report.
  Remove nothing unless a human says yes, and use `--force` only on explicit request. git needs `--force` twice to remove a locked worktree. Claude Code sweeps its own `.claude/worktrees/` on `cleanupPeriodDays`, so grugops should **report those, not race that sweep**.
- **`kitRoot` check.** `install --check` reports a recorded `kitRoot` that does not exist on this machine. It names the reason, such as a path in another OS's form (`/Users/...` on Linux, a drive letter on POSIX), and does not edit anything (the doctor never auto-fixes). A re-install replaces the stale value with the resolved kit root instead of carrying it over.

### F3. Claim-on-spawn check

**Comparable practice.** Claude Code's agent teams document the same failure class ("teammates sometimes fail to mark tasks as completed") and offer `TaskCreated` and `TaskCompleted` hooks that can block by exiting with code 2 (vendor docs). That mechanism exists only on Claude Code, and grugops's v3.0 out-of-scope list excludes host-only mechanisms for flow, so a **file-based reconciliation** is the portable equivalent. It is the "output without a job record" check that batch systems run.

**Expected behaviour.**
1. `state-check.js` (host runnable) lists `.grugops/context/<task>/notes/` folders that hold a sealed role note.
2. It joins them against `queue/claimed/<task>/claim.md` and `queue/done/<task>.md`.
3. It reports:
   - **(a)** a note folder with no claimed or done subtask (the OpenCode and Pi trace);
   - **(b)** a first note whose `at` is earlier than the claim's `at`;
   - **(c)** a claim whose `by` does not match the note's `by`.
4. A finding is a report, not a retroactive block.
5. Consultant lens tasks follow their lens-thread rule.
6. Fixtures: one passing run and the two failing live-run shapes. Then re-run live on OpenCode and Pi.

The join key exists today: notes live under `.grugops/context/<task>/`, and the note fence carries `by` and `at` (`agent-factory/contracts/context-note.md`).

### F4. Host roadmap above the board

**Comparable practice**

- **Now / Next / Later** (Janna Bastow, ProdPad): horizons are **levels of confidence, not calendar slots**. Items move toward Now as discovery lowers risk. Dates are optional and added only where they matter. (Vendor-advocacy sources, MEDIUM)
- **Probabilistic forecasting** (Daniel Vacanti, Troy Magennis):
  - A forecast is "a date range and a probability".
  - Forecasts are produced by Monte Carlo resampling of **historical daily throughput**, typically 10,000 trials, and reported at the 50th, 85th and 95th percentiles. The 85th is the usual commitment level.
  - In one published back-test (ASOS), the 85th percentile was right 90% of the time and the 50th only 68%.
  - **Split rate** (Magennis) is a multiplier for scope growth: 1.2 means 20% growth, entered as a low-high range. This is the established form of the proposal's "follow-up rate". (Secondary sources, MEDIUM)
- **Flaw of averages:** dividing points left by average points per day (the proposal's "pace") understates the spread. Monte Carlo over the daily samples is the standard upgrade, and in a zero-dependency TypeScript runnable it is cheap.

**Expected behaviour in grugops** (from `grugops-roadmap-proposal.md`, checked against the practice above)
- **Seed file** `memory-bank/plans/roadmap.md`:
  - one row per milestone or epic;
  - closed stage vocabulary `Done | Now | Next | Later`, with **one `Now` at a time** (a WIP limit for milestones);
  - columns for exit test, size, done share, forecast, and items waiting on the owner;
  - sections `## Forecast basis` and `## Changes`;
  - budget 8192 B, with old Changes lines rolled to `archive/roadmap-history.md`.
- **Forecast form:** working days as a range plus `high | medium | low`, **never a date**. Derive the confidence word from evidence: few done items or a short history means `low`. An epic with no sized tickets reads `not split`.
- **Method v1 (deterministic, reproducible):**
  - pace range = remaining points ÷ (low and median of daily throughput over a window), multiplied by the measured split-rate range;
  - critical path = the serial ticket chain at the measured cycle time;
  - forecast = the longer of the two.
- **Method v2 (differentiator):** a seeded Monte Carlo, so the same inputs give the same bytes and a freshness check is possible. It reports the 50th to 85th percentile range.
- **Metrics:**
  - a size unit (XS 1, S 2, M 3, L 5; XL is already split-required);
  - points done per day, split into original-plan and follow-up work;
  - follow-up rate: count and share of delivered size;
  - critical path;
  - **token cost stays a manual entry** (decided in PROJECT.md).
- **Ownership:** BA/PM owns order, stage, exit test and size. The Orchestrator owns Done, Forecast and Forecast basis.
- **Hooks:** Workflow 02 writes the rows; Workflow 03 fills Size; Workflow 09 or each batch refreshes the forecast; Workflows 10 and 12 move a row to Done only when its exit test passed, with an evidence ref.

### F5. Dynamic role agent with a separate verifier

**Comparable practice**

- **Orchestrator-workers** (Anthropic, *Building effective agents*, 2024-12-19): "subtasks aren't pre-defined, but determined by the orchestrator based on the specific input". **Evaluator-optimizer** works "when we have clear evaluation criteria". The same piece says to add complexity "only when it demonstrably improves outcomes".
- **AutoAgents** (Chen et al., IJCAI 2024): generates task-specific agents during a drafting stage, with separate **Agent Observer and Plan Observer** agents that check the generated roles and the plan. This is the closest published analogue of a generated role plus a verifier.
- **Self-verification is weak without external signals.** Huang et al. (ICLR 2024, arXiv 2310.01798) found that LLMs "struggle to self-correct their responses without external feedback, and at times, their performance even degrades after self-correction". Gains come from external feedback such as code execution. This supports **a separate verifier that uses evidence (tests, the §14 gate), not a self-check**.
- **"Unhobbling agent harnesses"** (Lance Martin, claude.dev, 2026-12-08), fetched and summarized in full below. It warns against **fixed sub-agent roles that mirror an org chart**, **mandatory delegation** (+55% cost in their benchmark), and **a reviewer on every tool call** (+89% cost, no accuracy gain). It recommends checking **finished** work against clear completion criteria, sending specific failures back with limited retries, and letting the model "divide work by the context each part needs".

**Expected behaviour in grugops**
1. **Benefit check before any build.**
   - Name 3 to 5 real requests that no fixed role covers.
   - Run each twice: once with the host's generic sub-agent plus a written brief, once with an Orchestrator-written role.
   - Compare outcome and cost.
   - Build only on a measured gain. If there is none, record the decision and stop. "No build" is a valid outcome.
2. **If built:**
   - The Orchestrator writes a **task-scoped role brief** (goal, why, completion criteria, allowed tools, and floors **by reference** to the shared hard-limits text) into the task's context folder. It is not written into `agent-factory/roles/`: that keeps the single-source rule, and the brief survives as a trace artifact, not a reusable role.
   - The generic host sub-agent runs that brief.
   - A **separate verifier** in a fresh context checks the finished output against the written completion criteria and external evidence. The generator cannot stamp its own work as verified (this matches verify-before-write).
   - Retries are bounded (1 to 2), then a human decides.
   - The board and trace show it as `role: dynamic:<slug>`.
3. **Harness audit first.** Run `/claude-api harness-audit` and `/doctor prompt-audit` as the article says. Their findings may change the design, or argue against adding a role at all.

### F6. Windows CI green and F7. multi-host red-team prepared

These are validation work. No external comparison applies. They connect to this milestone in two ways:
- F2's probe rule names `timeout`. On Windows `timeout.exe` **waits**; it does not bound a command. A Windows form (PowerShell `Start-Job`/`Wait-Job -Timeout`, or Git Bash's coreutils) is `UNKNOWN - verify`.
- F2's `kitRoot` check must tell POSIX and win32 path forms apart. Both belong in the Windows lane.

---

## Summary of "Unhobbling agent harnesses" and its "Applying this guidance" section

Fetched successfully: https://claude.dev/blog/unhobbling-agent-harnesses/ (Lance Martin, 2026-12-08). The claim that the guidance applies to grugops is an inference until the audit runs. The article's numbers come from a planted-pattern support-desk benchmark that it calls "illustrative".

- **Thesis.** As models improve, structure that once patched a gap starts to over-constrain. Remove patches the model no longer needs. Keep structure that enforces a boundary.
- **Anti-patterns:**
  - verification rituals and redundant reviews;
  - reasoning scaffolds;
  - fixed process steps and rules decided in advance;
  - narrow overlapping tools;
  - mandatory or pre-defined sub-agent roles;
  - boosters such as IMPORTANT, MUST, CRITICAL (+11% cost);
  - undersized token budgets (late-shift resolution fell to 41%);
  - no visibility of elapsed time.
- **Guidance:**
  - verify finished work against clear completion criteria, send specific failures back, limit retries;
  - steer effort with the `effort` parameter, not instructions;
  - give the goal, the reasons and the completion criteria, and prescribe steps only when order or completeness matters;
  - remove outdated rules, and state when and why each kept rule applies;
  - use general tools, and keep narrow tools that enforce a boundary;
  - tell the model when delegation is worthwhile, never make it mandatory;
  - show real time and token limits;
  - keep hard limits as backstops and keep required approvals.
- **Applying this guidance:**
  - run `/doctor prompt-audit` (Claude Code instructions: CLAUDE.md and skills), `/claude-api prompt-audit` (prompts, tool descriptions, skills of a custom harness) and `/claude-api harness-audit` (harness code), after `claude update`;
  - measure with evals before and after, on score **and** cost;
  - give unattended harnesses a **tool to report task or environment problems** (missing file, failing credential, a tool that fails silently). The harness audit suggests adding one and uses the stored reports as evidence;
  - re-calibrate as models change.
- **Relevance to grugops:**
  - (1) The dynamic role agent matches the article's direction (context-shaped division of work).
  - (2) The verifier must check finished output, not every step.
  - (3) The audit will likely question parts of grugops itself: fixed roles, mandatory workflow steps, and emphasis words in role text. Its findings need triage against grugops's floors, which the article says to keep ("keep hard limits as backstops", "keep required approvals").
  - (4) The "report problems" tool maps onto an `observation` note of a problem kind. That is a small differentiator for F2: a dead agent's environment problems become visible.

---

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Named branching model setting, chosen only by a named human | A dogfood owner already asked to "set it as branching model", and the config could not carry it. Every team states its model. | MEDIUM | Extends `install/delivery.ts` grammar. The `human:<name>` decision-note rule is reused from `delivery`. |
| `integration-branch`: agent pushes `develop` and opens **or updates** one PR to protected `main`; a human merges | This is the maintainer's concrete gap: `flow: local-main` with a protected `main` cannot reach GitHub. | MEDIUM-HIGH | Needs the existing-PR lookup (gh does not detect one), a merge-commit style for that PR, syncing `develop` after the merge, and a separate `host_branch` field. |
| Validator refuses impossible combinations | `delivery` already refuses `local-main` with a human merger. Users expect the same for models (for example `trunk` with `push_main` onto a branch the host protects). | LOW-MEDIUM | Only the refusals derivable from config. What the host protects is a fact the validator cannot see, so the docs checklist must cover it. |
| Host setup checklist per model | GitHub settings (auto-delete head branches, rulesets, merge methods) decide whether the model works at all. | LOW | install/README.md §5. Protect `develop` from deletion without requiring a PR on it. |
| Probe rule: time and memory limits, stop background commands before hand-back | Two OOM kills. Claude Code's documented timeout-to-background behaviour makes this necessary on the primary host. | LOW (text) | Single-source text plus one AGENTS.md line, with claim anchors re-measured (pinned line ranges). |
| Session-start recovery: dead claims, leftover edits marked unverified | Three stale claims and an unchecked ADR edit were left after the kill. | MEDIUM | The TTL sweep exists. The addition is leftover-edit detection, salvage and an `observation` note. |
| `--check` reports a `kitRoot` that does not exist here; re-install replaces it | A macOS path was carried onto Linux. The doctor already reports kit-root problems. | LOW | `install.ts:707` keeps the old marker values today. Report-only in `--check`. |
| Claim-on-spawn reconciliation check | The OpenCode and Pi runs skipped the queue unnoticed. The vendor documents the same class for agent teams. | LOW-MEDIUM | `state-check.js` join of context folders against `claimed/` and `done/`, with fixtures and a live re-run on OpenCode and Pi. |
| Roadmap seed file with closed stages, one `Now`, forecast as a range plus confidence, never a date | Owners ask "how far, when, at what cost" and the answers are lost in chat. Now/Next/Later and range forecasts are the standard forms. | MEDIUM | Contract checked by `state-check.js`, byte budget 8192 with roll, ownership split BA/PM and Orchestrator. |
| Size unit and follow-up marking on tickets | Without them no forecast can be computed. The capbook evidence: two thirds of delivered size was follow-up work. | LOW-MEDIUM | Tickets need an origin field (for example `origin: plan|follow-up`, `found_during: <ticket>`). **No such field exists today**; grep found none. |
| `test (windows-latest)` green | Red since v2.1. A one-command install that "works on Windows" (INST) is not credible while it stays red. | HIGH | Not researched here. Touches F2 (Windows `timeout`, path forms). |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| The integration PR body as a batch trace (ticket, gate verdict id, trace refs) | The human merging into `main` sees the auditable requirement→code→test trail for the batch in one place. This matches grugops's core value. | LOW-MEDIUM | Regenerated, not appended by hand, so it stays correct after updates. |
| Stricter-wins model resolution (target copy vs working branch), as `delivery` does | An agent branch cannot loosen the model. | LOW | Reuse the Workflow 05 step 7 logic. |
| Leftover-edit salvage branch instead of discard or silent adoption | A dead agent's work is neither lost nor trusted. It goes through verify-before-write like everything else. | MEDIUM | The Aider-style separation is a known pattern. grugops adds the unverified observation note. |
| Worktree report that defers to the host's own sweep | Cleans grugops's mess without racing Claude Code's `cleanupPeriodDays` sweep or deleting work. | MEDIUM | Four groups from `git worktree list --porcelain`, as described under F2. |
| Seeded Monte Carlo forecast (P50-P85) with a split-rate range | A probabilistic, reproducible forecast from on-disk history, with no service or database. | MEDIUM | Seeded PRNG so output is byte-stable for a freshness check. Keep v1 deterministic. |
| Critical-path term in the forecast | Pace alone understates the time when work is serial. The proposal's worked example shows the critical path dominating (11 days against 8). | MEDIUM | Needs ticket-level dependencies. Whether tickets carry `depends_on` today is `UNKNOWN - verify`; epics do. |
| Problem-report observation for unattended runs | The article's recommended "report problems" tool, as a note kind. It makes environment failures (missing file, dead credential) visible after a crash. | LOW | Comes out of the harness audit. |
| Dynamic role brief plus separate evidence-based verifier | Covers work no fixed role covers without adding role files, and keeps the verified-memory guarantee. | MEDIUM-HIGH | **Gated on the benefit check.** May end as "not built". |
| Multi-host red-team pack (47-15 attacks) for Codex, OpenCode, Copilot and Pi | Safety claims backed by adversarial runs on each host, not only Claude Code. | MEDIUM | A named human runs them live. Preparation only in this milestone. |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| GitFlow release and hotfix branches now | It is a familiar standard. | Doubles the landing paths. Its author recommends GitHub flow for continuously delivered software. | Defer. `integration-branch` covers the `develop` to `main` need. |
| Agent merges the integration PR, or uses a ruleset bypass | Speed | Crosses the hard floor; "auto-merge to protected branches" is out of scope. | A human merges. The agent reports the PR is ready. |
| Agent configures branch protection or rulesets through the API | "Set it up for me" | Host settings are the hard floor, and an agent writing its own floor defeats it. | A docs checklist plus `--check` advisories. A human applies the settings. |
| Squash-merging `develop` into `main` | `squash` is the grugops default | GitHub says squash suits short-lived branches. Later PRs re-include squashed commits and conflicts repeat. | `merge` style for the integration PR. Squash stays for per-ticket work branches. |
| One PR per ticket in integration mode | It feels safer | That is `github-flow`. It defeats batching and floods the human. | One standing PR, updated per batch. |
| Auto-deleting worktrees, claims or leftover edits | Tidiness | Destroys work. The installer contract forbids deleting user content unasked. | Report, offer, salvage. |
| Killing processes the agent did not start | "Clean up everything" | It could kill the user's own work or another session. | Stop only what the agent started, and say so in the hand-back. |
| A grugops supervisor daemon or process watchdog | Real isolation | Out of scope: no runtime, no daemon. | Document host settings (memory cgroup env var, OOM policy). The rule lives in prose plus an AGENTS.md line. |
| Roadmap with dates or a Gantt chart | Executives ask for dates | A false precision the evidence does not support. The proposal and practice both say ranges. | Working-day range plus confidence, and an optional human-entered target date marked as the owner's. |
| A single-number forecast, or a forecast from estimates instead of history | Simplicity | The flaw of averages. Estimates ignore follow-up growth. | Range from historical throughput times the split rate. |
| Automatic token-cost reader from host logs | Cost visibility | Host-specific, privacy-sensitive, and decided against: cost stays a manual entry. | A manual `Cost` cell marked `UNKNOWN - verify` when blank. |
| Fixed new roles for every gap ("add a data-migration role") | It looks thorough | Grows the role byte budget (about 61 KB against a 64,000 B warning) and goes against the unhobbling guidance against org-chart roles. | A task-scoped dynamic brief, if the benefit check shows a gain. |
| Per-step reviewer for the dynamic role | It looks safe | +89% cost with no accuracy gain in the article's benchmark. | One verifier on the finished output against written criteria. |
| A dynamic role that self-verifies | Cheaper | Intrinsic self-correction is unreliable (Huang et al.), and it breaks verify-before-write. | A separate verifier plus external evidence. |

---

## Feature Dependencies

```
delivery setting (v3.1, 47.1)  ──required by──> F1 branching model
  ├─ Workflow 05 step 7 (stricter-wins) ──reused by──> F1 model resolution
  ├─ Workflow 05 step 8 (landing) ──extended by──> F1 integration-branch push + PR open/update
  └─ installer ask rules (follow delivery, 47.1 D-13) ──must follow──> F1 model (gh pr merge on host_branch stays ask/deny)

Workflow 17 queue + TTL sweep (v3.0) ──required by──> F2 dead-claim recovery
                                     ──required by──> F3 claim-on-spawn check
context-note fence (by, at, seal; .grugops/context/<task>/) ──join key for──> F3
state-check.js (v3.0) ──hosts──> F3 check, F4 roadmap contract

F2 probe rule ──conflicts on Windows with──> `timeout` meaning (F6 must define the Windows form)
F2 kitRoot check ──needs──> win32/posix path-form detection ──tested by──> F6 Windows CI

ticket sizes XS..XL (Workflow 03) ──required by──> F4 size unit
ticket origin field (NEW) ──required by──> F4 follow-up rate / split rate
ticket dependencies (UNKNOWN - verify) ──required by──> F4 critical path
metrics.md (v1.0) ──extended by──> F4 metrics
F1 batch boundary ──enhances──> F4 (forecast refresh "per batch")

harness audit ──precedes──> F5 dynamic role (may change or cancel it)
consultant `dynamic` lens + native sub-agents (v3.1) ──baseline compared in──> F5 benefit check
verify-before-write (WF16, v2.0) ──required by──> F5 separate verifier
F5 dynamic role ──should run through──> Workflow 17 queue ──checked by──> F3

F3 claim-on-spawn ──re-run live on──> OpenCode, Pi ──overlaps──> F7 multi-host red-team prep
```

### Dependency Notes

- **F1 requires the `delivery` grammar split.** `integration-branch` needs two merge levels (agent onto `develop`, human onto `host_branch`), and today's `merger` names a single merger. Decide the field shape (`host_branch`, or a `model` key that implies values) before writing workflow text.
- **F1 and the installer ask rules.** In `integration-branch`, `gh pr merge` against `host_branch` is never the agent's to run. The Claude Code ask rules generated from `delivery` must stay at least `ask` for it in that model. The git host stays the actual floor.
- **F3 depends on the claim record and note fence only.** No schema change is needed: the folder name is the task id, and `by`/`at` exist. It is the cheapest P1 item and also guards F5 (a dynamic role spawned off-queue would be caught).
- **F4 requires a new ticket field.** The follow-up rate is the strongest forecast driver in the capbook evidence, and no ticket field records origin today. Add the field to the Workflow 03 and 04 ticket write path before the metrics.
- **F5 is ordered after the harness audit**, and its build is conditional on the benefit check. Plan it last.
- **F2 and F6 share the Windows gap.** Write the probe rule with a POSIX form plus an `UNKNOWN - verify` Windows form, and close the gap in the Windows phase.

---

## MVP Definition (for milestone v3.2)

### Launch With (v3.2.0)

- [ ] **F1 `integration-branch` plus named `trunk` and `github-flow`.** Grammar, workflow text (04, 05, 12), open-or-update PR, merge-commit style for the integration PR, `develop` sync after merge, host checklist. This is the maintainer's blocking gap.
- [ ] **F2 probe rule, `kitRoot` check, dead-claim leftover-edit marking.** Two OOM kills. These three are cheap and stop the worst outcome: a silent unverified edit and a lost orchestrator.
- [ ] **F3 claim-on-spawn check.** Small, and closes registered flag 2.
- [ ] **F4 roadmap v1.** Seed, contract in `state-check.js`, origin field, size unit, deterministic range forecast with confidence, workflow hooks.
- [ ] **Small fixes.** Config-field-reference pointers; WR-10 and WR-04 bootstrap text.
- [ ] **F6 Windows CI green.**

### Add After Validation (v3.2.x)

- [ ] **F2 worktree cleanup offer.** Trigger: the leftover-edit marking works, so cleanup has something to defer to.
- [ ] **F4 seeded Monte Carlo (P50-P85).** Trigger: v1 forecasts exist and enough throughput history has accumulated.
- [ ] **F5 dynamic role build.** Trigger: the benefit check shows a measured gain over the generic sub-agent.
- [ ] **F7 live red-team runs.** Trigger: the pack is prepared and a named human is available.

### Future Consideration (v3.3+)

- [ ] **GitFlow release and hotfix branches.** Only when a host ships explicitly versioned software with several live versions.
- [ ] **GitLab and other host PR mechanics.** `glab` existing-MR behaviour is `UNKNOWN - verify`.
- [ ] **Automatic cost per point.** Stays manual until the PROJECT.md decision changes.

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| F1 integration-branch + named models | HIGH | MEDIUM-HIGH | P1 |
| F2 probe rule (text + AGENTS.md line) | HIGH | LOW | P1 |
| F2 kitRoot check | MEDIUM | LOW | P1 |
| F2 dead-claim leftover-edit marking | HIGH | MEDIUM | P1 |
| F3 claim-on-spawn check | MEDIUM | LOW | P1 |
| F4 roadmap v1 (seed, contract, origin field, range forecast) | HIGH | MEDIUM | P1 |
| F6 Windows CI green | HIGH | HIGH | P1 |
| F2 orchestrator-isolation notes | MEDIUM | LOW | P1 (docs, `UNKNOWN - verify` tags) |
| F2 worktree cleanup offer | MEDIUM | MEDIUM | P2 |
| F4 seeded Monte Carlo | MEDIUM | MEDIUM | P2 |
| Harness audit (triage findings) | MEDIUM | LOW-MEDIUM | P2 (before F5) |
| F5 dynamic role + verifier | UNKNOWN until benefit check | MEDIUM-HIGH | P2/P3 (conditional) |
| F7 multi-host red-team prep | MEDIUM | MEDIUM | P2 |
| GitFlow | LOW for current hosts | HIGH | P3 |

**Priority key:** P1 must ship in 3.2.0; P2 ships if the phase budget allows; P3 future.

---

## Competitor Feature Analysis

| Feature | Claude Code (host) | Codex CLI / OpenHands / SWE-agent | Aider | Our Approach |
|---------|-------------------|-----------------------------------|-------|--------------|
| Branching / landing | Creates PRs with `gh pr create`; `/batch` subagents each publish a change; worktrees branch from the default branch | Not a branching-model concern | Commits on the current branch | Named model as config, with a human-only merge into the protected host branch and one standing integration PR |
| Command time bound | 2 min default, 10 min max; **timeout moves to background**; no background limit in interactive sessions | `timeout_ms` (Codex); 120 s action timeout (OpenHands, LOW); consecutive-timeout abort (SWE-agent, LOW) | None | Prose rule: `timeout` + memory flag, stop background commands before hand-back; document the host env vars |
| Memory bound | `CLAUDE_CODE_TOOL_MEMORY_LIMIT` cgroup (Linux and WSL) | Container limits (OpenHands, SWE-agent) | None | Point to the host settings; the rule names a per-process cap |
| Orphan / crash recovery | Cleans background tasks at exit; sweeps old worktrees; releases locks of dead sessions | Disposable sandbox | Dirty-commit separation, `/undo` | TTL sweep (exists), plus a leftover edit marked unverified and kept on a salvage branch, plus a worktree report |
| Task-state drift | Agent teams: "task status can lag"; `TaskCompleted` hooks | n/a | n/a | File-based reconciliation in `state-check.js`, portable across all six hosts |
| Dynamic roles | Generic subagent types; agent teams spawn named teammates | n/a | n/a | Task-scoped brief plus a separate evidence-based verifier, only if the benefit check shows a gain |
| Roadmap / forecast | None (GSD-style roadmaps are external) | None | None | Now/Next/Later file plus a range-and-confidence forecast from on-disk throughput and split rate |

---

## Sources

Vendor and primary documentation (fetched 2026-12-16; the seam rates `webfetch` LOW, but these are authoritative vendor pages):
- [Claude Code tools reference: timeouts, background commands, memory limit](https://code.claude.com/docs/en/tools-reference.md)
- [Claude Code interactive mode: background Bash commands](https://code.claude.com/docs/en/interactive-mode)
- [Claude Code worktrees: cleanup, locks, sweep](https://code.claude.com/docs/en/worktrees.md)
- [Claude Code agent teams: task claiming, limitations, hooks](https://code.claude.com/docs/en/agent-teams.md)
- [Unhobbling agent harnesses, Lance Martin, 2026-12-08](https://claude.dev/blog/unhobbling-agent-harnesses/)
- [Building effective agents, Anthropic, 2024-12-19](https://www.anthropic.com/engineering/building-effective-agents)
- [GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow)
- [About pull request merges (squash on long-running branches)](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges)
- [Automatic deletion of branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches)
- [Available rules for rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)
- [gh pr create manual](https://cli.github.com/manual/gh_pr_create)
- [git-worktree](https://git-scm.com/docs/git-worktree)
- [systemd.service OOMPolicy](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html)
- [Aider git integration](https://aider.chat/docs/git.html)
- [A successful Git branching model, with the 2020 note of reflection](https://nvie.com/posts/a-successful-git-branching-model/)
- [Trunk Based Development](https://trunkbaseddevelopment.com/)
- [Huang et al., Large Language Models Cannot Self-Correct Reasoning Yet (arXiv 2310.01798)](https://arxiv.org/abs/2310.01798)
- [Chen et al., AutoAgents (arXiv 2309.17288, IJCAI 2024)](https://arxiv.org/abs/2309.17288)

Secondary sources (MEDIUM or LOW; used for patterns, not exact values):
- [cli/cli discussion 5792: gh pr create with an existing PR](https://www.Github.com/cli/cli/discussions/5792)
- [release-please action](https://github.com/GoogleCloudPlatform/release-please-action)
- [ProdPad: Now-Next-Later roadmap](https://www.prodpad.com/glossary/now-next-later-roadmap/), [ProdPad: roadmaps don't need deadlines](https://www.prodpad.com/blog/product-roadmaps-dont-need-deadlines/)
- [ASOS tech blog: The Full Monte (85th percentile back-test)](https://medium.com/asos-techblog/the-full-monte-901d721b8532)
- [Scrum.org: forecasts using probabilities (Vacanti)](https://www.scrum.org/resources/blog/create-faster-and-more-accurate-forecasts-using-probabilities)
- [Troy Magennis, Forecasting using data (split rate)](https://hanssamios.com/dokuwiki/troy_magennis_-_forecasting_using_data_-_quickly_answering_how_big_how_long_and_how_likely)
- [OpenAI: Inside the Codex sandbox](https://openai.com/index/inside-the-codex-sandbox/); [Codex issue 4775 (timeouts)](https://github.com/openai/codex/issues/4775)
- [OpenHands sandboxes overview](https://docs.openhands.dev/openhands/usage/sandboxes/overview.md); OpenHands `sandbox_config.py` mirror (LOW)
- [SWE-agent deep dive (consecutive timeouts)](https://dev.to/truongpx396/swe-agent-deep-dive-build-your-own-guide-ade) (LOW)
- Claude Code issue reports on orphaned background children, for example [#93794](https://claudeissues.com/issue/93794-background-jobs-in-a-bash-tool-call-are-orphaned-not-reaped-39-yes-processes-peg) and [#68647](https://claudeissues.com/issue/68647-bash-tool-runaway-child-processes-are-memory-uncapped-and-outlive-their-parent-s) (LOW, user reports)

Internal inputs: `.planning/PROJECT.md`; the todos for branching, the OOM kill, claim-on-spawn, the dynamic role and the harness audit; `grugops-roadmap-proposal.md`; `agent-factory/config/factory.config.md` (`delivery`); `agent-factory/workflows/17-task-claim.md`; `agent-factory/contracts/context-note.md`; `agent-factory/seed/memory-bank/plans/metrics.md`.

---
*Feature research for: grugops v3.2 Branching, safe runs and roadmap*
*Researched: 2026-12-16*
