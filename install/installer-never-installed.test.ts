// installer-never-installed.test.ts — brief DC-2 on the never-installed side, as a class (plan 33.1-33;
// .planning/phases/33.1-phase-33-leftovers-guard-bypasses-first/33.1-GAP-PLANNING-BRIEF.md §1 and §2.1).
//
// THE RULE. Uninstall deletes or edits a path only when an install record says install created or
// changed it, and the content still matches. A repository grugops was never installed into holds no
// such record, so uninstall, real or previewed (DRY_RUN=1), changes it by ZERO bytes.
//
// THE PATH SET IS DERIVED, NEVER TYPED. WRITE_PATHS is the union of the files, links and directories
// written by every real install variant (default copy `--yes`, `--symlink`, `--migrate` over an old
// layout, and the checkpoints-at-notify configuration), taken from the ONE shared derivation,
// install/installer-paths.test-support.ts deriveWritePaths (plan 33.1-27), with the run's timestamp
// segments normalized. Its size is pinned as WRITE_PATH_COUNT: a change that makes install write a new
// path turns this file red until the count is re-pinned with a reason. A round-trip check asserts that
// every path uninstall changes after a real install is inside the set, so the set covers every path
// uninstall can touch.
//
// THE VARIANTS. Each is uninstalled twice, real and DRY_RUN, on two identical copies, and each copy's
// snapshotTree must be unchanged afterwards, with the kit home untouched:
//   FD  files and directories: a user-authored file at every file path (a JSON object naming the user
//       and the path at a `.json` path, text naming both elsewhere), and every directory path made.
//       The user's `.grugops/install.json` is not install's marker, so it is left (ownsMarker, plan
//       33.1-33): removeMarker used to delete it by its name alone.
//   D   directories only: every directory path made EMPTY, as a user would make it.
//   FI  install's own bytes, no record: a copy of each variant's installed tree with the marker taken
//       away (README §1's minimal copy path, or a copied tree). Every file holds exactly what install
//       wrote, so this is the case where content alone looks like install's. It holds the sentinel
//       blocks: a CLAUDE.md or Copilot block used to be removed by its presence, rewriting a file in a
//       repository with no marker (red-team carry item 11). The block entries of the install ledger (plan 33.1-33)
//       is the record uninstall now needs.
//   FM  install's own bytes under a foreign marker: the default variant's installed tree with the
//       marker replaced by a user's JSON object. Without ownsMarker that object read as an install
//       made before every ledger, and the legacy byte-identity fallback removed the verbatim skills.
//
// KNOWN EXCEPTIONS, DECLARED (red-team carry items 12 and 13; a human decision is pending at plan
// 33.1-35, so their behaviour is not changed here). They are on the INSTALLED side, where the record
// exists, and cannot change a never-installed target: with no marker the ask-rule pass removes
// nothing. They are listed so the census of this class is honest:
//   12  removeAskRules removes a rule by its NAME in the ask-rules entry of the ledger and never checks
//       askContent against the current permissions.ask, so a user who deletes install's rule and later
//       adds the same rule string loses it at uninstall. A whole-list check would strand all rules on
//       any user addition; a per-rule check needs a different record shape.
//   13  a re-install over an unreadable .claude/settings.json resets the ask ledger (plan 33.1-28 M8);
//       keeping it verbatim is unsafe until item 12's check exists.
//
// Drives the COMMITTED install/install.js and install/uninstall.js (npm run build first). Hermetic:
// HOME, GRUGOPS_HOME and TARGET are scratch directories removed at the end; the real repository and
// the real home are never targeted. Clear professional voice: this is a safety surface.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect, afterAll } from "vitest";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import {
  ISO_PLACEHOLDER,
  MARKER_REL,
  type Run,
  type VariantName,
  deriveWritePaths,
  describeWritePaths,
  normalizeIso,
  rebindMarker,
  runInstall,
  runUninstall,
  snapshotTree,
  makeRepoMarker,
} from "./installer-paths.test-support.js";
import { RETIRED_RECORD_NAMES, fileRecords, plantLegacyGemini, readMarkerObject, sixRecordShape } from "./ledger.test-support.js";
import { PI_PROMPT_REL } from "./host-tools.js";

// 2026-11-28, plan 46-03 (D-14): the scratch root is a repository (makeRepoMarker), so install and --migrate do not refuse the targets below it.
const SCRATCH = makeRepoMarker(realpathSync(mkdtempSync(join(tmpdir(), "grugops-never-"))));
afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));
let seq = 0;
function fresh(tag: string): string {
  const d = join(SCRATCH, `${tag}-${seq++}`);
  mkdirSync(d, { recursive: true });
  return d;
}

