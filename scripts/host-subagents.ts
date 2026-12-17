// host-subagents.ts — one role sub-agent file per role adapter, for each host other than Claude Code (phase 47,
// HOST-01, HOST-02; D-20, D-21, D-23, D-30, D-33).
//
// WHAT THIS OWNS. The file layout and the fields of a role sub-agent file on Codex CLI, Antigravity CLI, OpenCode,
// GitHub Copilot CLI and Pi (SUBAGENT_SHAPES), the path of each file (subagentFileRel), the pointer body every one of
// them carries (subagentBody), and the render (renderSubagent). Claude Code's role adapters stay with
// scripts/generate-role-adapters.ts; plan 47-07 wires this renderer into that one generator.
//
// SINGLE SOURCE. A body is a pointer: it names the role file and carries KIT_ROUTE, and a lens adapter adds its one
// lens line. No role text is copied into any host's file.
//
// NO SPAWN GRANT (D-21, HOST-02). Only the Orchestrator spawns. No role file rendered here grants its host's spawn
// tool: a tool allowlist never names the host's spawn tool or a nesting key, the OpenCode render's first permission
// rule denies `subagent`, and the Codex render writes no tool key at all (each render function below says how). The
// coordinator is never rendered here: on each host it is the launch agent or the main session.
//
// PURE. No fs, no argv, no environment. Output paths come only from the registry (HOST_TOOLS[].subagents.adapterDir)
// and an adapter name held to a fixed alphabet (ASVS V12). Values that other tools parse reach a file only through one
// escaping function per format (tomlString, yamlString) or through frontmatterProblem.
//
// THE SPAWN GRANT OF A COMMITTED FILE (plan 47-10). hostSpawnFindings and openCodeLaunchFindings read a committed host
// file's spawn grant back, in each host's own syntax, for scripts/check-foundation-guards.ts guard_host_spawn. They
// read keys through parseFrontmatter (scripts/frontmatter.ts), the transformation every generator uses. They do not
// use the canonical admission (scripts/canonical-frontmatter.ts admit): its schema is the Claude Code adapter key set,
// and it refuses the host keys these files carry (`mainAgent`, `user-invocable`, `mode`, `permissions`).

import { HOST_TOOLS, KIT_ROUTE, LAUNCH_AGENT_NAME, PROBE_POINTER, type HostTool } from "../install/host-tools.js";
import { frontmatterProblem, pathProblem } from "./generate-host-entries.js";
import { parseFrontmatter } from "./frontmatter.js";

/** The generated-file line every markdown render carries after its frontmatter (the Claude adapters' own line). */
export const GENERATED_COMMENT = "<!-- GENERATED — do not hand-edit. Re-run: node scripts/generate-role-adapters.js -->";

/**
 * The capability tokens a role declares (scripts/generate-role-adapters.ts CAPABILITY_TOOLS). A token outside this
 * list is refused by name, so a new token cannot pass through a host render unmapped.
 */
export const SUBAGENT_CAPABILITIES = ["read", "edit", "shell", "web", "plan", "admit"] as const;

/** One role adapter, as every host render reads it. */
export interface SubagentInput {
  /** The adapter name (`grugops-<stem>` or `grugops-<stem>-<lens>`), the same name the Claude adapter carries. */
  readonly name: string;
  /** The same description string the Claude adapter uses. */
  readonly description: string;
  /** The role file under `agent-factory/roles/`, for example `architect-design.md`. */
  readonly roleFile: string;
  /** The lens of a lens adapter, or null. */
  readonly lens: string | null;
  /** The role's capability tokens (SUBAGENT_CAPABILITIES members). */
  readonly capabilities: readonly string[];
}

/**
 * One host's sub-agent file shape. `file` is the file under the row's `subagents.adapterDir`, with `<name>` standing
 * for the adapter name. `tools` maps each capability token to the host's own tool names for a host whose file carries
 * a tool allowlist, or is null for a host whose file carries none (Codex: no tool field exists, D-23; OpenCode: its
 * `permissions` rules do the job). A token mapped to `[]` gives that host nothing, because no documented tool name
 * exists for it there (`UNKNOWN - verify`).
 */
export interface SubagentShape {
  readonly file: string;
  readonly tools: Readonly<Record<(typeof SUBAGENT_CAPABILITIES)[number], readonly string[]>> | null;
}

/**
 * SUBAGENT_SHAPES (D-20): the file layout of a role sub-agent on each host other than Claude Code, keyed by host id.
 * subagentShapeProblem holds its keys equal to the registry's non-Claude ids, both ways.
 *   codex:       `.codex/agents/<name>.toml`; "The `name` field, not the filename, is the source of truth"
 *                (learn.chatgpt.com/docs/agent-configuration/subagents, retrieved 2026-12-02).
 *   antigravity: the folder form `.agents/agents/<name>/agent.md`, the form the CLI agents page documents
 *                (antigravity.google/docs/subagents and /docs/cli/commands/agents, retrieved 2026-12-02). The launch
 *                agent keeps its human-verified flat file `.agents/agents/grugops-orchestrator.md`.
 *   opencode:    `.opencode/agents/<name>.md`; the file name is the agent name (opencode.ai/docs/agents/, retrieved
 *                2026-12-02).
 *   copilot:     `.github/agents/<name>.agent.md`; the ID is the file name without `.agent.md`
 *                (docs.github.com/en/copilot/reference/custom-agents-configuration, retrieved 2026-12-03).
 *   pi:          `.pi/agents/<name>.md` (github.com/nicobailon/pi-subagents docs/agents.md, retrieved 2026-12-03).
 */
