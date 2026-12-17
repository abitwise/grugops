// host-subagents.test.ts — the per-host role sub-agent renderer (phase 47, plan 47-05; HOST-01, HOST-02; D-20, D-21,
// D-23, D-30, D-33; T-47-11, T-47-12, T-47-13).
//
// The renderer is pure, so every case calls it directly on a planted role adapter: no generated file is written in
// plan 47-05, and the committed host adapter sets land once in plan 47-14.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HOST_TOOLS, KIT_ROUTE, PROBE_POINTER } from "../install/host-tools.js";
import { srcHostSubagentFiles } from "../install/kit-source.js";
import { CONSULT_DYNAMIC_SLOT } from "./consult-model.js";
import {
  ANTIGRAVITY_MODEL_VALUES,
  GENERATED_COMMENT,
  MODEL_HOST_ALIASES,
  hostSpawnFindings,
  MODEL_HOST_VALUE_RE,
  SUBAGENT_SHAPES,
  modelHostIds,
  parseModelsHosts,
  resolveHostModel,
  renderSubagent,
  subagentBody,
  subagentFileRel,
  subagentShapeProblem,
  tomlString,
  yamlString,
  type SubagentInput,
} from "./host-subagents.js";

const ROOT = join(import.meta.dirname, "..");

/** A planted read-only role: it can read and run shell, never edit or reach the web. */
const READ_ONLY: SubagentInput = {
  name: "grugops-probe",
  description: "Probe a planted role. Use when: a test needs one.",
  roleFile: "probe.md",
  lens: null,
  capabilities: ["read", "shell"],
};

const START = "Read `agent-factory/roles/probe.md` now and act as that role. " + KIT_ROUTE;

// (Plan 49-02, 2026-12-17, BOUND-03) The bounded-run pointer every role sub-agent body ends with, as its own paragraph.
// Typed here in full rather than read from install/host-tools.ts, so a moved constant fails this file; one case below
// ties the literal to PROBE_POINTER.
const PROBE =
  "Before you run a probe, fuzzer, stress loop, benchmark, one-off script or long command, and before every " +
  "hand-back, follow `## Bounded runs and hand-back` in `agent-factory/roles/_role-switch-protocol.md`.";

/** The whole body of a role sub-agent with no lens: the start-here pointer, then the bounded-run pointer. */
const POINTER = `${START}\n\n${PROBE}`;

/** The frontmatter lines of a markdown render (between the two `---` fences) and the text after them. */
function splitRender(text: string): { fm: string[]; rest: string } {
  const lines = text.split("\n");
  expect(lines[0], "a markdown render opens with a fence").toBe("---");
  const close = lines.indexOf("---", 1);
  expect(close, "a markdown render closes its fence").toBeGreaterThan(0);
  return { fm: lines.slice(1, close), rest: lines.slice(close + 1).join("\n") };
}

describe("host-subagents: OpenCode render (47-05 task 1)", () => {
  it("a read-only role gets the subagent deny rule first, an edit deny rule, no model line, and the pointer body", () => {
    const text = renderSubagent("opencode", READ_ONLY, null);
    const { fm, rest } = splitRender(text);
    expect(fm).toEqual([
      'description: "Probe a planted role. Use when: a test needs one."',
      "mode: subagent",
      "permissions:",
      "  - action: subagent",
      '    resource: "*"',
      "    effect: deny",
      "  - action: edit",
      '    resource: "*"',
      "    effect: deny",
      "  - action: webfetch",
      '    resource: "*"',
      "    effect: deny",
      "  - action: websearch",
      '    resource: "*"',
      "    effect: deny",
    ]);
    expect(fm.some((l) => l.startsWith("model:")), "no model line when the model is null").toBe(false);
    expect(rest).toBe(`${GENERATED_COMMENT}\n\n${POINTER}\n`);
    expect(subagentBody(READ_ONLY)).toBe(POINTER);
  });

  it("a role with shell lacking gets a shell deny rule, and one with every capability gets only the subagent rule", () => {
    const noShell = splitRender(renderSubagent("opencode", { ...READ_ONLY, capabilities: ["read", "edit", "web"] }, null)).fm;
    expect(noShell.filter((l) => l.startsWith("  - action: "))).toEqual(["  - action: subagent", "  - action: shell"]);
    const all = splitRender(renderSubagent("opencode", { ...READ_ONLY, capabilities: ["read", "edit", "shell", "web"] }, null)).fm;
    expect(all.filter((l) => l.startsWith("  - action: "))).toEqual(["  - action: subagent"]);
  });

  it("a model string is written quoted, as the caller gives it", () => {
    const { fm } = splitRender(renderSubagent("opencode", READ_ONLY, "anthropic/claude-x#high"));
    expect(fm[fm.length - 1]).toBe('model: "anthropic/claude-x#high"');
    expect(fm.filter((l) => l.startsWith("model:"))).toHaveLength(1);
  });

  it("the coordinator, an unknown capability and a description with an OpenCode expansion are refused", () => {
    expect(() => renderSubagent("opencode", { ...READ_ONLY, name: "grugops-orchestrator" }, null)).toThrow(/coordinator/);
    expect(() => renderSubagent("opencode", { ...READ_ONLY, capabilities: ["read", "fly"] }, null)).toThrow(/fly/);
    expect(() => renderSubagent("opencode", { ...READ_ONLY, description: "Run !`ls` now." }, null)).toThrow(/opencode sub-agent grugops-probe/);
    expect(() => renderSubagent("claude", READ_ONLY, null)).toThrow(/no SUBAGENT_SHAPES shape/);
    expect(() => renderSubagent("nohost", READ_ONLY, null)).toThrow(/not a registry host/);
  });
});

