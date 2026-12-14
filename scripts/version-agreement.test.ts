// version-agreement.test.ts — the cases of the one version agreement check (phase 46, plan 46-07;
// INST-07, D-04 gate 1, D-18).
//
// Fixture cases, plus the real-tree case plan 46-09 added when it moved every version text to
// 3.1.0-rc.1 (D-18): the committed tree must agree with itself and with the tag `v<package.json
// version>`, so a later bump that misses one file goes red in ordinary CI before any tag is pushed.
// The pure function is imported from the committed `.js`; the CLI is run by spawning that `.js` over
// a CHECK_ROOT folder.
//
// Clear professional voice: this is a release gate.

import { afterAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import {
  RELEASE_TAG_RE,
  VERSION_SOURCE_PATHS,
  npxPinOf,
  npxPinsIn,
  readVersionSources,
  versionAgreementProblems,
  type VersionSources,
} from "./version-agreement.js";

const ROOT = join(import.meta.dirname, "..");
const REPO_ROOT = ROOT;
const GATE_JS = join(ROOT, "scripts", "version-agreement.js");

const tmpDirs: string[] = [];
afterAll(() => {
  for (const d of tmpDirs) rmSync(d, { recursive: true, force: true });
});

/** An agreeing set of sources at `v`, shaped like the real files. */
function fixture(v = "3.1.0-rc.1"): VersionSources {
  return {
    packageJson: `${JSON.stringify({ name: "grugops", version: v, license: "MIT" }, null, 2)}\n`,
    packageLock: `${JSON.stringify({ name: "grugops", version: v, lockfileVersion: 3, packages: { "": { name: "grugops", version: v } } }, null, 2)}\n`,
    versionFile: `${v}\n`,
    pluginJson: `${JSON.stringify({ name: "grugops", version: v }, null, 2)}\n`,
    readme: [
      "# grugops",
      "",
      "```sh",
      `npx grugops@${v} --claude`,
      "```",
      "",
      `On Windows PowerShell 5.1: \`npx.cmd grugops@${v} --claude\`.`,
      "",
      `Claude Code plugin: \`/plugin marketplace add abitwise/grugops#v${v}\``,
      "",
    ].join("\n"),
    installReadme: `# Install\n\n**Version: \`${v}\`.** This is the canonical value.\n`,
  };
}

describe("versionAgreementProblems over fixtures", () => {
  it("an agreeing fixture gives no problem, with and without its tag", () => {
    expect(versionAgreementProblems(fixture())).toEqual([]);
    expect(versionAgreementProblems(fixture(), "v3.1.0-rc.1")).toEqual([]);
    expect(versionAgreementProblems(fixture("3.1.0"), "v3.1.0")).toEqual([]);
  });

  const changedAlone: Array<[string, (s: VersionSources) => VersionSources, string]> = [
    ["package-lock.json version", (s) => ({ ...s, packageLock: s.packageLock.replace('"version": "3.1.0-rc.1",\n  "lockfileVersion"', '"version": "3.1.0-rc.0",\n  "lockfileVersion"') }), "package-lock.json version"],
    ['package-lock.json packages[""]', (s) => ({ ...s, packageLock: s.packageLock.replace(/("": \{\s*"name": "grugops",\s*"version": )"3\.1\.0-rc\.1"/, '$1"3.1.0-rc.0"') }), 'package-lock.json packages[""].version'],
    ["agent-factory/VERSION", (s) => ({ ...s, versionFile: "3.1.0-rc.0\n" }), "agent-factory/VERSION"],
    [".claude-plugin/plugin.json", (s) => ({ ...s, pluginJson: s.pluginJson.replace("3.1.0-rc.1", "3.0.0") }), ".claude-plugin/plugin.json version"],
    ["README.md npx line", (s) => ({ ...s, readme: s.readme.replace("npx grugops@3.1.0-rc.1", "npx grugops@3.1.0-rc.0") }), "README.md npx grugops@"],
    ["README.md npx.cmd line", (s) => ({ ...s, readme: s.readme.replace("npx.cmd grugops@3.1.0-rc.1", "npx.cmd grugops@3.1.0-rc.0") }), "README.md npx grugops@"],
    ["README.md plugin ref", (s) => ({ ...s, readme: s.readme.replace("#v3.1.0-rc.1", "#v3.1.0-rc.2") }), "README.md abitwise/grugops#v"],
    ["install/README.md version line", (s) => ({ ...s, installReadme: s.installReadme.replace("3.1.0-rc.1", "3.0.0") }), "install/README.md Version line"],
  ];
  for (const [name, change, source] of changedAlone) {
    it(`${name} changed alone gives exactly one problem naming it`, () => {
      const changed = change(fixture());
      expect(changed, `${name}: the fixture really changed`).not.toEqual(fixture());
      const problems = versionAgreementProblems(changed);
      expect(problems).toHaveLength(1);
      expect(problems[0].startsWith(`${source}: found `), problems[0]).toBe(true);
      expect(problems[0]).toContain('expected "3.1.0-rc.1" (package.json version)');
    });
  }

  it("package.json changed alone makes every other source a problem, each naming the new canonical version", () => {
    const s = fixture();
    const problems = versionAgreementProblems({ ...s, packageJson: s.packageJson.replace("3.1.0-rc.1", "3.1.0-rc.2") });
    expect(problems.length).toBe(8);
    for (const p of problems) expect(p).toContain('expected "3.1.0-rc.2" (package.json version)');
  });

  it("package.json without a usable version is one problem, named, and nothing is compared with it", () => {
    for (const bad of ["{", JSON.stringify({ name: "grugops" }), JSON.stringify({ version: "v3.1.0" }), JSON.stringify({ version: "" })]) {
      const problems = versionAgreementProblems({ ...fixture(), packageJson: bad });
      expect(problems, bad).toHaveLength(1);
      expect(problems[0].startsWith("package.json: "), problems[0]).toBe(true);
    }
  });

  it("VERSION with a CRLF line ending is a problem (exactly one trailing LF is removed, nothing else)", () => {
    const problems = versionAgreementProblems({ ...fixture(), versionFile: "3.1.0-rc.1\r\n" });
    expect(problems).toEqual(['agent-factory/VERSION: found "3.1.0-rc.1\\r", expected "3.1.0-rc.1" (package.json version)']);
    expect(versionAgreementProblems({ ...fixture(), versionFile: "3.1.0-rc.1\n\n" })).toHaveLength(1);
    expect(versionAgreementProblems({ ...fixture(), versionFile: "3.1.0-rc.1" })).toEqual([]);
  });

  it("a README with no npx line is a problem", () => {
    const readme = "# grugops\n\nClone the repository and run the installer.\n";
    const problems = versionAgreementProblems({ ...fixture(), readme });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("README.md: found no `npx grugops@<version>` line");
  });

  it("a README line `npx grugops@3.1.0-rc.01` is a problem (leading zero, exact string equality)", () => {
    const s = fixture();
    const problems = versionAgreementProblems({ ...s, readme: s.readme.replace("npx grugops@3.1.0-rc.1", "npx grugops@3.1.0-rc.01") });
    expect(problems).toEqual(['README.md npx grugops@: found "3.1.0-rc.01", expected "3.1.0-rc.1" (package.json version)']);
  });

  it("a plugin ref `#v3.1.0-rc.2` is a problem", () => {
    const s = fixture();
    const problems = versionAgreementProblems({ ...s, readme: s.readme.replace("#v3.1.0-rc.1", "#v3.1.0-rc.2") });
    expect(problems).toEqual(['README.md abitwise/grugops#v: found "3.1.0-rc.2", expected "3.1.0-rc.1" (package.json version)']);
  });

  it("a README capture stops at whitespace, a backtick, a quote or a closing bracket", () => {
    const v = "3.1.0-rc.1";
    for (const tail of [" --claude", "`", "'", '"', ")", "]", "}", "\n"]) {
      const readme = `x npx grugops@${v}${tail} y [ref](abitwise/grugops#v${v}${tail}`;
      expect(versionAgreementProblems({ ...fixture(), readme }), JSON.stringify(tail)).toEqual([]);
    }
  });

  const staleWithOptions: Array<[string, string]> = [
    ["npx grugops@3.1.0-rc.1", "npx -y grugops@3.0.0"],
    ["npx grugops@3.1.0-rc.1", "npx --yes grugops@3.0.0"],
    ["npx.cmd grugops@3.1.0-rc.1", "npx.cmd -y grugops@3.0.0"],
  ];
  for (const [from, to] of staleWithOptions) {
    it(`a README line \`${to}\` is compared and gives one problem (review IN-07)`, () => {
      const s = fixture();
      const readme = s.readme.replace(from, to);
      expect(readme, "PREMISE: the fixture really changed").not.toBe(s.readme);
      expect(versionAgreementProblems({ ...s, readme })).toEqual([
        'README.md npx grugops@: found "3.0.0", expected "3.1.0-rc.1" (package.json version)',
      ]);
    });
  }

  it("an exact README pin that ends a sentence or sits next to markup gives no problem, as in the docs rule (review IN-37)", () => {
    const v = "3.1.0-rc.1";
    for (const line of [`run npx grugops@${v}.`, `<code>npx grugops@${v}</code>`, `**npx grugops@${v}**`, `npx grugops@${v}!`]) {
      const readme = `# grugops\n\n${line}\n`;
      expect(versionAgreementProblems({ ...fixture(), readme }), line).toEqual([]);
    }
  });

  it("a stale README pin that ends a sentence is reported without the period, and a range is reported as written (review IN-37)", () => {
    const stale = versionAgreementProblems({ ...fixture(), readme: "# grugops\n\nrun npx grugops@3.0.0.\n" });
    expect(stale).toEqual(['README.md npx grugops@: found "3.0.0", expected "3.1.0-rc.1" (package.json version)']);
    const range = versionAgreementProblems({ ...fixture(), readme: "# grugops\n\nnpx grugops@^3 --claude\n" });
    expect(range).toEqual(['README.md npx grugops@: found "^3", expected "3.1.0-rc.1" (package.json version)']);
  });

  it("an exact release-version README pin that ends a sentence or sits next to markup gives no problem, as in the docs rule (review WR-17)", () => {
    for (const line of ["(run npx grugops@3.1.0.)", "run npx grugops@3.1.0.**", "run npx grugops@3.1.0.,", "<code>npx grugops@3.1.0.</code>"]) {
      const readme = `# grugops\n\n${line}\n`;
      expect(versionAgreementProblems({ ...fixture("3.1.0"), readme }), line).toEqual([]);
    }
  });

  it("a pre-release README pin followed by two periods keeps one of them, the same pin the docs rule reads (review WR-17)", () => {
    const problems = versionAgreementProblems({ ...fixture(), readme: "# grugops\n\nrun npx grugops@3.1.0-rc.1..\n" });
    expect(problems).toEqual(['README.md npx grugops@: found "3.1.0-rc.1.", expected "3.1.0-rc.1" (package.json version)']);
  });

  it("npxPinOf and npxPinsIn are exported, the one definition of where a pin ends (review WR-17)", () => {
    expect(npxPinOf("3.1.0.")).toBe("3.1.0");
    expect(npxPinOf("<v>")).toBe("<v>");
    expect(npxPinsIn("(run npx grugops@3.1.0.)")).toEqual(["3.1.0"]);
  });

  it("a README whose only npx line is `npx --yes grugops@3.1.0-rc.1 --claude` gives no problem (review IN-07)", () => {
    const readme = "# grugops\n\n`npx --yes grugops@3.1.0-rc.1 --claude`\n";
    expect(versionAgreementProblems({ ...fixture(), readme })).toEqual([]);
  });

  it("an install/README.md with no version line is a problem", () => {
    const problems = versionAgreementProblems({ ...fixture(), installReadme: "# Install\n\nVersion 3.1.0-rc.1.\n" });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("install/README.md: found no");
  });

  it("each malformed or mismatched tag gives one problem naming it, including the empty tag", () => {
    for (const tag of ["", "v3.1", "3.1.0-rc.1", "v3.1.0-beta.1", "v3.1.0-rc.2", "v3.1.0-rc.01", "v3.1.0-rc.1\n", " v3.1.0-rc.1"]) {
      const problems = versionAgreementProblems(fixture(), tag);
      expect(problems, JSON.stringify(tag)).toHaveLength(1);
      expect(problems[0].startsWith(`tag: found ${JSON.stringify(tag === "v3.1.0-rc.2" || tag === "v3.1.0-rc.01" ? tag.slice(1) : tag)}`), problems[0]).toBe(true);
    }
    expect(versionAgreementProblems(fixture(), "v3.1.0-rc.1")).toEqual([]);
  });

  it("RELEASE_TAG_RE admits exactly vX.Y.Z and vX.Y.Z-rc.N and captures the version", () => {
    expect(RELEASE_TAG_RE.exec("v3.1.0-rc.1")?.[1]).toBe("3.1.0-rc.1");
    expect(RELEASE_TAG_RE.exec("v3.1.0")?.[1]).toBe("3.1.0");
    for (const bad of ["", "v3.1", "v3.0", "3.1.0", "v3.1.0-beta.1", "v3.1.0-rc", "v3.1.0-rc.1-x", "v3.1.0\n", "v\u0663.1.0"]) {
      expect(RELEASE_TAG_RE.test(bad), JSON.stringify(bad)).toBe(false);
    }
  });
});

describe("the CLI over a CHECK_ROOT fixture folder", () => {
  function plant(src: VersionSources): string {
    const d = mkdtempSync(join(tmpdir(), "version-agreement-"));
    tmpDirs.push(d);
    for (const [key, rel] of Object.entries(VERSION_SOURCE_PATHS)) {
      const file = join(d, rel);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, src[key as keyof VersionSources]);
    }
    return d;
  }
  const run = (root: string, args: string[]) =>
    spawnSync(process.execPath, [GATE_JS, ...args], { encoding: "utf8", env: { ...process.env, CHECK_ROOT: root } });

  it("exits 0 with the PASS line over an agreeing folder and its tag", () => {
    const r = run(plant(fixture()), ["v3.1.0-rc.1"]);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toBe("PASS version agreement: 3.1.0-rc.1 in 10 places\n");
  });

  it("exits 1 with FAIL lines over a folder that disagrees, and over an empty tag", () => {
    const s = fixture();
    const r = run(plant({ ...s, versionFile: "3.0.0\n" }), []);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain('  FAIL agent-factory/VERSION: found "3.0.0"');
    expect(r.stdout.trimEnd().endsWith("== version agreement: FAIL ==")).toBe(true);
    const empty = run(plant(s), [""]);
    expect(empty.status, empty.stdout + empty.stderr).toBe(1);
    expect(empty.stdout).toContain('  FAIL tag: found ""');
  });

  it("exits 1 naming the file when a source is missing", () => {
    const d = plant(fixture());
    rmSync(join(d, "agent-factory", "VERSION"));
    const r = run(d, []);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stdout).toContain("  FAIL cannot read agent-factory/VERSION");
  });

  it("exits 2 with two arguments", () => {
    const r = run(plant(fixture()), ["v3.1.0-rc.1", "extra"]);
    expect(r.status, r.stdout + r.stderr).toBe(2);
  });
});

describe("the committed tree (plan 46-09, D-18)", () => {
  it("every version text in this checkout agrees, with no tag and with the tag v<package.json version>", () => {
    const version = (JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as { version: string }).version;
    expect(typeof version, "PREMISE: package.json carries a version string").toBe("string");
    expect(versionAgreementProblems(readVersionSources(REPO_ROOT))).toEqual([]);
    expect(versionAgreementProblems(readVersionSources(REPO_ROOT), `v${version}`)).toEqual([]);
  });

  it("the committed tree gives a problem for any other tag, so the real-tree case is not vacuous", () => {
    const problems = versionAgreementProblems(readVersionSources(REPO_ROOT), "v0.0.1");
    expect(problems).toHaveLength(1);
    expect(problems[0].startsWith('tag: found "0.0.1"'), problems[0]).toBe(true);
  });
});
