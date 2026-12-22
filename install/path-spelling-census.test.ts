// path-spelling-census.test.ts — a TypeScript-AST census of every site in the installer sources that
// spells or compares a recorded path (plan 34-11 Task 3, D-19, defect class WIN-1;
// .planning/phases/34-model-effort-dial-pi-support/34-GAP-PLANNING-BRIEF.md §2.2 and §2.3).
//
// WHY A CENSUS AS WELL AS install/canonical-path.test.ts. That file proves the one spelling function
// is right for both path flavors. It cannot see a site that spells a path another way: the windows-latest
// run 37521787426 failed 91 tests because two spellings of one directory were compared as bytes, and
// each spelling was locally correct. This file holds the other half: the installer spells and compares a
// recorded path ONLY through install/user-file.ts canonicalPathSpelling (and sameRecordedPath /
// absoluteSpelling, which are built on it). A second fold, a second real-path call, a raw compare of a
// recorded value or a resurrected local `toPosix` turns this file red with the file and line.
//
// THE SCANNED SET IS DERIVED, NOT LISTED: every `*.ts` directly under install/ that is not a test,
// test-support or declaration file. Its size is asserted, so a new or removed module fails here and is
// read before the count is changed. Text in comments never counts: every rule walks the syntax tree.
//
// THE COMPARISON AND ABSOLUTENESS SITES ARE DERIVED TOO (plan 34-21, D-23, review WR-09). Until that plan
// rule (e) inspected two named functions and only equalities with `here`, and rule (f) inspected only
// docAbspath, so a second absoluteness rule in install-marker.ts and the byte comparison in isOwnLink were
// invisible to the file that claimed to hold every site. Rule (e) now finds every equality and every
// startsWith / endsWith whose operand is a recorded-path name, a platform or node:path path producer, or
// the one spelling's own call; rule (f) finds every isAbsolute call, every `.startsWith("/")` and every
// regular-expression literal that matches a drive-letter prefix. Each derived site lies in a spelling
// function, is spelled on every path operand, or is CLASSIFIED with its reason; the derived counts, the
// classified-map sizes and the use of every classified key are asserted, so a new site, a dropped site
// and a stale exemption all turn the file red.
//
// WHAT IS NOT A COMPARISON SITE. A readback that is recorded and later compared only with another
// readback taken by the same function on the same host is not one: user-file.ts treeRecord writes a
// link's readlink into a `link:` record and into a tree's `link <target>` line, and a later treeRecord of
// the same path is what it is compared with (P11 of plan 34-21). A single `link:` record of a file entry
// is compared through isOwnLink, which asks sameRecordedPath (rule (e)'s caller set). A recorded path
// handed to a function that compares it is outside the two shapes rule (e) enumerates; that function's
// own comparison is a site.
//
// THE TEST-SIDE HALF (plan 34-12, D-19). The windows-latest run also failed tests whose product output was
// right: uninstall printed `C:\…\target/.claude/agents` and the test looked for the all-backslash
// `join(target, ".claude", "agents")`; a marker test expected `realpathSync.native(t)` where install wrote
// the canonical spelling. The second `describe` below scans every install/*.test.ts and *.test-support.ts
// and holds them to install/installer-paths.test-support.ts pathText / lineNamesPath / printedRel for a
// printed path and user-file.ts realTargetPath for a recorded one: no test folds a path by hand, matches a
// natively built path against output, decides absoluteness by a leading `/`, or calls
// realpathSync.native outside the one helper.
//
// RULE (t6) (plan 34-23, D-21, WINDOWS.md row 319). No test links to a rooted, drive-less literal target:
// Windows resolves `/some/where` against the current drive, so a link record read back differs from the
// one the test expected. The link makers and their local wrappers are derived from the syntax tree; a
// legitimate site (a POSIX device path the case skips on win32 before linking) is classified with its
// reason, and its skip is checked to come first.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect } from "vitest";
import ts from "typescript";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { EMBED_SPECS, regionSpans, rewriteRunnable } from "../scripts/generate-runnable-embeds.js";

const INSTALL_DIR = import.meta.dirname;

/**
 * The number of installer source modules counted when this census was written (plan 34-11). 9 since plan 34.1-12
 * added install/agent-picker.ts, which imports nothing and spells, records or compares no path (it is the checkbox
 * list's pure state machine; its rows carry each registry row's `detect` text only as a label). 10 since 2026-10-21, plan
 * 36-01 added install/state-layout.ts, which imports nothing and spells, records or compares no path (it is constants
 * only: POSIX-relative strings that consumers join with node:path join). Re-derived by listing install/, not incremented.
 * 14 since 2026-11-28, plan 46-04 added install/node-floor.ts and install/npx-marker.ts, which import nothing and spell,
 * record or compare no path, and install/grugops.ts, the npm bin launcher, which spells the package root it passes as
 * GRUGOPS_SRC and the package.json path it names in its refusal through canonicalPathSpelling, and compares no path.
 * Re-derived by listing install/, not incremented.
 * 15 since 2026-12-06, plan 47-24 added install/consult-pin.ts, the one CON-07 risk-pin line and its pure check, which
 * imports nothing and spells, records or compares no path. Re-derived by listing install/, not incremented.
 * 16 since 2026-12-08, 47.1-01: install/delivery.ts, the one grammar of the `delivery` setting, which imports nothing
 * and spells, records or compares no path; its one `.startsWith("/")` is a branch-name rule, classified under rule (f).
 * Re-derived by listing install/, not incremented.
 */
const SCANNED_FILE_COUNT = 16;
// 10 -> 11 on 2026-10-28, plan 38-02 (re-derived by listing install/, not incremented): install/state-migrate.ts, the pure
// migrate planner. Its hand-written part imports only ./state-layout.js and spells, records or compares no recorded path:
// every path it builds is a POSIX-relative state path from the constants. Its generated region (a `module` row of
// scripts/generate-runnable-embeds.ts EMBED_SPECS) is read as blank by sourceOf below while it is fresh.

function scannedFiles(): string[] {
  return readdirSync(INSTALL_DIR)
    .filter((n) => n.endsWith(".ts"))
    .filter((n) => !n.endsWith(".test.ts") && !n.endsWith(".test-support.ts") && !n.endsWith(".d.ts"))
    .sort();
}

/**
 * A module's text with its generated region blanked (plan 38-02), every character but a newline turned into a space so
 * every line number survives. Only a FRESH region of an EMBED_SPECS target is blanked: its declarations are verbatim
 * copies of scripts/ authorities (the board grammar, the state rules), generated and freshness-gated, so a site inside
 * one is the authority's, never the installer's own path logic. A region that is not fresh, or a region in a module
 * that is not a target, is read whole, so a hand edit there is still a site this census sees.
 */
function withFreshRegionBlanked(file: string, text: string): string {
  const spec = EMBED_SPECS.find((x) => x.target === `install/${file}`);
  if (spec === undefined || rewriteRunnable(spec).changed) return text;
  let out = text;
  for (const [a, b] of regionSpans(text)) out = out.slice(0, a) + out.slice(a, b).replace(/[^\n]/g, " ") + out.slice(b);
  return out;
}

const sourceCache = new Map<string, ts.SourceFile>();
function sourceOf(file: string): ts.SourceFile {
  let sf = sourceCache.get(file);
  if (sf === undefined) {
    const text = withFreshRegionBlanked(file, readFileSync(join(INSTALL_DIR, file), "utf8"));
    sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    sourceCache.set(file, sf);
  }
  return sf;
}

const lineOf = (sf: ts.SourceFile, node: ts.Node): number => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;

