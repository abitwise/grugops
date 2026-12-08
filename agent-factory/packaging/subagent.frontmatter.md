---
kind: packaging
tier: core
---
# Template: Claude Code sub-agent adapter

grug keep adapter thin. adapter point at role file, role file do the thinking. one copy,
no drift.

This is the single upstream source for every Claude Code sub-agent adapter
(`.claude/agents/grugops-<role>.md`). The adapter generator is built from **this file** — it
reads the kit's role set, the `capabilities:` key on each role, and the two body shapes
below, then emits one adapter per role. Nothing here is copied by hand, and no adapter body
is authored anywhere else. Fix one shape, fix every adapter.

Adapters are **pointer-text only**: each tells the agent to read the frozen role file and act
as that role. None copies the role body. The adapter's `model` field carries the value the
factory's model dial resolved for that role. With no model dial configured — the lean default —
the dial resolves `inherit` for every role, so such a repository keeps the user's session model
choice exactly as before.

There are exactly two shapes: a **specialist** adapter (every role but the orchestrator, with
one adapter per level for a role that declares `levels`) and the **coordinator** adapter (one —
the orchestrator). Only the coordinator carries the `coordinator: true` marker
and the enumerated spawn grant; a specialist never spawns, so `Agent` is omitted from its
`tools` entirely, which is the vendor-documented way to keep a sub-agent from spawning on
every path.

## The specialist adapter

