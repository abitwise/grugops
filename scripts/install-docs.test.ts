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
// It holds the host setup for each branching model in install/README.md section 5 too (plan 51-10, BRANCH-09): the
// order of the headings, one part per model, the sentences about what the host does not stop, the `--pr-base` flag, and
// the ask rules of `integration-branch` with the spellings that were measured as missed.
//
// The predicates are pure and declared here; this file has no `.js` twin. The drifted plugin name is
// assembled from two parts so that this file does not itself carry the literal.
//
// Clear professional voice: this guards the commands a reader runs.

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DELIVERY_MODELS } from "../install/delivery.js";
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

describe("install/README.md section 5 sets up the host for each branching model (plan 51-10, BRANCH-09)", () => {
  const SETUP = "#### Set up the host for your branching model";
  const lines = read("install/README.md").split("\n");

  /** The one line number of `heading`, 0-based. */
  function at(heading: string): number {
    const found = lines.flatMap((l, i) => (l === heading ? [i] : []));
    expect(found, `install/README.md holds the line ${JSON.stringify(heading)} exactly once`).toHaveLength(1);
    return found[0];
  }
  /** The lines from `heading` to the next heading of its level or a higher one. */
  function part(heading: string): string[] {
    const start = at(heading);
    const level = heading.indexOf(" ");
    const next = lines.findIndex((l, i) => i > start && /^#{1,6} /.test(l) && l.indexOf(" ") <= level);
    return lines.slice(start + 1, next === -1 ? lines.length : next);
  }
  /** The text of a part on one line, so a sentence is found wherever it wraps. */
  const flatPart = (heading: string): string => part(heading).join(" ").replace(/\s+/g, " ");
  const modelHeading = (model: string): string => `##### \`${model}\``;
  const OWNER = "##### When you are the only owner";
  const ASK_RULES = "### (b) Speed bump — Claude Code ask rules (standalone install only)";

  it("the setup part stands after the check and before the ask rules, with one part per delivery model and one for a solo owner", () => {
    expect(at(SETUP)).toBeGreaterThan(at("#### Check it"));
    expect(at(SETUP)).toBeLessThan(at(ASK_RULES));
    expect(DELIVERY_MODELS).toHaveLength(3);
    const headings = part(SETUP).filter((l) => l.startsWith("##### "));
    expect([...headings].sort()).toEqual([...DELIVERY_MODELS.map(modelHeading), OWNER].sort());
  });

  // Plan 51-22 (2026-12-28, 51 D-25): the branch without a setting, and a new clone under the model.
  it("51-CR-01: the `github-flow` part says which branch to protect, also when `delivery.target` is not set", () => {
    expect(flatPart(modelHeading("github-flow"))).toContain(
      "Protect the branch your pull requests target with the branch checklist above. It is `delivery.target`. " +
        // Re-pinned 2026-12-29, plan 51-27 (51-W-2, 51 D-28): "where no local `main` exists" left out the `main` on the host.
        "Without that key it is `main`, or your default branch where your repository has no `main`.",
    );
  });

  it("51-W-2: the `github-flow` part names `main` first, and the default branch only for a repository without one", () => {
    const text = flatPart(modelHeading("github-flow"));
    expect(text.split("default branch")).toHaveLength(2);
    expect(text).toContain("it is `main`, or your default branch where your repository has no `main`.");
    expect(text).not.toContain("no local `main`");
  });

  it("51-WR-03: the guide says that a new clone has no local integration branch, and that the agent makes it", () => {
    expect(flatPart(modelHeading("integration-branch"))).toContain(
      "**The clone.** A new clone has no local integration branch yet. " +
        "The agent makes it from the one on the host before its first ticket, and you do nothing for it. " +
        "Let the agent work in a clone that holds the base branch.",
    );
  });

  it("no line of the setup part is a checkbox, so the drift test of the host check still compares the two floor lists", () => {
    expect(part(SETUP).filter((l) => /^\s*- \[[ x]\]/.test(l))).toEqual([]);
  });

  it("the setup part says that a person sets up the host and grugops only reads it", () => {
    expect(flatPart(SETUP)).toContain("You set up the host yourself; grugops only reads it.");
  });

  it("protection without a required pull request is named as fitting trunk and not integration-branch (51 D-03)", () => {
    expect(flatPart(modelHeading("trunk"))).toContain(
      "Protection without a required pull request fits `trunk` only. It is not enough for `integration-branch`.",
    );
  });

  it("the integration-branch list names what the base needs before the first push (51 D-01, D-05)", () => {
    const items = part(modelHeading("integration-branch"))
      .join("\n")
      .replace(/\n {2,}/g, " ")
      .split("\n")
      .filter((l) => l.startsWith("- "));
    expect(items).toEqual([
      "- a pull request is required before merging;",
      "- force pushes are blocked;",
      "- deletions are restricted;",
      "- the account the agent works under cannot bypass any of these;",
      '- merge commits are allowed, in the repository setting "Allow merge commits" and in every pull request rule that limits the merge methods;',
      '- "Require linear history" is off, in rulesets and in classic branch protection;',
      "- a merge queue, when there is one, merges with a merge commit.",
    ]);
  });

  it("the integration-branch part covers an existing branch, the clone and its fetch, squash merges and auto-merge", () => {
    const text = flatPart(modelHeading("integration-branch"));
    // 51 D-12, D-19: an existing branch is fast-forwarded, or a person merges the base into it.
    expect(text).toContain("the agent fast-forwards it");
    expect(text).toContain("you run the commands the agent prints");
    // RES-1: the clone holds the base branch, and is fetched after the configuration was merged.
    expect(text).toContain("`git clone --single-branch`");
    expect(text).toContain("`git remote set-branches --add <remote> <pr_base>`");
    expect(text).toContain("run `git fetch <remote>` in every clone an agent works in");
    expect(text).toContain("This is a known limit.");
    // R-51-02, R-51-08: the one read that is left in such a clone, and what stays open.
    expect(text).toContain("So right before an agent merges a pull request itself, it fetches the branch the pull request goes into.");
    expect(text).toContain("The rest of the gap stays: until the clone knows the base, tickets land by the old setting and without the check of the base.");
    // 51 D-05, D-10: merge commits only, and no commit of the host on the batch branch.
    expect(text).toContain("Merge the batch with a merge commit, never with squash or rebase.");
    expect(text).toContain('"Update branch"');
    // T-51-51: auto-merge can merge a batch that nobody read, and a merge queue goes around the setting.
    expect(text).toContain('Leave "Allow auto-merge" off');
    expect(text).toContain('"Merge when ready"');
  });

  it("R-51-03: the integration-branch part names the two Actions settings, says that a workflow file can ask for more, and claims no effect that was not seen", () => {
    const text = flatPart(modelHeading("integration-branch"));
    expect(text).toContain("**GitHub Actions.** The agent pushes landed tickets before you read the batch, and something that a ticket brought can run at that push.");
    expect(text).toContain("the check of the base says nothing about that token");
    expect(text).toContain("Whether such a run can approve or merge a batch in your repository is `UNKNOWN - verify`.");
    expect(text).toContain("the default permissions of `GITHUB_TOKEN`: keep the restricted choice, which can only read");
    expect(text).toContain('"Allow GitHub Actions to create and approve pull requests": leave it off');
    expect(text).toContain("a workflow file can ask for more permissions than the default");
    expect(text).toContain("managing-github-actions-settings-for-a-repository");
  });

  // 2026-12-27, plan 51-16: a named human ruled that a human merges such a ticket (51-14-RULINGS.md, R-51-52). The sentence
  // about `review: manual`, the way to see the file before that ruling, went out with it.
  it("R-51-52: the owner merges each ticket that changes a CI file, and the guide says which change the agent does not find", () => {
    const text = flatPart(modelHeading("integration-branch"));
    const start = text.indexOf("**GitHub Actions.**");
    expect(start).toBeGreaterThan(-1);
    let last = start;
    for (const sentence of [
      "So under this model you merge every ticket that changes a CI file yourself, after the agent's gate and its Security/NFR review.",
      "In the local flow the agent gives you one command, and pushes only after you ran it.",
      "A ticket with its own pull request is pushed only after you saw the list of these files and said so, and you merge it on the host.",
      "The agent finds such a ticket by its paths, `.github` and any other path your CI runs from.",
      "It does not find a changed script that an existing CI file calls, such as one in `package.json`.",
      "That script can run at the push, before you read the batch.",
      "Keep the two Actions settings strict for that case.",
    ]) {
      const next = text.indexOf(sentence, last);
      expect(next, `the paragraph does not say "${sentence}" after the sentence before it`).toBeGreaterThan(last);
      last = next;
    }
    expect(text).not.toContain("land only after a Security/NFR review. An agent does that review.");
  });

  it("R-51-01: the guide says which direct push to the base the host refuses, and that the push of an open batch's commits was not tried on a host", () => {
    // A named human changed the wording of 51 D-15 on 2026-12-27 (51-14-RULINGS.md, R-51-01).
    const text = flatPart(modelHeading("integration-branch"));
    const start = text.indexOf("**A direct push to the base.**");
    expect(start).toBeGreaterThan(-1);
    const paragraph = text.slice(start, text.indexOf(" **", start + 30));
    expect(paragraph).toContain("GitHub documents that a change of such a branch has to belong to a pull request, so it refuses a push that belongs to none.");
    expect(paragraph).toContain('"The pull request doesn\'t necessarily have to be approved, but it must be opened."');
    expect(paragraph).toContain("While a batch pull request with 0 required approvals is open, its commits do belong to one.");
    expect(paragraph).toContain("Whether the host then takes a direct push of those commits to `pr_base` is `UNKNOWN - verify`");
    expect(paragraph).toContain("No grugops text gives an agent leave for such a push.");
    expect(paragraph).toContain("not a security boundary");
  });

  it("R-51-01: no sentence of the guide or the commit convention says that the host refuses every push to the base", () => {
    const guide = read("install/README.md").replace(/\s+/g, " ");
    const convention = read("agent-factory/_commit-convention.md").replace(/\s+/g, " ");
    for (const old of [
      "because every change to it then needs one",
      "the host still refuses a push to a base that requires a pull request",
      "What stops a push to the base is the pull request requirement on the git host",
      "refuse a direct push",
    ]) {
      expect(guide, old).not.toContain(old);
      expect(convention, old).not.toContain(old);
    }
    expect(flatPart(modelHeading("trunk"))).toContain("because every change to it then has to belong to one, and this work does not");
    expect(flatPart(modelHeading("integration-branch"))).toContain(
      "In a clone with this gap the host still refuses a push to `pr_base` that belongs to no pull request.",
    );
    expect(flatPart(ASK_RULES)).toContain(
      "The pull request requirement on the git host refuses a push to the base that belongs to no pull request. " +
        "For a push of the commits of an open batch with 0 required approvals, the host's answer is `UNKNOWN - verify`",
    );
    expect(convention).toContain(
      "Whether a host also refuses a direct push of the commits of an open pull request that needs no approval is `UNKNOWN - verify`, and no grugops text gives an agent leave for one.",
    );
  });

  it("R-51-13: the guide says to open no pull request from the integration branch, and what a merge of one can delete", () => {
    const text = flatPart(modelHeading("integration-branch"));
    let last = -1;
    for (const sentence of [
      "**No pull request from the integration branch.** Open none yourself, because it changes with every ticket that lands.",
      "While one is open, the agent opens no batch and asks you to close it.",
      "When the repository deletes head branches after a merge, such a merge can also delete the integration branch.",
      'The setting is "Automatically delete head branches"',
    ]) {
      const next = text.indexOf(sentence, last + 1);
      expect(next, `the part does not say "${sentence}" after the sentence before it`).toBeGreaterThan(last);
      last = next;
    }
  });

  it("R-51-11: the guide says that the daily sweep reports auto-merge on an open batch", () => {
    expect(flatPart(modelHeading("integration-branch"))).toContain(
      "to stop when it finds it on. The daily sweep reports it when it is on for an open batch.",
    );
  });

  it("R-51-24: the guide names a clone made with `--depth` beside `--single-branch`, and the command that completes it", () => {
    const text = flatPart(modelHeading("integration-branch"));
    expect(text).toContain("`git clone --single-branch` leaves the base out. So does one made with `git clone --depth`, which leaves out the older history too.");
    expect(text).toContain("and then `git fetch <remote>`. After `--depth`, run `git fetch --unshallow <remote>` as well.");
  });

  it("R-51-44: the guide says not to resolve a conflict on the pull request's page, and what to ask the agent for", () => {
    expect(flatPart(modelHeading("integration-branch"))).toContain(
      "The same goes for resolving a conflict on the pull request's page: ask the agent for a ticket that brings the base in, and then tell it to move the batch.",
    );
  });

  /** Fails unless `text` holds every sentence, each one after the sentence before it. */
  function inOrder(text: string, sentences: readonly string[]): void {
    let last = -1;
    for (const sentence of sentences) {
      const next = text.indexOf(sentence, last + 1);
      expect(next, `the text does not say "${sentence}" after the sentence before it`).toBeGreaterThan(last);
      last = next;
    }
  }

  // Plan 51-25 (2026-12-28): two parts of the guide that no test read (51-VALIDATION.md, "Open Gaps"). Both texts were right before
  // these cases stood here, so each case was run once with its sentence taken out of the guide, and it failed (51-GAP-FIXES.md).
  it("BRANCH-09: the github-flow part names the protected branch, and status checks when an agent merges", () => {
    inOrder(flatPart(modelHeading("github-flow")), [
      "Protect the branch your pull requests target with the branch checklist above.",
      "When an agent merges (`delivery.merger: agent`), also require status checks on that branch",
      "With the approval lines of the checklist, such a merge also waits for a person's approval.",
    ]);
  });

  it("BRANCH-09: the ask-rule part says that force pushes and pushes that name the base still prompt", () => {
    inOrder(flatPart(ASK_RULES), ["Claude Code then asks before a force push", "before a push that names `delivery.pr_base`"]);
  });

  // Plan 51-25 (2026-12-28): the ask rules follow the setting, so the files of the installer travel with it.
  it("51-WR-04: \"The order\" puts the installer on the branch of the configuration, and its files into the one pull request that you merge", () => {
    const text = flatPart(modelHeading("integration-branch"));
    const start = text.indexOf("**The order.**");
    expect(start).toBeGreaterThan(-1);
    inOrder(text.slice(start, text.indexOf("When you already have that branch,", start)), [
      "Then you protect `pr_base`.",
      "Then comes the configuration, on a branch of its own.",
      "When you use Claude Code, run the installer again on that branch, because the ask rules follow the setting.",
      // Re-pinned 2026-12-29, plan 51-28 (51-WR-06): the installer's record stays out of the commit.
      "The agent commits what the installer changed, such as `.claude/settings.json`, together with the configuration.",
      "You merge both into `pr_base`, through one pull request.",
      "No ticket lands a change of the ask rules later.",
      "After that merge the agent cuts the integration branch from `pr_base` and pushes it.",
    ]);
  });

  // Plan 51-28 (2026-12-29): the record holds the paths of one machine. The git behavior is in scripts/integration-branch-git.test.ts.
  it("51-WR-06: \"The order\" leaves the installer's record out, the part on the marker names the ignore line, `git rm --cached` and what other clones do, and the changelog says the same", () => {
    const order = flatPart(modelHeading("integration-branch"));
    inOrder(order.slice(order.indexOf("**The order.**")), [
      "The agent commits what the installer changed, such as `.claude/settings.json`, together with the configuration.",
      "It leaves `.grugops/install.json` out, and adds an ignore rule for it where git has none.",
      "You merge both into `pr_base`, through one pull request.",
    ]);
    const guide = lines.join(" ").replace(/\s+/g, " ");
    const marker = guide.slice(guide.indexOf("**Keep `.grugops/install.json` out of git.**"));
    inOrder(marker.slice(0, marker.indexOf("The marker is removed only when")), [
      "Install writes no ignore rule for it.",
      // Re-pinned 2026-12-30, plan 51-31 (51-WR-12): the setup adds the line after every answer, and one sentence says who takes a
      // tracked file out.
      "adds the line `.grugops/install.json` to `.gitignore`, whatever you answer there.",
      "When git tracks the file already,",
      "run `git rm --cached .grugops/install.json`,",
      "Another clone then loses the tracked copy with its next pull, so run the installer there again.",
      "When git refuses that pull because the file changed there, move the file aside, pull, and put it back.",
    ]);
    inOrder(read("CHANGELOG.md").replace(/\s+/g, " "), [
      "Under `integration-branch` the files the installer changes for the setting go into the same pull request as the setting, but never `.grugops/install.json`: it holds the paths of your machine, and setup lets git ignore it, whatever the answer is.",
    ]);
  });

  // Plan 51-31 (2026-12-30; WR-12): the ignore line after every answer. That only one answer takes a tracked file out is a planner's
  // reading (PA-25). It is open.
  it("51-WR-12: the guide says that the setup adds the ignore line whatever the answer is, what to do in an older project, and how a person takes a tracked file out under another model, and the changelog names the one setting that does it", () => {
    const guide = lines.join(" ").replace(/\s+/g, " ");
    const marker = guide.slice(guide.indexOf("**Keep `.grugops/install.json` out of git.**"));
    inOrder(marker.slice(0, marker.indexOf("The marker is removed only when")), [
      "Install writes no ignore rule for it.",
      "The setup that an agent runs (Workflow 00 or 01) adds the line `.grugops/install.json` to `.gitignore`, whatever you answer there.",
      "In a project that was set up before that, add it yourself.",
      "When git tracks the file already, the setup takes it out under `integration-branch` only.",
      "Otherwise do it yourself while no ticket is open: on the branch that tickets land on, run `git rm --cached .grugops/install.json`, add the line and commit both.",
      "When that branch takes only pull requests, move the file out of the folder before you switch back to it, and put it back after the pull.",
      "Another clone then loses the tracked copy with its next pull, so run the installer there again.",
    ]);
    inOrder(read("CHANGELOG.md").replace(/\s+/g, " "), [
      "setup lets git ignore it, whatever the answer is.",
      "A copy that git tracks already is taken out of git with the `integration-branch` setting only.",
      "When an existing `develop` still holds that file,",
    ]);
  });

  // Plan 51-30 (2026-12-30; G-51-04): an older branch can still track that file. The git behavior is in scripts/integration-branch-git.test.ts.
  it("51-WR-11: the guide says what an older branch does to your `.grugops/install.json` and how to open one, \"The order\" names the new folder and the older commits, and the changelog says that yours stays", () => {
    const guide = lines.join(" ").replace(/\s+/g, " ");
    const marker = guide.slice(guide.indexOf("**Keep `.grugops/install.json` out of git.**"));
    inOrder(marker.slice(0, marker.indexOf("The marker is removed only when")), [
      "When git refuses that pull because the file changed there, move the file aside, pull, and put it back.",
      "An older branch can still track the file.",
      "Git then replaces yours without a word when you check that branch out, and deletes it when you leave.",
      "So open such a branch in a folder of its own, with `git worktree add <folder> <branch>`.",
    ]);
    const order = flatPart(modelHeading("integration-branch"));
    inOrder(order.slice(order.indexOf("**The order.**"), order.indexOf("**A direct push to the base.**")), [
      "When you already have that branch, the agent fast-forwards it to `pr_base`.",
      "An agent never runs that merge.",
      "When that branch still tracks `.grugops/install.json`, you run the commands in a new folder, and one of them takes the file out of the branch.",
      "Its older commits keep the paths.",
      "The same can come up when you later change the model or a branch name, or loosen a rule.",
    ]);
    inOrder(read("CHANGELOG.md").replace(/\s+/g, " "), [
      // Re-pinned 2026-12-30, plan 51-31 (51-WR-12): "whatever the answer is" follows, and a sentence on a tracked copy.
      "it holds the paths of your machine, and setup lets git ignore it, whatever the answer is.",
      "When an existing `develop` still holds that file, setup moves the branch without a checkout, so yours stays, and a human takes the file out of the branch.",
    ]);
  });

  // Plan 51-19 (2026-12-27): four claims that promised more than the host or the rules hold. A named human ruled that they are
  // fixed (51-14-RULINGS.md).
  it("R-51-14: right after the list of the base, the guide says that the check speaks for the login of `gh`, and that git can push with another key", () => {
    inOrder(flatPart(modelHeading("integration-branch")), [
      "- a merge queue, when there is one, merges with a merge commit.",
      "The check asks the host with the login of `gh`.",
      "Git can push with another identity, such as an SSH key or a deploy key.",
      "The check does not see that one, so keep every key and account that the machine can push with off the bypass list.",
      "GitHub describes the rules in",
    ]);
  });

  it("R-51-15: the guide asks for a rule against force pushes and deletions on the agent's branches, and says why and what stays behind", () => {
    const text = flatPart(modelHeading("integration-branch"));
    inOrder(text, [
      "require no pull request and no status check there.",
      "Add a rule for both that blocks force pushes and restricts deletions.",
      "Without it, `git push --mirror` deletes an open batch branch that the agent's clone has no local branch for, and no ask rule matches that command.",
      "With it, a merged batch branch stays on the host until you remove it yourself.",
    ]);
    // The list of the base holds these two rules as well, so the part must not say that none of the list belongs there.
    expect(text).not.toContain("Do not put these rules on the integration branch");
    expect(text).not.toContain("is a good extra");
  });

  it("R-51-16: the opening of section 5 and the solo-owner part say that an agent on an administrator account can switch the rule off", () => {
    const section = flatPart("## 5. Safety: where each rule is enforced (please read this in plain English)");
    const opening = section.slice(0, section.indexOf("### (a) Hard floor"));
    expect(opening).toContain(
      "Only the first one holds whatever command an agent types, and only as long as the account the agent works under cannot change the rules there.",
    );
    expect(section).not.toContain("Only the first one holds whatever command an agent types.");
    inOrder(flatPart(OWNER), [
      "**The host then does not prevent an agent that works under your account from merging that pull request.**",
      "Your account is also an administrator of the repository.",
      "So an agent that works under it can change or delete the rule itself, for example through `gh api`.",
      "The check reads who may bypass a rule, not who may edit it, and no ask rule matches such a call.",
      "Only an account without that right, as described below, closes this.",
      "No grugops text gives an agent leave for such a change.",
      "To have the host hold that merge, the agent needs an identity of its own",
    ]);
  });

  it("R-51-42: the ask-rule part names three spellings of a merge that no rule matches, and says that this was not measured", () => {
    const text = flatPart(ASK_RULES);
    inOrder(text, [
      "They match the usual spellings of `gh pr merge`, so an agent's merge of a ticket's own pull request prompts too.",
      "They do not match a full path to `gh`, a merge inside `sh -c`, or a merge through `gh api`.",
      "This is read from the patterns and was not measured.",
      "The push rules miss unusual spellings.",
    ]);
    expect(text).not.toContain("They match every `gh pr merge`");
  });

  it("the solo-owner part says what the host does not stop (51 D-02, D-04; threat T-51-50)", () => {
    const text = flatPart(OWNER);
    expect(text).toContain("GitHub does not let the author of a pull request approve it");
    expect(text).toContain("set the required approvals to 0");
    expect(text).toContain(
      "**The host then does not prevent an agent that works under your account from merging that pull request.**",
    );
    expect(text).toContain("the branch line reads `unprotected`");
    expect(text).toContain("the `integration-base` line can still read `met`");
  });

  it("a GitHub App is an option with its condition, marked UNKNOWN - verify in its own paragraph (threat T-51-52)", () => {
    const paragraphs = part(OWNER).join("\n").split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " "));
    const app = paragraphs.filter((p) => p.includes("GitHub App"));
    expect(app).toHaveLength(1);
    expect(app[0]).toContain("`UNKNOWN - verify`");
    expect(app[0]).toContain("no login, key or credential helper of yours");
  });

  it("every link of the setup part goes to docs.github.com", () => {
    const links = [...part(SETUP).join("\n").matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((l) => !l.startsWith("https://docs.github.com/en/"))).toEqual([]);
  });

  it("the check documents --pr-base with its three line forms, its report and its missing value", () => {
    const text = flatPart("#### Check it");
    expect(part("#### Check it")).toContain("node tools/grugops/host-protection.js --pr-base <name>");
    for (const line of ["met`", "not met — <reasons>`", "UNKNOWN - verify — <reasons>`"]) {
      expect(text).toContain(`\`integration-base <name>: ${line}`);
    }
    expect(text).toContain("`— report only:");
    expect(text).toContain("missing or could not be read");
    expect(text).toContain("`--pr-base` does not change how the exit code is counted");
    expect(text).toContain("(an unknown argument, or `--branch`, `--env`, `--pr-base` or `--gh-script` with no value)");
  });

  it("the ask-rule part says which rules integration-branch writes, and that the gh pr merge rules stay (51 D-15, D-16)", () => {
    const text = flatPart(ASK_RULES);
    expect(text).toContain("Under the other settings, `delivery.merger: agent` drops the `gh pr merge` rules");
    expect(text).toContain("The `gh pr merge` rules stay, although `delivery.merger` is `agent`");
    expect(text).toContain("Ordinary pushes of the integration branch and of a batch branch do not prompt.");
  });

  it("the ask-rule part lists the six spellings measured as missed, no more and no fewer (threat T-51-53)", () => {
    // The six `known miss` rows of 51-ASK-RULE-EVIDENCE.md for the base `main`. They are written out here, because
    // the record moves when the milestone is archived.
    const list = part(ASK_RULES);
    const intro = list.findIndex((l) => l.endsWith("these pushes matched no rule and ran:"));
    expect(intro).toBeGreaterThan(-1);
    const items: string[] = [];
    for (const l of list.slice(intro + 2)) {
      if (!l.startsWith("- ")) break;
      items.push(l.match(/`[^`]+`/)?.[0] ?? l);
    }
    expect(items).toEqual([
      "`git push -uf origin develop`",
      "`git push --mirror origin`",
      "`git push`",
      "`git push origin develop:heads/main`",
      "`git push origin develop:MAIN`",
      "`sh -c 'git push origin main'`",
    ]);
    expect(list.join(" ")).toContain("51-ASK-RULE-EVIDENCE.md");
  });

  it("the ask-rule part says that a switch leaves the old broad push rules, and what a person does about them", () => {
    const text = flatPart(ASK_RULES);
    expect(text).toContain("reports them as `left`");
    expect(text).toContain("every push keeps prompting until you delete them");
    for (const rule of ["`Bash(git push *)`", "`Bash(git * push *)`", "`Bash(git * push)`"]) expect(text).toContain(rule);
  });

  it("the prose part says who merges into the protected base under integration-branch", () => {
    expect(flatPart("### (c) Prose — the role and workflow rules")).toContain(
      "Under `delivery.model: integration-branch` agents land work on the integration branch, and only a human merges the pull request into `delivery.pr_base`.",
    );
  });
});