/** The name of the innermost named function around `node` (a declaration, or an arrow / function expression bound to a const). */
function scopeOf(node: ts.Node): string {
  for (let cur: ts.Node | undefined = node.parent; cur !== undefined; cur = cur.parent) {
    if (ts.isFunctionDeclaration(cur) && cur.name) return cur.name.text;
    if ((ts.isArrowFunction(cur) || ts.isFunctionExpression(cur)) && ts.isVariableDeclaration(cur.parent) && ts.isIdentifier(cur.parent.name)) {
      return cur.parent.name.text;
    }
  }
  return "<top-level>";
}

interface Site {
  readonly file: string;
  readonly line: number;
  readonly scope: string;
}
const where = (s: Site): string => `${s.file}:${s.line} (in ${s.scope})`;

/** Every node of every scanned file for which `pick` answers true. */
function sitesWhere(pick: (node: ts.Node, sf: ts.SourceFile) => boolean, files: readonly string[] = scannedFiles()): Site[] {
  const out: Site[] = [];
  for (const file of files) {
    const sf = sourceOf(file);
    const walk = (node: ts.Node): void => {
      if (pick(node, sf)) out.push({ file, line: lineOf(sf, node), scope: scopeOf(node) });
      ts.forEachChild(node, walk);
    };
    walk(sf);
  }
  return out;
}

/** The callee name of a call: `f(...)` → f, `x.f(...)` → f. */
function calleeName(call: ts.CallExpression): string | null {
  const e = call.expression;
  if (ts.isIdentifier(e)) return e.text;
  if (ts.isPropertyAccessExpression(e)) return e.name.text;
  return null;
}

/** Whether a pattern argument (a regular-expression or string literal) matches a backslash. */
function patternMatchesBackslash(arg: ts.Expression | undefined): boolean {
  if (arg === undefined) return false;
  if (ts.isRegularExpressionLiteral(arg)) {
    const text = arg.text;
    const lastSlash = text.lastIndexOf("/");
    try {
      return new RegExp(text.slice(1, lastSlash), text.slice(lastSlash + 1).replace("g", "")).test("\\");
    } catch {
      return true; // a pattern this file cannot read is reported, never trusted
    }
  }
  if (ts.isStringLiteralLike(arg)) return arg.text.includes("\\");
  return false;
}

/** A `.split(X).join("/")` chain where X is the host `sep` (or any `.sep`) or a pattern matching a backslash. */
function isSeparatorFoldChain(node: ts.Node): boolean {
  if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression) || node.expression.name.text !== "join") return false;
  const joinArg = node.arguments[0];
  if (joinArg === undefined || !ts.isStringLiteralLike(joinArg) || joinArg.text !== "/") return false;
  const inner = node.expression.expression;
  if (!ts.isCallExpression(inner) || !ts.isPropertyAccessExpression(inner.expression) || inner.expression.name.text !== "split") return false;
  const splitArg = inner.arguments[0];
  if (splitArg === undefined) return false;
  if (ts.isIdentifier(splitArg) && splitArg.text === "sep") return true;
  if (ts.isPropertyAccessExpression(splitArg) && splitArg.name.text === "sep") return true;
  return patternMatchesBackslash(splitArg);
}

const isProcessPlatform = (node: ts.Node): boolean =>
  (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "process" && node.name.text === "platform") ||
  (ts.isElementAccessExpression(node) &&
    ts.isIdentifier(node.expression) &&
    node.expression.text === "process" &&
    ts.isStringLiteralLike(node.argumentExpression) &&
    node.argumentExpression.text === "platform");

/** The function (declaration or const-bound arrow) named `name` in `sf`, or null. */
function functionNamed(sf: ts.SourceFile, name: string): ts.Node | null {
  let found: ts.Node | null = null;
  const walk = (node: ts.Node): void => {
    if (found !== null) return;
    if (ts.isFunctionDeclaration(node) && node.name?.text === name) found = node;
    else if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name && node.initializer !== undefined) found = node.initializer;
    else ts.forEachChild(node, walk);
  };
  walk(sf);
  return found;
}

/** Every node under `root` for which `pick` answers true. */
function nodesUnder<T extends ts.Node>(root: ts.Node, pick: (n: ts.Node) => n is T): T[] {
  const out: T[] = [];
  const walk = (node: ts.Node): void => {
    if (pick(node)) out.push(node);
    ts.forEachChild(node, walk);
  };
  walk(root);
  return out;
}

const EQUALITY = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
]);

// The functions that ARE the spelling: a platform read inside one would make the rule host-dependent.
const SPELLING_FUNCTIONS = ["canonicalPathSpelling", "sameRecordedPath", "absoluteSpelling", "isRecordedAbsolute", "realTargetPath", "realPathThroughExisting"];

// ── rule (e): the comparison sites, derived (plan 34-21, D-23, WR-09) ────────────────────────────────

/** The callees whose result is a path the platform or node:path produced: a readback or a resolution. */
const PATH_PRODUCERS = new Set(["readlinkSync", "realpathSync", "realTargetPath", "realPathThroughExisting", "homedir", "cwd", "resolve"]);

/** The names a recorded path, or the value it is compared with, carries in the installer sources. */
const RECORDED_PATH_NAMES = new Set(["target", "grugopsHome", "kitRoot", "boundTo", "here", "TARGET", "GRUGOPS_HOME", "KIT_ROOT", "GRUGOPS_SRC"]);

/** `e` without its parentheses and non-null assertions. */
function stripped(e: ts.Expression): ts.Expression {
  let cur = e;
  while (ts.isParenthesizedExpression(cur) || ts.isNonNullExpression(cur)) cur = cur.expression;
  return cur;
}

/** The one spelling's own call: `canonicalPathSpelling(...)`. */
const isSpelledOperand = (e: ts.Expression): boolean => {
  const x = stripped(e);
  return ts.isCallExpression(x) && calleeName(x) === "canonicalPathSpelling";
};

/** A path operand: a path producer's call, a recorded-path name (identifier or property), or the one spelling's call. */
function isPathOperand(e: ts.Expression): boolean {
  const x = stripped(e);
  if (ts.isCallExpression(x)) return isSpelledOperand(x) || PATH_PRODUCERS.has(calleeName(x) ?? "");
  if (ts.isIdentifier(x)) return RECORDED_PATH_NAMES.has(x.text);
  if (ts.isPropertyAccessExpression(x)) return RECORDED_PATH_NAMES.has(x.name.text);
  return false;
}

/** Excluded by rule: a comparison with `null`, `undefined` or a `typeof` value is not a path comparison. */
const isExcludedOperand = (e: ts.Expression): boolean => {
  const x = stripped(e);
  return x.kind === ts.SyntaxKind.NullKeyword || (ts.isIdentifier(x) && x.text === "undefined") || ts.isTypeOfExpression(x);
};

interface ComparisonSite extends Site {
  /** The operator (`===`, `!==`, `==`, `!=`) or the callee (`startsWith`, `endsWith`). */
  readonly op: string;
  readonly operands: readonly ts.Expression[];
  readonly text: string;
}

