<!-- GSD:project-start source:PROJECT.md -->
## Project

**grugops**

grugops is a file-based **agent factory** for software delivery: a small kit of markdown — role prompts, workflows, a shared verified context, checklists, a config dial, a visible Kanban/Sprint board, and a traceability trail — plus per-tool installers, that drops on top of a coding-agent CLI you already use (Claude Code, Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI, Pi). One Orchestrator (the "head grug") decomposes each request into subtasks and enqueues them on a shared queue, drawing on whichever specialist roles the work needs — business analysis, product, system analysis, architecture, engineering, QE/E2E, security/NFR/compliance, UAT, release — while a few single-job "grug" agents claim that work and execute within hard limits. No agent hands data to another; the shared verified context is the only memory between them.

It is lean by default and scales to enterprise governance on a single config flag. It is for solo builders who want just-enough discipline and for regulated teams who need auditable, gated, release-controlled agentic delivery. It is **not** a platform, runtime, database, queue, or hosted service — the intelligence lives in the host coding agent; grugops only supplies role, guardrail, memory, state, dial, proof, and gates.

**Core Value:** A user installs grugops on top of the coding-agent CLI they already run, types `/grugops`, and gets a disciplined delivery team — a visible board, a shared verified context that nothing enters unverified, and an auditable requirement→code→test→release trail — entirely as readable markdown, with a named human choosing how work lands and always confirming production deploys. **The role is the intelligence. The workflow is the guardrail. The shared verified context is the memory. The board is the state. The gate is the backpressure. Humans decide; agents execute.**

### Constraints