const NO_STACK = /^\s+at .+\(.+:\d+:\d+\)$/m;

// ── the derived write set (plan 33.1-27's one derivation) ──────────────────────────────────────
const SET = deriveWritePaths(fresh("derive"));
/** Every path any install variant writes: files and links, then directories. */
const WRITE_PATHS: readonly string[] = [...SET.files, ...SET.dirs];
/**
 * Pinned. A plan that makes install write a new path changes this and must re-pin it with a reason.
 * 58 files and links + 27 directories on 2026-09-30 (plan 33.1-33).
 * 59 files and links + 29 directories on 2026-10-06 (plan 34-04): `.pi/prompts/grugops.md` entered as a
 * file and `.pi` and `.pi/prompts` as directories, in every variant, because install now writes the Pi
 * prompt template unconditionally (D-17). Derived listing line: "WRITE_PATHS (88: 59 files and links,
 * 29 directories)".
 * 61 files and links + 34 directories on 2026-10-11 (plan 34.1-01, D-08, D-11): `.agents/skills/grugops/SKILL.md`
 * and `.opencode/commands/grugops.md` entered as files, and `.agents`, `.agents/skills`, `.agents/skills/grugops`,
 * `.opencode` and `.opencode/commands` as directories, in every variant, because install writes the whole-file host
 * entry (wholeFileEntryRels) of each chosen agent and this test chooses every agent (runInstall's withAgentFlags).
 * 88 -> 95.
 * 60 files and links + 33 directories on 2026-10-11 (plan 34.1-03, D-12): `.gemini/settings.json` and `.gemini` left,
 * in every variant, because install no longer reads, creates or edits the Gemini settings. 95 -> 93.
 * 61 files and links + 33 directories on 2026-10-12 (plan 34.1-09, D-14): `opencode.json` entered as a file, because an
 * install that chooses OpenCode with the kit home under HOME creates it holding the OpenCode external_directory rule.
 * Planted as a user's file in a never-installed target, uninstall changes none of its bytes (no marker, so no
 * opencode-permission entry). 93 -> 94.
 * 62 files and links + 34 directories on 2026-10-18 (quick task 261018-hs8, Task 1):
 * `.agents/agents/grugops-orchestrator.md` entered as a file and `.agents/agents` as a directory, in every variant,
 * because install writes the launch agent of each chosen agent that has one (HostTool.launchAgent, through
 * wholeFileEntryRels) and this test chooses every agent. 94 -> 96.
 * 65 files and links + 36 directories on 2026-10-18 (quick task 261018-hs8, Task 2): the launch agents of OpenCode,
 * Copilot CLI and Pi (`.opencode/agents/grugops-orchestrator.md`, `.github/agents/grugops-orchestrator.agent.md`,
 * `.pi/grugops-orchestrator.md`) entered as files, and `.opencode/agents` and `.github/agents` as directories (`.pi`
 * was already one), in every variant, for the same reason. Antigravity CLI's joined in Task 1, and Codex CLI has none. 96 -> 101.
 * 66 files and links + 36 directories on 2026-10-18 (quick task 261018-hs8, Task 4): `tools/grugops/LICENSE` entered as
 * a file, in every variant, because install copies the root LICENSE beside the runnables (a fifth RUNNABLES row);
 * `tools/grugops` was already a directory. 101 -> 102.
 * 67 files and links + 37 directories on 2026-10-21 (plan 36-02, LAYOUT-01, D-17): the seeded directories moved
 * under memory-bank/plans/ (the pre-v3 root directory left, `memory-bank/plans` entered; `memory-bank` was already
 * one, and the five subdirectories and nine seed files moved with the same count), and `memory-bank/plans/uat`
 * entered as a directory with `memory-bank/plans/uat/.gitkeep` as a file, in every variant. Measured by this test's
 * printed union. 102 -> 104.
 * 70 files and links + 37 directories on 2026-10-22 (plan 37-13, SPLIT-05): `tools/grugops/state-check.js`,
 * `tools/grugops/trace-render.js` and `tools/grugops/state-roll.js` entered as files, in every variant, because install
 * materializes the three state runnables (three more RUNNABLES rows); `tools/grugops` was already a directory.
 * Measured by this test's printed union. 104 -> 107.
 * 74 files and links + 40 directories on 2026-10-22 (plan 37-13, D-04, SPLIT-01, SPLIT-02): the v3 seed added
 * `memory-bank/plans/nfr/.gitkeep`, `memory-bank/plans/traceability/.gitkeep`, `memory-bank/plans/archive/.gitkeep`
 * and the layout marker `memory-bank/plans/.layout` as files, and `memory-bank/plans/nfr`,
 * `memory-bank/plans/traceability` and `memory-bank/plans/archive` as directories, in every variant (each variant
 * installs into a target with no planning state, so the marker is seeded). Measured by this test's printed union.
 * 107 -> 114.
 * 75 files and links + 40 directories on 2026-10-27, plan 37-40 (D-21, G-37-2): `tools/grugops/package.json` entered as
 * a file, in every variant, because install copies install/runnable-package.json beside the programs (a ninth
 * RUNNABLES row) so Node loads them as ES modules on a commonjs host; `tools/grugops` was already a directory.
 * Measured by this test's failing run (expected 115). 114 -> 115.
 * 76 files and links + 40 directories on 2026-10-29, plan 39-05 (TIER-01): `.claude/agents/grugops-tech-lead.md`
 * entered as a file, in every variant that installs the Claude Code adapters, because the Tech Lead role renders one
 * more adapter; `.claude/agents` was already a directory. Measured by this test's failing run (expected 116).
 * 115 -> 116.
 * 77 files and links + 40 directories on 2026-10-29, plan 39-06 (TIER-05): `.claude/agents/grugops-designer.md`
 * entered as a file, in every variant that installs the Claude Code adapters, because the Designer role renders one
 * more adapter; `.claude/agents` was already a directory. Measured by this test's failing run (expected 117).
 * 116 -> 117.
 * 79 files and links + 40 directories on 2026-10-29, plan 39-07 (TIER-02, D-13): `.claude/agents/grugops-software-engineer.md` left and `grugops-software-engineer-junior.md`, `-mid.md` and `-senior.md` entered, because software-engineer.md now declares three levels (one role, three adapters, no base adapter); `.claude/agents` was already
 * a directory. Measured by this test's failing run (expected 119). 117 -> 119.
 * 80 files and links + 40 directories on 2026-11-04, plan 41-03 (RUN-05): `tools/grugops/claim.js` entered as a file, in
 * every variant, because install materializes the host queue tool (one more RUNNABLES row); `tools/grugops` was already
 * a directory. Measured by this test's failing run (expected 120). 119 -> 120.
 * 81 files and links + 40 directories on 2026-11-05, plan 41-09 (RUN-05, D-35): `tools/grugops/note.js` entered as a file,
 * in every variant, because install materializes the host note writer (one more RUNNABLES row); `tools/grugops` was
 * already a directory. Measured by this test's failing run (expected 121). 120 -> 121.
 * 82 files and links + 40 directories on 2026-11-25, plan 44-03 (UP-02, D-08): `tools/grugops/upstream.js` entered as a
 * file, in every variant, because install materializes the host upstream reader (one more RUNNABLES row);
 * `tools/grugops` was already a directory. Measured by this test's failing run (expected 122). 121 -> 122.
 * 83 files and links + 41 directories on 2026-11-26, plan 45-05 (BR-07): `memory-bank/plans/build-requests/.gitkeep`
 * entered as a seeded file and `memory-bank/plans/build-requests` as a directory, in every variant, because the seed
 * now carries the build-request folder's keeper. Measured by this test's failing run (expected 124). 122 -> 124.
 * MOVED 124 -> 290 ON 2026-12-03 BY PLAN 47-14 (D-27): 137 files entered (the six Consultant adapters under .claude/agents/ (the base adapter and five lens adapters), the 130 committed host role sub-agent files (26 under each of .codex/agents/, .agents/agents/, .opencode/agents/, .github/agents/ and .pi/agents/), and .gitignore (plan 47-09's threads rule block, which install creates in an empty target)) and 29 directories
 * (`.codex`, `.codex/agents`, `.pi/agents` and the 26 `.agents/agents/grugops-*` directories). Measured by this test's
 * failing run (expected 290).
 * 291 on 2026-12-09, plan 47.1-23 (G-47.1-1): `.grugops/test-skips.md` entered as a seeded file, in every variant;
 * `.grugops` was already a directory. Measured by this test's failing run (expected 291). 290 -> 291.
 * 293 on 2026-12-17, plan 49-07 (BOUND-01, RECOV-02, RECOV-03): `tools/grugops/run-bounded.js` and `tools/grugops/recover.js` entered as
 * files, in every variant, because install materializes the bounded runner and the recovery tool (two more RUNNABLES
 * rows); `tools/grugops` was already a directory. Measured by this test's failing run (expected 293). 291 -> 293.
 */