/** Every equality, and every startsWith / endsWith (receiver and argument 0), with a path operand. */
function comparisonSites(): ComparisonSite[] {
  const out: ComparisonSite[] = [];
  for (const file of scannedFiles()) {
    const sf = sourceOf(file);
    const walk = (node: ts.Node): void => {
      let op: string | null = null;
      let operands: ts.Expression[] = [];
      if (ts.isBinaryExpression(node) && EQUALITY.has(node.operatorToken.kind)) {
        op = node.operatorToken.getText(sf);
        operands = [node.left, node.right];
      } else if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && ["startsWith", "endsWith"].includes(node.expression.name.text)) {
        op = node.expression.name.text;
        operands = node.arguments[0] === undefined ? [node.expression.expression] : [node.expression.expression, node.arguments[0]];
      }
      if (op !== null && !operands.some(isExcludedOperand) && operands.some(isPathOperand)) {
        out.push({ file, line: lineOf(sf, node), scope: scopeOf(node), op, operands, text: node.getText(sf).replace(/\s+/g, " ") });
      }
      ts.forEachChild(node, walk);
    };
    walk(sf);
  }
  return out;
}

/**
 * The derived comparison sites when plan 34-21 wrote rule (e) (the SUMMARY lists each with its verdict): 5.
 * Re-pinned to 6 by plan 34.1-50 (2026-10-13, D-38, review WR-24): install.ts doctor() compares the kit home it reads
 * (DOCTOR_KIT_HOME) with this run's GRUGOPS_HOME, both spelled by canonicalPathSpelling, to name this run's kit home on
 * one header line as not used when the two differ. Spelled on every path operand, so it is not an offender.
 */
const DERIVED_COMPARISON_COUNT = 6;

/** A comparison site that is neither inside a spelling function nor spelled on every path operand, with its reason. Keyed by file, scope and operator. */
const CLASSIFIED_COMPARISONS = new Map<string, string>([
  [
    "install.ts:<top-level>:===",
    "TARGET === canonicalPathSpelling(GRUGOPS_SRC) (P5): TARGET is canonical at its one assignment (resolveTarget returns canonicalPathSpelling on every arm), so both sides are in the one spelling",
  ],
  [
    "install.ts:isPruneProtected:===",
    "p === TARGET: the protected-path denylist compares a path this run composed from TARGET with TARGET itself; no recorded value and no readback is an operand",
  ],
  [
    "uninstall.ts:isProtected:===",
    "p === TARGET: the protected-path denylist compares a path this run composed from TARGET with TARGET itself; no recorded value and no readback is an operand",
  ],
]);

// ── rule (f): the absoluteness sites, derived (plan 34-21, D-23, WR-09) ──────────────────────────────

/** What kind of absoluteness decision `node` is, or null: an isAbsolute call, a `.startsWith("/")`, or a drive-letter regular expression. */
function absolutenessKind(node: ts.Node): string | null {
  if (ts.isCallExpression(node) && calleeName(node) === "isAbsolute") return "isAbsolute";
  if (ts.isCallExpression(node) && calleeName(node) === "startsWith" && node.arguments[0] !== undefined && ts.isStringLiteralLike(node.arguments[0]) && node.arguments[0].text === "/") {
    return 'startsWith("/")';
  }
  if (ts.isRegularExpressionLiteral(node)) {
    const text = node.text;
    const lastSlash = text.lastIndexOf("/");
    let re: RegExp;
    try {
      re = new RegExp(text.slice(1, lastSlash), text.slice(lastSlash + 1).replace(/[gy]/g, ""));
    } catch {
      return "drive-letter pattern"; // a pattern this file cannot read is reported, never trusted
    }
    for (const probe of ["C:/", "C:\\"]) {
      const m = re.exec(probe);
      if (m !== null && m.index === 0) return "drive-letter pattern";
    }
  }
  return null;
}

/** The functions that own the one absoluteness rule and the one spelling: an absoluteness site inside them is the rule. */
const ABSOLUTENESS_OWNERS = ["canonicalPathSpelling", "isRecordedAbsolute"];

/** The derived absoluteness sites when plan 34-21 wrote rule (f). */
// 7 -> 8 on 2026-10-19 (quick task 261019-mq1, 261018-hs8 review IN-01): host-tools.ts isPiRefusedRel's ASCII case
// fold `/[A-Z]/g` matches the `C` of `C:/`, so the probe derives it as a drive-letter pattern. It is classified below.
// 8 -> 12 on 2026-11-16 (phase 42 gate fix, plan 42-08's declared-skills doctor): install.ts folderInsidePlugin holds
// four sites, classified below under three keys: an isAbsolute, a drive-letter pattern and a `.startsWith("/")` in its
// first test, and an isAbsolute over relative() in its containment test. claudePluginSkillFolders' two tests (the
// CLAUDE_CODE_PLUGIN_CACHE_DIR value and each recorded installPath) ask isRecordedAbsolute, so they are not sites.
// 12 -> 13 on 2026-11-17 (phase 42 review fix CR-01): host-tools.ts findClaudeOnPath asks the injected flavor's
// isAbsolute of each PATH entry, so `--check` searches only absolute entries for `claude`. It is classified below.
// 13 -> 14 on 2026-11-17 (phase 42 review fix WR-02): install.ts folderInsidePlugin gains a second containment test,
// an isAbsolute over relative() of the two real paths realPathThroughExisting gives, under its classified key.
// 14 -> 15 on 2026-12-08 (47.1-01: install/delivery.ts): deliveryTargetProblem refuses a `delivery.target` that starts
// with `/`, a branch-name rule, classified below.
const DERIVED_ABSOLUTENESS_COUNT = 15;

/** An absoluteness site outside the owners, with its reason. Keyed by file, scope and kind. */
const CLASSIFIED_ABSOLUTENESS = new Map<string, string>([
  ["install.ts:targetRel:isAbsolute", "isAbsolute over relative(TARGET, path) (P7): a containment test on a result node:path just computed, not a recorded value"],
  ["install.ts:mkdirp:isAbsolute", "isAbsolute over relative(TARGET, dir) (P7): a containment test on a result node:path just computed, not a recorded value"],
  ["user-file.ts:wayTo:isAbsolute", "isAbsolute over relative(root, path) (P7): a containment test on a result node:path just computed, not a recorded value"],
  ["uninstall.ts:abspath:isAbsolute", "the argv, env or cwd path the process is about to open on this host (P8), not a recorded value"],
  [
    'install-marker.ts:isLedgerPath:startsWith("/")',
    "the ledger entry grammar (P9): a POSIX path relative to the target on every platform, refused when it starts with `/`; a relativity rule of the record format, not a host absoluteness test",
  ],
  [
    "host-tools.ts:fold:drive-letter pattern",
    "isPiRefusedRel's ASCII case fold (quick task 261019-mq1, review IN-01): `/[A-Z]/g` lower-cases a registry path's letters before comparing it with PI_REFUSED_RELS; it decides no absoluteness and reads no recorded value",
  ],
  [
    "install.ts:folderInsidePlugin:isAbsolute",
    "three calls (phase 42 gate fix, plan 42-08, T-42-05; review fix WR-02): isAbsolute(p) in the refusal of a plugin manifest's `skills` path, a relativity rule of the manifest format like isLedgerPath's (P9), and isAbsolute over relative(installPath, abs) and over relative() of their two real paths (P7), containment tests on a result node:path just computed; none reads a recorded path that install records or compares",
  ],
  [
    "install.ts:folderInsidePlugin:drive-letter pattern",
    "`/^[A-Za-z]:/` in the refusal of a plugin manifest's `skills` path (phase 42 gate fix, plan 42-08, T-42-05): the manifest value must be relative under every path flavor, so a drive-qualified value is refused on any host; a relativity rule of the manifest format (P9), not a host absoluteness test",
  ],
  [
    "host-tools.ts:findClaudeOnPath:isAbsolute",
    "flavor.isAbsolute(entry) over each PATH entry (phase 42 review fix CR-01): the path the process is about to search for a program on this host (P8), not a recorded value; an entry that is not absolute is skipped so the current folder never supplies `claude`. host-tools.ts imports nothing, so it asks the injected node:path flavor, as canonicalPathSpelling does",
  ],
  [
    'install.ts:folderInsidePlugin:startsWith("/")',
    "`.startsWith(\"/\")` in the refusal of a plugin manifest's `skills` path (phase 42 gate fix, plan 42-08, T-42-05): a rooted value is refused on any host, as is one that starts with a backslash; a relativity rule of the manifest format (P9), not a host absoluteness test",
  ],
  [
    'delivery.ts:deliveryTargetProblem:startsWith("/")',
    "`.startsWith(\"/\")` in the `delivery.target` branch-name rule (47.1-01: install/delivery.ts, threat T-47.1-01): a branch name never starts with `/`, on any host; a rule of the config grammar, not a host absoluteness test, and it reads no recorded path",
  ],
]);

