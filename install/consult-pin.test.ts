// consult-pin.test.ts — the one CON-07 risk-pin check (install/consult-pin.ts, plan 47-24, GAP-47-15-R07).
//
// WHAT THIS PROVES.
//   - a `risk` pin gives exactly the CON-07 line, byte for byte the line the structure validator printed before the
//     line moved here (the literal below is that line, copied from the 47-15 red-team run M7);
//   - a pin that names `risk` with other lenses, or names it twice, gives the line once;
//   - a pin without `risk`, a pin naming `Risk`, no `lenses`, no `pin`, a non-object `consult`, a non-object `lenses`
//     and a non-array `pin` give nothing (the validator reports a malformed shape; this check does not);
//   - the module imports nothing, so the installer can import it on a host and the embed generator can copy it.
// The binding of CONSULT_PIN_RISK_LENS to scripts/consult-model.ts CONSULT_RISK_LENS is in scripts/validate.test.ts,
// because a test under install/ does not import scripts/.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect } from "vitest";
import ts from "typescript";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CONSULT_PIN_RISK_LENS, consultRiskPinFindings, consultRiskPinLine } from "./consult-pin.js";

const CON07_LINE =
  'consult.lenses.pin names "risk", which can never be pinned: the risk lens joins only when the routing pass says ' +
  "the question calls for it (CON-07)";

describe("consult-pin: the one CON-07 risk-pin check", () => {
  it("the risk lens is `risk` and the line is the validator's CON-07 line", () => {
    expect(CONSULT_PIN_RISK_LENS).toBe("risk");
    expect(consultRiskPinLine()).toBe(CON07_LINE);
  });

  it("a `risk` pin gives exactly the CON-07 line", () => {
    expect(consultRiskPinFindings({ lenses: { pin: ["risk"] } })).toEqual([CON07_LINE]);
    expect(consultRiskPinFindings({ mode: "panel", lenses: { pin: ["risk"] } })).toEqual([CON07_LINE]);
  });

  it("`risk` beside other lenses, or named twice, gives the line once", () => {
    expect(consultRiskPinFindings({ lenses: { pin: ["finance", "risk"] } })).toEqual([CON07_LINE]);
    expect(consultRiskPinFindings({ lenses: { allow: ["customer"], pin: ["risk"] } })).toEqual([CON07_LINE]);
    expect(consultRiskPinFindings({ lenses: { pin: ["risk", "risk"] } })).toEqual([CON07_LINE]);
  });

  it("a pin without `risk`, or naming `Risk`, gives nothing", () => {
    expect(consultRiskPinFindings({ lenses: { pin: ["finance"] } })).toEqual([]);
    expect(consultRiskPinFindings({ lenses: { pin: [] } })).toEqual([]);
    expect(consultRiskPinFindings({ lenses: { pin: ["Risk"] } })).toEqual([]);
    expect(consultRiskPinFindings({ lenses: { allow: ["risk"] } })).toEqual([]);
  });

  it("a malformed shape gives nothing: the validator reports it, this check does not", () => {
    expect(consultRiskPinFindings(undefined)).toEqual([]);
    expect(consultRiskPinFindings(null)).toEqual([]);
    expect(consultRiskPinFindings("risk")).toEqual([]);
    expect(consultRiskPinFindings(["risk"])).toEqual([]);
    expect(consultRiskPinFindings({})).toEqual([]);
    expect(consultRiskPinFindings({ lenses: null })).toEqual([]);
    expect(consultRiskPinFindings({ lenses: ["risk"] })).toEqual([]);
    expect(consultRiskPinFindings({ lenses: { pin: "risk" } })).toEqual([]);
    expect(consultRiskPinFindings({ lenses: { pin: { risk: true } } })).toEqual([]);
  });

  it("the module imports nothing", () => {
    const text = readFileSync(join(import.meta.dirname, "consult-pin.ts"), "utf8");
    const sf = ts.createSourceFile("consult-pin.ts", text, ts.ScriptTarget.Latest, true);
    const imports = sf.statements.filter((s) => ts.isImportDeclaration(s) || ts.isImportEqualsDeclaration(s));
    expect(imports.map((s) => s.getText(sf))).toEqual([]);
  });
});