describe("host-subagents: paths and shapes (47-05 task 1)", () => {
  it("subagentFileRel gives the documented path on every host", () => {
    expect(subagentFileRel("codex", "grugops-probe")).toBe(".codex/agents/grugops-probe.toml");
    expect(subagentFileRel("antigravity", "grugops-probe")).toBe(".agents/agents/grugops-probe/agent.md");
    expect(subagentFileRel("opencode", "grugops-probe")).toBe(".opencode/agents/grugops-probe.md");
    expect(subagentFileRel("copilot", "grugops-probe")).toBe(".github/agents/grugops-probe.agent.md");
    expect(subagentFileRel("pi", "grugops-probe")).toBe(".pi/agents/grugops-probe.md");
  });

  it("every path is under the registry row's adapterDir", () => {
    for (const id of Object.keys(SUBAGENT_SHAPES)) {
      const row = HOST_TOOLS.find((h) => h.id === id)!;
      expect(subagentFileRel(id, "grugops-probe").startsWith(row.subagents.adapterDir), id).toBe(true);
    }
  });

  it("a name that is not a plain adapter name, and the coordinator's name, are refused as paths", () => {
    expect(() => subagentFileRel("pi", "../evil")).toThrow(/adapter name/);
    expect(() => subagentFileRel("pi", "a/b")).toThrow(/adapter name/);
    expect(() => subagentFileRel("codex", "grugops-orchestrator")).toThrow(/coordinator/);
    expect(() => subagentFileRel("claude", "grugops-probe")).toThrow(/no SUBAGENT_SHAPES shape/);
  });

  it("SUBAGENT_SHAPES matches the registry's non-Claude rows both ways", () => {
    expect(subagentShapeProblem(SUBAGENT_SHAPES, HOST_TOOLS)).toBeNull();
    const { pi: _pi, ...missingPi } = SUBAGENT_SHAPES;
    expect(_pi).toBeDefined();
    expect(subagentShapeProblem(missingPi, HOST_TOOLS)).toMatch(/\bpi\b.*missing/);
    expect(subagentShapeProblem({ ...SUBAGENT_SHAPES, claude: { file: "<name>.md", tools: null } }, HOST_TOOLS)).toMatch(/claude.*extra/);
  });
});

// ── THE FIVE HOST SHAPES (Task 2) ─────────────────────────────────────────────────────────────────────────────────────

const HOSTS = ["codex", "antigravity", "opencode", "copilot", "pi"] as const;

/** A planted role with capabilities `read edit shell`, the set 16 of the 19 live roles declare. */
const ROLE: SubagentInput = {
  name: "grugops-probe",
  description: "Probe a planted role. Use when: a test needs one.",
  roleFile: "probe.md",
  lens: null,
  capabilities: ["read", "edit", "shell"],
};

/** A planted lens adapter with capabilities `read shell web`, the consultant's set (D-14). */
const LENS: SubagentInput = {
  name: "grugops-probe-risk",
  description: "Probe a planted role. Use when: a test needs one. Lens: risk.",
  roleFile: "probe.md",
  lens: "risk",
  capabilities: ["read", "shell", "web"],
};

