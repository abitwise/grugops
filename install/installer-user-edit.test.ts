// installer-user-edit.test.ts — brief DC-2 on the user-edit side, as a class (plan 33.1-34;
// .planning/phases/33.1-phase-33-leftovers-guard-bypasses-first/33.1-GAP-PLANNING-BRIEF.md §1 and §2.1,
// the "DC-2, user edit" bullet; D-18, never delete user content).
//
// THE RULE. Uninstall deletes or edits a path only when an install record says install created or
// changed it, and the content still matches. An edit a user makes to a file install wrote is user
// content, so after install, then an edit to ANY installed file, then uninstall, the edit is still there.
// A file uninstall reports on is reported `left` or `skipped`, or with an edit line that says the rest of
// the file was preserved, and never as removed whole.
//
// THE FILE SET IS DERIVED, NEVER TYPED. INSTALLED_FILES is every file written by the copy-mode install
// variants of the ONE shared derivation, install/installer-paths.test-support.ts deriveWritePaths (plan
// 33.1-27): `default` (copy mode, `--yes`, the default checkpoints, so the ask rules are written),
// `checkpoints-notify` and `--migrate` over an old layout. Each file is edited in a copy of the tree
// installed by the first of those variants that wrote it, re-bound to the copy's directory with
// rebindMarker (the marker is bound to its directory, red-team B2 of plan 33.1-33; the copy is the same
// install moved). Its size is pinned as INSTALLED_FILE_COUNT, the excluded file included: a change that
// makes install write a new file turns this file red until the count is re-pinned with a reason.
//
// THE KINDS THIS COVERS. The derived set reaches every kind of entry install writes in the one install
// ledger of `.grugops/install.json` (plan 33.1-36, D-33 (b)): file entries (kit false: AGENTS.md, the
// runnables, the pointer files install created; kit true: every skill and adapter), dir entries (every
// directory, edited by adding a user file inside it), the gemini entry (`.gemini/settings.json`), the
// ask-rules entry (`.claude/settings.json`), block entries (CLAUDE.md and the Copilot file, edited after
// the block and, separately, inside it), and the marker's `target` binding (an edited copy that is NOT
// re-bound is changed by zero bytes). The test takes the kind list from install-marker.ts LEDGER_KINDS,
// asserts its count, and asserts that each kind names at least one path in the set, so the coverage
// cannot silently lose a kind.
//
// DECLARED EXCLUSIONS, COUNTED:
//   - the `--symlink` variant. Editing one of its links edits the kit source in the shared kit home, not
//     a user copy in the repository; install's own link at a kit path, and a re-pointed link, are
//     covered by install/uninstall-removal.test.ts and plan 33.1-30's kit-file cases. The test asserts
//     that the symlink variant writes no path the copy-mode variants do not, so excluding it drops no
//     path from the set.
//   - EXCLUDED = { .grugops/install.json }: install's own record. Uninstall removes it by design once it
//     reads as install's marker for this directory and everything it records is discharged (plan 33.1-39);
//     a key a user adds to it is not preserved then. It is counted in INSTALLED_FILE_COUNT.
//
// THE MARKER AFTER AN EDIT (plan 33.1-39, review WR-02, D-33 (b)). An edited file uninstall leaves holds the
// marker: the run exits 0, the marker is kept and its ledger lists exactly the entries left. Which entries
// those are is DERIVED from the edit and the installed ledger, never typed: the `file` entry at the edited
// path, unless the ledger also has a `block` entry there (a pointer file, whose content of install's is the
// block: the block is removed and what is left is the user's). An edit whose path holds no such entry
// (a settings file, whose recorded change is reversed; seeded state; a backup) leaves no recorded item, so
// the marker is removed.
//
// KNOWN EXCEPTIONS, DECLARED AND COUNTED (red-team carry items 12 and 13; a human decision is pending at
// plan 33.1-35, so their behaviour is NOT changed here). Each has a case below that asserts the exception
// still reproduces, so the count stays honest: when plan 33.1-35 changes the behaviour, that case turns
// red and the exception is taken off this list.
//   12  removeAskRules removes an ask rule by its NAME in the ask-rules entry and never checks
//       askContent against the current permissions.ask. A user who deletes install's rule and later adds
//       the same rule string loses it at uninstall.
//   13  a re-install over an unreadable .claude/settings.json (here: a hard link, which install refuses
//       to read) resets the ask ledger, so the next uninstall leaves install's rules in the file and says
//       there is no record that install added them. No user byte is lost; install's rules are left.
//
// MUTATION PROOFS are recorded in 33.1-34-SUMMARY.md: each record gate of uninstall.ts was broken in turn
// (tsc exit 0 and a changed .js first) and this file went red on the file that gate protects.
//
// Drives the COMMITTED install/install.js and install/uninstall.js (npm run build first). Hermetic:
// HOME, GRUGOPS_HOME and TARGET are scratch directories removed at the end; the real repository and the
// real home are never targeted. Clear professional voice: this is a safety surface.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect, afterAll } from "vitest";
import { cpSync, existsSync, linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import {
  MARKER_REL,
  type Run,
  type VariantName,
  type VariantRun,
  deriveWritePaths,
  lineNamesPath,
  normalizeIso,
  pathText,
  rebindMarker,
  runInstall,
  runUninstall,
  snapshotTree,
  storedMode,
  makeRepoMarker,
} from "./installer-paths.test-support.js";
import { IGNORE_OPEN, KINDS_BY_SCOPE, LEDGER_KINDS, fileRecord } from "./install-marker.js";
import { askRecord, blockRecords, fileRecords, ledgerOf, readMarkerObject, withLedger, type RawEntry } from "./ledger.test-support.js";

// 2026-11-28, plan 46-03 (D-14): the scratch root is a repository (makeRepoMarker), so install and --migrate do not refuse the targets below it.
const SCRATCH = makeRepoMarker(realpathSync(mkdtempSync(join(tmpdir(), "grugops-useredit-"))));
afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));
let seq = 0;
function fresh(tag: string): string {
  const d = join(SCRATCH, `${tag}-${seq++}`);
  mkdirSync(d, { recursive: true });
  return d;
}

