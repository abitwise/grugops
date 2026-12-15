# Phase 47: Universal consultant - Context

**Gathered:** 2026-12-02
**Status:** Ready for planning

<domain>
## Phase Boundary

A role or a human can get a sourced second opinion on a question outside the upstream owner's scope. It comes from one consultant (lean) or from a panel (enterprise) whose deliverable is where the lenses disagree. The opinion never becomes verified memory on its own.

This phase delivers:
- One parameterized consultant role (topic and lens) of about 1.8 KB, with its procedure in a new Workflow 19.
- The `consult` dial (`consult.mode` `single` | `panel`, plus `consult.lenses`).
- The `Consult:` request convention, an Orchestrator routing line, and one pointer line in each of the four requester roles.
- Panel mode: one routing pass, independent lens answers in private files, and one synthesis that ends with where the lenses disagree and why, with no vote.
- Registration of the 20th role and regeneration of every pinned surface.

**Scope widened by the human on 2026-12-02.** Phase 47 also delivers **native sub-agents on every supported host**. Every role, the consultant lenses included, gets a generated sub-agent adapter for Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi (through `pi-subagents`), in addition to Claude Code. This replaces the sequential role switch as the default dispatch on those hosts.

Requirements: CON-01..CON-08, plus new requirements to be added by the planner. The proposed IDs are `HOST-01`..`HOST-0n` (D-20 to D-27). The planner amends `.planning/REQUIREMENTS.md` (requirements and traceability table) and `.planning/ROADMAP.md` § Phase 47 (goal, success criteria, notes), and amends the CLAUDE.md "Stack Patterns by Variant" lines that say the other hosts lack Claude's spawnable sub-agent model.

Out of this phase:
- Multi-round debate, a judge that picks a winner, and one role per domain (roadmap notes).
- An always-on skeptic lens (S-08).
- Ratified domain packs and open-ended "dynamic consultants" as their own roles (CON-F1, backlog 999.13). The bounded dynamic lens in D-12 is a lens on the one consultant role, not a new role.
- Public docs (Phase 48).

</domain>

<decisions>
## Implementation Decisions

### Carried forward (settled earlier; not re-asked)
- 44 D-03: the dial is `consult.mode`, with values `single` | `panel`. Lean is `single` and enterprise is `panel`. It is an object, so `consult.lenses` can join it. With no config, a consult runs only on request (CON-02).
- 44 D-05: a role asks with an `observation` note whose body opens with `Consult:`. The six-kind note schema stays closed.
- 44 D-18: `owns.areas` is a closed vocabulary: `product`, `ux`, `visual`, `audio`, `architecture`, `content`. A question that cannot be placed fails toward a build request.
- Phase 45: the build-request path exists. A `Build-request:` observation is routed to BA/PM, who files or merges `BR-<n>`. BA/PM is the single writer.
- S-08: there is no always-on skeptic lens.

