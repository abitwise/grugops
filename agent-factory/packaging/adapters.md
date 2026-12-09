---
kind: packaging
tier: core
---
# Packaging: per-tool adapters

grug build factory once. grug not build it again for each tool. so the roles, the workflows,
the shared context protocol, the gates — they live once, in `agent-factory/`, and every
host tool points at the same files. the wrapper is thin; the brain is shared.

**All work starts at `agent-factory/roles/orchestrator.md`.** every adapter below is a
pointer at that one entry rule — it never copies the role body, it just tells the host
tool how to reach it.

What differs on every host is *which entry file the host reads* to reach the Orchestrator. On
Claude Code the coordinator adapter **spawns** role agents in the Full and Reduced tiers (see "The
three entry tiers (Claude Code)" below). On every other row of the table below the Orchestrator
**spawns** role agents from the generated role set through the host's own sub-agent tool; the
Dispatch mode column names that tool and gives the host's live-run status. Where sub-agents are
off, and in Claude Code's Degraded tier, the Orchestrator uses the single-window sequential
role-load: it **loads** each role file into one context in turn. The roles, the shared context and
the gates are the same on every host.

> **Note on this document vs. `agent-factory/README.md`.** The README carries an earlier
> usage overview whose Claude Code row predates the command-form decision (D-29). **This
> file is the current, authoritative dispatch map.** Where they disagree, this file wins.

## The per-host dispatch map

Every row is flagged "verify against current tool docs" because host-tool conventions
(plugin/marketplace schema, slash-command namespacing, per-tool entry files) move fast.
The shape below was verified against the live docs at build time; re-confirm before you
ship — never assume a tool fact is permanent.

| Tool | Entry file it reads | Dispatch mode | Adapter | Verify |
| ---- | ------------------- | ------------- | ------- | ------ |
| **Claude Code** | `CLAUDE.md` one-line pointer + portable `AGENTS.md` | Coordinator spawns role agents, in three announced tiers — **Full** (started with `claude --agent grugops-orchestrator`: the coordinator adapter is the main thread and its enumerated `Agent(<allowlist>)` grant is runtime-enforced), **Reduced** (a default session, what the `/grugops` skill entry gets: still parallel to the same cap, grant NOT runtime-enforced), **Degraded** (`Agent` unavailable: the single-window sequential role-load). Nesting defaults to 3 layers, tuned by `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`; width capped by `queue.wip_limit`, a grugops discipline choice inside the platform's 20-concurrent cap | **Both forms.** Standalone `.claude/skills/grugops*` (dash → `/grugops-plan`) **and** the `.claude-plugin/` plugin colon form (`/grugops:plan`) | verify against current tool docs |
| **Codex CLI** | root `AGENTS.md` (+ global `~/.codex/AGENTS.md`) | Native sub-agents through `spawn_agent` from the generated role set (verified live on 2026-12-03 on Codex CLI 0.173.0); role switch where sub-agents are off: the Orchestrator loads each role file into one context in turn | **Agent skill.** `.agents/skills/grugops/SKILL.md`, the skill it shares with Antigravity CLI. Codex loads repository skills from `.agents/skills/` but does not turn them into slash commands: the user types `$grugops` or picks it from `/skills` (learn.chatgpt.com/docs/build-skills, retrieved 2026-10-11). **Role sub-agents.** The generated role set, `.codex/agents/*.toml` | verify against current tool docs |
| **Antigravity CLI** | `AGENTS.md` (and `GEMINI.md`), read natively (antigravity.google/docs/rules/ and /docs/cli/gcli-migration/, retrieved 2026-10-11) | Native sub-agents through `invoke_subagent` from the generated role set (verified live on 2026-12-07 on Antigravity CLI 1.5.25); role switch where sub-agents are off: the Orchestrator loads each role file into one context in turn | **Agent skill.** `.agents/skills/grugops/SKILL.md`, the skill it shares with Codex CLI. Antigravity CLI loads workspace skills from `.agents/skills/` and offers each as a slash command, so this one gives `/grugops` (antigravity.google/docs/skills/, retrieved 2026-10-11). **Launch agent.** `.agents/agents/grugops-orchestrator.md`, Antigravity CLI's alone (an install for Codex CLI alone does not write it), picked as the primary agent in the `/agents` panel (antigravity.google/docs/subagents/, retrieved 2026-10-18; the panel listing it and picking it there were verified live by a human on 2026-10-18 on Antigravity CLI 1.4.2); whether `agy --agent grugops-orchestrator` resolves it is `UNKNOWN - verify`. Detected by a `.gemini` entry in the target root, a signal that is `UNKNOWN - verify`. **Role sub-agents.** The generated role set, `.agents/agents/<name>/agent.md` | verify against current Antigravity docs |
| **OpenCode** | root `AGENTS.md` (+ global `~/.config/opencode/AGENTS.md`) | Native sub-agents through `subagent` from the generated role set (verified live on 2026-12-03 on OpenCode v2.4.4); role switch where sub-agents are off: the Orchestrator loads each role file into one context in turn | **Command file.** `.opencode/commands/grugops.md`; OpenCode names a project command after its file, so this one gives `/grugops` (opencode.ai/docs/commands/, retrieved 2026-10-11). The install also merges one `permission.external_directory` rule for the kit path into the project `opencode.json` (opencode.ai/docs/permissions/, retrieved 2026-10-11). **Launch agent.** `.opencode/agents/grugops-orchestrator.md`, a primary agent you pick in the `/agents` panel: the panel lists it and picking it works (verified live by a human on 2026-10-18 on OpenCode 2.0.26; on the same run, on OpenCode 2.0.26, the human found that OpenCode did not start a session with `--agent`), or reach with Tab in a session (opencode.ai/docs/agents/, retrieved 2026-10-18); no `default_agent` is written. **Role sub-agents.** The generated role set, `.opencode/agents/*.md` | verify against current tool docs |
| **GitHub Copilot CLI** | `AGENTS.md` (+ optional `.github/copilot-instructions.md`) | Native sub-agents through `agent` from the generated role set (verified live on 2026-12-03 on GitHub Copilot CLI v1.0.120); role switch where sub-agents are off: the Orchestrator loads each role file into one context in turn | **Pointer block.** With `--copilot`, install appends a start-here block that carries the kit route to `.github/copilot-instructions.md`; no command is written. **Launch agent.** `.github/agents/grugops-orchestrator.agent.md`, a custom agent started with `copilot --agent grugops-orchestrator` or picked with `/agent` (docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli, retrieved 2026-10-18). Copilot CLI also reads project skills from `.agents/skills/` (docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills, retrieved 2026-10-11), so an install for `--codex` or `--antigravity` gives it the shared skill too. A live run is `UNKNOWN - verify`. **Role sub-agents.** The generated role set, `.github/agents/*.agent.md` | verify against current Copilot CLI docs |
| **Pi** | `AGENTS.md` (one context file per directory, `AGENTS.md` before `CLAUDE.md`, read from the working directory and its ancestors) | Native sub-agents through `subagent` from the generated role set, which needs the `pi-subagents` package (verified live on 2026-12-03 on Pi 1.8.0 with pi-subagents 0.90.0); role switch where sub-agents are off: the Orchestrator loads each role file into one context in turn | **Prompt template.** `.pi/prompts/grugops.md`, a pointer that gives `/grugops`; Pi loads it after project trust, from the directory Pi starts in. **Launch file.** `.pi/grugops-orchestrator.md`, read only when passed as `pi --append-system-prompt .pi/grugops-orchestrator.md` from the repository root (resource-loader.ts @ 482c1381, retrieved 2026-10-18; verified live by a human on 2026-10-18 on Pi 1.1.0, when Pi's `[Context]` list named the file); the flag reads the file into Pi's system prompt without Pi's project-trust check, so only use it in a repository you trust. **Role sub-agents.** The generated role set, `.pi/agents/*.md` | verify against current Pi docs |

On Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi the Orchestrator spawns each
role agent from the generated role set through the host's own sub-agent tool (the Dispatch mode
column above names the tool and gives the host's live-run status). Where sub-agents are off, the
Orchestrator falls back to the single-window sequential role-load (`_role-switch-protocol.md`): it
is a single agent that *loads the relevant role file into context* at the moment it would
otherwise "wake" that role. Claude Code adds coordinator spawning: the
`coordinator: true` orchestrator adapter holds the enumerated spawn grant and dispatches role
agents in parallel. Nesting defaults to 3 layers below the main conversation, tuned by
`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` — that default arrived in v2.1.219, and v2.1.217-v2.1.218
defaulted to 1, a known-bad window where nesting is effectively off. Width stays at
`queue.wip_limit`: a grugops discipline choice far inside the platform's 20-concurrent cap (200
per session), never a consequence of the depth cap — depth and width are independent axes. The
sequential role-load is still available as the fallback on every host. What changes from tool to
tool is the **entry file** the host reads to reach `agent-factory/roles/orchestrator.md` (the
column above) and the host's own sub-agent tool. **Same roles, same shared context, same gates —
every host spawns role agents where sub-agents are on and loads role files one at a time where they
are off; only Claude Code adds the coordinator.** After a scripted install the kit is not in
the repository. For a host with no Claude Code adapter, the kit route in its entry file
(`KIT_ROUTE` in `install/host-tools.ts`) names the kit root as the `kitRoot` field of
`.grugops/install.json`, and `install.js --check` prints a `reach` line per host. Whether a live
host other than Claude Code follows the route is `UNKNOWN - verify`; the full statement is in
`install/README.md`, section "How a host finds the kit after a scripted install".

### The three entry tiers (Claude Code)

The coordinator announces its tier before it schedules anything, and it picks the tier by sensing
whether the `Agent` tool is available to it — never by reading a host name or a version string.
These are the same three names the coordinator body carries in
`agent-factory/packaging/subagent.frontmatter.md` and the same three `install/README.md` §6
documents, so a user reading the documentation and a user reading the runtime announcement see one
vocabulary, not two.

- **Full** — the session was started with `claude --agent grugops-orchestrator`. The main thread
  takes on the coordinator's system prompt and tool restrictions, roles are scheduled in parallel
  to `queue.wip_limit`, and the enumerated grant **is** runtime-enforced. Claude Code names the
  agent in the session startup header, which is how a user confirms the tier is live. This is the
  **full-capability path**.
- **Reduced** — `Agent` is available but the session is a default main thread, which is what the
  `/grugops` skill entry gets. Scheduling is still parallel, to the same cap; the grant is **not**
  runtime-enforced there, because a default session declares no allowlist. The coordinator says so
  and stays inside the grant by instruction.
- **Degraded** — `Agent` is unavailable: the non-Claude-Code host CLIs, or a sub-agent already
  at the nesting limit (at the limit the platform withholds `Agent` rather than erroring, so a role
  agent simply does the work itself). The same queue drains at concurrency one through
  `agent-factory/roles/_role-switch-protocol.md`, announced.

**grugops writes no main-thread wiring into a target repository.** The installer lays down no
`.claude/settings.json` `agent` entry, in any form, not even sentinel-wrapped. Such an entry would
make *every* session in that repository run as the grugops coordinator — including a session opened
only to edit a readme — and settings files are user content the installer never overwrites. The flag
is therefore the full-capability path this kit documents. What is deliberately **not** claimed: the
platform documents the enumerated-allowlist rule for the `--agent` flag specifically, so whether the
settings key enforces that same allowlist is `UNKNOWN - verify`. grugops does not write that key, so
nothing here depends on the answer.

Doc links cite `code.claude.com/docs/en/*` (the current host) — for example
`code.claude.com/docs/en/plugins-reference`, `code.claude.com/docs/en/skills`,
`code.claude.com/docs/en/hooks`, `code.claude.com/docs/en/sub-agents`. Always cite the
`code.claude.com` host — the older documentation host now 301-redirects, so do not use it.

## Pi (pi.dev) conventions

Pi is the coding agent at `pi.dev`. Every fact below was read from Pi's own documentation and
loader source: repository `github.com/earendil-works/pi`, branch `main` at commit `9ad08310`,
package `@earendil-works/pi-coding-agent` 1.0.4, all retrieved 2026-10-06 (recorded in
`.planning/phases/34-model-effort-dial-pi-support/34-RESEARCH.md` § B). Pi conventions can change;
verify against current Pi docs before you rely on one.

- **Project instructions.** Pi reads one context file per directory: the first of
  `AGENTS.override.md`, `AGENTS.md`, `AGENTS.MD`, `CLAUDE.md`, `CLAUDE.MD`. It reads from its agent
  directory and from the working directory and every ancestor, and context files need no project
  trust. In a repository holding both `AGENTS.md` and `CLAUDE.md`, Pi reads `AGENTS.md` only.
  (Source: `github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/configuration.md`
  § Context files, and `src/core/resource-loader.ts`; retrieved 2026-10-06.)
- **Prompt templates.** Project templates load from `<working directory>/.pi/prompts/*.md`, direct
  children only, with no ancestor walk. The filename is the command name, so `.pi/prompts/review.md`
  becomes `/review`. Pi reads the `description` and `argument-hint` frontmatter keys, and
  `$ARGUMENTS` expands to the arguments. (Source:
  `github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/prompt-templates.md` and
  `src/core/prompt-templates.ts`; retrieved 2026-10-06.)
- **Trust.** Project prompt templates load only after the user grants project trust. In print, JSON
  and RPC modes with the default `defaultProjectTrust: "ask"`, they are skipped. (Source:
  `github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/security.md`; retrieved
  2026-10-06.)
- **Skills.** Pi loads skills from `.pi/skills/`, `.agents/skills/` and user-level locations. It does
  not read `.claude/skills/`. (Source:
  `github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/skills.md`; retrieved
  2026-10-06.)
- **Sub-agents.** Pi ships no built-in sub-agents: its README, line 19, says it "skips features
  like sub-agents and plan mode", and `pi.dev` lists "No sub-agents". (Source:
  `github.com/earendil-works/pi/blob/main/packages/coding-agent/README.md` and `pi.dev`; retrieved
  2026-10-06.) The third-party `pi-subagents` package adds them, with its `subagent` tool, and the
  Orchestrator spawns role agents through it from the generated role set. `install --pi` requires
  that package and never installs it (D-25). The Pi spawn path was verified live on 2026-12-03 on
  Pi 1.8.0 with pi-subagents 0.90.0. Where sub-agents are off, Pi uses the sequential role-load.
