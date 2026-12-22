// installer-prune.test.ts — install records every backup it makes, and --prune-old-kit removes only what
// install recorded, unchanged (plan 33.1-40, D-33 (c), review CR-02 and IN-03; brief DC-2 and DC-3).
//
// THE DEFECT (CR-02, reproduced by the verifier). `install.js --yes --prune-old-kit` removed a user's
// `thesis.bak.<ISO>/` (with a chapter in it) and `budget.xlsx.bak.<ISO>`, exit 0: prune removed any name
// ending in `.bak.<ISO>` at the target root and in the kit home, directories recursively. A name is not a
// record (DC-2). Install also recorded none of the backups it made (deferred row 45), so nothing could
// prune by record before. Now:
//   - install records each backup it makes in the target as a `backup` entry of the install ledger, at its
//     final path, with a content record (a file, link or tree record, or null);
//   - prune removes only recorded backups of the origins it has always removed (in-repo-kit and
//     legacy-config in the target, kit-home in the kit home), only through owns, and only while the backup
//     still holds its record. Everything else named like a backup is left byte for byte and named.
//
// THE EXPECTED SETS ARE DERIVED, NEVER TYPED. The backups a --migrate made are the outermost paths it
// created whose last segment ends `.bak.<ISO>` or holds `.grugops-edited-`, found by snapshotting the
// target before and after. The prune class plants every backup shape install-paths.test-support.ts derives
// (BACKUP_SHAPES: install's own base names from the migrate variant's write set, plus user names and the
// special shapes), with the count pinned.
//
// Drives the COMMITTED install/install.js and install/uninstall.js (npm run build first). Hermetic: HOME,
// GRUGOPS_HOME and TARGET are scratch directories removed at the end.
//
// Clear professional voice: this is a safety surface. Vitest `globals: false` → explicit imports.

import { describe, it, expect, afterAll } from "vitest";
import { createHash } from "node:crypto";
import { accessSync, chmodSync, constants as fsConstants, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import {
  BACKUP_USER_BASES,
  type Run,
  backupShapes,
  commandContextFor,
  deriveWritePaths,
  lineNamesPath,
  pathText,
  makeOldLayoutFixture,
  plantBackupShapes,
  printedCommand,
  printedInvocation,
  runInstall,
  runPrintedCommand,
  runUninstall,
  snapshotTree,
  statedSpelling,
  statedWords,
  storedMode,
  userModeEdit,
  makeRepoMarker,
  printedTarget,
  insideCheckout,
} from "./installer-paths.test-support.js";
import { agentCommand } from "./host-tools.js";
import { BOARD_REL, LEGACY_HANDOFFS_REL, STATE_ROOTS, STATE_ROOT_REL } from "./state-layout.js";
import { ledgerOf, readMarkerObject, withLedger, type RawEntry } from "./ledger.test-support.js";
import { modeText, treeRecord } from "./user-file.js";
// (Plan 43-15, D-11, D-27) The shipped docs roots, the kit-home entries beside the kit.
import { SHIPPED_DOCS_ROOTS } from "./kit-source.js";
import { formatSkipEntry, hostCapabilityOrSkip, skipLine } from "../scripts/check-platform-shapes.js";

// 2026-11-28, plan 46-03 (D-14): the scratch root is a repository (makeRepoMarker), so install and --migrate do not refuse the targets below it.
const SCRATCH = makeRepoMarker(realpathSync(mkdtempSync(join(tmpdir(), "grugops-prune-"))));
const REPO_ROOT = resolve(import.meta.dirname, "..");
afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));
let seq = 0;
function fresh(tag: string): string {
  const d = join(SCRATCH, `${tag}-${seq++}`);
  mkdirSync(d, { recursive: true });
  return d;
}

const NO_STACK = /^\s+at .+\(.+:\d+:\d+\)$/m;
const at = (root: string, rel: string): string => join(root, ...rel.split("/"));
const sha = (b: Buffer | string): string => createHash("sha256").update(b).digest("hex");
/** What is at `p`, by content: a directory's snapshot, a file's sha256 and mode. */
const stateOf = (p: string): string =>
  lstatSync(p).isDirectory() ? `DIR ${modeOf(p)}\n${snapshotTree(p)}` : `FILE ${sha(readFileSync(p))} ${modeOf(p)}`;
const modeOf = (p: string): string => modeText(storedMode(p));
/** isoStamp()'s shape (install.ts): YYYY-MM-DDTHH-MM-SS.mmmZ. */
const ISO = /\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.\d{3}Z/;
const BACKUP_SEGMENT = new RegExp(`(\\.bak\\.${ISO.source}$)|(\\.grugops-edited-${ISO.source}$)`);

interface World {
  readonly t: string;
  readonly home: string;
  readonly kitHome: string;
}
function world(tag: string): World {
  const root = fresh(tag);
  const t = join(root, "target");
  const home = join(root, "home");
  mkdirSync(t);
  mkdirSync(home);
  return { t, home, kitHome: join(home, ".grugops") };
}
function finished(r: Run, what: string): void {
  expect(r.error, `${what} did not finish (${r.error?.message})`).toBeUndefined();
  expect(r.signal, `${what} was killed by ${r.signal}`).toBeNull();
  expect(r.stderr, `${what}: uncaught throw\n${r.stderr}`).not.toMatch(NO_STACK);
}
const install = (w: World, args: readonly string[] = [], dryRun = false): Run => {
  const r = runInstall(w.t, w.kitHome, args, { home: w.home, dryRun, timeoutMs: 180_000 });
  finished(r, `install ${args.join(" ")}`);
  return r;
};

/** The old layout, with a pre-v3 handoffs directory (LEGACY_HANDOFFS_REL) so the handoffs origin is covered too. */
function oldLayout(w: World): void {
  makeOldLayoutFixture(w.t, { rootConfig: true });
  mkdirSync(at(w.t, LEGACY_HANDOFFS_REL), { recursive: true });
  writeFileSync(at(w.t, `${LEGACY_HANDOFFS_REL}/relay-1.md`), "a handoff the user kept\n");
}

/** The ledger's backup entries, by path. */
const backupEntries = (t: string): Map<string, RawEntry> =>
  new Map(ledgerOf(readMarkerObject(t)).filter((e) => e.kind === "backup").map((e) => [e.path, e]));

/** The paths of the snapshot rows (directories without their trailing slash). */
function rowPaths(snapshot: string): Set<string> {
  const out = new Set<string>();
  for (const row of snapshot === "" ? [] : snapshot.split("\n")) {
    if (row.endsWith("/ DIR")) out.add(row.slice(0, -"/ DIR".length));
    else if (row.includes(" LINK ")) out.add(row.slice(0, row.indexOf(" LINK ")));
    else out.add(row.slice(0, row.lastIndexOf(" ")));
  }
  return out;
}

