// version-agreement.ts — the one check that every version text agrees (phase 46, plan 46-07; INST-07,
// D-04 gate 1, D-18).
//
//   node scripts/version-agreement.js [tag]
//     exit 0 — every version text equals package.json `version`, and so does the tag when one is given.
//     exit 1 — one or more of them differ, a source is missing or unreadable, or the tag is not a
//              release tag. Every failure names the source, what it found and the canonical version.
//     exit 2 — more than one argument.
//
// Node stdlib (node:fs + node:path) plus the repository's own install/npx-marker.js, which imports nothing, for
// the one SemVer shape. Zero npm dependencies.
//
// Clear professional voice throughout: this is a release gate.
//
// ---------------------------------------------------------------------------------------------
// WHAT IT COMPARES.
//
// The canonical version is package.json `version`, and it must itself pass NPX_VERSION_SHAPE (the
// SemVer 2.0.0 grammar with no build part since plan 48-04), so a mistyped version such as
// `3.1.0-rc.01` fails here before any tag. Each of these must equal it, as exact strings:
//   - package-lock.json `version` and `packages[""].version`;
//   - agent-factory/VERSION, after exactly one trailing LF is removed (a CRLF line ending is a
//     mismatch, never normalized);
//   - .claude-plugin/plugin.json `version`;
//   - README.md: every `npx grugops@<x>` and `npx.cmd grugops@<x>` (at least one is required), with
//     any npx options between the command and the package (for example `npx -y grugops@<x>`), where
//     the npx pin `<x>` is cut at the first character that cannot continue a version and one
//     sentence-ending `.` is dropped (npxPinOf, review IN-37); and every `abitwise/grugops#v<x>`,
//     where the plugin ref `<x>` runs to the next whitespace, backtick, quote or closing bracket;
//   - install/README.md: the `**Version: `<x>`.**` line (required);
//   - the tag, when one is given: it must match RELEASE_TAG_RE and its version part must equal the
//     canonical version. An empty tag is a tag, and is refused.
//
// WHO RUNS IT. The release workflow (.github/workflows/release.yml, gates job) runs it with the
// pushed tag before anything is staged (D-04 gate 1). The guard test in
// scripts/version-agreement.test.ts runs the same pure function over the committed tree (D-18), so
// a bump that misses one file goes red in ordinary CI before any tag is pushed. There is one
// definition of "the versions agree", not one per caller.
//
// THE COMPARISON IS EXACT. The only trimming is the one trailing LF of VERSION and the npx pin cut
// above (npxPinOf); there is no case folding and no numeric comparison: `3.1.0-rc.01`, `v3.1.0-rc.1`
// and `3.1.0-rc.1\r` are all different from `3.1.0-rc.1`, because npm and the README reader would
// see different strings. The cut means a README pin followed directly by a character that cannot
// continue a version (`npx grugops@3.1.0-rc.2;x`) is read as the version before that character.
// ---------------------------------------------------------------------------------------------

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isEntrypoint } from "./is-entry.js";
import { NPX_VERSION_SHAPE } from "../install/npx-marker.js";

/**
 * A release tag: `vX.Y.Z` or `vX.Y.Z-rc.N`, anchored at both ends, ASCII digits only (no `u` flag, so
 * `\d` is `[0-9]`). The capture is the version the tag names. The release workflow's tag filter
 * (`v[0-9]+.[0-9]+.[0-9]+` and `v[0-9]+.[0-9]+.[0-9]+-rc.[0-9]+`) admits the same names.
 */
export const RELEASE_TAG_RE = /^v(\d+\.\d+\.\d+(?:-rc\.\d+)?)$/;

/**
 * Every `npx grugops@<x>` and `npx.cmd grugops@<x>` in README.md, with any npx options between the
 * command and the package (`npx -y grugops@<x>`, `npx --yes grugops@<x>`), so a pin written that way
 * is compared too.
 */