const NO_STACK = /^\s+at .+\(.+:\d+:\d+\)$/m;
const at = (t: string, rel: string): string => join(t, ...rel.split("/"));

// ── the derived set (plan 33.1-27's one derivation) ─────────────────────────────────────────────
const SET = deriveWritePaths(fresh("derive"));

/** The copy-mode variants, in the order a file's editing tree is chosen. */
const COPY_VARIANTS: readonly VariantName[] = ["default", "checkpoints-notify", "migrate"];
/** The one excluded variant, with its reason. */
const EXCLUDED_VARIANT = {
  name: "symlink" as VariantName,
  why:
    "editing a link at a kit path edits the kit source in the shared kit home, not a user copy in the " +
    "repository; install's own link and a re-pointed link are covered by uninstall-removal.test.ts and " +
    "plan 33.1-30's kit-file cases",
};
/** The one declared file exclusion, with its reason. */
const EXCLUDED: ReadonlyMap<string, string> = new Map([
  [MARKER_REL, "install's own record; uninstall removes it by design when it reads as install's marker for this directory (ownsMarker, plan 33.1-33)"],
]);

/** Every file (never a link, never a directory) a copy-mode variant wrote, with the variant whose tree it is edited in. */
const INSTALLED: ReadonlyArray<{ readonly path: string; readonly variant: VariantName }> = SET.paths
  .filter((w) => COPY_VARIANTS.some((v) => w.kinds[v] === "file"))
  .map((w) => ({ path: w.path, variant: COPY_VARIANTS.find((v) => w.kinds[v] === "file")! }));