//
// TOOL NAMES (only documented ones; a wrong name can hang an Antigravity sub-agent, 47-RESEARCH.md Pitfall 9):
//   antigravity: `read_file`, `edit_file`, `write_file`, `run_command`, the examples antigravity.google/docs/subagents
//                gives (retrieved 2026-12-02). Its web and search tool names are not documented there, so `web` gives
//                nothing (`UNKNOWN - verify`). Never `invoke_subagent`, its spawn tool.
//   copilot:     `read`, `search`, `edit`, `execute`, `web` (docs.github.com/en/copilot/reference/
//                custom-agents-configuration, retrieved 2026-12-03). Never `agent` or its aliases, which let a custom
//                agent invoke another.
//   pi:          `read`, `grep`, `find`, `ls`, `edit`, `write`, `bash` (github.com/nicobailon/pi-subagents
//                docs/agents.md, retrieved 2026-12-03). Pi's web tools come from a separate package, so `web` gives
//                nothing (`UNKNOWN - verify`). Never `subagent`, its spawn tool.
// `plan` (Claude Code's TodoWrite) and `admit` (the Claude plugin's MCP admission tool) give nothing on any of them.
export const SUBAGENT_SHAPES: Readonly<Record<string, SubagentShape>> = {
  codex: { file: "<name>.toml", tools: null },
  antigravity: {
    file: "<name>/agent.md",
    tools: { read: ["read_file"], edit: ["edit_file", "write_file"], shell: ["run_command"], web: [], plan: [], admit: [] },
  },
  opencode: { file: "<name>.md", tools: null },
  copilot: {
    file: "<name>.agent.md",
    tools: { read: ["read", "search"], edit: ["edit"], shell: ["execute"], web: ["web"], plan: [], admit: [] },
  },
  pi: {
    file: "<name>.md",
    tools: { read: ["read", "grep", "find", "ls"], edit: ["edit", "write"], shell: ["bash"], web: [], plan: [], admit: [] },
  },
};

/**
 * Why `shapes` does not match the registry `hosts`, or null when its keys are exactly the ids of the rows whose id is
 * not `claude`: a key no such row has is named as extra, and such a row with no key as missing. Pure.
 */
export function subagentShapeProblem(shapes: Readonly<Record<string, SubagentShape>>, hosts: readonly HostTool[]): string | null {
  const want = hosts.filter((h) => h.id !== "claude").map((h) => h.id);
  const have = Object.keys(shapes);
  const extra = have.filter((k) => !want.includes(k));
  const missing = want.filter((id) => !have.includes(id));
  if (extra.length === 0 && missing.length === 0) return null;
  const parts: string[] = [];
  if (extra.length > 0) parts.push(`SUBAGENT_SHAPES has a shape for ${extra.join(", ")}, which is not a registry row other than claude (extra)`);
  if (missing.length > 0) parts.push(`the registry row(s) ${missing.join(", ")} have no SUBAGENT_SHAPES shape (missing)`);
  return parts.join("; ");
}

/** An adapter name: lowercase letters, digits and `-`, starting with a letter. It becomes a file or folder name. */
const ADAPTER_NAME = /^[a-z][a-z0-9-]*$/;

/** A role file name under `agent-factory/roles/`: one plain `.md` file name, no folder. */
const ROLE_FILE = /^[a-z][a-z0-9-]*\.md$/;

function rowFor(hostId: string): HostTool {
  const row = HOST_TOOLS.find((h) => h.id === hostId);
  if (row === undefined) throw new Error(`host-subagents: "${hostId}" is not a registry host (install/host-tools.ts HOST_TOOLS)`);
  return row;
}

function shapeFor(hostId: string): SubagentShape {
  const shape = SUBAGENT_SHAPES[hostId];
  if (shape === undefined) {
    throw new Error(`host-subagents: host "${hostId}" has no SUBAGENT_SHAPES shape; Claude Code's role adapters come from scripts/generate-role-adapters.ts`);
  }
  return shape;
}

function nameProblem(name: string): string | null {
  if (!ADAPTER_NAME.test(name)) return `the adapter name "${name}" is not lowercase letters, digits and - starting with a letter`;
  // D-21: the coordinator is each host's launch agent or main session, never a host sub-agent.
  if (name === LAUNCH_AGENT_NAME) return `"${name}" is the coordinator, which is each host's launch agent or main session and is never rendered as a host sub-agent (D-21)`;
  return null;
}

/**
 * The output path of `name`'s sub-agent file on `hostId`, relative to the target root: the row's
 * `subagents.adapterDir` and the shape's file with `<name>` replaced. Throws when the host has no shape, the name is
 * refused, or the path fails pathProblem. Pure.
 */
export function subagentFileRel(hostId: string, name: string): string {
  const row = rowFor(hostId);
  const shape = shapeFor(hostId);
  const why = nameProblem(name);
  if (why !== null) throw new Error(`host-subagents: ${hostId}: ${why}`);
  const rel = row.subagents.adapterDir + shape.file.replace("<name>", name);
  const bad = pathProblem(`${hostId} sub-agent ${name}`, rel);
  if (bad !== null) throw new Error(`host-subagents: ${bad}`);
  return rel;
}

/**
 * The lens line of a lens adapter, word for word the line scripts/generate-role-adapters.ts gives a Claude lens
 * adapter (plan 47-02). `dynamic` is the dynamic lens slot (scripts/consult-model.ts CONSULT_DYNAMIC_SLOT), spelled as
 * a literal so this module's imports stay the registry and the host-entries checks; a test ties the two.
 */
function lensLine(lens: string): string {
  return lens === "dynamic"
    ? "Answer as the dynamic lens your task names: read `## Lenses` in `agent-factory/workflows/19-consult.md`."
    : `Answer as the ${lens} lens: read \`## Lenses\` in \`agent-factory/workflows/19-consult.md\`.`;
}

/**
 * The pointer body every host's role sub-agent carries: the pointer sentence for `input.roleFile`, one space,
 * KIT_ROUTE, for a lens adapter a blank line and its lens line, then a blank line and PROBE_POINTER (plan 49-02,
 * BOUND-03). No role text. Pure.
 */