const NPX_RE = /(?<![\w.-])npx(?:\.cmd)?(?:\s+-\S+)*\s+grugops@([^\s`'")\]}]*)/g;

/** Every `abitwise/grugops#v<x>` ref in README.md (the plugin marketplace pin). */
const PLUGIN_REF_RE = /abitwise\/grugops#v([^\s`'")\]}]*)/g;

/** The install/README.md version line: **Version: `<x>`.** */
const INSTALL_README_VERSION_RE = /\*\*Version: `([^`\n]*)`\.\*\*/g;

/** The repository-relative path of each version source, by its field in VersionSources. */
export const VERSION_SOURCE_PATHS = {
  packageJson: "package.json",
  packageLock: "package-lock.json",
  versionFile: "agent-factory/VERSION",
  pluginJson: ".claude-plugin/plugin.json",
  readme: "README.md",
  installReadme: "install/README.md",
} as const;

/** The raw text of each version source. Nothing is trimmed or normalized when it is read. */
export interface VersionSources {
  packageJson: string;
  packageLock: string;
  versionFile: string;
  pluginJson: string;
  readme: string;
  installReadme: string;
}

/** The outcome of one comparison run: the problems, the canonical version, and how many places were read. */
export interface VersionAgreementReport {
  problems: string[];
  version: string | null;
  places: number;
}

/**
 * Read every version source under `root` as raw UTF-8 text. Throws an Error naming the file when one
 * cannot be read; the CLI reports that as a failure.
 */
export function readVersionSources(root: string): VersionSources {
  const read = (rel: string): string => {
    try {
      return readFileSync(join(root, rel), "utf8");
    } catch (err) {
      throw new Error(`cannot read ${rel}: ${(err as Error).message}`);
    }
  };
  return {
    packageJson: read(VERSION_SOURCE_PATHS.packageJson),
    packageLock: read(VERSION_SOURCE_PATHS.packageLock),
    versionFile: read(VERSION_SOURCE_PATHS.versionFile),
    pluginJson: read(VERSION_SOURCE_PATHS.pluginJson),
    readme: read(VERSION_SOURCE_PATHS.readme),
    installReadme: read(VERSION_SOURCE_PATHS.installReadme),
  };
}

/** JSON.parse that answers null instead of throwing. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** The value at `key` when `value` is a plain object, else undefined. */
function field(value: unknown, key: string): unknown {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)[key]
    : undefined;
}

/** Every capture of a global regex over `text`, in order. */
function captures(re: RegExp, text: string): string[] {
  return [...text.matchAll(re)].map((m) => m[1]);
}

/**
 * The pin an `npx grugops@<x>` capture names. This is the one definition of where an npx grugops pin
 * ends, used by this check and by the docs rule inexactPinFindings in scripts/install-docs.test.ts
 * (reviews IN-37 and WR-17). The pin ends at the first character that cannot continue a version
 * (anything but a letter, digit, `.`, `+` or `-`), and one trailing `.` is dropped as sentence
 * punctuation. A release and a pre-release version end at the same place: `3.1.0.`, `3.1.0.)`,
 * `3.1.0.</code>`, `3.1.0**` and `3.1.0-rc.1!` name `3.1.0` and `3.1.0-rc.1`. A capture that starts
 * with such a character (`^3`, `<v>`) is returned whole, so a finding shows what was written.
 */
export function npxPinOf(capture: string): string {
  const run = /^[0-9A-Za-z.+-]*/.exec(capture)?.[0] ?? "";
  if (run === "") return capture;
  return run.endsWith(".") ? run.slice(0, -1) : run;
}

/**
 * Every npx grugops pin in `text`, in order: each `npx grugops@<x>` or `npx.cmd grugops@<x>` capture
 * (any npx options between) passed through npxPinOf. The version check reads README.md with it and the
 * docs rule inexactPinFindings reads each scanned line with it, so both end a pin in the same place
 * (review WR-17).
 */
export function npxPinsIn(text: string): string[] {
  return captures(NPX_RE, text).map(npxPinOf);
}

/**
 * The full comparison: the problems found, the canonical version (null when package.json gives
 * none) and the number of places a version was read, package.json and the tag included.
 */
export function versionAgreementReport(src: VersionSources, tag?: string): VersionAgreementReport {
  const problems: string[] = [];
  const pkg = parseJson(src.packageJson);
  if (pkg === null) {
    return { problems: ["package.json: not valid JSON, so there is no canonical version"], version: null, places: 0 };
  }
  const version = field(pkg, "version");
  if (typeof version !== "string" || !NPX_VERSION_SHAPE.test(version)) {
    return {
      problems: [`package.json: found version ${JSON.stringify(version ?? null)}, which is not X.Y.Z or X.Y.Z-<pre-release>`],
      version: null,
      places: 0,
    };
  }
  let places = 1;
  const compare = (source: string, found: unknown): void => {
    places += 1;
    if (found !== version) {
      problems.push(`${source}: found ${JSON.stringify(found ?? null)}, expected ${JSON.stringify(version)} (package.json version)`);
    }
  };

  const lock = parseJson(src.packageLock);
  if (lock === null) {
    problems.push(`package-lock.json: not valid JSON, expected version ${JSON.stringify(version)} (package.json version)`);
  } else {
    compare("package-lock.json version", field(lock, "version"));
    compare('package-lock.json packages[""].version', field(field(field(lock, "packages"), ""), "version"));
  }

  const versionText = src.versionFile.endsWith("\n") ? src.versionFile.slice(0, -1) : src.versionFile;
  compare("agent-factory/VERSION", versionText);

  const plugin = parseJson(src.pluginJson);
  if (plugin === null) {
    problems.push(`.claude-plugin/plugin.json: not valid JSON, expected version ${JSON.stringify(version)} (package.json version)`);
  } else {
    compare(".claude-plugin/plugin.json version", field(plugin, "version"));
  }

  const npx = npxPinsIn(src.readme);
  if (npx.length === 0) {
    problems.push(`README.md: found no \`npx grugops@<version>\` line, expected at least one naming ${JSON.stringify(version)} (package.json version)`);
  }
  for (const found of npx) compare("README.md npx grugops@", found);
  for (const found of captures(PLUGIN_REF_RE, src.readme)) compare("README.md abitwise/grugops#v", found);

  const installVersions = captures(INSTALL_README_VERSION_RE, src.installReadme);
  if (installVersions.length === 0) {
    problems.push(`install/README.md: found no \`**Version: \`<version>\`.**\` line, expected one naming ${JSON.stringify(version)} (package.json version)`);
  }
  for (const found of installVersions) compare("install/README.md Version line", found);

  if (tag !== undefined) {
    const m = RELEASE_TAG_RE.exec(tag);
    if (m === null) {
      places += 1;
      problems.push(`tag: found ${JSON.stringify(tag)}, which is not a release tag (vX.Y.Z or vX.Y.Z-rc.N); expected ${JSON.stringify(`v${version}`)}`);
    } else {
      compare("tag", m[1]);
    }
  }
  return { problems, version, places };
}