- **Detection.** The installer reports Pi as in use when the target root holds a `.pi` entry. This
  is a grugops rule (`install/host-tools.ts`), checked against Pi's project `.pi/` layout in
  `github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/configuration.md` (retrieved
  2026-10-06).

**What grugops writes for Pi.** An install for Pi (`--pi`) writes two Pi files. The first,
`.pi/prompts/grugops.md`, is a pointer prompt template that gives `/grugops` and sends Pi to
`AGENTS.md` and then `agent-factory/roles/orchestrator.md`. The second, `.pi/grugops-orchestrator.md`,
is the launch file: the same pointer with no frontmatter, which Pi appends to its system prompt only
when a session is started with `pi --append-system-prompt .pi/grugops-orchestrator.md` from the
repository root (Pi's resource loader, `packages/coding-agent/src/core/resource-loader.ts` @ 482c1381,
retrieved 2026-10-18). The flag reads the file into Pi's system prompt without Pi's project-trust
check, so only use it in a repository you trust. Neither is a resolver adapter (no kit-home variable, no
self-heal block), and neither holds role text. grugops never writes `.pi/SYSTEM.md`,
`.pi/APPEND_SYSTEM.md` or `.pi/settings.json`, writes no Pi-specific skill or extension, and ships no
Pi skill package. When the same install also chooses `--codex` or `--antigravity`, the shared
`.agents/skills/grugops/SKILL.md` is in the repository, and Pi offers it as `/skill:grugops`
(`github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/skills.md`, retrieved
2026-10-11), which does not collide with `/grugops`. Start Pi from the repository root to get the
command, because Pi looks for project templates only in the directory it starts in. Pi still asks for project trust before it loads the
template. The template also names the kit route: after a scripted install, which puts the kit in
the shared kit root and not in the repository, the kit root is the `kitRoot` field of
`.grugops/install.json`. Whether Pi follows the route on a live run is `UNKNOWN - verify`; the full
statement is in `install/README.md`, section "Using grugops on Pi".