export function subagentBody(input: SubagentInput): string {
  if (!ROLE_FILE.test(input.roleFile)) throw new Error(`host-subagents: ${input.name}: the role file "${input.roleFile}" is not one plain .md file name`);
  if (input.lens !== null && !ADAPTER_NAME.test(input.lens)) throw new Error(`host-subagents: ${input.name}: the lens "${input.lens}" is not lowercase letters, digits and -`);
  const pointer = `Read \`agent-factory/roles/${input.roleFile}\` now and act as that role. ${KIT_ROUTE}`;
  const head = input.lens === null ? pointer : `${pointer}\n\n${lensLine(input.lens)}`;
  return `${head}\n\n${PROBE_POINTER}`;
}

/**
 * yamlString: `s` as a YAML double-quoted scalar on one line. It escapes the backslash, the double quote and every
 * control character (U+0000 to U+001F, U+007F to U+009F), plus U+2028, U+2029 and U+FEFF, so the value can neither
 * end its line nor add a key, and a colon-space or `#` inside it stays text. Refuses a lone surrogate, which no file
 * can hold. Pure.
 */
export function yamlString(s: string): string {
  if (/\p{Cs}/u.test(s)) throw new Error("host-subagents: a value holds a lone UTF-16 surrogate, which no file can hold");
  let out = "";
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    if (ch === "\\") out += "\\\\";
    else if (ch === '"') out += '\\"';
    else if (ch === "\t") out += "\\t";
    else if (ch === "\n") out += "\\n";
    else if (ch === "\r") out += "\\r";
    else if (c < 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029 || c === 0xfeff) out += `\\u${c.toString(16).toUpperCase().padStart(4, "0")}`;
    else out += ch;
  }
  return `"${out}"`;
}

/**
 * tomlString (T-47-11): `s` as a double-quoted TOML basic string on one line. It escapes the backslash, the double
 * quote and every control character (U+0000 to U+001F and U+007F), with the TOML short escapes where one exists and
 * `\uXXXX` otherwise, so it never emits a raw line break and a hostile value cannot end its string or add a key.
 * Refuses a lone surrogate, which no TOML string can hold. Every TOML value this module writes goes through it. Pure.
 */
export function tomlString(s: string): string {
  if (/\p{Cs}/u.test(s)) throw new Error("host-subagents: a value holds a lone UTF-16 surrogate, which no TOML string can hold");
  const short: Readonly<Record<string, string>> = { "\\": "\\\\", '"': '\\"', "\b": "\\b", "\t": "\\t", "\n": "\\n", "\f": "\\f", "\r": "\\r" };
  let out = "";
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    const esc = short[ch];
    if (esc !== undefined) out += esc;
    else if (c < 0x20 || c === 0x7f) out += `\\u${c.toString(16).toUpperCase().padStart(4, "0")}`;
    else out += ch;
  }
  return `"${out}"`;
}

/**
 * The two sequences OpenCode expands (34.1-RESEARCH.md Pitfall 8), refused in an escaped value as frontmatterProblem
 * refuses them in a plain one: escaping makes a value safe YAML, not safe OpenCode text.
 */
function expansionProblem(key: string, v: string): string | null {
  if (v.includes("!`")) return `the value of ${key} holds an exclamation mark followed by a backtick, which OpenCode runs as a shell command (Pitfall 8)`;
  if (/@\S/.test(v)) return `the value of ${key} holds an at-sign followed by a non-space character, which OpenCode reads as a file inclusion (Pitfall 8)`;
  return null;
}

/**
 * One frontmatter line. `plain` values are generator-typed (names, modes, tool names, booleans) and must pass
 * frontmatterProblem; `text` values are open text (the description, the model string) and are written only through
 * yamlString; a `rules` entry is a block list of one-line mappings whose every key and value passes frontmatterProblem.
 */
type FrontmatterLine =
  | { readonly kind: "plain"; readonly key: string; readonly value: string }
  | { readonly kind: "list"; readonly key: string; readonly items: readonly string[] }
  | { readonly kind: "text"; readonly key: string; readonly value: string }
  | { readonly kind: "rules"; readonly key: string; readonly rules: ReadonlyArray<ReadonlyArray<readonly [string, string]>> };

/** Every line of `lines` checked and rendered, or a refusal naming the host, the adapter and the line. */
function renderFrontmatter(hostId: string, name: string, lines: readonly FrontmatterLine[]): string[] {
  const out: string[] = [];
  const refuse = (line: string, why: string): never => {
    throw new Error(`host-subagents: ${hostId} sub-agent ${name}: the frontmatter line ${JSON.stringify(line)} is refused: ${why}`);
  };
  for (const l of lines) {
    if (l.kind === "plain") {
      const line = `${l.key}: ${l.value}`;
      const why = frontmatterProblem({ frontmatter: [[l.key, l.value]], argumentsLine: false });
      if (why !== null) refuse(line, why);
      out.push(line);
    } else if (l.kind === "list") {
      const line = `${l.key}: [${l.items.join(", ")}]`;
      const keyWhy = frontmatterProblem({ frontmatter: [[l.key, "x"]], argumentsLine: false });
      if (keyWhy !== null) refuse(line, keyWhy);
      for (const item of l.items) {
        const why = frontmatterProblem({ frontmatter: [[l.key, item]], argumentsLine: false });
        if (why !== null) refuse(line, why);
        if (item.includes(",") || item.includes("[") || item.includes("]")) refuse(line, `the list item "${item}" holds a flow-list indicator`);
      }
      out.push(line);
    } else if (l.kind === "text") {
      const line = `${l.key}: ${yamlString(l.value)}`;
      const keyWhy = frontmatterProblem({ frontmatter: [[l.key, "x"]], argumentsLine: false });
      if (keyWhy !== null) refuse(line, keyWhy);
      const why = expansionProblem(l.key, l.value);
      if (why !== null) refuse(line, why);
      out.push(line);
    } else {
      const keyWhy = frontmatterProblem({ frontmatter: [[l.key, "x"]], argumentsLine: false });
      if (keyWhy !== null) refuse(`${l.key}:`, keyWhy);
      out.push(`${l.key}:`);
      for (const rule of l.rules) {
        rule.forEach(([k, v], i) => {
          const line = `${i === 0 ? "  - " : "    "}${k}: ${v}`;
          const why = frontmatterProblem({ frontmatter: [[k, v]], argumentsLine: false });
          if (why !== null) refuse(line.trim(), why);
          out.push(line);
        });
      }
    }
  }
  return out;
}

