// install-docs.test.ts — the docs guard for the install commands (phase 46, plan 46-09; S-03, INST-09,
// DOC-01, threat T-46-29).
//
// Every install command a reader can copy must be pinned to a version, so a published docs page never
// runs whatever happens to be newest on npm. The guard fails on five shapes:
//   - a global npm install (`npm i -g`, `npm i --global`, `npm install -g`, `npm install --global`);
//   - the `latest` tag on the package (`grugops` followed by `@latest`);
//   - an unpinned npx command (`npx grugops` or `npx.cmd grugops` not followed directly by `@`);
//   - the drifted plugin name: the plugin `grug` at the `grugops` marketplace, written with an `@`;
//   - an inexact npx pin: an npx command for the package whose pin is not an exact version or the
//     `<version>` placeholder (`npx grugops@next`, `npx grugops@3`, `npx grugops@^3`, `npx grugops@3.1`).
// It scans README.md, install/README.md, CLAUDE.md, CONTRIBUTING.md and every page shippedDocs()
// derives from the kit source, so a new shipped page is covered without editing this file.
//
// It also holds the D-20 upgrade story in place: README.md, docs/usage.md and docs/how-it-works.md
// each name `install --migrate`; the two shipped pages link the pre-v3 page by its full repository
// URL (it is a checkout-only page, so a relative link would break in an installed kit home); README.md
// links it relatively.
//
// The predicates are pure and declared here; this file has no `.js` twin. The drifted plugin name is
// assembled from two parts so that this file does not itself carry the literal.
//
// Clear professional voice: this guards the commands a reader runs.

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { shippedDocs } from "../install/kit-source.js";
import { NPX_VERSION_SHAPE } from "../install/npx-marker.js";
import { npxPinsIn } from "./version-agreement.js";

const REPO_ROOT = join(import.meta.dirname, "..");

/** The drifted plugin name, assembled so this file does not carry it as one literal. */
const DRIFTED_PLUGIN = ["grug", "grugops"].join("@");

/** The full repository URL of the pre-v3 page, the form a shipped page must use. */
const PRE_V3_URL = "https://github.com/abitwise/grugops/blob/main/docs/pre-v3-state-layout.md";

/**
 * A pin that is the `<version>` placeholder: `<version>` followed by the end of the pin, one `.` that
 * ends it, or a character that cannot continue a version (not a digit, letter, `.`, `+` or `-`). The
 * placeholder thus ends in the same place as a version does in npxPinOf (review WR-20).
 */
const PLACEHOLDER_PIN_RE = /^<version>(?:$|\.$|[^0-9A-Za-z.+-])/;

/** The pages the guard scans that are not shipped docs: the repository's own entry pages. */
const ENTRY_PAGES = ["README.md", "install/README.md", "CLAUDE.md", "CONTRIBUTING.md"];

/** The 1-based numbers of the lines of `text` on which `re` matches. */
function linesMatching(text: string, re: RegExp): number[] {
  const out: number[] = [];
  text.split("\n").forEach((line, i) => {
    if (re.test(line)) out.push(i + 1);
  });
  return out;
}

/**
 * Lines that show a global npm install: `npm i` or `npm install` with `-g` or `--global` anywhere after
 * it on the line, so `npm install grugops -g` counts as well as `npm i -g grugops`.
 */
export function globalInstallFindings(text: string): number[] {
  return linesMatching(text, /(?<![\w.-])npm\s+(?:i|install)(?![\w-])[^\n]*?\s(?:-g|--global)(?![\w-])/);
}

/** Lines that name the package at the `latest` tag. */
export function latestFindings(text: string): number[] {
  return linesMatching(text, /(?<![\w.-])grugops@latest(?![\w.-])/);
}

/**
 * Lines with an npx command for the package that is not pinned: `npx grugops` or `npx.cmd grugops`, with
 * any npx options between (`npx -y grugops`), not followed directly by `@`.
 */
export function unpinnedNpxFindings(text: string): number[] {
  return linesMatching(text, /(?<![\w.-])npx(?:\.cmd)?(?:\s+-\S+)*\s+grugops(?![@\w-])/);
}

/**
 * Lines with an npx command for the package whose pin is not an exact version (`X.Y.Z` or
 * `X.Y.Z-<pre-release>`, as NPX_VERSION_SHAPE in install/npx-marker.ts defines it) or the `<version>`
 * placeholder: a tag (`@next`), a range (`@^3`, `@~3.1.0`), a partial version (`@3`, `@3.1`), a build
 * part (`@3.1.0+build`) or any other placeholder (`@<v>`). Scoped to npx commands, with any npx options
 * between, like the unpinned rule. The pin is read by npxPinsIn from scripts/version-agreement.ts, the
 * same function the version check uses, so both end a pin in the same place for release and
 * pre-release versions (review WR-17): `@3.1.0.)`, `@3.1.0.</code>` and `**@3.1.0**` are exact, and
 * `@3.1.0.5` is not. The `<version>` placeholder ends where a version ends (PLACEHOLDER_PIN_RE, review
 * WR-20): at the end of the pin, at one sentence-ending `.`, or at any character that cannot continue a
 * version, so `<version>.`, `<version>**` and `<version></code>` are the placeholder and `<version>.5`
 * and `<version>x` are not.
 */
