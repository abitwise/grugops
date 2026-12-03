// host-subagents.test.ts — the per-host role sub-agent renderer (phase 47, plan 47-05; HOST-01, HOST-02; D-20, D-21,
// D-23, D-30, D-33; T-47-11, T-47-12, T-47-13).
//
// The renderer is pure, so every case calls it directly on a planted role adapter: no generated file is written in
// plan 47-05, and the committed host adapter sets land once in plan 47-14.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect } from "vitest";
import { HOST_TOOLS, KIT_ROUTE } from "../install/host-tools.js";
import {
  GENERATED_COMMENT,
  SUBAGENT_SHAPES,
  renderSubagent,
  subagentBody,
  subagentFileRel,
  subagentShapeProblem,
  type SubagentInput,
} from "./host-subagents.js";

/** A planted read-only role: it can read and run shell, never edit or reach the web. */
const READ_ONLY: SubagentInput = {
  name: "grugops-probe",
  description: "Probe a planted role. Use when: a test needs one.",
  roleFile: "probe.md",
  lens: null,
  capabilities: ["read", "shell"],
};

const POINTER = "Read `agent-factory/roles/probe.md` now and act as that role. " + KIT_ROUTE;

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
    expect(subagentShapeProblem({ ...SUBAGENT_SHAPES, claude: { file: "<name>.md" } }, HOST_TOOLS)).toMatch(/claude.*extra/);
  });
});