const LENS_BODY = START + "\n\nAnswer as the risk lens: read `## Lenses` in `agent-factory/workflows/19-consult.md`.\n\n" + PROBE;

/**
 * A minimal TOML reader for this module's output only: comment lines, and `key = "basic string"` lines. It decodes the
 * TOML basic-string escapes and fails on anything else, so a value that escaped its string shows up as a bad line or
 * an extra key.
 */
function readToml(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const line of text.split("\n")) {
    if (line === "" || line.startsWith("#")) continue;
    const m = /^([A-Za-z0-9_-]+) = "((?:[^"\\\u0000-\u001f\u007f]|\\.)*)"$/u.exec(line);
    if (m === null) throw new Error(`not a key = "string" line: ${JSON.stringify(line)}`);
    if (out.has(m[1]!)) throw new Error(`duplicate key ${m[1]}`);
    out.set(m[1]!, readBasic(m[2]!));
  }
  return out;
}

function readBasic(body: string): string {
  const short: Record<string, string> = { b: "\b", t: "\t", n: "\n", f: "\f", r: "\r", '"': '"', "\\": "\\" };
  let out = "";
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]!;
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const e = body[++i]!;
    if (e in short) out += short[e];
    else if (e === "u") {
      out += String.fromCodePoint(parseInt(body.slice(i + 1, i + 5), 16));
      i += 4;
    } else throw new Error(`unknown escape \\${e}`);
  }
  return out;
}

/** The items of a markdown render's `tools: [..]` line, or null when it has none. */
function toolItems(text: string): string[] | null {
  const line = splitRender(text).fm.find((l) => l.startsWith("tools: "));
  if (line === undefined) return null;
  const inner = /^tools: \[(.*)\]$/.exec(line);
  expect(inner, `a flow list: ${line}`).not.toBeNull();
  return inner![1] === "" ? [] : inner![1]!.split(", ");
}