describe("WIN-1 path-spelling census — product (install/*.ts sources)", () => {
  it("a fresh generated region is read as blank with every line kept, and a module that is not a target is read whole (plan 38-02)", () => {
    const raw = readFileSync(join(INSTALL_DIR, "state-migrate.ts"), "utf8");
    const read = sourceOf("state-migrate.ts").text;
    expect(raw, "PREMISE: the region holds a generated declaration").toContain("function blankKeepingNewlines(");
    expect(read).not.toContain("function blankKeepingNewlines(");
    expect(read.length).toBe(raw.length);
    expect(read.split("\n").length).toBe(raw.split("\n").length);
    expect(read, "the hand-written part is still read").toContain("export function planStateMigrate(");
    const plain = readFileSync(join(INSTALL_DIR, "user-file.ts"), "utf8");
    expect(withFreshRegionBlanked("user-file.ts", plain)).toBe(plain);
  });

  it("the scanned set is every installer source module, and its size is the one counted", () => {
    const files = scannedFiles();
    expect(files, `the scanned set changed: ${files.join(", ")} — read the new module for recorded-path spellings, then update SCANNED_FILE_COUNT`).toHaveLength(
      SCANNED_FILE_COUNT,
    );
    for (const f of ["user-file.ts", "install-marker.ts", "install.ts", "uninstall.ts"]) expect(files).toContain(f);
  });

  it("(a) realpathSync.native is called only in realTargetPath and realPathThroughExisting, exactly twice", () => {
    const sites = sitesWhere(
      (n) =>
        ts.isPropertyAccessExpression(n) && n.name.text === "native" && ts.isIdentifier(n.expression) && n.expression.text === "realpathSync",
    );
    const allowed = new Set(["user-file.ts:realTargetPath", "user-file.ts:realPathThroughExisting"]);
    const offenders = sites.filter((s) => !allowed.has(`${s.file}:${s.scope}`));
    expect(offenders.map(where), "a real-path call outside the two spelling functions: route it through realTargetPath / realPathThroughExisting").toEqual([]);
    expect(sites.map((s) => `${s.file}:${s.scope}`).sort()).toEqual(["user-file.ts:realPathThroughExisting", "user-file.ts:realTargetPath"]);
  });

  it("(b) a .replace / .replaceAll whose pattern matches a backslash occurs only inside canonicalPathSpelling", () => {
    const sites = sitesWhere(
      (n) => ts.isCallExpression(n) && ["replace", "replaceAll"].includes(calleeName(n) ?? "") && patternMatchesBackslash(n.arguments[0]),
    );
    const offenders = sites.filter((s) => !(s.file === "user-file.ts" && s.scope === "canonicalPathSpelling"));
    expect(offenders.map(where), "a second separator fold: spell the path with canonicalPathSpelling").toEqual([]);
    expect(sites, "canonicalPathSpelling no longer folds the separator").toHaveLength(1);
  });

  it("(c) no .split(sep).join(\"/\") (or a backslash split joined with /) occurs in any scanned file", () => {
    const sites = sitesWhere(isSeparatorFoldChain);
    expect(sites.map(where), "a recorded relative path spelled by hand: use canonicalPathSpelling(rel)").toEqual([]);
  });

  it("(d) no variable, function, parameter or import binding named toPosix is declared in a scanned file", () => {
    const sites = sitesWhere(
      (n) =>
        (ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n) || ts.isParameter(n) || ts.isImportSpecifier(n) || ts.isBindingElement(n)) &&
        n.name !== undefined &&
        ts.isIdentifier(n.name) &&
        n.name.text === "toPosix",
    );
    expect(sites.map(where), "a second fold helper: call canonicalPathSpelling from install/user-file.ts").toEqual([]);
  });

  it("(e) every derived comparison of a recorded path lies in a spelling function, is spelled on every path operand, or is classified; sameRecordedPath decides markerBinding, readKitHomeRecord, recordNamesKitHome, writeMarker and isOwnLink", () => {
    const calls = sitesWhere((n) => ts.isCallExpression(n) && calleeName(n) === "sameRecordedPath");
    // Re-pinned 2026-10-14 by plan 34.1-58 (D-45, review CR-08): install.ts recordNamesKitHome joins the three. The
    // doctor's moved-kit condition compares a kit-home record's grugopsHome (a real path) with the real path of the
    // recorded kit home (realPathThroughExisting), in the one recorded-path spelling.
    // Re-pinned 2026-12-17 by plan 49-07 (RECOV-04): install.ts writeMarker joins them. When the recorded kitRoot does
    // not resolve it is replaced, and the note that names both paths is printed only when they are not the same path.
    expect(calls.map((s) => `${s.file}:${s.scope}`).sort(), "sameRecordedPath must decide markerBinding, readKitHomeRecord, recordNamesKitHome, writeMarker and isOwnLink, once each").toEqual([
      "install-marker.ts:markerBinding",
      "install-marker.ts:readKitHomeRecord",
      "install.ts:recordNamesKitHome",
      "install.ts:writeMarker",
      "user-file.ts:isOwnLink",
    ]);

    const sites = comparisonSites();
    const used = new Set<string>();
    const offenders: string[] = [];
    for (const s of sites) {
      if (SPELLING_FUNCTIONS.includes(s.scope)) continue;
      if (s.operands.filter(isPathOperand).every(isSpelledOperand)) continue;
      const key = `${s.file}:${s.scope}:${s.op}`;
      if (CLASSIFIED_COMPARISONS.has(key)) {
        used.add(key);
        continue;
      }
      offenders.push(`${where(s)} ${s.text}`);
    }
    expect(offenders, "a raw comparison of a recorded path: decide it with sameRecordedPath, or spell both sides with canonicalPathSpelling").toEqual([]);
    expect(
      sites.map((s) => `${where(s)} ${s.op}`),
      "the derived comparison sites changed: read each new site, decide it, then update DERIVED_COMPARISON_COUNT",
    ).toHaveLength(DERIVED_COMPARISON_COUNT);
    expect(CLASSIFIED_COMPARISONS.size, "the classified comparison map changed size").toBe(3);
    expect([...CLASSIFIED_COMPARISONS.keys()].filter((k) => !used.has(k)), "a stale exemption: a classified comparison key that no derived site matched").toEqual([]);
  });

  it("(f) every derived absoluteness decision lies in canonicalPathSpelling or isRecordedAbsolute, or is classified", () => {
    const sites: (Site & { readonly kind: string })[] = [];
    for (const file of scannedFiles()) {
      const sf = sourceOf(file);
      const walk = (node: ts.Node): void => {
        const kind = absolutenessKind(node);
        if (kind !== null) sites.push({ file, line: lineOf(sf, node), scope: scopeOf(node), kind });
        ts.forEachChild(node, walk);
      };
      walk(sf);
    }
    const used = new Set<string>();
    const offenders: string[] = [];
    for (const s of sites) {
      if (s.file === "user-file.ts" && ABSOLUTENESS_OWNERS.includes(s.scope)) continue;
      const key = `${s.file}:${s.scope}:${s.kind}`;
      if (CLASSIFIED_ABSOLUTENESS.has(key)) {
        used.add(key);
        continue;
      }
      offenders.push(`${where(s)} ${s.kind}`);
    }
    expect(offenders, "a second absoluteness rule: ask user-file.ts isRecordedAbsolute").toEqual([]);
    expect(
      sites.map((s) => `${where(s)} ${s.kind}`),
      "the derived absoluteness sites changed: read each new site, decide it, then update DERIVED_ABSOLUTENESS_COUNT",
    ).toHaveLength(DERIVED_ABSOLUTENESS_COUNT);
    // 5 -> 6 on 2026-10-19 (quick task 261019-mq1): host-tools.ts isPiRefusedRel's case fold, classified above.
    // 6 -> 9 on 2026-11-16 (phase 42 gate fix): install.ts folderInsidePlugin's three keys, classified above.
    // 9 -> 10 on 2026-11-17 (phase 42 review fix CR-01): host-tools.ts findClaudeOnPath's PATH-entry test, classified above.
    // 10 -> 11 on 2026-12-08 (47.1-01: install/delivery.ts): deliveryTargetProblem's branch-name rule, classified above.
    expect(CLASSIFIED_ABSOLUTENESS.size, "the classified absoluteness map changed size").toBe(11);
    expect([...CLASSIFIED_ABSOLUTENESS.keys()].filter((k) => !used.has(k)), "a stale exemption: a classified absoluteness key that no derived site matched").toEqual([]);
  });

  it("(f) no spelling function reads process.platform; the one platform read is user-file.ts PATH_MAX_BYTES; docAbspath calls absoluteSpelling", () => {
    const reads = sitesWhere(isProcessPlatform);
    const spelling = reads.filter((s) => SPELLING_FUNCTIONS.includes(s.scope));
    expect(spelling.map(where), "the spelling branches on the injected path flavor, never on the platform").toEqual([]);
    // The one platform read in the installer sources predates this plan (plan 33.1-31): a path-length
    // limit, not a spelling. It is pinned by line content so a second read anywhere turns this red.
    const pinned = reads.map((s) => `${s.file}:${s.scope}:${sourceOf(s.file).text.split("\n")[s.line - 1].trim().split(" =")[0]}`);
    expect(pinned, "a process.platform read outside the one classified site").toEqual(["user-file.ts:<top-level>:export const PATH_MAX_BYTES"]);

    const doc = functionNamed(sourceOf("install.ts"), "docAbspath");
    expect(doc, "no docAbspath in install.ts").not.toBeNull();
    const docCalls = nodesUnder(doc as ts.Node, ts.isCallExpression).map((c) => calleeName(c));
    expect(docCalls, "docAbspath must spell through absoluteSpelling").toContain("absoluteSpelling");
    expect(docCalls, "docAbspath must not decide absoluteness by a leading-slash test").not.toContain("startsWith");
  });
});