- **Tech stack**: Markdown for everything except the tooling layer, which is TypeScript (ratified 2026-06-13, D-13 — see the Recommended Stack section below). The tooling layer (the single installer, the structure validator, the ASVS generator, the foundation guards, and the MCP admission hook) is authored in TypeScript, compiled with `tsc` to committed `.js`, and freshness-checked so the committed output cannot drift from its source. A single Node-required `install.ts` (compiled `install.js`) replaces the former dual POSIX/`install.mjs` installer; **Node 22+ is a hard install prerequisite**. The only dev/build dependencies are `{typescript, vitest}` (plus the type-only `@types/node`), used in grugops's own dev and CI and **never shipped to host machines**. Host machines run the committed `.js` with **zero runtime dependencies installed** — this preserves the spirit of the former no-npm-deps rule. — Why: boring on purpose; the host coding agent is the runtime, and the committed `.js` needs nothing installed to run cross-platform (including Windows, where POSIX shell cannot)
- **Safety (hard)**: Agents merge only where the delivery setting a named human chose allows them to, and never merge a branch that setting leaves protected. Agents never deploy to production without named human confirmation. The git host is the hard floor for every branch and environment protected there. Mechanical enforcement lives in the systems that own each action (decision 33.1 D-21, 2026-09-26): the git host is the hard floor — branch protection or rulesets on protected branches, and deployment environments with required reviewers for production — and host CLI permission prompts are a speed bump (the installer writes Claude Code permissions.ask rules, which follow the `delivery` setting per decision 47.1 D-13, cover the usual command spellings and are not a security boundary). grugops does not decide from a shell string whether a command is a deploy or a merge; its PreToolUse command parser was retired by decision 33.1 D-17. — Why: "humans decide, agents execute" must be more than words; an agent cannot be held accountable, and only the git host sees every push, merge and deploy however the command was spelled
- **Single-source**: Role text lives once; per-tool adapters are thin pointers, never copies — Why: avoid drift across the supported host tools
- **Zero-config first**: Every role must honor `factory.config.json` when present and run lean with sensible defaults when absent — Why: don't tax solo users; don't let enterprise users skip a gate
- **Voice discipline**: Clear, compact, plain English in every role prompt and doc; the grug voice survives only in light brand and playful copy, never in role instructions, security findings, compliance, money or disclaimers — Why: the caveman rule applied to role prompts alone, so it never lowered input tokens (every other prompt and file stayed plain English), and it made roles harder to read
- **Installers**: Idempotent, additive, dry-run-capable, reversible; never overwrite or delete user content — Why: installing must be safe to re-run and undo
- **No fabrication**: Unknown commands are marked `UNKNOWN - verify`; never fake a passing gate, a test result, or a citation — Why: the trace is the proof
- **Minimal AGENTS.md**: Keep the substrate short and high-signal; push detail into the files it points to — Why: long machine-written context files measurably lower agent success and raise cost
- **Brand**: Always lowercase `grugops`; `/grugops` command shape (`$grugops` on Codex); original art only; keep grugbrain.dev attribution and the non-affiliation disclaimer visible — Why: brand consistency + IP safety
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## TL;DR — what changed vs the spec's assumptions
## Recommended Stack
### Core Technologies (the formats grugops must emit)
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Markdown (CommonMark + YAML frontmatter)** | n/a | All roles, workflows, handoffs, checklists, AGENTS.md, agent/skill files | The whole kit is readable, diffable, git-native artifacts. Every target tool parses markdown + YAML frontmatter. Boring on purpose. |
| **AGENTS.md open standard** | LF-stewarded, plain markdown (no schema) | The single portable substrate every tool reads | "Just standard Markdown. Use any headings you like." 60k+ projects, 20+ tools, Agentic AI Foundation (Linux Foundation) governance. Closest-file-wins nesting. This is the linchpin of "write once, run everywhere." |
| **Claude Code plugin manifest** | `.claude-plugin/plugin.json`, schema as of CC v2.1.x (2026) | Versioned, shareable distribution form | Only `name` is required. Components live at plugin **root** (`agents/`, `commands/` or `skills/`, `hooks/`), never inside `.claude-plugin/`. |
| **Claude Code marketplace catalog** | `.claude-plugin/marketplace.json` | Single-plugin catalog users add with `/plugin marketplace add` | Required fields: `name`, `owner` (object, `name` required), `plugins` (array). Each plugin entry needs `name` + `source`. |
| **TypeScript (tooling layer, ratified 2026-06-13 — D-13)** | `install.ts`, `uninstall.ts`, `scripts/*.ts`, `hooks/admission-guard.ts`, compiled with `tsc` to committed `.js`; `tsconfig.json` target ~ES2022, `newLine: lf` | The single source of truth for every tooling script (installer, validator, ASVS generator, foundation guards, the MCP admission hook) | Replaces the former dual POSIX `install.sh` + Node `install.mjs` pair. `tsc`-compiling to committed `.js` buys compile-time type-checking and a runnable artifact that needs **no toolchain on host machines**. A freshness check rebuilds to a temp dir and fails red on any drift, so the committed `.js` is provably a faithful build of its `.ts`. The dual sh/Node byte-parity install contract is retired (D-07/D-08): there is one installer, one source of truth. |
| **Node.js runtime (host prerequisite)** | Node **22+ LTS** (drops EOL Node 18); the host runs the committed `.js` directly | Cross-platform execution of the compiled tooling, including Windows where POSIX shell cannot run | Hosts and CI never run a build — they run the committed `.js` with `node`. Node 22+ is a documented hard install prerequisite for the scripted install path (the minimal markdown-copy path in `install/README.md` §1 still needs nothing). Dev/build deps are `{typescript, vitest}` (+ type-only `@types/node`) and a committed lockfile, all dev/CI-only and never shipped to hosts. |
| **SemVer 2.0.0** | 2.0.0 | Version scheme for `VERSION`, `plugin.json`, release IDs | `MAJOR.MINOR.PATCH`. Note: grugops itself is pre-1.0 territory; if you ship as `2.0.0` (matching the spec's VERSION) you accept SemVer's "MAJOR bump on breaking change" contract from day one. |
| **Keep a Changelog 1.1.0** | 1.1.0 | `CHANGELOG.md` format; Release Manager role output | Sections: Added / Changed / Deprecated / Removed / Fixed / Security, plus an `Unreleased` block. "Changelogs are for humans." |
### Supporting Libraries / Conventions
| Library / Convention | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **`${CLAUDE_PLUGIN_ROOT}`** | CC v2.1.x | Absolute path to the installed plugin dir | Any bundled script path inside hooks/MCP/monitor configs. Path changes on update — treat as ephemeral, never write state there. |
| **`${CLAUDE_PLUGIN_DATA}`** | CC v2.1.x | Persistent per-plugin state dir (survives updates) | Only if grugops ever bundles installed deps; not needed for a markdown kit. |
| **`${CLAUDE_PROJECT_DIR}`** | CC v2.1.x | Project root, also passed to hook subprocesses | Reference project-local scripts from standalone (non-plugin) hooks. |
| **`$ARGUMENTS` / `$0` `$1` / `$name`** | CC v2.1.x | Pass the user request into the `/grugops` skill | `$ARGUMENTS` = full request string; `$ARGUMENTS[N]`/`$N` = indexed (shell-quoted); `$name` = named via `arguments:` frontmatter. |
| **`jq`** | any | Not used by grugops | grugops ships no Bash hook. Its one hook, the MCP admission gate, reads its stdin JSON in Node (`JSON.parse`), so no `jq` dependency exists. |
### Development Tools
| Tool | Purpose | Notes |
|------|---------|-------|
| **`claude plugin validate <dir>`** (or `/plugin validate`) | Validate `plugin.json` + `marketplace.json` + agent/skill/command/hook frontmatter | Run in CI before publishing. `--strict` turns warnings (e.g. misspelled fields, non-kebab-case names) into errors. Use it; it is the authoritative gate. |
| **`claude --plugin-dir ./grugops-plugin`** | Local plugin testing without install | Fastest dev loop. Also accepts a `.zip` (CC v2.1.128+). |
| **`/reload-plugins`** | Hot-reload plugin changes mid-session | Picks up skills, agents, hooks, MCP, LSP without restart. |
| **`scripts/validate-agent-factory.ts`** (compiled `.js`) | grugops's own structure validator (spec §18) | Checks required files exist, role/workflow sections present, config parses, board↔ticket status match, traceability completeness, packaging presence. Structure not behavior. Never fakes results. |
## Installation (what users run)
# Minimal path (any tool) — "just install the markdown":
#   copy AGENTS.md + agent-factory/ into the repo, then tell the agent:
#   "start at agent-factory/roles/orchestrator.md"
# Scripted, per-tool conveniences (idempotent, additive, dry-run, reversible):
# Claude Code plugin form (versioned, shareable):
#   in Claude Code:
## Format Schemas (verified, copy-paste correct)
### 1. `.claude-plugin/plugin.json` (manifest)
- **`name`** (string, REQUIRED): kebab-case, no spaces. **This is the command namespace.** The plugin ships as `grugops`, so its commands read `/grugops:<command>`; naming it `grug` (a `grug:` namespace) was an option not taken. An un-namespaced command (no colon) cannot come from plugin form — see decision below.
- **`version`** (string, optional but STRONGLY recommended): SemVer string. **If set, users only get updates when you bump it** — bump on every release. If omitted on a git-hosted plugin, every commit is a new version (the simpler-but-noisier option). Avoid setting `version` in both `plugin.json` and the marketplace entry; `plugin.json` wins silently.
- **`description`** (optional): shown in the plugin manager.
- **`author`** (optional object): `name` (+ optional `email`, `url`).
- **`displayName`** (optional, CC v2.1.143+): human-readable UI label; may contain spaces/casing. NOT used for namespacing — so it cannot give an un-namespaced command such as the standalone `/grugops`.
- **`homepage`, `repository`, `license`, `keywords`** (optional): standard metadata. `license` is an SPDX id.
- **Component path fields** (optional; only when overriding defaults): `agents`, `commands`, `skills`, `hooks`, `mcpServers`, `lspServers`, `outputStyles`, `experimental.themes`, `experimental.monitors`, `userConfig`, `dependencies`. Default discovery means you usually omit all of these.
- **Path behavior:** `commands`/`agents` override the default folder; `skills` adds to the default `skills/`. Unrecognized top-level fields are ignored (warned by validate). Wrong-type fields fail to load.
### 2. `.claude-plugin/marketplace.json` (single-plugin catalog)
- **REQUIRED:** `name` (kebab-case, public-facing, unique per user), `owner` (object; `name` required, `email` optional), `plugins` (array).
- **Each plugin entry REQUIRED:** `name` + `source`. `source` can be a relative path (`"./"`, must start with `./`, resolved from the marketplace **root** = the dir containing `.claude-plugin/`, never `..`), or an object: `{ "source": "github", "repo": "owner/repo", "ref": "v2.0.0", "sha": "..." }`, or `url` / `git-subdir` / `npm` forms.
- **Optional entry fields:** any `plugin.json` field plus `category`, `tags`, `strict` (default `true`), `displayName`, `defaultEnabled`.
- **Reserved names** (cannot use): `claude-plugins-official`, `anthropic-plugins`, `agent-skills`, etc. `grugops` is clear (confirmed available in brand manual §10.6).
- **Install flow:** `/plugin marketplace add <owner>/repo` (or local `./path`, or git URL) → `/plugin install grugops@grugops`. CLI equivalents: `claude plugin marketplace add ...` / `claude plugin install grugops@grugops`, with `--scope user|project|local`.
- **Caching gotcha:** plugins are **copied to a cache** on install. Files referenced via `../` outside the plugin dir are NOT copied. Keep everything the plugin needs inside the plugin directory (or symlink). This matters because grugops's canonical role text lives in `agent-factory/roles/` — see decision below.
### 3. Subagent: `.claude/agents/<role>.md` (standalone) or plugin `agents/<role>.md`
- **REQUIRED:** `name`, `description`. Everything else optional.
- **`description` drives auto-routing:** Claude reads it to decide when to delegate. Write it as a clear "Use for / Use when ..." with "use proactively" if you want eager routing.
- **`model`** (optional): `sonnet` | `opus` | `haiku` | full model id | **`inherit`** (the default). The spec's `model: inherit` is correct and matches the documented default.
- **`tools`** (optional): comma-separated allow-list. Omit to inherit all main-conversation tools. Use **`Agent`** (formerly `Task`) for spawning sub-agents; `Agent(worker, researcher)` restricts which.
- **`disallowedTools`** (optional): subtract from the inherited set (e.g. inherit everything except Write/Edit).
- **File locations + precedence (highest→lowest):** managed settings → `--agents` CLI flag → `.claude/agents/` (project, check into git) → `~/.claude/agents/` (user) → plugin `agents/` (lowest). Scanned recursively; identity comes only from frontmatter `name` (keep names unique).
- **Plugin-agent restriction:** plugin-shipped agents IGNORE `hooks`, `mcpServers`, `permissionMode` for security. If grugops needs those, ship them in standalone `.claude/agents/` or via settings, not the plugin.
- **Subagent vs single-agent sequential load — the key architectural fact:** Each subagent runs in its **own context window** with its own system prompt; the parent gets back only a summary. **Subagents can nest:** "By default, a subagent can spawn subagents of its own, up to three layers below the main conversation" (code.claude.com/docs/en/sub-agents, fetched 2026-09-28); `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` sets the depth and `1` turns nesting off; v2.1.219 raised the default to three (v2.1.217-v2.1.218 defaulted to one). For grugops: the Orchestrator is designed to run as the main thread and spawn role agents; the platform also lets a subagent spawn subagents up to the depth limit, and the round-4 capture on 2.1.281 observed the coordinator adapter running as a subagent that spawned role agents, a route the human accepted (D-33-R4-04). Two valid designs:
### 4. Slash command — two forms
- Command frontmatter fields (all optional): `description`, `argument-hint`, `allowed-tools`, `disallowed-tools`, `model`, `disable-model-invocation`, `user-invocable`, `arguments`.
- **Skills equivalence:** `.claude/skills/grugops/SKILL.md` yields `/grugops` and supports the same frontmatter plus supporting files. For a destructive action you never want Claude to auto-trigger (e.g. `/grugops-release`), set `disable-model-invocation: true`.
### 5. Hooks — the MCP admission gate (the Bash prod-deploy guard was retired by 33.1 D-17)
- grugops ships one hook: the MCP admission gate (`hooks/hooks.json` matches the admission tool, a structured call). It matches no `Bash` call, because deciding from shell text what a command does could not be closed (33.1 D-17). The platform facts below still hold.
- **`PreToolUse` can block; `PostToolUse` cannot** (the tool already ran — use it for lint/log only).
- **Two block methods:** exit code **2** (stderr message, simple) OR exit 0 + JSON `permissionDecision: "deny"` with a reason (recommended — gives the agent a message). Any other non-zero code is non-blocking.
- **`matcher`** filters by tool name (`"Bash"`, `"Edit|Write"`, `mcp__<server>__.*`, or regex). **`if`** narrows further using permission-rule syntax.
- **Exec form vs shell form:** with `args` = exec form (no shell, no quoting needed for `${CLAUDE_PLUGIN_ROOT}`); without `args` = shell form (wrap `"${CLAUDE_PLUGIN_ROOT}"` in quotes). Prefer exec form for bundled scripts.
- Hook input on stdin includes `tool_name`, `tool_input.command`, `cwd`, `permission_mode`, `hook_event_name`. (Hooks-in-own-session behavior: CC v2.1.139+.)
### 6. AGENTS.md + per-tool entry files
| Tool | Entry file it reads | Adapter the installer lays down | Verified |
|------|---------------------|---------------------------------|----------|
| **Claude Code** | `AGENTS.md` is read; plus `CLAUDE.md` / `.claude/rules/*.md`. | Standalone: `.claude/agents/*.md` (thin wrappers) + `.claude/skills/grugops*/SKILL.md` (literal `/grugops`, `/grugops-<op>`). OR plugin form (§16.4). One-line `CLAUDE.md` pointer optional. | HIGH |
| **Codex CLI** | `AGENTS.md` (root + nested) + global `~/.codex/AGENTS.md`; repository skills from `.agents/skills/`. | `.agents/skills/grugops/SKILL.md`, the agent skill it shares with Antigravity CLI (34.1 D-20). Codex does not turn skills into slash commands: the user types `$grugops` or picks it from `/skills` (34.1 D-21). Role sub-agent set: `.codex/agents/grugops-<role>.toml`, spawned with `spawn_agent`; Codex agent files cannot restrict tools, so role tool limits are prose only there (47 D-23; verified live on 2026-12-03 on Codex CLI 0.173.0). Optional `~/.codex/AGENTS.override.md`. | HIGH (learn.chatgpt.com/docs/build-skills, retrieved 2026-10-11); the sub-agent path passed a live run on 2026-12-03 |
| **Antigravity CLI** | `AGENTS.md` and `GEMINI.md`, read natively (workspace rules can also live in `.agents/rules/*.md`); workspace skills from `.agents/skills/`. | `.agents/skills/grugops/SKILL.md`, the agent skill it shares with Codex CLI (34.1 D-20). Antigravity CLI offers each skill as a slash command, so this one gives `/grugops`. No settings file. Detected by `.gemini` in the target root, a signal that is `UNKNOWN - verify` (34.1 D-22). Launch agent: `.agents/agents/grugops-orchestrator.md`, picked as the primary agent in the `/agents` panel (verified live by a human on 2026-10-18 on Antigravity CLI 1.4.2). Role sub-agent set: `.agents/agents/grugops-<role>/agent.md`, spawned with `invoke_subagent` (verified live on 2026-12-07 on Antigravity CLI 1.5.25; the runs on 2026-12-03 and 2026-12-06 failed, GAP-47-16-AG). | HIGH for the entry files and the skill path (antigravity.google/docs/rules/, /docs/skills/, /docs/cli/gcli-migration/, retrieved 2026-10-11); the sub-agent path passed a live run on 2026-12-07 after two failed runs (GAP-47-16-AG) |
| **OpenCode** | `AGENTS.md` (project root + global `~/.config/opencode/AGENTS.md`) + `opencode.json` config; project commands from `.opencode/commands/`. | `.opencode/commands/grugops.md`, a command file that gives `/grugops`, plus one `permission.external_directory` rule for the kit path merged into the project `opencode.json` (34.1 D-14). Launch agent: `.opencode/agents/grugops-orchestrator.md`, a primary agent picked in the `/agents` panel (verified live by a human on 2026-10-18 on OpenCode 2.0.26). Role sub-agent set: `.opencode/agents/grugops-<role>.md`, spawned with `subagent` (verified live on 2026-12-03 on OpenCode v2.4.4). Optional native-agent mapping (markdown agent files: `review.md` → `review` agent). | HIGH (opencode.ai/docs/commands/, retrieved 2026-10-11); the sub-agent path passed a live run on 2026-12-03 |
| **GitHub Copilot CLI** | `AGENTS.md` (root + nested) + `.github/copilot-instructions.md` (+ CLAUDE.md/GEMINI.md). **All combine — no priority fallback.** | With `--copilot`, a start-here pointer block in `.github/copilot-instructions.md` and no command. Copilot CLI also reads project skills from `.agents/skills/`, so an install for `--codex` or `--antigravity` gives it the shared skill too; a live run is `UNKNOWN - verify` (34.1 D-19). Launch agent: `.github/agents/grugops-orchestrator.agent.md`, started with `copilot --agent grugops-orchestrator` or picked with `/agent` (`UNKNOWN - verify`: no live run). Role sub-agent set: `.github/agents/grugops-<role>.agent.md`, delegated to through `agent` (verified live on 2026-12-03 on GitHub Copilot CLI v1.0.120). `COPILOT_CUSTOM_INSTRUCTIONS_DIRS` env var can add dirs. | HIGH; the sub-agent path passed a live run on 2026-12-03 |
| **Pi** | `AGENTS.md`: one context file per directory, `AGENTS.md` before `CLAUDE.md`, read from the working directory and its ancestors; project prompt templates from `.pi/prompts/` (after project trust, from the directory Pi starts in). | `.pi/prompts/grugops.md`, a pointer prompt template that gives `/grugops`. Launch file: `.pi/grugops-orchestrator.md`, read only when passed as `pi --append-system-prompt .pi/grugops-orchestrator.md` from the repository root (verified live by a human on 2026-10-18 on Pi 1.1.0); the flag reads the file into Pi's system prompt without Pi's project-trust check, so only use it in a repository you trust. Role sub-agent set: `.pi/agents/grugops-<role>.md`, spawned with `subagent` from the third-party `pi-subagents` package; `install --pi` requires that package and never installs it (47 D-25; verified live on 2026-12-03 on Pi 1.8.0 with pi-subagents 0.90.0). No Pi-specific skill, extension, `SYSTEM.md` or settings file; Pi also loads `.agents/skills/`, so an install for `--codex` or `--antigravity` adds `/skill:grugops`, which does not collide with `/grugops`. | HIGH (Pi source read 2026-10-06, 34-RESEARCH.md § B); the sub-agent path passed a live run on 2026-12-03 |
## Alternatives Considered
| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Ship **both** standalone `.claude/` AND plugin form | Plugin-only | Never for grugops — the brand requires the literal, un-namespaced `/grugops` (only standalone delivers it) AND wants versioned distribution (only the plugin delivers that). Ship both; they coexist. |
| Plugin `skills/<name>/SKILL.md` (what shipped: `/grugops:<name>`) | Plugin `commands/` (flat `.md`) | Use `commands/` only for a flat command with no supporting files. grugops ships skills, which carry supporting files and `disable-model-invocation` control on destructive operations like release, and has no `commands/` folder. Both forms produce the same `/grugops:<name>`. |
| `version` pinned in `plugin.json`, bumped per release | Omit `version` (git SHA = version) | Omit only for a fast internal dev loop where every commit-as-release is acceptable. For a public, shareable kit, pin and bump — predictable updates. |
| Set `version: "2.0.0"` to match spec | Start at `0.x` / `1.0.0` | Consider `0.x` if you want SemVer's "anything may change" latitude during dogfooding. The spec says `2.0.0` (continuity with the v2 spec); if you adopt it you commit to MAJOR-bump-on-break immediately. Flag for the human to decide. |
| Symlink role files in standalone install | Copy role files | Copy when targeting Windows without symlink privilege, or when shipping the **plugin** (plugins are copied to cache — symlinks to `../agent-factory/` will break). See "What NOT to use." |
| Git-host protection (hard floor) plus the installer's Claude Code ask rules (speed bump) | A Bash command-parsing hook | Never for merge or deploy safety: the command-parsing hook was retired by 33.1 D-17 because no parser of shell text could be closed. The git host sees every push, merge and deploy that goes through it; the ask rules cover the usual spellings and are not a security boundary. |
## What NOT to Use
| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **Putting `agents/`, `commands/`, `skills/`, `hooks/` inside `.claude-plugin/`** | Documented #1 plugin mistake; components won't load. | Only `plugin.json` + `marketplace.json` in `.claude-plugin/`; all component dirs at plugin **root**. |
| **`Task` in new agent `tools:` lists** | Renamed to `Agent` in CC v2.1.63 (alias still works but is legacy). | `Agent` (or `Agent(role1, role2)` to scope). |
| **A plugin that symlinks/`../`-references `agent-factory/roles/`** | Plugins are copied to a cache on install; files outside the plugin dir are NOT copied → broken role references for installed users. | For the plugin form, either bundle the canonical role files inside the plugin dir, or have the wrappers read repo-relative paths that exist in the user's repo (the kit is in-repo anyway). Verify during dogfood. |
| **`docs.claude.com/en/docs/claude-code/*` links** | 301-redirect to `code.claude.com/docs/en/*`. | `code.claude.com/docs/en/*` in all generated docs. |
| **Long, machine-written AGENTS.md** | Measurably lowers agent success AND now hits Codex's 32 KiB `project_doc_max_bytes` cap. | Minimal, high-signal AGENTS.md that points to role/workflow files (spec §5.A.2, §17.1). |
| **`model:` other than `inherit` in role wrappers without reason** | Pins cost/capability; loses the user's session choice. | `model: inherit` (the documented default) unless a role genuinely needs a cheaper/stronger model. **The documented reason is the factory's `models` dial** (`agent-factory/config/factory.config.md`; resolver `scripts/model-tiers.ts`): a non-default value is legitimate when the adapter generator resolved it from that dial, and is still wrong when it is hand-written into a wrapper. |
| **Relative-path plugin sources behind a raw-URL marketplace** | URL-served `marketplace.json` doesn't fetch plugin files; `./` sources 404. | Use a git-hosted marketplace (GitHub `owner/repo`), or `github`/`npm` plugin sources. |
| **Faking a gate/test/citation; inventing repo commands** | Destroys the trace, which is the entire value prop. | `UNKNOWN - verify`. Never fabricate (spec §19.9). |
## Stack Patterns by Variant
- Use the **standalone `.claude/` form**: `.claude/skills/grugops/SKILL.md` (+ `grugops-map`, `grugops-plan`, `grugops-ticket`, `grugops-gate`, `grugops-uat`, `grugops-release`) → `/grugops`, `/grugops-map`, ...
- Because: only standalone command/skill files give an un-namespaced command name.
- Use the **plugin form**, named `grugops` → commands read `/grugops:plan`, `/grugops:ticket`, etc.
- Keep `grugops` as the repo / marketplace / package name regardless (brand §5.2).
- Because: plugins always namespace `/<plugin>:<command>`; `/grugops:plan` is the shipped branded shape.
- Orchestrator = main thread via `claude --agent grugops-orchestrator` (the `--claude` install writes `.claude/agents/grugops-orchestrator.md`; the plugin form ships no agents); it spawns role subagents with the `Agent` tool.
- Because: running the Orchestrator as the main thread is the designed dispatch path; nesting (a subagent spawning subagents, up to `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`) is allowed by the platform but not relied on.
- Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi (with the `pi-subagents` package) get a generated role sub-agent set, and the Orchestrator spawns through each host's own tool: `spawn_agent`, `invoke_subagent`, `subagent`, `agent` and `subagent` respectively. A named human ran these paths live: Codex CLI, OpenCode, GitHub Copilot CLI and Pi passed on 2026-12-03, and Antigravity CLI passed on 2026-12-07 after failed runs on 2026-12-03 and 2026-12-06 (47 D-26, GAP-47-16-AG).
- Because: each of these hosts documents its own sub-agent files and spawn tool (install/host-tools.ts `subagents`, with sources); grugops relies on no nesting and no synchronous return there (47 D-21).
- Single-agent sequential role-load model (Orchestrator loads each role file into its own context in turn) stays the fallback where no spawn tool exists: sub-agents switched off, the minimal markdown install, or an older host version (47 D-24).
- Because: it needs nothing but AGENTS.md and the role files, so it is the portable baseline anyway.
- Configure git-host protection (the hard floor) and keep the installer's ask rules (a speed bump); see install/README.md §5.
- Because: only the git host sees every push, merge and deploy (33.1 D-17, D-21).
## Version Compatibility
| Item | Compatible With | Notes |
|------|-----------------|-------|
| Plugin manifest schema as documented | Claude Code v2.1.x (2026) | `displayName` needs v2.1.143+; `defaultEnabled` needs v2.1.154+; `--plugin-dir` zip needs v2.1.128+; hooks-own-session v2.1.139+. grugops uses none of the bleeding-edge fields, so it works on older v2.1.x too. |
| `Agent` tool name | CC v2.1.63+ | `Task` alias still works on newer versions for backward compat. |
| AGENTS.md | All supported host CLIs (2026) | Every supported host reads it natively; Antigravity CLI reads `AGENTS.md` and `GEMINI.md` with no settings entry (antigravity.google/docs/rules/, retrieved 2026-10-11). |
| Codex AGENTS.md | 32 KiB default `project_doc_max_bytes` | Keep AGENTS.md well under this. |
| `install.js` (compiled from `install.ts`) | Node **22+ LTS** | Uses `node:fs`/`node:path` + ESM; built with `tsc`, committed `.js` run directly (D-13). |
| SemVer 2.0.0 / Keep a Changelog 1.1.0 | Stable, no compat concerns | Both are mature, stable specs. |
## Open Questions / Flags for Roadmap
- **`UNKNOWN - verify` (LOW):** Exact behavior of the standalone `/grugops` skill when grugops is *also* installed as the `grugops` plugin in the same session (potential `/grugops` vs `/grugops:...` confusion). Resolve during dogfood (spec acceptance §20).
- **Decided (human, 2026-12-15):** the artifact version is `3.1.0`, a MINOR release tagged `v3.1.0` that carries two recorded breaks (the CHANGELOG versions note). `3.0.0` (tag `v3.0.0`, 2026-11-23) was a MAJOR release for the v3.0 state-layout change. From 3.0.0 a release tag carries all three version parts; the `v3.0` and `v3.1` tags mark milestone closes, not releases. `2.1.0` (tag `v2.1`, 2026-09-18) was the first published SemVer release, and `0.1.0` was the pre-release seed (D-28); it is retired.
- **Verify during dogfood:** Whether plugin-cache copying breaks the wrappers' `agent-factory/roles/*.md` references (they should resolve against the user's repo, not the plugin cache — confirm).
## Sources
- code.claude.com/docs/en/plugins — plugin creation, commands-merged-into-skills, structure rules (HIGH)
- code.claude.com/docs/en/plugins-reference — full plugin.json schema, `${CLAUDE_PLUGIN_ROOT}`/`${CLAUDE_PLUGIN_DATA}`, version management, scopes, caching (HIGH)
- code.claude.com/docs/en/plugin-marketplaces — marketplace.json schema, sources, `/plugin marketplace add` + `/plugin install` (HIGH)
- code.claude.com/docs/en/sub-agents — subagent frontmatter (name/description/tools/model:inherit), file locations + precedence, nesting depth (three layers below the main conversation by default since v2.1.219, `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`, `1` turns nesting off), `Agent` (ex-`Task`) tool (HIGH)
- code.claude.com/docs/en/skills — commands-merged-into-skills, frontmatter, `$ARGUMENTS`/`$N`/`$name`, command-name-from-location table, `disable-model-invocation` (HIGH)
- code.claude.com/docs/en/hooks — PreToolUse/PostToolUse, `matcher` + `if:` permission-rule syntax, exit-2 vs JSON deny, exec/shell form (HIGH)
- code.claude.com/docs/en/permissions — `permissions.ask` rules, evaluation order, what a Bash rule does not match ("isn't a security boundary around the program") (HIGH)
- agents.md — open standard, plain-markdown/no-schema, 60k+ projects, 20+ tools, Linux Foundation governance, closest-wins nesting (HIGH)
- developers.openai.com/codex/guides/agents-md — global `~/.codex/AGENTS.md`, root→cwd concatenation, closer-overrides, 32 KiB cap (HIGH)
- antigravity.google/docs/rules/ + /docs/skills/ + /docs/cli/gcli-migration/ (retrieved 2026-10-11) — Antigravity CLI reads `AGENTS.md` and `GEMINI.md` natively, workspace skills from `.agents/skills/` offered as slash commands, workspace MCP in `.agents/mcp_config.json`, user-level settings under `~/.gemini/antigravity-cli/` (HIGH)
- opencode.ai/docs/rules + /docs/agents — AGENTS.md project + `~/.config/opencode/AGENTS.md` global, opencode.json instructions, markdown agent files (HIGH)
- docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot + github.blog changelog 2025-08-28 — AGENTS.md (root+nested) + `.github/copilot-instructions.md`, all-combine behavior, `COPILOT_CUSTOM_INSTRUCTIONS_DIRS` (HIGH)
- keepachangelog.com/en/1.1.0 — changelog sections + Unreleased convention (HIGH)
- semver.org — SemVer 2.0.0 MAJOR/MINOR/PATCH + 0.y.z rule (HIGH)
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->

<!-- GSD:grugops-start-here -->
**grugops — start here:** read `AGENTS.md`, then `agent-factory/roles/orchestrator.md`, and act as the Orchestrator.
<!-- GSD:grugops-start-here-end -->
