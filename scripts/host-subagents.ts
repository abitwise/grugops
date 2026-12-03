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
// tool: no Copilot `agent` tool or its aliases, no Antigravity `invoke_subagent`, an OpenCode permission rule that
// denies `subagent`, and no Pi `subagent` tool or nesting key. The coordinator is never rendered here: on each host it
// is the launch agent or the main session.
//
// PURE. No fs, no argv, no environment. Output paths come only from the registry (HOST_TOOLS[].subagents.adapterDir)
// and an adapter name held to a fixed alphabet (ASVS V12). Values that other tools parse reach a file only through one
// escaping function per format (tomlString, yamlString) or through frontmatterProblem.

import { HOST_TOOLS, KIT_ROUTE, LAUNCH_AGENT_NAME, type HostTool } from "../install/host-tools.js";
import { frontmatterProblem, pathProblem } from "./generate-host-entries.js";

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
 * for the adapter name.
 */
export interface SubagentShape {
  readonly file: string;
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
export const SUBAGENT_SHAPES: Readonly<Record<string, SubagentShape>> = {
  codex: { file: "<name>.toml" },
  antigravity: { file: "<name>/agent.md" },
  opencode: { file: "<name>.md" },
  copilot: { file: "<name>.agent.md" },
  pi: { file: "<name>.md" },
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
 * KIT_ROUTE, and for a lens adapter a blank line and its lens line. No role text. Pure.
 */
export function subagentBody(input: SubagentInput): string {
  if (!ROLE_FILE.test(input.roleFile)) throw new Error(`host-subagents: ${input.name}: the role file "${input.roleFile}" is not one plain .md file name`);
  if (input.lens !== null && !ADAPTER_NAME.test(input.lens)) throw new Error(`host-subagents: ${input.name}: the lens "${input.lens}" is not lowercase letters, digits and -`);
  const pointer = `Read \`agent-factory/roles/${input.roleFile}\` now and act as that role. ${KIT_ROUTE}`;
  return input.lens === null ? pointer : `${pointer}\n\n${lensLine(input.lens)}`;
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
  const lines = ["---", ...renderFrontmatter("opencode", input.name, fm), "---", GENERATED_COMMENT, "", subagentBody(input)];
  return lines.join("\n") + "\n";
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
    case "opencode":
      return renderOpencode(input, model);
    default:
      throw new Error(`host-subagents: host shape not implemented for "${hostId}"`);
  }
}
