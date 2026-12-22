// uninstall-removal.test.ts — the red-team cases against plan 33.1-27 (brief 33.1-GAP-PLANNING-BRIEF.md
// §3: every red-team break is fixed before the next plan starts).
//
// WHAT IS HELD HERE.
//   B1 (DC-3, never crashes): a symbolic link to a directory at a path uninstall removes by name made
//      rmSync throw ERR_FS_EISDIR on Node 24 (exit 1, half the removals done). No throw may escape.
//   B2 (no fabrication, D-18): a dangling link was reported `removed` and stayed (Node 24), and a
//      link loop, a link to /dev/zero, /dev/tty, an outside FIFO, directory or file was deleted on
//      both Node versions. uninstall removes a link only when it is exactly the link install makes
//      (the shared isOwnLink predicate), reports `removed` only when the path is really gone, and
//      the DRY_RUN preview and the real run reach the same decision for every path.
//   B3 (DC-2): the marker was read through a link, so a never-installed repository whose
//      `.grugops` (or marker) was a link into another install lost a user file and two directories.
//   B4 (DC-2): a marker uninstall had just reported unreadable or malformed was then deleted.
//   B5 (no fabrication): an unparseable `.gemini/settings.json` printed an uncounted stderr line and
//      then `removed ... AGENTS.md entry` at exit 0. The same uncounted verify sat in install.
//   and the siblings: install --migrate's symlink-adapter unlink and --prune-old-kit's removal used
//   rmSync the same way; `--check` called a present but unreadable marker "not installed".
//
// THE PATH SET IS DERIVED, NEVER TYPED. The paths uninstall removes by name are taken from the shared
// derivation of every path install writes (install/installer-paths.test-support.ts deriveWritePaths):
// the kit skills and adapters, the runnables, and AGENTS.md. Their counts are pinned, so a derivation
// that silently shrinks fails here. The link install itself makes at each path is cross-checked
// against what the --symlink variant actually wrote.
//
// Drives the COMMITTED install/install.js and install/uninstall.js (npm run build first), with HOME,
// GRUGOPS_HOME and TARGET in scratch directories removed at the end. Run it on Node 22 and on Node 24:
// rmSync's handling of a link differs between them, and each break showed on at least one.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect, afterAll } from "vitest";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  rmSync,
  statSync,
  truncateSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { stageShapeOrSkip, stageSymlinkOrSkip, skipLine } from "../scripts/check-platform-shapes.js";
import { LEGACY_MERGED_BEFORE, LEGACY_MERGED_TEXT, askRecord, dirList, ledgerOf, plantLegacyGemini, readMarkerObject, withLedger } from "./ledger.test-support.js";
import { fileRecord } from "./install-marker.js";
import { BOARD_REL, STATE_ROOTS } from "./state-layout.js";
import { ADAPTER_FOOTPRINT, AGENT_SKILL_REL, HOST_TOOLS, HOST_TOOL_COUNT, PI_PROMPT_REL, agentCommand, agentFlag, entryOwners, type HostTool } from "./host-tools.js";
import {
  INSTALL_JS,
  MARKER_REL,
  REPO_ROOT,
  UNINSTALL_JS,
  type Run,
  deriveWritePaths,
  lineNamesPath,
  makeOldLayoutFixture,
  pathText,
  printedRel,
  commandContextFor,
  printedCommand,
  printedInvocation,
  rebindMarker,
  runInstall,
  runPrintedCommand,
  runUninstall,
  snapshotTree,
  spawnBin,
  storedMode,
  statedKitHome,
  statedSpelling,
  statedWords,
  makeRepoMarker,
  hostSetSource,
  printedTarget,
} from "./installer-paths.test-support.js";
import { srcHostSubagentFiles } from "./kit-source.js";

// 2026-11-28, plan 46-03 (D-14): the scratch root is a repository (makeRepoMarker), so install and --migrate do not refuse the targets below it.
const SCRATCH = makeRepoMarker(realpathSync(mkdtempSync(join(tmpdir(), "grugops-removal-"))));
afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));
let seq = 0;
function fresh(tag: string): string {
  const d = join(SCRATCH, `${tag}-${seq++}`);
  mkdirSync(d, { recursive: true });
  return d;
}

const NO_STACK = /^\s+at .+\(.+:\d+:\d+\)$/m;
const POSITION = "install/uninstall-removal.test.ts";

// ── the derived removal set ─────────────────────────────────────────────────────────────────────
const SET = deriveWritePaths(fresh("derive"));
const KIT_PATH = /^\.claude\/(skills\/[^/]+\/SKILL\.md|agents\/[^/]+\.md)$/;
const RUNNABLE_PATH = /^tools\/grugops\/[^/]+\.js$/;
/** The grugops skills and adapters: removed only while each holds its kit-file entry (plan 33.1-30). */
const KIT_PATHS = SET.files.filter((p) => KIT_PATH.test(p));
/** The runnables: removed only when byte-identical to their kit source. */
const RUNNABLE_PATHS = SET.files.filter((p) => RUNNABLE_PATH.test(p));
const AGENTS = "AGENTS.md";
// Pinned: 7 skills and 17 adapters; 4 runnables. A derivation that loses one fails here.
// KIT_PATH_COUNT 24 -> 25 on 2026-10-29 (plan 39-05, TIER-01): the Tech Lead's adapter
// `.claude/agents/grugops-tech-lead.md` entered the derived set (measured: the assertion printed 25).
// KIT_PATH_COUNT 25 -> 26 on 2026-10-29 (plan 39-06, TIER-05): the Designer's adapter
// `.claude/agents/grugops-designer.md` entered the derived set (measured: the assertion printed 26).
// KIT_PATH_COUNT 26 -> 28 on 2026-10-29 (plan 39-07, TIER-02, D-13): the three engineer level adapters replaced the
// base engineer adapter in the derived set (measured: the assertion printed 28).
// MOVED 28 -> 34 ON 2026-12-03 BY PLAN 47-14 (D-27): the six Consultant adapters (the base adapter and five lens
// adapters) entered the derived set (measured: the assertion printed 34).
// RUNNABLE_PATH_COUNT 4 -> 7 on 2026-10-22 (plan 37-13, SPLIT-05): the three state runnables state-check.js,
// trace-render.js and state-roll.js entered the derived set (measured: the assertion printed 7).
// RUNNABLE_PATH_COUNT 7 -> 8 on 2026-11-04 (plan 41-03, RUN-05): the host queue tool tools/grugops/claim.js entered
// the derived set (measured: the assertion printed 8).
// RUNNABLE_PATH_COUNT 8 -> 9 on 2026-11-05 (plan 41-09, RUN-05, D-35): the host note writer tools/grugops/note.js entered
// the derived set (measured: the assertion printed 9).
// RUNNABLE_PATH_COUNT 9 -> 10 on 2026-11-25 (plan 44-03, UP-02, D-08): the host upstream reader tools/grugops/upstream.js
// entered the derived set (measured: the assertion printed 10).
// RUNNABLE_PATH_COUNT 10 -> 12 on 2026-12-17 (plan 49-07 (BOUND-01, RECOV-02, RECOV-03)): the bounded runner
// tools/grugops/run-bounded.js and the recovery tool tools/grugops/recover.js entered the derived set (measured: the
// assertion printed 12).
const KIT_PATH_COUNT = 34;
const RUNNABLE_PATH_COUNT = 12;
const REMOVED_BY_NAME = [...KIT_PATHS, ...RUNNABLE_PATHS, AGENTS];

/** The link install itself makes at `rel` (linkOrCopy's symlinkSync(src, dest)): the kit source path. */
const ownLinkTarget = (rel: string): string => join(REPO_ROOT, ...rel.split("/"));

// One report line: its label and its message, with the scratch paths normalized so two targets
// compare equal. The message and both roots are put in the product's one spelling first (pathText, plan
// 34-12, WIN-1): uninstall prints `${TARGET}/${rel}`, which on Windows mixes `\` and `/`, so a raw split
// on the native target spelling would miss it.
interface Line {
  readonly label: string;
  readonly msg: string;
}
function linesFor(stdout: string, rel: string, target: string): Line[] {
  const out: Line[] = [];
  for (const line of stdout.split("\n")) {
    const m = /^ {2}(\S+)\s+(.+)$/.exec(line);
    if (m === null) continue;
    const msg = pathText(m[2]).split(pathText(target)).join("<T>").split(pathText(SCRATCH)).join("<S>");
    if (msg === rel || msg.startsWith(`${rel} `) || msg.startsWith(`${rel}:`)) out.push({ label: m[1], msg });
  }
  return out;
}
/** The decision a run printed for `rel`, with the preview's `would-remove` read as the real run's `removed`. */
function decisionOf(stdout: string, rel: string, target: string): string {
  return linesFor(stdout, rel, target)
    .map((l) => `${l.label === "would-remove" ? "removed" : l.label.replace(/^would-/, "")} ${l.msg}`)
    .join(" | ");
}

function expectFinished(r: Run, what: string): void {
  expect(r.error, `${what}: did not finish (${r.error?.message})`).toBeUndefined();
  expect(r.signal, `${what}: killed by ${r.signal}`).toBeNull();
  expect(r.stderr, `${what}: uncaught throw\n${r.stderr}`).not.toMatch(NO_STACK);
  expect(r.stderr, `${what}: an error on stderr\n${r.stderr}`).not.toMatch(/ERR_FS_|Error:/);
}

function installedTree(tag: string, args: readonly string[] = []): { target: string; home: string; grugopsHome: string } {
  const root = fresh(tag);
  const target = join(root, "target");
  const home = join(root, "home");
  mkdirSync(target);
  mkdirSync(home);
  const grugopsHome = join(home, ".grugops");
  const r = runInstall(target, grugopsHome, args, { home, timeoutMs: 120_000 });
  expect(r.status, `the baseline install failed\n${r.stdout}\n${r.stderr}`).toBe(0);
  return { target, home, grugopsHome };
}

describe("the removal set is derived (red-team of plan 33.1-27)", () => {
  it("the kit skills and adapters, the runnables and AGENTS.md come from the shared derivation, counts pinned", () => {
    console.log(`kit paths (${KIT_PATHS.length}):\n  ${KIT_PATHS.join("\n  ")}`);
    console.log(`runnables (${RUNNABLE_PATHS.length}):\n  ${RUNNABLE_PATHS.join("\n  ")}`);
    expect(KIT_PATHS.length).toBe(KIT_PATH_COUNT);
    expect(RUNNABLE_PATHS.length).toBe(RUNNABLE_PATH_COUNT);
    expect(SET.files).toContain(AGENTS);
  });

  it("the link install makes at each path is exactly the kit source path (what the --symlink variant wrote)", () => {
    const sym = SET.variant("symlink");
    const linked = SET.paths.filter((w) => w.kinds.symlink === "symlink").map((w) => w.path);
    expect(linked.length, "the --symlink variant wrote no link").toBeGreaterThan(0);
    for (const rel of linked) {
      expect(REMOVED_BY_NAME, `${rel} is a link install makes but not in the removal set`).toContain(rel);
      expect(readlinkSync(join(sym.target, ...rel.split("/"))), rel).toBe(ownLinkTarget(rel));
    }
  });
});