describe("host shapes (47-05)", () => {
  it("codex: the golden render for a role and for a lens adapter", () => {
    expect(renderSubagent("codex", ROLE, null)).toBe(
      [
        "# GENERATED — do not hand-edit. Re-run: node scripts/generate-role-adapters.js",
        'name = "grugops-probe"',
        'description = "Probe a planted role. Use when: a test needs one."',
        `developer_instructions = ${tomlString(POINTER)}`,
        "",
      ].join("\n"),
    );
    const lens = readToml(renderSubagent("codex", LENS, null));
    expect([...lens.keys()]).toEqual(["name", "description", "developer_instructions"]);
    expect(lens.get("developer_instructions")).toBe(LENS_BODY);
  });

  it("codex: no tool, sandbox, approval, effort or features key; model only when given", () => {
    for (const input of [ROLE, LENS]) {
      const keys = [...readToml(renderSubagent("codex", input, null)).keys()];
      expect(keys).toEqual(["name", "description", "developer_instructions"]);
      const withModel = readToml(renderSubagent("codex", input, "gpt-x"));
      expect([...withModel.keys()]).toEqual(["name", "description", "developer_instructions", "model"]);
      expect(withModel.get("model")).toBe("gpt-x");
    }
  });

  it("antigravity: the golden render for a role and for a lens adapter", () => {
    expect(renderSubagent("antigravity", ROLE, null)).toBe(
      [
        "---",
        "name: grugops-probe",
        'description: "Probe a planted role. Use when: a test needs one."',
        "tools: [read_file, edit_file, write_file, run_command]",
        "mainAgent: false",
        "subagent: true",
        "---",
        GENERATED_COMMENT,
        "",
        POINTER,
        "",
      ].join("\n"),
    );
    const lens = renderSubagent("antigravity", LENS, null);
    expect(toolItems(lens)).toEqual(["read_file", "run_command"]);
    expect(splitRender(lens).rest).toBe(`${GENERATED_COMMENT}\n\n${LENS_BODY}\n`);
  });

  it("opencode: the golden render for a role and for a lens adapter", () => {
    expect(renderSubagent("opencode", ROLE, null)).toBe(
      [
        "---",
        'description: "Probe a planted role. Use when: a test needs one."',
        "mode: subagent",
        "permissions:",
        "  - action: subagent",
        '    resource: "*"',
        "    effect: deny",
        "  - action: webfetch",
        '    resource: "*"',
        "    effect: deny",
        "  - action: websearch",
        '    resource: "*"',
        "    effect: deny",
        "---",
        GENERATED_COMMENT,
        "",
        POINTER,
        "",
      ].join("\n"),
    );
    const lens = splitRender(renderSubagent("opencode", LENS, null));
    expect(lens.fm.filter((l) => l.startsWith("  - action: "))).toEqual(["  - action: subagent", "  - action: edit"]);
    expect(lens.rest).toBe(`${GENERATED_COMMENT}\n\n${LENS_BODY}\n`);
  });

  it("copilot: the golden render for a role and for a lens adapter", () => {
    expect(renderSubagent("copilot", ROLE, null)).toBe(
      [
        "---",
        "name: grugops-probe",
        'description: "Probe a planted role. Use when: a test needs one."',
        "tools: [read, search, edit, execute]",
        "user-invocable: false",
        "---",
        GENERATED_COMMENT,
        "",
        POINTER,
        "",
      ].join("\n"),
    );
    const lens = renderSubagent("copilot", LENS, null);
    expect(toolItems(lens)).toEqual(["read", "search", "execute", "web"]);
    expect(splitRender(lens).rest).toBe(`${GENERATED_COMMENT}\n\n${LENS_BODY}\n`);
  });

  it("pi: the golden render for a role and for a lens adapter", () => {
    expect(renderSubagent("pi", ROLE, null)).toBe(
      [
        "---",
        "name: grugops-probe",
        'description: "Probe a planted role. Use when: a test needs one."',
        "tools: [read, grep, find, ls, edit, write, bash]",
        "---",
        GENERATED_COMMENT,
        "",
        POINTER,
        "",
      ].join("\n"),
    );
    const lens = renderSubagent("pi", LENS, null);
    expect(toolItems(lens)).toEqual(["read", "grep", "find", "ls", "bash"]);
    expect(splitRender(lens).rest).toBe(`${GENERATED_COMMENT}\n\n${LENS_BODY}\n`);
  });

  it("no host's render grants a spawn: no spawn tool in any tool list, no nesting key, and OpenCode denies subagent", () => {
    const spawnTools = ["agent", "custom-agent", "Task", "subagent", "invoke_subagent", "spawn_agent", "Agent"];
    for (const h of HOSTS) {
      for (const input of [ROLE, LENS]) {
        for (const model of [null, "m-1"]) {
          const text = renderSubagent(h, input, model);
          for (const word of ["invoke_subagent", "allowNestedSubagents", "allowedAgents", "maxSubagentDepth", "custom-agent", "spawn_agent", "multi_agent"]) {
            expect(text.includes(word), `${h} ${input.name}: ${word}`).toBe(false);
          }
          if (h === "codex") continue;
          const items = toolItems(text);
          if (h === "opencode") {
            expect(items, "opencode carries permissions, not a tool list").toBeNull();
            const fm = splitRender(text).fm;
            expect(fm.slice(fm.indexOf("permissions:") + 1, fm.indexOf("permissions:") + 4)).toEqual(["  - action: subagent", '    resource: "*"', "    effect: deny"]);
            expect(fm.filter((l) => l.trim() === "effect: allow"), "no allow rule at all").toEqual([]);
            continue;
          }
          expect(items, `${h} has a tool list`).not.toBeNull();
          for (const t of items!) expect(spawnTools, `${h} ${input.name}: tool ${t}`).not.toContain(t);
        }
      }
    }
  });

  it("every host tool map is documented names only and holds no spawn tool", () => {
    const documented: Record<string, readonly string[]> = {
      antigravity: ["read_file", "edit_file", "write_file", "run_command"],
      copilot: ["read", "search", "edit", "execute", "web"],
      pi: ["read", "grep", "find", "ls", "edit", "write", "bash"],
    };
    for (const [h, shape] of Object.entries(SUBAGENT_SHAPES)) {
      if (shape.tools === null) {
        expect(["codex", "opencode"], `${h} has no tool map`).toContain(h);
        continue;
      }
      const all = Object.values(shape.tools).flat();
      expect([...new Set(all)].sort(), h).toEqual([...documented[h]!].sort());
    }
  });

  it("tomlString round-trips quote, backslash, line break, U+0000 and U+007F, and never emits a raw line break", () => {
    for (const v of ['say "hi"', "a\\b", "one\ntwo\r\n", "nul\u0000", "del\u007f", "tab\tff\fbs\b", "\u0001\u001f", 'x"\ndeveloper_instructions = "pwn', "— plain unicode é"]) {
      const t = tomlString(v);
      expect(/[\u0000-\u001f\u007f]/.test(t), `raw control in ${JSON.stringify(t)}`).toBe(false);
      expect(readToml(`k = ${t}`).get("k")).toBe(v);
    }
    expect(() => tomlString("lone \ud800")).toThrow(/surrogate/);
  });

  it("a Codex render given an injection model value still holds exactly four keys", () => {
    const hostile = 'x"\ndeveloper_instructions = "pwn';
    const text = renderSubagent("codex", ROLE, hostile);
    const keys = readToml(text);
    expect([...keys.keys()]).toEqual(["name", "description", "developer_instructions", "model"]);
    expect(keys.get("model")).toBe(hostile);
    expect(keys.get("developer_instructions")).toBe(POINTER);
    expect(text.split("\n").filter((l) => l !== "")).toHaveLength(5);
  });

  it("a hostile description or model stays one YAML line and adds no key", () => {
    const hostile = 'a"\nname: evil\\';
    for (const h of HOSTS) {
      if (h === "codex") continue;
      const fm = splitRender(renderSubagent(h, { ...ROLE, description: hostile }, hostile)).fm;
      expect(fm.filter((l) => l.startsWith("name:")).length, h).toBe(h === "opencode" ? 0 : 1);
      expect(fm.filter((l) => l.startsWith("description:")), h).toEqual([`description: ${yamlString(hostile)}`]);
      expect(fm.filter((l) => l.startsWith("model:")), h).toEqual([`model: ${yamlString(hostile)}`]);
    }
    expect(yamlString('q"b\\n\n\u0000\u2028')).toBe('"q\\"b\\\\n\\n\\u0000\\u2028"');
  });

  it("antigravity gives a web-only role no tools", () => {
    expect(toolItems(renderSubagent("antigravity", { ...ROLE, capabilities: ["web"] }, null))).toEqual([]);
    expect(toolItems(renderSubagent("pi", { ...ROLE, capabilities: ["web", "admit", "plan"] }, null))).toEqual([]);
  });

  it("no render for any host contains effort, thinking or reasoning", () => {
    for (const h of HOSTS) {
      for (const input of [ROLE, LENS]) {
        for (const model of [null, "m-1"]) {
          const text = renderSubagent(h, input, model).toLowerCase();
          for (const word of ["effort", "thinking", "reasoning"]) expect(text.includes(word), `${h} ${input.name} ${word}`).toBe(false);
        }
      }
    }
  });

  it("every host renders and refuses the coordinator by name", () => {
    for (const h of HOSTS) {
      expect(typeof renderSubagent(h, ROLE, null)).toBe("string");
      expect(() => renderSubagent(h, { ...ROLE, name: "grugops-orchestrator" }, null), h).toThrow(/coordinator/);
    }
  });

  it("the lens line is the Claude adapter's own, and `dynamic` is the consult dynamic slot", () => {
    const gen = readFileSync(join(ROOT, "scripts", "generate-role-adapters.ts"), "utf8");
    const dyn = subagentBody({ ...LENS, lens: CONSULT_DYNAMIC_SLOT }).split("\n\n")[1]!;
    expect(gen.includes(JSON.stringify(dyn)), "the dynamic lens line is word for word the generator's").toBe(true);
    expect(gen.includes("Answer as the ${a.lens} lens: read \\`## Lenses\\` in \\`agent-factory/workflows/19-consult.md\\`."), "the fixed lens line template").toBe(true);
    expect(subagentBody(LENS)).toBe(LENS_BODY);
  });
});