**Safety on Pi.** Pi can read, change and run files with the permissions of the account that started
it, and it does not ask for approval before every tool call (source:
`github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/security.md`, retrieved
2026-10-06). On Pi, the git host is therefore the only hard control on merge and deploy: branch
protection or rulesets on protected branches, and a production deployment environment with required
reviewers (`install/README.md` §5). The environment holds a deploy only when
every production deploy runs as a job that references it and the
deploy credentials live solely in it: a stored deploy secret lives only in
that environment's secrets, and an OIDC trust policy for the deploy
accepts only tokens whose subject names this repository and that environment. A secret held
anywhere else (a repository or organization secret, a CI variable, a runner, a developer
machine), or a trust policy that also accepts a branch, the whole repository, or
a wildcard over repositories or owners, can deploy without its reviewer. So can a deploy that
no such job runs, such as a hosting platform's own Git integration or a
pull-based GitOps controller.
A Pi extension can block a tool call, but grugops ships none.

## Safety enforcement — where each rule is held

The safety rule is plain: **Agents merge only where the delivery setting a named human chose
allows them to, and never merge a branch that setting leaves protected. Agents never deploy to
production without named human confirmation. The git host is the hard floor for every branch and
environment protected there.** Where that rule is held differs by tier, and by tool. There are
three tiers:

- **Hard floor — the git host.** Branch protection or rulesets on protected branches, and a
  production deployment environment, each meeting every item of the git-host setup checklist in
  `install/README.md` §5. It is the only tier that sees every
  push and merge, and every deployment that runs through its environments, whatever command
  started it. For a deploy, that holds only when
  every production deploy runs as a job that references the production environment and the
  deploy credentials live solely in that environment: a stored deploy secret lives only in
  that environment's secrets, and an OIDC trust policy for the deploy
  accepts only tokens whose subject names this repository and that environment. A secret held
  anywhere else (a repository or organization secret, a CI variable, a runner, a developer
  machine), or a trust policy that also accepts a branch, the whole repository, or
  a wildcard over repositories or owners, can deploy without that environment's reviewer. So
  can a deploy that no such job runs, such as a hosting platform's own Git integration or a
  pull-based GitOps controller. grugops never configures it. `tools/grugops/host-protection.js`
  reports read-only on the branch items; its production line reads `UNKNOWN - verify` by design
  (33.1 D-31), so the human confirms each production line where `install/README.md` §5 says it
  can be seen, not only in the environment's settings.
- **Speed bump — host CLI approval prompts.** They cover the usual command spellings and are
  not a security boundary.
- **Prose — the role and workflow rules.** The roles land a change only as `delivery` allows.
  Under the default `delivery.merger: human`, the Orchestrator and Release Manager stop at a pull
  request and a named human performs the merge; a named human always performs the production
  deploy. The roles read `delivery.merger` as prose; the git host holds a protected branch whatever
  it says. `checkpoints.test_integrity` is prose only; no mechanism enforces it (33.1 D-26).