// ── B1 / B2: a link install did not make, at every path uninstall removes by name ───────────────
type LinkShape =
  | "link to an outside directory"
  | "dangling link"
  | "link loop"
  | "link to /dev/zero"
  | "link to /dev/tty"
  | "link to an outside FIFO"
  | "link to an outside regular file";
const LINK_SHAPES: readonly LinkShape[] = [
  "link to an outside directory",
  "dangling link",
  "link loop",
  "link to /dev/zero",
  "link to /dev/tty",
  "link to an outside FIFO",
  "link to an outside regular file",
];

interface Planted {
  readonly rel: string;
  readonly link: string;
}

/** Plant `shape` at every path in REMOVED_BY_NAME; the outside objects live beside the target. */
function plantLinks(target: string, shape: LinkShape): { planted: Planted[]; outside: string; skip: string | null } {
  const outside = `${target}.outside`;
  mkdirSync(outside, { recursive: true });
  writeFileSync(join(outside, "file"), "OUTSIDE USER FILE\n");
  mkdirSync(join(outside, "dir"), { recursive: true });
  writeFileSync(join(outside, "dir", "keep"), "keep\n");
  if (shape === "link to an outside FIFO") {
    const s = stageShapeOrSkip("FIFO", join(outside, "fifo"), `${POSITION} ${shape}`);
    if (s !== null) return { planted: [], outside, skip: skipLine(s, "the other link shapes") };
  }
  const planted: Planted[] = [];
  REMOVED_BY_NAME.forEach((rel, i) => {
    const at = join(target, ...rel.split("/"));
    rmSync(at, { recursive: true, force: true });
    mkdirSync(dirname(at), { recursive: true });
    const link =
      shape === "link to an outside directory"
        ? join(outside, "dir")
        : shape === "dangling link"
          ? join(outside, `nothing-${i}`)
          : shape === "link loop"
            ? at
            : shape === "link to /dev/zero"
              ? "/dev/zero"
              : shape === "link to /dev/tty"
                ? "/dev/tty"
                : shape === "link to an outside FIFO"
                  ? join(outside, "fifo")
                  : join(outside, "file");
    const s = stageSymlinkOrSkip(link, at, shape, `${POSITION} ${rel}`);
    if (s !== null) throw new Error(skipLine(s, "none"));
    planted.push({ rel, link });
  });
  return { planted, outside, skip: null };
}

function outsideProblems(outside: string, shape: LinkShape): string[] {
  const p: string[] = [];
  if (readFileSync(join(outside, "file"), "utf8") !== "OUTSIDE USER FILE\n") p.push("the outside file changed");
  if (readdirSync(join(outside, "dir")).join(",") !== "keep") p.push("the outside directory changed");
  if (shape === "link to an outside FIFO" && !lstatSync(join(outside, "fifo")).isFIFO()) p.push("the outside FIFO is gone");
  if (readdirSync(outside).some((n) => n.startsWith("nothing-"))) p.push("something was created at a dangling link's target");
  return p;
}

// Phase 50 (W50-T106, W50-T107, W50-T108): the link describes run on every OS. They were skipped on win32 for a
// symbolic-link privilege the run might lack; windows-latest makes the links (plan 50-07 probes 50919900829 and
// 50926333732, and this file's plan 50-08 probe). A shape the host cannot make is a reported skip with its W50 id.

/** W50-T207: whether `p` is a character device (the target of the `/dev/zero` and `/dev/tty` link shapes), measured. */
function isCharacterDevice(p: string): boolean {
  try {
    return statSync(p).isCharacterDevice();
  } catch {
    return false;
  }
}

describe("B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27)", () => {
  for (const shape of LINK_SHAPES) {
    it(`${shape}: no throw, every link left as it was and reported, never 'removed', and the preview decides as the real run does`, (ctx) => {
      // W50-T207: a link to a device is that shape only where the device exists (no character device at /dev/zero or
      // /dev/tty on Windows, where the link would be a dangling one, a different shape that runs above).
      const device = shape === "link to /dev/zero" ? "/dev/zero" : shape === "link to /dev/tty" ? "/dev/tty" : null;
      if (device !== null && !isCharacterDevice(device)) ctx.skip(`W50-T207: no character device at ${device} on this host (${process.platform}), so a link to one cannot be made`);
      const decisions = new Map<string, Map<string, string>>();
      for (const dry of [true, false]) {
        const t = installedTree(`links-${dry ? "dry" : "real"}`);
        const { planted, outside, skip } = plantLinks(t.target, shape);
        // W50-T206: the outside FIFO is staged through the platform-shape corpus; where none can sit at a path (Windows),
        // the case is a reported skip, never a pass.
        if (skip !== null) ctx.skip(`W50-T206: ${skip}`);
        const r = runUninstall(t.target, t.grugopsHome, { home: t.home, dryRun: dry, timeoutMs: 60_000 });
        const what = `${dry ? "DRY_RUN " : ""}uninstall, ${shape}`;
        expectFinished(r, what);
        expect(r.status, `${what}: exit ${r.status}\n${r.stdout}`).toBe(3);
        // The run went on past the links to its last step: the marker line and the closing banner. Since plan
        // 33.1-39 (review WR-02) a verify for a recorded path keeps the marker, rewritten to what is left, so a
        // re-run after the links are dealt with can finish the reversal.
        expect(r.stdout, `${what}: the run stopped early\n${r.stdout}`).toMatch(/== uninstall INCOMPLETE/);
        const markerLabels = linesFor(r.stdout, MARKER_REL, t.target).map((l) => l.label);
        expect(markerLabels, `${what}: no marker line`).toContain("left");
        expect(markerLabels, `${what}: the marker was removed after an incomplete run`).not.toContain(dry ? "would-remove" : "removed");
        expect(existsSync(join(t.target, ...MARKER_REL.split("/"))), `${what}: the marker is gone`).toBe(true);
        const byPath = new Map<string, string>();
        for (const { rel, link } of planted) {
          const at = join(t.target, ...rel.split("/"));
          const st = lstatSync(at, { throwIfNoEntry: false });
          expect(st?.isSymbolicLink(), `${what}: ${rel} is no longer the planted link`).toBe(true);
          expect(readlinkSync(at), `${what}: ${rel} was re-pointed`).toBe(link);
          const lines = linesFor(r.stdout, rel, t.target);
          const labels = lines.map((l) => l.label);
          expect(labels.length, `${what}: no line names ${rel}\n${r.stdout}`).toBeGreaterThan(0);
          expect(labels, `${what}: ${rel} reported as removed while it is still there`).not.toContain("removed");
          expect(labels, `${what}: ${rel} previewed as removed`).not.toContain("would-remove");
          if (rel !== AGENTS) expect(labels, `${what}: ${rel} is not a counted verify`).toContain("verify");
          byPath.set(rel, decisionOf(r.stdout, rel, t.target));
        }
        expect(outsideProblems(outside, shape), what).toEqual([]);
        decisions.set(dry ? "dry" : "real", byPath);
      }
      const dry = decisions.get("dry")!;
      const real = decisions.get("real")!;
      const differ = [...real].filter(([rel, d]) => dry.get(rel) !== d).map(([rel, d]) => `${rel}\n  real: ${d}\n  dry:  ${dry.get(rel)}`);
      expect(differ, `the preview and the real run decided differently:\n${differ.join("\n")}`).toEqual([]);
    });
  }

  it("the own-shape link put at every kit path, AGENTS.md and runnable of a copy install is left and counted (the record is the copy's bytes, plans 33.1-30 and 33.1-38)", (ctx) => {
    const decisions = new Map<string, Map<string, string>>();
    for (const dry of [true, false]) {
      const t = installedTree(`own-${dry ? "dry" : "real"}`);
      for (const rel of REMOVED_BY_NAME) {
        const at = join(t.target, ...rel.split("/"));
        rmSync(at, { force: true });
        const s = stageSymlinkOrSkip(ownLinkTarget(rel), at, "the link install makes", `${POSITION} ${rel}`);
        // W50-T208: a host that refuses symbolic-link creation makes this a reported skip, never a pass.
        if (s !== null) ctx.skip(`W50-T208: ${skipLine(s, "the link shapes above")}`);
      }
      const r = runUninstall(t.target, t.grugopsHome, { home: t.home, dryRun: dry, timeoutMs: 60_000 });
      const what = `${dry ? "DRY_RUN " : ""}uninstall, own links`;
      expectFinished(r, what);
      // THE RECORD SAYS WHAT LINK INSTALL MADE (plan 33.1-38, review WR-01). This copy install recorded the
      // bytes it copied or rendered at each path (its file entry, a `sha256:` record), so install made no
      // link at any of them, whatever shape the link has. Install never links a runnable either. A link
      // there is a link install did not make: it is left, never followed, and counted (the B1/B2 rule
      // above), even though it is the shape of link a --symlink install makes from this checkout. Which
      // link install makes is read from the entry's own `link:` record, never from the kit source of the
      // checkout running uninstall, so this answer is the same from any checkout. (A --symlink install
      // records the link, and its uninstall removes it: the next case.)
      expect(r.status, `${what}: exit ${r.status}\n${r.stdout}`).toBe(3);
      const byPath = new Map<string, string>();
      for (const rel of REMOVED_BY_NAME) {
        const at = join(t.target, ...rel.split("/"));
        const labels = linesFor(r.stdout, rel, t.target).map((l) => l.label);
        const gone = lstatSync(at, { throwIfNoEntry: false }) === undefined;
        expect(gone, `${what}: the link at ${rel} was removed although install recorded a regular file there`).toBe(false);
        expect(labels, `${what}: ${rel}\n${r.stdout}`).toContain("verify");
        expect(labels, `${what}: ${rel}`).not.toContain("removed");
        byPath.set(rel, decisionOf(r.stdout, rel, t.target));
      }
      expect(existsSync(ownLinkTarget(KIT_PATHS[0])), "the kit source itself was touched").toBe(true);
      decisions.set(dry ? "dry" : "real", byPath);
    }
    const dry = decisions.get("dry")!;
    const differ = [...decisions.get("real")!].filter(([rel, d]) => dry.get(rel) !== d).map(([rel, d]) => `${rel}\n  real: ${d}\n  dry:  ${dry.get(rel)}`);
    expect(differ, `the preview and the real run decided differently:\n${differ.join("\n")}`).toEqual([]);
  });

  it("the links a --symlink install made (recorded as link:<target> in their file entries) are removed and gone, real and DRY_RUN decide alike", (ctx) => {
    const decisions = new Map<string, Map<string, string>>();
    let linked: string[] = [];
    for (const dry of [true, false]) {
      const t = installedTree(`symlink-${dry ? "dry" : "real"}`, ["--symlink"]);
      linked = REMOVED_BY_NAME.filter((rel) => lstatSync(join(t.target, ...rel.split("/")), { throwIfNoEntry: false })?.isSymbolicLink() === true);
      // W50-T208: a host that refuses symbolic-link creation makes this a reported skip, never a pass.
      if (linked.length === 0) ctx.skip(`W50-T208: ${POSITION} the --symlink install made no link here (symlink creation refused); the copy cases above still ran`);
      const r = runUninstall(t.target, t.grugopsHome, { home: t.home, dryRun: dry, timeoutMs: 60_000 });
      const what = `${dry ? "DRY_RUN " : ""}uninstall after a --symlink install`;
      expectFinished(r, what);
      expect(r.status, `${what}: exit ${r.status}\n${r.stdout}`).toBe(0);
      const byPath = new Map<string, string>();
      for (const rel of linked) {
        const gone = lstatSync(join(t.target, ...rel.split("/")), { throwIfNoEntry: false }) === undefined;
        const labels = linesFor(r.stdout, rel, t.target).map((l) => l.label);
        expect(labels, `${what}: ${rel}\n${r.stdout}`).toContain(dry ? "would-remove" : "removed");
        expect(gone, `${what}: ${rel}`).toBe(!dry);
        byPath.set(rel, decisionOf(r.stdout, rel, t.target));
      }
      decisions.set(dry ? "dry" : "real", byPath);
    }
    expect(linked.length).toBeGreaterThan(0);
    const dry = decisions.get("dry")!;
    const differ = [...decisions.get("real")!].filter(([rel, d]) => dry.get(rel) !== d);
    expect(differ).toEqual([]);
  });
});