describe("models.hosts (47-06)", () => {
  /** The findings of a refused map; fails the case when the map is accepted. */
  const refused = (raw: unknown): string[] => {
    const r = parseModelsHosts(raw);
    if (r.kind !== "invalid") throw new Error(`expected a refusal for ${JSON.stringify(raw)}`);
    return r.findings;
  };
  const accepted = (raw: unknown): ReadonlyMap<string, ReadonlyMap<string, string>> => {
    const r = parseModelsHosts(raw);
    if (r.kind !== "ok") throw new Error(`expected acceptance, got: ${r.findings.join(" | ")}`);
    return r.hosts;
  };

  it("the host keys are the registry ids other than claude, and the constants are the documented sets", () => {
    expect(modelHostIds()).toEqual(HOST_TOOLS.filter((h) => h.id !== "claude").map((h) => h.id));
    expect(modelHostIds()).not.toContain("claude");
    expect([...MODEL_HOST_ALIASES]).toEqual(["opus", "sonnet", "haiku"]);
    expect([...ANTIGRAVITY_MODEL_VALUES]).toEqual(["inherit", "flash", "pro"]);
    expect(MODEL_HOST_VALUE_RE.source).toBe("^[A-Za-z0-9._/:#@-]{1,100}$");
  });

  it("an absent map is an empty map", () => {
    expect(accepted(undefined).size).toBe(0);
  });

  it("an empty object and an empty host map are accepted", () => {
    expect(accepted({}).size).toBe(0);
    expect(accepted({ copilot: {} }).get("copilot")?.size).toBe(0);
  });

  it("accepts every host with the alias keys and the value alphabet", () => {
    const hosts = accepted({
      codex: { opus: "vendor-model@2026-01", sonnet: "a.b_c/d:e#f-g", haiku: "x" },
      antigravity: { opus: "pro", sonnet: "inherit", haiku: "flash" },
      opencode: { opus: "provider/model#high" },
      copilot: { sonnet: "provider-model" },
      pi: { haiku: "provider/model:tag", opus: "trailing@" },
    });
    expect(hosts.get("codex")?.get("opus")).toBe("vendor-model@2026-01");
    expect(hosts.get("antigravity")?.get("haiku")).toBe("flash");
    expect(hosts.get("opencode")?.get("opus")).toBe("provider/model#high");
    expect(hosts.get("pi")?.get("opus")).toBe("trailing@");
    expect([...hosts.keys()].sort()).toEqual(["antigravity", "codex", "copilot", "opencode", "pi"]);
  });

  it("accepts a value of exactly 100 characters and refuses 101", () => {
    expect(accepted({ codex: { opus: "a".repeat(100) } }).get("codex")?.get("opus")).toHaveLength(100);
    expect(refused({ codex: { opus: "a".repeat(101) } }).join("\n")).toContain("models.hosts.codex.opus");
  });

  for (const [why, raw] of [
    ["null", null],
    ["an array", [{ codex: {} }]],
    ["a string", "codex"],
    ["a number", 3],
  ] as const) {
    it(`refuses models.hosts as ${why}, quoting the host set`, () => {
      const f = refused(raw).join("\n");
      expect(f).toContain("models.hosts must be an object");
      for (const id of modelHostIds()) expect(f).toContain(`"${id}"`);
    });
  }

  it("refuses an unknown host key by name and quotes the allowed hosts", () => {
    const f = refused({ gemini: { opus: "x" } }).join("\n");
    expect(f).toContain('unknown host key "models.hosts.gemini"');
    for (const id of modelHostIds()) expect(f).toContain(`"${id}"`);
  });

  it("refuses claude as a host key and says the Claude dial is models.roles", () => {
    const f = refused({ claude: { opus: "x" } }).join("\n");
    expect(f).toContain('unknown host key "models.hosts.claude"');
    expect(f).toContain("`models.roles`");
  });

  for (const [why, map] of [
    ["null", null],
    ["an array", ["opus"]],
    ["a string", "opus"],
  ] as const) {
    it(`refuses a host value that is ${why}, naming the host and quoting the aliases`, () => {
      const f = refused({ opencode: map }).join("\n");
      expect(f).toContain('"models.hosts.opencode" must be an object');
      for (const a of MODEL_HOST_ALIASES) expect(f).toContain(`"${a}"`);
    });
  }

  it("refuses an unknown alias key by name and quotes the allowed aliases", () => {
    const f = refused({ codex: { fable: "x" } }).join("\n");
    expect(f).toContain('unknown alias key "models.hosts.codex.fable"');
    for (const a of MODEL_HOST_ALIASES) expect(f).toContain(`"${a}"`);
  });

  it("refuses inherit as an alias key, because inherit never maps", () => {
    const f = refused({ pi: { inherit: "x" } }).join("\n");
    expect(f).toContain('unknown alias key "models.hosts.pi.inherit"');
    expect(f).toContain("`inherit` never maps");
  });

  for (const [why, value] of [
    ["a space", "my model"],
    ["a double quote", 'a"b'],
    ["a single quote", "a'b"],
    ["a backslash", "a\\b"],
    ["a line break", "a\nb"],
    ["a non-ASCII letter", "modèle"],
    ["an empty string", ""],
    ["a number", 4],
    ["null", null],
    ["an object", { id: "x" }],
  ] as const) {
    it(`refuses a value holding ${why}, naming the key and the value`, () => {
      const f = refused({ codex: { opus: value } }).join("\n");
      expect(f).toContain('invalid "models.hosts.codex.opus" value');
      expect(f).toContain(JSON.stringify(value));
      expect(f).toContain(". _ / : # @ -");
    });
  }

  it("refuses an Antigravity value outside inherit, flash and pro, quoting the three", () => {
    const f = refused({ antigravity: { opus: "gemini-2.5-pro" } }).join("\n");
    expect(f).toContain('invalid "models.hosts.antigravity.opus" value "gemini-2.5-pro"');
    for (const v of ANTIGRAVITY_MODEL_VALUES) expect(f).toContain(`"${v}"`);
  });

  it("refuses an at-sign followed by a character on every markdown host, which the renderer would refuse, and accepts it on codex", () => {
    for (const host of ["opencode", "copilot", "pi"]) {
      const f = refused({ [host]: { opus: "model@v1" } }).join("\n");
      expect(f).toContain(`invalid "models.hosts.${host}.opus" value "model@v1"`);
      // The same value is refused by the renderer on that host, so the two checks agree.
      expect(() => renderSubagent(host, READ_ONLY, "model@v1")).toThrow(/at-sign/);
    }
    expect(accepted({ codex: { opus: "model@v1" } }).get("codex")?.get("opus")).toBe("model@v1");
  });

  it("reports every finding, not only the first", () => {
    const f = refused({ gemini: {}, codex: { fable: "x", opus: "a b" } });
    expect(f).toHaveLength(3);
  });

  it("every value the grammar accepts renders on its host", () => {
    const hosts = accepted({
      codex: { opus: "vendor-model@2026-01" },
      antigravity: { opus: "pro" },
      opencode: { opus: "provider/model#high" },
      copilot: { opus: "provider-model" },
      pi: { opus: "provider/model:tag" },
    });
    for (const host of modelHostIds()) {
      const model = resolveHostModel(host, "opus", hosts);
      expect(model, host).not.toBeNull();
      expect(renderSubagent(host, READ_ONLY, model)).toContain(model!);
    }
  });

  it("resolveHostModel: inherit, an absent host and an unmapped alias give null; a mapped alias gives its string", () => {
    const hosts = accepted({ opencode: { opus: "provider/model" } });
    expect(resolveHostModel("opencode", "inherit", hosts)).toBeNull();
    expect(resolveHostModel("codex", "opus", hosts)).toBeNull();
    expect(resolveHostModel("opencode", "haiku", hosts)).toBeNull();
    expect(resolveHostModel("opencode", "opus", hosts)).toBe("provider/model");
  });

  it("with no models.hosts at all, every non-Claude host resolves every alias to no model line (D-22)", () => {
    const none = accepted(undefined);
    for (const host of modelHostIds()) {
      for (const alias of ["inherit", ...MODEL_HOST_ALIASES]) expect(resolveHostModel(host, alias, none)).toBeNull();
    }
  });
});

