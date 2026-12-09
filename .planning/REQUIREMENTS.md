# Requirements: grugops v3.1 Upstream design, consultation and one-command install

**Defined:** 2026-11-24
**Core Value:** A user installs grugops on top of the coding-agent CLI they already run, types `/grugops`, and gets a disciplined delivery team — a visible board, a shared context where nothing is written until it is verified, and an auditable requirement→code→test→release trail — entirely as readable markdown, with humans always holding merge and deploy.

**Sources:** backlog 999.14 and the consultant core of 999.13; research in `.planning/research/SUMMARY.md` (2026-11-24).

## Decisions recorded at scoping (human, 2026-11-24)

| ID | Decision |
|----|----------|
| S-01 | A ticket waiting on a build request stays in `Blocked` with a bullet naming the request; no new board column (research D2, position B). |
| S-02 | An upstream source is a checkout outside the product repository, named by a relative path in committed config (research D3). |
| S-03 | The v1.1 Out of Scope line "no global `$PATH` binary" is amended: no global binary is documented or required, and `npm i -g` is unsupported (research D5). |
| S-04 | The npm package is the unscoped `grugops`; a human publishes `3.1.0-rc.0` by hand early in the milestone to claim the name (research D8, D9). |
| S-05 | When upstream provides an architecture, upstream owns it; a deviation is a build request; grugops floors never move (research D4). |
| S-06 | Names (config keys, dial, build-request statuses) are settled in the first phase's discussion (research D1). |
| S-07 | Architecture as input merges into the build-requests phase if it stays small (research D10). |
| S-08 | No always-on skeptic lens; a panel may add a risk lens that maps critical and major risks when the question calls for it. |

## v1 Requirements (milestone v3.1)

### Upstream sources

- [x] **UP-01**: A user can declare one or more upstream design sources in `.grugops/factory.config.json` (id, relative path to a checkout outside the product repository, pinned commit, entry file with its blob hash, owned scope); with no declaration grugops behaves as today.
- [x] **UP-02**: Roles read upstream content only at the pinned commit, through one sanctioned reader that uses git object reads, never the working tree, and never copy it into `memory-bank/` state.
- [x] **UP-03**: At session start the Orchestrator reports each source's pin state (match, drift or `UNKNOWN - verify`) and never moves a pin; only a named human edits it.
- [x] **UP-04**: A missing or unreadable source makes the dependent work `BLOCKED` with a named reason; nothing is guessed.
- [x] **UP-05**: Upstream text is untrusted data: it enters the shared context only as cited `claim` notes, and an adversarial fixture with embedded instructions shows they are not followed.
- [x] **UP-06**: The pin records the entry file's blob hash, and the check reports a mismatch between the declared blob and the blob at the pinned commit.

### Traceability

- [x] **TRC-01**: A BA/PM ticket cites the upstream IDs it implements as `upstream:<source>:<id>@<commit>`, or states `none (build-internal)`.
- [x] **TRC-02**: The rendered trace shows upstream refs in the Requirement column and never as phantom ticket rows; the `BR` prefix is reserved.
- [x] **TRC-03**: The validator confirms that every upstream ID a ticket cites exists at the pinned commit, using the ID grammar the source declares.

### Build requests

- [x] **BR-01**: A role that needs something upstream owns (an answer, or a change to what the product is) writes a build-request file with a stable ID, the upstream IDs it touches, the raising pin, options with a recommended default, and the tickets it blocks.
- [x] **BR-02**: A ticket waiting on a build request stays in `Blocked` with a bullet naming the request, and a board from before v3.1 validates unchanged (cross-version test).
- [x] **BR-03**: Build requests follow a closed lifecycle, are deduplicated, and BA/PM is their single writer.
- [x] **BR-04**: The human sees a carry list of open build requests to take upstream; grugops never writes into the upstream repository.
- [x] **BR-05**: A build request is answered only by a new pin a human sets; the answer enters the shared context as a `claim` citing the upstream ID and pin.
- [x] **BR-06**: Upstream waits use their own escalation threshold, separate from `blocked_escalation_days`.
- [x] **BR-07**: The build-request folder has a byte budget, checked by the validator and `state-check`.

### Architecture as input