const WRITE_PATH_COUNT = 293;

// A stamp for the `<ISO>` segments: a planted path must be a real name.
const STAMP = "2026-01-01T00-00-00.000Z";
const real = (rel: string): string => rel.split(ISO_PLACEHOLDER).join(STAMP);

/** A user-authored body for `rel`: a JSON object at a `.json` path, text elsewhere. */
function userBody(rel: string): string {
  return rel.endsWith(".json")
    ? JSON.stringify({ owner: "a user of this repository", path: rel, note: "grugops was never installed here" }, null, 2) + "\n"
    : `user-authored file at ${rel} — grugops was never installed in this repository\n`;
}

/** Plant the FD variant (files and directories) or the D variant (directories only) into `t`. */
function plant(t: string, withFiles: boolean): void {
  for (const d of SET.dirs) mkdirSync(join(t, ...real(d).split("/")), { recursive: true });
  if (!withFiles) return;
  for (const f of SET.files) {
    const p = join(t, ...real(f).split("/"));
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, userBody(f));
  }
}

/** A copy of a variant's installed tree, links kept as links, with `marker` at the marker path (null: none). */
function copyInstalled(t: string, variant: VariantName, marker: string | null): void {
  cpSync(SET.variant(variant).target, t, { recursive: true, verbatimSymlinks: true });
  rmSync(join(t, ...MARKER_REL.split("/")), { force: true });
  if (marker !== null) writeFileSync(join(t, ...MARKER_REL.split("/")), marker);
}