const INSTALLED_FILES: readonly string[] = INSTALLED.map((e) => e.path);
/**
 * Pinned, the excluded marker included. A plan that makes install write a new file changes this and
 * must re-pin it with a reason. 58 on 2026-09-30 (plan 33.1-34): 57 edited, plus the excluded marker.
 * 59 on 2026-10-06 (plan 34-04): `.pi/prompts/grugops.md` entered as a file (edited in: default), and
 * `.pi` and `.pi/prompts` entered INSTALLED_DIRS (27 -> 29), because install now writes the Pi prompt
 * template unconditionally (D-17). Derived listing line: "INSTALLED_FILES (59, from default,
 * checkpoints-notify, migrate)".
 * 61 on 2026-10-11 (plan 34.1-01, D-08, D-11): `.agents/skills/grugops/SKILL.md` and `.opencode/commands/grugops.md`
 * entered as files (edited in: default), and `.agents`, `.agents/skills`, `.agents/skills/grugops`, `.opencode` and
 * `.opencode/commands` entered INSTALLED_DIRS (29 -> 34), because install writes the whole-file host entry of each
 * chosen agent and this test chooses every agent (runInstall's withAgentFlags). 59 -> 61.
 * 60 on 2026-10-11 (plan 34.1-03, D-12): `.gemini/settings.json` left the files and `.gemini` left INSTALLED_DIRS
 * (34 -> 33), because install no longer creates them. A user edit to a settings file an earlier install created is
 * held by the legacy-seeded rows (install/installer-marker-retention.test.ts WR-03, install/install.test.ts "Gemini
 * settings ownership"). 61 -> 60.
 * 61 on 2026-10-12 (plan 34.1-09, D-14): `opencode.json` entered as a file (edited in: default), because an install that
 * chooses OpenCode with the kit home under HOME creates it holding the OpenCode external_directory rule (an
 * `opencode-permission` entry).
 * Its edit (a new top-level key) leaves `external_directory` as install left it, so uninstall takes out only the rule
 * and the containers install created, keeps the user's key, and says every other byte was preserved. 60 -> 61.
 * 62 on 2026-10-18 (quick task 261018-hs8, Task 1): `.agents/agents/grugops-orchestrator.md` entered as a file, because
 * install writes the launch agent of each chosen agent that has one (HostTool.launchAgent) and this test chooses every
 * agent; an edit to it is left byte for byte by uninstall, as for every other whole-file entry. 61 -> 62.
 * 65 on 2026-10-18 (quick task 261018-hs8, Task 2): the launch agents of OpenCode, Copilot CLI and Pi
 * (`.opencode/agents/grugops-orchestrator.md`, `.github/agents/grugops-orchestrator.agent.md`,
 * `.pi/grugops-orchestrator.md`) entered as files, for the same reason. Antigravity CLI's joined in Task 1, and Codex CLI has none. 62 -> 65.
 * 66 on 2026-10-18 (quick task 261018-hs8, Task 4): `tools/grugops/LICENSE` entered as a file, because install copies the
 * root LICENSE beside the runnables (a fifth RUNNABLES row); an edit to it is left byte for byte by uninstall, as for
 * every runnable. 65 -> 66.
 * 67 on 2026-10-21 (plan 36-02, LAYOUT-01, D-17): the seeded state moved under memory-bank/plans/ (the nine seed files
 * keep their count) and `memory-bank/plans/uat/.gitkeep` entered as a file, because seedState walks the seed tree; an
 * edit to it is left byte for byte by uninstall, as for every seeded file. Measured by this test's printed
 * INSTALLED_FILES. 66 -> 67.
 * 74 on 2026-10-22 (plan 37-13, SPLIT-05, D-04): `tools/grugops/state-check.js`, `tools/grugops/trace-render.js` and
 * `tools/grugops/state-roll.js` entered as files (three more RUNNABLES rows), and the v3 seed added
 * `memory-bank/plans/nfr/.gitkeep`, `memory-bank/plans/traceability/.gitkeep`, `memory-bank/plans/archive/.gitkeep` and
 * the layout marker `memory-bank/plans/.layout` (each variant installs into a target with no planning state, so the
 * marker is seeded); an edit to any of them is left byte for byte by uninstall. Measured by this test's printed
 * INSTALLED_FILES. 67 -> 74.
 * 75 on 2026-10-27, plan 37-40 (D-21, G-37-2): `tools/grugops/package.json` entered as a file, because install copies
 * install/runnable-package.json beside the programs (a ninth RUNNABLES row) so Node loads them as ES modules on a
 * commonjs host; an edit to it is left byte for byte by uninstall. Measured by this test's failing run (expected 75).
 * 74 -> 75.
 * 76 on 2026-10-29, plan 39-05 (TIER-01): `.claude/agents/grugops-tech-lead.md` entered as a file, because the Tech
 * Lead role renders one more adapter; an edit to it is left byte for byte by uninstall. Measured by this test's
 * failing run (expected 76). 75 -> 76.
 * 77 on 2026-10-29, plan 39-06 (TIER-05): `.claude/agents/grugops-designer.md` entered as a file, because the
 * Designer role renders one more adapter; an edit to it is left byte for byte by uninstall. Measured by this test's
 * failing run (expected 77). 76 -> 77.
 * 79 on 2026-10-29, plan 39-07 (TIER-02, D-13): `.claude/agents/grugops-software-engineer.md` left and `grugops-software-engineer-junior.md`, `-mid.md` and `-senior.md` entered, because software-engineer.md now declares three levels (one role, three adapters, no base adapter); an edit to any of them is left byte for byte by
 * uninstall. Measured by this test's failing run (expected 79). 77 -> 79.
 * 80 on 2026-11-04, plan 41-03 (RUN-05): `tools/grugops/claim.js` entered as a file (one more RUNNABLES row); an edit to it
 * is left byte for byte by uninstall, as for every runnable. Measured by this test's failing run (expected 80). 79 -> 80.
 * 81 on 2026-11-05, plan 41-09 (RUN-05, D-35): `tools/grugops/note.js` entered as a file (one more RUNNABLES row); an edit
 * to it is left byte for byte by uninstall, as for every runnable. Measured by this test's failing run (expected 81). 80 -> 81.
 * 82 on 2026-11-25, plan 44-03 (UP-02, D-08): `tools/grugops/upstream.js` entered as a file (one more RUNNABLES row); an
 * edit to it is left byte for byte by uninstall, as for every runnable. Measured by this test's failing run (expected 82). 81 -> 82.
 * 83 on 2026-11-26, plan 45-05 (BR-07): `memory-bank/plans/build-requests/.gitkeep` entered as a seeded file, because the
 * seed now carries the build-request folder's keeper. Measured by this test's failing run (expected 83). 82 -> 83.
 * MOVED 83 -> 220 ON 2026-12-03 BY PLAN 47-14 (D-27): 137 files entered, the six Consultant adapters under .claude/agents/ (the base adapter and five lens adapters), the 130 committed host role sub-agent files (26 under each of .codex/agents/, .agents/agents/, .opencode/agents/, .github/agents/ and .pi/agents/), and .gitignore (plan 47-09's threads rule block, which install creates in an empty target). Measured by this
 * test's failing run (expected 220).
 * 221 on 2026-12-09, plan 47.1-23 (G-47.1-1): `.grugops/test-skips.md` entered as a seeded file, because the seed now
 * carries the empty test skip registry. Measured by this test's failing run (expected 221). 220 -> 221.
 * 223 on 2026-12-17, plan 49-07 (BOUND-01, RECOV-02, RECOV-03): `tools/grugops/run-bounded.js` and `tools/grugops/recover.js` entered as
 * files (two more RUNNABLES rows); an edit to either is left byte for byte by uninstall, as for every runnable. Measured
 * by this test's failing run (expected 223). 221 -> 223.
 */