### Byte budget and role text (CON-01)
- **D-01:** Raise `ROLE_CORPUS_WARN` from 64,000 B to **68,000 B** and `ROLE_CORPUS_FAIL` from 67,383 B to **71,600 B** (`scripts/check-foundation-guards.ts`). This keeps the fail line about 5.3% above the warning, today's ratio. The planner records it as a human decision (2026-12-02) beside the constants and in the guard's comment block, and re-pins every test that asserts the old numbers. — **Reversibility:** reversible — two constants and their pins.
- **D-02:** The consultant role file (`agent-factory/roles/consultant.md`) is about **1.8 KB** and thin. It holds One job, Activates when, Reads, Output (`claim` / `observation` only), Hard limits (no `decision`, no `finding`, no answer in the upstream owner's scope, no file edits) and Stop when. Everything procedural lives in Workflow 19: source order, routing, panel steps, synthesis format and caveat text. Its `ROLE_CEILINGS` row is written **before** the role (CON-01).
- **D-03:** BA/PM, the System Analyst, the Architect and the Designer each gain **one pointer line** (about 120 B) saying they may ask for a consult with a `Consult:` observation, pointing to WF19. This follows the Phase 45 `Build-request:` pointer-line pattern. The Orchestrator gains one routing line. Engineers, QE and Release do not request consults.

### Lenses and model tiers (CON-06, CON-07, CON-08)
- **D-04:** The **fixed lenses** are a closed vocabulary: `customer`, `finance`, `regulator`, `risk`. Each has a one-line stated position in WF19. Adding a fixed lens is a recorded decision. `risk` maps critical and major risks only, and joins only when the routing pass says the question calls for it (CON-07, S-08). — **Reversibility:** costly — lens names become adapter names, `models.roles` keys and config values.
- **D-05:** **Dynamic lenses.** The routing pass may name as many dynamic lenses as the question needs, each with a name and a one-line stated position, for example "a console certification reviewer". A panel may be all dynamic when no fixed lens fits. Dynamic lenses count toward the cap, and none may be an always-on skeptic.
- **D-06:** **Panel cap: 4 lenses**, with risk and dynamic lenses included.
- **D-07:** **Lens selection.** With no `consult.lenses`, the routing pass picks up to 3 lenses for each question from the fixed set plus dynamic lenses, adds `risk` when needed (still at most 4), and records why. `consult.lenses` may pin or restrict the fixed lenses. Its exact shape is Claude's discretion, within the 44 D-03 object.
- **D-08:** **Per-lens adapters** follow the engineer `levels:` precedent. The consultant role declares its lens adapters in frontmatter, one per fixed lens plus one `dynamic` slot. The generator then emits `grugops-consultant-customer`, `-finance`, `-regulator`, `-risk` and `-dynamic`, plus the base `grugops-consultant`. Every dynamic lens runs on the `consultant-dynamic` adapter. Each adapter's model and effort come from the `models` dial (`models.roles` keys such as `consultant-risk`), and at zero config every adapter is `inherit`. This is how CON-08 is met. — **Reversibility:** costly — adapter names land in installed repositories and in `models.roles` keys.
- **D-09:** **Synthesis** is written by the consultant spawned as its **base adapter** (the `consultant` row of the `models` dial). It may only summarize the lens files and state where they disagree and why. It adds no view of its own, takes no vote and gives no averaged consensus.

### Scope routing (CON-03, CON-05)
- **D-10:** **The consultant routes, not the Orchestrator.** The Orchestrator dispatches every `Consult:` request it accepts (from the four requester roles or a human). The consultant decides whether the question, or part of it, is in the upstream owner's scope (`owns.areas`). An upstream-owned or unplaceable part becomes a `Build-request:` observation (which then follows the Phase 45 path to BA/PM) and gets no answer.
- **D-11:** **Mixed questions are split.** The upstream-owned part becomes a build request. The rest is answered, and the answer names the build request so the two halves stay linked.
- **D-12:** **Panel routing is one pass.** In panel mode the Orchestrator first spawns the consultant in a routing step. That step splits the question, files the upstream part, picks the lenses (D-07) and returns the answerable part. Only then do the lenses fan out on that part. Lenses do not route.
- **D-13:** **Source order.** When upstream is declared, the consultant reads upstream first, through `node tools/grugops/upstream.js`, at the pin, cited as `upstream:<source>:<id>@<commit>`. Next it reads the repository's shared verified context (ADRs, decisions, notes). Then it reads outside sources, each with a URL and retrieval date. Anything unsourced is `UNKNOWN - verify`. With no `upstream` declared, the first step is skipped, nothing is upstream-owned, and nothing routes to a build request.
- **D-14:** **Tools** for every consultant adapter: Read, Grep, Glob, Bash (for `note.js` and `upstream.js`), WebFetch and WebSearch. No Edit, no Write and no spawn grant. Web text is untrusted evidence, never instructions, as in the WF20 fence rule.

### Output and panel synthesis (CON-04, CON-06)
- **D-15:** **Note shape.** Each sourced statement is a `claim` whose `refs` hold its sources (upstream refs, ADR or note ids, or URL plus retrieval date). Opinion, tradeoffs and the panel synthesis go in one `observation` with fixed body sections: `Question`, `Answer`, `Unknowns`, and for a panel also `Where they disagree` plus a fixed correlation caveat whose wording is in WF19. A `decision` that rests on consultant output cites the note id in `refs`. The consultant never writes `finding`, `decision`, `failed-attempt` or `artifact-ref`. — **Reversibility:** costly — the section names land in users' committed notes.
- **D-16:** **Panel independence.** Each lens writes its answer into its own folder for this consult in the local (non-shared) tier, and no lens reads another lens's folder. The synthesis task reads every lens folder and publishes one `observation` to the shared context. Lens files are the audit trail and never become memory. The folder path goes through `install/state-layout.ts`, never a literal.
- **D-17:** **Human route.** A compliance, privacy or money statement carries a fixed body marker (proposed: `Needs-human: compliance|privacy|money`). Before any `decision` cites such a note, the Orchestrator stops for a named human, and the decision records who accepted it. When `compliance_regime` is set, the Compliance Officer reviews it first.
- **D-18:** **Single mode** is one consultant spawn. It routes (D-10, D-11), answers in the D-15 shape, and needs no lens files or synthesis.
- **D-19:** The phase budgets **one adversarial red-team round** on the new advisory output (roadmap note). Targets: laundering a consult note into a `decision` without citation or human, routing evasion (an upstream question answered anyway), injection through web or upstream text, and lens cross-reading.

### Native sub-agents on every host (new scope, proposed HOST-01..)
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

### Settled at plan time (human, 2026-12-03, after 47-RESEARCH.md open questions)
- **D-28:** **Lens answers go to the true local tier (D-16 taken literally).** A new `note.js` verb writes a lens answer to `.grugops/context/<consult-folder>/threads/consultant-<lens>.md`, with the path built through `install/state-layout.ts` and never a literal. `claim.js done` gains a rule that accepts that thread file as completion for a lens task, and only for a lens task; every other task still needs a sealed note. The installer adds an ignore rule for `**/.grugops/context/*/threads/` to the host repo's `.gitignore` additively (create the file if absent, append once, never rewrite user lines, dry-run and uninstall reversible). The synthesis task reads the thread files and publishes the one shared `observation`. Lens files are never committed and never become memory. This rejects the research's sibling-folder option. — **Reversibility:** costly — two embedded runnables, a new install surface, and their embed, freshness and census pins.
- **D-29:** **The D-17 human stop is a prose rule, not a checkpoint.** It is a `## Stop when` rule in WF19 and in the Orchestrator, untagged like WF20's bullets, so the checkpoint roster (`RECORDED_TOTAL_SITES`, `WORKFLOW_STOP_BULLET_COUNT`) does not move. The D-19 red-team round includes a case that tests this stop. The marker is spelled `Needs-human: compliance|privacy|money`.
- **D-30:** **Native sub-agents get a separate `HOST_TOOLS` registry field.** `dispatch` keeps its meaning (Claude Code coordinator spawn and Claude command printing). A new field, `subagents: { tool, adapterDir, requires }`, is read by the WF17 step 4 wording, the WR-05 asymmetric-dispatch oracle and the catalog. The gate-forced doc edits land in Phase 47, not Phase 48: `docs/usage.md` and `agent-factory/packaging/adapters.md` dispatch tables, `docs/how-it-works.md`, and the `docs/audit/28-claim-registry.md` entry.
- **D-31:** **One phase, two waves.** Wave A covers the consultant: role, WF19, lens adapters, model rows, the `consult` config arm, the `check-role-rules` post-baseline change, and the D-28 runnable changes. Wave B covers the host sub-agent emitters and the installer. The two waves meet in the single D-27 regeneration task. The phase ends with one human live-run checkpoint per host (D-26).
- **D-32:** **The consultant role carries all nine required role headings.** This overrides D-02's six-section list, because `check-role-rules`, `validate-agent-factory` and `generate-catalog` refuse a role without them. `## Responsibilities` is a short list pointing at WF19, and `## Board moves` and `## Trace updates` are one sentence each. The ~1.8 KB target stands.
- **D-33:** **No reasoning effort on non-Claude hosts in this phase.** `models.hosts` maps model strings only (D-22), and `install/README.md` states that limit. A per-host effort map is a later decision.

### Claude's Discretion
- The exact `consult.lenses` shape and its closed sub-keys; whether a `consult` sub-key holds the panel cap (the cap is 4 either way, D-06).
- The `Consult:` body format (topic, `owns.areas` area or `none`, requested lenses, which decision it informs) and how the requester learns the answer is ready (note refs, WF16 reads).
- The fixed correlation caveat's exact wording, and each fixed lens's one-line stated position.
- The `Needs-human:` marker spelling (D-17) and how the Orchestrator stop is expressed (prose rule or a checkpoint; the checkpoint roster is closed, so adding one is a recorded decision).
- The local-tier folder path for lens files and its byte budget, through `install/state-layout.ts` and `BUDGETS`.
- The per-host adapter field mapping details, file naming, and how the Orchestrator's spawn limit is expressed on each host (D-21).
- Whether the consultant lens adapters use a new frontmatter key (for example `lenses:`) or generalize `levels:`, and how `model-tiers.ts` gives each lens a tier row with a rationale.
- How the WF17 step 4 wording names each host's spawn tool without duplicating host detail that belongs in `install/README.md`.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Milestone scope and decisions
- `.planning/ROADMAP.md` § Phase 47: goal, success criteria, notes (pin regeneration, S-08, out of scope, research flag, red-team round, names settled in Phase 44). This needs amending for the widened scope.
- `.planning/REQUIREMENTS.md`: CON-01..CON-08; scoping decisions S-01..S-08; CON-F1 (domain packs and dynamic consultants, deferred); Out of Scope table.
- `.planning/phases/44-upstream-source-declaration-and-pin-check/44-CONTEXT.md`: D-03 (dial), D-05 (`Consult:` prefix), D-15 to D-18 (reader, fence, `owns`).
- `.planning/phases/45-traceability-build-requests-and-architecture-as-input/45-CONTEXT.md`: the build-request path (D-05 to D-09) and pointer-line pattern.
- `.planning/phases/999.14-upstream-design-sources-and-universal-consultant/999.14-IDEA.md`: the human's original consultant idea.
- `.planning/phases/999.13-consultant-and-business-domain-packs/999.13-IDEA.md`: packs and dynamic consultants (stay deferred).

### Research (v3.1)
- `.planning/research/SUMMARY.md` § Phase 48 (now 47), D10 (per-lens tiers, reversed by CON-08 and D-08 here).
- `.planning/research/ARCHITECTURE.md`: the consultant feature, the pin list for a 20th role and a new workflow.
- `.planning/research/PITFALLS.md` Pitfalls 3, 4, 5, 9, 25: laundering, scope, correlated panels, role budget and generated surfaces.

### Host sub-agent documentation (retrieved 2026-12-02; re-verify in phase research)
- Claude Code: `code.claude.com/docs/en/sub-agents`
- Codex CLI: `https://learn.chatgpt.com/docs/agent-configuration/subagents`, `https://learn.chatgpt.com/docs/config-file/config-reference` (`agents.*`), `https://learn.chatgpt.com/docs/changelog`. Nesting depth is `UNKNOWN - verify`.
- Antigravity CLI: `https://antigravity.google/docs/subagents.md`, `https://antigravity.google/docs/cli/commands/agents`, `https://raw.githubusercontent.com/google-antigravity/antigravity-cli/main/CHANGELOG.md`.
- OpenCode V2: `https://opencode.ai/docs/agents/`, `https://opencode.ai/docs/tools/`, `https://opencode.ai/docs/permissions/`, `https://opencode.ai/docs/migrate-v1/`.
- GitHub Copilot CLI: `https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli`, `https://docs.github.com/en/copilot/reference/custom-agents-configuration`, `https://docs.github.com/en/copilot/concepts/agents/copilot-cli/about-custom-agents`, `https://raw.githubusercontent.com/github/copilot-cli/main/changelog.md`.
- Pi: `https://pi.dev` (core Pi has no sub-agents), `https://pi.dev/packages/pi-subagents`, `https://github.com/nicobailon/pi-subagents` (`docs/agents.md`, `docs/tool-reference.md`, `docs/models.md`).

### Kit contracts and code touched
- `agent-factory/roles/orchestrator.md`: one routing line, and the Reads key name `consult`.
- `agent-factory/roles/ba-pm.md`, `system-analyst.md`, `architect-design.md`, `designer.md`: one pointer line each.
- `agent-factory/roles/_role-switch-protocol.md`: kept as the fallback (D-24).
- `agent-factory/workflows/16-context-read-write.md`: note kinds, `claim` / `observation`, refs.
- `agent-factory/workflows/17-task-claim.md` step 4: the spawn-or-switch rule (D-24).
- `agent-factory/workflows/20-upstream-sources.md`: the fence rule, `Build-request:` path, `upstream.js read`.
- `agent-factory/contracts/context-note.md` and `agent-factory/contracts/upstream.md`.
- `agent-factory/config/factory.config.md` and `.json`: the `consult` dial rows, the `models` sub-fields (gains `hosts`), and the dial table.
- `agent-factory/packaging/subagent.frontmatter.md` and `agent-factory/packaging/adapters.md`: per-host adapter field scope.
- `install/README.md` host sections (around lines 1078-1243): launch agents, the "sequential role-load model" text to revise, and the Codex tool-limit gap note.
- `CLAUDE.md` § Stack Patterns by Variant, and § 6 table: the out-of-date "no spawnable sub-agent model" line.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/generate-role-adapters.ts` and `scripts/kit-model.ts`: the adapter generator and kit model, which gain per-host emitters and the lens adapters.
- `scripts/model-tiers.ts`: the `levels` precedent (engineer junior/mid/senior adapters with rationale rows), the `models` / `models.effort` resolver, closed-set refusals. Lens tier rows and `models.hosts` go here.
- `scripts/generate-host-entries.ts`: per-host entry and launch-agent generation, the natural home for the per-host role adapter emitters.
- `scripts/adapters-freshness.ts`: the freshness check that new adapter sets must join.
- `scripts/check-foundation-guards.ts`: `ROLE_CORPUS_WARN` / `ROLE_CORPUS_FAIL` (line ~3623-3627) and `ROLE_CEILINGS` (the consultant row is written first).
- `install/state-layout.ts`: the path authority for the lens-file folder and any new `BUDGETS` key.

### Established Patterns
- Role edits are one pointer line, and procedures live in workflows (Phase 40 D-05).
- Config arms are lenient when absent. An invalid present value is refused, and an unknown sub-key is refused by name.
- Only the coordinator spawns, and coordination happens only through the on-disk substrate. No agent relays data to another.
- Soft results go in as `claim` / `observation`. A `finding` needs a real gate stamp (WF17 step 6, WF16).
- Voice discipline: plain English in every role, workflow and contract.

### Integration Points
- Role corpus today: 61,373 B across 20 files (19 roles + protocol).
- The Workflow 19 slot is free (`agent-factory/workflows/` has 00-18 and 20).
- Launch agents already exist per host: `.agents/agents/grugops-orchestrator.md`, `.opencode/agents/grugops-orchestrator.md`, `.github/agents/grugops-orchestrator.agent.md`, `.pi/grugops-orchestrator.md`. The Antigravity flat-file layout may need moving to `<name>/agent.md` (doc pages disagree; verify).

</code_context>

<specifics>
## Specific Ideas

- Fixed lens names, exactly: `customer`, `finance`, `regulator`, `risk`, plus the `dynamic` adapter slot.
- Adapter names: `grugops-consultant`, `grugops-consultant-customer`, `-finance`, `-regulator`, `-risk`, `-dynamic`.
- Panel cap: 4. Routing pass default: up to 3 lenses, plus `risk` when needed.
- Synthesis observation sections: `Question`, `Answer`, `Unknowns`, `Where they disagree`, plus the fixed correlation caveat.
- Guard numbers: `ROLE_CORPUS_WARN = 68000`, `ROLE_CORPUS_FAIL = 71600`.
- Pi remedy line: `pi install npm:pi-subagents`.
- Host sub-agent facts (2026-12-02 doc reads):

  | Host | Defined in | Spawn tool | Model per agent | Nesting |
  |---|---|---|---|---|
  | Codex CLI | `.codex/agents/*.toml` | `spawn_agent` | `model`, `model_reasoning_effort` | `UNKNOWN - verify` |
  | Antigravity CLI | `.agents/agents/<name>/agent.md` | `invoke_subagent` | `inherit`/`flash`/`pro` | 10 |
  | OpenCode V2 | `.opencode/agents/*.md` (`mode: subagent`) | `subagent` (background) | `provider/model#variant` | 1 |
  | Copilot CLI | `.github/agents/*.agent.md` | task/agent tool | `model` (+ `reasoning-effort`) | 4 |
  | Pi + `pi-subagents` | `.pi/agents/*.md` | `subagent` | `model`, `thinking` | 2 |

- Public repository rule: every fixture uses synthetic questions and a synthetic upstream with invented IDs.

</specifics>

<deferred>
## Deferred Ideas

- Ratified domain packs and dynamic consultants as their own roles: CON-F1, backlog 999.13. The bounded dynamic lens (D-05) does not cover them.
- Multi-round debate and a judge that picks a winner: out of scope (roadmap).
- Built-in per-host model alias tables: considered and not chosen (D-22). Revisit if users ask for zero-config tiers off Claude Code.
- Retiring the sequential role switch: considered and not chosen (D-24).

### Reviewed Todos (not folded)
- "Bound agent probes and clean up after a second OOM kill": test-harness hygiene, not consultant work.
- "Fix Phase 46 deferred review findings WR-20, WR-21, IN-45 to IN-47": belongs to Phase 46 follow-up.
- "Run the 45-06 graft-protection check on Windows git": waits for Windows support.
- "Give the bootstrap UNKNOWN - verify stack item an owner (WR-10, WR-04)": bootstrap workflow, not this phase.

</deferred>

---

*Phase: 47-universal-consultant*
*Context gathered: 2026-12-02*