/** The kit home handed to every uninstall: a real installed kit, snapshotted around each run. */
const KIT_HOME = SET.variant("default").grugopsHome;

interface Outcome {
  readonly run: Run;
  readonly changed: string[];
  readonly kitHomeChanged: boolean;
}

/** Run uninstall (real or DRY_RUN) on `t` and report every path whose snapshot row changed. */
function uninstallAndDiff(t: string, dryRun: boolean): Outcome {
  const home = fresh("home");
  const before = snapshotTree(t);
  const kitBefore = snapshotTree(KIT_HOME);
  const run = runUninstall(t, KIT_HOME, { dryRun, home, timeoutMs: 120_000 });
  const after = snapshotTree(t);
  const rows = (s: string): Set<string> => new Set(s === "" ? [] : s.split("\n"));
  const b = rows(before);
  const a = rows(after);
  const changed = [...[...b].filter((r) => !a.has(r)), ...[...a].filter((r) => !b.has(r))].sort();
  return { run, changed, kitHomeChanged: snapshotTree(KIT_HOME) !== kitBefore };
}

function expectZeroBytes(o: Outcome, what: string): void {
  expect(o.run.error, `${what}: the uninstaller could not be run`).toBeUndefined();
  expect(o.run.stderr, `${what}: stack trace on stderr`).not.toMatch(NO_STACK);
  expect([0, 3], `${what}: exit ${o.run.status}\n${o.run.stdout}`).toContain(o.run.status);
  expect(o.changed, `${what}: uninstall changed a never-installed target:\n${o.changed.join("\n")}\n${o.run.stdout}`).toEqual([]);
  expect(o.kitHomeChanged, `${what}: the kit home changed`).toBe(false);
}

/**
 * The wording over a user's own JSON object at the marker path (FD and FM). Re-pinned 2026-10-14 by plan 34.1-54 (D-40,
 * DI-18): the object holds none of install's fields, so the reader answers `foreign`. The marker's `left` line and the
 * module-top verify say the file was not written by install and, if it is yours, to leave it; no line says to never
 * delete the marker or calls it the one record install keeps, and the verify about it names no uninstall command (there
 * is nothing to fix, so no next step follows "leave it"). It replaces the D-37 re-pins of plans 34.1-42 and 34.1-44,
 * which worded the same object as a field problem of install's record.
 */