const INSTALLED_FILE_COUNT = 223;

/** Every directory a copy-mode variant created, with the variant whose tree it is edited in. */
const INSTALLED_DIRS: ReadonlyArray<{ readonly path: string; readonly variant: VariantName }> = SET.paths
  .filter((w) => COPY_VARIANTS.some((v) => w.kinds[v] === "dir"))
  .map((w) => ({ path: w.path, variant: COPY_VARIANTS.find((v) => w.kinds[v] === "dir")! }));

/** The two known exceptions (red-team carry items 12 and 13), counted; see the header. */
const KNOWN_EXCEPTIONS = ["12 ask rules removed by name", "13 unreadable settings reset the ask ledger"] as const;
const KNOWN_EXCEPTION_COUNT = 2;

/** normalized path → the real relative path in a variant's installed tree (the `<ISO>` segments filled in). */
const REAL_NAMES = new Map<VariantName, Map<string, string>>();
function realRel(v: VariantRun, normalized: string): string {
  let m = REAL_NAMES.get(v.name);
  if (m === undefined) {
    m = new Map();
    for (const row of snapshotTree(v.target).split("\n")) {
      const rel = row.endsWith("/ DIR") ? row.slice(0, -"/ DIR".length) : row.slice(0, row.search(/ (LINK |[0-9a-f]{64}$|OTHER$)/));
      m.set(normalizeIso(rel), rel);
    }
    REAL_NAMES.set(v.name, m);
  }
  const r = m.get(normalized);
  if (r === undefined) throw new Error(`${normalized} is not in the ${v.name} variant's installed tree`);
  return r;
}

/** A copy of `v`'s installed tree, links kept verbatim, re-bound to the copy (unless `bind` is false). */
function copyOf(v: VariantRun, tag: string, bind = true): string {
  const t = fresh(tag);
  cpSync(v.target, t, { recursive: true, verbatimSymlinks: true });
  if (bind) rebindMarker(t);
  return t;
}

function uninstall(v: VariantRun, t: string, dryRun = false): Run {
  const r = runUninstall(t, v.grugopsHome, { dryRun, home: fresh("home"), timeoutMs: 120_000 });
  expect(r.error, "the uninstaller could not be run").toBeUndefined();
  expect(r.stderr, "stack trace on stderr").not.toMatch(NO_STACK);
  return r;
}

/**
 * The report lines whose message names `rel` (relative, or absolute under `t`). Both are compared in the
 * product's one spelling (plan 34-12, D-19, WIN-1): an absolute print through lineNamesPath, so a Windows
 * print that mixes `\` and `/` is matched rather than silently skipped. Matching nothing would let
 * expectNoWholeFileRemoval pass vacuously.
 */
function linesNaming(stdout: string, t: string, rel: string): Array<{ label: string; msg: string }> {
  const abs = at(t, rel);
  const out: Array<{ label: string; msg: string }> = [];
  for (const line of stdout.split("\n")) {
    const m = /^ {2}(\S+)\s+(.+)$/.exec(line);
    if (m === null) continue;
    const msg = m[2];
    const text = pathText(msg);
    const namesRel = text === rel || text.startsWith(`${rel} `);
    if (namesRel || lineNamesPath(msg, abs)) out.push({ label: m[1], msg });
  }
  return out;
}

/** A line about F is allowed only when it keeps F: `left`, `skipped`, or an edit that preserved the rest. */
function expectNoWholeFileRemoval(stdout: string, t: string, rel: string): void {
  for (const { label, msg } of linesNaming(stdout, t, rel)) {
    const ok = label === "left" || label === "skipped" || /preserved/.test(msg);
    expect(ok, `uninstall reported ${rel} as "${label} ${msg}", which is not left, skipped or an edit that preserved the rest`).toBe(true);
  }
}

const isJson = (rel: string): boolean => rel.endsWith(".json");
const editLine = (rel: string): string => `user edit ${rel}\n`;

/** Edit the file: a new top-level key in a JSON file (2-space JSON), an appended line anywhere else. */
function edit(p: string, rel: string): void {
  if (isJson(rel)) {
    const o = JSON.parse(readFileSync(p, "utf8")) as Record<string, unknown>;
    o.userEdit = rel;
    writeFileSync(p, JSON.stringify(o, null, 2) + "\n");
  } else {
    writeFileSync(p, readFileSync(p, "utf8") + editLine(rel));
  }
}

function expectEditSurvives(p: string, rel: string, stdout: string): void {
  expect(existsSync(p), `${rel} is gone after uninstall; the user's edit was lost\n${stdout}`).toBe(true);
  const text = readFileSync(p, "utf8");
  if (isJson(rel)) {
    expect((JSON.parse(text) as Record<string, unknown>).userEdit, `${rel} lost the user's key\n${stdout}`).toBe(rel);
  } else {
    expect(text.includes(editLine(rel)), `${rel} lost the user's line\n${stdout}`).toBe(true);
  }
}

const markerLedgers = (t: string): Record<string, unknown> => JSON.parse(readFileSync(at(t, MARKER_REL), "utf8")) as Record<string, unknown>;