/**
 * The backups a run made, derived from what it created: for each new path, the shortest prefix whose last
 * segment is a backup name (`.bak.<ISO>` or `.grugops-edited-<ISO>`). The kit config backup --migrate
 * leaves inside agent-factory/ travels inside `agent-factory.bak.<ISO>/`, so its shortest prefix is that.
 */
function backupsMade(before: string, after: string): string[] {
  const was = rowPaths(before);
  const out = new Set<string>();
  for (const p of rowPaths(after)) {
    if (was.has(p)) continue;
    const segs = p.split("/");
    const i = segs.findIndex((s) => BACKUP_SEGMENT.test(s));
    if (i !== -1) out.add(segs.slice(0, i + 1).join("/"));
  }
  return [...out].sort();
}

/** The origin a backup name says, from the base the backup was made of. */
function originOf(path: string): string {
  if (path.includes(".grugops-edited-")) return "edited-kit-file";
  if (path.startsWith("agent-factory.bak.")) return "in-repo-kit";
  if (path.startsWith(`${LEGACY_HANDOFFS_REL}.bak.`)) return "handoffs";
  if (/(^|\/)factory\.config\.json\.bak\./.test(path)) return "legacy-config";
  return "unknown";
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════
// Task 1: every backup install makes in the target is recorded, with what it held.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════

describe("every backup install makes in the target is recorded (plan 33.1-40 Task 1, D-33 (c))", () => {
  it("a --migrate --backup-edited-kit records exactly the backups it made, each at its final path with its content record", () => {
    const w = world("migrate-records");
    oldLayout(w);
    const before = snapshotTree(w.t);
    const r = install(w, ["--migrate", "--backup-edited-kit"]);
    expect(r.status, r.stdout).toBe(0);
    const made = backupsMade(before, snapshotTree(w.t));
    const recorded = backupEntries(w.t);
    const counts = new Map<string, number>();
    for (const e of recorded.values()) counts.set(String(e.origin), (counts.get(String(e.origin)) ?? 0) + 1);
    console.log(`backups made (${made.length}): ${made.join(", ")}`);
    console.log(`backup entries per origin: ${[...counts].map(([o, n]) => `${o} ${n}`).join(", ")}`);
    // Non-vacuous: the run made a backup of every target origin.
    expect([...new Set(made.map(originOf))].sort()).toEqual(["edited-kit-file", "handoffs", "in-repo-kit", "legacy-config"]);
    expect([...recorded.keys()].sort(), "the ledger's backup entries are not exactly the backups the run made").toEqual(made);
    for (const path of made) {
      const e = recorded.get(path)!;
      expect(e.origin, `${path}: origin`).toBe(originOf(path));
      const p = at(w.t, path);
      const st = lstatSync(p);
      if (st.isDirectory()) {
        expect(String(e.content), `${path}: a directory backup has a tree record`).toMatch(/^tree:sha256:[0-9a-f]{64}$/);
        expect(e.content, `${path}: the tree record is not what the backup holds`).toBe(treeRecord(w.t, path));
      } else {
        expect(e.content, `${path}: the file record is not the backup's bytes and mode`).toBe(`sha256:${sha(readFileSync(p))};mode=${modeOf(p)}`);
      }
      // `of` names the path the backup was made of: the backup's name without its suffix.
      expect(e.of, `${path}: of`).toBe(path.replace(BACKUP_SEGMENT, ""));
    }
    // The kit config backup inside agent-factory.bak.<ISO>/ has no entry of its own.
    const inner = [...recorded.keys()].filter((p) => p.startsWith("agent-factory.bak.") && p.includes("/"));
    expect(inner, "an entry inside the in-repo kit backup").toEqual([]);
    const kitBak = made.find((p) => p.startsWith("agent-factory.bak."))!;
    expect(readdirSync(at(w.t, `${kitBak}/config`)).some((n) => n.startsWith("factory.config.json.bak.")), "the kit config backup is not inside the kit backup").toBe(true);
  });

  it("a re-install carries a backup entry with its own record while its path is there, and drops one whose path is gone", () => {
    const w = world("carry");
    oldLayout(w);
    expect(install(w, ["--migrate", "--backup-edited-kit"]).status).toBe(0);
    const first = backupEntries(w.t);
    const handoffs = [...first.keys()].find((p) => p.startsWith(`${LEGACY_HANDOFFS_REL}.bak.`))!;
    const kitBak = [...first.keys()].find((p) => p.startsWith("agent-factory.bak."))!;
    rmSync(at(w.t, handoffs), { recursive: true });
    // A change inside a backup does not move its record: the record says what install left there.
    writeFileSync(at(w.t, `${kitBak}/roles/orchestrator.md`), "changed after install made the backup\n");
    const r = install(w);
    expect(r.status, r.stdout).toBe(0);
    const second = backupEntries(w.t);
    expect([...second.keys()].sort()).toEqual([...first.keys()].filter((p) => p !== handoffs).sort());
    for (const [path, e] of second) expect(e, `${path}: the carried entry changed`).toEqual(first.get(path));
  });

  // Two modes: 0600 (the review's case: the create mode alone must not be the default 0644) and 0664, whose
  // group-write bit the process umask (022 here) strips from a create, so only the chmod after the create
  // keeps it. Each mutation in the SUMMARY turns one of them red.
  // WIN-2 (plan 34-13, run 37521787426): both claims are about permission bits beyond the read-only
  // attribute, which Windows cannot store, so each case first asks the measured host capability and prints
  // its skip where it is absent (a WINDOWS.md row). Read-only is not substituted: the install that follows
  // replaces the edited file, and a read-only file changes what that replacement does.
  for (const mode of [0o600, 0o664]) {
    const text = mode.toString(8).padStart(4, "0");
    // W50-T204: a reported skip, never a pass, where the measured capability is absent (Windows keeps only the read-only
    // attribute); it printed its row and returned before Phase 50.
    it(`IN-03: an edited kit file with mode ${text} is backed up with mode ${text}, holding the edit`, (ctx) => {
      const absent = hostCapabilityOrSkip("POSIX permission bits beyond read-only", `install/installer-prune.test.ts: IN-03 ${text}`);
      if (absent !== null) {
        ctx.skip(`W50-T204: ${skipLine(absent, `this IN-03 ${text} case on a host that stores POSIX permission bits (a POSIX CI leg); on this host the backup mode bits are unobserved (WINDOWS.md row 318)`)}`);
      }
      const w = world(`in03-${text}`);
      oldLayout(w);
      const rel = ".claude/agents/grugops-orchestrator.md";
      chmodSync(at(w.t, rel), mode); // mode-census: posix-bits
      expect(modeOf(at(w.t, rel))).toBe(text);
      const edit = readFileSync(at(w.t, rel));
      const r = install(w, ["--migrate", "--backup-edited-kit"]);
      expect(r.status, r.stdout).toBe(0);
      const backups = readdirSync(at(w.t, ".claude/agents")).filter((n) => n.startsWith("grugops-orchestrator.md.grugops-edited-"));
      expect(backups.length, readdirSync(at(w.t, ".claude/agents")).join(", ")).toBe(1);
      const b = at(w.t, `.claude/agents/${backups[0]}`);
      expect(modeOf(b), `the backup of a ${text} file does not keep its permission bits (umask ${process.umask().toString(8)})`).toBe(text);
      expect(readFileSync(b).equals(edit), "the backup does not hold the edit").toBe(true);
      // The record says the same mode.
      expect(String(backupEntries(w.t).get(`.claude/agents/${backups[0]}`)?.content)).toMatch(new RegExp(`;mode=${text}$`));
    });
  }

  for (const dry of [false, true]) {
    it(`${dry ? "DRY_RUN " : ""}uninstall reports each recorded backup left with its origin and removes none; the name pattern names only an unrecorded one`, () => {
      const w = world(`uninstall-${dry ? "dry" : "real"}`);
      oldLayout(w);
      expect(install(w, ["--migrate", "--backup-edited-kit"]).status).toBe(0);
      const recorded = [...backupEntries(w.t).keys()];
      expect(recorded.length, "the install recorded no backup, so this case would prove nothing").toBe(5);
      const unrecorded = ".claude/agents/grugops-ba-pm.md.grugops-edited-2026-01-01T00-00-00.000Z";
      writeFileSync(at(w.t, unrecorded), "a file of the user's that only has the name\n");
      const snaps = new Map([...recorded, unrecorded].map((p) => [p, stateOf(at(w.t, p))]));
      const u = runUninstall(w.t, w.kitHome, { home: w.home, dryRun: dry, timeoutMs: 120_000 });
      finished(u, "uninstall");
      expect([0, 3], u.stdout).toContain(u.status);
      const lines = u.stdout.split("\n");
      for (const p of recorded) {
        expect(stateOf(at(w.t, p)), `${p} changed`).toBe(snaps.get(p));
        const named = lines.filter((l) => /^ {2}left\s/.test(l) && l.includes(p));
        expect(named.length, `${p}: left lines\n${u.stdout}`).toBe(1);
        expect(named[0]).toContain("install's backup of your content");
        expect(named[0]).toContain("uninstall never removes a backup");
        expect(named[0], `${p}: the name pattern line names a recorded backup`).not.toContain("its name matches the name install gives");
      }
      const unrec = lines.filter((l) => /^ {2}left\s/.test(l) && l.includes(unrecorded));
      expect(unrec.length, u.stdout).toBe(1);
      expect(unrec[0]).toContain("its name matches the name install gives a backup");
      expect(existsSync(at(w.t, unrecorded))).toBe(true);
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════
// Task 2: prune removes by record at both roots, through owns, and names everything else (CR-02).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════

const prune = (w: World, dryRun = false): Run => {
  const r = runInstall(w.t, w.kitHome, ["--prune-old-kit"], { home: w.home, dryRun, timeoutMs: 120_000 });
  finished(r, `${dryRun ? "DRY_RUN " : ""}--prune-old-kit`);
  return r;
};
/** The output lines with `verb`. */
const linesOf = (r: Run, verb: string): string[] => r.stdout.split("\n").filter((l) => new RegExp(`^ {2}(?:${verb})\\s`).test(l));
const kitHomeBackups = (kitHome: string): RawEntry[] =>
  ledgerOf(JSON.parse(readFileSync(join(kitHome, ".grugops-kit.json"), "utf8")) as Record<string, unknown>).filter((e) => e.kind === "backup");
/** Rewrite the target's marker with an edited ledger; the binding (`target`) is kept, so the marker stays install's own. */
function editLedger(t: string, edit: (entries: RawEntry[]) => unknown[] | void): void {
  const p = at(t, ".grugops/install.json");
  writeFileSync(p, JSON.stringify(withLedger(readMarkerObject(t), edit), null, 2) + "\n");
}
/**
 * W50-T205: why a mode-000 file is still read here, or null when it is not: measured once by the platform-shape corpus's
 * `chmod 000 enforcement` capability, not read off the platform name (as root, and on Windows, where chmod sets only a
 * read-only attribute; windows-latest, plan 50-07 probes 50919900829 and 50926333732, W50-T196).
 */
const MODE_000_SKIP: string | null = (() => {
  const s = hostCapabilityOrSkip("chmod 000 enforcement", "install/installer-prune.test.ts: a backup install could not read in full");
  return s === null ? null : formatSkipEntry(s);
})();

/**
 * Whether this process may still write `path` after the case set its mode: the PREMISE of the failed-rewrite cases,
 * asked after their own chmod (Phase 50, as install.test.ts stillWritable). W50-T086 and W50-T087: a mode-0444 file
 * refuses a write on Windows too (its read-only attribute, plan 50-07 W50-T200), so these cases run there; as root it
 * still takes one, and the case is a reported skip.
 */
function stillWritable(path: string): boolean {
  try {
    accessSync(path, fsConstants.W_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * A world whose kit home is NOT the default `<home>/.grugops` (plan 34.1-49, D-38, DI-17): `<root>/kit`, beside the
 * target and the scratch HOME. The existing rows keep world()'s default kit home; only the DI-17 prune row uses this.
 */
function worldWithOtherKitHome(tag: string): World {
  const w = world(tag);
  return { ...w, kitHome: join(w.t, "..", "kit") };
}

/** A migrated tree: the old layout (with handoffs) and an unrecorded agent-factory/ at the kit root, so every origin is recorded. */
function migrated(tag: string): World {
  return migrate(world(tag));
}
/** migrated()'s steps on a given world (plan 34.1-49 split them out so the DI-17 row can migrate a world with another kit home). */
function migrate(w: World): World {
  oldLayout(w);
  mkdirSync(join(w.kitHome, "agent-factory"), { recursive: true });
  writeFileSync(join(w.kitHome, "agent-factory", "MYNOTES.md"), "the user's notes at the kit root\n");
  const r = install(w, ["--migrate", "--backup-edited-kit"]);
  expect(r.status, r.stdout).toBe(0);
  return w;
}
const PRUNABLE = new Set(["in-repo-kit", "legacy-config"]);

// ── the class test (brief §2.1, DC-2) ────────────────────────────────────────────────────────────────

const SET = deriveWritePaths(fresh("derive"));
const BACKUP_SHAPES = backupShapes(SET);
// Pinned: 16. The migrate variant's write set gives 4 install base names: agent-factory and
// factory.config.json (--migrate backs them up as `.bak.<ISO>`), SKILL.md and grugops-orchestrator.md (D-32
// backs them up as `.grugops-edited-<ISO>`). With the 2 user names (thesis, budget.xlsx), each base is
// planted as a directory and as a file with `.bak.<ISO>` (12); each D-32 base also with `.grugops-edited-`
// (2); and a link to a user directory and a FIFO, both named `.bak.<ISO>` (2).
const BACKUP_SHAPE_COUNT = 16;

describe("the prune class (CR-02, brief §2.1 DC-2): every backup shape at both roots is left byte for byte", () => {
  it("BACKUP_SHAPES is derived from the migrate variant's write set plus the user names, count pinned", () => {
    const migrate = SET.variant("migrate");
    expect(migrate.run.status, migrate.run.stdout).toBe(0);
    console.log(`BACKUP_SHAPES (${BACKUP_SHAPES.length}):\n${BACKUP_SHAPES.map((x) => `  ${x.name} [${x.form}, ${x.source}]`).join("\n")}`);
    expect(BACKUP_SHAPES.length).toBe(BACKUP_SHAPE_COUNT);
    expect(new Set(BACKUP_SHAPES.map((x) => x.name)).size, "a shape name twice").toBe(BACKUP_SHAPE_COUNT);
    // Non-vacuous: install's own names are in it, so are the verifier's reproduction names.
    for (const base of ["agent-factory", "factory.config.json", ...BACKUP_USER_BASES]) {
      expect(BACKUP_SHAPES.some((x) => x.name.startsWith(`${base}.bak.`)), base).toBe(true);
    }
    expect(BACKUP_SHAPES.filter((x) => x.source === "install").length, "no install base names derived").toBeGreaterThanOrEqual(4);
  });

  for (const ctx of ["installed", "never-installed"] as const) {
    for (const dry of [false, true]) {
      it(`${ctx} target, ${dry ? "DRY_RUN " : ""}prune: every planted shape at both roots is byte-identical afterwards and named`, () => {
        const w = world(`class-${ctx}-${dry ? "dry" : "real"}`);
        if (ctx === "installed") expect(install(w).status).toBe(0);
        mkdirSync(w.kitHome, { recursive: true });
        const pt = plantBackupShapes(w.t, BACKUP_SHAPES);
        const ph = plantBackupShapes(w.kitHome, BACKUP_SHAPES);
        for (const line of [...pt.skipped, ...ph.skipped]) console.log(line);
        expect(pt.planted.length + pt.skipped.length, "the target's planted count").toBe(BACKUP_SHAPE_COUNT);
        expect(ph.planted.length + ph.skipped.length, "the kit home's planted count").toBe(BACKUP_SHAPE_COUNT);
        const before = [snapshotTree(w.t), snapshotTree(w.kitHome)];
        const r = prune(w, dry);
        expect(r.status, r.stdout).toBe(0);
        expect(snapshotTree(w.t), `the target changed\n${r.stdout}`).toBe(before[0]);
        expect(snapshotTree(w.kitHome), `the kit home changed\n${r.stdout}`).toBe(before[1]);
        expect(linesOf(r, "removed|would-remove|edited|would-edit"), r.stdout).toEqual([]);
        for (const [label, planted] of [["target", pt.planted], ["kit home", ph.planted]] as const) {
          for (const name of planted.filter((n) => n.includes(".bak."))) {
            const named = linesOf(r, "left").filter((l) => l.includes(`${label}: ${name} (not recorded by install`));
            expect(named.length, `${label}: ${name} is not named\n${r.stdout}`).toBe(1);
          }
        }
      });
    }
  }
});

// ── the recorded cases ───────────────────────────────────────────────────────────────────────────────

describe("prune removes only recorded, unchanged, prunable backups (plan 33.1-40 Task 2)", () => {
  it("after a --migrate: DRY_RUN changes nothing; prune removes the recorded in-repo-kit, legacy-config and kit-home backups, leaves the rest, and updates both records; a second prune finds nothing", () => {
    const w = migrated("recorded");
    const target = backupEntries(w.t);
    const home = kitHomeBackups(w.kitHome);
    const removable = [...target.values()].filter((e) => PRUNABLE.has(String(e.origin)));
    const kept = [...target.values()].filter((e) => !PRUNABLE.has(String(e.origin)));
    expect(removable.length, "in-repo-kit and legacy-config").toBe(2);
    expect(kept.map((e) => e.origin).sort(), "handoffs and the two edited kit files").toEqual(["edited-kit-file", "edited-kit-file", "handoffs"]);
    expect(home.length, "the kit-home backup").toBe(1);
    // DRY_RUN: the same decisions, and nothing changes, the records included.
    const t0 = snapshotTree(w.t);
    const h0 = snapshotTree(w.kitHome);
    const d = prune(w, true);
    expect(d.status, d.stdout).toBe(0);
    expect(snapshotTree(w.t)).toBe(t0);
    expect(snapshotTree(w.kitHome)).toBe(h0);
    // Printed paths compared in the product's one spelling (lineNamesPath, plan 34-12, D-19, WIN-1).
    for (const e of removable) expect(linesOf(d, "would-remove").filter((l) => lineNamesPath(l, at(w.t, e.path))).length, `${e.path}\n${d.stdout}`).toBe(1);
    expect(linesOf(d, "would-remove").filter((l) => lineNamesPath(l, join(w.kitHome, home[0].path))).length, d.stdout).toBe(1);
    expect(linesOf(d, "would-edit").length, "a would-edit line per record").toBe(2);
    // The real run.
    const r = prune(w);
    expect(r.status, r.stdout).toBe(0);
    for (const e of removable) {
      expect(existsSync(at(w.t, e.path)), `${e.path} is still there`).toBe(false);
      expect(linesOf(r, "removed").filter((l) => lineNamesPath(l, at(w.t, e.path))).length, r.stdout).toBe(1);
    }
    expect(existsSync(join(w.kitHome, home[0].path)), "the kit-home backup is still there").toBe(false);
    for (const e of kept) {
      expect(existsSync(at(w.t, e.path)), `${e.path} was removed`).toBe(true);
      const named = linesOf(r, "left").filter((l) => pathText(l).includes(`target: ${e.path} (`));
      expect(named.length, `${e.path}\n${r.stdout}`).toBe(1);
      expect(named[0]).toContain("prune never removes a backup of your content");
    }
    // The records no longer list what was removed, and still list what was left.
    expect([...backupEntries(w.t).keys()].sort()).toEqual(kept.map((e) => e.path).sort());
    expect(kitHomeBackups(w.kitHome)).toEqual([]);
    expect(JSON.parse(readFileSync(join(w.kitHome, ".grugops-kit.json"), "utf8")).ledger.some((e: RawEntry) => e.kind === "kit"), "the kit entry was lost").toBe(true);
    // A second prune finds nothing recorded to remove.
    const again = prune(w);
    expect(again.status, again.stdout).toBe(0);
    expect(linesOf(again, "removed|edited"), again.stdout).toEqual([]);
    expect(again.stdout).toContain("no backup install recorded is there to remove");
  });

  const CHANGES: ReadonlyArray<[string, (dir: string) => void]> = [
    ["a file added inside", (d) => writeFileSync(join(d, "roles", "added.md"), "new\n")],
    ["a file deleted", (d) => rmSync(join(d, "roles", "orchestrator.md"))],
    ["a file edited", (d) => writeFileSync(join(d, "roles", "orchestrator.md"), "edited after the backup\n")],
    ["a chmod", (d) => void userModeEdit(join(d, "roles", "orchestrator.md"))],
  ];
  for (const [what, change] of CHANGES) {
    it(`a recorded backup with ${what} since install made it is left, named with the reason, and keeps its entry`, () => {
      const w = migrated(`changed-${what.replace(/\W+/g, "-")}`);
      const kitBak = [...backupEntries(w.t).values()].find((e) => e.origin === "in-repo-kit")!;
      change(at(w.t, kitBak.path));
      const before = snapshotTree(at(w.t, kitBak.path));
      const r = prune(w);
      expect(r.status, r.stdout).toBe(0);
      expect(snapshotTree(at(w.t, kitBak.path)), "prune changed the backup").toBe(before);
      const named = linesOf(r, "left").filter((l) => l.includes(`target: ${kitBak.path} (`));
      expect(named.length, r.stdout).toBe(1);
      expect(named[0]).toContain("does not hold what the record says install left there");
      expect(backupEntries(w.t).get(kitBak.path), "the entry was taken out").toEqual(kitBak);
    });
  }

  it("a recorded legacy config backup edited since is left; its unchanged sibling is removed", () => {
    const w = migrated("changed-config");
    const cfg = [...backupEntries(w.t).values()].find((e) => e.origin === "legacy-config")!;
    writeFileSync(at(w.t, cfg.path), '{ "edited": "after the backup" }\n');
    const r = prune(w);
    expect(r.status, r.stdout).toBe(0);
    expect(readFileSync(at(w.t, cfg.path), "utf8")).toContain("after the backup");
    expect(backupEntries(w.t).has(cfg.path)).toBe(true);
    const kitBak = [...backupEntries(w.t).values()].find((e) => e.origin === "in-repo-kit");
    expect(kitBak, "the unchanged in-repo kit backup was not removed").toBeUndefined();
  });

  it("a recorded backup whose content record is null is left, named, and keeps its entry (hand-made null, and a backup install could not read in full)", () => {
    const w = migrated("null");
    const kitBak = [...backupEntries(w.t).values()].find((e) => e.origin === "in-repo-kit")!;
    editLedger(w.t, (entries) => {
      for (const e of entries) if (e.path === kitBak.path && e.kind === "backup") e.content = null;
    });
    const r = prune(w);
    expect(r.status, r.stdout).toBe(0);
    expect(existsSync(at(w.t, kitBak.path)), "a backup with a null record was removed").toBe(true);
    expect(linesOf(r, "left").filter((l) => l.includes(`target: ${kitBak.path} (`) && l.includes("holds no content record")).length, r.stdout).toBe(1);
    // W50-T205: partial where a mode-000 file is still read (as root, and on Windows): the hand-made null half above ran.
    if (MODE_000_SKIP !== null) {
      console.log(`W50-T205: SKIP the unreadable-at-record-time half — ${MODE_000_SKIP}`);
      return; // skip-census: partial-arm
    }
    // Install itself records null for a backup it cannot read in full.
    const w2 = world("null-natural");
    oldLayout(w2);
    writeFileSync(at(w2.t, "agent-factory/roles/private.md"), "unreadable\n");
    chmodSync(at(w2.t, "agent-factory/roles/private.md"), 0o000); // mode-census: access-denial
    try {
      expect(install(w2, ["--migrate", "--backup-edited-kit"]).status).toBe(0);
      const e = [...backupEntries(w2.t).values()].find((x) => x.origin === "in-repo-kit")!;
      expect(e.content, "a tree with an unreadable file was recorded as provable").toBeNull();
      const r2 = prune(w2);
      expect(r2.status, r2.stdout).toBe(0);
      expect(existsSync(at(w2.t, e.path))).toBe(true);
    } finally {
      for (const n of readdirSync(w2.t).filter((x) => x.startsWith("agent-factory"))) {
        const f = at(w2.t, `${n}/roles/private.md`);
        if (existsSync(f)) chmodSync(f, 0o644); // mode-census: restore
      }
    }
  });

  it("a recorded backup under a protected path (a config backup inside a live agent-factory/) is left, even though its record holds", () => {
    const w = migrated("protected");
    const rel = "agent-factory/config/factory.config.json.bak.2026-01-02T03-04-05.678Z";
    mkdirSync(at(w.t, "agent-factory/config"), { recursive: true });
    writeFileSync(at(w.t, rel), '{ "a": "live config backup" }\n');
    const content = `sha256:${sha(readFileSync(at(w.t, rel)))};mode=${modeOf(at(w.t, rel))}`;
    editLedger(w.t, (entries) => [...entries, { path: rel, kind: "backup", origin: "legacy-config", of: "agent-factory/config/factory.config.json", content }]);
    const r = prune(w);
    expect(r.status, r.stdout).toBe(0);
    expect(existsSync(at(w.t, rel)), "a backup under the live agent-factory/ was removed").toBe(true);
    expect(linesOf(r, "left").filter((l) => l.includes(rel) && l.includes("protected")).length, r.stdout).toBe(1);
    expect(backupEntries(w.t).has(rel)).toBe(true);
  });

  // LAYOUT-03 (plan 36-01, D-13 step 1): every root of the one exported STATE_ROOTS list, read from the import and
  // never retyped, keeps a recorded backup under it. memory-bank is planted under the state root itself (the board
  // path with a backup suffix), so a backup under memory-bank/plans/ is the case that proves the new root is held.
  it("a recorded backup under every STATE_ROOTS root (memory-bank/plans/ included) is left byte-identical, its entry kept", () => {
    const w = migrated("protected-roots");
    const stamp = ".bak.2026-01-02T03-04-05.678Z";
    const planted = STATE_ROOTS.map((root) => {
      const of = root === "memory-bank" ? BOARD_REL : `${root}/factory.config.json`;
      const rel = `${of}${stamp}`;
      expect(rel.startsWith(`${root}/`), `${rel} is not under ${root}/`).toBe(true);
      return { root, rel, of };
    });
    expect(planted.some((x) => x.rel.startsWith(`${STATE_ROOT_REL}/`)), "no plant under the state root").toBe(true);
    const before = new Map<string, Buffer>();
    for (const { rel } of planted) {
      mkdirSync(at(w.t, rel.slice(0, rel.lastIndexOf("/"))), { recursive: true });
      writeFileSync(at(w.t, rel), `{ "a": "a backup under a protected root: ${rel}" }\n`);
      before.set(rel, readFileSync(at(w.t, rel)));
    }
    editLedger(w.t, (entries) => [
      ...entries,
      ...planted.map(({ rel, of }) => ({
        path: rel,
        kind: "backup",
        origin: "legacy-config",
        of,
        content: `sha256:${sha(readFileSync(at(w.t, rel)))};mode=${modeOf(at(w.t, rel))}`,
      })),
    ]);
    const r = prune(w);
    expect(r.status, r.stdout).toBe(0);
    const kept = backupEntries(w.t);
    for (const { root, rel } of planted) {
      expect(existsSync(at(w.t, rel)), `${root}: the backup under a protected root was removed`).toBe(true);
      expect(readFileSync(at(w.t, rel)).equals(before.get(rel)!), `${root}: the backup's bytes changed`).toBe(true);
      expect(linesOf(r, "left").filter((l) => l.includes(rel) && l.includes("under a protected path")).length, `${root}\n${r.stdout}`).toBe(1);
      expect(kept.has(rel), `${root}: the entry was taken out of the record`).toBe(true);
    }
  });

  it("a forged entry naming a user's directory with a record that does not match it is left (T-33.1-402)", () => {
    const w = world("forged");
    expect(install(w).status).toBe(0);
    const rel = "thesis.bak.2026-01-02T03-04-05.678Z";
    mkdirSync(at(w.t, rel));
    writeFileSync(at(w.t, `${rel}/ch1.md`), "chapter one\n");
    const before = snapshotTree(at(w.t, rel));
    editLedger(w.t, (entries) => [...entries, { path: rel, kind: "backup", origin: "in-repo-kit", of: "agent-factory", content: `tree:sha256:${"0".repeat(64)}` }]);
    const r = prune(w);
    expect(r.status, r.stdout).toBe(0);
    expect(snapshotTree(at(w.t, rel))).toBe(before);
  });

  it("a record that cannot be rewritten after the removals is a verify naming the entries it still lists, exit 3", (ctx) => {
    const w = migrated("rewrite-fails");
    const markerPath = at(w.t, ".grugops/install.json");
    const homeRecord = join(w.kitHome, ".grugops-kit.json");
    const removable = [...backupEntries(w.t).values()].filter((e) => PRUNABLE.has(String(e.origin))).map((e) => e.path);
    const homeBak = kitHomeBackups(w.kitHome)[0].path;
    chmodSync(markerPath, 0o444); // mode-census: row-315
    chmodSync(homeRecord, 0o444); // mode-census: row-315
    const markerBytes = readFileSync(markerPath);
    const homeBytes = readFileSync(homeRecord);
    let again = "";
    try {
      if (stillWritable(markerPath) || stillWritable(homeRecord)) ctx.skip(`W50-T086: a file at mode 0444 still takes a write here (${process.platform}), so the record rewrite does not fail`);
      const r = prune(w);
      expect(r.status, r.stdout).toBe(3);
      expect(r.stdout).toContain("== prune INCOMPLETE");
      // Plan 34.1-28 (D-31, DI-09's prune sibling; D-33): the line after the banner names the command that prunes again,
      // built by agentCommand with this run's context (no agent flag: --prune-old-kit takes none, D-25). Its words are
      // also checked without the builder: node, this checkout's absolute install.js, the target, --prune-old-kit last.
      const lines = r.stdout.split("\n");
      again = lines[lines.findIndex((l) => l.startsWith("== prune INCOMPLETE")) + 1] ?? "";
      const want = agentCommand("install.js", printedTarget(w.t), [], commandContextFor({ grugopsHome: w.kitHome }), ["--prune-old-kit"]);
      expect(again, r.stdout).toBe(`  Once each is fixed, \`${want}\` prunes again.`);
      // The assignments are compared with the tests' own statement of the rule (statedWords, plan 34.1-47), and the
      // positions are read after them (printedInvocation).
      const { assigned, words } = printedInvocation(printedCommand(again));
      expect(statedSpelling(assigned), "the command's assignments are the ones stated for the world's kit home (the default)").toEqual(
        statedWords("install.js", { kitHome: w.kitHome, home: w.home }),
      );
      expect(words[0], "the command starts with node after its assignments").toBe("node");
      expect(words[1], "the script word is this checkout's absolute install.js").toBe(pathText(join(REPO_ROOT, "install", "install.js")));
      expect(words.slice(2).join(" "), "the arguments: the target, then --prune-old-kit").toBe(`--target ${printedTarget(w.t)} --prune-old-kit`);
      const verifies = linesOf(r, "verify");
      for (const p of removable) {
        expect(existsSync(at(w.t, p)), `${p} was not removed`).toBe(false);
        expect(verifies.some((l) => lineNamesPath(l, markerPath) && l.includes(p)), `no verify names ${p}\n${r.stdout}`).toBe(true);
      }
      expect(verifies.some((l) => lineNamesPath(l, homeRecord) && l.includes(homeBak)), r.stdout).toBe(true);
      expect(readFileSync(markerPath).equals(markerBytes), "the marker changed").toBe(true);
      expect(readFileSync(homeRecord).equals(homeBytes), "the kit-home record changed").toBe(true);
    } finally {
      chmodSync(markerPath, 0o644); // mode-census: restore
      chmodSync(homeRecord, 0o644); // mode-census: restore
    }
    // Not run as printed here: in THIS case the backups are already removed, and a second prune keeps the entry of a
    // backup that is no longer there, so the command exits 0 with the record still listing them. That is DI-13 (the
    // record-rewrite verify's "Re-run to finish it." does not finish it), open for human triage; plan 34.1-28 found it
    // by running this command and does not pin the defect as correct.
    expect(again, "premise: the banner line was read").not.toBe("");
  });

  // DI-17 (plan 34.1-49, D-38; brief §6): no row followed a `--prune-old-kit` command printed under a kit home other
  // than the default. This one is the failed-rewrite case above on a world whose kit home K is `<root>/kit`: the prune
  // ends INCOMPLETE, the banner's command is checked word by word without the builder, the modes are restored (the fix
  // the verifies name), and the command is run as printed by runPrintedCommand, from a scratch directory outside the
  // checkout, in a child environment that holds a conflicting GRUGOPS_HOME, INSTALL_MODE, GRUGOPS_SRC and TARGET. It
  // asserts which kit home the command acts on, not that the entries leave the record: a re-run keeps the entry of a
  // backup that is gone (DI-13, deferred by D-39).
  it("DI-17 (D-38): --prune-old-kit's printed command, followed under a conflicting kit home: under a non-default kit home K the INCOMPLETE banner's command states GRUGOPS_HOME=<K>, INSTALL_MODE and GRUGOPS_SRC, and run as printed once the cause is fixed it exits 0 against K and creates neither the conflicting kit home nor <HOME>/.grugops", (ctx) => {
    const w = migrate(worldWithOtherKitHome("di17-prune"));
    const defaultKit = join(w.home, ".grugops");
    expect(resolve(w.kitHome), "premise: the kit home K is not the default <HOME>/.grugops").not.toBe(resolve(defaultKit));
    expect(existsSync(join(w.kitHome, ".grugops-kit.json")), "premise: the migrate wrote the kit-home record at K").toBe(true);
    expect(existsSync(defaultKit), "premise: nothing wrote the default kit home").toBe(false);
    // W50-T212: the marker records the kit home in the installer's spelling (canonicalPathSpelling, through pathText).
    expect(String(readMarkerObject(w.t).grugopsHome), "premise: the marker records K").toBe(pathText(w.kitHome));
    const markerPath = at(w.t, ".grugops/install.json");
    const homeRecord = join(w.kitHome, ".grugops-kit.json");
    const homeBak = kitHomeBackups(w.kitHome)[0].path;
    chmodSync(markerPath, 0o444); // mode-census: row-315
    chmodSync(homeRecord, 0o444); // mode-census: row-315
    let again = "";
    try {
      if (stillWritable(markerPath) || stillWritable(homeRecord)) ctx.skip(`W50-T087: a file at mode 0444 still takes a write here (${process.platform}), so the record rewrite does not fail`);
      const r = prune(w);
      expect(r.status, r.stdout).toBe(3);
      expect(r.stdout).toContain("== prune INCOMPLETE");
      const lines = r.stdout.split("\n");
      again = lines[lines.findIndex((l) => l.startsWith("== prune INCOMPLETE")) + 1] ?? "";
      expect(again, `premise: the line after the banner carries the command that prunes again:\n${r.stdout}`).toMatch(/prunes again\.$/);
      expect(linesOf(r, "verify").some((l) => lineNamesPath(l, homeRecord)), `premise: a verify names the kit-home record at K\n${r.stdout}`).toBe(true);
    } finally {
      chmodSync(markerPath, 0o644); // mode-census: restore
      chmodSync(homeRecord, 0o644); // mode-census: restore
    }
    // Word by word, without the builder: GRUGOPS_HOME=<K>, INSTALL_MODE=copy, GRUGOPS_SRC=<this checkout>, node, this
    // checkout's install.js, --target <target>, --prune-old-kit, and nothing else.
    const { assigned, words } = printedInvocation(printedCommand(again));
    expect(Object.keys(assigned).sort(), `the printed command does not state exactly GRUGOPS_HOME, INSTALL_MODE and GRUGOPS_SRC: ${again}`).toEqual(["GRUGOPS_HOME", "GRUGOPS_SRC", "INSTALL_MODE"]);
    expect(resolve(assigned.GRUGOPS_HOME ?? ""), `the printed GRUGOPS_HOME is not the run's kit home K: ${again}`).toBe(resolve(w.kitHome));
    expect(assigned.INSTALL_MODE, `the printed command does not state copy: ${again}`).toBe("copy");
    expect(resolve(assigned.GRUGOPS_SRC ?? ""), `the printed GRUGOPS_SRC is not this checkout: ${again}`).toBe(REPO_ROOT);
    expect(words[0], again).toBe("node");
    expect(words[1], `the script is not this checkout's install.js: ${again}`).toBe(pathText(join(REPO_ROOT, "install", "install.js")));
    expect(words.slice(2), `the arguments are not --target <target> --prune-old-kit: ${again}`).toEqual(["--target", printedTarget(w.t), "--prune-old-kit"]);

    const ran = runPrintedCommand(again, { home: w.home, timeoutMs: 120_000 });
    expect(insideCheckout(ran.premise.cwd), `premise: the printed command ran from ${ran.premise.cwd}, inside the checkout`).toBe(false);
    expect(ran.premise.kitHomeBeforePrinted, "premise: the child's environment did not hold the conflicting GRUGOPS_HOME before the printed assignments").toBe(ran.premise.conflictingKitHome);
    expect(resolve(ran.premise.conflictingKitHome), "premise: the conflicting kit home is K").not.toBe(resolve(w.kitHome));
    expect(resolve(ran.premise.grugopsHome), "premise: the child's GRUGOPS_HOME is not the printed K").toBe(resolve(w.kitHome));
    expect(ran.premise.installModeBeforePrinted, "premise: the child's environment did not hold the conflicting INSTALL_MODE").toBe("symlink");
    expect(ran.premise.srcBeforePrinted, "premise: the child's environment did not hold the conflicting GRUGOPS_SRC").toBe(ran.premise.conflictingSrc);
    expect(ran.premise.targetBeforeRun, "premise: the child's environment did not hold the conflicting TARGET").toBe(ran.premise.conflictingTarget);
    finished(ran, "the printed --prune-old-kit command");
    expect(ran.status, ran.stdout + ran.stderr).toBe(0);
    expect(ran.stdout, ran.stdout).toContain("== prune complete ==");
    // It acted on K: its header names K as the kit home, and it read K's record (the kit-home backup entry K's record
    // holds is reported on a `kit home:` line).
    expect(ran.stdout.split("\n").filter((l) => /^home:\s/.test(l)).map((l) => resolve(l.replace(/^home:\s+/, ""))), `the run's kit home is not K:\n${ran.stdout}`).toEqual([resolve(w.kitHome)]);
    expect(ran.stdout.split("\n").some((l) => /^ {2}left\s+kit home: /.test(l) && l.includes(homeBak)), `no line reports the backup K's record holds (${homeBak}):\n${ran.stdout}`).toBe(true);
    expect(existsSync(homeRecord), "the kit-home record at K is gone").toBe(true);
    expect(ran.premise.conflictingKitHomeCreated, "the conflicting kit home was created: the printed command took its kit home from the environment").toBe(false);
    expect(existsSync(defaultKit), "the printed command wrote the default kit home <HOME>/.grugops").toBe(false);
    expect(ran.premise.conflictingTargetEmpty, "the printed command wrote into the conflicting TARGET").toBe(true);
    expect(String(readMarkerObject(w.t).grugopsHome), "the printed command moved the marker's kit home").toBe(pathText(w.kitHome));
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════
// Plan 43-15 (D-11, D-27): prune reaches the recorded docs and examples backups by record, and only by record.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════
//
// Since plan 43-06 the kit home holds `docs/` and `examples/` beside the kit as kit entries, and install keeps what
// it displaces there as a recorded `docs.bak.<ISO>` or `examples.bak.<ISO>` (origin kit-home), as it does for the
// kit. This case makes one of each through the --update arm (an edit inside the recorded entry; since review CR-01
// of phase 43 an unrecorded `docs/` or `examples/` is left in place and never backed up), plants a hand-made, unrecorded `docs.bak.<ISO>` and
// `examples.bak.<ISO>` beside them, and proves: DRY_RUN prune changes nothing; prune removes the two recorded backups
// through the record and leaves the two unrecorded ones byte for byte, naming each; uninstall never touches the kit
// home; and the target's state roots are byte-unchanged throughout.

const HAND_ISO = "2026-01-02T03-04-05.678Z";
/** The docs entries of the kit home (plan 43-06): kit-source.ts SHIPPED_DOCS_ROOTS, read from the import, never typed. */
const DOCS_ENTRIES: readonly string[] = SHIPPED_DOCS_ROOTS;

describe("plan 43-15: --prune-old-kit removes the recorded docs and examples backups by record and keeps an unrecorded one (D-11, D-27)", () => {
  it("premise: the shipped docs roots are docs and examples, the two this case names in its prose", () => {
    expect([...DOCS_ENTRIES].sort()).toEqual(["docs", "examples"]);
  });

  it("recorded docs.bak and examples.bak go, through the record; unrecorded ones are left byte for byte and named; uninstall never touches the kit home; the target's state roots are unchanged", () => {
    const w = world("docs-prune");
    // One user file under every STATE_ROOTS root of the target (read from the import, never typed).
    const notes = STATE_ROOTS.map((root) => `${root}/USER-NOTE-43-15.md`);
    for (const rel of notes) {
      mkdirSync(at(w.t, rel.slice(0, rel.lastIndexOf("/"))), { recursive: true });
      writeFileSync(at(w.t, rel), `the user's own file under ${rel}, which no install path may touch\n`);
    }
    const noteBytes = new Map(notes.map((rel) => [rel, readFileSync(at(w.t, rel))]));
    // Review CR-01 of phase 43 changed how this case makes its docs backup. It planted a user's own docs/ in the
    // kit home and let install keep it as a recorded docs.bak.<ISO>; install now leaves an unowned docs/ in place
    // and makes no backup of it (installer-kit-home.test.ts, the CR-01 block, proves prune never reaches it). Both
    // recorded backups now come from the one arm that still makes them: an edit inside the recorded entry, kept by
    // --update.
    const first = install(w);
    expect(first.status, first.stdout).toBe(0);
    writeFileSync(join(w.kitHome, "docs", "faq.md"), "edited in the kit home\n");
    writeFileSync(join(w.kitHome, "examples", "01-greenfield-bootstrap.md"), "edited in the kit home\n");
    const upd = install(w, ["--update"]);
    expect(upd.status, upd.stdout).toBe(0);
    const stateRoots = (): string => STATE_ROOTS.map((root) => `${root}\n${snapshotTree(at(w.t, root))}`).join("\n");
    const roots0 = stateRoots();

    const recorded = kitHomeBackups(w.kitHome);
    expect(recorded.map((e) => e.of).sort(), JSON.stringify(recorded)).toEqual([...DOCS_ENTRIES].sort());
    for (const e of recorded) {
      expect(e.origin).toBe("kit-home");
      expect(String(e.path)).toMatch(new RegExp(`^${String(e.of)}\\.bak\\.${ISO.source}$`));
      expect(existsSync(join(w.kitHome, String(e.path))), `${String(e.path)} is not there`).toBe(true);
    }
    // A hand-made backup-shaped copy of each entry, which install never recorded.
    const hand = DOCS_ENTRIES.map((entry) => `${entry}.bak.${HAND_ISO}`);
    for (const name of hand) {
      mkdirSync(join(w.kitHome, name));
      writeFileSync(join(w.kitHome, name, "MYCOPY.md"), `the user's own copy, kept as ${name}\n`);
    }
    const handBefore = new Map(hand.map((n) => [n, stateOf(join(w.kitHome, n))]));

    // DRY_RUN: the same decisions, and nothing changes, the records included.
    const t0 = snapshotTree(w.t);
    const h0 = snapshotTree(w.kitHome);
    const d = prune(w, true);
    expect(d.status, d.stdout).toBe(0);
    expect(snapshotTree(w.t)).toBe(t0);
    expect(snapshotTree(w.kitHome)).toBe(h0);
    for (const e of recorded) {
      expect(linesOf(d, "would-remove").filter((l) => lineNamesPath(l, join(w.kitHome, String(e.path)))).length, `${String(e.path)}\n${d.stdout}`).toBe(1);
    }
    for (const n of hand) {
      expect(linesOf(d, "would-remove").filter((l) => l.includes(n)), d.stdout).toEqual([]);
      expect(linesOf(d, "left").filter((l) => pathText(l).includes(`kit home: ${n} (not recorded by install`)).length, d.stdout).toBe(1);
    }

    // The real run.
    const r = prune(w);
    expect(r.status, r.stdout).toBe(0);
    for (const e of recorded) {
      expect(existsSync(join(w.kitHome, String(e.path))), `${String(e.path)} is still there`).toBe(false);
      expect(linesOf(r, "removed").filter((l) => lineNamesPath(l, join(w.kitHome, String(e.path)))).length, r.stdout).toBe(1);
    }
    for (const n of hand) {
      expect(stateOf(join(w.kitHome, n)), `${n} changed`).toBe(handBefore.get(n));
      expect(linesOf(r, "left").filter((l) => pathText(l).includes(`kit home: ${n} (not recorded by install`)).length, r.stdout).toBe(1);
    }
    expect(kitHomeBackups(w.kitHome)).toEqual([]);
    const kits = (JSON.parse(readFileSync(join(w.kitHome, ".grugops-kit.json"), "utf8")) as { ledger: RawEntry[] }).ledger.filter((e) => e.kind === "kit");
    expect(kits.map((e) => e.path).sort(), "a kit entry was lost").toEqual(["agent-factory", ...DOCS_ENTRIES].sort());
    expect(stateRoots(), "prune changed the target's state roots").toBe(roots0);

    // Uninstall never touches the kit home, real or DRY_RUN.
    const h1 = snapshotTree(w.kitHome);
    for (const dry of [true, false]) {
      const u = runUninstall(w.t, w.kitHome, { home: w.home, dryRun: dry, timeoutMs: 120_000 });
      finished(u, `${dry ? "DRY_RUN " : ""}uninstall`);
      expect(u.status, u.stdout).toBe(0);
      expect(snapshotTree(w.kitHome), `${dry ? "DRY_RUN " : ""}uninstall changed the kit home`).toBe(h1);
    }
    for (const rel of notes) expect(readFileSync(at(w.t, rel)).equals(noteBytes.get(rel)!), `${rel} changed`).toBe(true);
  });
});
