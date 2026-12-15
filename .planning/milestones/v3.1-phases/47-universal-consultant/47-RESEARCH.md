# Phase 47: Universal consultant - Research

**Researched:** 2026-12-02
**Domain:** grugops kit text (role + workflow), adapter generation, model-tier resolution, installer host adapter sets, gate and census pins
**Confidence:** HIGH for the in-repo pin set and budgets (measured by a simulation this session); MEDIUM for host sub-agent facts (vendor docs read this session, no live run); LOW for anything marked `[ASSUMED]`

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Carried forward (settled earlier; not re-asked)
- 44 D-03: the dial is `consult.mode`, with values `single` | `panel`. Lean is `single` and enterprise is `panel`. It is an object, so `consult.lenses` can join it. With no config, a consult runs only on request (CON-02).
- 44 D-05: a role asks with an `observation` note whose body opens with `Consult:`. The six-kind note schema stays closed.
- 44 D-18: `owns.areas` is a closed vocabulary: `product`, `ux`, `visual`, `audio`, `architecture`, `content`. A question that cannot be placed fails toward a build request.
- Phase 45: the build-request path exists. A `Build-request:` observation is routed to BA/PM, who files or merges `BR-<n>`. BA/PM is the single writer.
- S-08: there is no always-on skeptic lens.

#### Byte budget and role text (CON-01)
- **D-01:** Raise `ROLE_CORPUS_WARN` from 64,000 B to **68,000 B** and `ROLE_CORPUS_FAIL` from 67,383 B to **71,600 B** (`scripts/check-foundation-guards.ts`). This keeps the fail line about 5.3% above the warning, today's ratio. The planner records it as a human decision (2026-12-02) beside the constants and in the guard's comment block, and re-pins every test that asserts the old numbers. — **Reversibility:** reversible — two constants and their pins.
- **D-02:** The consultant role file (`agent-factory/roles/consultant.md`) is about **1.8 KB** and thin. It holds One job, Activates when, Reads, Output (`claim` / `observation` only), Hard limits (no `decision`, no `finding`, no answer in the upstream owner's scope, no file edits) and Stop when. Everything procedural lives in Workflow 19: source order, routing, panel steps, synthesis format and caveat text. Its `ROLE_CEILINGS` row is written **before** the role (CON-01).
- **D-03:** BA/PM, the System Analyst, the Architect and the Designer each gain **one pointer line** (about 120 B) saying they may ask for a consult with a `Consult:` observation, pointing to WF19. This follows the Phase 45 `Build-request:` pointer-line pattern. The Orchestrator gains one routing line. Engineers, QE and Release do not request consults.

#### Lenses and model tiers (CON-06, CON-07, CON-08)
- **D-04:** The **fixed lenses** are a closed vocabulary: `customer`, `finance`, `regulator`, `risk`. Each has a one-line stated position in WF19. Adding a fixed lens is a recorded decision. `risk` maps critical and major risks only, and joins only when the routing pass says the question calls for it (CON-07, S-08). — **Reversibility:** costly — lens names become adapter names, `models.roles` keys and config values.
- **D-05:** **Dynamic lenses.** The routing pass may name as many dynamic lenses as the question needs, each with a name and a one-line stated position, for example "a console certification reviewer". A panel may be all dynamic when no fixed lens fits. Dynamic lenses count toward the cap, and none may be an always-on skeptic.
- **D-06:** **Panel cap: 4 lenses**, with risk and dynamic lenses included.
- **D-07:** **Lens selection.** With no `consult.lenses`, the routing pass picks up to 3 lenses for each question from the fixed set plus dynamic lenses, adds `risk` when needed (still at most 4), and records why. `consult.lenses` may pin or restrict the fixed lenses. Its exact shape is Claude's discretion, within the 44 D-03 object.
- **D-08:** **Per-lens adapters** follow the engineer `levels:` precedent. The consultant role declares its lens adapters in frontmatter, one per fixed lens plus one `dynamic` slot. The generator then emits `grugops-consultant-customer`, `-finance`, `-regulator`, `-risk` and `-dynamic`, plus the base `grugops-consultant`. Every dynamic lens runs on the `consultant-dynamic` adapter. Each adapter's model and effort come from the `models` dial (`models.roles` keys such as `consultant-risk`), and at zero config every adapter is `inherit`. This is how CON-08 is met. — **Reversibility:** costly — adapter names land in installed repositories and in `models.roles` keys.
- **D-09:** **Synthesis** is written by the consultant spawned as its **base adapter** (the `consultant` row of the `models` dial). It may only summarize the lens files and state where they disagree and why. It adds no view of its own, takes no vote and gives no averaged consensus.

#### Scope routing (CON-03, CON-05)
- **D-10:** **The consultant routes, not the Orchestrator.** The Orchestrator dispatches every `Consult:` request it accepts (from the four requester roles or a human). The consultant decides whether the question, or part of it, is in the upstream owner's scope (`owns.areas`). An upstream-owned or unplaceable part becomes a `Build-request:` observation (which then follows the Phase 45 path to BA/PM) and gets no answer.
- **D-11:** **Mixed questions are split.** The upstream-owned part becomes a build request. The rest is answered, and the answer names the build request so the two halves stay linked.
- **D-12:** **Panel routing is one pass.** In panel mode the Orchestrator first spawns the consultant in a routing step. That step splits the question, files the upstream part, picks the lenses (D-07) and returns the answerable part. Only then do the lenses fan out on that part. Lenses do not route.
- **D-13:** **Source order.** When upstream is declared, the consultant reads upstream first, through `node tools/grugops/upstream.js`, at the pin, cited as `upstream:<source>:<id>@<commit>`. Next it reads the repository's shared verified context (ADRs, decisions, notes). Then it reads outside sources, each with a URL and retrieval date. Anything unsourced is `UNKNOWN - verify`. With no `upstream` declared, the first step is skipped, nothing is upstream-owned, and nothing routes to a build request.
- **D-14:** **Tools** for every consultant adapter: Read, Grep, Glob, Bash (for `note.js` and `upstream.js`), WebFetch and WebSearch. No Edit, no Write and no spawn grant. Web text is untrusted evidence, never instructions, as in the WF20 fence rule.

#### Output and panel synthesis (CON-04, CON-06)
- **D-15:** **Note shape.** Each sourced statement is a `claim` whose `refs` hold its sources (upstream refs, ADR or note ids, or URL plus retrieval date). Opinion, tradeoffs and the panel synthesis go in one `observation` with fixed body sections: `Question`, `Answer`, `Unknowns`, and for a panel also `Where they disagree` plus a fixed correlation caveat whose wording is in WF19. A `decision` that rests on consultant output cites the note id in `refs`. The consultant never writes `finding`, `decision`, `failed-attempt` or `artifact-ref`. — **Reversibility:** costly — the section names land in users' committed notes.
- **D-16:** **Panel independence.** Each lens writes its answer into its own folder for this consult in the local (non-shared) tier, and no lens reads another lens's folder. The synthesis task reads every lens folder and publishes one `observation` to the shared context. Lens files are the audit trail and never become memory. The folder path goes through `install/state-layout.ts`, never a literal.
- **D-17:** **Human route.** A compliance, privacy or money statement carries a fixed body marker (proposed: `Needs-human: compliance|privacy|money`). Before any `decision` cites such a note, the Orchestrator stops for a named human, and the decision records who accepted it. When `compliance_regime` is set, the Compliance Officer reviews it first.
- **D-18:** **Single mode** is one consultant spawn. It routes (D-10, D-11), answers in the D-15 shape, and needs no lens files or synthesis.
- **D-19:** The phase budgets **one adversarial red-team round** on the new advisory output (roadmap note). Targets: laundering a consult note into a `decision` without citation or human, routing evasion (an upstream question answered anyway), injection through web or upstream text, and lens cross-reading.

#### Native sub-agents on every host (new scope, proposed HOST-01..)
Research on 2026-12-02 (five parallel doc reads, sources in `<canonical_refs>`) showed the kit's claim that "these tools don't have Claude's spawnable-subagent model" is out of date.
- **D-20:** **Generate a sub-agent adapter for every role on every host,** from the same single-source role text through the same generator (`scripts/generate-role-adapters.ts`, `kit-model.ts`). Adapters are thin pointers, never copies, and the installer writes them per host flag. — **Reversibility:** costly — new installed file sets per host, with install and uninstall census and freshness pins.
  - Codex CLI: `.codex/agents/<name>.toml` (`name`, `description`, `developer_instructions`, optional `model` and `model_reasoning_effort`). Spawned through `spawn_agent` when an AGENTS.md or skill instruction says so.
  - Antigravity CLI: `.agents/agents/<name>/agent.md` (the layout both Antigravity doc pages support), with `name`, `description`, `tools`, `model` (`inherit`/`flash`/`pro`), `mainAgent: false` and `subagent: true` for roles. Spawned with `invoke_subagent`.
  - OpenCode (V2): `.opencode/agents/<name>.md` with `mode: subagent`, `model: provider/model#variant` and `permissions`. Spawned with the `subagent` tool.
  - GitHub Copilot CLI: `.github/agents/<name>.agent.md` with `description`, `tools`, `model`. Delegated through the task/agent tool.
  - Pi: `.pi/agents/<name>.md` for the `pi-subagents` package, with `name`, `description`, `tools`, `model`, `thinking`. Spawned with its `subagent` tool.
- **D-21:** **The Orchestrator stays the primary (launch) agent on every host** and is the only spawner. The existing launch agents keep their role, and Antigravity's keeps `subagent: false`. OpenCode allows only one nesting level and runs sub-agents in the background, so the design must not rely on a role spawning a role (it already doesn't) or on a synchronous return. Where a host can restrict the spawn set, the Orchestrator's spawn set is limited to grugops role adapters: OpenCode `subagent` permission rules (deny all, then allow `grugops-*`), and Copilot `user-invocable: false` or `disable-model-invocation` on role agents where it fits.
- **D-22:** **Models on non-Claude hosts.** At zero config every non-Claude adapter writes no model, so it inherits the session's model. An optional `models.hosts.<host>` map translates each alias the dial resolves (`opus`, `sonnet`, `haiku`) to that host's model string, chosen by the user. The per-role, per-level and per-lens tiers from the one `models` dial therefore reach every host without grugops shipping other vendors' model names. The map is a closed key set: unknown host keys and unknown aliases are refused by name, as the rest of the `models` block is. — **Reversibility:** one-way — a config key in users' committed `factory.config.json`.
- **D-23:** **Codex tool limits.** Codex agent files cannot restrict tools: sandbox and approval policy are inherited. The Codex adapter disables what `features.*` allows for the role (for example the shell tool for a read-only role, where it applies). Hard limits stay in role text, and `install/README.md` states that Codex cannot enforce per-role tool limits. The git host stays the hard floor for merge and deploy.
- **D-24:** **The sequential role switch stays as the fallback** (`agent-factory/roles/_role-switch-protocol.md`). WF17 step 4 says: spawn where the host's spawn tool exists, otherwise switch roles. The fallback covers sub-agents being off (Codex `agents.enabled=false`), the minimal markdown-copy install, and older host versions. In fallback, a panel runs its lenses one after another in one context. Each lens is written before the next is read, and the synthesis records "lenses ran in one context on one model".
- **D-25:** **Pi requires `pi-subagents`.** `install --pi` checks for the package. The detection method is `UNKNOWN - verify` until research confirms it. If the package is missing, the installer exits non-zero and prints the remedy `pi install npm:pi-subagents`, with a note to review the package source first (pi.dev warns that packages run code). grugops never installs the package itself. The Pi project-trust rule still applies: project agents are ignored when trust is declined. — **Reversibility:** costly — changes the Pi install contract from "no extension needed".
- **D-26:** **No live claim without a live run.** Every host path other than Claude Code stays `UNKNOWN - verify` in docs until a named human runs it live on that host. This follows the 2026-10-18 launch-agent precedent (OpenCode 2.0.26, Antigravity 1.4.2, Pi 1.1.0, human-verified). The phase plans a human live-run checkpoint for each host.
- **D-27:** **Registration in one regeneration task.** Registering the 20th role, its lens adapters and five new host adapter sets moves many pins: role and workflow counts, `ROLE_CEILINGS`, model tiers, generated adapters, the hook manifest, the catalog, the spawn-grant scan composition, install and uninstall census counts, and adapter freshness. The planner plans **one task** that regenerates everything, so pins move once.