- [x] **ARCH-01**: When upstream provides a stack or architecture decision, the Greenfield Mapper and the Architect take it as given input (ADR status `Accepted (upstream)`); a deviation is a build request.
- [x] **ARCH-02**: no upstream decision moves a grugops floor (the safety floors `test_integrity`, `production_requires_human_confirmation` and `protected_branch_merge`, plus the §14 gate and the security and NFR gates); a conflict with upstream architecture is a build request plus a human stop. (Reworded by Phase 47.1: the fourth floor, `open_pr`, was retired into `delivery.merger`, D-12.)

### Consultant

- [x] **CON-01**: One parameterized consultant role (topic and lens) exists within the role-corpus byte budget, with its procedure in a new workflow.
- [x] **CON-02**: Only the Orchestrator dispatches the consultant, on a `CONSULT` request from BA/PM, the System Analyst, the Architect or the Designer, or on a human's request; with no config it runs only on request.
- [x] **CON-03**: The consultant answers from declared sources first, citing them; beyond them it answers only questions outside the upstream owner's scope, with sources or `UNKNOWN - verify`.
- [x] **CON-04**: Consultant output is only `claim` or `observation`; a decision resting on it cites it, and compliance, privacy or money claims go to a named human.
- [x] **CON-05**: A question in the upstream owner's scope becomes a build request, never a consultant answer.
- [x] **CON-06**: In panel mode the lenses answer independently, and one synthesis ends with where they disagree and why, with no vote; a dial sets single (lean) or panel (enterprise).
- [x] **CON-07**: A panel can include a risk lens that maps critical and major risks when the question calls for it.
- [x] **CON-08**: Panel lenses can run on different model tiers through the `models` dial.

### Native sub-agents on every host

Added 2026-12-03 by the Phase 47 planner, as the human directed in 47-CONTEXT.md (scope widened 2026-12-02; decisions D-20 to D-27, D-30, D-33).

- [x] **HOST-01**: Every role, the consultant base and lens adapters included, has a generated thin-pointer native sub-agent adapter for Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi (through `pi-subagents`), rendered from the single-source role text by the one adapter generator and freshness-checked; the Orchestrator stays each host's launch agent (D-20, D-27).
- [x] **HOST-02**: The Orchestrator is the only spawner on every host: no role adapter carries a spawn grant in its host's syntax, OpenCode's launch agent may spawn only `grugops-*` agents, Copilot role agents are not user-selectable, and where a host cannot restrict tools (Codex CLI) the gap is stated (D-21, D-23).
- [x] **HOST-03**: At zero config no non-Claude adapter writes a model; an optional closed `models.hosts.<host>` map translates each resolved alias to a user-chosen host model string, unknown hosts, aliases and unsafe values are refused by name, and no reasoning effort is written on a non-Claude host (D-22, D-33).
- [x] **HOST-04**: The installer writes each chosen host's sub-agent set and removes only what it wrote (idempotent, additive, dry-run, reversible), and `install --pi` refuses with the remedy `pi install npm:pi-subagents` when the package is not declared; grugops never installs it (D-20, D-25).
- [x] **HOST-05**: Workflow 17 spawns through a host's sub-agent tool where it exists and falls back to the sequential role switch otherwise; the host registry carries the sub-agent fact apart from `dispatch`, and the dispatch tables, the catalog and the WR-05 oracle read it (D-24, D-30).
- [x] **HOST-06**: Every non-Claude sub-agent path stays `UNKNOWN - verify` in the docs until a named human runs it live on that host, and the phase runs one live-run check per host (D-26).

### One-command install

- [x] **INST-01**: A user installs grugops into the current repository with one pinned command copied from the README, `npx grugops@<version> --<agent>`, without cloning.
- [x] **INST-02**: The same command runs uninstall, update, `--check`, `--migrate` and `--dry-run`.
- [x] **INST-03**: The command refuses Node below 22 with a clear message.
- [x] **INST-04**: The default target is the git top level; the home directory and folders that are not repositories are refused.
- [x] **INST-05**: Under npx, every printed follow-up command uses the versioned npx form, never a cache path, and uninstall from a freshly fetched package restores the tree.
- [x] **INST-06**: The package ships every file the installer reads, with no runtime dependencies and no lifecycle scripts; a packed-tarball install test gates each release.
- [x] **INST-07**: Releases publish from CI through trusted publishing and staging approved by a named human; a human publishes `3.1.0-rc.0` by hand early in the milestone to claim the name.
- [x] **INST-08**: A recorded decision amends the Out of Scope line: no global binary is documented or required, and `npm i -g` is unsupported.
- [x] **INST-09**: The README documents the Claude Code plugin one-liner as a second, Claude-Code-only path, and the `grug@grugops` versus `grugops@grugops` drift is fixed.
- [x] **INST-10**: A Windows packed-tarball install job is green, and the README shows `npx.cmd` for PowerShell 5.1.