// ── B3: the marker is never read through a link ─────────────────────────────────────────────────
describe("B3: a link at the marker, or on the way to it, makes it unreadable (red-team of plan 33.1-27)", () => {
  for (const where of [".grugops", MARKER_REL] as const) {
    it(`a never-installed repository whose ${where} is a link into an installed one changes by zero bytes (real and DRY_RUN), and --check says the marker is unreadable`, () => {
      const a = installedTree("marker-a");
      const aMarker = JSON.parse(readFileSync(join(a.target, ".grugops", "install.json"), "utf8")) as Record<string, unknown>;
      const aAsk = askRecord(aMarker) as { added: string[]; createdFile: boolean };
      // PREMISE: A's ledger is the one that would delete B's files if it were believed.
      expect(aAsk.createdFile).toBe(true);
      expect(dirList(aMarker)).toEqual(expect.arrayContaining([".claude", ".github"]));
      const userRule = aAsk.added[0];
      const aBefore = snapshotTree(a.target);

      for (const dry of [false, true]) {
        const b = fresh(`marker-b-${dry ? "dry" : "real"}`);
        const home = fresh("marker-b-home");
        mkdirSync(join(b, ".claude"), { recursive: true });
        mkdirSync(join(b, ".github"), { recursive: true });
        writeFileSync(join(b, ".claude", "settings.json"), JSON.stringify({ permissions: { ask: [userRule] } }) + "\n");
        if (where === ".grugops") {
          expect(stageSymlinkOrSkip(join(a.target, ".grugops"), join(b, ".grugops"), "linked .grugops", POSITION)).toBeNull();
        } else {
          mkdirSync(join(b, ".grugops"));
          expect(stageSymlinkOrSkip(join(a.target, ".grugops", "install.json"), join(b, ".grugops", "install.json"), "linked marker", POSITION)).toBeNull();
        }
        const bBefore = snapshotTree(b);
        const r = runUninstall(b, join(home, ".grugops"), { home, dryRun: dry, timeoutMs: 60_000 });
        const what = `${dry ? "DRY_RUN " : ""}uninstall of B (${where} linked into A)`;
        expectFinished(r, what);
        expect(r.status, `${what}: exit ${r.status}\n${r.stdout}`).toBe(3);
        expect(r.stdout, what).toMatch(/verify\s+\.grugops\/install\.json could not be read as a JSON object \(.*symbolic link/);
        expect(r.stdout, `${what}: an ask rule was removed on A's ledger`).not.toMatch(/(removed|would-remove)\s+\.claude\/settings\.json/);
        expect(snapshotTree(b), `${what}: B changed`).toBe(bBefore);
        expect(snapshotTree(a.target), `${what}: A changed`).toBe(aBefore);
      }

      const c = fresh("marker-c");
      const home = fresh("marker-c-home");
      if (where === ".grugops") {
        expect(stageSymlinkOrSkip(join(a.target, ".grugops"), join(c, ".grugops"), "linked .grugops", POSITION)).toBeNull();
      } else {
        mkdirSync(join(c, ".grugops"));
        expect(stageSymlinkOrSkip(join(a.target, ".grugops", "install.json"), join(c, ".grugops", "install.json"), "linked marker", POSITION)).toBeNull();
      }
      const chk = spawnBin(INSTALL_JS, ["--check"], c, join(home, ".grugops"), { home, timeoutMs: 60_000 });
      expectFinished(chk, "--check");
      expect(chk.status, chk.stdout).toBe(1);
      // Plan 34.1-58 (2026-10-14, D-45, review WR-39): a reader that stopped on the way to the marker (`.grugops` a link)
      // names the marker's path, not "is present but": lstat may find nothing at the marker path. A link at the marker
      // itself is something at its path, so that read keeps "is present but".
      expect(chk.stdout, chk.stdout).toMatch(
        where === ".grugops"
          ? /FAIL\s+the install marker path .*\.grugops\/install\.json could not be read/
          : /FAIL\s+the install marker .*\.grugops\/install\.json is present but could not be read/,
      );
      expect(chk.stdout, chk.stdout).not.toMatch(/grugops not installed/);
    });
  }
});

// ── B4: a marker the run could not use is never deleted ─────────────────────────────────────────
type MarkerDamage = "not JSON" | "a dir entry with a path outside the target" | "a ledger that is not a list" | "larger than the read bound";
const MARKER_DAMAGE: readonly MarkerDamage[] = ["not JSON", "a dir entry with a path outside the target", "a ledger that is not a list", "larger than the read bound"];

function damageMarker(target: string, damage: MarkerDamage): void {
  const m = join(target, ".grugops", "install.json");
  const marker = JSON.parse(readFileSync(m, "utf8")) as Record<string, unknown>;
  if (damage === "not JSON") writeFileSync(m, "user notes, not json\n");
  if (damage === "a dir entry with a path outside the target") {
    writeFileSync(m, JSON.stringify(withLedger(marker, (l) => [...l, { path: "../outside", kind: "dir" }]), null, 2) + "\n");
  }
  if (damage === "a ledger that is not a list") writeFileSync(m, JSON.stringify({ ...marker, ledger: 5 }, null, 2) + "\n");
  if (damage === "larger than the read bound") truncateSync(m, 3 * 1024 * 1024 * 1024); // sparse: nothing is written
}

describe("B4: uninstall deletes the marker only when it read it and its one ledger is well-formed (red-team of plan 33.1-27)", () => {
  for (const damage of MARKER_DAMAGE) {
    it(`a marker that is ${damage}: left in place and reported, real and DRY_RUN decide alike, exit 3`, () => {
      const decisions: string[] = [];
      for (const dry of [true, false]) {
        const t = installedTree(`damage-${dry ? "dry" : "real"}`);
        damageMarker(t.target, damage);
        const m = join(t.target, ".grugops", "install.json");
        const before = damage === "larger than the read bound" ? `size ${statSync(m).size}` : readFileSync(m, "utf8");
        const r = runUninstall(t.target, t.grugopsHome, { home: t.home, dryRun: dry, timeoutMs: 60_000 });
        const what = `${dry ? "DRY_RUN " : ""}uninstall, marker ${damage}`;
        expectFinished(r, what);
        expect(r.status, `${what}: exit ${r.status}\n${r.stdout}`).toBe(3);
        const labels = linesFor(r.stdout, MARKER_REL, t.target).map((l) => l.label);
        expect(labels, `${what}\n${r.stdout}`).toContain("left");
        expect(labels, `${what}: the marker was removed`).not.toContain("removed");
        expect(labels, `${what}: the marker was previewed as removed`).not.toContain("would-remove");
        const after = damage === "larger than the read bound" ? `size ${statSync(m).size}` : readFileSync(m, "utf8");
        // Plan 33.1-36: a marker kept for a malformed ledger is written back verbatim (the one ledger is
        // malformed as a whole, so nothing in it was used and nothing in it is rewritten).
        expect(after, `${what}: the marker changed`).toBe(before);
        expect(labels, `${what}\n${r.stdout}`).not.toContain("edited");
        decisions.push(
          linesFor(r.stdout, MARKER_REL, t.target)
            .filter((l) => l.label === "left")
            .map((l) => l.msg)
            .join(" | "),
        );
      }
      expect(decisions[0], "the preview and the real run decided differently").toBe(decisions[1]);
    });
  }
});

// ── B5: an unparseable Gemini settings file is a counted verify, never 'removed' ────────────────
const GEMINI_REL = ".gemini/settings.json";
const GEMINI_UNPARSEABLE: ReadonlyArray<{ readonly name: string; readonly body: string }> = [
  { name: "a comment before the JSON", body: '// c\n{ "context": { "fileName": ["AGENTS.md"] } }\n' },
  { name: "a JSON array, not an object", body: '["AGENTS.md"]\n' },
  { name: "JSON null", body: "null\n" },
];

// Phase 34.1 D-12: install no longer reads or writes the file, so B5's install half (install refuses an unparseable
// file with a counted verify) was deleted with the merge. The uninstall half is kept: its gemini ledger entry is the
// one an earlier install wrote when it created the file, planted by plantLegacyGemini.
describe("B5: an unparseable .gemini/settings.json is a counted verify on uninstall (red-team of plan 33.1-27)", () => {
  for (const g of GEMINI_UNPARSEABLE) {
    it(`uninstall, ${g.name}: exit 3, a verify line, no 'removed' line, the file byte-identical (real and DRY_RUN)`, () => {
      for (const dry of [false, true]) {
        const t = installedTree(`gemini-un-${dry ? "dry" : "real"}`);
        plantLegacyGemini(t.target, "created");
        const f = join(t.target, ".gemini", "settings.json");
        writeFileSync(f, g.body);
        const r = runUninstall(t.target, t.grugopsHome, { home: t.home, dryRun: dry, timeoutMs: 60_000 });
        const what = `${dry ? "DRY_RUN " : ""}uninstall, Gemini ${g.name}`;
        expectFinished(r, what);
        expect(r.stderr, `${what}: a verify written to stderr, uncounted`).not.toMatch(/verify/);
        const labels = linesFor(r.stdout, GEMINI_REL, t.target).map((l) => l.label);
        if (g.body.includes("AGENTS.md")) {
          expect(r.status, `${what}: exit ${r.status}\n${r.stdout}`).toBe(3);
          expect(labels, `${what}\n${r.stdout}`).toContain("verify");
        }
        expect(labels, `${what}: reported removed`).not.toContain("removed");
        expect(labels, `${what}: previewed as an edit`).not.toContain("would-edit");
        expect(readFileSync(f, "utf8"), `${what}: the file changed`).toBe(g.body);
      }
    });
  }
});

// ── siblings in install.js: the --migrate symlink-adapter unlink and --prune-old-kit ────────────
describe("install.js removals of a link (siblings of B1/B2, red-team of plan 33.1-27)", () => {
  it("--migrate over an old layout with a link to a directory and a dangling link at adapter paths: no throw, and 'unlinked' only for a path that is gone", () => {
    const root = fresh("migrate");
    const target = makeOldLayoutFixture(join(root, "target"));
    const home = join(root, "home");
    mkdirSync(home);
    mkdirSync(join(root, "outdir"));
    writeFileSync(join(root, "outdir", "keep"), "keep\n");
    const toDir = join(target, ".claude", "agents", KIT_PATHS.find((p) => p.startsWith(".claude/agents/"))!.split("/").pop()!);
    const dangling = join(target, ".claude", "agents", KIT_PATHS.filter((p) => p.startsWith(".claude/agents/"))[1].split("/").pop()!);
    rmSync(toDir, { force: true });
    rmSync(dangling, { force: true });
    expect(stageSymlinkOrSkip(join(root, "outdir"), toDir, "link to a directory", POSITION)).toBeNull();
    expect(stageSymlinkOrSkip(join(root, "nothing"), dangling, "dangling link", POSITION)).toBeNull();
    const r = runInstall(target, join(home, ".grugops"), ["--migrate"], { home, timeoutMs: 120_000 });
    expectFinished(r, "install --migrate");
    expect([0, 3], `exit ${r.status}\n${r.stdout}`).toContain(r.status);
    for (const p of [toDir, dangling]) {
      const unlinked = r.stdout.split("\n").some((l) => /^ {2}unlinked\s/.test(l) && l.includes(p));
      const st = lstatSync(p, { throwIfNoEntry: false });
      if (unlinked) expect(st === undefined || !st.isSymbolicLink(), `${p} reported unlinked and is still the link`).toBe(true);
    }
    expect(readdirSync(join(root, "outdir"))).toEqual(["keep"]);
  });

  it("--prune-old-kit with a dangling link named like a backup: 'removed' only when it is gone", () => {
    const root = fresh("prune");
    const target = join(root, "target");
    const home = join(root, "home");
    mkdirSync(target);
    mkdirSync(home);
    const bak = join(target, "agent-factory.bak.2026-01-01T00-00-00.000Z");
    expect(stageSymlinkOrSkip(join(root, "nothing"), bak, "dangling link", POSITION)).toBeNull();
    const r = spawnBin(INSTALL_JS, ["--prune-old-kit"], target, join(home, ".grugops"), { home, timeoutMs: 60_000 });
    expectFinished(r, "--prune-old-kit");
    const removed = r.stdout.split("\n").some((l) => /^ {2}removed\s/.test(l) && lineNamesPath(l, bak));
    const present = lstatSync(bak, { throwIfNoEntry: false }) !== undefined;
    expect(removed && present, `reported removed and still present\n${r.stdout}`).toBe(false);
    expect(removed || present, "gone without a line").toBe(true);
  });
});

// ── THE LEDGER WALK'S OTHER KINDS (plan 33.1-38, review WR-01, D-33 (b), brief DC-2) ─────────────────
// Every delete and edit is a step of the walk over the install ledger, behind owns; a grugops-shaped path
// with no ledger entry is reported only.
describe("the ledger walk: blocks, settings, directories and backups (plan 33.1-38)", () => {
  const CLAUDE_BLOCK = "<!-- GSD:grugops-start-here -->\n**grugops — start here:** a block the user pasted\n<!-- GSD:grugops-start-here-end -->\n";
  const COPILOT_BLOCK = "<!-- GSD:grugops-copilot-start-here -->\nsee AGENTS.md\n<!-- GSD:grugops-copilot-start-here-end -->\n";
  const EMPTY_DIRS = [".claude/agents", ".claude/skills/grugops", "tools/grugops"];

  for (const dry of [false, true]) {
    it(`${dry ? "DRY_RUN: " : ""}a never-installed target holding grugops blocks, both settings files and the fixed directories empty changes by zero bytes, and each is named`, () => {
      const target = join(fresh(`never-${dry ? "dry" : "real"}`), "target");
      mkdirSync(target, { recursive: true });
      writeFileSync(join(target, "CLAUDE.md"), `# Mine\n\n${CLAUDE_BLOCK}`);
      mkdirSync(join(target, ".github"), { recursive: true });
      writeFileSync(join(target, ".github", "copilot-instructions.md"), COPILOT_BLOCK);
      mkdirSync(join(target, ".gemini"), { recursive: true });
      writeFileSync(join(target, ".gemini", "settings.json"), '{"context":{"fileName":["AGENTS.md"]}}\n');
      mkdirSync(join(target, ".claude"), { recursive: true });
      writeFileSync(join(target, ".claude", "settings.json"), '{"permissions":{"ask":["Bash(git push *)"]}}\n');
      // Plan 34-04: a Pi prompt template at the path install would create, never installed here. Uninstall
      // has no Pi-specific code and asks only the ledger, so it has no label for this file: the snapshot
      // below proves it is left byte for byte, and the last assertion that nothing is named removed.
      mkdirSync(join(target, ...PI_PROMPT_REL.split("/").slice(0, -1)), { recursive: true });
      writeFileSync(join(target, ...PI_PROMPT_REL.split("/")), "---\ndescription: my own\n---\ngrugops: read `AGENTS.md`.\nRequest: $ARGUMENTS\n");
      for (const d of EMPTY_DIRS) mkdirSync(join(target, ...d.split("/")), { recursive: true });
      const before = snapshotTree(target);
      const r = runUninstall(target, join(fresh("never-home"), ".grugops"), { dryRun: dry, timeoutMs: 60_000 });
      const what = `${dry ? "DRY_RUN " : ""}uninstall of a never-installed target`;
      expectFinished(r, what);
      expect(snapshotTree(target), `${what} changed the target\n${r.stdout}`).toBe(before);
      expect(r.status, `${what}: exit ${r.status}\n${r.stdout}`).toBe(0);
      for (const label of ["CLAUDE.md start-here pointer", ".github/copilot-instructions.md pointer", ".gemini/settings.json"]) {
        expect(linesFor(r.stdout, label, target).map((l) => l.label), `${what}: ${label}\n${r.stdout}`).toContain("left");
      }
      expect(r.stdout, `${what}: the ask rules`).toMatch(/\.claude\/settings\.json ask rules \(no install marker/);
      for (const d of EMPTY_DIRS) {
        const named = r.stdout.split("\n").filter((l) => /^ {2}left\s/.test(l) && lineNamesPath(l, join(target, ...d.split("/"))));
        expect(named.length, `${what}: no left line for the empty ${d}\n${r.stdout}`).toBe(1);
      }
      expect(r.stdout).not.toMatch(/^ {2}(removed|would-remove|rmdir|would-rmdir|would-edit|edited)\s/m);
    });
  }

  it("a backup entry in the ledger is reported left and never removed, real and DRY_RUN", () => {
    for (const dry of [true, false]) {
      const t = installedTree(`backup-${dry ? "dry" : "real"}`);
      const rel = "agent-factory.bak.2026-10-05T10-00-00.000Z";
      mkdirSync(join(t.target, rel), { recursive: true });
      writeFileSync(join(t.target, rel, "MINE.md"), "the user's kit, moved aside\n");
      const markerPath = join(t.target, ...MARKER_REL.split("/"));
      const marker = JSON.parse(readFileSync(markerPath, "utf8")) as Record<string, unknown>;
      writeFileSync(
        markerPath,
        JSON.stringify(withLedger(marker, (e) => [...e, { path: rel, kind: "backup", origin: "in-repo-kit", of: "agent-factory", content: null }]), null, 2) + "\n",
      );
      const before = snapshotTree(join(t.target, rel));
      const r = runUninstall(t.target, t.grugopsHome, { home: t.home, dryRun: dry, timeoutMs: 60_000 });
      const what = `${dry ? "DRY_RUN " : ""}uninstall over a backup entry`;
      expectFinished(r, what);
      expect(snapshotTree(join(t.target, rel)), `${what}: the backup changed`).toBe(before);
      const left = linesFor(r.stdout, rel, t.target);
      expect(left.map((l) => l.label), `${what}\n${r.stdout}`).toEqual(["left"]);
      expect(left[0].msg).toMatch(/uninstall never removes a backup/);
    }
  });
});

// ── THE ONE PROTECTED ROOT LIST (plan 36-01, LAYOUT-03, D-13 step 1) ────────────────────────────────
// Every root of STATE_ROOTS, read from the import and never retyped, refuses a recorded file whose record
// still holds: the file is left byte for byte and its line says `(protected path — never removed)`.
// memory-bank is planted at the board path (BOARD_REL), so a file under memory-bank/plans/ is the case that
// proves the new state root is held.
/** A recorded file entry for `rel` in `target`, whose content record is what the file holds now. */
function recordFiles(target: string, rels: readonly string[]): void {
  const markerPath = join(target, ...MARKER_REL.split("/"));
  const marker = JSON.parse(readFileSync(markerPath, "utf8")) as Record<string, unknown>;
  const added = rels.map((rel) => {
    const p = join(target, ...rel.split("/"));
    return { path: rel, kind: "file", content: fileRecord(readFileSync(p), storedMode(p)), kit: false };
  });
  writeFileSync(markerPath, JSON.stringify(withLedger(marker, (e) => [...e, ...added]), null, 2) + "\n");
}
function plantFile(target: string, rel: string): Buffer {
  const p = join(target, ...rel.split("/"));
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, `a file of the user's under a protected root: ${rel}\n`);
  return readFileSync(p);
}

describe("every STATE_ROOTS root refuses a recorded file (plan 36-01, LAYOUT-03)", () => {
  it("a recorded file under every root (memory-bank/plans/ included) is left byte-identical with `(protected path — never removed)`", () => {
    const t = installedTree("protected-roots");
    const planted = STATE_ROOTS.map((root) => ({ root, rel: root === "memory-bank" ? BOARD_REL : `${root}/protected-root-probe.md` }));
    expect(planted.map((x) => x.rel), "no plant under the state root: STATE_ROOTS lost memory-bank").toContain(BOARD_REL);
    const before = new Map(planted.map(({ rel }) => [rel, plantFile(t.target, rel)]));
    recordFiles(t.target, planted.map((x) => x.rel));
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 });
    expectFinished(r, "uninstall over recorded files under every protected root");
    for (const { root, rel } of planted) {
      const p = join(t.target, ...rel.split("/"));
      expect(existsSync(p), `${root}: the recorded file under a protected root was removed\n${r.stdout}`).toBe(true);
      expect(readFileSync(p).equals(before.get(rel)!), `${root}: the file's bytes changed`).toBe(true);
      const lines = linesFor(r.stdout, rel, t.target);
      expect(lines.map((l) => `${l.label} ${l.msg}`), `${root}\n${r.stdout}`).toEqual([`refused ${rel} (protected path — never removed)`]);
    }
  });
  // Adjacency: a name that only shares a prefix with a root (`docs2/`, `memory-bank-notes/`) is not that root. Its
  // recorded file, still holding its record, is removed, while the same record under the root itself is refused.
  it("a recorded file under a prefix-sharing sibling of a root is removed; the same record under the root is refused", () => {
    const t = installedTree("prefix-siblings");
    const siblings = STATE_ROOTS.filter((root) => root === "docs" || root === "memory-bank").map((root) => ({
      sibling: `${root === "docs" ? "docs2" : `${root}-notes`}/f.md`,
      inside: `${root}/f.md`,
    }));
    expect(siblings.length, "the adjacency case lost its roots").toBe(2);
    const rels = siblings.flatMap((x) => [x.sibling, x.inside]);
    const before = new Map(rels.map((rel) => [rel, plantFile(t.target, rel)]));
    recordFiles(t.target, rels);
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 });
    expectFinished(r, "uninstall over prefix-sharing siblings");
    for (const { sibling, inside } of siblings) {
      expect(existsSync(join(t.target, ...sibling.split("/"))), `${sibling} is not a protected root but was kept\n${r.stdout}`).toBe(false);
      expect(linesFor(r.stdout, sibling, t.target).map((l) => l.label), `${sibling}\n${r.stdout}`).toEqual(["removed"]);
      const p = join(t.target, ...inside.split("/"));
      expect(readFileSync(p).equals(before.get(inside)!), `${inside}: changed`).toBe(true);
      expect(linesFor(r.stdout, inside, t.target).map((l) => `${l.label} ${l.msg}`), `${inside}\n${r.stdout}`).toEqual([`refused ${inside} (protected path — never removed)`]);
    }
  });
});