// ── the test side (plan 34-12) ──────────────────────────────────────────────────────────────────────

/** The number of installer test and test-support files counted when the test-side census was written (plan 34-12; 28 since plan 34-14 added mode-census.test.ts; 29 since plan 34-25 added closing-claims.test.ts, which compares no recorded path; 30 since plan 34-27 added kit-route.test.ts, which joins and reads the recorded kitRoot and compares it raw with nothing; 31 since plan 34.1-01 added host-entries.test.ts, which matches printed report lines by the target-relative entry path only and compares no recorded absolute path; 32 since plan 34.1-05 added agent-flag-census.test.ts, which parses module source text and compares no path at all; 33 since plan 34.1-09 added opencode-permission.test.ts, which compares opencode.json's bytes and the home-relative pattern and asserts only that no absolute scratch path appears in the file, so it compares no recorded absolute path; 34 since plan 34.1-12 added agent-picker.test.ts, which drives a pure key decoder and compares no path at all; 35 since plan 34.1-13 added host-entry-docs.test.ts, which compares only `git ls-files` repository-relative names with fixed prefixes and compares no recorded absolute path; 36 since plan 34.1-14 added agents-record.test.ts, which compares the marker's `agents` list, target-relative ledger paths and the agent flags of a printed command, and compares no recorded absolute path; 37 since plan 34.1-15 added message-references.test.ts, which matches printed lines against commands built by agentCommand from the scratch target it chose and opencode.json's home-relative pattern, and compares no recorded absolute path; 38 since 2026-10-21, plan 36-01 added state-layout.test.ts, which compares the state-layout constants with each other and parses module source, and compares no recorded absolute path; re-derived by listing install/, not incremented; 39 since 2026-10-21, plan 36-12 added pre-v3-layout.test.ts, which matches the refusal's printed path through lineNamesPath and compares the state-layout constants and snapshotTree manifests, and compares no recorded absolute path; re-derived by listing install/, not incremented; 40 since 2026-10-28, plan 38-01 added migrate-v3.test.ts, which hashes the frozen fixture's repository-relative paths and matches the doctor's printed line against the repository-relative LEGACY_BOARD_REL and a printed command, and compares no recorded absolute path; re-derived by listing install/, not incremented; 41 since 2026-10-28, plan 38-02 added state-migrate.test.ts, which compares planned bytes and repository-relative state paths built from the state-layout constants, and compares no recorded absolute path; re-derived by listing install/, not incremented; 42 since 2026-10-28, plan 38-06 added migrate-v3-rollback.test.ts, which compares treeDigest maps keyed by root-relative paths and printed verify lines, and whose one path test (a cpSync filter that skips the seed's state root under this checkout) reads no recorded path; re-derived by listing install/, not incremented; 43 since 2026-10-28, plan 38-07 added migrate-v3-states.test.ts, which matches printed verify lines through lineNamesPath and compares snapshotTree manifests and target-relative ledger paths built from the state-layout constants, and compares no recorded absolute path; re-derived by listing install/, not incremented; 44 since 2026-10-28, plan 38-08 added migrate-v3-hazards.test.ts, which matches printed verify lines through lineNamesPath and compares snapshotTree manifests and the bytes of files outside the target, and compares no recorded absolute path; re-derived by listing install/, not incremented; 45 since 2026-10-28, plan 38-09 added migrate-v3-dryrun.test.ts, which matches printed dry-run lines against repository-relative state paths built from the state-layout constants and compares snapshotTree manifests, and compares no recorded absolute path; re-derived by listing install/, not incremented; 46 since 2026-10-28, plan 38-10 added migrate-v3-context.test.ts, which compares snapshotTree manifests of target-relative context and trace paths built from the state-layout constants and printed lines, and compares no recorded absolute path; re-derived by listing install/, not incremented; 48 since 2026-11-16, phase 42 added claude-version-doctor.test.ts (plan 42-05), which matches the doctor's printed version lines by regular expressions built from version text and compares no path at all, and skills-doctor.test.ts (plans 42-02, 42-07, 42-08), which matches printed skill lines by skill, role and host name, plants plugin records under the scratch home with join and compares snapshotTree manifests, and compares no recorded absolute path; re-derived by listing install/, not incremented; 49 since 2026-11-28, plan 46-01 added package-manifest.test.ts, which compares repository-relative package paths from `npm pack --dry-run --json` (spelled through pathText) with the derived read set, and compares no recorded absolute path; re-derived by listing install/, not incremented; 50 since 2026-11-28, plan 46-02 added target-rules.test.ts, which compares findRepoTop's answer with `git rev-parse --show-toplevel` by real path spelled through pathText, matches printed target lines through lineNamesPath and compares snapshotTree manifests, and compares no recorded absolute path; re-derived by listing install/, not incremented; 51 since 2026-11-28, plan 46-04 added packed-install.test.ts, which joins the `npm pack` tarball name to its scratch folder and matches the check's printed PASS line, and compares no recorded absolute path; re-derived by listing install/, not incremented; 52 since the same plan added node-floor.test.ts, which reads the entries' import lines and compares no path at all; re-derived by listing install/, not incremented; 53 since the same plan added launcher.test.ts, which compares the GRUGOPS_SRC a stub child records with the scratch package root it made (both real paths on the host the test runs on, from realpathSync), and compares no recorded absolute path; re-derived by listing install/, not incremented; 54 since 2026-11-29, plan 46-05 added npx-mode.test.ts, which matches the printed `source:` line against this checkout's REPO_ROOT (the GRUGOPS_SRC it passed, resolved on the host the test runs on), reads the marker's key order and its `source` string, and compares snapshotTree manifests, and compares no recorded absolute path; re-derived by listing install/, not incremented; 55 since 2026-12-06, plan 47-24 added consult-pin.test.ts, which calls the pure CON-07 risk-pin check and reads the module's import lines, and compares no path at all; re-derived by listing install/, not incremented; 56 since 2026-12-08, 47.1-01: install/delivery.ts added delivery.test.ts, which calls the pure delivery grammar and reads the module's import lines, and compares no path at all; re-derived by listing install/, not incremented). */
const TEST_SCANNED_FILE_COUNT = 56;