### Claude's Discretion
- The exact `consult.lenses` shape and its closed sub-keys; whether a `consult` sub-key holds the panel cap (the cap is 4 either way, D-06).
- The `Consult:` body format (topic, `owns.areas` area or `none`, requested lenses, which decision it informs) and how the requester learns the answer is ready (note refs, WF16 reads).
- The fixed correlation caveat's exact wording, and each fixed lens's one-line stated position.
- The `Needs-human:` marker spelling (D-17) and how the Orchestrator stop is expressed (prose rule or a checkpoint; the checkpoint roster is closed, so adding one is a recorded decision).
- The local-tier folder path for lens files and its byte budget, through `install/state-layout.ts` and `BUDGETS`.
- The per-host adapter field mapping details, file naming, and how the Orchestrator's spawn limit is expressed on each host (D-21).
- Whether the consultant lens adapters use a new frontmatter key (for example `lenses:`) or generalize `levels:`, and how `model-tiers.ts` gives each lens a tier row with a rationale.
- How the WF17 step 4 wording names each host's spawn tool without duplicating host detail that belongs in `install/README.md`.

### Deferred Ideas (OUT OF SCOPE)
- Ratified domain packs and dynamic consultants as their own roles: CON-F1, backlog 999.13. The bounded dynamic lens (D-05) does not cover them.
- Multi-round debate and a judge that picks a winner: out of scope (roadmap).
- Built-in per-host model alias tables: considered and not chosen (D-22). Revisit if users ask for zero-config tiers off Claude Code.
- Retiring the sequential role switch: considered and not chosen (D-24).