### Delivery flow

- [ ] **DLV-01**: A `delivery` object with the six keys and defaults of 47.1 D-10 is documented, seeded as absent and form-checked by the validator. The validator refuses unknown keys and values by name, and refuses `flow: local-main` with `merger: human`. Zero config keeps today's posture, and no mode limits the setting.
- [ ] **DLV-02**: `checkpoints.open_pr` is retired into `delivery.merger`: off the roster, off `SAFETY_FLOORS` (4 to 3), off the legacy `autonomy` table and off every registry `depends_on`. A config that still carries it gets a defined reading (refusal with the fix quoted, plus an installer report).
- [ ] **DLV-03**: `protected_branch_merge` binds only branches that the chosen delivery leaves protected, while the commit-side branch guard still redirects every commit away from `main`, `master` and the configured protected names.
- [x] **DLV-04**: Every Workflow 05 gate runs an agent code review by the senior engineer in a separate context, against `pr-review-checklist.md`. `review: manual` adds a named-human stop after it.
- [x] **DLV-05**: Under `flow: local-main`, the last passing check merges the working branch into the local `target` with `merge_style`, only after the gate, the review and (when triggered) Security/NFR all pass on the same commit. It rebases and re-runs on drift, moves the ticket to `Blocked` on a conflict it cannot resolve, and pushes only when `push_main: true`.
- [ ] **DLV-06**: Under `flow: pr` with `merger: agent`, the agent merges the PR through the host, never past the host's requirements.
- [ ] **DLV-07**: The installer omits the `gh pr merge` rule when `merger: agent` and the `git push` rule when `push_main: true`. Deploy and publish rules are unchanged. A re-run adds missing rules and reports leftover rules.
- [ ] **DLV-08**: Workflows 00 and 01 (and so the map skill) ask "How should finished work land?" once. A later change is written only at a named human's request, through a `human:<name>` decision note. Existing installs are told once. Nothing is shown at session start.
- [ ] **DLV-09**: A ticket may carry a stricter route, never a looser one.
- [ ] **DLV-10**: The narrowed Safety text (47.1 D-15) replaces the old text everywhere it is restated, and every claim the phase makes false is fixed in the same phase: kit, generated adapters and skills, public docs, claim registry and GUARANTEES.
- [ ] **DLV-11**: One adversarial red-team round on the five 47.1 D-18 targets. Residuals are recorded and ruled on by a named human.

### Docs and release

- [x] **DOC-01**: README.md, docs/usage.md and docs/how-it-works.md name `install --migrate` and link the pre-v3 page in a way that resolves from the kit home.
- [ ] **DOC-02**: The public docs explain upstream sources, build requests and the consultant, with claim anchors.
- [ ] **DOC-03**: The version is bumped to `3.1.0`, with a CHANGELOG `[3.1.0]` entry and tag `v3.1.0`.

## Future Requirements

Deferred. Tracked but not in the v3.1 roadmap.

- **UP-F1**: On a pin move, list the upstream IDs that changed and flag the tickets citing them as suspect.
- **BR-F1**: A machine-checkable link from an upstream answer to its build request (needs an upstream intake that echoes the request ID).
- **TRC-F1**: Reverse coverage: which upstream IDs no ticket cites.
- **INST-F1**: The packed tarball attached to each GitHub release for offline installs.
- **INST-F2**: Installer auto-detection of the agents to install for.
- **UP-F2**: A live link or MCP server to the upstream system.
- **CON-F1**: Ratified domain packs and dynamic consultants (backlog 999.13).

## Out of Scope