function scannedTestFiles(): string[] {
  return readdirSync(INSTALL_DIR)
    .filter((n) => n.endsWith(".test.ts") || n.endsWith(".test-support.ts"))
    .sort();
}

/** The callee names that build a path in the host's native spelling (node:path, and the test files' local `at` / `abs` / `atRel` built on join). */
const NATIVE_PATH_BUILDERS = new Set(["join", "resolve", "at", "abs", "atRel"]);

/**
 * Whether `e` is a call that builds a path in the host spelling: a bare `join(...)`, `resolve(...)`,
 * `at(...)` or `abs(...)` (the node:path imports and the test files' local helpers built on them), or
 * `path.join(...)` / `path.win32.join(...)`-style calls. An array's `.join` or `.at` is not one.
 */
function isNativePathCall(e: ts.Expression): boolean {
  if (!ts.isCallExpression(e)) return false;
  const c = e.expression;
  if (ts.isIdentifier(c)) return NATIVE_PATH_BUILDERS.has(c.text);
  if (ts.isPropertyAccessExpression(c) && (c.name.text === "join" || c.name.text === "resolve")) {
    const o = c.expression;
    if (ts.isIdentifier(o)) return o.text === "path";
    if (ts.isPropertyAccessExpression(o)) return o.name.text === "win32" || o.name.text === "posix";
  }
  return false;
}

/**
 * Whether `e` begins with a native path call: the call itself, a template literal that begins with one
 * (`${join(...)} (`), a string concatenation whose left operand does (`join(...) + " ("`, the spelling the
 * windows-latest red in uninstall-removal.test.ts used), or any of these in parentheses.
 */
function beginsWithNativePath(e: ts.Expression | undefined): boolean {
  if (e === undefined) return false;
  if (ts.isParenthesizedExpression(e)) return beginsWithNativePath(e.expression);
  if (isNativePathCall(e)) return true;
  if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.PlusToken) return beginsWithNativePath(e.left);
  return ts.isTemplateExpression(e) && e.head.text === "" && e.templateSpans.length > 0 && beginsWithNativePath(e.templateSpans[0].expression);
}

/**
 * Whether a pattern argument CONSUMES a backslash: a regular expression with a non-empty match on a lone
 * backslash, or a string pattern containing one. Stricter than patternMatchesBackslash, which also answers
 * true for a pattern that matches the empty string (`/^\s*…/`) and so would flag every anchored trim.
 */
function consumesBackslash(arg: ts.Expression | undefined): boolean {
  if (arg === undefined) return false;
  if (ts.isRegularExpressionLiteral(arg)) {
    const text = arg.text;
    const lastSlash = text.lastIndexOf("/");
    try {
      const m = new RegExp(text.slice(1, lastSlash), text.slice(lastSlash + 1).replace("g", "").replace("y", "")).exec("\\");
      return m !== null && m[0].length > 0;
    } catch {
      return true; // a pattern this file cannot read is reported, never trusted
    }
  }
  return ts.isStringLiteralLike(arg) && arg.text.includes("\\");
}

/** A replacement that spells a separator: the string "/" or any `sep` (`sep`, `path.posix.sep`). */
const isSeparatorReplacement = (arg: ts.Expression | undefined): boolean =>
  arg !== undefined &&
  ((ts.isStringLiteralLike(arg) && arg.text === "/") ||
    (ts.isIdentifier(arg) && arg.text === "sep") ||
    (ts.isPropertyAccessExpression(arg) && arg.name.text === "sep"));

/** A link to a rooted, drive-less literal that is legitimate, with its reason (rule (t6)). Keyed by file, scope and target. */
const CLASSIFIED_ROOTED_LINKS = new Map<string, string>([
  [
    "install.test.ts:<top-level>:/dev/zero",
    "readUserFile character-device case: /dev/zero is a POSIX device path by definition; the case measures a character device at /dev/null and /dev/zero and calls ctx.skip (W50-T197) where there is none, before the link is made (plan 50-07, D-06: measured, not read off the platform name; pre-existing; found by this rule through stageSymlinkOrSkip, which the plan's symlinkSync text search did not match)",
  ],
  [
    "installer-write-set.test.ts:installedWithVersion:/dev/zero",
    "kit VERSION /dev/zero case: a POSIX device path by definition; installedWithVersion returns the W50-T088 skip where DEV_ZERO_ABSENT, a measured character device at /dev/zero, is not null, before the link is made (plan 50-07, D-06; pre-existing; found by this rule through stageSymlinkOrSkip, which the plan's symlinkSync text search did not match)",
  ],
  [
    "installer-write-set.test.ts:plantAt:/dev/zero",
    "write-set /dev/zero shape: a POSIX device path by definition; the case returns the W50-T088 skip where DEV_ZERO_ABSENT, a measured character device at /dev/zero, is not null, before the link is made through the local `link` wrapper (plan 50-07, D-06; pre-existing, plan 34-23 fixture search row F6)",
  ],
]);