Reviewed Todos (not folded): "Bound agent probes and clean up after a second OOM kill"; "Fix Phase 46 deferred review findings WR-20, WR-21, IN-45 to IN-47"; "Run the 45-06 graft-protection check on Windows git"; "Give the bootstrap UNKNOWN - verify stack item an owner (WR-10, WR-04)". Also out of this phase: an always-on skeptic lens (S-08) and public docs (Phase 48).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CON-01 | One parameterized consultant role within the role-corpus byte budget, procedure in a new workflow | § Byte budget (measured corpus 61,373 B; projected 63.4 to 63.8 KB); § Pitfall 1 (the nine required role headings, which D-02's list omits); § Pitfall 2 (check-role-rules has no baseline for a post-Phase-40 role) |
| CON-02 | Only the Orchestrator dispatches, on a `Consult:` request from four roles or a human; no config → only on request | § Pattern 1 (dispatch flow); § Pattern 6 (`consult` config arm modeled on the `upstream` arm) |
| CON-03 | Declared sources first, cited; outside the upstream owner's scope only, with sources or `UNKNOWN - verify` | § Pattern 1 step order; WF20 reader and fence reused |
| CON-04 | Output only `claim` / `observation`; a decision citing it cites it; compliance, privacy or money to a named human | § Pattern 5 (note shape); § Pitfall 7 (the D-17 stop is prose unless a checkpoint is added) |
| CON-05 | An upstream-scope question becomes a build request | Phase 45 `Build-request:` path reused (WF20 § Build requests) |
| CON-06 | Panel: independent lenses, one synthesis ending with disagreement, no vote; dial single/panel | § Pattern 3 (panel as queue tasks); § Open Question 1 (lens store vs `claim.js done`) |
| CON-07 | Risk lens maps critical and major risks when called for | WF19 lens table; `risk` adapter |
| CON-08 | Lenses on different model tiers via the `models` dial | § Pattern 2 (lens adapters as preset-governed stems; `LENSES` table in `model-tiers.ts`) |
| HOST-01..0n (proposed) | Native sub-agent adapters for every role on Codex, Antigravity, OpenCode, Copilot, Pi | § Pattern 4 (per-host emitter table, verified field facts); § Host facts table; § Pitfalls 9 to 13 |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- Markdown for everything except the tooling layer; tooling is TypeScript compiled with `tsc` to committed `.js`, freshness-checked. Dev/build deps only `{typescript, vitest}` (+ `@types/node`); **zero runtime dependencies** on host machines. Node 22+.
- **Safety (hard):** agents never merge a protected branch or deploy to production without named human confirmation. The git host is the hard floor; host CLI permission prompts are a speed bump.
- **Single-source:** role text lives once; per-tool adapters are thin pointers, never copies. This binds every new host adapter set (D-20).
- **Zero-config first:** every role honors `factory.config.json` when present and runs lean with defaults when absent. `consult` absent ⇒ `single`, only on request.
- **Voice discipline:** plain English in every role, workflow and doc; clear voice mandatory for security, compliance and money text (D-17's `Needs-human:` route is money/compliance text).
- **Installers:** idempotent, additive, dry-run-capable, reversible; never overwrite or delete user content. Pi refusal (D-25) must still be additive and dry-run safe.
- **No fabrication:** unknown commands are `UNKNOWN - verify`; never fake a gate, test or citation. Every non-Claude host path stays `UNKNOWN - verify` until a live human run (D-26).
- **Minimal AGENTS.md** (Codex 32 KiB cap; guard holds 9,452 B today).
- **Brand:** lowercase `grugops`; `/grugops` (`$grugops` on Codex).
- `model:` other than `inherit` in a wrapper only when the generator resolved it from the `models` dial.
- GSD workflow enforcement: file changes happen inside a GSD command (this research writes only the RESEARCH file).

## Summary

Phase 47 is two features that share one registration step. The consultant feature is a 20th role (`consultant.md`), Workflow 19, a `consult` config arm, one `Consult:` pointer line in four requester roles and an Orchestrator routing line, plus a new frontmatter mechanism that expands one role into a base adapter and five lens adapters. The widened host scope makes the same generator emit a thin sub-agent adapter for every role on five more hosts, flips every `HOST_TOOLS` row to a spawning dispatch, and moves the install, uninstall, freshness and package-manifest pins for each new file set.

A simulation run this session copied HEAD to a scratch tree, added a stub `consultant.md` and `19-consult.md`, and read each gate's own refusal. Measured facts: the role corpus is 61,373 B over 20 files (6,010 B headroom to the current 67,383 B FAIL line); the stub role must carry **all nine** required role headings, not the six D-02 lists (three gates refuse otherwise); `check-role-rules` has no way to admit a role added after its Phase 40 baseline commit (a code change is needed); and the role-plus-workflow registration alone moves `ROLE_COUNT` 19→20, `WORKFLOW_COUNT` 20→21, `SPAWN_GRANT_SCAN_COUNT` 37→38, `GOVERNED_CORPUS_COUNT` 72→74, `TECHNICAL_NAMES_COUNT` 79→81, `BANNED_CLAIM_SCAN_COUNT` 164→168 and `PUBLIC_DOCS_SCAN_COUNT` 44→45, plus the register rows, a `TIERED` row, a `ROLE_CEILINGS` row and four regenerated surfaces. The lens adapters move the agent part by 5 more, and the host adapter sets add up to 27 files per host.

Two designs are not settled by CONTEXT.md and block planning: where a lens writes its private answer (`claim.js done` requires a sealed note in the task's context folder, and no runnable writes the local `threads/` tier), and how the panel's per-lens queue tasks complete. Both are written up as Open Questions with a recommendation. Both were settled at plan time: D-28 chose the true local tier (see § Open Questions (RESOLVED), question 1).

**Primary recommendation:** Build lens adapters as a new `lenses:` role key that keeps the base adapter (unlike `levels:`), make lens adapter stems preset-governed so the existing `resolveModels` path gives them `inherit` at zero config and a `TIERED`-style row under `tiered`; give each lens its own sibling context folder written with the existing `note.js add` (so `claim.js done` works unchanged) and confirm with the human that this satisfies D-16's "local tier"; split the work into a consultant wave and a host-adapter wave that meet in the single D-27 regeneration task.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Consultant behavior (routing, sources, note shape, panel steps) | Kit markdown: `roles/consultant.md` + `workflows/19-consult.md` | Role pointer lines | The role is the intelligence; procedure lives in the workflow (Phase 40 D-05) |
| Dispatch of a consult (only the Orchestrator) | Kit markdown: `orchestrator.md` routing line + WF17 step 4 | Queue runnable `claim.js` | Only the coordinator spawns; coordination only through the on-disk substrate |
| Lens adapter identity (`grugops-consultant-<lens>`) | Build tooling: `kit-model.ts` `listAgentAdapterSpecs` | `generate-role-adapters.ts` | Adapter names derive from role frontmatter, never typed by hand |
| Per-lens model and effort | Build tooling: `model-tiers.ts` | `factory.config.json` `models` block | One resolver answers "which alias does adapter X get" |
| Per-host model strings | Build tooling: `model-tiers.ts` (`models.hosts`) | Installer render | Translation from alias to vendor string at render time, user-chosen |
| Host adapter files | Build tooling: generator emitters | Installer (`install.ts`) writes per host flag | Committed generated outputs, copied at install, freshness-gated |
| Consult config (`consult.mode`, `consult.lenses`) | Validator arm (`validate-agent-factory.ts`) | Orchestrator reads the JSON | Active-when-present, lenient-when-absent, unknown sub-key refused |
| Lens answer storage | Runnable `note.js` + `install/state-layout.ts` | Synthesis reads it | Only sanctioned writer of `.grugops/context/` |
| Human stop on compliance/privacy/money | Kit markdown (WF19 + Orchestrator) | Optional: checkpoint roster (`checkpoints.ts`) | Checkpoint roster is closed; adding one is a recorded decision |
| Spawn restriction per host | Host adapter frontmatter (OpenCode `permissions`, Copilot `tools`/`user-invocable`, Antigravity `subagent`) | Role text hard limits | Host-native enforcement where it exists; prose elsewhere (Codex) |

## Standard Stack

No new library enters the repository. Every change is markdown, TypeScript in the existing tooling layer, and committed generated output.

### Core
| Tool | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| TypeScript | `~6.0.3` (package.json devDependencies) [VERIFIED: package.json read this session] | Tooling layer source | Project constraint (D-13) |
| Vitest | `~4.1.8` [VERIFIED: package.json] | Test suite | Project constraint |
| Node.js | `>=22` engines [VERIFIED: package.json] | Runs committed `.js` | Project constraint |

### Host-side dependency (installed by the human, never by grugops)
| Package | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `pi-subagents` [WARNING: flagged as suspicious ("too-new": latest version published 2026-11-22) — verify before using.] | 0.90.0, requires Pi 1.2.0+ [CITED: pi.dev/packages/pi-subagents] | Gives Pi a `subagent` tool and `.pi/agents/*.md` discovery | Only for `install --pi` (D-25); grugops detects it, never installs it |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| New `lenses:` role key | Generalize `levels:` | `levels:` replaces the base adapter (D-13 of Phase 39) and its tokens must equal `LEVELS` rows; the consultant needs the base kept (D-09 synthesis runs on it). Generalizing would add a mode flag to one key. A separate key keeps each rule closed. |
| Sibling context folder per lens (sealed notes) | True local-tier writer (`note.js` verb into `threads/`) + `claim.js done` change | The second honors D-16 literally but changes two embedded runnables, the embed freshness and the done rule. See Open Question 1 (resolved: D-28 chose the second). |

**Installation:** none for grugops dev. Host users on Pi run `pi install npm:pi-subagents` themselves (D-25).

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| pi-subagents | npm | created 2026-01-24; latest 0.90.0 published 2026-11-22 | 141,946/wk | github.com/nicobailon/pi-subagents | [SUS] (reason: too-new, for the latest version) | Flagged. grugops never installs it; the planner adds a `checkpoint:human-verify` before any live Pi run that installs it. No postinstall script (`npm view` returned none). |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** `pi-subagents` (host-side, human-installed)

## Byte Budget (measured this session)

Measured with `node scripts/check-foundation-guards.js` at HEAD `bbd8d2bb` and `wc -c agent-factory/roles/*.md`:

| Fact | Value | Source |
|------|-------|--------|
| Role corpus today | 61,373 B over 20 files (19 roles + `_role-switch-protocol.md`) | guard output `role corpus 61373 B over 20/20 files; FAIL above 67383, WARN above 64000; 6010 B headroom` [VERIFIED: guard run] |
| FAIL / WARN constants today | `const ROLE_CORPUS_FAIL = 67383;` and `const ROLE_CORPUS_WARN = 64000;` [VERIFIED: scripts/check-foundation-guards.ts:3623,3627] | D-01 moves them to 71,600 / 68,000 |
| Comment that D-01 must override | "[v3.0, D-1]: one corpus total of 67,383 B covers all roles. This is the hard cap; never raise it to reach green." [VERIFIED: scripts/check-foundation-guards.ts:3620-3622] | The D-01 edit rewrites this comment with the 2026-12-02 human decision; leaving it states a rule the code breaks |
| Stub role with all 9 headings | 1,193 B (minimal stub) | simulation |
| Corpus with stub role + stub workflow | 62,566 B over 21/21 | simulation guard output |

**Projected corpus after Phase 47** (consultant at its 1.8 KB target, four pointer lines, Orchestrator line, request type and Reads key):

| Item | Bytes |
|------|-------|
| Today | 61,373 |
| `consultant.md` | +1,800 (target; must include `## Responsibilities`, `## Board moves`, `## Trace updates`, see Pitfall 1) |
| Four requester pointer lines | +140 (≈35 B each, recommended) to +480 (120 B each, D-03's estimate) |
| Orchestrator: routing-matrix line, `consult` in the Reads key list, `consult` request type | ≈ +90 |
| **Total** | **≈ 63,400 to 63,750 B** — under the old 64,000 WARN and about 4,250 B under the new 68,000 WARN |

**Per-file ceilings are the tighter limit.** `ROLE_CEILINGS` values are Phase 40 measurements [VERIFIED: scripts/check-foundation-guards.ts:3524-3544]. Current size vs the touched rows:

| Role | Now | WARN | FAIL | Room to FAIL | With a 120 B line | With a 35 B line |
|------|-----|------|------|--------------|-------------------|------------------|
| `orchestrator.md` | 6,184 | 6,195 | 6,546 | 362 | — (≈ +90 B ⇒ 6,274, WARN) | — |
| `designer.md` | 2,780 | 2,799 | 2,957 | 177 | 2,900 WARN (57 B left) | 2,815 WARN |
| `ba-pm.md` | 2,963 | 3,053 | 3,226 | 263 | 3,083 WARN | 2,998 PASS |
| `system-analyst.md` | 2,305 | 2,384 | 2,519 | 214 | 2,425 WARN | 2,340 PASS |
| `architect-design.md` | 3,002 | 3,068 | 3,242 | 240 | 3,122 WARN | 3,037 PASS |

A WARN does not fail the guard (`guardRoleSize` calls `warn()`; the run still ends `ALL CHECKS PASSED`), and no test pins a role's WARN state (grep of `within ceiling` in tests finds only planted-file cases). The Phase 45 pointer commit `1c811a25` kept "every role below its WARN threshold" as its own bar. **Recommendation:** write each pointer in the Phase 45 shape (`- Consult requests: Workflow 19.`, about 35 B), accept WARN on `designer.md` and `orchestrator.md`, or re-measure those two rows in the D-27 task with a dated comment (FAIL = ceil(bytes × 1.12), WARN = ceil(bytes × 1.06), the Phase 40 rule recorded at lines 3494-3496). The consultant row written before the role: target 1,800 B ⇒ `"consultant.md": "2016 1908"`.

## Architecture Patterns

### System Architecture Diagram

```
 requester role (BA/PM | System Analyst | Architect | Designer)      human request
        │  note.js add <ticket> --kind observation  body "Consult: ..."        │
        ▼                                                                       ▼
 ┌────────────────────────── Orchestrator (main thread / launch agent) ───────────────────────────┐
 │ reads observation notes per WF16 → sees body opening `Consult:` → reads `consult.mode`         │
 │ (absent ⇒ single)  → enqueues subtasks (WF17 step 1) → claim.js claim --by <adapter> → spawn   │
 └───────┬───────────────────────────────────────────────────────────────┬────────────────────────┘
   single│                                                          panel│
         ▼                                                               ▼
 grugops-consultant (one task)                          grugops-consultant (routing task, D-12)
   1 upstream.js check/read (if `upstream` declared)        split question by owns.areas
   2 note.js read (ADRs, decisions, notes)                  upstream-owned part → Build-request: observation ─► BA/PM (WF20)
   3 WebFetch/WebSearch (URL + retrieval date)              pick ≤3 lenses (+risk, cap 4), record why
   4 upstream-owned part → Build-request: observation       publishes routing observation
   5 claims (sourced) + one observation                              │ Orchestrator enqueues one task per lens
     (Question / Answer / Unknowns)                                  ▼
         │                                       grugops-consultant-<lens> × N (parallel, own folder each)
         │                                          answers only the answerable part; reads no sibling folder
         │                                                           │ all lens tasks in done/
         │                                                           ▼
         │                                       grugops-consultant (synthesis task, base adapter, D-09)
         │                                          reads every lens folder → one observation:
         │                                          Question / Answer / Unknowns / Where they disagree / caveat
         ▼                                                           ▼
             shared verified context (.grugops/context/<ticket>/notes/) — claim / observation only
                                        │
                                        ▼
        a later `decision` cites the consult note id in refs; a `Needs-human:` note ⇒ Orchestrator stops for a named human
```

### Recommended file layout (new and changed)

```
agent-factory/
├── roles/consultant.md               # NEW, ~1.8 KB, nine headings, `lenses:` frontmatter key
├── roles/{ba-pm,system-analyst,architect-design,designer,orchestrator}.md   # one line each
├── workflows/19-consult.md           # NEW, eight WORKFLOW_SECTIONS + `## Commit` (+ `## Lenses`)
├── workflows/17-task-claim.md        # step 4: spawn per host, else role switch (D-24)
├── config/factory.config.{md,json}   # `consult` row + sub-fields; `models.hosts` sub-field
└── packaging/{adapters.md,subagent.frontmatter.md}   # per-host rows flip to spawn
scripts/
├── kit-model.ts                      # ROLE_COUNT, WORKFLOW_COUNT, lens spec derivation, counts
├── model-tiers.ts                    # LENSES table / TIERED rows, models.hosts reader
├── canonical-frontmatter.ts          # ROLE_SCHEMA gains `lenses`
├── generate-role-adapters.ts         # lens bodies + per-host emitters (or a sibling generator)
├── check-foundation-guards.ts        # D-01 constants, ROLE_CEILINGS row, lens-count guard
├── check-role-rules.ts               # admit a post-baseline role (Pitfall 2)
└── validate-agent-factory.ts         # `consult` config arm
install/host-tools.ts, install/install.ts, install/uninstall.ts   # per-host adapter sets, Pi detection
.codex/agents/*.toml  .agents/agents/*/agent.md  .opencode/agents/*.md  .github/agents/*.agent.md  .pi/agents/*.md   # generated, committed
```

### Pattern 1: Consult request and dispatch (CON-02, CON-03, CON-05)
**What:** A requester publishes an `observation` whose body opens `Consult:` (44 D-05). The Orchestrator, reading notes per WF16, enqueues a consult subtask and claims it `--by grugops-consultant`. `claim.js` accepts any plain adapter name except the Orchestrator's: `claimOwnerRefusal` refuses only an empty name, a name outside `^[A-Za-z0-9._-]+$`, and `orchestrator` [VERIFIED: scripts/runnable-ref/claim.ts:195-204], so `grugops-consultant-risk` needs no `claim.js` change. `--level` is checked against `export const CLAIM_LEVELS = ["junior", "mid", "senior"] as const;` [VERIFIED: scripts/runnable-ref/claim.ts:205]; lens adapters must **not** pass `--level`.
**When to use:** every consult, single or panel.
**Orchestrator text:** the request-type list in Responsibilities step 3 maps each type to its like-named workflow file, so adding `consult` there points at `19-consult.md` by the role's own rule; one routing-matrix line (`second opinion (Consult: note or human) -> Consultant`); `consult` in the Reads key list. Keep host spawn detail out of the role (362 B to FAIL).

### Pattern 2: Lens adapters through the model dial (CON-08, D-08)
**What:** a `lenses: customer finance regulator risk dynamic` role key. Unlike `levels:`, it **keeps** the base adapter: the consultant yields `grugops-consultant` plus five `grugops-consultant-<lens>`.

Facts the design rests on:
- `ROLE_SCHEMA` today is `"capabilities", "kind", "levels", "skills", "tier"` [VERIFIED: scripts/canonical-frontmatter.ts:231-237]; `lenses` must join it, and the role key-union test in `scripts/canonical-frontmatter.test.ts` measures the schema two-sided against the live role corpus plus fixtures.
- The roadmap's "role schema tier values in `canonical-frontmatter.ts` are `UNKNOWN - verify`" is resolved: the role `tier:` key is the **kit tier**, not a model tier. Every role file carries `tier: core` or `tier: enterprise`, and `generate-catalog.ts:373` refuses any other value (`if (tier !== "core" && tier !== "enterprise")`) [VERIFIED: grep + agent-factory/roles/*.md frontmatter]. Model tiers live only in `scripts/model-tiers.ts`. The consultant is `tier: core` (lean `single` mode is available on request).
- `AgentAdapterSpec` is `{ name, adapterStem, roleStem, roleFile, level }` [VERIFIED: scripts/kit-model.ts:1195-1201]; it gains `lens: string | null`. `declaredLevels` (kit-model.ts:1218-1259) is the template for a `declaredLenses` reader (one occurrence, non-empty, lower-kebab, no repeats, throw naming the file).
- `presetGovernedStems` returns `specs.filter((s) => s.level === null).map((s) => s.roleStem)` deduped [VERIFIED: scripts/model-tiers.ts:2250-2252]. A lens spec has `level === null` but must be governed by its **adapter** stem, so this function must use `adapterStem` for lens specs; otherwise all six consultant adapters collapse to one `consultant` stem and the resolver's per-adapter lookup misses five.
- `configKeyStems` adds role stems plus level adapter stems [VERIFIED: model-tiers.ts:2259-2266]; it must add lens adapter stems so `models.roles["consultant-risk"]` is legal (D-08).
- `MODEL_TIERS_COUNT = ROLE_COUNT - LEVELED_ROLE_COUNT` [VERIFIED: model-tiers.ts:1276]. With lens stems preset-governed, it becomes `ROLE_COUNT - LEVELED_ROLE_COUNT + LENS_ADAPTER_COUNT` (19 + 5 = 24 rows), and `TIERED` gains six rows (`consultant` and the five lens stems), each with a `rationale` and `effortRationale` that carry no digit (`tieredTableRefusals`).
- Zero config: `resolveModels` under preset `none` returns `inherit` for every governed stem, so all six adapters write `model: inherit` and no `effort:` line, as D-08 requires. Measured: the stub consultant generated `"grugops-consultant":"inherit"` under preset none (simulation generator output).
- Precedence stays the documented one: `models.roles["consultant-risk"]` wins over the preset row. Recommend **not** inheriting `models.roles["consultant"]` down to lenses (unlike levels, where `roles[<role>]` applies to all levels): D-09 makes the base adapter the synthesis model, and a synthesis tier should not silently become every lens's tier. Record whichever rule is chosen in `factory.config.md`.

**Alternative (rejected):** a `LENSES` table with pinned aliases like `LEVELS`. It would make zero config non-`inherit`, which contradicts D-08.

### Pattern 3: Panel as queue tasks (CON-06, D-12, D-16)
**What:** panel = one routing task, then one task per lens, then one synthesis task. The queue has no dependency field; ordering comes from when the Orchestrator enqueues (the routing task must be in `done/` before lens tasks are enqueued; all lens tasks in `done/` before synthesis).
**Why one task per lens:** WF17 states within-task context writing is single-writer, and parallel lens agents writing one folder race on its derived `index.md` / `index.jsonl` (research ARCHITECTURE.md Feature 4).
**Completion constraint:** `claim.js done` "passes only on a sealed note whose `at` is at or after the claim's `at`, in the context folder the subtask's `ref:` line names" and "No flag and no environment variable skips this check" [VERIFIED: scripts/runnable-ref/claim.ts:34-38]. A lens task therefore must write a sealed note into its own `ref:` folder, or `done` refuses. See Open Question 1.
**Isolation:** the consultant tools include Read/Grep/Glob (D-14), so "no lens reads another lens's folder" is an instruction, not a mechanical boundary on any host. Parallel fan-out makes a sibling folder usually absent at read time; the sequential fallback (D-24) makes earlier folders present. The red-team round (D-19) must test cross-reading.

### Pattern 4: Per-host sub-agent emitters (D-20 to D-25)
**What:** one emitter per host, reading the same `listAgentAdapterSpecs` and the same resolved model/effort maps, writing a thin pointer body: "Read `agent-factory/roles/<file>` now and act as that role" plus, for a lens adapter, one line naming its lens and WF19. Output paths come from the host registry (`install/host-tools.ts`), never argv (the ASVS V12 rule `generate-host-entries.ts` already follows).

Verified host facts (vendor docs read 2026-12-02; no live run, so every row is `UNKNOWN - verify` for behavior per D-26):

| Host | Agent file | Key fields | Spawn tool | Spawn restriction | Nesting |
|------|-----------|------------|------------|-------------------|---------|
| Claude Code | `.claude/agents/<name>.md` (existing) | `name`, `description`, `tools`, `model`, `effort` | `Agent` | `tools: Agent(<list>)` on the coordinator only (existing) | 3 layers default since v2.1.219 (CLAUDE.md) |
| Codex CLI | `.codex/agents/<name>.toml` (project), `~/.codex/agents/` (user); "The `name` field, not the filename, is the source of truth" [CITED: learn.chatgpt.com/docs/agent-configuration/subagents] | required `name`, `description`, `developer_instructions`; optional `model`, `model_reasoning_effort`, `model_reasoning_summary`, `model_verbosity` [CITED: same] | `spawn_agent` (with `send_input`, `resume_agent`, `wait_agent`, `close_agent`), enabled by `features.multi_agent` default `true` [CITED: learn.chatgpt.com/docs/config-file/config-reference] | No per-agent `tools` or sandbox field; `sandbox_mode`, `approval_policy`, `model_provider`, `mcp_servers` are not overridable in agent files; settable to `false`: `features.shell_tool`, `features.apps`, `features.plugins`, `features.memories`, `features.request_permissions_tool` [CITED: subagents page] | Conflicting sources: the config reference lists no `max_depth`; a search summary cites `agents.max_depth` default 1 on the old developers.openai.com page (now 308-redirected). `UNKNOWN - verify` — the design does not rely on nesting |
| Antigravity CLI | Workspace `.agents/agents/<name>.md` **or** `.agents/agents/<name>/agent.md` [CITED: antigravity.google/docs/subagents?tab=cli]; the CLI agents page documents only the folder form and warns the scanner looks inside `agents/` directories [CITED: antigravity.google/docs/cli/commands/agents] | `name`, `description` (required); `tools` (string[], **default `[]`**, explicit allowlist, e.g. `read_file`, `edit_file`, `write_file`, `run_command`); `mainAgent` (default `true`); `subagent` (default `true`); `model` `inherit`/`flash`/`pro`; `commandExecutionPolicy` `off`/`auto`/`eager`/`sandbox` (default `sandbox`) [CITED: subagents page] | `invoke_subagent` | `subagent: false` on the launch agent (existing); roles get `mainAgent: false` | 10 levels, strictly enforced [CITED: subagents page] |
| OpenCode V2 | `.opencode/agents/<name>.md` (project); nested paths become part of the ID [CITED: opencode.ai/docs/agents/] | `description`, `mode` `primary`/`subagent`/`all`, `model` `provider/model#variant`, `permissions` (ordered `action`/`resource`/`effect`, last match wins), `steps`, `hidden` ("controls visibility, not security"); legacy `tools`, `permission`, `temperature`, `maxSteps` not for V2 [CITED: same] | `subagent` tool; children always run in the background, report when idle [CITED: same] | `permissions: [{action: subagent, resource: "*", effect: deny}, {action: subagent, resource: "grugops-*", effect: allow}]`; actions include `read`, `edit`, `glob`, `grep`, `shell`, `subagent`, `webfetch`, `websearch`, `external_directory` [CITED: opencode.ai/docs/permissions/] | Not stated; built-in General agent "cannot launch more subagents" |
| GitHub Copilot CLI | `.github/agents/` (project), `~/.copilot/agents/` (user), `.agent.md` or `.md`; ID from file name, subdir separator becomes `--` [CITED: docs.github.com/.../create-custom-agents-for-cli] | `description` (required), `name`, `tools` (list or comma string; unset = all; `[]` = none; unknown names ignored), `model`, `target`, `disable-model-invocation`, `user-invocable`; `infer` retired [CITED: docs.github.com/en/copilot/reference/custom-agents-configuration] | Delegation by the main agent to a custom agent as a sub-agent; tool alias `agent` (= `custom-agent`, `Task`) "Allows a different custom agent to be invoked" [CITED: same] | Omit `agent` from every role agent's `tools`; give it only to the Orchestrator; `user-invocable: false` on role agents | Not stated |
| Pi + `pi-subagents` | Project `.pi/agents/**/*.md`, user `~/.pi/agent/agents/**/*.md`; **legacy `.agents/**/*.md` is also read**; project agents ignored when project trust is declined [CITED: raw.githubusercontent.com/nicobailon/pi-subagents/main/docs/agents.md] | `name`, `description`, `tools` (strict allowlist), `excludeTools`, `model` (bare id or `:level`), `thinking`, `allowNestedSubagents`, `allowedAgents`, `maxSubagentDepth`, `async` [CITED: same] | `subagent` (background by default; `async:false` blocks) [CITED: docs/tool-reference.md] | A child may spawn only with `allowNestedSubagents: true` or `subagent` in `tools`; `allowedAgents` narrows [CITED: docs/agents.md] | No default stated; `maxSubagentSpawnsPerRun` default 64 [CITED: pi.dev/packages/pi-subagents] |

**Pi package detection (D-25, resolves the `UNKNOWN - verify` to a documented method):** "Personal installs are written to `~/.pi/agent/settings.json`"; "Add `--local` or `-l` to write the package declaration to `.pi/settings.json`"; the `packages` array holds entries whose `source` is e.g. `npm:@example/pi-tools`; "Pi reads declarations from that file only after project trust is granted"; "`pi list` shows configured packages" [CITED: docs.pi.dev/latest/packages]. Recommended detection: read both JSON files read-only and accept an entry whose string value, or whose `source`, is `npm:pi-subagents` or `npm:pi-subagents@<version>`. Whether the plain-string form is accepted is `[ASSUMED]` (the page documents only the object form; a search summary of older docs shows `npm:simple-pkg` strings). Do not shell out to `pi list` (Pi may be absent from PATH in CI). Also check the Pi version floor: `pi-subagents` requires Pi 1.2.0+, while the 2026-10-18 human-verified launch ran on Pi 1.1.0.

### Pattern 5: Note shape and human route (CON-04, D-15, D-17)
- `note.js add FOLDER --kind KIND --by ROLE ...` writes one sealed note under `.grugops/context/FOLDER/notes/`; `--by` is the role file name without `.md` (an argv shape check only) [VERIFIED: scripts/runnable-ref/note.ts:6-9,51-52]. Every consultant adapter (base and lenses) writes `--by consultant`, so lens identity goes in the body or a ref, not in `by`.
- Folder names must match `/^[A-Za-z0-9._-]+$/` and not be `.` or `..` [VERIFIED: scripts/runnable-ref/note.ts:198-207].
- `claim` and `observation` need no stamp; a `finding` needs `§14-gate#<id>` or `human:<name>` (WF16). Nothing in the writer checks that a `decision` cites a consult note, or that a `Needs-human:` note was seen by a human; both are prose rules unless a checkpoint or an admission rule is added (Pitfall 7).

### Pattern 6: The `consult` config arm
Model it on the `upstream` arm in `checkConfigForm`: "ACTIVE-WHEN-PRESENT and LENIENT-WHEN-ABSENT … an unknown key at any level is refused by name with the allowed set quoted back" [VERIFIED: scripts/validate-agent-factory.ts:898-901]. Recommended shape (discretion): `{"consult": {"mode": "single" | "panel", "lenses": ["customer", "finance", "regulator", "risk"]}}` where `lenses` is a subset of the fixed vocabulary that restricts the routing pass's fixed picks (dynamic lenses stay allowed; the cap stays 4 in WF19, not in config). Put the grammar in one importable module (the `upstream-model.ts` pattern) so the validator and WF19's documentation test read one closed set. The top-level config key set is deliberately open (factory.config.md line 137), so a misspelled `consul` is not refused; say so in the `consult` row. Recommend **not** adding `consult` to the shipped `agent-factory/config/factory.config.json`: absent already means `single` and on-request, `upstream` and `models` follow the same absent-by-default shape, and `check-imperative-lexicon`'s `configKeys()` derives Technical Names from that file's top-level keys (scripts/check-imperative-lexicon.ts:787-794), so shipping the key would move `TECHNICAL_NAMES_COUNT` once more and force the byte-identical seed copy to change too.

### Anti-Patterns to Avoid
- **Hand-typing an adapter name anywhere.** Every adapter name derives from `listAgentAdapterSpecs`; KIT-03 compares role corpus, adapter directory and grant closure by derivation.
- **A pinned lens alias at zero config.** Breaks D-08 and changes every zero-config repository's bytes (`adapter-byte-baseline.test.ts`).
- **Host detail in `orchestrator.md`.** 362 B to its FAIL line; WF17 and `install/README.md` carry host detail.
- **Copying role text into host adapters.** Single-source rule; each adapter body is a pointer, and `guard_adapter_body` already refuses relay vocabulary on Claude adapters.
- **Writing vendor model names into the kit.** D-22: `models.hosts` is user-chosen.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Note writing for consultant output | A file write, heredoc or new writer | `node tools/grugops/note.js add` | Only sanctioned writer; hand-written notes are refused on read as `unsealed` (WF16 step 3) |
| Upstream reads in a consult | File-read tools on the source checkout | `node tools/grugops/upstream.js read <source> <ID>` | Only the reader fences the text (WF20 § Untrusted upstream text) |
| Build-request filing | A consultant writing `BR-<n>` | A `Build-request:` observation routed to BA/PM | BA/PM is the single writer (Phase 45) |
| Adapter name list, counts | Literal lists in tests or guards | `listAgentAdapterSpecs`, `ROLE_COUNT`, derived sets | The repository's named drift class: literals rot while the suite stays green |
| Model alias validation | A regex over model strings | `MODEL_ALIASES` exact equality (`["inherit", "opus", "sonnet", "haiku"]`, model-tiers.ts:165) | MODEL-04; a closed set keeps YAML-significant bytes out of frontmatter |
| Host frontmatter rendering | String concatenation of user values | The `frontmatterProblem` / canonical-value allow-list in `generate-host-entries.ts` | Already refuses keys and values that would change meaning |
| Pi package detection | Running `pi list` | Read-only JSON parse of the two documented settings files | No subprocess, no PATH dependency, no trust prompt |
| Disposition rows for new clauses | Hand-typed rows | Generate from `check-diff-disposition`'s own segmentation (44-07 pattern) | Rows must equal the gate's derived clauses |

**Key insight:** in this repository every set that a gate reads is either derived or pinned by a count that a deliberate edit moves. The registration task's job is to move each pin once, after reading the gate's own refusal, with a dated comment naming plan 47-xx.

## Registration Pin Inventory (for the single D-27 regeneration task)

Method: HEAD `bbd8d2bb` was cloned to a scratch directory; a stub `agent-factory/roles/consultant.md` (nine headings, `capabilities: read shell web`) and a stub `agent-factory/workflows/19-consult.md` (eight sections + `## Commit`, one stop bullet) were added; each gate was run and its own refusal read; the pins the gates named were moved; then the full suite was run on the result. Numbers below are what the gates printed for **one role + one workflow + one generated adapter**. The lens adapters and host adapter sets move the adapter-count pins further; those deltas are given as arithmetic and must be re-read off the failing runs, the 39-06 / 44-07 practice.

### A. Gate-named pins (measured)

| # | Pin / surface | File | Now | After role + WF19 (measured) | After + 5 lens adapters | Command that names it |
|---|---------------|------|-----|------------------------------|-------------------------|-----------------------|
| 1 | `ROLE_COUNT` | scripts/kit-model.ts:127 | 19 | 20 | 20 | `node scripts/check-foundation-guards.js` (kit-count) |
| 2 | `WORKFLOW_COUNT` | scripts/kit-model.ts:128 | 20 | 21 | 21 | same |
| 3 | `SPAWN_GRANT_SCAN_COUNT` (agent part) | scripts/kit-model.ts:214 | 37 (agent 21) | 38 (agent 22) | 43 (agent 27) | same |
| 4 | `LEVELED_ROLE_COUNT` | scripts/kit-model.ts:1209 | 1 | 1 | 1 (a new `LENS_ROLE_COUNT = 1` beside it) | same |
| 5 | `ROLE_CEILINGS` row `consultant.md` | scripts/check-foundation-guards.ts:3524-3544 | — | required (guard: "has no key for role consultant.md") | — | guard_role_size |
| 6 | `ROLE_CORPUS_WARN` / `ROLE_CORPUS_FAIL` (D-01) | scripts/check-foundation-guards.ts:3623,3627 | 64000 / 67383 | 68000 / 71600 | — | guard_role_corpus_total |
| 7 | `TIERED` row(s) and `MODEL_TIERS_COUNT` formula | scripts/model-tiers.ts:1023, 1276 | 18 rows | 19 rows (`consultant`) | 24 rows (+5 lens stems) | guard_model_assignment / guard_effort_assignment |
| 8 | `ROLE_SCHEMA` gains `lenses` | scripts/canonical-frontmatter.ts:231-237 | 5 keys | — | 6 keys | guard_role_frontmatter (TIER-07) |
| 9 | `GOVERNED_CORPUS_COUNT` | scripts/check-imperative-lexicon.ts:536 | 72 | 74 | 74 | `npm run check:imperative-lexicon` |
| 10 | `TECHNICAL_NAMES_COUNT` | scripts/check-imperative-lexicon.ts:974 | 79 | 81 (role + workflow display names) | 81 (+1 more if `consult` enters the shipped config JSON) | same |
| 11 | `BANNED_CLAIM_SCAN_COUNT` | scripts/check-banned-claims.ts:1741 | 164 | 168 (kit +2, claudeAdapters +1, publicDocs +1 for the generated `docs/reference/agents/consultant.md`) | 173 (+5 claudeAdapters) | `npm run check:banned-claims` |
| 12 | `PUBLIC_DOCS_SCAN_COUNT` | scripts/check-public-docs-vocabulary.ts:746 | 44 | 45 | 45 | `npm run check:public-docs` |
| 13 | Register rows (`safety_surface: yes`) for the role and WF19 | docs/audit/28-disposition-register.md | — | two rows (gate: "missing [agent-factory/roles/consultant.md, agent-factory/workflows/19-consult.md]") | — | `npm run check:audit-register` |
| 14 | Safety-surface exclusions (generated) | docs/audit/28-safety-surface-exclusions.md | 44 entries | 46 | — | `npm run generate:safety-surface` |
| 15 | Hook manifest (kit-model.js / model-tiers.js hashes) | hooks/hook-entry.ts (+ .js) | — | regenerated | — | `npm run generate:hook-manifest`; `npm run freshness:hook-manifest` |
| 16 | Catalog (generated) | docs/reference/README.md, docs/reference/agents/*.md | 19 roles / 20 workflows | 20 / 21; new consultant page; orchestrator page | lens adapters listed on the consultant page | `npm run generate:catalog`; `npm run freshness:catalog` |
| 17 | Claude adapters (generated) | .claude/agents/ | 21 | 22 + orchestrator grant | 27 + grant | `npm run generate:adapters`; `npm run freshness:adapters` |
| 18 | Post-baseline role admission | scripts/check-role-rules.ts | — | code change (Pitfall 2) | — | `npm run check:role-rules` |
| 19 | Style-disposition rows for every added clause | docs/audit/29-style-dispositions/47-xx.md | — | one row per derived clause of the role, WF19 and each pointer line | — | `node scripts/check-diff-disposition.js` (only meaningful after #18) |
| 20 | `consult` config arm, `models.hosts` reader | scripts/validate-agent-factory.ts, scripts/model-tiers.ts (`MODELS_KEYS` at :293) | `["preset", "roles", "effort"]` | — | `+ "hosts"` | `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` |

Gates that stayed green with the stub in place: `check-kit-refs`, `check-claim-anchors`, `check-story-docs`, `coordinator-resolution-precheck`, `skill-twins-freshness`, `host-entries-freshness`, `guarantees-freshness`, `runnable-embeds-freshness`, `adapters-freshness` (after regeneration), and every `guard_*` in `check-foundation-guards` once rows 1-7 moved (`ALL CHECKS PASSED`, corpus `62566 B over 21/21 files`).

### B. Test-level pins (measured: full suite on the simulated tree, 13,325 tests, 112 failed)

Suite run: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=json` on the clone with the gate pins of table A already moved. Failures by file and the pin each names:

| Test file | Fails | Pin or cause | Now → after role + WF19 |
|-----------|-------|--------------|--------------------------|
| scripts/check-foundation-guards.test.ts | 49 | (a) the hand-listed kit mirror lacks `agent-factory/workflows/19-consult.md` (list near line 373, beside `20-upstream-sources.md`), so every hermetic mirror is red on `guard_kit_counts` before its plant; roles and `.claude/agents` are derived (`DERIVED_ROLE_INPUTS = listRoles()...`, `listAgentAdapters(ROOT)`) and need nothing. (b) the corpus-budget literals `const CORPUS_FAIL = 67383;`, `const CORPUS_WARN = 64000;`, the `CORPUS_VERDICT` regex (`FAIL above 67383, WARN above 64000`) at lines 8431-8435 and the case titles at 8483, 8490, 8540, 8558 move with D-01. (c) "every role under its per-file FAIL and the protocol carrying the rest WARNs" computes `CORPUS_WARN + 1 - sum` with each role grown 4 %; with a 20th role it printed `expected -944 to be greater than or equal to 11` against 64,000; at 68,000 the remainder is about 3,000 B, so D-01 fixes it | literals 67383/64000 → 71600/68000 |
| scripts/check-role-rules.test.ts | 31 | Every mirror built from the live tree fails the inventory (Pitfall 2); plus `expect(r.files).toBe(20)` (line 1056) and `expect(Object.keys(fromTree).length).toBe(20)` (line 1246) | 20 → 21 after the Pitfall 2 change |
| scripts/check-diff-disposition.test.ts | 5 | Clones A to E need the role-rules stand-in green and the disposition rows; clones read committed HEAD, so they also fail mid-commit (44-07 note) | — |
| scripts/adapter-byte-baseline.test.ts | 3 | `RECORDED_ADDED` must gain each new adapter with its reason (it printed `[ 'grugops-consultant', …(5) ]` vs `[ 'grugops-designer', …(4) ]`); the adapter count (`22` vs `21`); the coordinator grant against the baseline grant | +1 now, +6 with lenses; plus a recorded divergence for any coordinator body wording change |
| install/installer-cross-version.test.ts | 5 | `RECORDED_FILE_COUNT` (line 86) and its WHY string ("19 adapters + 7 skills + …") | 50 → 51 (+5 more with lenses) |
| install/installer-never-installed.test.ts | 2 | `WRITE_PATH_COUNT` (line 159); `KIT_PATH_COUNT` (line 447) | 124 → 125; 28 → 29 |
| install/installer-special-files.test.ts | 1 | `READ_PATH_COUNT` (line 153) | 85 → 86 |
| install/installer-user-edit.test.ts | 1 | `INSTALLED_FILE_COUNT` (line 187) | 83 → 84 |
| install/record-truth.test.ts | 1 | `REMOVABLE_COUNT` (line 378) | 52 → 53 |
| install/uninstall-removal.test.ts | 1 | `KIT_PATH_COUNT` (line 119) | 28 → 29 |
| scripts/kit-model.test.ts | 3 | `ROLE_COUNT`/`WORKFLOW_COUNT` literals (line 275); the WP-09 observation of lowercase workflow display names (line 476; it gains WF19's name if the heading is lowercase, e.g. `# Workflow: consult`); `SPAWN_GRANT_SCAN_COUNT` (line 1916) | 19/20 → 20/21; +1 name; 37 → 38 (43 with lenses) |
| scripts/model-tiers.test.ts | 1 | `expect(MODEL_TIERS_COUNT).toBe(18)` and the opus-bucket set (lines 440-447: exactly `architect-design`, `compliance-officer`, `designer`, `orchestrator`, `security-nfr`, `tech-lead`) | 18 → 19 (24 with lens rows); the consultant rows' alias choice decides whether the opus set moves |
| scripts/check-imperative-lexicon.test.ts | 1 | `expect(GOVERNED_CORPUS_COUNT).toBe(72)` and `expect(ROLE_PART_COUNT).toBe(20)` (lines 896-897); `TECHNICAL_NAMES_COUNT` follows | 72 → 74; 20 → 21; 79 → 81 |
| scripts/audit-prepass.test.ts | 1 | `AUDIT_SET_COUNT` literal (`ROLE_COUNT + WORKFLOW_COUNT + 1`) | 40 → 42 |
| scripts/trace-instructions.test.ts | 1 | `SCAN_SET_SIZE` (line 467) | 88 → 90 |
| scripts/checkpoints.test.ts | 1 | `WORKFLOW_STOP_BULLET_COUNT` (scripts/checkpoints.ts:411); each new WF19 stop bullet must be re-walked for a checkpoint tag | 59 → 59 + WF19's stop bullets (+ any new WF17 bullet) |
| scripts/admission-protocol-docs.test.ts | 1 | Every role must contain **exactly one** `16-context-read-write` reference (VFY-03) | role text requirement (Pitfall 1) |
| install/installer-fs-census.test.ts | 1 | **Baseline red, not a pin:** `UNCLASSIFIED node:fs export openAsBlobSync`; fails identically at HEAD on this Node (`1 failed | 27 passed`) | — |
| scripts/check-state-paths.test.ts | 3 | **Environment, not a pin:** the scratch clone's `node_modules` symlink (`EISDIR`) | — |

Not exercised by the stub and still to expect: `scripts/generate-catalog.test.ts` page totals (`PAGE_TOTAL = 1 + ROLE_COUNT + PLUGIN_SKILL_ADAPTER_COUNT` derives, but the 19-display-name literal list moved in 39-06), `scripts/tier-kit-text.test.ts` / `scripts/flow-guidance-text.test.ts` (new kit-text cases), `scripts/model-dial-consistency.test.ts` (any `models` doc change, `hosts`), `scripts/config-governance-consistency.test.ts` and `install/install.test.ts` (both read `factory.config.md`), `scripts/canonical-frontmatter.test.ts` (role key union with `lenses`), and every host-adapter census pin in C.


### C. Host adapter sets (arithmetic; read the exact values off the failing runs)

Each host set is one file per adapter: 27 after the consultant lands (18 non-leveled roles + 3 engineer levels + consultant base + 5 lenses, Orchestrator included as its launch agent or excluded where the launch file already exists). For every host flag the install census pins move by that host's file count in every variant that installs it: `WRITE_PATH_COUNT` (install/installer-never-installed.test.ts:159, 124 now), `READ_PATH_COUNT` (install/installer-special-files.test.ts:153, 85), `INSTALLED_FILE_COUNT` (install/installer-user-edit.test.ts:187, 83), `REMOVABLE_COUNT` (install/record-truth.test.ts:378, 52), `RECORDED_FILE_COUNT` and its WHY string (install/installer-cross-version.test.ts:86, 50), `KIT_PATH_COUNT` (install/uninstall-removal.test.ts:119 and install/installer-never-installed.test.ts:447, 28 each). Also: `ENTRY_COUNT` (scripts/generate-host-entries.test.ts:63 and scripts/host-entries-freshness.test.ts:53, 7) if the emitters live in the host-entries generator; `package.json` `files`; `install/package-manifest.test.ts`; `install/agent-flag-census.test.ts` (`EXEMPT_COUNT = 9`); `ADAPTER_FOOTPRINT` / `hostFootprint` in install/host-tools.ts; the D-26 human live-run records in the registry (`verifiedLive`). New test files move `SCRIPTS_TEST_FILE_COUNT` (93) and `INSTALL_TEST_FILE_COUNT` (54) in install/mode-census.test.ts:154,190.

**Scan coverage decision.** The spawn-grant scan composition (`SPAWN_GRANT_SCAN_PARTS`: agent, skill, plugin-skill, packaging) and the banned-claim scan's `claudeAdapters` part cover only `.claude/` and plugin files. Five new shipped adapter trees outside every scan is the "shipped surface outside the set that claims to cover it" class this repository closed three times in Phase 27. Recommendation: one derived part per host adapter directory in the banned-claim scan, and a per-host spawn-grant check in each host's own syntax (Copilot `tools` containing `agent`/`custom-agent`/`Task`; OpenCode `permissions` allowing `subagent`; Antigravity `tools` containing `invoke_subagent` or a role with `subagent: false`; Pi `tools` containing `subagent` or `allowNestedSubagents: true`; Codex has no field, so nothing to scan). Each new part moves `SPAWN_GRANT_SCAN_COUNT` / `BANNED_CLAIM_SCAN_COUNT` by its member count.

### D. The regeneration chain for the D-27 task (order matters)

1. Source edits first: `kit-model.ts` counts and lens derivation, `model-tiers.ts` rows and formula, `canonical-frontmatter.ts` `ROLE_SCHEMA`, `check-foundation-guards.ts` (D-01 constants and comment, `ROLE_CEILINGS` row already written before the role), `check-role-rules.ts` post-baseline list, lexicon / banned-claim / public-docs / checkpoint counts, register rows.
2. `npm run build` (tsc to committed `.js`).
3. `npm run generate:adapters` → `npm run generate:host-entries -- --overwrite-committed-host-entries` (only if that generator's committed outputs change) → the new host emitters → `npm run generate:catalog` → `npm run generate:safety-surface` → `npm run generate:hook-manifest` (it rebuilds) → `npm run generate:skill-twins` and `npm run generate:runnable-embeds` only if their inputs changed.
4. Read every gate's refusal and move the pins in tables A to C: `node scripts/check-foundation-guards.js`, `npm run check:imperative-lexicon`, `npm run check:banned-claims`, `npm run check:public-docs`, `npm run check:audit-register`, `npm run check:role-rules`, `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js`, `node scripts/check-kit-refs.js`, then `node scripts/check-diff-disposition.js` last (it depends on check-role-rules) and write the `docs/audit/29-style-dispositions/47-xx.md` rows from its own segmentation.
5. Freshness: `npm run freshness`, `freshness:catalog`, `freshness:adapters`, `freshness:skill-twins`, `freshness:host-entries`, `freshness:guarantees`, `freshness:hook-manifest`, `freshness:runnable-embeds`, `npm run typecheck`.
6. Commit everything in one commit: the `check-diff-disposition` and `check-role-rules` clone tests read committed HEAD and fail on a half-commit (44-07 deviation 2).
7. Targeted tests from table B, then the full suite compared by name against a pre-phase run.


## Common Pitfalls

### Pitfall 1: D-02's thin section list fails three gates
**What goes wrong:** a role holding only One job, Activates when, Reads, Output, Hard limits and Stop when is refused.
**Why it happens:** measured in the simulation — `check-role-rules` (D-08 heading order: "expected ## One job, ## Activates when, ## Reads, ## Responsibilities, ## Output, ## Board moves, ## Trace updates, ## Hard limits, ## Stop when"), `validate-agent-factory` ("missing required role section "## Responsibilities"" / "## Board moves" / "## Trace updates") and `generate-catalog` ("no `## Board moves` section — refusing to write a partial role page") [VERIFIED: simulation output; `ROLE_HEADING_ORDER` at scripts/check-role-rules.ts:833-843].
**How to avoid:** write all nine headings in that order. `## Board moves` can be one sentence ("None. A consult moves no ticket."), `## Trace updates` one sentence, `## Responsibilities` a short numbered list pointing at WF19. The role must also carry the facts `unknown-verify` (`UNKNOWN - verify`) and `no-fabrication` (a `## Hard limits` sentence with fake / invent / fabricate) and at least one `## Stop when` list item (`D36_REQUIRED_FACTS`, scripts/check-role-rules.ts:846). `scripts/admission-protocol-docs.test.ts` requires **exactly one** `16-context-read-write` reference in every role (the stub with none failed it), so the Reads list carries the standard line `Context: read and write per agent-factory/workflows/16-context-read-write.md; compact per agent-factory/workflows/18-context-compaction.md.` once and WF16 is never named a second time by path. The config line follows the shared shape (`` `.grugops/factory.config.json` first: … With no config file present, this role runs lean on the documented defaults in `agent-factory/README.md`.``), which carries the `absent-config` fact.
**Warning signs:** `role end state` FAIL in `npm run check:role-rules`.

### Pitfall 2: check-role-rules cannot admit a role added after Phase 40
**What goes wrong:** `role-rule inventory: visited 20 of 21 elements — the scan set is short` (simulation), even with a well-formed role.
**Why it happens:** the inventory compares each role-corpus file against `docs/audit/40-role-rule-inventory.json`, which `--write-baseline` derives "ONLY from git objects at PHASE_40_START_COMMIT" (`e8d7802c…`), and `--check` refuses a baseline whose `source_commit` differs [VERIFIED: scripts/check-role-rules.ts:56-66,107]. A role born after that commit can never be in the baseline. Designer and Tech Lead predate it, so no earlier plan met this.
**How to avoid:** a source change in `check-role-rules.ts`: a declared, reasoned list of post-baseline roles (shape of `ROLE_DIR_EXEMPT`: `{ name, why }`) that the inventory skips for fact-loss comparison while still counting them, and that the end-state check still covers. Count it two-sided against `listRoles`. This is a gate change, so give it its own test cases (a planted unlisted new role still fails; a listed one passes inventory and still fails end state when it lacks a fact).
**It cascades.** `check-diff-disposition` admits every changed role clause through the D-30 stand-in only when `node scripts/check-role-rules.js --check` exits 0. At HEAD it prints `PASS  961 role clause(s) admitted by the role-rule inventory stand-in (D-30)` and `0 findings over 35/35`; in the simulation, with the inventory red, it printed `985 finding(s) over 37 elements` — the 961 role clauses lose their admission and the new files add 24 [VERIFIED: both runs this session]. Fix Pitfall 2 before reading the disposition gate's count, or the count is meaningless.
**Warning signs:** the visited/expected mismatch line; a disposition finding count near 1,000.

### Pitfall 3: the lens adapter breaks the levels-shaped assumptions in the resolver
**What goes wrong:** five lens adapters resolve to no model, or all six consultant adapters share one tier.
**Why it happens:** `presetGovernedStems` keys on `roleStem` for every `level === null` spec, and `resolveAdapterAssignments` stores preset answers by that stem; `generate-role-adapters.ts` then looks up `models.get(spec.adapterStem)` and fails "no model alias resolved for the adapter stem" on a miss [VERIFIED: model-tiers.ts:2250-2252; generate-role-adapters.ts model lookup in the build loop].
**How to avoid:** make lens specs carry their adapter stem into the governed set and into `configKeyStems`; extend `guard_kit_counts` with a `LENS_ROLE_COUNT`/lens-token check mirroring the `levels` one ("the declared level tokens equal the LEVELS levels both ways"), against a closed `LENSES` vocabulary in `model-tiers.ts`.

### Pitfall 4: the coordinator description changes the frozen adapter bytes
**What goes wrong:** `scripts/adapter-byte-baseline.test.ts` fails after the Orchestrator adapter changes.
**Why it happens:** the coordinator body hard-codes "**Degraded** — `Agent` is absent (the non-Claude-Code host CLIs, or a sub-agent at the nesting limit)" [VERIFIED: generate-role-adapters.ts `coordinatorBody`], which becomes false when every host spawns, and the grant line grows by six names. That test compares against a frozen commit with recorded divergences.
**How to avoid:** add recorded divergences for the grant growth and the Degraded wording in the same task. The six WR-05 tier beats (`- **Full** —`, `- **Reduced** —`, `- **Degraded** —`, the reduced-path disclosure, the capability-sensing sentence, the `/grugops` command name) are needle checks in `TIER_BEATS` [VERIFIED: check-foundation-guards.ts:920-937]; the parenthetical can change without breaking them. Orchestrator adapter today 3,368 B (WARN 3,072, FAIL 4,096); six more grant names add about 160 B.

### Pitfall 5: the asymmetric-dispatch oracle encodes "only Claude spawns"
**What goes wrong:** flipping `HOST_TOOLS[].dispatch` to `spawn` for the five hosts makes `oracleWr05Wording` demand spawn wording in every row of the dispatch tables in `agent-factory/packaging/adapters.md` and `docs/usage.md`, which today say "Sequential role-load — no spawn".
**Why it happens:** `ASYM_ROWS` derives each row's expected direction from `t.dispatch === "spawn"` and refuses spawn/coordinator wording (`/coordinator|parallel|concurren|fan-?out|dispatch[^|]*agent|(?<!no )\bspawn/i`) in non-spawning rows [VERIFIED: scripts/check-uat-oracles.ts:292-315]. `generate-catalog.ts` branches on `h.dispatch === "spawn"` for every role page's "Adapters per host" table and every skill page's invocation table [VERIFIED: generate-catalog.ts:955,1006].
**The field is overloaded.** In `generate-catalog.ts` the `spawn` branch also prints the Claude Code invocation (`/<twin> "<request>"` standalone skill or `/<plugin>:<name>` plugin command) while the `sequential` branch prints `h.invoke` [VERIFIED: scripts/generate-catalog.ts:1005-1008], and `generate-catalog.test.ts` (lines 559-583, 1424-1454) and `install/host-tools-prose.test.ts:70-71` (`const SEQUENTIAL = HOST_TOOLS.filter((t) => t.dispatch === "sequential")`) read it the same way. Flipping the five rows to `spawn` would print Claude Code commands on the Codex, Antigravity, OpenCode, Copilot and Pi skill pages.
**How to avoid:** do not flip `dispatch` in place. Recommended: keep `dispatch` as the "Claude Code coordinator spawn + Claude commands" fact, or rename it, and add a separate registry field for native sub-agents (for example `subagents: { tool: "spawn_agent" | "invoke_subagent" | "subagent" | "agent", adapterDir: string, requires: string | null }`), which WF17's host wording, the oracle and the catalog read. Then `docs/usage.md` and `adapters.md` tables, the `docs/audit/28-claim-registry.md` entry that mirrors them, `docs/how-it-works.md:99` ("have no spawn tool this kit uses") and the catalog pages change in Phase 47, because the oracle runs in `check-foundation-guards.js`. This conflicts with "public docs are Phase 48": the gate-forced doc edits must land here.

### Pitfall 6: lens tasks cannot complete without a sealed note
**What goes wrong:** a lens writes only to a private local file; `claim.js done` prints `not-done` and the task never leaves `claimed/`.
**Why it happens:** the done rule above (claim.ts:34-38); no runnable writes the `threads/` tier (only `compactor.ts` reads it: `join(contextRoot, task, "threads")`, compactor.ts:593).
**How to avoid:** Open Question 1.

### Pitfall 7: CON-04's "a decision that rests on it cites it" and D-17's human stop are prose only
**What goes wrong:** the red-team round (D-19) launders a consult note into a `decision` with no citation, or past a `Needs-human:` marker, and nothing refuses it.
**Why it happens:** the admission authority checks stamps for `finding` only; `decision` needs no stamp, and no rule reads another note's body.
**How to avoid:** state both rules in WF19 and the Orchestrator's Stop when; for D-17 choose between a prose stop and a new checkpoint id (the roster is closed: `RECORDED_TOTAL_SITES = 19` and `WORKFLOW_STOP_BULLET_COUNT = 59` [VERIFIED: scripts/checkpoints.ts:411,877] move with any new tagged stop bullet). Record the choice as a decision; make the red-team round's pass criterion explicit about which layer is expected to catch each attack.

### Pitfall 8: the local tier is not gitignored in installed repositories
**What goes wrong:** lens "private" files are committed by the next `git add -A` in a host repo.
**Why it happens:** the only ignore rule is grugops's own `.gitignore` line `**/.grugops/context/*/threads/`; the installer writes no `.gitignore` (grep of `install/install.ts` finds none) and the seed has none.
**How to avoid:** if D-16 keeps a true local tier, the installer must add an ignore rule additively (a new install surface with census pins), or WF19 must state that lens files are committed as an audit trail. Either way, say it in WF19.

### Pitfall 9: Antigravity `tools` defaults to an empty allowlist and wrong names can hang
**What goes wrong:** a role adapter with `tools` omitted gets no tools; a misspelled tool name "may cause the subagent process to hang" [CITED: antigravity.google/docs/subagents?tab=cli].
**How to avoid:** map capability tokens to Antigravity tool names only from the documented examples (`read_file`, `edit_file`, `write_file`, `run_command`); web and search tool names are not documented on that page → `UNKNOWN - verify` until a live run; the D-26 checkpoint must include one spawned role writing a note.

### Pitfall 10: pi-subagents also reads `.agents/**/*.md`
**What goes wrong:** Antigravity adapters under `.agents/agents/` and the shared `.agents/skills/grugops/SKILL.md` are discovered by Pi as agents ("Legacy `.agents/**/*.md` is also read") [CITED: pi-subagents docs/agents.md].
**How to avoid:** same-name agents in `.pi/agents/` win ("Project config `agents/` beats legacy `.agents/` for the same parsed name"), so emit Pi adapters with the same `name` values; the SKILL.md (`name: grugops`) may still register as a Pi agent named `grugops`. `subagents.agentExcludeDirs` would prune it but needs a Pi settings write, which the Pi install contract avoids. Record as `UNKNOWN - verify` for the Pi live run.

### Pitfall 11: `models.hosts` values reach frontmatter and TOML unvalidated
**What goes wrong:** a user string like `gpt-x"\ndeveloper_instructions = "...` injects into `.codex/agents/*.toml`, or a `: ` breaks YAML.
**Why it happens:** D-22 makes host model strings open (vendor names), unlike the closed `MODEL_ALIASES`.
**How to avoid:** a closed alphabet for `models.hosts` values (letters, digits, `.`, `_`, `-`, `/`, `:`, `#`, `@`; no quote, backslash, space or line break), refused by name; Antigravity values held to its documented `inherit`/`flash`/`pro`; TOML strings always emitted quoted through one escaping function. The key set closed: host ids from `HOST_TOOLS` minus `claude`, aliases `opus`/`sonnet`/`haiku`.

### Pitfall 12: the Codex adapter cannot hold a role to its tools
**What goes wrong:** a read-only role on Codex can still edit and run shell.
**Why it happens:** Codex agent files have no `tools` field and cannot override `sandbox_mode` or `approval_policy` [CITED: learn.chatgpt.com subagents page]. Only `features.shell_tool` (and apps, plugins, memories, request_permissions_tool) can be set to `false`. Every one of the 19 role files declares the `shell` capability (each writes notes through `node tools/grugops/note.js`), so `features.shell_tool = false` fits no current role.
**How to avoid:** D-23 as written: prose limits plus a stated gap in `install/README.md`. Whether `features.multi_agent = false` is overridable per agent (to stop role agents spawning) is not listed among the overridable keys → `UNKNOWN - verify`.

### Pitfall 13: install footprint and package manifest
**What goes wrong:** host adapter sets are generated and committed but not shipped in the npm package, or not removed by uninstall.
**Why it happens:** `package.json` `files` lists single launch files (`.agents/agents/grugops-orchestrator.md`, `.opencode/agents/grugops-orchestrator.md`, `.github/agents/grugops-orchestrator.agent.md`, `.pi/grugops-orchestrator.md`) and no `.codex/` entry [VERIFIED: package.json]; `install/package-manifest.test.ts` compares the packed set; `ADAPTER_FOOTPRINT` and `hostFootprint` decide per-agent uninstall ownership [VERIFIED: install/host-tools.ts:896-926].
**How to avoid:** widen `files` to the adapter directories, add each set to `ADAPTER_FOOTPRINT` (a `.codex/agents/` prefix, `.agents/agents/` shared by Antigravity only, `.pi/agents/`), and keep the existing launch files where they are (Antigravity's flat `.agents/agents/grugops-orchestrator.md` was human-verified; the folder form is for new role adapters, and both forms are documented). Codex detection is `.codex`; writing `.codex/agents/` creates that directory, so a later detection run reports Codex present in any repo installed with `--codex` (harmless, note it).

## Code Examples

### A lens declaration and its derived adapters (proposed)
```yaml
# agent-factory/roles/consultant.md frontmatter (proposed; `lenses` joins ROLE_SCHEMA)
---
kind: role
tier: core
capabilities: read shell web
lenses: customer finance regulator risk dynamic
---
```
`capabilities: read shell web` resolves through `CAPABILITY_TOOLS` to `Read, Grep, Glob, Bash, WebFetch, WebSearch` [VERIFIED: generate-role-adapters.ts:183-195 — `{ token: "read", tools: ["Read", "Grep", "Glob"] }`, `{ token: "shell", tools: ["Bash"] }`, `{ token: "web", tools: ["WebFetch", "WebSearch"] }`], exactly D-14's set. `architect-design.md` and `security-nfr.md` already declare `web`.

### OpenCode orchestrator spawn restriction (from vendor docs)
```yaml
# .opencode/agents/grugops-orchestrator.md (launch agent, mode primary) — proposed additions
permissions:
  - action: subagent
    resource: "*"
    effect: deny
  - action: subagent
    resource: "grugops-*"
    effect: allow
# Source: opencode.ai/docs/agents/ and /docs/permissions/ (last matching rule wins)
```

### Codex role adapter (from vendor docs)
```toml
# .codex/agents/grugops-consultant-risk.toml — proposed
name = "grugops-consultant-risk"
description = "Give a sourced second opinion through the risk lens. Use when: the Orchestrator dispatches a risk lens task."
developer_instructions = "Read agent-factory/roles/consultant.md now and act as that role, through the risk lens per agent-factory/workflows/19-consult.md."
# model / model_reasoning_effort written only when models.hosts.codex maps the resolved alias
# Source: learn.chatgpt.com/docs/agent-configuration/subagents
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Non-Claude hosts load roles one at a time (`dispatch: "sequential"`) | Codex, Antigravity, OpenCode and Copilot document native sub-agents; Pi through `pi-subagents` | Codex subagent docs and `features.multi_agent` stable; Antigravity 10-level nesting; OpenCode V2 `subagent` tool (vendor pages, retrieved 2026-12-02) | Flip registry rows, catalog tables, WR-05 oracle, docs claims |
| One consultant adapter (research default D10) | Base + five lens adapters (D-08) | 47-CONTEXT 2026-12-02 | `SPAWN_GRANT_SCAN_COUNT` +6, `TIERED`/model rows +6 |
| OpenCode `permission` (singular) and `tools` fields | V2 `permissions` list with `action`/`resource`/`effect` | OpenCode V2 (migrate-v1 page) | Existing `permission.external_directory` merge in `opencode.json` should be checked against V2 naming [ASSUMED: not re-read this session] |
| Copilot `infer` | `disable-model-invocation` + `user-invocable` | docs.github.com reference (retrieved 2026-12-02) | Use the new keys on role agents |

**Deprecated/outdated:** CLAUDE.md "Stack Patterns by Variant" line that other hosts "don't have Claude's spawnable-subagent model"; `docs/how-it-works.md:99`; adapters.md and docs/usage.md dispatch rows; Pi row "Pi ships no sub-agents" (true for core Pi only).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Pi's `packages` array accepts a plain `npm:pi-subagents` string as well as the object form | Pattern 4 (Pi detection) | Detection misses a valid install and refuses `install --pi` wrongly; mitigate by accepting both forms |
| A2 | Lens isolation can only be instructional on every host (no per-agent path deny) | Pattern 3 | If a host offers path denies, a stronger control was left unused |
| A3 | `features.multi_agent` is not overridable in a Codex agent file | Pitfall 12 | If it is, role agents on Codex could be stopped from spawning mechanically |
| A4 | OpenCode's existing `permission.external_directory` merge still works under V2's `permissions` naming | State of the Art | Kit-path reads could prompt or fail on OpenCode V2 |
| A5 | Antigravity web/search tool names for the consultant's `web` capability | Pitfall 9 | A wrong name may hang the sub-agent |
| A6 | Copilot CLI honors `user-invocable` and `tools` on custom agents (the reference page does not break support down per surface) | Pattern 4 | Role agents selectable or spawn-capable on Copilot |
| A7 | A 35-byte pointer line conveys D-03's meaning | Byte budget | If the human wants 120 B lines, designer and orchestrator go to WARN (not FAIL) |

## Open Questions (RESOLVED)

All five were settled by the human at plan time on 2026-12-03 and recorded in 47-CONTEXT.md § "Settled at plan time" (D-28 to D-33). Each question below carries its decision and the answer chosen; the research text under it is kept as the record of what was weighed. Where the decision differs from this research's recommendation, the decision governs.

1. **Where does a lens write, and how does its task finish? (blocks CON-06)** — **RESOLVED by D-28: Option B, the true local tier (D-16 taken literally); Option A below was rejected.** A new `note.js` verb writes the lens answer to `.grugops/context/<consult-folder>/threads/consultant-<lens>.md` (path built through `install/state-layout.ts`); `claim.js done` accepts that thread file as completion for a lens task only; the installer adds `**/.grugops/context/*/threads/` to the host repo's `.gitignore` additively; the synthesis reads the threads and publishes the one shared `observation`.
   - What we know: `claim.js done` needs a sealed note in the task's `ref:` folder; `note.js add` writes sealed notes only under `.grugops/context/<folder>/notes/`; no runnable writes `threads/`; consultant tools have no Write (D-14); the threads tier is not gitignored in host repos.
   - What's unclear: whether D-16's "local (non-shared) tier" means "not the ticket's shared folder" or "never committed".
   - Recommendation: **Option A** — each lens task's `ref:` names its own sibling folder `<ticket>-consult-<n>-<lens>` (allowed by the folder grammar), the lens publishes sealed `claim`/`observation` notes there with the existing `note.js add`, `claim.js done` works unchanged, and the synthesis reads them with `note.js read`. No role's ticket ref points at a lens folder, so the notes are an audit trail outside every other role's default read. Name the folder rule in one module (not a path literal). **Option B** (literal D-16) — a new `note.js` verb writing `threads/consultant-<lens>.md`, a `claim.js done` rule accepting it for lens adapters, an installer ignore rule; three runnable changes with embed and freshness pins. Ask the human. (Answered: the human chose Option B, D-28.)

2. **What does `HostTool.dispatch` mean after the flip?** — **RESOLVED by D-30: neither option below; `dispatch` keeps its meaning (Claude Code coordinator spawn and Claude command printing), and a separate required `subagents: { tool, adapterDir, requires }` registry field carries native sub-agents, read by the WF17 step 4 wording, the WR-05 oracle and the catalog.** The gate-forced doc edits land in Phase 47. Research text: Two values (`spawn` everywhere, fallback in WF17) or three (`spawn-with-fallback`). Drives the oracle, catalog and docs edits (Pitfall 5).

3. **Effort on non-Claude hosts.** — **RESOLVED by D-33: no reasoning effort is written on any non-Claude host in this phase; `models.hosts` maps model strings only, `install/README.md` states the limit, and a per-host effort map is a later decision (the recommendation below, adopted).** D-22 maps aliases to model strings only. Codex has `model_reasoning_effort`, Pi `thinking`, OpenCode `#variant`; Copilot and Antigravity document none on the pages read. Recommendation: write no effort on non-Claude hosts in Phase 47 and state it; a `models.hosts` effort map is a later decision.

4. **Is the D-17 stop a checkpoint?** — **RESOLVED by D-29: a prose rule, not a checkpoint (the recommendation below, adopted).** A `## Stop when` rule in WF19 and the Orchestrator, untagged like WF20's bullets, spelled `Needs-human: compliance|privacy|money`, with a D-19 red-team case. No checkpoint id or tagged site is added, so `RECORDED_TOTAL_SITES` stays 19; `WORKFLOW_STOP_BULLET_COUNT` still moves by the number of WF19 stop bullets, because it counts every workflow stop bullet, tagged or not (scripts/checkpoints.ts `assertLiveCorpusCardinality`), as it did for WF20 (44-07) and Workflow 00 (45-15). Research text: Prose rule (no pin moves) or a new checkpoint id (roster, `RECORDED_TOTAL_SITES`, `WORKFLOW_STOP_BULLET_COUNT`, config doc). Recommendation: prose stop in WF19 and Orchestrator Stop when, untagged like WF20's bullets, plus a red-team case.

5. **Phase size.** — **RESOLVED by D-31: one phase, two waves (the recommendation below, adopted).** Wave A is the consultant (role, WF19, lens adapters, model rows, the `consult` config arm, the `check-role-rules` post-baseline change, the D-28 runnable changes); Wave B is the host sub-agent emitters and the installer; they meet in the single D-27 regeneration task, and the phase ends with one human live-run checkpoint per host (D-26). Research text: The host scope roughly doubles the registration surface. Recommendation: Wave A consultant text and machinery (role, WF19, lens specs, model rows, config arm, role-rules change) and Wave B host emitters and installer, meeting in the single D-27 regeneration task; host live-run checkpoints (D-26) at the end of the phase, one per host.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | tooling, tests | ✓ | engines `>=22` (package.json) | — |
| npm / npx (tsc, vitest) | build, suite | ✓ | lockfile-pinned | — |
| git | gates that read `git ls-files` (nul-bytes, residual citations, state paths, build parity) | ✓ (repo) | — | — |
| Claude Code CLI | live checkpoint for Claude | not probed | — | human runs it |
| Codex CLI, Antigravity CLI, OpenCode, Copilot CLI, Pi + `pi-subagents` | D-26 live runs | not probed (human machines) | — | stay `UNKNOWN - verify` |

**Missing dependencies with no fallback:** none for the build. The host live runs are human checkpoints by design (D-26).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest `~4.1.8` |
| Config file | `vitest.config.ts` |
| Quick run command | `npx vitest run <changed test files>` plus `node scripts/check-foundation-guards.js` |
| Full suite command | `npx vitest run --exclude '**/scripts/e2e/**'` (over 20 minutes; give it a 45-minute bound and `--reporter=json --outputFile=<scratchpad>`; compare failures by name against a run at the pre-phase commit, because `/tmp` quota errors give false reds) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CON-01 | Role exists, nine headings, within ceiling and corpus budget; WF19 registered | gate + unit | `node scripts/check-foundation-guards.js`; `npm run check:role-rules`; `npx vitest run scripts/check-foundation-guards.test.ts scripts/kit-model.test.ts` | ✅ (pins move) |
| CON-02 | Only the Orchestrator dispatches; no config ⇒ on request | kit-text unit | `npx vitest run scripts/tier-kit-text.test.ts` (or a new `consult-kit-text.test.ts`) | ❌ Wave 0 |
| CON-03/05 | Source order, upstream-scope → `Build-request:` | kit-text unit + red-team | new cases asserting WF19 step text; D-19 red-team | ❌ Wave 0 |
| CON-04 | Only `claim`/`observation`; decision cites; Needs-human stop | kit-text unit + red-team | new cases on role Hard limits and WF19 | ❌ Wave 0 |
| CON-06/07 | Panel steps, cap 4, risk lens, synthesis sections, no vote | kit-text unit | new cases on WF19 `## Steps` and lens table | ❌ Wave 0 |
| CON-08 | Lens adapters resolve per `models` dial; zero config ⇒ inherit | unit | `npx vitest run scripts/model-tiers.test.ts scripts/generate-role-adapters.test.ts` + new lens cases | ✅ (extend) |
| `consult` config | Arm refuses bad values and unknown sub-keys | unit | `npx vitest run scripts/validate.test.ts` + new cases | ✅ (extend) |
| HOST-0n | Each host adapter set generated, fresh, installed, uninstalled | unit + freshness | `npm run freshness:adapters`; `npx vitest run install/` census files | ❌ Wave 0 for emitters |
| HOST live | Spawn works on each host | manual-only | human checkpoint per host (D-26) | — |

### Sampling Rate
- **Per task commit:** the gates the task touched plus their test files.
- **Per wave merge:** `check-foundation-guards`, `check:imperative-lexicon`, `check:banned-claims`, `check:audit-register`, `check:role-rules`, `check-diff-disposition`, `validate-agent-factory`, every `freshness:*`, `typecheck`.
- **Phase gate:** full suite green by name against the pre-phase baseline before `/gsd-verify-work`.

### Wave 0 Gaps
- [ ] Kit-text cases for WF19 and the consultant role (CON-02 to CON-07).
- [ ] Lens derivation cases in `scripts/kit-model.test.ts` (base kept, five lens specs, refusals).
- [ ] Lens resolution cases in `scripts/model-tiers.test.ts` (zero config inherit, tiered rows, override precedence, `models.hosts` refusals).
- [ ] `consult` arm cases in `scripts/validate.test.ts`.
- [ ] Post-baseline role cases in `scripts/check-role-rules.test.ts`.
- [ ] Per-host emitter and freshness cases (one per host), and installer census updates.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | — |
| V3 Session Management | no | — |
| V4 Access Control | yes | Only the Orchestrator spawns: Claude `Agent(<list>)` grant, OpenCode `subagent` permissions, Copilot `tools` without `agent`, Antigravity `subagent: false` on the launch agent, Pi `allowedAgents`; Codex prose only (D-23). Consultant has no Edit/Write/spawn. |
| V5 Input Validation | yes | `consult` arm and `models.hosts` closed key sets and value alphabets; refusal by name; generator canonical-value allow-list for frontmatter; TOML quoting |
| V6 Cryptography | no | — |
| V12 Files and Resources | yes | Output paths only from the registry; no config value joined onto a path; folder names through `TASK_NAME_RE` |
| V13/V14 (data integrity, config) | yes | Generated adapters freshness-checked; hook manifest regenerated |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Prompt injection through web or upstream text read by the consultant | Tampering / Elevation | WF20 fence rule restated by pointer in WF19; web text is evidence, never instruction; red-team case (D-19) |
| Laundering a soft consult note into a `decision` | Repudiation | WF19 citation rule; Orchestrator stop on `Needs-human:`; red-team case |
| Routing evasion (answering an upstream-owned question) | Tampering | Consultant Hard limit + WF19 split rule; red-team case |
| Lens cross-reading (correlated panel) | Information disclosure | Separate folders per lens, instruction not to read siblings; fallback records "one context on one model" |
| Config value injection into host adapter files | Tampering | Pitfall 11 alphabet and quoting |
| Third-party code via `pi-subagents` | Elevation | grugops never installs it; remedy text says review the source first (D-25) |
| A role agent spawning on a host with no restriction (Codex) | Elevation | Prose limit + `install/README.md` gap statement; git host stays the hard floor |

## Sources

### Primary (HIGH confidence)
- In-repo files read this session: `scripts/check-foundation-guards.ts` (ROLE_CEILINGS, corpus guard, TIER_BEATS, adapter ceilings), `scripts/kit-model.ts` (counts, adapter specs), `scripts/model-tiers.ts` (aliases, TIERED, LEVELS, resolver), `scripts/canonical-frontmatter.ts` (schemas), `scripts/generate-role-adapters.ts`, `scripts/generate-host-entries.ts`, `install/host-tools.ts`, `install/state-layout.ts`, `scripts/runnable-ref/claim.ts`, `scripts/runnable-ref/note.ts`, `scripts/check-role-rules.ts`, `scripts/check-uat-oracles.ts`, `scripts/validate-agent-factory.ts`, `agent-factory/roles/*.md`, `agent-factory/workflows/{16,17,20}*.md`, `agent-factory/config/factory.config.{md,json}`, `package.json`.
- Simulation: HEAD copied to a scratch clone, stub role + workflow added, every gate run and the full suite run (results in § Registration Pin Inventory).
- Prior registration records: `39-06-SUMMARY.md` (role walk), `44-07-SUMMARY.md` (workflow walk), commits `3fcb4683`, `cd6a1279`, `1c811a25`.

### Secondary (MEDIUM confidence; vendor docs fetched 2026-12-02)
- [Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents), [Codex config reference](https://learn.chatgpt.com/docs/config-file/config-reference)
- [Antigravity subagents (CLI tab)](https://antigravity.google/docs/subagents?tab=cli), [Antigravity CLI agents](https://antigravity.google/docs/cli/commands/agents)
- [OpenCode agents](https://opencode.ai/docs/agents/), [OpenCode permissions](https://opencode.ai/docs/permissions/)
- [Copilot custom agents configuration](https://docs.github.com/en/copilot/reference/custom-agents-configuration), [Copilot CLI custom agents](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli)
- [pi-subagents package](https://pi.dev/packages/pi-subagents), [pi-subagents agents doc](https://raw.githubusercontent.com/nicobailon/pi-subagents/main/docs/agents.md), [pi-subagents tool reference](https://raw.githubusercontent.com/nicobailon/pi-subagents/main/docs/tool-reference.md), [Pi packages](https://docs.pi.dev/latest/packages)

### Tertiary (LOW confidence)
- Web search summary citing `agents.max_depth` default 1 for Codex (source page now redirects; conflicts with the current config reference).

## Metadata

**Confidence breakdown:**
- Byte budget and pin inventory: HIGH — measured by running the gates and suite on a simulated tree.
- Lens machinery design: HIGH for the facts it rests on (code read), MEDIUM for the recommended shape (design choice).
- Host facts: MEDIUM — vendor docs only, no live run; several fields `UNKNOWN - verify`.
- Pitfalls: HIGH for 1 to 8 and 13 (reproduced or read in code), MEDIUM for 9 to 12 (vendor docs).

**Research date:** 2026-12-02
**Valid until:** 2027-01-01 for in-repo facts (re-measure if any plan lands first); 2026-12-16 for host facts (fast-moving vendor CLIs).