export function inexactPinFindings(text: string): number[] {
  const out: number[] = [];
  text.split("\n").forEach((line, i) => {
    const inexact = npxPinsIn(line).some((pin) => !PLACEHOLDER_PIN_RE.test(pin) && !NPX_VERSION_SHAPE.test(pin));
    if (inexact) out.push(i + 1);
  });
  return out;
}

/** Lines that name the drifted plugin: `grug` at the `grugops` marketplace, written with an `@`. */
export function driftedPluginFindings(text: string): number[] {
  return linesMatching(text, new RegExp(`(?<![\\w.-])${DRIFTED_PLUGIN}(?![\\w-])`));
}

/** Every finding of the five predicates in `text`, one string each naming the rule and the line. */
function commandFindings(text: string): string[] {
  const rules: Array<[string, (t: string) => number[]]> = [
    ["global npm install", globalInstallFindings],
    ["latest tag", latestFindings],
    ["unpinned npx", unpinnedNpxFindings],
    ["drifted plugin name", driftedPluginFindings],
    ["inexact npx pin", inexactPinFindings],
  ];
  return rules.flatMap(([name, rule]) => rule(text).map((line) => `${name} at line ${line}`));
}

/** The three pages the upgrade story lives on. */
interface MigratePages {
  readme: string;
  usage: string;
  howItWorks: string;
}

/** What is missing from the upgrade story, one string each naming the page and the missing text. */
function migrateDocsProblems(pages: MigratePages): string[] {
  const problems: string[] = [];
  const need = (page: string, text: string, wanted: string): void => {
    if (!text.includes(wanted)) problems.push(`${page}: lacks ${JSON.stringify(wanted)}`);
  };
  need("README.md", pages.readme, "install --migrate");
  need("docs/usage.md", pages.usage, "install --migrate");
  need("docs/how-it-works.md", pages.howItWorks, "install --migrate");
  need("docs/usage.md", pages.usage, PRE_V3_URL);
  need("docs/how-it-works.md", pages.howItWorks, PRE_V3_URL);
  need("README.md", pages.readme, "](docs/pre-v3-state-layout.md)");
  return problems;
}

const read = (rel: string): string => readFileSync(join(REPO_ROOT, ...rel.split("/")), "utf8");