Frontmatter (`<role>` is the role filename stem; `description` derives from the role's
`## One job` first sentence plus its `## Activates when` line; `tools` derives from the
role's `capabilities:` key through the mapping table below). The `model` value shown is the
zero-config resolution; a configured model dial changes it:

```markdown
---
name: grugops-<role>
description: <One job first sentence> Use when: <Activates when>.
tools: Read, Grep, Glob, Edit, Write, Bash
model: inherit
---
```

Body — this is the whole of it, and it is identical for every specialist apart from the one
role path (and, for a level adapter, the one level line described below):

```markdown
> **Kit vs state invariant:** `agent-factory/…` = read-only KIT (from the kit root, never written); `memory-bank/` (planning state in `memory-bank/plans/`) and `.grugops/` = STATE in this repo. If `memory-bank/plans/board.md` is absent and `plans/board.md` exists, use `plans/` and say once: run `install --migrate`. If both exist, use `memory-bank/plans/` and say once that `plans/` is stale. Roles pull shared context and publish typed notes per Workflow 16 — referenced, never restated. If the kit dir is absent, STOP — do not hunt. (Full rule: AGENTS.md § Kit vs state.)

Resolve the kit root (this adapter is the sole resolver):

```sh
# 1. (installed) the absolute kit path the installer wrote above this line.
# 2. if absent, self-heal:
KIT="${GRUGOPS_HOME:-$HOME/.grugops}/agent-factory"
# 3. if "$KIT" still does not exist: STOP. Print:
#    "grugops kit not found at $KIT. Run node install/install.js (or node install/install.js --check) to install the kit."
#    Do NOT hunt the repo for agent-factory/… .
```

Read `agent-factory/roles/<role>.md` now and act as that role. The role file does the
thinking; this adapter only points at it.

Publish your typed notes per `agent-factory/workflows/16-context-read-write.md`. The shared verified context is the only memory — read what earlier roles published, publish your own, and expect nothing to have been passed to you by whoever activated you.

Agents merge only where the delivery setting a named human chose allows them to, and never merge a branch that setting leaves protected. Agents never deploy to production without named human confirmation. The git host is the hard floor for every branch and environment protected there.
```

That is the complete list: the invariant blockquote, the resolver block, "read one named role
file and act as that role", the memory sentence, and the echoed hard limit. **Nothing
role-specific** — no read order, no routing, no responsibilities. The factory read order
(`.grugops/factory.config.json`, `AGENTS.md`, `memory-bank/plans/board.md`) belongs to the coordinator
alone and is deliberately not duplicated into every specialist adapter.

### The level adapter

A role whose frontmatter declares `levels` (today only `software-engineer.md`, with
`levels: junior mid senior`) gets one specialist adapter per level and no base adapter. Each
level adapter is the specialist adapter above with exactly these differences:

- `name` is `grugops-<role>-<level>`.
- `description` keeps the `## One job` sentence; its use-when clause becomes
  `the Tech Lead's plan names grugops-<role>-<level>; never for unscored work.` in place of the
  role's `## Activates when` line, and it ends with ` Level: <level>.` inside its quotes.
- `model` and an `effort` line carry the level's pin from the `LEVELS` table in
  `scripts/model-tiers.ts`, unless a `models.roles` / `models.effort.roles` entry for the role or
  the level adapter stem overrides it.
- After the role-pointer lines, the body carries one more line, the same in every level adapter:
  ``Work at senior level: read the `## Levels` section of that role file.``

Every other byte is the specialist adapter's. The coordinator's grant names each level adapter.

## The coordinator adapter

Exactly one adapter — the orchestrator's — is the coordinator. It carries the
`coordinator: true` marker plus an enumerated, least-privilege spawn grant naming only the
specialist adapters it may schedule (never a broad unparenthesized grant). Its frontmatter, again
with the `model` value shown at its zero-config resolution and changed by a configured model dial:

```markdown
---
name: grugops-orchestrator
description: Single entry point for the grugops software factory. Use for any SDLC delivery request — bootstrap a repo, turn ideas into tickets, implement a ticket, run a quality gate, plan UAT, cut a release. Routes to the specialist factory roles.
coordinator: true
tools: Agent(grugops-qe-e2e, grugops-software-engineer-mid, …every other specialist adapter…), Read, Grep, Glob, Edit, Write, Bash
model: inherit
---
```

Body — everything the specialist body carries, plus the factory read order, plus the tier
announcement:

```markdown
> **Kit vs state invariant:** `agent-factory/…` = read-only KIT (from the kit root, never written); `memory-bank/` (planning state in `memory-bank/plans/`) and `.grugops/` = STATE in this repo. If `memory-bank/plans/board.md` is absent and `plans/board.md` exists, use `plans/` and say once: run `install --migrate`. If both exist, use `memory-bank/plans/` and say once that `plans/` is stale. Roles pull shared context and publish typed notes per Workflow 16 — referenced, never restated. If the kit dir is absent, STOP — do not hunt. (Full rule: AGENTS.md § Kit vs state.)

Resolve the kit root (this adapter is the sole resolver):

```sh
# 1. (installed) the absolute kit path the installer wrote above this line.
# 2. if absent, self-heal:
KIT="${GRUGOPS_HOME:-$HOME/.grugops}/agent-factory"
# 3. if "$KIT" still does not exist: STOP. Print:
#    "grugops kit not found at $KIT. Run node install/install.js (or node install/install.js --check) to install the kit."
#    Do NOT hunt the repo for agent-factory/… .
```

Read `agent-factory/roles/orchestrator.md` now, then `.grugops/factory.config.json`, the root
`AGENTS.md` and `memory-bank/plans/board.md` (respect every WIP limit), and act as that role.

Require typed notes per Workflow 16. The shared verified context is the only memory — never relay data between agents.

**Announce your tier before scheduling.** Pick it by whether the `Agent` tool is available to
you — capability-sensing, never a host name or version. Never spawn under an allowlist the
runtime ignores, and never claim an enforcement you lack.

- **Full** — started with `claude --agent grugops-orchestrator`: this agent is the main
  thread. Schedule in parallel to `queue.wip_limit`; the enumerated grant above **is**
  runtime-enforced, on this path only.
- **Reduced** — `Agent` is available but the session is a default main thread, what `/grugops`
  gets. Schedule in parallel to the same cap. The grant is **not** runtime-enforced here —
  this session's agent declares no allowlist. Say so, and stay inside it by instruction.
- **Degraded** — `Agent` is absent (a session with no sub-agent tool, the minimal markdown
  install, or a sub-agent at the nesting limit). Drain the same queue at concurrency one via
  `agent-factory/roles/_role-switch-protocol.md` — one window, prior context dropped between
  roles — and announce it.

Agents merge only where the delivery setting a named human chose allows them to, and never merge a branch that setting leaves protected. Agents never deploy to production without named human confirmation. The git host is the hard floor for every branch and environment protected there.
```

The three tiers are stated in clear professional voice because they are a capability and
safety surface: a user reading the announcement must be able to tell what is enforced and
what is only promised. The `/grugops` skill entry runs in a default main-thread session, which
already has the `Agent` tool — so it spawns, and the honest thing to report there is
"parallel, grant not enforced", never "parallel, grant enforced".

**Size budget (measured on the generator's real output, plan 27-07; re-measured in plan 34-07).**
The coordinator is the largest adapter the generator emits, because only it carries the tier
announcement and the enumerated grant. When plan 34-07 measured it, with the grant expanded to the
specialist names of that day, the zero-config coordinator adapter measured **3013 bytes** against the 3072-byte pointer-size
warn tier and the 4096-byte fail tier — **59 bytes of warn-tier headroom**. A configured effort
level adds one line; the largest it can add is `effort: medium` and its newline, **15 bytes**,
which leaves the coordinator at 3028 bytes, under the warn tier. Specialists measure 1541 bytes
(`grugops-qe-e2e`) to 1901 bytes (`grugops-security-nfr`) at zero config; a specialist's size is
driven by its derived description, so a longer `## One job` sentence is what moves it.

**Re-measured 2026-10-29 (plan 39-07).** With the Tech Lead, the Designer and the three engineer
level adapters in the grant, the zero-config coordinator adapter measures **3368 bytes**: past the
3072-byte warn tier, which `guard_adapter_size` reports as a WARN, and under the 4096-byte fail
tier. A level adapter measures about 1915 bytes, because it carries the specialist body plus its
`effort:` line and its level line.

Two things the earlier estimate of 2951 / 1431 did not carry, both now in the measurement: the
one-line generated-file provenance header, and the `description` emitted as a double-quoted YAML
scalar (see below). The coordinator's margin is genuinely thin — adding roughly two more lines
to the coordinator body, or an eighteenth role, crosses the warn tier. The ceilings are never
raised to make a body fit; the body is shortened instead.

**`description` is emitted as a double-quoted YAML scalar.** The value is derived from authored
role prose that legitimately contains a colon-space (`routing matrix: "Need AGENTS.md"`, `the
triggers: authentication`), and the composed value always contains the literal `Use when: `. A
plain YAML scalar may not contain a colon-space, so the unquoted form shown in the frontmatter
sketches above would not parse and the platform would refuse to load the adapter. The generator
therefore always quotes it and escapes `\` and `"` — unconditionally, because a rule that fires
only on some inputs rots on the next role edit.

## Capability → tool mapping

Each role declares a `capabilities:` key in its frontmatter — a space-separated inline scalar
drawn from this closed vocabulary. The generator expands it into the adapter's `tools` line,
taking the tokens in the vocabulary order below and emitting each tool once. The vocabulary
lives here and in role frontmatter; it never lives inside the generator as a per-role map.

| Token | Claude Code tools | For |
| --- | --- | --- |
| `read` | `Read`, `Grep`, `Glob` | reading the kit, the repo and the shared context |
| `edit` | `Edit`, `Write` | publishing typed notes and changing repo files |
| `shell` | `Bash` | running the repo's own checks |
| `web` | `WebFetch`, `WebSearch` | fetching external material (advisories, upstream docs) |
| `plan` | `TodoWrite` | tracking a multi-step task list |
| `admit` | `mcp__plugin_grugops_grugops__propose_note` | proposing a verified context note through the plugin's MCP admission tool, under the admission guard (coordinator only) |

Two facts govern this table:

1. **Every tool named above survives the background sub-agent tool filter.** Sub-agents run in
   the background by default and keep only a narrowed set of built-in tools. A token mapping to
   a tool outside that set would produce a role that silently loses the tool at runtime, so the
   vocabulary maps only into tools that survive.
2. **The interactive question tool is unconditionally removed from every sub-agent**, so it
   appears in no mapping and is reachable from no token. `AskUserQuestion` is named here once,
   as the thing that is excluded, precisely so nobody adds a token for it later.
3. **`admit` names the platform's scoped spelling for the plugin's bundled MCP server**
   (`mcp__plugin_<plugin>_<server>__<tool>`), which is the name a `--agent` main-thread session
   receives when the plugin is installed. Only the coordinator declares it: on the spawn path the
   session's tool list is exactly the adapter's `tools` line, so without the token the coordinator
   cannot reach the sanctioned writer. Nested role sessions do not receive plugin MCP tools and
   write notes with `tools/grugops/note.js`, so the token would resolve to nothing there. The bare
   `mcp__grugops__propose_note` is the server's own name and is exposed only by a standalone
   `.mcp.json` server, which the kit does not ship.

A role must declare at least one token. An empty or list-shaped value parses as empty, which
would emit an adapter whose `tools` resolve to nothing — and a sub-agent whose tool entries all
resolve to nothing refuses to launch. The value is therefore always a single-line inline
scalar, and the generator validates every token against this table at build time so that
failure lands in CI rather than on a user's machine.

## Why each field is shaped this way

- **`name`, `description`** — the only required frontmatter. `description` drives auto-routing,
  so it is written as a clear "use for / use when" sentence. It derives from the role's
  `## One job` and `## Activates when` sections, which are already phrased as routing triggers:
  editing the role updates the adapter, and there is nothing to keep in sync by hand.
- **`tools`** — derived from `capabilities:` through the table above. A specialist adapter's
  `tools` omits `Agent` entirely, which is the documented way to stop a sub-agent from spawning
  and holds identically on the main-thread and sub-agent paths. The spawn grant belongs to the
  coordinator adapter alone.
- **`model`** — the value the factory's model dial resolved for that role. `scripts/model-tiers.ts`
  is the single resolver. It reads the `models` block from one of **TWO configuration locations**;
  the repository's `.grugops/factory.config.json` is the one you configure. It answers one alias per
  role, and the generator emits that answer. Which of the two locations wins, and the shadowing that
  follows from it, is stated in the `### models sub-fields` section of `factory.config.md`, the
  config field reference — that section is the single authority for the rule and the only place this
  kit states it. The second location is acknowledged here as a fact and **not spelled as a path on
  purpose**: under D-08.1 no kit document points a reader at a path inside the kit to edit, because
  per-repository state lives at `.grugops/` — `scripts/check-kit-refs.js` holds that as a
  zero-tolerance assertion. With no `models` block the dial answers `inherit` for every role — the
  documented platform default — so a zero-config adapter keeps the user's session model choice
  rather than pinning a capability the user never selected.
- **`effort`** — the reasoning-effort level the factory's effort dial resolved for that role, one
  of the closed levels `scripts/model-tiers.ts` resolves. It is emitted only when that level is not
  `inherit`, on the line directly after `model:`. An `inherit` level writes no line at all, so the
  role inherits the session's effort and a zero-config adapter is unchanged. The dial, its presets,
  its refusals and what Claude Code does with the field are documented in `factory.config.md`, the
  config field reference, and are not restated here.
- **Body** — repo-relative pointer text. It cites one frozen role file and acts as that role.
  It echoes the hard limit in clear professional English, not caveman voice — safety lines are
  always plain. It contains **no copied role instructions**.
- **The memory sentence** — each body shape above closes with a sentence naming what the roles' only
  memory is. Phase 24 deleted the seventeen static handoff templates and the shared context replaced
  the relay, so a body that loses that sentence has gone stale by omission. `guard_adapter_body`
  therefore **counts** occurrences rather than testing for presence — exactly one per adapter body —
  and it reads **this file's raw text** rather than its fence-stripped body, so the two fenced body
  shapes above are the thing checked and a documentation line like this one can never stand in for
  them. It bans the retired relay vocabulary on both. Note what is **not** banned: the
  execution-topology phrasing about one window with prior context dropped between roles is
  deliberately kept — it is the degraded tier's own wording above and describes how roles activate in
  a session that has no sub-agent tool.
- **`coordinator: true`** — grugops's own greppable marker, which the foundation guard keys on
  to decide which adapter MUST hold the spawn grant and which MUST NOT. It is not a documented
  platform field; the Claude Code loader ignores unknown frontmatter keys, so the marker is
  inert except as grugops's own signal. Do not describe it as platform configuration.
- **The enumerated grant** — lists only the specialist adapters the coordinator schedules. The
  parenthesized allowlist is honored **only because the orchestrator is the main-thread agent**,
  which happens when the session is started with `claude --agent grugops-orchestrator`. Inside
  a *spawned* subagent the parenthesized list is ignored — a subagent merely gains the ability
  to spawn nested agents up to the depth cap — so do not rely on a nested allowlist to scope a
  spawned role's further spawns. grugops writes no `.claude/settings.json` agent entry into a
  user's repository, so the flag is the full-capability path this kit documents.
- **The other host CLIs** — Codex, Antigravity, OpenCode, Copilot and Pi (Pi with the `pi-subagents`
  package) each get a generated role sub-agent set in their own format; the files and fields are listed
  in `agent-factory/packaging/adapters.md`. The Orchestrator stays each host's launch agent or main
  session and is the only spawner: no role file grants its host's spawn tool. The launch agents install
  writes for Antigravity, OpenCode and Copilot start the session with the Orchestrator pointer as its
  main agent, Pi's launch file is appended to Pi's system prompt, and Codex has no launch file. Where a
  session has no sub-agent tool, the role switch stays the fallback: the coordinator drains the same
  queue at concurrency one via `agent-factory/roles/_role-switch-protocol.md`. A named human ran the
  spawn path live on 2026-12-03, and it passed on Codex (verified live on 2026-12-03 on Codex CLI
  0.173.0), OpenCode (verified live on 2026-12-03 on OpenCode v2.4.4), Copilot (verified live on
  2026-12-03 on GitHub Copilot CLI v1.0.120) and Pi (verified live on 2026-12-03 on Pi 1.8.0). The
  Antigravity path failed on 2026-12-03 and 2026-12-06, then passed a third run (verified live on
  2026-12-07 on Antigravity CLI 1.5.25). The enumerated grant is a
  Claude-Code-only capability, and the on-disk result is the same either way. Which launch forms a
  human verified live is stated in the "Using grugops on" sections of `install/README.md`.

## Host-CLI scope of the model and effort dials

This section is the kit's single authority for the model dial's host-CLI scope. The configuration
field reference points here rather than restating it, so the two documents cannot come to say
different things about the same capability.

The model dial reaches the Claude Code adapters directly, and it reaches each other host's role sub-agent adapters only through `models.hosts.<host>`, which maps the aliases the dial resolves (`opus`, `sonnet`, `haiku`) to model strings the user chooses: although Codex CLI, OpenCode and GitHub Copilot CLI each accept a per-agent `model` field in their own agent-definition formats, grugops ships no other vendor's model name. With no map for a host, that host's adapters write no model and inherit the session's model. Pi ships no sub-agents in its core; the `pi-subagents` package adds them, with a per-agent `model` field, and grugops does not configure Pi's own thinking level. Antigravity CLI accepts a per-agent `model` field only as `inherit`, `flash` or `pro`, so its map takes only those values, and whether each host honours the field at run time is `UNKNOWN - verify` until a named human runs it live. The effort dial reaches Claude Code only: no reasoning-effort or thinking field is written on another host in this release. The `models.hosts` keys and values are listed in the configuration field reference.

References for each host CLI named above (Codex CLI, Antigravity CLI and OpenCode retrieved 2026-12-02; GitHub Copilot CLI and Pi retrieved 2026-12-03):
Codex CLI — `learn.chatgpt.com/docs/agent-configuration/subagents` (`model` in a `.codex/agents/*.toml` file);
Antigravity CLI — `antigravity.google/docs/subagents` (`model` in an agent file, one of `inherit`, `flash` or `pro`);
OpenCode — `opencode.ai/docs/agents/` (`model` frontmatter in `.opencode/agents/*.md`, or `agent.<name>.model` in `opencode.json`);
GitHub Copilot CLI — `docs.github.com/en/copilot/reference/custom-agents-configuration` (`model` property on a `.agent.md` profile);
Pi — core Pi has no sub-agents; the `pi-subagents` package adds them (`pi.dev/packages/pi-subagents`), with `model` in a `.pi/agents/*.md` file (`github.com/nicobailon/pi-subagents`, `docs/agents.md`).

**`UNKNOWN - verify` — the alias vocabulary (assumption A1, recorded confidence low).** The four
aliases the dial accepts (`inherit`, `opus`, `sonnet`, `haiku`) are sourced from this repository's
own recorded research at `CLAUDE.md` line 83, and were not re-verified against vendor
documentation during the phase that shipped the dial. No other source is named here. The
zero-config path is unaffected either way, because it resolves `inherit` for every role, which is
the platform's own documented default under that same source.

**`UNKNOWN - verify` — R1, the vendor findings are point-in-time reads.** Each reference above was
retrieved on the date its heading gives, and no vendor was checked for the version at which the
cited behaviour was introduced, so a user on an older build of any of those CLIs may not have it. Direction of the unknown: the scope sentence above makes no claim about when the field
appeared, so it holds either way; a reader who needs a version floor has to establish it against
the vendor's own release notes.

**`UNKNOWN - verify` — R2, Copilot CLI's `model` property at run time.** The GitHub reference cited
above introduces its property table with wording that names the Copilot CLI, and its `model` row
carries no environment exclusion. GitHub's CLI-specific concept page,
`docs.github.com/en/copilot/concepts/agents/copilot-cli/about-custom-agents`, enumerates name,
description, prompt, tools and `mcp-servers` and does not list `model`. Whether
`copilot --agent <name>` honours the property at run time, as distinct from parsing it, was not
established. Direction of the unknown: the scope sentence above says only that those host CLIs accept a
per-agent `model` field in their own agent-definition formats, which the reference page states
directly, and the same point is carried independently by Codex CLI and OpenCode.

**`UNKNOWN - verify` — R3, whether grugops should emit for the other host CLIs.** The scope question
is settled: this kit now generates a per-role sub-agent set for Codex CLI, Antigravity CLI, OpenCode,
GitHub Copilot CLI and Pi (with the `pi-subagents` package), and the model dial reaches those files only
through `models.hosts`. Whether a host loads those files is settled per host by the live runs that the
"The other host CLIs" bullet above names. What stays unknown on every host is whether it honours their
fields at run time, the `model` field above all: no live run recorded which model a role ran on.
Direction of the unknown: the sections above describe what this kit writes, which the generator and its
freshness gate establish; that a host honours a field is not established until a named human runs it
live.

Reference: `code.claude.com/docs/en/sub-agents`.