// ── THE LEGACY GEMINI ENTRY (phase 34.1, D-12; brief DC-2) ──────────────────────────────────────────
// Install no longer reads, creates or edits .gemini/settings.json. A ledger an earlier install wrote can still
// hold a `gemini` entry: a re-install carries it verbatim (it learned nothing about the file), and uninstall
// still reverses what it records, only while the file holds it. Install cannot produce that state any more, so
// it is planted by the hand-built fixture (ledger.test-support.ts plantLegacyGemini).
describe("legacy Gemini entry (D-12)", () => {
  const geminiEntryText = (target: string): string | undefined => {
    const e = ledgerOf(readMarkerObject(target)).find((x) => x.kind === "gemini");
    return e === undefined ? undefined : JSON.stringify(e);
  };
  const reinstall = (t: { target: string; home: string; grugopsHome: string }): Run => {
    const r = runInstall(t.target, t.grugopsHome, [], { home: t.home, timeoutMs: 120_000 });
    expectFinished(r, "re-install");
    expect(r.status, `the re-install failed\n${r.stdout}\n${r.stderr}`).toBe(0);
    expect(linesFor(r.stdout, GEMINI_REL, t.target), `the re-install printed a line about ${GEMINI_REL}\n${r.stdout}`).toEqual([]);
    return r;
  };
  /** DRY_RUN first (it changes nothing), then the real uninstall, which is returned. */
  const uninstallBoth = (t: { target: string; home: string; grugopsHome: string }): Run => {
    const before = snapshotTree(t.target);
    const dry = runUninstall(t.target, t.grugopsHome, { home: t.home, dryRun: true, timeoutMs: 60_000 });
    expectFinished(dry, "DRY_RUN uninstall");
    expect(snapshotTree(t.target), `DRY_RUN uninstall changed the target\n${dry.stdout}`).toBe(before);
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 });
    expectFinished(r, "uninstall");
    expect(dry.status, `DRY_RUN exit ${dry.status}, real exit ${r.status}\n${dry.stdout}`).toBe(r.status);
    expect(r.status, `uninstall exit ${r.status}\n${r.stdout}`).toBe(0);
    return r;
  };

  it("a fresh install creates no .gemini/, writes no gemini entry and prints no line about the Gemini settings", () => {
    const root = fresh("gemini-fresh");
    const target = join(root, "target");
    const home = join(root, "home");
    mkdirSync(target);
    mkdirSync(home);
    const r = runInstall(target, join(home, ".grugops"), [], { home, timeoutMs: 120_000 });
    expectFinished(r, "fresh install");
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    expect(existsSync(join(target, ".gemini")), "install created .gemini/").toBe(false);
    expect(geminiEntryText(target), "a fresh marker holds a gemini entry").toBeUndefined();
    expect(linesFor(r.stdout, GEMINI_REL, target), r.stdout).toEqual([]);
  });

  it("created: a re-install leaves the file and the gemini entry byte for byte; uninstall (DRY_RUN then real) deletes the file and .gemini/", () => {
    const t = installedTree("gemini-legacy-created");
    const planted = plantLegacyGemini(t.target, "created");
    const file = join(t.target, ...GEMINI_REL.split("/"));
    const bytes = readFileSync(file);
    expect(geminiEntryText(t.target)).toBe(JSON.stringify(planted));
    reinstall(t);
    expect(readFileSync(file).equals(bytes), "the re-install changed the settings file").toBe(true);
    expect(geminiEntryText(t.target), "the re-install did not carry the gemini entry verbatim").toBe(JSON.stringify(planted));
    expect(dirList(readMarkerObject(t.target)), "the .gemini dir entry was not carried").toContain(".gemini");
    const r = uninstallBoth(t);
    expect(existsSync(file), `the created settings file was not removed\n${r.stdout}`).toBe(false);
    expect(existsSync(join(t.target, ".gemini")), `.gemini/ (recorded as created) was not removed\n${r.stdout}`).toBe(false);
    expect(linesFor(r.stdout, GEMINI_REL, t.target).map((l) => l.label), r.stdout).toEqual(["removed"]);
  });

  it("merged: a re-install leaves the file and the entry byte for byte; uninstall (DRY_RUN then real) removes only the appended AGENTS.md entry", () => {
    const t = installedTree("gemini-legacy-merged");
    const planted = plantLegacyGemini(t.target, "merged");
    const file = join(t.target, ...GEMINI_REL.split("/"));
    reinstall(t);
    expect(readFileSync(file, "utf8"), "the re-install changed the settings file").toBe(LEGACY_MERGED_TEXT);
    expect(geminiEntryText(t.target), "the re-install did not carry the gemini entry verbatim").toBe(JSON.stringify(planted));
    const r = uninstallBoth(t);
    expect(readFileSync(file, "utf8"), `uninstall did not leave every other byte\n${r.stdout}`).toBe(LEGACY_MERGED_BEFORE);
    expect(existsSync(join(t.target, ".gemini")), "the user's .gemini/ was removed").toBe(true);
    const removed = linesFor(r.stdout, GEMINI_REL, t.target).filter((l) => l.label === "removed");
    expect(removed.length, r.stdout).toBe(1);
    expect(removed[0].msg).toMatch(/AGENTS\.md entry/);
  });
});