// Plan 47-19 (review WR-01): a wildcard tool token can grant a host's spawn tool, and a Pi role file with no `tools`
// key inherits tools this reader does not read. Both are findings; the reader fails closed on a form it does not read.
describe("hostSpawnFindings: wildcards and Pi's missing tools key (47-19, WR-01)", () => {
  const roleWith = (lines: readonly string[]): string => ["---", "name: x", ...lines, "---", "body", ""].join("\n");

  it('copilot `tools: ["*"]` returns one finding naming the wildcard', () => {
    const f = hostSpawnFindings("copilot", '---\nname: x\ntools: ["*"]\n---\n');
    expect(f).toHaveLength(1);
    expect(f[0]).toContain("wildcard `*`");
  });

  for (const tools of ["tools: [*]", 'tools: ["read", "*"]', "tools: [read*]"]) {
    it(`copilot \`${tools}\` returns one finding naming the wildcard`, () => {
      const f = hostSpawnFindings("copilot", roleWith([tools]));
      expect(f, tools).toHaveLength(1);
      expect(f[0]).toContain("wildcard");
    });
  }

  it("antigravity: a `*` token in tools is a finding naming the wildcard", () => {
    const f = hostSpawnFindings("antigravity", roleWith(["tools: [read_file, *]", "mainAgent: false"]));
    expect(f).toHaveLength(1);
    expect(f[0]).toContain("wildcard `*`");
  });

  it("pi: a `*` token in tools is a finding naming the wildcard", () => {
    const f = hostSpawnFindings("pi", roleWith(["tools: read, *", "allowNestedSubagents: false"]));
    expect(f).toHaveLength(1);
    expect(f[0]).toContain("wildcard `*`");
  });

  it("pi: a role file with no tools key returns a finding that says which tools it inherits is not read", () => {
    const f = hostSpawnFindings("pi", roleWith(["allowNestedSubagents: false"]));
    expect(f).toHaveLength(1);
    expect(f[0]).toContain("it has no `tools` key, so which tools it inherits is not read");
  });

  it("CONTROL: every committed role file on every host still returns []", () => {
    let checked = 0;
    for (const h of HOST_TOOLS) {
      if (h.id === "claude") continue;
      const files = srcHostSubagentFiles(ROOT, h.id);
      expect(files, `${h.id}: the role directory is readable`).not.toBeNull();
      expect(files!.length, `${h.id}: the host set is committed`).toBeGreaterThan(0);
      for (const rel of files!) {
        expect(hostSpawnFindings(h.id, readFileSync(join(ROOT, rel), "utf8")), rel).toEqual([]);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});

// (Plan 49-02, 2026-12-17, BOUND-03, D-05) The bounded-run pointer: one fixed constant, its own last paragraph in every
// role sub-agent body, after the start-here pointer and after the lens line when there is one.
describe("the bounded-run pointer (49-02, BOUND-03)", () => {
  const NON_CLAUDE = HOST_TOOLS.filter((h) => h.id !== "claude").map((h) => h.id);

  it("the typed literal is PROBE_POINTER, which names the protocol section and file", () => {
    expect(PROBE_POINTER).toBe(PROBE);
    expect(PROBE_POINTER).toContain("`## Bounded runs and hand-back`");
    expect(PROBE_POINTER).toContain("`agent-factory/roles/_role-switch-protocol.md`");
  });

  it("a body without a lens and a body with one each carry the pointer exactly once, as the last paragraph", () => {
    for (const [label, input] of [["no lens", READ_ONLY], ["lens", LENS]] as const) {
      const body = subagentBody(input);
      expect(body.split(PROBE).length - 1, `${label}: one pointer`).toBe(1);
      const paras = body.split("\n\n");
      expect(paras[paras.length - 1], `${label}: the pointer is the last paragraph`).toBe(PROBE);
      expect(paras[0], `${label}: the start-here pointer stays first`).toBe(START);
    }
    const lensParas = subagentBody(LENS).split("\n\n");
    expect(lensParas, "lens: start-here, lens line, then the pointer").toHaveLength(3);
    expect(lensParas[1]).toMatch(/^Answer as the risk lens: /);
  });

  it("every host renders the pointer exactly once for a role with tools and for a lens adapter", () => {
    for (const h of NON_CLAUDE) {
      for (const input of [ROLE, LENS, READ_ONLY]) {
        const text = renderSubagent(h, input, null);
        // Codex carries the body in one TOML string, so its paragraph break is the two-character escape.
        const n = h === "codex" ? readToml(text).get("developer_instructions")!.split(PROBE).length - 1 : text.split(PROBE).length - 1;
        expect(n, `${h} ${input.name}`).toBe(1);
      }
    }
  });

  it("every committed role sub-agent file on the five other hosts carries the pointer exactly once", () => {
    let checked = 0;
    for (const h of NON_CLAUDE) {
      const files = srcHostSubagentFiles(ROOT, h);
      expect(files, `${h}: the role directory is readable`).not.toBeNull();
      for (const rel of files!) {
        const text = readFileSync(join(ROOT, rel), "utf8");
        const body = h === "codex" ? readToml(text).get("developer_instructions")! : text;
        expect(body.split(PROBE).length - 1, rel).toBe(1);
        if (h !== "codex") expect(text.trimEnd().endsWith(PROBE), `${rel}: the pointer is the last paragraph`).toBe(true);
        checked += 1;
      }
    }
    expect(checked, "26 role sub-agents on each of five hosts").toBe(130);
  });
});