describe("the five command predicates on planted lines", () => {
  const fires: Array<[string, (t: string) => number[], string]> = [
    ["globalInstallFindings", globalInstallFindings, "npm i -g grugops"],
    ["globalInstallFindings", globalInstallFindings, "npm i --global grugops"],
    ["globalInstallFindings", globalInstallFindings, "npm install -g grugops"],
    ["globalInstallFindings", globalInstallFindings, "npm install --global grugops"],
    ["globalInstallFindings", globalInstallFindings, "npm install grugops -g"],
    ["latestFindings", latestFindings, "npx grugops@latest --claude"],
    ["unpinnedNpxFindings", unpinnedNpxFindings, "npx grugops --claude"],
    ["unpinnedNpxFindings", unpinnedNpxFindings, "npx.cmd grugops --claude"],
    ["unpinnedNpxFindings", unpinnedNpxFindings, "run `npx grugops` in the repository"],
    ["unpinnedNpxFindings", unpinnedNpxFindings, "npx -y grugops --claude"],
    ["unpinnedNpxFindings", unpinnedNpxFindings, "npx  grugops --claude"],
    ["unpinnedNpxFindings", unpinnedNpxFindings, "then run npx grugops."],
    ["driftedPluginFindings", driftedPluginFindings, `/plugin install ${DRIFTED_PLUGIN}`],
    ["inexactPinFindings", inexactPinFindings, "npx grugops@next --claude"],
    ["inexactPinFindings", inexactPinFindings, "npx grugops@3 --claude"],
    ["inexactPinFindings", inexactPinFindings, "npx grugops@^3 --claude"],
    ["inexactPinFindings", inexactPinFindings, "npx -y grugops@next"],
    ["inexactPinFindings", inexactPinFindings, "npx --yes grugops@3.1 --claude"],
    ["inexactPinFindings", inexactPinFindings, "npx.cmd grugops@~3.1.0 --claude"],
    ["inexactPinFindings", inexactPinFindings, "npx grugops@<v> --claude"],
    ["inexactPinFindings", inexactPinFindings, "npx grugops@3.1.0.5 --claude"],
    ["inexactPinFindings", inexactPinFindings, "npx grugops@3.1.0+build --claude"],
    ["inexactPinFindings", inexactPinFindings, "npx grugops@3.1.0-. --claude"],
    // The placeholder followed by a character that continues a version is not the placeholder (review WR-20).
    ["inexactPinFindings", inexactPinFindings, "npx grugops@<version>.5"],
    ["inexactPinFindings", inexactPinFindings, "npx grugops@<version>x"],
  ];
  for (const [name, rule, line] of fires) {
    it(`${name} fires on ${JSON.stringify(line)}, and names its line`, () => {
      expect(rule(line)).toEqual([1]);
      expect(rule(`# heading\n\n${line}\n`)).toEqual([3]);
    });
  }

  const quiet = [
    "npx grugops@3.1.0-rc.1 --claude",
    "npx.cmd grugops@3.1.0-rc.1 --claude",
    "npx grugops@<version> --migrate",
    "npx grugops@3.1.0-rc.1 uninstall --claude",
    "/plugin install grugops@grugops",
    "A global npm install of grugops is unsupported; none uses the `latest` tag.",
    "npm install",
    "npm ci",
    "npm install --save-dev typescript",
    "npx -y grugops@3.1.0-rc.1 --claude",
    "npx grugops-other --claude",
    "npx --yes grugops@3.1.0-rc.1 --claude",
    "run `npx grugops@3.1.0-rc.1`.",
    "npm view grugops@3",
    // An exact pin next to markup or punctuation is still exact (review IN-37).
    "<code>npx grugops@3.1.0-rc.1</code>",
    "**npx grugops@3.1.0-rc.1**",
    "npx grugops@3.1.0-rc.1!",
    "run npx grugops@3.1.0-rc.1.",
    // A release version ends in the same place as a pre-release version (review WR-17).
    "(run npx grugops@3.1.0.)",
    "run npx grugops@3.1.0.**",
    "run npx grugops@3.1.0.,",
    "<code>npx grugops@3.1.0.</code>",
    "run npx grugops@3.1.0.",
    "**npx grugops@3.1.0**",
    // The placeholder ends where a version ends: at a sentence-ending `.`, markup or punctuation (review WR-20).
    "run npx grugops@<version>.",
    "**npx grugops@<version>**",
    "<code>npx grugops@<version></code>",
    "npx grugops@<version>, then",
  ];
  for (const line of quiet) {
    it(`every predicate stays quiet on ${JSON.stringify(line)}`, () => {
      expect(commandFindings(line)).toEqual([]);
    });
  }
});

describe("an npx command pinned to anything but an exact version or <version> is a finding (review IN-07)", () => {
  const loose = [
    "npx grugops@next --claude",
    "npx -y grugops@3 --claude",
    "npx grugops@^3 --claude",
    "npx.cmd grugops@3.1 --claude",
    "npx --yes grugops@next",
    "npx grugops@<v> --claude",
  ];
  for (const line of loose) {
    it(`${JSON.stringify(line)} is one inexact npx pin finding`, () => {
      expect(commandFindings(line)).toEqual(["inexact npx pin at line 1"]);
    });
  }
});

describe("the docs rule and the version check end a pin in the same place (review WR-17)", () => {
  // Each line with the pins npxPinsIn must read from it and whether the docs rule flags it, both written
  // out by hand, so the expectation is not computed with the expression under test (review IN-45).
  const table: Array<[string, string[], boolean]> = [
    ["(run npx grugops@3.1.0.)", ["3.1.0"], false],
    ["run npx grugops@3.1.0.**", ["3.1.0"], false],
    ["run npx grugops@3.1.0.,", ["3.1.0"], false],
    ["<code>npx grugops@3.1.0.</code>", ["3.1.0"], false],
    ["run npx grugops@3.1.0-rc.1.", ["3.1.0-rc.1"], false],
    // The pin `3.1.0-rc.1.` ends in an empty pre-release identifier, so it is no longer a version since
    // NPX_VERSION_SHAPE follows the SemVer grammar (review IN-43, fixed in plan 48-04). The docs rule flags
    // the line and the version check reports the same pin.
    ["run npx grugops@3.1.0-rc.1..", ["3.1.0-rc.1."], true],
    ["npx grugops@3.1.0-. --claude", ["3.1.0-"], true],
    ["npx grugops@<version> --migrate", ["<version>"], false],
  ];
  for (const [line, pins, inexact] of table) {
    it(`${JSON.stringify(line)} reads as ${JSON.stringify(pins)}, and the docs rule ${inexact ? "flags" : "is quiet on"} it`, () => {
      expect(npxPinsIn(line)).toEqual(pins);
      expect(inexactPinFindings(line)).toEqual(inexact ? [1] : []);
    });
  }
});