function expectForeignWording(o: Outcome, what: string): void {
  const out = o.run.stdout;
  expect(out, `${what}: the left line`).toMatch(
    /^ {2}left\s+\.grugops\/install\.json \(left in place — it holds none of install's fields, so it was not written by install; if it is yours, leave it; see the verify line above\)/m,
  );
  const verifies = out.split("\n").filter((l) => /^ {2}verify\s+\.grugops\/install\.json /.test(l));
  expect(verifies.length, `${what}: one verify line about .grugops/install.json\n${out}`).toBe(1);
  for (const want of ["it holds none of install's fields", "was not written by install", "if it is yours, leave it"]) {
    expect(verifies[0], `${what}: the verify line says ${JSON.stringify(want)}`).toContain(want);
  }
  expect(verifies[0], `${what}: the verify line about the marker names an uninstall command`).not.toMatch(/uninstall\.js/);
  for (const banned of ["never delete the marker", "one record install keeps"]) {
    expect(out.split("\n").filter((l) => l.includes(banned)), `${what}: a line says ${JSON.stringify(banned)}`).toEqual([]);
  }
}

describe("never-installed target: uninstall changes zero bytes (brief DC-2, plan 33.1-33)", () => {
  it("WRITE_PATHS is the derived union of every install variant's writes, and its size is WRITE_PATH_COUNT", () => {
    for (const v of SET.variants) expect(v.run.status, `the ${v.name} install did not exit 0\n${v.run.stdout}`).toBe(0);
    console.log(`WRITE_PATHS (${WRITE_PATHS.length}: ${SET.files.length} files and links, ${SET.dirs.length} directories):\n${describeWritePaths(SET)}`);
    console.log(`WRITE_PATH_COUNT=${WRITE_PATH_COUNT}`);
    expect(WRITE_PATHS.length).toBe(WRITE_PATH_COUNT);
    // The set covers what every variant contributes, and the marker, the pointer files and the settings
    // file uninstall edits are in it.
    for (const v of ["default", "symlink", "migrate", "checkpoints-notify"] as const) {
      expect(SET.paths.some((w) => w.variants.includes(v)), `no path from the ${v} variant`).toBe(true);
    }
    // PI_PROMPT_REL (plan 34-04): the Pi prompt template install creates, imported, never retyped.
    // `.gemini/settings.json` left the derived set on 2026-10-11 (plan 34.1-03, D-12): install no longer writes it. A
    // never-installed target's own settings file there is still held to zero bytes changed, by the planted rows of
    // install/install.test.ts ("Gemini settings ownership: never-installed target, …").
    expect(WRITE_PATHS, "the derived set holds .gemini/settings.json, which install no longer writes (D-12)").not.toContain(".gemini/settings.json");
    for (const p of [MARKER_REL, "CLAUDE.md", ".github/copilot-instructions.md", ".claude/settings.json", "AGENTS.md", PI_PROMPT_REL]) {
      expect(WRITE_PATHS, `${p} is not in the derived set`).toContain(p);
    }
  });

  it("every path uninstall changes after a real install of each variant is inside WRITE_PATHS (the set covers what uninstall can touch)", () => {
    const set = new Set(WRITE_PATHS);
    for (const v of SET.variants) {
      const t = fresh(`roundtrip-${v.name}`);
      cpSync(v.target, t, { recursive: true, verbatimSymlinks: true });
      rebindMarker(t); // the copy is this install, moved (red-team B2: the marker is bound to its directory)
      const o = uninstallAndDiff(t, false);
      expect(o.run.stderr, `${v.name}: stack trace`).not.toMatch(NO_STACK);
      expect(o.changed.length, `${v.name}: the round trip changed nothing, so it proves nothing\n${o.run.stdout}`).toBeGreaterThan(0);
      for (const row of o.changed) {
        const rel = row.endsWith("/ DIR") ? row.slice(0, -"/ DIR".length) : row.slice(0, row.search(/ (LINK |[0-9a-f]{64}$|OTHER$)/));
        expect(set.has(normalizeIso(rel)), `${v.name}: uninstall changed ${rel}, which no install variant writes`).toBe(true);
      }
    }
  });

  for (const dryRun of [false, true]) {
    const mode = dryRun ? "DRY_RUN" : "real";

    it(`FD (a user file at every file path, every directory made), ${mode}: zero bytes changed, and the user's .grugops/install.json is left`, () => {
      const t = fresh(`fd-${mode}`);
      plant(t, true);
      const o = uninstallAndDiff(t, dryRun);
      expectZeroBytes(o, `FD ${mode}`);
      expectForeignWording(o, `FD ${mode}`);
    });

    it(`D (every directory path made empty), ${mode}: every directory is still there`, () => {
      const t = fresh(`d-${mode}`);
      plant(t, false);
      const o = uninstallAndDiff(t, dryRun);
      expectZeroBytes(o, `D ${mode}`);
    });

    for (const v of ["default", "symlink", "migrate", "checkpoints-notify"] as const) {
      it(`FI (install's own bytes from the ${v} variant, no marker), ${mode}: zero bytes changed — no block, file or directory is removed by presence`, () => {
        const t = fresh(`fi-${v}-${mode}`);
        copyInstalled(t, v, null);
        const o = uninstallAndDiff(t, dryRun);
        expectZeroBytes(o, `FI ${v} ${mode}`);
      });
    }

    it(`FM (the default install's bytes under a user's JSON object at the marker path), ${mode}: zero bytes changed`, () => {
      const t = fresh(`fm-${mode}`);
      copyInstalled(t, "default", userBody(MARKER_REL));
      const o = uninstallAndDiff(t, dryRun);
      expectZeroBytes(o, `FM ${mode}`);
      expectForeignWording(o, `FM ${mode}`);
    });
  }

  // Red-team B2 of plan 33.1-33 (brief DC-2): a marker is install's record for the directory it was
  // written in. A marker that is not install's own for THIS directory proves nothing here, however
  // well it is formed:
  //   FC  a whole installed tree copied from another directory, marker and all (`cp -r`, or README
  //       §1's copy path plus a `.grugops/` copied from another installed repository). Its ledgers
  //       describe the other directory, and every file here holds install's bytes, so without a
  //       binding the copied file and dir records all "held".
  //   FL  the same with the marker's `target` field taken out: a marker written before markers were
  //       bound to their directory. It cannot show which directory it describes.
  //   FH  a hand-made marker at the marker path: empty strings, an installMode that is not copy or
  //       symlink, relative paths, a `target` naming another directory, and an install-shaped marker
  //       with no `target`.
  // Each is changed by zero bytes, real and DRY_RUN, and the marker is left.
  const handMade = (t: string): ReadonlyArray<readonly [string, string]> => [
    ["empty strings and installMode banana", JSON.stringify({ grugopsHome: "", kitRoot: "", installMode: "banana" })],
    ["installMode banana with absolute paths", JSON.stringify({ grugopsHome: "/x", kitRoot: "/x/agent-factory", installMode: "banana" })],
    ["relative paths", JSON.stringify({ kitVersion: "2.1.0", grugopsHome: "home", kitRoot: "home/agent-factory", installMode: "copy" })],
    ["install-shaped, no target", JSON.stringify({ kitVersion: "2.1.0", grugopsHome: "/x", kitRoot: "/x/agent-factory", installMode: "copy" })],
    ["install-shaped, target names another directory", JSON.stringify({ kitVersion: "2.1.0", grugopsHome: "/x", kitRoot: "/x/agent-factory", installMode: "copy", target: `${t}-elsewhere` })],
    ["install-shaped, target not a string", JSON.stringify({ kitVersion: "2.1.0", grugopsHome: "/x", kitRoot: "/x/agent-factory", installMode: "copy", target: 5 })],
  ];
  for (const dryRun of [false, true]) {
    const mode = dryRun ? "DRY_RUN" : "real";
    for (const v of ["default", "symlink", "migrate", "checkpoints-notify"] as const) {
      it(`FC (the ${v} variant's installed tree copied to another directory, marker and all), ${mode}: zero bytes changed, the marker is left`, () => {
        const t = fresh(`fc-${v}-${mode}`);
        cpSync(SET.variant(v).target, t, { recursive: true, verbatimSymlinks: true });
        const o = uninstallAndDiff(t, dryRun);
        expectZeroBytes(o, `FC ${v} ${mode}`);
        expect(o.run.status, o.run.stdout).toBe(3);
        expect(o.run.stdout).toMatch(/^ {2}left\s+\.grugops\/install\.json \(/m);
      });
      it(`FL (the ${v} variant's installed tree with a marker written before markers were bound), ${mode}: zero bytes changed`, () => {
        const t = fresh(`fl-${v}-${mode}`);
        cpSync(SET.variant(v).target, t, { recursive: true, verbatimSymlinks: true });
        const mp = join(t, ...MARKER_REL.split("/"));
        const m = JSON.parse(readFileSync(mp, "utf8")) as Record<string, unknown>;
        delete m.target;
        writeFileSync(mp, JSON.stringify(m, null, 2) + "\n");
        const o = uninstallAndDiff(t, dryRun);
        expectZeroBytes(o, `FL ${v} ${mode}`);
        expect(o.run.status, o.run.stdout).toBe(3);
      });
    }
    it(`FH (hand-made markers over the default install's bytes), ${mode}: zero bytes changed for every shape`, () => {
      const probe = fresh(`fh-${mode}`);
      for (const [what, body] of handMade(probe)) {
        const t = fresh(`fh-${mode}`);
        copyInstalled(t, "default", body.split(`${probe}-elsewhere`).join(`${t}-elsewhere`) + "\n");
        const o = uninstallAndDiff(t, dryRun);
        expectZeroBytes(o, `FH ${what} ${mode}`);
        expect(o.run.status, `${what}\n${o.run.stdout}`).toBe(3);
      }
    });
  }

  it("the README §1 repro: AGENTS.md and a runnable copied by hand, plus .grugops/ copied from another installed repository: uninstall changes zero bytes, and the user's tools/grugops/ stays", () => {
    const other = SET.variant("default").target;
    for (const dryRun of [false, true]) {
      const t = fresh(`readme1-${dryRun ? "dry" : "real"}`);
      cpSync(join(other, "AGENTS.md"), join(t, "AGENTS.md"));
      mkdirSync(join(t, "tools", "grugops"), { recursive: true });
      cpSync(join(other, "tools", "grugops", "host-protection.js"), join(t, "tools", "grugops", "host-protection.js"));
      mkdirSync(join(t, ".grugops"), { recursive: true });
      cpSync(join(other, ".grugops", "install.json"), join(t, ".grugops", "install.json"));
      cpSync(join(other, ".grugops", "factory.config.json"), join(t, ".grugops", "factory.config.json"));
      const o = uninstallAndDiff(t, dryRun);
      expectZeroBytes(o, `README §1 repro ${dryRun ? "DRY_RUN" : "real"}`);
    }
  });

  // FN (plan 33.1-36, D-33 (b)): the default install's bytes under a marker in the round-2 six-record
  // shape (the one ledger rebuilt as the six retired records by sixRecordShape), re-bound to THIS
  // directory. No released version wrote that shape, and this build reads it as no record (`unbound` by
  // no-ledger), so uninstall changes zero bytes, real and DRY_RUN, and exits 3 with the remedy.
  for (const dryRun of [false, true]) {
    const mode = dryRun ? "DRY_RUN" : "real";
    it(`FN (the default install's bytes under a bound six-record marker), ${mode}: zero bytes changed, exit 3, the remedy named`, () => {
      const t = fresh(`fn-${mode}`);
      cpSync(SET.variant("default").target, t, { recursive: true, verbatimSymlinks: true });
      rebindMarker(t);
      // Every round-2 build wrote geminiSettings; since phase 34.1 D-12 the entry is planted from the legacy fixture.
      plantLegacyGemini(t, "created");
      const mp = join(t, ...MARKER_REL.split("/"));
      const six = sixRecordShape(JSON.parse(readFileSync(mp, "utf8")) as Record<string, unknown>);
      for (const name of RETIRED_RECORD_NAMES) expect(Object.prototype.hasOwnProperty.call(six, name), name).toBe(true);
      writeFileSync(mp, JSON.stringify(six, null, 2) + "\n");
      const o = uninstallAndDiff(t, dryRun);
      expectZeroBytes(o, `FN ${mode}`);
      expect(o.run.status, o.run.stdout).toBe(3);
      // Plan 34.1-26 (D-33): the remedy prints the flag-less install command with the no-agent-flag clause, then the
      // flag-less uninstall command (this run named no agent).
      // Re-pinned by plan 34.1-41 (2026-10-13, D-36): the explanation after the two commands names the kit home the
      // install step copies the kit into before it says the install writes a marker for this directory.
      // Phase 50 (W50-T008): the script word is quoted where its path needs it (a Windows path), so a quote may follow the file name.
      expect(o.run.stdout).toMatch(/Run `[^`]*\/install\.js'? --target [^`]*` \(with no agent flag, install chooses the agents detected here[^)]*\), then `[^`]*\/uninstall\.js'? --target [^`]*`: install copies the kit into [^,]+, writes a marker for this directory/);
    });
  }

  it("a real install followed by a real uninstall still removes the marker (the round trip is unchanged)", () => {
    const t = fresh("rt-marker");
    cpSync(SET.variant("default").target, t, { recursive: true, verbatimSymlinks: true });
    rebindMarker(t);
    const o = uninstallAndDiff(t, false);
    expect(o.run.status, o.run.stdout).toBe(0);
    expect(o.changed.some((r) => r.startsWith(`${MARKER_REL} `))).toBe(true);
    expect(o.run.stdout).toMatch(/^ {2}removed\s+\.grugops\/install\.json \(grugops-owned marker/m);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// RED-TEAM OF PLAN 33.1-36 (human decision 2026-10-02, plan 33.1-37 Task 4): A BYTE-IDENTICAL COPY IS
// NEVER A RECORD BY IDENTITY ALONE. A user who copied a grugops skill or adapter by hand, byte-identical
// to what install writes, used to have it recorded as install's (`kit: true`) by the next install, and
// the uninstall after it deleted the user's file. Install now records an identical copy only as a CARRY
// (the previous `ok` ledger holds a kit-true entry for the path and owns answers owned); otherwise it
// records nothing and reports the path `left`, and uninstall leaves it byte for byte.
//
// THE PATH SET IS DERIVED: every kit-true file entry the default variant's install recorded, i.e. every
// destination of the kit plan. Its size is pinned.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

const KIT_PATHS: readonly string[] = Object.keys(fileRecords(readMarkerObject(SET.variant("default").target), true)).sort();
// Pinned: the 7 skills and the rendered adapters of a default install (24, the red-team's count, at 17 adapters).
// 24 -> 25 on 2026-10-29, plan 39-05 (TIER-01): the Tech Lead's adapter `.claude/agents/grugops-tech-lead.md`
// entered; measured by this test's failing run (expected 25).
// 25 -> 26 on 2026-10-29, plan 39-06 (TIER-05): the Designer's adapter `.claude/agents/grugops-designer.md`
// entered; measured by this test's failing run (expected 26).
// 26 -> 28 on 2026-10-29, plan 39-07 (TIER-02, D-13): the three engineer level adapters replaced the base
// engineer adapter; measured by this test's failing run (expected 28).
// MOVED 28 -> 34 ON 2026-12-03 BY PLAN 47-14 (D-27): the six Consultant adapters (the base adapter and five lens
// adapters) entered; measured by this test's failing run (expected 34).
const KIT_PATH_COUNT = 34;

describe("an identical copy install did not write is never recorded, and uninstall leaves it (red-team of 33.1-36)", () => {
  it("KIT_PATHS: every kit-true file entry of the default install, count pinned", () => {
    console.log(`KIT_PATHS (${KIT_PATHS.length}):\n${KIT_PATHS.join("\n")}`);
    expect(KIT_PATHS.length).toBe(KIT_PATH_COUNT);
  });

  for (const dryRun of [false, true]) {
    const mode = dryRun ? "DRY_RUN" : "real";
    it(`${mode}: a hand copy of every kit file, byte-identical to install's, is reported left, never recorded, and survives uninstall`, () => {
      const ref = SET.variant("default");
      const t = fresh(`handcopy-${mode}`);
      const home = fresh("home");
      for (const rel of KIT_PATHS) {
        const p = join(t, ...rel.split("/"));
        mkdirSync(dirname(p), { recursive: true });
        writeFileSync(p, readFileSync(join(ref.target, ...rel.split("/"))));
      }
      const handCopied = snapshotTree(join(t, ".claude"));
      // The same kit home as the reference install, so a rendered adapter's KIT= line is byte-identical.
      const i = runInstall(t, ref.grugopsHome, [], { dryRun, home, timeoutMs: 180_000 });
      expect(i.status, `${i.stdout}\n${i.stderr}`).toBe(0);
      const notLeft = KIT_PATHS.filter((rel) => !i.stdout.split("\n").some((l) => new RegExp(`^ {2}left\\s+${rel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s`).test(l)));
      expect(notLeft, `kit paths install did not report \`left\`\n${i.stdout}`).toEqual([]);
      if (!dryRun) {
        const recorded = Object.keys(fileRecords(readMarkerObject(t), true)).filter((rel) => KIT_PATHS.includes(rel));
        expect(recorded, "an identical copy install did not write was recorded as install's").toEqual([]);
      }
      const u = runUninstall(t, ref.grugopsHome, { dryRun, home, timeoutMs: 120_000 });
      expect([0, 3], `${u.stdout}\n${u.stderr}`).toContain(u.status);
      expect(snapshotTree(join(t, ".claude")), `uninstall changed a hand-copied kit file\n${u.stdout}`).toBe(handCopied);
    });
  }
});