Per tool:

| Tool / install form | Hard floor | Speed bump | Prose |
|---|---|---|---|
| Claude Code, standalone install | git host | Claude Code ask rules the installer writes to `permissions.ask` in `.claude/settings.json`, from `checkpoints.protected_branch_merge` and `checkpoints.production_requires_human_confirmation`; the merge and push rules also follow `delivery` (`install/README.md` §5(b)) | role and workflow rules |
| Claude Code, plugin form only | git host | none: a plugin cannot carry permission rules | role and workflow rules |
| Codex CLI, OpenCode, GitHub Copilot CLI | git host | the tool's own approval mode, which you configure; grugops generates no config and documents each mode in `install/README.md` §5 | role and workflow rules |
| Antigravity CLI | git host | `UNKNOWN - verify` whether its rules stop a governed command: Antigravity CLI keeps its permission rules in a user-level settings file, which grugops never writes, and grugops generates no config for it (`install/README.md` §5) | role and workflow rules |
| Pi | git host, the only hard control | none. Pi does not ask for approval before every tool call (`github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/security.md`, retrieved 2026-10-06). A Pi extension can block a tool call, but grugops ships none | role and workflow rules |

grugops ships no Bash hook. The Bash command guard earlier releases shipped was retired by
33.1 D-17, because no parser of shell text could be closed; the plugin's one hook is the MCP
admission gate for the shared verified context, which checks a structured tool call. Verify the
permission behaviour against current tool docs (`code.claude.com/docs/en/permissions`).

## What this file is not

This file is a **pointer map**, not a second copy of any role. It never reproduces the
Orchestrator's body or any specialist role text — single-source means the role lives once
in `agent-factory/roles/` and every adapter reaches for it by path. If you ever find a role
*instruction* in here, that is drift; delete it and point at the frozen file instead.