describe("WIN-1 path-spelling census — tests (install/*.test.ts and *.test-support.ts)", () => {
  const files = scannedTestFiles();

  it("the scanned set is every installer test and test-support file, and its size is the one counted", () => {
    expect(files, `the scanned test set changed: ${files.join(", ")} — read the new file for path comparisons, then update TEST_SCANNED_FILE_COUNT`).toHaveLength(
      TEST_SCANNED_FILE_COUNT,
    );
    for (const f of ["installer-paths.test-support.ts", "uninstall-removal.test.ts", "installer-dry-run.test.ts", "marker-binding.test.ts", "install.test.ts"]) {
      expect(files).toContain(f);
    }
  });

  it("(t1) realpathSync.native is called only inside nativeRealPath, and nativeRealPath is used only where a native spelling is the point", () => {
    const sites = sitesWhere(
      (n) => ts.isPropertyAccessExpression(n) && n.name.text === "native" && ts.isIdentifier(n.expression) && n.expression.text === "realpathSync",
      files,
    );
    expect(
      sites.filter((s) => !(s.file === "installer-paths.test-support.ts" && s.scope === "nativeRealPath")).map(where),
      "a native real-path spelling in a test: expect user-file.ts realTargetPath for a recorded path, or call nativeRealPath where the native spelling is the point",
    ).toEqual([]);
    expect(sites.map((s) => `${s.file}:${s.scope}`)).toEqual(["installer-paths.test-support.ts:nativeRealPath"]);
    // Every use of nativeRealPath other than its declaration and its import: the remedy case in
    // marker-binding.test.ts (one reference, run once per spelling) and canonical-path.test.ts case (11),
    // which proves realTargetPath is the canonical spelling of the native real path.
    const uses = sitesWhere(
      (n) =>
        ts.isIdentifier(n) &&
        n.text === "nativeRealPath" &&
        !(ts.isFunctionDeclaration(n.parent) && n.parent.name === n) &&
        !ts.isImportSpecifier(n.parent),
      files,
    );
    const byFile = new Map<string, number>();
    for (const u of uses) byFile.set(u.file, (byFile.get(u.file) ?? 0) + 1);
    expect(Object.fromEntries([...byFile].sort()), `nativeRealPath used at: ${uses.map(where).join(", ")}`).toEqual({
      "canonical-path.test.ts": 2,
      "marker-binding.test.ts": 1,
    });
  });

  it("(t2) no test folds a path by hand: no .replace / .replaceAll of a backslash with a separator, no .split on a backslash, no .split(sep).join(\"/\")", () => {
    const folds = sitesWhere(
      (n) =>
        ts.isCallExpression(n) &&
        ["replace", "replaceAll"].includes(calleeName(n) ?? "") &&
        consumesBackslash(n.arguments[0]) &&
        isSeparatorReplacement(n.arguments[1]),
      files,
    );
    expect(folds.map(where), "a hand-made separator fold: compare through pathText / lineNamesPath / printedRel").toEqual([]);
    const splits = sitesWhere((n) => ts.isCallExpression(n) && calleeName(n) === "split" && ts.isPropertyAccessExpression(n.expression) && consumesBackslash(n.arguments[0]), files);
    expect(splits.map(where), "a path split on a backslash: compare through pathText / printedRel").toEqual([]);
    const chains = sitesWhere(isSeparatorFoldChain, files);
    expect(chains.map(where), "a path spelled by hand with split(sep).join(\"/\"): use printedRel / pathText").toEqual([]);
  });

  it("(t3) no test matches a natively built path against output: includes / toContain / startsWith / endsWith, or a RegExp, built from join / resolve / at / abs", () => {
    const direct = sitesWhere(
      (n) =>
        ts.isCallExpression(n) &&
        ts.isPropertyAccessExpression(n.expression) &&
        ["includes", "toContain", "startsWith", "endsWith"].includes(n.expression.name.text) &&
        beginsWithNativePath(n.arguments[0]),
      files,
    );
    expect(direct.map(where), "a printed path compared in the host spelling: use lineNamesPath(line, path) or pathText").toEqual([]);
    const regex = sitesWhere(
      (n) =>
        ts.isNewExpression(n) &&
        ts.isIdentifier(n.expression) &&
        n.expression.text === "RegExp" &&
        (n.arguments ?? []).some((a) => ts.isTemplateExpression(a) && a.templateSpans.some((sp) => nodesUnder(sp.expression, (x): x is ts.Expression => ts.isExpression(x) && isNativePathCall(x)).length > 0)),
      files,
    );
    expect(regex.map(where), "a RegExp built from a host-spelled path: match the line with lineNamesPath instead").toEqual([]);
    // The same comparison one step removed: the argument is a variable whose declaration builds the path
    // natively (`const bak = join(...)`, then `l.includes(bak)`). The declaration is found by the type
    // checker's symbol resolution (imports are not resolved; only local declarations count), so a loop
    // variable or a parameter of the same name elsewhere is never confused with it.
    const program = ts.createProgram(
      files.map((f) => join(INSTALL_DIR, f)),
      { noResolve: true, noLib: true, types: [] },
    );
    const checker = program.getTypeChecker();
    const viaVariable: string[] = [];
    for (const file of files) {
      const sf = program.getSourceFile(join(INSTALL_DIR, file));
      expect(sf, `the program has no ${file}`).toBeDefined();
      const walk = (n: ts.Node): void => {
        if (
          ts.isCallExpression(n) &&
          ts.isPropertyAccessExpression(n.expression) &&
          ["includes", "toContain", "startsWith", "endsWith"].includes(n.expression.name.text) &&
          n.arguments[0] !== undefined &&
          ts.isIdentifier(n.arguments[0])
        ) {
          const decl = checker.getSymbolAtLocation(n.arguments[0])?.declarations?.[0];
          if (decl !== undefined && ts.isVariableDeclaration(decl) && beginsWithNativePath(decl.initializer)) {
            viaVariable.push(`${file}:${lineOf(sf as ts.SourceFile, n)} (${n.arguments[0].text})`);
          }
        }
        ts.forEachChild(n, walk);
      };
      walk(sf as ts.SourceFile);
    }
    expect(viaVariable, "a printed path compared in the host spelling through a variable: use lineNamesPath(line, path) or pathText").toEqual([]);
  });

  it("(t4) no test decides absoluteness by a leading `/` (`.startsWith(\"/\")`)", () => {
    const sites = sitesWhere(
      (n) =>
        ts.isCallExpression(n) &&
        calleeName(n) === "startsWith" &&
        n.arguments[0] !== undefined &&
        ts.isStringLiteralLike(n.arguments[0]) &&
        n.arguments[0].text === "/",
      files,
    );
    expect(sites.map(where), "a leading-/ absolute test reads C:\\… as relative: use printedRel (the flavor's isAbsolute)").toEqual([]);
  });

  it("(t5) no test declares toPosix, and the one canonicalPath delegates to realTargetPath", () => {
    const toPosixDecls = sitesWhere(
      (n) =>
        (ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n) || ts.isParameter(n) || ts.isImportSpecifier(n) || ts.isBindingElement(n)) &&
        n.name !== undefined &&
        ts.isIdentifier(n.name) &&
        n.name.text === "toPosix",
      files,
    );
    expect(toPosixDecls.map(where), "a second test-side spelling: compare through pathText or realTargetPath").toEqual([]);
    const decls = sitesWhere(
      (n) => (ts.isFunctionDeclaration(n) || ts.isVariableDeclaration(n)) && n.name !== undefined && ts.isIdentifier(n.name) && n.name.text === "canonicalPath",
      files,
    );
    expect(decls.map((d) => d.file), "the declarations named canonicalPath").toEqual(["install.test.ts"]);
    const fn = functionNamed(sourceOf("install.test.ts"), "canonicalPath");
    expect(fn, "no canonicalPath in install.test.ts").not.toBeNull();
    const calls = nodesUnder(fn as ts.Node, ts.isCallExpression).map((c) => calleeName(c));
    expect(calls, "canonicalPath must delegate to user-file.ts realTargetPath").toContain("realTargetPath");
    expect(calls.filter((c) => c === "replace" || c === "replaceAll" || c === "native" || c === "toPosix"), "canonicalPath must not spell the path itself").toEqual([]);
  });

  it("(t6) no test links to a rooted, drive-less literal target: every link target is built by the host (or classified with its reason)", () => {
    // WINDOWS.md row 319 (plan 34-23, D-21): Windows resolves a drive-less rooted link target against the
    // current drive, so `symlinkSync("/some/where", …)` reads back as `D:\some\where` and a compared record
    // differs. The link makers are symlinkSync, fs.promises symlink and scripts/check-platform-shapes.ts
    // stageSymlinkOrSkip, plus every local function in a scanned file that hands its own first parameter
    // to a link maker as the target (derived to a fixed point, so a wrapper of a wrapper counts). A target
    // is rooted and drive-less when it is a string literal, or a template whose literal head, begins with
    // `/` or `\`, directly or through a local variable whose initializer is one (resolved by the checker).
    const program = ts.createProgram(
      files.map((f) => join(INSTALL_DIR, f)),
      { noResolve: true, noLib: true, types: [] },
    );
    const checker = program.getTypeChecker();
    const rootedText = (e: ts.Expression | undefined): string | null => {
      if (e === undefined) return null;
      if (ts.isParenthesizedExpression(e)) return rootedText(e.expression);
      const text = ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e) ? e.text : ts.isTemplateExpression(e) ? e.head.text : null;
      return text !== null && /^[/\\]/.test(text) ? text : null;
    };
    const targetText = (e: ts.Expression | undefined): string | null => {
      const direct = rootedText(e);
      if (direct !== null || e === undefined || !ts.isIdentifier(e)) return direct;
      const decl = checker.getSymbolAtLocation(e)?.declarations?.[0];
      return decl !== undefined && ts.isVariableDeclaration(decl) ? rootedText(decl.initializer) : null;
    };
    const BASE_LINK_MAKERS = ["symlinkSync", "symlink", "stageSymlinkOrSkip"];
    const sites: (Site & { readonly target: string; readonly win32SkipFirst: boolean })[] = [];
    // Whether the innermost function around `n` guards the link before `n`: a classified site must skip a host
    // without the device (with its printed reason) before the link is made, not merely say so. Two guards count:
    // a `process.platform === "win32"` test, and (plan 50-10, for the plan 50-07 conversions, D-06) a measured
    // `.isCharacterDevice()` read, written in the function or in the initializer of a variable the function reads
    // (installer-write-set.test.ts DEV_ZERO_ABSENT).
    const win32SkipFirst = (n: ts.Node, sf: ts.SourceFile): boolean => {
      let fn: ts.Node | undefined = n.parent;
      while (fn !== undefined && !ts.isFunctionLike(fn)) fn = fn.parent;
      if (fn === undefined) return false;
      const before = (x: ts.Node): boolean => x.end <= n.getStart(sf);
      const platformTest = nodesUnder(fn, ts.isBinaryExpression).some(
        (b) =>
          b.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken &&
          before(b) &&
          [b.left, b.right].some((x) => ts.isPropertyAccessExpression(x) && x.name.text === "platform" && ts.isIdentifier(x.expression) && x.expression.text === "process") &&
          [b.left, b.right].some((x) => ts.isStringLiteralLike(x) && x.text === "win32"),
      );
      if (platformTest) return true;
      const measuresDevice = (root: ts.Node): boolean =>
        nodesUnder(root, ts.isCallExpression).some((c) => ts.isPropertyAccessExpression(c.expression) && c.expression.name.text === "isCharacterDevice");
      if (nodesUnder(fn, ts.isCallExpression).some((c) => before(c) && measuresDevice(c))) return true;
      return nodesUnder(fn, ts.isIdentifier).some((id) => {
        if (!before(id)) return false;
        const decl = checker.getSymbolAtLocation(id)?.declarations?.[0];
        return decl !== undefined && ts.isVariableDeclaration(decl) && decl.initializer !== undefined && measuresDevice(decl.initializer);
      });
    };
    const wrappers: string[] = [];
    let makerCalls = 0;
    for (const file of files) {
      const sf = program.getSourceFile(join(INSTALL_DIR, file));
      expect(sf, `the program has no ${file}`).toBeDefined();
      // A function bound to a name, with its first parameter's name, for the wrapper derivation.
      const fns: { name: string; param: string; body: ts.Node }[] = [];
      const collect = (n: ts.Node): void => {
        const fn =
          ts.isFunctionDeclaration(n) && n.name !== undefined
            ? { name: n.name.text, node: n }
            : (ts.isArrowFunction(n) || ts.isFunctionExpression(n)) && ts.isVariableDeclaration(n.parent) && ts.isIdentifier(n.parent.name)
              ? { name: n.parent.name.text, node: n }
              : null;
        const first = fn?.node.parameters[0];
        if (fn !== null && first !== undefined && ts.isIdentifier(first.name) && fn.node.body !== undefined) {
          fns.push({ name: fn.name, param: first.name.text, body: fn.node.body });
        }
        ts.forEachChild(n, collect);
      };
      collect(sf as ts.SourceFile);
      const makers = new Set(BASE_LINK_MAKERS);
      const isMakerCall = (n: ts.Node): n is ts.CallExpression => {
        if (!ts.isCallExpression(n)) return false;
        const c = n.expression;
        if (ts.isIdentifier(c)) return makers.has(c.text);
        return ts.isPropertyAccessExpression(c) && BASE_LINK_MAKERS.includes(c.name.text);
      };
      for (let grew = true; grew; ) {
        grew = false;
        for (const f of fns) {
          if (makers.has(f.name)) continue;
          const passes = nodesUnder(f.body, isMakerCall).some((c) => c.arguments[0] !== undefined && ts.isIdentifier(c.arguments[0]) && c.arguments[0].text === f.param);
          if (passes) {
            makers.add(f.name);
            wrappers.push(`${file}:${f.name}`);
            grew = true;
          }
        }
      }
      const walk = (n: ts.Node): void => {
        if (isMakerCall(n)) {
          makerCalls += 1;
          const target = targetText(n.arguments[0]);
          if (target !== null) sites.push({ file, line: lineOf(sf as ts.SourceFile, n), scope: scopeOf(n), target, win32SkipFirst: win32SkipFirst(n, sf as ts.SourceFile) });
        }
        ts.forEachChild(n, walk);
      };
      walk(sf as ts.SourceFile);
    }
    // Vacuity floors: the scan saw link-making calls, and the derivation found the one wrapper that
    // carries the classified site below (installer-write-set.test.ts plantAt's local `link`).
    expect(makerCalls, "the scan found no link-making call at all: the rule is asking nothing").toBeGreaterThan(0);
    expect(wrappers, "the wrapper derivation no longer finds installer-write-set.test.ts link").toContain("installer-write-set.test.ts:link");

    const used = new Set<string>();
    const offenders: string[] = [];
    for (const s of sites) {
      const key = `${s.file}:${s.scope}:${s.target}`;
      if (CLASSIFIED_ROOTED_LINKS.has(key) && s.win32SkipFirst) {
        used.add(key);
        continue;
      }
      if (CLASSIFIED_ROOTED_LINKS.has(key)) {
        offenders.push(`${where(s)} links to ${JSON.stringify(s.target)} and is classified, but its function does not test process.platform === "win32" before the link`);
        continue;
      }
      offenders.push(`${where(s)} links to ${JSON.stringify(s.target)}`);
    }
    expect(offenders, "a link to a rooted, drive-less literal: Windows resolves it against the current drive. Build the target with join under the test's scratch directory").toEqual([]);
    expect(CLASSIFIED_ROOTED_LINKS.size, "the classified rooted-link map changed size").toBe(3);
    expect([...CLASSIFIED_ROOTED_LINKS.keys()].filter((k) => !used.has(k)), "a stale exemption: a classified rooted-link key that no derived site matched").toEqual([]);
  });
});

