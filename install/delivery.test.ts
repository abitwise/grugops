// delivery.test.ts — the one grammar of the `delivery` setting (install/delivery.ts, phase 47.1, plan 47.1-01, DLV-01).
//
// WHAT THIS PROVES.
//   - a config with no `delivery` key reads as absent, which is today's posture (D-11);
//   - `flow: local-main` with an effective human merger (an absent merger counts as human) is refused by one finding
//     that names `delivery.flow`, `local-main` and `delivery.merger` and says how to fix it (D-10);
//   - `flow: local-main` with `merger: agent` reads as ok, with the other keys at their D-10 defaults;
//   - the module imports nothing, so the installer can import it on a host and the validator can import it from
//     scripts/ (install/ never imports scripts/).
// The validator arm that reports these findings is driven in scripts/validate.test.ts, `delivery config arm (47.1-01)`.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect } from "vitest";
import ts from "typescript";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DELIVERY_DEFAULTS, DELIVERY_FLOWS, DELIVERY_KEYS, DELIVERY_MERGERS, parseDeliveryConfig } from "./delivery.js";

/** The findings of an invalid reading; fails the case when the reading is not invalid. */
function findingsOf(config: unknown): readonly string[] {
  const r = parseDeliveryConfig(config);
  expect(r.kind).toBe("invalid");
  return r.kind === "invalid" ? r.findings : [];
}

describe("delivery: the closed grammar and its defaults (D-10, D-11)", () => {
  it("the six keys, the flows and the mergers are the D-10 spellings", () => {
    expect([...DELIVERY_KEYS]).toEqual(["flow", "merger", "review", "merge_style", "push_main", "target"]);
    expect([...DELIVERY_FLOWS]).toEqual(["pr", "local-main"]);
    expect([...DELIVERY_MERGERS]).toEqual(["human", "agent"]);
  });

  it("the defaults are today's posture: pr, human merge, agent review, squash, no push, main", () => {
    expect({ ...DELIVERY_DEFAULTS }).toEqual({
      flow: "pr",
      merger: "human",
      review: "agent",
      merge_style: "squash",
      push_main: false,
      target: "main",
    });
    expect(Object.isFrozen(DELIVERY_DEFAULTS)).toBe(true);
    expect(Object.isFrozen(DELIVERY_KEYS)).toBe(true);
  });

  it("a config with no delivery key reads as absent", () => {
    expect(parseDeliveryConfig({})).toEqual({ kind: "absent" });
    expect(parseDeliveryConfig({ mode: "enterprise", cadence: "kanban" })).toEqual({ kind: "absent" });
  });

  it("a config that is not an object is invalid", () => {
    expect(findingsOf(null)).toEqual(["the config must be a JSON object"]);
    expect(findingsOf([])).toEqual(["the config must be a JSON object"]);
  });
});

describe("delivery: local-main needs an agent merger (D-10)", () => {
  it("flow local-main with no merger is refused by one finding naming delivery.flow, local-main and delivery.merger", () => {
    const findings = findingsOf({ delivery: { flow: "local-main" } });
    expect(findings).toHaveLength(1);
    expect(findings[0]).toBe(
      'delivery.flow "local-main" needs delivery.merger "agent", but delivery.merger is absent, which reads as ' +
        '"human"; with a human merger, local-main is only a manual local merge (D-10). Set delivery.merger to ' +
        '"agent", or set delivery.flow to "pr"',
    );
  });

  it("flow local-main with merger human is refused by the same rule", () => {
    const findings = findingsOf({ delivery: { flow: "local-main", merger: "human" } });
    expect(findings).toHaveLength(1);
    expect(findings[0]).toContain('delivery.flow "local-main" needs delivery.merger "agent"');
    expect(findings[0]).toContain('but delivery.merger is "human"');
    expect(findings[0]).toContain('Set delivery.merger to "agent", or set delivery.flow to "pr"');
  });

  it("flow local-main with merger agent is ok, with the other four keys at their defaults", () => {
    expect(parseDeliveryConfig({ delivery: { flow: "local-main", merger: "agent" } })).toEqual({
      kind: "ok",
      value: { ...DELIVERY_DEFAULTS, flow: "local-main", merger: "agent" },
    });
  });

  it("an empty delivery object is ok and equals the defaults", () => {
    expect(parseDeliveryConfig({ delivery: {} })).toEqual({ kind: "ok", value: { ...DELIVERY_DEFAULTS } });
  });

  it("flow pr with either merger is ok", () => {
    for (const merger of DELIVERY_MERGERS) {
      const r = parseDeliveryConfig({ delivery: { flow: "pr", merger } });
      expect(r.kind).toBe("ok");
    }
  });

  it("an unknown flow or merger is refused by name and the allowed set is quoted back", () => {
    expect(findingsOf({ delivery: { flow: "fast" } })).toEqual([
      'delivery.flow "fast" is not a known flow; the allowed flows are: pr, local-main',
    ]);
    expect(findingsOf({ delivery: { merger: "bot" } })).toEqual([
      'delivery.merger "bot" is not a known merger; the allowed mergers are: human, agent',
    ]);
  });
});

describe("delivery: the module is pure", () => {
  it("the module imports nothing", () => {
    const text = readFileSync(join(import.meta.dirname, "delivery.ts"), "utf8");
    const sf = ts.createSourceFile("delivery.ts", text, ts.ScriptTarget.Latest, true);
    const imports = sf.statements.filter((s) => ts.isImportDeclaration(s) || ts.isImportEqualsDeclaration(s));
    expect(imports.map((s) => s.getText(sf))).toEqual([]);
  });
});