/** A kept ledger's entries that hold the marker (file, block, and a gemini or ask-rules entry that claims something). */
function holdingKeys(entries: readonly RawEntry[]): string[] {
  return entries
    .filter((e) => {
      if (e.kind === "file" || e.kind === "block") return true;
      if (e.kind === "gemini") return e.addedEntry === true || e.createdFile === true;
      if (e.kind === "ask-rules") return (Array.isArray(e.added) && e.added.length > 0) || e.createdFile === true || e.createdPermissions === true || e.createdAsk === true;
      return false;
    })
    .map((e) => `${e.path}#${e.kind}`)
    .sort();
}

/** The marker rule after editing `rel` (plan 33.1-39): derived from the installed ledger, see the header. */
function expectMarkerAfterEdit(installedLedger: readonly RawEntry[], t: string, rel: string, u: Run): void {
  const pointer = installedLedger.some((e) => e.kind === "block" && e.path === rel);
  const held = installedLedger.filter((e) => e.kind === "file" && e.path === rel && !pointer).map((e) => `${e.path}#${e.kind}`);
  expect(u.status, `exit ${u.status}\n${u.stdout}`).toBe(0);
  if (held.length === 0) {
    expect(existsSync(at(t, MARKER_REL)), `no recorded item was left, but the marker was kept\n${u.stdout}`).toBe(false);
    return;
  }
  expect(existsSync(at(t, MARKER_REL)), `${rel} was left, but the marker was removed\n${u.stdout}`).toBe(true);
  expect(holdingKeys(ledgerOf(markerLedgers(t))), "the kept ledger's holding entries are not exactly the edited file's").toEqual(held);
  expect(u.stdout).toContain(`== uninstall complete — ${held.length} recorded item(s) left in place; ${MARKER_REL} kept to record them ==`);
}