// ── PER-AGENT UNINSTALL (phase 34.1, D-05, D-20, D-23; brief DC-2) ──────────────────────────────────
// `uninstall.js --<id>` reverses only the ledger entries an agent it removes owns and no agent that stays owns
// (host-tools.ts entryOwners), and keeps the marker, rewritten, for the agents that stay. The shared skill
// `.agents/skills/grugops/SKILL.md` (Codex CLI and Antigravity CLI) stays while either is installed.
describe("per-agent uninstall (D-05)", () => {
  const flag = (id: string): string => {
    const host = HOST_TOOLS.find((h) => h.id === id);
    if (host === undefined) throw new Error(`no registry row ${id}`);
    return agentFlag(host);
  };
  const agentsOf = (target: string): unknown => readMarkerObject(target).agents;
  const at = (target: string, rel: string): string => join(target, ...rel.split("/"));

  it("uninstall Codex while Antigravity stays: the shared skill and Antigravity's launch agent stay; then uninstall Antigravity: both go, with the .agents directories install created", () => {
    const t = installedTree("per-agent-tracer", [flag("claude"), flag("codex"), flag("antigravity")]);
    expect(agentsOf(t.target), "the install did not record the three agents").toEqual(["claude", "codex", "antigravity"]);
    const skill = at(t.target, AGENT_SKILL_REL);
    const skillBytes = readFileSync(skill);
    // Antigravity CLI's launch agent (quick task 261018-hs8, D-05), read from its registry row.
    const launchRel = HOST_TOOLS.find((h) => h.id === "antigravity")?.launchAgent ?? null;
    expect(launchRel, "premise: Antigravity CLI has a launch agent").not.toBeNull();
    const launch = at(t.target, launchRel!);
    const launchBytes = readFileSync(launch);
    const claudeBefore = snapshotTree(at(t.target, ".claude"));
    const claudeMdBefore = readFileSync(at(t.target, "CLAUDE.md"));

    const codex = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, [flag("codex")]);
    expectFinished(codex, "uninstall --codex");
    expect(codex.status, `uninstall --codex: exit ${codex.status}\n${codex.stdout}`).toBe(0);
    expect(readFileSync(skill).equals(skillBytes), `the shared skill changed while Antigravity stays\n${codex.stdout}`).toBe(true);
    expect(existsSync(launch) && readFileSync(launch).equals(launchBytes), `Antigravity CLI's launch agent changed or went while Antigravity stays\n${codex.stdout}`).toBe(true);
    expect(snapshotTree(at(t.target, ".claude")), `a .claude/ file changed\n${codex.stdout}`).toBe(claudeBefore);
    expect(readFileSync(at(t.target, "CLAUDE.md")).equals(claudeMdBefore), "CLAUDE.md changed").toBe(true);
    expect(existsSync(at(t.target, MARKER_REL)), "the marker is gone after a partial uninstall").toBe(true);
    expect(agentsOf(t.target), codex.stdout).toEqual(["claude", "antigravity"]);
    expect(codex.stdout).toMatch(/== uninstall complete — agents removed: Codex CLI; still installed: Claude Code, Antigravity CLI ==/);

    const agy = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, [flag("antigravity")]);
    expectFinished(agy, "uninstall --antigravity");
    expect(agy.status, `uninstall --antigravity: exit ${agy.status}\n${agy.stdout}`).toBe(0);
    for (const rel of [AGENT_SKILL_REL, ".agents/skills/grugops", ".agents/skills", launchRel!, ".agents/agents", ".agents"]) {
      expect(existsSync(at(t.target, rel)), `${rel} is still there once no agent that reads it is installed\n${agy.stdout}`).toBe(false);
    }
    expect(snapshotTree(at(t.target, ".claude")), `a .claude/ file changed\n${agy.stdout}`).toBe(claudeBefore);
    expect(agentsOf(t.target), agy.stdout).toEqual(["claude"]);
    const ledger = ledgerOf(readMarkerObject(t.target));
    expect(ledger.filter((e) => e.path === ".agents" || e.path.startsWith(".agents/")), "the removed entries are still in the ledger").toEqual([]);
  });

  // The converse (quick task 261018-hs8, D-05; the ownership rule is mutation-proven in the SUMMARY): the launch agent is
  // Antigravity CLI's alone, so removing Antigravity while Codex stays removes it and the directory install made for it,
  // and keeps the skill the two share byte for byte.
  it("uninstall Antigravity while Codex stays: Antigravity's launch agent and .agents/agents go; the shared skill stays byte for byte", () => {
    const t = installedTree("per-agent-converse", [flag("codex"), flag("antigravity")]);
    expect(agentsOf(t.target), "the install did not record the two agents").toEqual(["codex", "antigravity"]);
    const launchRel = HOST_TOOLS.find((h) => h.id === "antigravity")?.launchAgent ?? null;
    expect(launchRel, "premise: Antigravity CLI has a launch agent").not.toBeNull();
    expect(existsSync(at(t.target, launchRel!)), "premise: the install wrote the launch agent").toBe(true);
    const skill = at(t.target, AGENT_SKILL_REL);
    const skillBytes = readFileSync(skill);
    const agy = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, [flag("antigravity")]);
    expectFinished(agy, "uninstall --antigravity");
    expect(agy.status, `uninstall --antigravity: exit ${agy.status}\n${agy.stdout}`).toBe(0);
    for (const rel of [launchRel!, ".agents/agents"]) {
      expect(existsSync(at(t.target, rel)), `${rel} is still there after Antigravity CLI was removed\n${agy.stdout}`).toBe(false);
    }
    expect(existsSync(skill) && readFileSync(skill).equals(skillBytes), `the shared skill changed or went while Codex stays\n${agy.stdout}`).toBe(true);
    expect(agentsOf(t.target), agy.stdout).toEqual(["codex"]);
    const ledger = ledgerOf(readMarkerObject(t.target));
    expect(ledger.filter((e) => e.path === ".agents/agents" || e.path.startsWith(".agents/agents/")), "the removed entries are still in the ledger").toEqual([]);
  });

  // The tree of `target` as path → snapshot row (a directory row ends in "/ DIR"), from the shared snapshotTree.
  const rowsOf = (target: string): Map<string, string> => {
    const m = new Map<string, string>();
    for (const row of snapshotTree(target).split("\n").filter((r) => r !== "")) {
      const path = row.endsWith("/ DIR") ? row.slice(0, -"/ DIR".length) : row.slice(0, row.lastIndexOf(" "));
      m.set(path, row);
    }
    return m;
  };

  // Each launch agent, removed while Claude Code stays (quick task 261018-hs8, Task 2; D-05, CLEAN-1). Derived over the
  // launch-bearing registry rows, flags from flag(): `uninstall --<id>` removes that row's launch file and every directory
  // install created for it alone, removes only paths that row alone owns, and leaves every other path byte-unchanged.
  const LAUNCH_ROWS = HOST_TOOLS.filter((h) => h.launchAgent !== null);
  // The oracle of this loop is the registry DATA, read here (quick task 261019-mq1, 261018-hs8 review IN-08). Before,
  // it asked entryOwners, which reads hostFootprint, the very code uninstall asks, so an error there was its own oracle
  // and the loop passed by construction. rowData reads the row's ADAPTER_FOOTPRINT entry directly from the table and adds
  // its launchAgent; it never calls hostFootprint or entryOwners. heldBy is the path rule spelled here: p is one of the
  // paths, or is under one that ends in "/", or is a directory on the way to one.
  // 2026-12-03, plan 47-14 (D-27): the row's data also holds its role sub-agent directory (`subagents.adapterDir`, a
  // prefix ending in "/") for every row but Claude Code, read from the row itself; the committed host sets made install
  // write there, and `uninstall --<id>` removes it (measured: "--antigravity removed .agents/agents/grugops-agents-md-scribe,
  // which Antigravity CLI's registry data does not hold").
  const rowData = (h: HostTool): readonly string[] => [
    ...ADAPTER_FOOTPRINT[h.adapter],
    ...(h.launchAgent === null ? [] : [h.launchAgent]),
    ...(h.id === "claude" ? [] : [h.subagents.adapterDir]),
  ];
  const heldBy = (paths: readonly string[], p: string, isDir: boolean): boolean =>
    paths.some((x) => x === p || (x.endsWith("/") && p.startsWith(x)) || (isDir && x.startsWith(p + "/")));
  const claudeRow = HOST_TOOLS.find((h) => h.id === "claude");
  it("premise: the launch-bearing rows are antigravity, opencode, copilot and pi", () => {
    expect(LAUNCH_ROWS.map((h) => h.id)).toEqual(["antigravity", "opencode", "copilot", "pi"]);
  });
  for (const h of LAUNCH_ROWS) {
    it(`uninstall ${agentFlag(h)} while Claude Code stays: ${h.launchAgent} and the directories install made for it go; every other path stays byte for byte`, () => {
      const t = installedTree(`per-agent-launch-${h.id}`, [flag("claude"), flag(h.id)]);
      expect(agentsOf(t.target), "premise: the install recorded the two agents").toEqual(["claude", h.id]);
      const rel = h.launchAgent!;
      expect(existsSync(at(t.target, rel)), `premise: the install wrote ${rel}`).toBe(true);
      const ledgerBefore = ledgerOf(readMarkerObject(t.target));
      const launchDir = dirname(rel);
      expect(
        ledgerBefore.some((e) => e.kind === "dir" && e.path === launchDir),
        `premise: install recorded ${launchDir}, the directory it made for the launch file`,
      ).toBe(true);
      const before = rowsOf(t.target);
      const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, [flag(h.id)]);
      expectFinished(r, `uninstall ${agentFlag(h)}`);
      expect(r.status, `uninstall ${agentFlag(h)}: exit ${r.status}\n${r.stdout}`).toBe(0);
      // Removed: the launch file, and every directory install recorded that this row's data holds and Claude Code's
      // does not (rowData, heldBy; review IN-08).
      expect(claudeRow, "premise: the registry has a claude row").toBeDefined();
      const mine = rowData(h);
      const staying = rowData(claudeRow!);
      expect(existsSync(at(t.target, rel)), `${rel} is still there after ${h.name} was removed\n${r.stdout}`).toBe(false);
      for (const e of ledgerBefore.filter((x) => x.kind === "dir" && heldBy(mine, x.path, true) && !heldBy(staying, x.path, true))) {
        expect(existsSync(at(t.target, e.path)), `${e.path} (made by install for ${h.name}) is still there\n${r.stdout}`).toBe(false);
      }
      const after = rowsOf(t.target);
      // Every removed path is this row's, and no agent that stays (Claude Code) owns it. A path this row shares with an
      // agent this install never chose (`.agents` with Codex CLI) is this row's alone here.
      for (const p of [...before.keys()].filter((x) => !after.has(x))) {
        const isDir = before.get(p)?.endsWith("/ DIR") === true;
        expect(heldBy(mine, p, isDir), `${agentFlag(h)} removed ${p}, which ${h.name}'s registry data does not hold`).toBe(true);
        expect(heldBy(staying, p, isDir), `${agentFlag(h)} removed ${p}, which Claude Code's registry data (staying) holds`).toBe(false);
      }
      for (const [p, row] of after) {
        if (p === MARKER_REL) continue;
        expect(row, `${agentFlag(h)} changed ${p}`).toBe(before.get(p));
      }
      expect(agentsOf(t.target), r.stdout).toEqual(["claude"]);
      const left = ledgerOf(readMarkerObject(t.target)).filter((e) => heldBy(mine, e.path, e.kind === "dir"));
      expect(left.map((e) => e.path), `entries ${h.name}'s registry data holds are still in the ledger`).toEqual([]);
    }, 240_000);
  }

  // CLEAN-1 (delete by record): a user's own `.github/workflows/ci.yml` was there before install, so install recorded
  // no `.github` directory; `uninstall --copilot` removes `.github/agents` (which install made) and the launch file,
  // and keeps the user's workflow and `.github`.
  it("uninstall --copilot with a user's pre-existing .github/workflows/ci.yml: the workflow and .github stay byte for byte; .github/agents and the launch file go", () => {
    const copilot = HOST_TOOLS.find((h) => h.id === "copilot");
    expect(copilot?.launchAgent, "premise: Copilot CLI has a launch agent").toBeTruthy();
    const rel = copilot!.launchAgent!;
    const launchDir = dirname(rel);
    expect(launchDir.split("/")[0], "premise: the launch file is under .github").toBe(".github");
    const root = fresh("per-agent-copilot-user-github");
    const target = join(root, "target");
    const home = join(root, "home");
    mkdirSync(join(target, ".github", "workflows"), { recursive: true });
    mkdirSync(home);
    const ci = join(target, ".github", "workflows", "ci.yml");
    const ciBytes = "name: ci\non: [push]\njobs: {}\n";
    writeFileSync(ci, ciBytes);
    const grugopsHome = join(home, ".grugops");
    const inst = runInstall(target, grugopsHome, [flag("claude"), flag("copilot")], { home, timeoutMs: 120_000 });
    expect(inst.status, `the install failed\n${inst.stdout}\n${inst.stderr}`).toBe(0);
    expect(existsSync(at(target, rel)), `premise: the install wrote ${rel}`).toBe(true);
    const ledger = ledgerOf(readMarkerObject(target));
    expect(ledger.some((e) => e.kind === "dir" && e.path === ".github"), "install claimed the user's .github").toBe(false);
    expect(ledger.some((e) => e.kind === "dir" && e.path === launchDir), `premise: install recorded ${launchDir}`).toBe(true);
    const r = runUninstall(target, grugopsHome, { home, timeoutMs: 60_000 }, [flag("copilot")]);
    expectFinished(r, "uninstall --copilot");
    expect(r.status, `uninstall --copilot: exit ${r.status}\n${r.stdout}`).toBe(0);
    expect(readFileSync(ci, "utf8"), "the user's workflow changed").toBe(ciBytes);
    expect(existsSync(join(target, ".github")), "the user's .github went").toBe(true);
    expect(existsSync(at(target, launchDir)), `${launchDir} is still there\n${r.stdout}`).toBe(false);
    expect(existsSync(at(target, rel)), `${rel} is still there\n${r.stdout}`).toBe(false);
    expect(agentsOf(target), r.stdout).toEqual(["claude"]);
    expect(ledgerOf(readMarkerObject(target)).filter((e) => e.path.startsWith(".github/")).map((e) => e.path), "a .github entry is still recorded").toEqual([]);
  }, 240_000);

  it("(a) removing the last installed agent gives the same tree as a flag-less uninstall of the same install; the shared files go", () => {
    const named = installedTree("per-agent-last", [flag("claude")]);
    const flagless = installedTree("per-agent-flagless", [flag("claude")]);
    const last = runUninstall(named.target, named.grugopsHome, { home: named.home, timeoutMs: 60_000 }, [flag("claude")]);
    const all = runUninstall(flagless.target, flagless.grugopsHome, { home: flagless.home, timeoutMs: 60_000 });
    expectFinished(last, "uninstall --claude");
    expectFinished(all, "flag-less uninstall");
    expect(last.status, last.stdout).toBe(0);
    expect(all.status, all.stdout).toBe(0);
    expect(snapshotTree(named.target), `removing the last agent left a different tree\n${last.stdout}`).toBe(snapshotTree(flagless.target));
    for (const rel of ["AGENTS.md", "tools/grugops", MARKER_REL]) {
      expect(existsSync(at(named.target, rel)), `${rel} (shared) survived the removal of the last agent\n${last.stdout}`).toBe(false);
    }
    expect(last.stdout).toMatch(/== uninstall complete ==/);
  });

  it("(b) a flag naming an agent that is not installed changes nothing, says so, and exits 0", () => {
    const t = installedTree("per-agent-absent", [flag("claude"), flag("codex")]);
    const before = snapshotTree(t.target);
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, [flag("pi")]);
    expectFinished(r, "uninstall --pi");
    expect(r.status, r.stdout).toBe(0);
    expect(snapshotTree(t.target), `uninstall --pi changed the tree\n${r.stdout}`).toBe(before);
    expect(r.stdout).toMatch(/note\s+--pi: Pi is not installed here, so nothing is removed for it/);
    expect(r.stdout).not.toMatch(/^ {2}(removed|rmdir|edited|would-\S+)\s/m);
  });

  it("(c) the legacy gemini entry is shared: a partial uninstall leaves it byte for byte, a flag-less one reverses it (D-23)", () => {
    const t = installedTree("per-agent-gemini", [flag("claude"), flag("codex")]);
    const planted = plantLegacyGemini(t.target, "created");
    const file = at(t.target, GEMINI_REL);
    const bytes = readFileSync(file);
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, [flag("claude")]);
    expectFinished(r, "uninstall --claude");
    expect(r.status, r.stdout).toBe(0);
    expect(readFileSync(file).equals(bytes), `a partial uninstall changed ${GEMINI_REL}\n${r.stdout}`).toBe(true);
    expect(linesFor(r.stdout, GEMINI_REL, t.target), r.stdout).toEqual([]);
    const kept = ledgerOf(readMarkerObject(t.target)).find((e) => e.kind === "gemini");
    expect(JSON.stringify(kept), "the gemini entry was not kept verbatim").toBe(JSON.stringify(planted));
    expect(readMarkerObject(t.target).agents).toEqual(["codex"]);
    const full = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 });
    expectFinished(full, "flag-less uninstall");
    expect(full.status, full.stdout).toBe(0);
    expect(existsSync(file), `the flag-less uninstall did not reverse the gemini entry\n${full.stdout}`).toBe(false);
    expect(existsSync(at(t.target, MARKER_REL)), full.stdout).toBe(false);
  });

  it("(d) DRY_RUN partial: zero bytes changed, and every would-remove names a path the removed agent owns", () => {
    const t = installedTree("per-agent-dry", [flag("claude"), flag("codex")]);
    const before = snapshotTree(t.target);
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, dryRun: true, timeoutMs: 60_000 }, [flag("codex")]);
    expectFinished(r, "DRY_RUN uninstall --codex");
    expect(r.status, r.stdout).toBe(0);
    expect(snapshotTree(t.target), `DRY_RUN changed the tree\n${r.stdout}`).toBe(before);
    const removals = r.stdout
      .split("\n")
      .map((l) => /^ {2}would-(remove|rmdir)\s+(\S+)/.exec(l))
      .filter((m): m is RegExpExecArray => m !== null)
      .map((m) => ({ path: m[1] === "rmdir" ? printedRel(t.target, m[2]) : m[2], kind: m[1] === "rmdir" ? "dir" : "file" }));
    expect(removals.map((x) => x.path), r.stdout).toContain(AGENT_SKILL_REL);
    for (const x of removals) expect(entryOwners(x), `${x.path}: would be removed but Codex does not own it\n${r.stdout}`).toContain("codex");
    expect(r.stdout).toMatch(/would-edit\s+\.grugops\/install\.json .*its `agents` list would become \[claude\]/);
  });

  // CR-02 (D-26, D-29): the agent that owns the held entry stays recorded beside it, the banner says the removal is not
  // finished, and the printed command (agentCommand, built here from the registry row) is the one that finishes it.
  it("(e) a user-edited Codex entry is left, its entry stays in the kept marker, and Codex CLI stays recorded beside it", () => {
    const t = installedTree("per-agent-edited", [flag("claude"), flag("codex")]);
    const skill = at(t.target, AGENT_SKILL_REL);
    writeFileSync(skill, readFileSync(skill, "utf8") + "\nmy own line\n");
    const edited = readFileSync(skill);
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, [flag("codex")]);
    expectFinished(r, "uninstall --codex over an edited skill");
    expect(r.status, r.stdout).toBe(0);
    expect(readFileSync(skill).equals(edited), "the edited skill changed").toBe(true);
    expect(linesFor(r.stdout, AGENT_SKILL_REL, t.target).map((l) => l.label), r.stdout).toEqual(["left"]);
    const marker = readMarkerObject(t.target);
    expect(ledgerOf(marker).some((e) => e.path === AGENT_SKILL_REL && e.kind === "file"), "the edited entry left the ledger").toBe(true);
    expect(marker.agents, r.stdout).toEqual(["claude", "codex"]);
    expect(r.stdout).toMatch(
      /== uninstall complete — 1 recorded item\(s\) left in place; .* — agents removed: none; not finished, still recorded: Codex CLI; still installed: Claude Code ==/,
    );
    const codexRow = HOST_TOOLS.filter((h) => h.id === "codex");
    expect(r.stdout, "the command that finishes the reversal is not printed").toContain(`\`${agentCommand("uninstall.js", printedTarget(t.target), codexRow, commandContextFor({ grugopsHome: t.grugopsHome }))}\``);
  });

  it("(h) CR-02: restore the edited file and run the printed command: the agent's files and its record go", () => {
    const t = installedTree("per-agent-restore", [flag("claude"), flag("codex")]);
    const rel = ".claude/skills/grugops-gate/SKILL.md";
    const file = at(t.target, rel);
    const original = readFileSync(file);
    writeFileSync(file, Buffer.concat([original, Buffer.from("\nmy own line\n")]));
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, [flag("claude")]);
    expectFinished(r, "uninstall --claude over an edited Claude Code skill");
    expect(r.status, r.stdout).toBe(0);
    expect(linesFor(r.stdout, rel, t.target).map((l) => l.label), r.stdout).toEqual(["left"]);
    const kept = readMarkerObject(t.target);
    expect(kept.agents, `Claude Code left the record while it owns a held entry\n${r.stdout}`).toEqual(["claude", "codex"]);
    expect(ledgerOf(kept).some((e) => e.path === rel && e.kind === "file"), "the held entry left the ledger").toBe(true);
    const claudeRow = HOST_TOOLS.filter((h) => h.id === "claude");
    const expected = agentCommand("uninstall.js", printedTarget(t.target), claudeRow, commandContextFor({ grugopsHome: t.grugopsHome }));
    // Builder-independent (plan 34.1-47): the printed command's assignments are the stated ones (statedWords), then
    // `node`, the absolute uninstall.js and --target.
    const inv = printedInvocation(printedCommand(r.stdout));
    expect(statedSpelling(inv.assigned), "the uninstall command's assignments are not the stated ones").toEqual(statedWords("uninstall.js", { kitHome: t.grugopsHome, home: t.home }));
    expect(pathText(inv.words.slice(0, 3).join(" ")), `the uninstall script is not named by its absolute path: ${expected}`).toBe(`node ${pathText(UNINSTALL_JS)} --target`);
    expect(expected.endsWith(` ${flag("claude")}`), expected).toBe(true);
    expect(r.stdout, "the finishing command is not printed").toContain(`\`${expected}\``);

    writeFileSync(file, original);
    const fin = runPrintedCommand(r.stdout, { home: t.home });
    expectFinished(fin, "the printed command");
    expect(pathText(fin.premise.grugopsHome), "premise: the child's kit home is the stated one").toBe(
      statedKitHome("uninstall.js", { kitHome: t.grugopsHome, home: t.home }),
    );
    expect(fin.status, `${fin.stdout}\n${fin.stderr}`).toBe(0);
    expect(existsSync(at(t.target, ".claude/skills/grugops-gate")), `the restored skill is still there\n${fin.stdout}`).toBe(false);
    expect(readMarkerObject(t.target).agents, fin.stdout).toEqual(["codex"]);
    expect(fin.stdout).toMatch(/== uninstall complete — agents removed: Claude Code; still installed: Codex CLI ==/);
  });

  it("(f) an argument that is not an agent flag is bad usage (exit 2), before anything is read", () => {
    const t = installedTree("per-agent-zed", [flag("claude")]);
    const before = snapshotTree(t.target);
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, ["--zed"]);
    expect(r.status, r.stdout + r.stderr).toBe(2);
    expect(r.stderr).toMatch(/unknown argument: --zed/);
    expect(snapshotTree(t.target)).toBe(before);
  });

  it("(g) a recorded agent this build does not know stays installed: removing every known agent keeps the shared files and the marker", () => {
    const t = installedTree("per-agent-unknown", [flag("claude")]);
    const markerPath = at(t.target, MARKER_REL);
    const marker = readMarkerObject(t.target);
    writeFileSync(markerPath, JSON.stringify({ ...marker, agents: ["claude", "zed"] }, null, 2) + "\n");
    const isShared = (p: string): boolean => p === "AGENTS.md" || p === "tools/grugops" || p.startsWith("tools/grugops/");
    const sharedBefore = [...rowsOf(t.target)].filter(([p]) => isShared(p));
    expect(sharedBefore.length, "the install wrote no shared files").toBeGreaterThan(2);
    const r = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 }, [flag("claude")]);
    expectFinished(r, "uninstall --claude with an unknown recorded agent");
    expect(r.status, r.stdout).toBe(0);
    expect([...rowsOf(t.target)].filter(([p]) => isShared(p)), `a shared file changed while a recorded agent stays\n${r.stdout}`).toEqual(sharedBefore);
    expect(existsSync(at(t.target, "CLAUDE.md")), `Claude Code's CLAUDE.md was not removed\n${r.stdout}`).toBe(false);
    expect(readMarkerObject(t.target).agents, r.stdout).toEqual(["zed"]);
    expect(r.stdout).toMatch(/== uninstall complete — agents removed: Claude Code; still installed: zed ==/);
    // A flag-less run is still FULL: it removes the shared files and the marker.
    const full = runUninstall(t.target, t.grugopsHome, { home: t.home, timeoutMs: 60_000 });
    expectFinished(full, "flag-less uninstall");
    expect(full.status, full.stdout).toBe(0);
    for (const rel of ["AGENTS.md", "tools/grugops", MARKER_REL]) expect(existsSync(at(t.target, rel)), `${rel}\n${full.stdout}`).toBe(false);
  });

  // THE CLASS TEST (brief DC-2, §2.1): over every registry row, derived and counted, `uninstall --<id>` on an install of
  // every agent removes only paths in that row's footprint, never a path an agent that stays owns, and leaves every
  // other byte as it was except the marker, whose `agents` loses exactly that id.
  it("class: for every registry row, uninstall --<id> removes only that agent's footprint and never a path a remaining agent owns", () => {
    const template = installedTree("per-agent-template");
    const ids = HOST_TOOLS.map((h) => h.id);
    expect(readMarkerObject(template.target).agents, "the template is not an install of every agent").toEqual(ids);
    const templateLedger = ledgerOf(readMarkerObject(template.target));
    let rows = 0;
    let removedTotal = 0;
    for (const host of HOST_TOOLS) {
      rows++;
      const target = join(fresh(`per-agent-class-${host.id}`), "target");
      cpSync(template.target, target, { recursive: true });
      rebindMarker(target);
      const before = rowsOf(target);
      const r = runUninstall(target, template.grugopsHome, { home: template.home, timeoutMs: 60_000 }, [agentFlag(host)]);
      expectFinished(r, `uninstall ${agentFlag(host)}`);
      expect(r.status, `${agentFlag(host)}: exit ${r.status}\n${r.stdout}`).toBe(0);
      const after = rowsOf(target);
      const removed = [...before.keys()].filter((p) => !after.has(p));
      removedTotal += removed.length;
      for (const p of removed) {
        const owners = entryOwners({ path: p, kind: before.get(p)?.endsWith("/ DIR") ? "dir" : "file" });
        expect(owners, `${agentFlag(host)} removed ${p}, which is not in ${host.name}'s footprint\n${r.stdout}`).toContain(host.id);
        expect(owners.filter((o) => o !== host.id), `${agentFlag(host)} removed ${p}, which an agent that stays owns`).toEqual([]);
      }
      for (const [p, row] of after) {
        if (p === MARKER_REL) continue;
        expect(row, `${agentFlag(host)} changed ${p}`).toBe(before.get(p));
      }
      // Non-vacuous: an entry the template records that only this agent owns (and that holds content) is gone.
      const solelyOwned = templateLedger.filter((e) => e.kind === "file" && JSON.stringify(entryOwners(e)) === JSON.stringify([host.id]));
      for (const e of solelyOwned) expect(after.has(e.path), `${agentFlag(host)} left its own ${e.path}\n${r.stdout}`).toBe(false);
      expect(readMarkerObject(target).agents, `${agentFlag(host)}: the kept marker's agents`).toEqual(ids.filter((id) => id !== host.id));
    }
    console.log(`per-agent class test: ${rows} registry row(s), ${removedTotal} path(s) removed in total`);
    expect(rows).toBe(HOST_TOOL_COUNT);
    expect(removedTotal, "no row removed anything: the class test is vacuous").toBeGreaterThan(0);
  });
});