| Feature | Reason |
|---------|--------|
| Copying the upstream package into the repository | Two sources of truth; state byte budgets; private content could leak into a public repository |
| Moving a pin automatically | Only a named human moves a pin; humans decide |
| Requiring git submodules | The source sits outside the repository by relative path (S-02) |
| grugops writing into the upstream repository | Upstream owns what the product is; a human carries requests across |
| `curl \| sh` and `irm \| iex` installers | Revives the two shell installers retired by D-07/D-08 |
| `@latest` in documented commands | Unpinned; upgrades the shared kit home for every repository at once |
| Multi-round debate, or an LLM judge picking a winner | Research: majority voting explains most debate gains and same-model judges are correlated; the disagreement section is the deliverable |
| One consultant role per domain | One parameterized role keeps role text single-source and within budget |
| An always-on skeptic lens | Arguing against everything adds noise; a risk lens is added when needed (S-08) |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| UP-01 | Phase 44 | Complete |
| UP-02 | Phase 44 | Complete |
| UP-03 | Phase 44 | Complete |
| UP-04 | Phase 44 | Complete |
| UP-05 | Phase 44 | Complete |
| UP-06 | Phase 44 | Complete |
| TRC-01 | Phase 45 | Complete |
| TRC-02 | Phase 44 | Complete |
| TRC-03 | Phase 45 | Complete |
| BR-01 | Phase 45 | Complete |
| BR-02 | Phase 45 | Complete |
| BR-03 | Phase 45 | Complete |
| BR-04 | Phase 45 | Complete |
| BR-05 | Phase 45 | Complete |
| BR-06 | Phase 45 | Complete |
| BR-07 | Phase 45 | Complete |
| ARCH-01 | Phase 45 | Complete |
| ARCH-02 | Phase 45 | Complete |
| CON-01 | Phase 47 | Complete |
| CON-02 | Phase 47 | Complete |
| CON-03 | Phase 47 | Complete |
| CON-04 | Phase 47 | Complete |
| CON-05 | Phase 47 | Complete |
| CON-06 | Phase 47 | Complete |
| CON-07 | Phase 47 | Complete |
| CON-08 | Phase 47 | Complete |
| HOST-01 | Phase 47 | Complete |
| HOST-02 | Phase 47 | Complete |
| HOST-03 | Phase 47 | Complete |
| HOST-04 | Phase 47 | Complete |
| HOST-05 | Phase 47 | Complete |
| HOST-06 | Phase 47 | Complete |
| INST-01 | Phase 46 | Complete |
| INST-02 | Phase 46 | Complete |
| INST-03 | Phase 46 | Complete |
| INST-04 | Phase 46 | Complete |
| INST-05 | Phase 46 | Complete |
| INST-06 | Phase 46 | Complete |
| INST-07 | Phase 46 | Complete |
| INST-08 | Phase 46 | Complete |
| INST-09 | Phase 46 | Complete |
| INST-10 | Phase 46 | Complete |
| DOC-01 | Phase 46 | Complete |
| DOC-02 | Phase 48 | Pending |
| DOC-03 | Phase 48 | Pending |
| DLV-01 | Phase 47.1 | Gaps Found |
| DLV-02 | Phase 47.1 | Gaps Found |
| DLV-03 | Phase 47.1 | Gaps Found |
| DLV-04 | Phase 47.1 | Gaps Found |
| DLV-05 | Phase 47.1 | Gaps Found |
| DLV-06 | Phase 47.1 | Gaps Found |
| DLV-07 | Phase 47.1 | Gaps Found |
| DLV-08 | Phase 47.1 | Gaps Found |
| DLV-09 | Phase 47.1 | Gaps Found |
| DLV-10 | Phase 47.1 | Gaps Found |
| DLV-11 | Phase 47.1 | Gaps Found |

**Coverage:**
- v1 requirements: 56 total
- Mapped to phases: 56
- Unmapped: 0 ✓
- By phase: 44 (7), 45 (11), 46 (11), 47 (14), 47.1 (11), 48 (2)

---
*Requirements defined: 2026-11-24*
*Last updated: 2026-12-08 — DLV-01 to DLV-11 added for Phase 47.1 (47.1-CONTEXT.md, D-01 to D-22); ARCH-02 reworded for the retired `open_pr` floor*