/**
 * The problems that stop a release, one string each naming the source, what it found and the
 * canonical version. Empty when every version text agrees (and the tag, when given, names that
 * version). Pure: it reads only its arguments.
 */
export function versionAgreementProblems(src: VersionSources, tag?: string): string[] {
  return versionAgreementReport(src, tag).problems;
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.length > 1) {
    process.stderr.write(`usage: node scripts/version-agreement.js [tag]  (got ${args.length} arguments)\n`);
    process.exit(2);
  }
  // CHECK_ROOT override, the truthiness ternary every sibling gate uses: an empty CHECK_ROOT means the
  // script's own repository, never the process CWD.
  const root = process.env.CHECK_ROOT ? process.env.CHECK_ROOT : join(import.meta.dirname, "..");
  let report: VersionAgreementReport;
  try {
    report = versionAgreementReport(readVersionSources(root), args.length === 1 ? args[0] : undefined);
  } catch (err) {
    report = { problems: [(err as Error).message], version: null, places: 0 };
  }
  if (report.problems.length > 0) {
    for (const problem of report.problems) process.stdout.write(`  FAIL ${problem}\n`);
    process.stdout.write("== version agreement: FAIL ==\n");
    process.exit(1);
  }
  process.stdout.write(`PASS version agreement: ${report.version} in ${report.places} places\n`);
  process.exit(0);
}

if (isEntrypoint(import.meta.url)) main();
