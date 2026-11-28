// install/node-floor.test.ts — the one Node floor (phase 46, plan 46-04, D-16, INST-03).
//
// Pins the refusal sentence and the version comparison of install/node-floor.ts, and the structure that makes the
// floor run first: `import "./node-floor.js";` is the first import statement of the three entries (install.ts,
// uninstall.ts, grugops.ts) and of their committed .js, and the floor module and the launcher use no syntax newer than
// Node 14 parses. The real old-Node proof (Node 16, 18 and 20 in docker) is recorded in 46-04-SUMMARY.md and run by
// the CI node-floor job (plan 46-06); this suite runs on Node 22+ only.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { nodeFloorProblem, NODE_FLOOR_MAJOR } from "./node-floor.js";

const INSTALL_DIR = import.meta.dirname;
const ENTRIES = ["install", "uninstall", "grugops"] as const;
const FLOOR_IMPORT = 'import "./node-floor.js";';
const NEWER_SYNTAX = ["??=", "||=", "&&=", "static {"];

/** The first line of `text` that starts an import statement (shebang and comment lines are not import lines). */
function firstImportLine(text: string): string | undefined {
  return text.split("\n").find((l) => /^import\b/.test(l));
}

describe("nodeFloorProblem", () => {
  it("refuses Node 18 with the exact sentence", () => {
    expect(nodeFloorProblem("18.20.8")).toBe(
      "grugops needs Node.js 22 or later; this is Node.js 18.20.8. Install Node.js 22 or later and run the command again. Nothing was written.",
    );
  });

  it("compares the numeric major version", () => {
    expect(NODE_FLOOR_MAJOR).toBe(22);
    expect(nodeFloorProblem("21.99.0")).toMatch(/^grugops needs Node\.js 22 or later; this is Node\.js 21\.99\.0\./);
    expect(nodeFloorProblem("22.0.0")).toBeNull();
    expect(nodeFloorProblem("24.11.1")).toBeNull();
    expect(nodeFloorProblem("22.0.0-nightly20250101")).toBeNull();
  });

  it("fails closed on an empty or unparseable version", () => {
    expect(nodeFloorProblem("")).toBe(
      "grugops needs Node.js 22 or later; this is Node.js unknown. Install Node.js 22 or later and run the command again. Nothing was written.",
    );
    expect(nodeFloorProblem("abc")).toMatch(/^grugops needs Node\.js 22 or later; this is Node\.js abc\./);
  });
});

describe("the floor runs first in every entry (D-16)", () => {
  for (const entry of ENTRIES) {
    for (const ext of ["ts", "js"] as const) {
      it(`the first import statement of install/${entry}.${ext} is the floor import`, () => {
        const text = readFileSync(join(INSTALL_DIR, `${entry}.${ext}`), "utf8");
        expect(firstImportLine(text)).toBe(FLOOR_IMPORT);
      });
    }
  }

  for (const file of ["node-floor.ts", "node-floor.js", "grugops.ts", "grugops.js"]) {
    it(`install/${file} uses no syntax newer than Node 14 parses`, () => {
      const text = readFileSync(join(INSTALL_DIR, file), "utf8");
      for (const token of NEWER_SYNTAX) expect(text.includes(token), `${file} contains ${token}`).toBe(false);
    });
  }

  it("install/grugops.js has exactly one static import line", () => {
    const text = readFileSync(join(INSTALL_DIR, "grugops.js"), "utf8");
    expect(text.split("\n").filter((l) => /^import\b/.test(l))).toEqual([FLOOR_IMPORT]);
  });

  it("node install/node-floor.js on the current Node exits 0 and prints nothing", () => {
    const r = spawnSync(process.execPath, [join(INSTALL_DIR, "node-floor.js")], { encoding: "utf8" });
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("");
    expect(r.stderr).toBe("");
  });
});