function capabilitiesProblem(caps: readonly string[]): string | null {
  const known: readonly string[] = SUBAGENT_CAPABILITIES;
  const unknown = caps.filter((c) => !known.includes(c));
  if (unknown.length > 0) return `the capability token(s) ${unknown.join(", ")} are not in SUBAGENT_CAPABILITIES (${known.join(", ")})`;
  return null;
}

/**
 * OPENCODE_DENY_WHEN_LACKING: the OpenCode permission actions denied to a role that lacks a capability. `edit` maps
 * to the `edit` action, `shell` to `shell`, and `web` to both `webfetch` and `websearch` (opencode.ai/docs/permissions/,
 * retrieved 2026-12-02). The `subagent` deny rule is not here: every role gets it, first.
 */
const OPENCODE_DENY_WHEN_LACKING: ReadonlyArray<readonly [capability: string, actions: readonly string[]]> = [
  ["edit", ["edit"]],
  ["shell", ["shell"]],
  ["web", ["webfetch", "websearch"]],
];

const denyRule = (action: string): ReadonlyArray<readonly [string, string]> => [
  ["action", action],
  ["resource", '"*"'],
  ["effect", "deny"],
];

/**
 * OpenCode (opencode.ai/docs/agents/ and /docs/permissions/, retrieved 2026-12-02): `description`, `mode: subagent`,
 * and V2 `permissions`, an ordered list of `action`/`resource`/`effect` rules where the last match wins. The first rule
 * denies `subagent` on every resource, so the role cannot spawn (D-21); then a deny rule for each action whose
 * capability the role lacks. `model` only when the caller gives one (D-33: never an effort or variant field of its
 * own; a `#variant` is part of the model string the caller passes).
 */
function renderOpencode(input: SubagentInput, model: string | null): string {
  const rules = [denyRule("subagent")];
  for (const [cap, actions] of OPENCODE_DENY_WHEN_LACKING) {
    if (!input.capabilities.includes(cap)) for (const a of actions) rules.push(denyRule(a));
  }
  const fm: FrontmatterLine[] = [
    { kind: "text", key: "description", value: input.description },
    { kind: "plain", key: "mode", value: "subagent" },
    { kind: "rules", key: "permissions", rules },
  ];
  if (model !== null) fm.push({ kind: "text", key: "model", value: model });
  return markdown("opencode", input, fm);
}

/** The host tool names for `caps` on a host with a tool map, in SUBAGENT_CAPABILITIES order, each once. */
function hostTools(map: NonNullable<SubagentShape["tools"]>, caps: readonly string[]): string[] {
  const out: string[] = [];
  for (const cap of SUBAGENT_CAPABILITIES) {
    if (!caps.includes(cap)) continue;
    for (const t of map[cap]) if (!out.includes(t)) out.push(t);
  }
  return out;
}

/** A markdown render: the checked frontmatter between fences, the generated-file line, a blank line, the body. */
function markdown(hostId: string, input: SubagentInput, fm: readonly FrontmatterLine[]): string {
  const lines = ["---", ...renderFrontmatter(hostId, input.name, fm), "---", GENERATED_COMMENT, "", subagentBody(input)];
  return lines.join("\n") + "\n";
}

/**
 * Codex CLI (learn.chatgpt.com/docs/agent-configuration/subagents, retrieved 2026-12-02): a TOML file with `name`,
 * `description` and `developer_instructions` (the pointer body), and `model` only when the caller gives one. Every
 * value goes through tomlString. No tool, sandbox, approval, effort or features key (D-23, D-33): Codex agent files
 * cannot restrict tools or override the sandbox, and whether `features.multi_agent` can be set per agent is
 * `UNKNOWN - verify`, so nothing is written for it.
 */
function renderCodex(input: SubagentInput, model: string | null): string {
  const lines = [
    "# GENERATED — do not hand-edit. Re-run: node scripts/generate-role-adapters.js",
    `name = ${tomlString(input.name)}`,
    `description = ${tomlString(input.description)}`,
    `developer_instructions = ${tomlString(subagentBody(input))}`,
  ];
  if (model !== null) lines.push(`model = ${tomlString(model)}`);
  return lines.join("\n") + "\n";
}

/**
 * Antigravity CLI (antigravity.google/docs/subagents, retrieved 2026-12-02): `name`, `description`, `tools` (an explicit
 * allowlist that defaults to none), `mainAgent: false` so a user cannot pick the role as the primary agent,
 * `subagent: true` so the Orchestrator can delegate to it, and `model` only when given.
 */
function renderAntigravity(input: SubagentInput, model: string | null): string {
  const fm: FrontmatterLine[] = [
    { kind: "plain", key: "name", value: input.name },
    { kind: "text", key: "description", value: input.description },
    { kind: "list", key: "tools", items: hostTools(SUBAGENT_SHAPES.antigravity!.tools!, input.capabilities) },
    { kind: "plain", key: "mainAgent", value: "false" },
    { kind: "plain", key: "subagent", value: "true" },
  ];
  if (model !== null) fm.push({ kind: "text", key: "model", value: model });
  return markdown("antigravity", input, fm);
}