describe("the real docs (S-03, INST-09)", () => {
  const docs = shippedDocs(REPO_ROOT);

  it("shippedDocs derives a non-empty page list from this checkout", () => {
    expect(docs, "shippedDocs returned null: the docs walk failed, so the scan set is unknown").not.toBeNull();
    expect((docs ?? []).length).toBeGreaterThan(0);
    expect(docs).toContain("docs/usage.md");
    expect(docs).toContain("docs/how-it-works.md");
  });

  it("no scanned page shows a global install, the latest tag, an unpinned npx command, the drifted plugin name or an inexact npx pin", () => {
    expect(docs, "shippedDocs returned null").not.toBeNull();
    const pages = [...ENTRY_PAGES, ...(docs ?? [])];
    const findings = pages.flatMap((rel) => commandFindings(read(rel)).map((f) => `${rel}: ${f}`));
    expect(findings).toEqual([]);
  });

  it("README.md, install/README.md and CLAUDE.md name the plugin grugops@grugops", () => {
    for (const rel of ["README.md", "install/README.md", "CLAUDE.md"]) {
      expect(read(rel).includes("grugops@grugops"), rel).toBe(true);
    }
  });

  it("README.md has an npx.cmd grugops@ line for Windows PowerShell 5.1", () => {
    expect(linesMatching(read("README.md"), /npx\.cmd grugops@/).length).toBeGreaterThan(0);
  });
});

describe("install/README.md names one canonical version and records the npx failure-path exception (review IN-11, IN-08)", () => {
  /** install/README.md lower-cased, backticks removed, whitespace runs collapsed to one space. */
  const flat = (): string => read("install/README.md").toLowerCase().replace(/`/g, "").replace(/\s+/g, " ");

  it("names the version in package.json as canonical, and not agent-factory/VERSION", () => {
    const text = flat();
    expect(text).toContain("the version in package.json (the npm package grugops) is canonical");
    expect(text).not.toContain("agent-factory/version is canonical");
  });

  it("records that a failure message about the package's own files may name npm's cache, and no printed command does", () => {
    const text = flat();
    expect(text).toContain("which under npx is a folder in npm's cache");
    expect(text).toContain("this is an accepted exception");
    expect(text).toContain("no printed command names an npm cache path");
    expect(text).not.toContain("no npm cache path is printed");
  });
});

describe("the upgrade story names install --migrate (D-20, DOC-01)", () => {
  const real = (): MigratePages => ({
    readme: read("README.md"),
    usage: read("docs/usage.md"),
    howItWorks: read("docs/how-it-works.md"),
  });

  it("the real README.md, docs/usage.md and docs/how-it-works.md have every part", () => {
    expect(migrateDocsProblems(real())).toEqual([]);
  });

  it("removing install --migrate from a copy of docs/usage.md makes the check fail, naming the page", () => {
    const pages = real();
    const usage = pages.usage.split("install --migrate").join("the migration");
    expect(usage, "PREMISE: the copy really changed").not.toBe(pages.usage);
    expect(migrateDocsProblems({ ...pages, usage })).toEqual(['docs/usage.md: lacks "install --migrate"']);
  });

  it("removing install --migrate from README.md or docs/how-it-works.md makes the check fail, naming the page", () => {
    const pages = real();
    const readme = pages.readme.split("install --migrate").join("the migration");
    const howItWorks = pages.howItWorks.split("install --migrate").join("the migration");
    expect(migrateDocsProblems({ ...pages, readme })).toEqual(['README.md: lacks "install --migrate"']);
    expect(migrateDocsProblems({ ...pages, howItWorks })).toEqual(['docs/how-it-works.md: lacks "install --migrate"']);
  });

  it("a shipped page that links the pre-v3 page relatively instead of by its full URL makes the check fail", () => {
    const pages = real();
    const usage = pages.usage.split(PRE_V3_URL).join("pre-v3-state-layout.md");
    const howItWorks = pages.howItWorks.split(PRE_V3_URL).join("pre-v3-state-layout.md");
    expect(migrateDocsProblems({ ...pages, usage })).toEqual([`docs/usage.md: lacks ${JSON.stringify(PRE_V3_URL)}`]);
    expect(migrateDocsProblems({ ...pages, howItWorks })).toEqual([`docs/how-it-works.md: lacks ${JSON.stringify(PRE_V3_URL)}`]);
  });

  it("README.md without its relative link to the pre-v3 page makes the check fail", () => {
    const pages = real();
    const readme = pages.readme.split("](docs/pre-v3-state-layout.md)").join("]");
    expect(migrateDocsProblems({ ...pages, readme })).toEqual(['README.md: lacks "](docs/pre-v3-state-layout.md)"']);
  });

  it("empty pages are missing every part", () => {
    expect(migrateDocsProblems({ readme: "", usage: "", howItWorks: "" })).toHaveLength(6);
  });
});