// ── HOST ROLE SUB-AGENT SETS (phase 47, plan 47-11, D-05, D-20) ──────────────────────────────────────────────────────
// A per-agent uninstall removes only the removed agent's own set (entryOwners over hostFootprint, which adds each
// non-Claude row's `subagents.adapterDir`), and only the recorded files that still hold their recorded bytes. Codex CLI
// and Antigravity CLI share an adapter kind, not a set. Installed from hostSetSource(), a temporary kit source that
// carries the sets until plan 47-14 commits them.
describe("host sub-agent sets (47-11)", () => {
  const row = (id: string): HostTool => {
    const h = HOST_TOOLS.find((x) => x.id === id);
    if (h === undefined) throw new Error(`no registry row ${id}`);
    return h;
  };
  const at = (target: string, rel: string): string => join(target, ...rel.split("/"));
  const setOf = (src: string, id: string): string[] => {
    const set = srcHostSubagentFiles(src, id);
    if (set === null || set.length === 0) throw new Error(`premise: the temporary source carries a ${id} set`);
    return set;
  };
  function installedFrom(src: string, tag: string, ids: readonly string[]): { target: string; home: string; grugopsHome: string } {
    const root = fresh(tag);
    const target = join(root, "target");
    const home = join(root, "home");
    mkdirSync(target);
    mkdirSync(home);
    const grugopsHome = join(home, ".grugops");
    const r = runInstall(target, grugopsHome, ids.map((id) => agentFlag(row(id))), { home, src, timeoutMs: 120_000 });
    expect(r.status, `the baseline install failed\n${r.stdout}\n${r.stderr}`).toBe(0);
    return { target, home, grugopsHome };
  }

  it("47-11: install --codex --antigravity, then uninstall --codex removes .codex/agents/*.toml and keeps Antigravity's set; uninstall --antigravity then removes Antigravity's set and its launch agent", () => {
    const src = hostSetSource();
    const t = installedFrom(src, "hostset-codex-agy", ["codex", "antigravity"]);
    const codexSet = setOf(src, "codex");
    const agySet = setOf(src, "antigravity");
    for (const rel of [...codexSet, ...agySet]) expect(existsSync(at(t.target, rel)), `premise: ${rel} was installed`).toBe(true);
    const agyBytes = new Map(agySet.map((rel) => [rel, readFileSync(at(t.target, rel))]));

    const codex = runUninstall(t.target, t.grugopsHome, { home: t.home, src, timeoutMs: 60_000 }, [agentFlag(row("codex"))]);
    expectFinished(codex, "uninstall --codex");
    expect(codex.status, `uninstall --codex: exit ${codex.status}\n${codex.stdout}`).toBe(0);
    for (const rel of codexSet) expect(existsSync(at(t.target, rel)), `${rel} left after uninstall --codex\n${codex.stdout}`).toBe(false);
    expect(existsSync(at(t.target, ".codex")), "the .codex directories install made are left").toBe(false);
    for (const [rel, bytes] of agyBytes) {
      expect(existsSync(at(t.target, rel)) && readFileSync(at(t.target, rel)).equals(bytes), `${rel} changed or went while Antigravity CLI stays\n${codex.stdout}`).toBe(true);
    }
    expect(readMarkerObject(t.target).agents).toEqual(["antigravity"]);

    const agy = runUninstall(t.target, t.grugopsHome, { home: t.home, src, timeoutMs: 60_000 }, [agentFlag(row("antigravity"))]);
    expectFinished(agy, "uninstall --antigravity");
    expect(agy.status, `uninstall --antigravity: exit ${agy.status}\n${agy.stdout}`).toBe(0);
    for (const rel of [...agySet, row("antigravity").launchAgent!]) {
      expect(existsSync(at(t.target, rel)), `${rel} left after uninstall --antigravity\n${agy.stdout}`).toBe(false);
    }
    expect(existsSync(at(t.target, ".agents")), "the .agents directories install made are left").toBe(false);
  }, 300_000);

  it("47-11: an edited Copilot role file is kept and reported by uninstall --copilot; the unedited ones are removed", () => {
    const src = hostSetSource();
    const t = installedFrom(src, "hostset-copilot-edit", ["copilot"]);
    const set = setOf(src, "copilot");
    const edited = set[0];
    const text = readFileSync(at(t.target, edited), "utf8") + "\nMy own note.\n";
    writeFileSync(at(t.target, edited), text);
    const u = runUninstall(t.target, t.grugopsHome, { home: t.home, src, timeoutMs: 60_000 }, [agentFlag(row("copilot"))]);
    expectFinished(u, "uninstall --copilot");
    expect(readFileSync(at(t.target, edited), "utf8"), "the edited file changed").toBe(text);
    const named = u.stdout.split("\n").filter((l) => l.includes(edited));
    expect(named.length, `the edited file is not reported\n${u.stdout}`).toBeGreaterThan(0);
    expect(named.some((l) => /^\s+(left|verify)\s/.test(l)), `the edited file is not reported as left\n${u.stdout}`).toBe(true);
    for (const rel of set.filter((x) => x !== edited)) expect(existsSync(at(t.target, rel)), `${rel} left after uninstall --copilot`).toBe(false);
  }, 300_000);
});