/**
 * GitHub Copilot CLI (docs.github.com/en/copilot/reference/custom-agents-configuration, retrieved 2026-12-03): `name`,
 * `description`, `tools`, `user-invocable: false` so a user does not pick the role directly, and `model` only when
 * given. The switch that stops the main agent invoking a custom agent on its own is never written: the Orchestrator
 * must be able to delegate.
 */
function renderCopilot(input: SubagentInput, model: string | null): string {
  const fm: FrontmatterLine[] = [
    { kind: "plain", key: "name", value: input.name },
    { kind: "text", key: "description", value: input.description },
    { kind: "list", key: "tools", items: hostTools(SUBAGENT_SHAPES.copilot!.tools!, input.capabilities) },
    { kind: "plain", key: "user-invocable", value: "false" },
  ];
  if (model !== null) fm.push({ kind: "text", key: "model", value: model });
  return markdown("copilot", input, fm);
}

/**
 * Pi with the `pi-subagents` package (github.com/nicobailon/pi-subagents docs/agents.md, retrieved 2026-12-03): `name`,
 * `description`, `tools` (a strict allowlist), and `model` only when given. Never a nesting or allowed-agents key, and
 * never Pi's thinking-level key (D-33).
 */
function renderPi(input: SubagentInput, model: string | null): string {
  const fm: FrontmatterLine[] = [
    { kind: "plain", key: "name", value: input.name },
    { kind: "text", key: "description", value: input.description },
    { kind: "list", key: "tools", items: hostTools(SUBAGENT_SHAPES.pi!.tools!, input.capabilities) },
  ];
  if (model !== null) fm.push({ kind: "text", key: "model", value: model });
  return markdown("pi", input, fm);
}

/**
 * The role sub-agent file for `input` on `hostId`, with `model` written only when it is non-null (the `models.hosts`
 * map that supplies it is plan 47-06). Throws, returning nothing, on any refusal: an unknown host, a refused adapter
 * name (the coordinator included), an unknown capability, or a frontmatter line that fails its check. Pure.
 */
export function renderSubagent(hostId: string, input: SubagentInput, model: string | null): string {
  rowFor(hostId);
  shapeFor(hostId);
  const nameWhy = nameProblem(input.name);
  if (nameWhy !== null) throw new Error(`host-subagents: ${hostId}: ${nameWhy}`);
  const capWhy = capabilitiesProblem(input.capabilities);
  if (capWhy !== null) throw new Error(`host-subagents: ${hostId} sub-agent ${input.name}: ${capWhy}`);
  switch (hostId) {
    case "codex":
      return renderCodex(input, model);
    case "antigravity":
      return renderAntigravity(input, model);
    case "opencode":
      return renderOpencode(input, model);
    case "copilot":
      return renderCopilot(input, model);
    case "pi":
      return renderPi(input, model);
    default:
      throw new Error(`host-subagents: host shape not implemented for "${hostId}"`);
  }
}

// ── models.hosts (plan 47-06, HOST-03, D-22, D-33) ────────────────────────────────────────────────────────────────────
//
// The model dial (`models.preset`, `models.roles`) resolves each role adapter to an alias. On Claude Code that alias is
// the model line. On every other host the alias means nothing, so grugops ships no other vendor's model name and, with
// no map, writes no model line there: the role inherits the session's model. `models.hosts` is the user's own map from
// alias to model string, per host. This is its one grammar; scripts/model-tiers.ts only admits the key and carries its
// raw value (`ModelsConfig.hostsRaw`), because importing the registry there would grow the adapter generator's import
// closure, which install.ts GENERATOR_TWINS mirrors by a hand-kept list. No effort or thinking field is written on any
// of these hosts (D-33), so the map has no effort side.
//
// CLOSED, AND REFUSED BY NAME. Host keys are the registry ids other than `claude`; alias keys are MODEL_HOST_ALIASES;
// a value is a string over MODEL_HOST_VALUE_RE; Antigravity takes only ANTIGRAVITY_MODEL_VALUES. Every other key or
// value is a finding that names it and quotes the allowed set (T-47-14). The value alphabet holds no quote, backslash,
// space or line break; the renderer's own escaping (tomlString, yamlString) is the second layer.

/** The aliases a host map may key: the model aliases other than `inherit`, which never maps (an unmapped alias already writes no model line). */
export const MODEL_HOST_ALIASES = ["opus", "sonnet", "haiku"] as const;

/**
 * A host model string: letters, digits and `.`, `_`, `/`, `:`, `#`, `@`, `-`, from 1 to 100 characters. It covers
 * `provider/model`, an OpenCode `#variant` and a `model@version` form, and holds no character a TOML or YAML value
 * would need to escape to stay on its line.
 */