describe("every edit to every installed file survives uninstall (brief DC-2 user edit, plan 33.1-34)", () => {
  it("INSTALLED_FILES is the derived set of every copy-mode variant's files, its size is INSTALLED_FILE_COUNT, and the exclusions are declared", () => {
    for (const v of SET.variants) expect(v.run.status, `the ${v.name} install did not exit 0\n${v.run.stdout}`).toBe(0);
    console.log(
      `INSTALLED_FILES (${INSTALLED_FILES.length}, from ${COPY_VARIANTS.join(", ")}):\n` +
        INSTALLED.map((e) => `${e.path}  [edited in: ${e.variant}]${EXCLUDED.has(e.path) ? "  EXCLUDED" : ""}`).join("\n"),
    );
    console.log(`INSTALLED_FILE_COUNT=${INSTALLED_FILE_COUNT}`);
    console.log(`EXCLUDED (${EXCLUDED.size}): ${[...EXCLUDED].map(([p, why]) => `${p} — ${why}`).join("; ")}`);
    console.log(`EXCLUDED variant: ${EXCLUDED_VARIANT.name} — ${EXCLUDED_VARIANT.why}`);
    console.log(`INSTALLED_DIRS (${INSTALLED_DIRS.length}): ${INSTALLED_DIRS.map((d) => d.path).join(", ")}`);
    console.log(`KNOWN_EXCEPTIONS (${KNOWN_EXCEPTION_COUNT}): ${KNOWN_EXCEPTIONS.join("; ")}`);
    expect(INSTALLED_FILES.length).toBe(INSTALLED_FILE_COUNT);
    expect(INSTALLED_FILES.length).toBeGreaterThanOrEqual(30);
    expect(EXCLUDED.size).toBe(1);
    for (const p of EXCLUDED.keys()) expect(INSTALLED_FILES, `the excluded ${p} is not an installed file`).toContain(p);
    expect(KNOWN_EXCEPTIONS.length).toBe(KNOWN_EXCEPTION_COUNT);
    // The copy-mode variants write files, never links, at every file path.
    for (const w of SET.paths) {
      for (const v of COPY_VARIANTS) expect(w.kinds[v], `${w.path}: the ${v} variant wrote a link`).not.toBe("symlink");
    }
    // Excluding the symlink variant drops no path: every path it writes a copy-mode variant writes too.
    const symlinkOnly = SET.paths.filter((w) => w.variants.every((v) => v === EXCLUDED_VARIANT.name)).map((w) => w.path);
    expect(symlinkOnly, `paths only the ${EXCLUDED_VARIANT.name} variant writes`).toEqual([]);
  });

  it("each LEDGER_KINDS kind in the default install's ledger names at least one path in the derived set (the coverage cannot lose a kind)", () => {
    const m = markerLedgers(SET.variant("default").target);
    const files = new Set(INSTALLED_FILES);
    const dirs = new Set(INSTALLED_DIRS.map((d) => d.path));
    const entries = ledgerOf(m);
    // The kind list comes from install-marker.ts, and its count is asserted, so a new kind is noticed. Of
    // the seven kinds (plan 33.1-37), `kit` lives only in the kit-home record, and `backup` is in a target's
    // ledger only once install records the target backups it makes (plan 33.1-40; a default install makes
    // none). `gemini` is written by no install since phase 34.1 D-12 (an earlier install's entry is carried
    // verbatim; the legacy-seeded rows named at INSTALLED_FILE_COUNT cover a user edit under it). The three are
    // named here, so the five the default install writes are the rest (eight kinds, five written, since plan 34.1-09
    // added `opencode-permission`, D-14, which a default install writes into opencode.json).
    expect(LEDGER_KINDS.length).toBe(8);
    const notWritten = ["gemini", "backup", "kit"];
    const defaultKinds = KINDS_BY_SCOPE.target.filter((k) => !notWritten.includes(k));
    expect(defaultKinds.length).toBe(5);
    expect(LEDGER_KINDS.filter((k) => !defaultKinds.includes(k))).toEqual(notWritten);
    for (const kind of defaultKinds) {
      const paths = entries.filter((e) => e.kind === kind).map((e) => e.path);
      const set = kind === "dir" ? dirs : files;
      expect(paths.length, `the ledger has no ${kind} entry`).toBeGreaterThan(0);
      for (const p of paths) expect(set.has(p), `a ${kind} entry names ${p}, which is not in the derived set`).toBe(true);
    }
    // Both halves of the file kind (what install created, and the kit files D-32 governs) are reached.
    for (const kit of [false, true]) {
      expect(entries.some((e) => e.kind === "file" && e.kit === kit), `no file entry with kit ${kit}`).toBe(true);
    }
    // Every entry's kind is one of LEDGER_KINDS.
    expect(entries.filter((e) => !(LEDGER_KINDS as readonly string[]).includes(e.kind)).map((e) => e.kind)).toEqual([]);
    // The binding.
    expect(typeof m.target === "string" && files.has(MARKER_REL), "the marker's target binding").toBe(true);
    // The marker keys are exactly install's, so a new field is noticed.
    const known = new Set(["kitVersion", "grugopsHome", "kitRoot", "installMode", "target", "agents", "ledger"]);
    expect(Object.keys(m).filter((k) => !known.has(k)), "a marker key this test does not cover").toEqual([]);
  });

  it("the marker rule after an edit is reached both ways over the derived set (plan 33.1-39): some edits leave a recorded item, some leave none", () => {
    const entries = ledgerOf(markerLedgers(SET.variant("default").target));
    const pointers = new Set(entries.filter((e) => e.kind === "block").map((e) => e.path));
    const holds = (rel: string): boolean => entries.some((e) => e.kind === "file" && e.path === rel && !pointers.has(rel));
    const edited = INSTALLED_FILES.filter((rel) => !EXCLUDED.has(rel));
    expect(edited.filter(holds).length, "no edited file leaves a recorded item").toBeGreaterThan(0);
    expect(edited.filter((rel) => !holds(rel)).length, "every edited file leaves a recorded item").toBeGreaterThan(0);
    expect(pointers.size, "the pointer-file arm is not reached").toBeGreaterThan(0);
  });

  for (const { path: rel, variant } of INSTALLED) {
    if (EXCLUDED.has(rel)) continue;
    it(`${rel} (edited in the ${variant} install): the user's ${isJson(rel) ? "key" : "line"} survives uninstall, and the file is never reported removed whole`, () => {
      const v = SET.variant(variant);
      const r = realRel(v, rel);
      const t = copyOf(v, `edit-${variant}`);
      const p = at(t, r);
      const installedLedger = ledgerOf(markerLedgers(t));
      edit(p, rel);
      const u = uninstall(v, t);
      expect([0, 3], `exit ${u.status}\n${u.stdout}`).toContain(u.status);
      expectEditSurvives(p, rel, u.stdout);
      expectNoWholeFileRemoval(u.stdout, t, r);
      expectMarkerAfterEdit(installedLedger, t, r, u);
    }, 30_000);
  }

  // Block entries: a line the user writes INSIDE the grugops block (red-team carry item 4). The set is
  // the default install's block entries, not a typed list.
  const BLOCK_FILES = Object.keys(blockRecords(markerLedgers(SET.variant("default").target)));
  for (const rel of BLOCK_FILES) {
    it(`${rel}: a line the user writes inside the grugops block survives uninstall (its block entry)`, () => {
      const v = SET.variant("default");
      const t = copyOf(v, "inside-block");
      const p = at(t, rel);
      const lines = readFileSync(p, "utf8").split("\n");
      // The route carriers' HTML-comment open lines, and (plan 47-09, D-28) the `.gitignore` block's `#` open line.
      const open = lines.findIndex((l) => /^<!-- GSD:grugops-.*start-here -->$/.test(l) || l === IGNORE_OPEN);
      expect(open, `${rel} has no grugops open marker line`).toBeGreaterThanOrEqual(0);
      const userLine = `user edit inside the block of ${rel}`;
      lines.splice(open + 1, 0, userLine);
      writeFileSync(p, lines.join("\n"));
      const u = uninstall(v, t);
      expect([0, 3], `exit ${u.status}\n${u.stdout}`).toContain(u.status);
      expect(existsSync(p), `${rel} is gone\n${u.stdout}`).toBe(true);
      expect(readFileSync(p, "utf8"), `${rel} lost the line inside the block\n${u.stdout}`).toContain(userLine);
      expectNoWholeFileRemoval(u.stdout, t, rel);
    }, 30_000);
  }

  // Dir entries: a file the user adds inside a directory install created.
  for (const { path: rel, variant } of INSTALLED_DIRS) {
    it(`${rel}/ (created by the ${variant} install): a file the user adds inside it survives uninstall, and so does the directory`, () => {
      const v = SET.variant(variant);
      const r = realRel(v, rel);
      const t = copyOf(v, `dir-${variant}`);
      const p = join(at(t, r), "user-added-file.txt");
      writeFileSync(p, `a file the user added in ${rel}\n`);
      const u = uninstall(v, t);
      expect([0, 3], `exit ${u.status}\n${u.stdout}`).toContain(u.status);
      expect(existsSync(p), `the user's file in ${rel}/ is gone\n${u.stdout}`).toBe(true);
    }, 30_000);
  }

  it("the marker's `target` binding: an edited copy that is NOT re-bound is changed by zero bytes, real and DRY_RUN", () => {
    const v = SET.variant("default");
    for (const dryRun of [false, true]) {
      const t = copyOf(v, `unbound-${dryRun ? "dry" : "real"}`, false);
      edit(at(t, "CLAUDE.md"), "CLAUDE.md");
      edit(at(t, ".claude/settings.json"), ".claude/settings.json");
      const before = snapshotTree(t);
      const u = uninstall(v, t, dryRun);
      expect(u.status, u.stdout).toBe(3);
      expect(snapshotTree(t), `uninstall changed a copy whose marker names another directory\n${u.stdout}`).toBe(before);
    }
  });

  it("KNOWN EXCEPTION 12 still reproduces (pending plan 33.1-35): a rule the user deleted and later added again is removed by name", () => {
    const v = SET.variant("default");
    const t = copyOf(v, "exception-12");
    const p = at(t, ".claude/settings.json");
    const o = JSON.parse(readFileSync(p, "utf8")) as { permissions: { ask: string[] } };
    const rule = "Bash(git push *)";
    expect(o.permissions.ask).toContain(rule);
    // The user deletes install's rule, then later adds the same rule string back, at the end of the list.
    o.permissions.ask = [...o.permissions.ask.filter((x) => x !== rule), rule];
    writeFileSync(p, JSON.stringify(o, null, 2) + "\n");
    const u = uninstall(v, t);
    expect([0, 3]).toContain(u.status);
    const after = existsSync(p) ? (JSON.parse(readFileSync(p, "utf8")) as { permissions?: { ask?: string[] } }) : {};
    const kept = (after.permissions?.ask ?? []).includes(rule);
    expect(kept, "exception 12 no longer reproduces: the user's re-added rule survived. Take item 12 off KNOWN_EXCEPTIONS and turn this case into a survives-case.").toBe(false);
  });

  it("KNOWN EXCEPTION 13 still reproduces (pending plan 33.1-35): a re-install over an unreadable .claude/settings.json resets the ask ledger, and uninstall then leaves install's rules; the user's key survives", () => {
    const v = SET.variant("default");
    const t = copyOf(v, "exception-13");
    const p = at(t, ".claude/settings.json");
    edit(p, ".claude/settings.json");
    // A hard link is a settings file install refuses to read (plan 33.1-29).
    const second = join(fresh("second-name"), "settings.json");
    linkSync(p, second);
    const re = runInstall(t, v.grugopsHome, [], { home: fresh("home"), timeoutMs: 180_000 });
    expect(re.stderr).not.toMatch(NO_STACK);
    expect(re.status, re.stdout).toBe(3);
    rmSync(second);
    const ledger = askRecord(markerLedgers(t)) as { added: unknown[] };
    expect(ledger.added.length, "exception 13 no longer reproduces: the re-install kept the ask ledger. Take item 13 off KNOWN_EXCEPTIONS.").toBe(0);
    const u = uninstall(v, t);
    expect([0, 3]).toContain(u.status);
    expectEditSurvives(p, ".claude/settings.json", u.stdout);
    const ask = (JSON.parse(readFileSync(p, "utf8")) as { permissions: { ask: string[] } }).permissions.ask;
    expect(ask.length, "install's rules are left in place (the ledger claims none of them)").toBeGreaterThan(0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE KIT CARRY (red-team of plan 33.1-36, plan 33.1-37 Task 4). An identical kit file is recorded only
// as a carry: the previous `ok` ledger holds a kit-true entry for the path AND owns answers owned. Byte
// identity with the NEW kit source is never the proof.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

describe("the kit carry: an identical kit file keeps its record only by owns, never by identity with the kit source (plan 33.1-37)", () => {
  function installed(tag: string): { t: string; home: string; kitHome: string } {
    const t = fresh(tag);
    const home = fresh("home");
    const kitHome = join(home, ".grugops");
    const r = runInstall(t, kitHome, [], { home, timeoutMs: 180_000 });
    expect(r.status, r.stdout).toBe(0);
    return { t, home, kitHome };
  }

  it("a re-install over files that still hold their record carries every kit-true entry, and uninstall removes them as before", () => {
    const { t, home, kitHome } = installed("carry");
    const before = fileRecords(readMarkerObject(t), true);
    expect(Object.keys(before).length, "PREMISE: the install recorded kit files").toBeGreaterThan(0);
    const r = runInstall(t, kitHome, [], { home, timeoutMs: 180_000 });
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout, "a recorded kit file was reported left").not.toMatch(/^ {2}left\s+\.claude\//m);
    expect(fileRecords(readMarkerObject(t), true)).toEqual(before);
    const u = runUninstall(t, kitHome, { home, timeoutMs: 120_000 });
    expect(u.status, u.stdout).toBe(0);
    for (const rel of Object.keys(before)) expect(existsSync(at(t, rel)), `${rel} was not removed`).toBe(false);
  });

  it("a kit file identical to the kit source whose recorded content no longer holds is not carried: it is reported left, dropped from the ledger, and survives uninstall", () => {
    const { t, home, kitHome } = installed("no-carry");
    const kit = fileRecords(readMarkerObject(t), true);
    const rel = Object.keys(kit).sort()[0];
    // The record says install wrote other bytes; the file holds exactly what install would write now.
    // Only the bytes differ: the mode is the one the platform stored for the file (WIN-2, plan 34-14 rule (d)),
    // so on a platform that keeps only the read-only bit the record cannot differ in mode as well.
    const forged = fileRecord("bytes install did not write here\n", storedMode(at(t, rel)));
    const m = withLedger(readMarkerObject(t), (entries) => {
      for (const e of entries) if (e.kind === "file" && e.path === rel) e.content = forged;
    });
    writeFileSync(at(t, MARKER_REL), JSON.stringify(m, null, 2) + "\n");
    const bytes = readFileSync(at(t, rel));
    const r = runInstall(t, kitHome, [], { home, timeoutMs: 180_000 });
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout.split("\n").some((l) => l.startsWith(`  left`) && l.includes(rel)), `no left line for ${rel}\n${r.stdout}`).toBe(true);
    expect(Object.keys(fileRecords(readMarkerObject(t), true)), `${rel} is still recorded`).not.toContain(rel);
    const u = runUninstall(t, kitHome, { home, timeoutMs: 120_000 });
    expect([0, 3], u.stdout).toContain(u.status);
    expect(readFileSync(at(t, rel)).equals(bytes), `${rel} did not survive uninstall byte for byte`).toBe(true);
  });

  // The --symlink route of the same rule: install's own link at a kit path is the identical case for a link.
  // It keeps its record only as a carry; a link a user made to the same kit source is not install's.
  it("--symlink: a re-install carries install's own links (owns answers owned), and uninstall removes them", () => {
    const t = fresh("carry-link");
    const home = fresh("home");
    const kitHome = join(home, ".grugops");
    const i0 = runInstall(t, kitHome, ["--symlink"], { home, timeoutMs: 180_000 });
    expect(i0.status, i0.stdout).toBe(0);
    const before = fileRecords(readMarkerObject(t), true);
    const links = Object.keys(before).filter((rel) => before[rel].startsWith("link:"));
    expect(links.length, "PREMISE: a --symlink install recorded links at kit paths").toBeGreaterThan(0);
    const r = runInstall(t, kitHome, ["--symlink"], { home, timeoutMs: 180_000 });
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout, "a recorded kit link was reported left").not.toMatch(/^ {2}left\s+\.claude\//m);
    expect(fileRecords(readMarkerObject(t), true)).toEqual(before);
    const u = runUninstall(t, kitHome, { home, timeoutMs: 120_000 });
    expect(u.status, u.stdout).toBe(0);
    for (const rel of links) expect(existsSync(at(t, rel)) || isLink(at(t, rel)), `${rel} was not removed`).toBe(false);
  });

  it("--symlink: a link a user made to the kit source, with no record, is reported left, never recorded, and survives uninstall", () => {
    const home = fresh("home");
    const kitHome = join(home, ".grugops");
    const ref = fresh("link-ref");
    const i0 = runInstall(ref, kitHome, ["--symlink"], { home, timeoutMs: 180_000 });
    expect(i0.status, i0.stdout).toBe(0);
    const recs = fileRecords(readMarkerObject(ref), true);
    const links = Object.keys(recs).filter((rel) => recs[rel].startsWith("link:")).sort();
    expect(links.length, "PREMISE: the reference --symlink install recorded links").toBeGreaterThan(0);
    const t = fresh("handlink");
    for (const rel of links) {
      mkdirSync(dirname(at(t, rel)), { recursive: true });
      symlinkSync(recs[rel].slice("link:".length), at(t, rel));
    }
    const r = runInstall(t, kitHome, ["--symlink"], { home, timeoutMs: 180_000 });
    expect(r.status, r.stdout).toBe(0);
    for (const rel of links) {
      expect(r.stdout.split("\n").some((l) => /^ {2}left\s/.test(l) && l.includes(rel)), `no left line for ${rel}\n${r.stdout}`).toBe(true);
    }
    const recorded = Object.keys(fileRecords(readMarkerObject(t), true)).filter((rel) => links.includes(rel));
    expect(recorded, "a link the user made was recorded as install's").toEqual([]);
    const u = runUninstall(t, kitHome, { home, timeoutMs: 120_000 });
    expect([0, 3], u.stdout).toContain(u.status);
    for (const rel of links) {
      expect(isLink(at(t, rel)) && readlinkSync(at(t, rel)) === recs[rel].slice("link:".length), `${rel}: the user's link did not survive uninstall`).toBe(true);
    }
  });
});

function isLink(p: string): boolean {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}