export const MODEL_HOST_VALUE_RE = /^[A-Za-z0-9._/:#@-]{1,100}$/;

/** The model values an Antigravity CLI sub-agent accepts (antigravity.google/docs/subagents, retrieved 2026-12-02). */
export const ANTIGRAVITY_MODEL_VALUES = ["inherit", "flash", "pro"] as const;

/** A validated `models.hosts` map: host id to (alias to model string). */
export type ModelsHosts = ReadonlyMap<string, ReadonlyMap<string, string>>;

/** The verdict of parseModelsHosts: the validated map, or every finding, each naming the key or value. */
export type ModelsHostsResult =
  | { readonly kind: "ok"; readonly hosts: ModelsHosts }
  | { readonly kind: "invalid"; readonly findings: string[] };

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/** The host keys `models.hosts` may carry: the registry ids other than `claude`, in registry order. */
export function modelHostIds(): string[] {
  return HOST_TOOLS.filter((h) => h.id !== "claude").map((h) => h.id);
}

const quoteSet = (set: readonly string[]): string => set.map((s) => `"${s}"`).join(", ");

/**
 * Parse the raw value of `models.hosts` (ModelsConfig.hostsRaw in scripts/model-tiers.ts). `undefined` is the absent
 * key and gives an empty map. Every key is checked before its value, and every finding is collected, so a user with
 * two mistakes is told about both. Pure.
 */
export function parseModelsHosts(raw: unknown): ModelsHostsResult {
  if (raw === undefined) return { kind: "ok", hosts: new Map() };
  const hostIds = modelHostIds();
  if (!isPlainObject(raw)) {
    return {
      kind: "invalid",
      findings: [`models.hosts must be an object mapping host ids (${quoteSet(hostIds)}) to alias maps, not ${JSON.stringify(raw)}`],
    };
  }
  const findings: string[] = [];
  const hosts = new Map<string, ReadonlyMap<string, string>>();
  const aliases: readonly string[] = MODEL_HOST_ALIASES;
  for (const host of Object.keys(raw).sort()) {
    if (!hostIds.includes(host)) {
      const note = host === "claude" ? "; Claude Code's model dial is `models.preset` and `models.roles`, not `models.hosts`" : "";
      findings.push(`unknown host key "models.hosts.${host}" (allowed hosts: ${quoteSet(hostIds)})${note}`);
      continue;
    }
    const map = raw[host];
    if (!isPlainObject(map)) {
      findings.push(`"models.hosts.${host}" must be an object mapping aliases (${quoteSet(aliases)}) to model strings, not ${JSON.stringify(map)}`);
      continue;
    }
    const out = new Map<string, string>();
    for (const alias of Object.keys(map).sort()) {
      const where = `models.hosts.${host}.${alias}`;
      if (!aliases.includes(alias)) {
        const note = alias === "inherit" ? "; `inherit` never maps, because an unmapped alias already writes no model line" : "";
        findings.push(`unknown alias key "${where}" (allowed aliases: ${quoteSet(aliases)})${note}`);
        continue;
      }
      const value = map[alias];
      if (typeof value !== "string" || !MODEL_HOST_VALUE_RE.test(value)) {
        findings.push(
          `invalid "${where}" value ${JSON.stringify(value)} (allowed: a string of 1 to 100 letters, digits and . _ / : # @ -)`,
        );
        continue;
      }
      if (host === "antigravity" && !(ANTIGRAVITY_MODEL_VALUES as readonly string[]).includes(value)) {
        findings.push(`invalid "${where}" value ${JSON.stringify(value)} (Antigravity CLI accepts only: ${quoteSet(ANTIGRAVITY_MODEL_VALUES)})`);
        continue;
      }
      // The renderer refuses an at-sign followed by a character in every markdown sub-agent file (expansionProblem:
      // OpenCode reads it as a file inclusion, 34.1-RESEARCH.md Pitfall 8). Refusing it here keeps a config that
      // validates from failing later at render time; only the Codex TOML file can carry it.
      if (!SUBAGENT_SHAPES[host]!.file.endsWith(".toml") && /@\S/.test(value)) {
        findings.push(
          `invalid "${where}" value ${JSON.stringify(value)} (an at-sign followed by a character is refused in every markdown sub-agent file, because OpenCode reads it as a file inclusion; only "codex" can carry it)`,
        );
        continue;
      }
      out.set(alias, value);
    }
    hosts.set(host, out);
  }
  return findings.length > 0 ? { kind: "invalid", findings } : { kind: "ok", hosts };
}

/**
 * The model string for an adapter whose alias is `alias` on `hostId`, or null when no model line is written: the alias
 * is `inherit`, the host has no map, or the map does not carry the alias. With no `models.hosts` at all every non-Claude
 * adapter gets null (D-22). Pure.
 */
export function resolveHostModel(hostId: string, alias: string, hosts: ModelsHosts): string | null {
  if (alias === "inherit") return null;
  const map = hosts.get(hostId);
  if (map === undefined) return null;
  return map.get(alias) ?? null;
}

// ── The spawn grant of a committed host file (plan 47-10, HOST-02, D-21, D-23) ───────────────────────────────────────
//
// Only the Orchestrator spawns. These two readers answer, for one committed file, whether it grants its host's spawn
// path, in that host's own syntax. They fail closed: a file whose frontmatter cannot be read, or whose grant is written
// in a form they do not read, is a finding, never a pass.

/**
 * HOST_SPAWN_TOOLS: the tool names that let an agent spawn another, per host whose role file carries a tool list,
 * compared in lower case.
 *   antigravity: `invoke_subagent` (antigravity.google/docs/subagents, retrieved 2026-12-02).
 *   copilot:     `agent`, with its aliases `custom-agent` and `Task`, "allows a different custom agent to be invoked"
 *                (docs.github.com/en/copilot/reference/custom-agents-configuration, retrieved 2026-12-03).
 *   pi:          `subagent`, the pi-subagents package's spawn tool (github.com/nicobailon/pi-subagents docs/agents.md,
 *                retrieved 2026-12-03).
 * Codex agent files have no tool field (D-23), and OpenCode's spawn path is the `subagent` permission action.
 */
export const HOST_SPAWN_TOOLS: Readonly<Record<string, readonly string[]>> = {
  antigravity: ["invoke_subagent"],
  copilot: ["agent", "custom-agent", "task"],
  pi: ["subagent"],
};

/** One OpenCode permission rule, as written. */
export interface PermissionRule {
  readonly action: string;
  readonly resource: string;
  readonly effect: string;
}

/** The keys of `text`'s frontmatter, or why they cannot be read. */
function frontmatterKeys(text: string): { readonly keys: ReadonlyMap<string, readonly string[]> } | { readonly problem: string } {
  const parsed = parseFrontmatter(text);
  if (!parsed.ok) return { problem: `its frontmatter cannot be read (${parsed.reason}), so its spawn grant cannot be read` };
  if (parsed.value.size === 0) return { problem: "it carries no frontmatter, so its spawn grant cannot be read" };
  return { keys: parsed.value };
}

/** The single value of `key`, null when the key is absent, or a finding when it is written more than once. */
function singleValue(keys: ReadonlyMap<string, readonly string[]>, key: string): { readonly value: string | null } | { readonly problem: string } {
  const values = keys.get(key);
  if (values === undefined || values.length === 0) return { value: null };
  if (values.length > 1) return { problem: `it writes \`${key}\` ${values.length} times, so which value the host reads is not known` };
  return { value: values[0] };
}

/** The tool names in a `tools` value written as a flow list, a block list or a comma string. */
function toolNames(value: string): string[] {
  return value.split(/[\s,[\]"']+/).filter((t) => t !== "");
}

/** True when an OpenCode permission `action` pattern (`*` matches any run of characters) matches `subagent`. */
function actionMatchesSubagent(action: string): boolean {
  const re = new RegExp(`^${action.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`);
  return re.test("subagent");
}

/** One rule as parseFrontmatter flattens it: `action: <a> resource: <r> effect: <e>`. */
const FLATTENED_RULE = /^action: ([A-Za-z0-9_*-]+) resource: ("[^"]*"|[^\s",]+) effect: ([a-z]+)$/;

/**
 * The OpenCode `permissions` rules of `keys`, in order; null when the key is absent; or a finding. The value is read
 * as parseFrontmatter flattens a block list of one-line mappings (rules joined by `, `); a rule in any other key order
 * or form is refused by name rather than guessed at.
 */
export function openCodePermissionRules(keys: ReadonlyMap<string, readonly string[]>): { readonly rules: readonly PermissionRule[] | null } | { readonly problem: string } {
  const one = singleValue(keys, "permissions");
  if ("problem" in one) return one;
  if (one.value === null) return { rules: null };
  const rules: PermissionRule[] = [];
  for (const part of one.value.split(", ")) {
    const m = FLATTENED_RULE.exec(part);
    if (m === null) {
      return { problem: `its \`permissions\` value holds the rule ${JSON.stringify(part)}, which is not \`action\`, \`resource\` and \`effect\` in that order, so its rules cannot be read` };
    }
    rules.push({ action: m[1], resource: m[2].replace(/^"(.*)"$/, "$1"), effect: m[3] });
  }
  return { rules };
}

const isDenyAll = (r: PermissionRule): boolean => r.action === "subagent" && r.resource === "*" && r.effect === "deny";

/**
 * The spawn grants a committed role sub-agent file on `hostId` carries, as findings; `[]` when it carries none
 * (D-21). On every host whose role file carries a tool list (copilot, antigravity, pi), a `tools` token holding `*` is
 * a finding before the spawn-name check: a wildcard can grant the spawn tool, and this reader does not expand it
 * (plan 47-19, review WR-01). Per host:
 *   copilot:     a `tools` entry in HOST_SPAWN_TOOLS.copilot, or no `tools` key at all (Copilot CLI gives an agent with
 *                no `tools` every tool); `tools: ["*"]` also enables every tool (docs.github.com/en/copilot/reference/
 *                custom-agents-configuration, retrieved 2026-12-05) and is caught as a wildcard.
 *   antigravity: a `tools` entry `invoke_subagent`, or `mainAgent` other than `false` (it defaults to true, which
 *                lets a user start the role as the primary agent).
 *   pi:          a `tools` entry `subagent`, no `tools` key at all (which tools pi-subagents then gives the child is
 *                not read here, so it fails closed), or `allowNestedSubagents` other than `false`.
 *   opencode:    no rule denying the `subagent` action on every agent, any rule matching that action whose effect is
 *                not `deny`, or a legacy `permission` or `tools` key whose effect this reader does not read.
 *   codex:       none: Codex agent files have no tool or spawn field (D-23), so there is nothing to read.
 * Throws for a host that is not a registry row other than `claude`. Pure.
 */
export function hostSpawnFindings(hostId: string, text: string): string[] {
  rowFor(hostId);
  shapeFor(hostId);
  if (hostId === "codex") return [];
  const read = frontmatterKeys(text);
  if ("problem" in read) return [read.problem];
  const { keys } = read;
  const findings: string[] = [];
  const toolsGranting = (spawnTools: readonly string[]): void => {
    const tools = singleValue(keys, "tools");
    if ("problem" in tools) {
      findings.push(tools.problem);
      return;
    }
    if (tools.value === null) return;
    for (const t of toolNames(tools.value)) {
      // Plan 47-19 (review WR-01): a token holding `*` is a wildcard this reader cannot expand, so it is a finding
      // before the spawn-name check. On Copilot CLI `tools: ["*"]` enables all available tools, the `agent` tool
      // among them, and `<server>/*` every tool of one MCP server (docs.github.com/en/copilot/reference/
      // custom-agents-configuration, "Tools", retrieved 2026-12-05).
      if (t.includes("*")) findings.push(`its \`tools\` list holds the wildcard \`${t}\`, which can grant the host's spawn tool and is not read as a tool name`);
      else if (spawnTools.includes(t.toLowerCase())) findings.push(`its \`tools\` list grants \`${t}\`, the host's spawn tool`);
    }
  };
  const mustBeFalse = (key: string, why: string): void => {
    const v = singleValue(keys, key);
    if ("problem" in v) findings.push(v.problem);
    else if (v.value === null) {
      if (key === "mainAgent") findings.push(`it has no \`mainAgent\` key, which defaults to true; ${why}`);
    } else if (v.value.toLowerCase() !== "false") findings.push(`it sets \`${key}: ${v.value}\`; ${why}`);
  };
  switch (hostId) {
    case "copilot":
      if (!keys.has("tools")) findings.push("it has no `tools` key, and Copilot CLI gives an agent with no `tools` every tool, the `agent` tool among them");
      toolsGranting(HOST_SPAWN_TOOLS.copilot!);
      break;
    case "antigravity":
      toolsGranting(HOST_SPAWN_TOOLS.antigravity!);
      mustBeFalse("mainAgent", "a role must set `mainAgent: false`, so it is never started as the primary agent");
      break;
    case "pi":
      if (!keys.has("tools")) findings.push("it has no `tools` key, so which tools it inherits is not read, and the `subagent` tool may be among them");
      toolsGranting(HOST_SPAWN_TOOLS.pi!);
      mustBeFalse("allowNestedSubagents", "a role must not be allowed to spawn nested sub-agents");
      break;
    case "opencode": {
      for (const legacy of ["permission", "tools"]) {
        if (keys.has(legacy)) findings.push(`it carries the legacy \`${legacy}\` key, whose effect on the \`subagent\` action this guard does not read`);
      }
      const perms = openCodePermissionRules(keys);
      if ("problem" in perms) {
        findings.push(perms.problem);
        break;
      }
      if (perms.rules === null || !perms.rules.some(isDenyAll)) {
        findings.push('it has no `permissions` rule denying the `subagent` action on every agent (`action: subagent`, `resource: "*"`, `effect: deny`)');
      }
      for (const r of perms.rules ?? []) {
        if (actionMatchesSubagent(r.action) && r.effect !== "deny") findings.push(`its \`permissions\` rule \`${r.action}\` on \`${r.resource}\` has effect \`${r.effect}\`, which lets it spawn`);
      }
      break;
    }
    default:
      throw new Error(`host-subagents: host spawn rule not implemented for "${hostId}"`);
  }
  return findings;
}

/**
 * Why the committed Antigravity launch agent does not give the Orchestrator its spawn tool, as findings; `[]` when it
 * does (plan 47-19, GAP-47-16-AG, D-21). It must carry exactly one `tools` value whose names (read as toolNames reads
 * them, compared in lower case) include every HOST_SPAWN_TOOLS.antigravity name, and `subagent: false`, so it is the
 * primary agent and never a delegate. The 2026-12-03 run on Antigravity CLI 1.5.23 failed with no `tools` key: the
 * session had no spawn tool (47-16-LIVE-RUNS.md). Pure.
 */
export function antigravityLaunchFindings(text: string): string[] {
  const read = frontmatterKeys(text);
  if ("problem" in read) return [read.problem];
  const findings: string[] = [];
  const spawnTools = HOST_SPAWN_TOOLS.antigravity!;
  const tools = singleValue(read.keys, "tools");
  if ("problem" in tools) findings.push(tools.problem);
  else if (tools.value === null) {
    findings.push(`it has no \`tools\` key, so the Orchestrator started from it has no spawn tool (\`${spawnTools.join("`, `")}\`)`);
  } else {
    const names = toolNames(tools.value).map((t) => t.toLowerCase());
    for (const want of spawnTools) {
      if (!names.includes(want)) findings.push(`its \`tools\` list lacks \`${want}\`, the host's spawn tool, so the Orchestrator cannot start a role agent`);
    }
  }
  const sub = singleValue(read.keys, "subagent");
  if ("problem" in sub) findings.push(sub.problem);
  else if (sub.value === null) findings.push("it has no `subagent` key, which defaults to true; the launch agent must set `subagent: false`, so it is never a delegate (D-21)");
  else if (sub.value.toLowerCase() !== "false") findings.push(`it sets \`subagent: ${sub.value}\`; the launch agent must set \`subagent: false\`, so it is never a delegate (D-21)`);
  return findings;
}

/** The resource the OpenCode launch agent may spawn: every grugops adapter and nothing else (D-21). */
export const OPENCODE_SPAWN_RESOURCE = "grugops-*";

/**
 * Why the committed OpenCode launch agent does not limit its spawn set to grugops adapters, as findings; `[]` when it
 * does (D-21). It must hold a rule denying the `subagent` action on every agent, then, later, the rule allowing it on
 * OPENCODE_SPAWN_RESOURCE; no other rule matching that action may have an effect other than `deny`, and no rule
 * matching it may follow the allow rule, because the last matching rule wins (opencode.ai/docs/permissions/,
 * retrieved 2026-12-02). Pure.
 */
export function openCodeLaunchFindings(text: string): string[] {
  const read = frontmatterKeys(text);
  if ("problem" in read) return [read.problem];
  const rules = openCodePermissionRules(read.keys);
  if ("problem" in rules) return [rules.problem];
  if (rules.rules === null) return ["it has no `permissions` key, so nothing limits which agents it can spawn"];
  const findings: string[] = [];
  const deny = rules.rules.findIndex(isDenyAll);
  const allow = rules.rules.findIndex((r) => r.action === "subagent" && r.resource === OPENCODE_SPAWN_RESOURCE && r.effect === "allow");
  if (deny === -1) findings.push('it has no rule denying the `subagent` action on every agent (`resource: "*"`, `effect: deny`)');
  if (allow === -1) findings.push(`it has no rule allowing the \`subagent\` action on \`${OPENCODE_SPAWN_RESOURCE}\``);
  if (deny !== -1 && allow !== -1 && deny > allow) {
    findings.push(`its rule denying the \`subagent\` action on every agent comes after the \`${OPENCODE_SPAWN_RESOURCE}\` allow rule, and the last matching rule wins, so it spawns nothing`);
  }
  rules.rules.forEach((r, i) => {
    if (!actionMatchesSubagent(r.action) || i === allow) return;
    if (r.effect !== "deny") findings.push(`its rule \`${r.action}\` on \`${r.resource}\` has effect \`${r.effect}\`, which widens the spawn set beyond \`${OPENCODE_SPAWN_RESOURCE}\``);
    else if (allow !== -1 && i > allow) findings.push(`its rule \`${r.action}\` on \`${r.resource}\` follows the \`${OPENCODE_SPAWN_RESOURCE}\` allow rule, so the last matching rule is not the allow rule`);
  });
  return findings;
}
