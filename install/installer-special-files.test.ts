// installer-special-files.test.ts — the derived DC-3 class test for the installer (plan 33.1-27;
// brief 33.1-GAP-PLANNING-BRIEF.md §2.1, DC-3: "put a FIFO and a directory at every path the tooling
// reads; assert the run finishes within a timeout and the special file is untouched").
//
// THE PATH SET IS DERIVED, NEVER TYPED. READ_PATHS is every file or link any install variant writes
// (install/installer-paths.test-support.ts deriveWritePaths, the one derivation shared with the
// write-set and DC-2 class tests) plus the declared READ_ONLY_INPUTS: the paths install reads but
// never writes, each with its reason. Its size is pinned (READ_PATH_COUNT), so a derivation that
// silently shrinks fails here.
//
// TWO PASSES, TWO GROUPS, FIVE RUN KINDS.
//   Pass F plants a FIFO; pass D plants an empty directory.
//   Group M1: every read path but the marker is special, and the marker is as the tree has it (a
//             valid marker on an installed tree; none on the old layout the --migrate run uses).
//   Group M2: only `.grugops/install.json` is special.
//   Each group runs, each on a fresh tree: `install.js --yes` (a re-install over an installed tree),
//   `install.js --yes --migrate` (over an old-layout tree), `uninstall.js`, `DRY_RUN=1 uninstall.js`
//   and `install.js --check`, each under a 60 s timeout. Every run must finish, print no stack trace,
//   exit with a code from its documented list, and leave every planted special file a special file
//   of the same kind (a planted directory also stays empty). A path under the in-repo agent-factory/
//   may travel inside the --migrate backup of that directory, unopened.
// Pass F skips, with the reason printed, only where a FIFO cannot be made (mkfifo unavailable, or
// win32). Pass D always runs.
//
// PRUNE (plan 33.1-40). `install.js --yes --prune-old-kit` is a sixth run kind (over a migrated tree, so the
// marker records real backups) and a third kit-home run, and two site cases below keep a FIFO inside a
// recorded backup tree and a FIFO named like a backup at both roots.
//
// THE KIT-HOME ROOT (plan 33.1-37). Install also reads under the kit home: the kit-home record and the
// kit root, both by the names install-marker.js exports (KIT_HOME_RECORD_REL, KIT_ENTRY_PATH), imported
// here and never typed. Passes F and D plant a FIFO, then an empty directory, at each of them under a
// scratch GRUGOPS_HOME over an installed kit home, and run `install.js --yes` and `install.js --yes
// --update`. Each run must finish within 60 s with a documented exit code, and the planted special file
// must still be a special file of the same kind, at its path or (for the kit root) as the recorded
// backup copyKit renamed it to, never opened. A site case keeps a FIFO inside an unrecorded kit tree.
//
// Drives the COMMITTED install/install.js and install/uninstall.js (npm run build first). Hermetic:
// HOME, GRUGOPS_HOME and TARGET are scratch directories removed at the end.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect, afterAll } from "vitest";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { stageShapeOrSkip, skipLine } from "../scripts/check-platform-shapes.js";
import {
  INSTALL_JS,
  ISO_PLACEHOLDER,
  MARKER_REL,
  type Run,
  deriveWritePaths,
  describeWritePaths,
  makeOldLayoutFixture,
  runInstall,
  runUninstall,
  spawnBin,
  makeRepoMarker,
} from "./installer-paths.test-support.js";
import { KIT_ENTRY_PATH, KIT_ENTRY_PATHS, KIT_HOME_RECORD_REL } from "./install-marker.js";

// 2026-11-28, plan 46-03 (D-14): the scratch root is a repository (makeRepoMarker), so install and --migrate do not refuse the targets below it.
const SCRATCH = makeRepoMarker(realpathSync(mkdtempSync(join(tmpdir(), "grugops-special-"))));
afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));
let seq = 0;
function fresh(tag: string): string {
  const d = join(SCRATCH, `${tag}-${seq++}`);
  mkdirSync(d, { recursive: true });
  return d;
}

// ── The derived path set ─────────────────────────────────────────────────────────────────────────
const SET = deriveWritePaths(fresh("derive"));

// The paths install reads but never writes. Each is a user path a special file may sit at.
const READ_ONLY_INPUTS: ReadonlyArray<{ readonly path: string; readonly why: string }> = [
  {
    path: "agent-factory/config/factory.config.json",
    why: "the second checkpoint-config candidate readCheckpointConfig reads (ASK_CONFIG_CANDIDATES), and the in-repo legacy config --migrate carries forward",
  },
  { path: "factory.config.json", why: "the repo-root legacy config --migrate carries forward" },
];

const READ_PATHS: readonly string[] = [...new Set([...SET.files, ...READ_ONLY_INPUTS.map((r) => r.path)])].sort();
// Pinned: 58 files and links the four install variants write (53 by a default install, plus the
// three timestamped --migrate backups and the two timestamped D-32 backups of the old layout's
// unrecorded kit files, plan 33.1-32), and the two read-only inputs above.
// 61 on 2026-10-06 (plan 34-04): `.pi/prompts/grugops.md` entered (59 files and links written, plus the
// two read-only inputs), because install now writes the Pi prompt template unconditionally (D-17), so a
// FIFO and a directory are planted at it by derivation. Derived listing line: "READ_PATHS (61):".
// 63 on 2026-10-11 (plan 34.1-01, D-08, D-11): `.agents/skills/grugops/SKILL.md` and `.opencode/commands/grugops.md`
// entered (61 files and links written, plus the two read-only inputs), because install writes the whole-file host
// entry of each chosen agent and this test chooses every agent (runInstall's withAgentFlags), so a FIFO and a
// directory are planted at each by derivation. 61 -> 63.
// 62 on 2026-10-11 (plan 34.1-03, D-12): `.gemini/settings.json` left (60 files and links written, plus the two
// read-only inputs), because install no longer reads, creates or edits it; nothing is planted there now. 63 -> 62.
// 63 on 2026-10-12 (plan 34.1-09, D-14): `opencode.json` entered (61 files and links written, plus the two read-only
// inputs), because an install that chooses OpenCode with the kit home under HOME creates it holding the OpenCode
// external_directory rule, and a re-install reads it (readForWrite) before it splices; a FIFO and a directory are
// planted at it by derivation.
// (`opencode.jsonc` is asked by lstat only, kindAt, never opened, so it is not a read path.) 62 -> 63.
// 64 on 2026-10-18 (quick task 261018-hs8, Task 1): `.agents/agents/grugops-orchestrator.md` entered (62 files and
// links written, plus the two read-only inputs), because install writes the launch agent of each chosen agent that has
// one (HostTool.launchAgent) and this test chooses every agent, so a FIFO and a directory are planted at it by
// derivation. 63 -> 64.
// 67 on 2026-10-18 (quick task 261018-hs8, Task 2): the launch agents of OpenCode, Copilot CLI and Pi
// (`.opencode/agents/grugops-orchestrator.md`, `.github/agents/grugops-orchestrator.agent.md`,
// `.pi/grugops-orchestrator.md`) entered (65 files and links written, plus the two read-only inputs), for the same
// reason; a FIFO and a directory are planted at each by derivation. Antigravity CLI's joined in Task 1, and Codex CLI has none. 64 -> 67.
// 68 on 2026-10-18 (quick task 261018-hs8, Task 4): `tools/grugops/LICENSE` entered (66 files and links written, plus
// the two read-only inputs), because install copies the root LICENSE beside the runnables (a fifth RUNNABLES row) and
// asks its destination through readForWrite; a FIFO and a directory are planted at it by derivation. 67 -> 68.
// 69 on 2026-10-21 (plan 36-02, LAYOUT-01, D-17): the seeded state moved under memory-bank/plans/ (the nine seed files
// keep their count) and `memory-bank/plans/uat/.gitkeep` entered (67 files and links written, plus the two read-only
// inputs), because seedState walks the seed tree and asks each destination through readForWrite; a FIFO and a
// directory are planted at it by derivation. Measured by this test's printed READ_PATHS. 68 -> 69.
// 76 on 2026-10-22 (plan 37-13, SPLIT-05, D-04): `tools/grugops/state-check.js`, `tools/grugops/trace-render.js` and
// `tools/grugops/state-roll.js` entered (three more RUNNABLES rows, each destination asked through readForWrite), and
// the v3 seed's `memory-bank/plans/nfr/.gitkeep`, `memory-bank/plans/traceability/.gitkeep`,
// `memory-bank/plans/archive/.gitkeep` and layout marker `memory-bank/plans/.layout` entered (seedState asks each
// destination through readForWrite, and the marker's skipped line on a non-fresh layout asks it the same way); 74 files
// and links written, plus the two read-only inputs. A FIFO and a directory are planted at each by derivation.
// Measured by this test's printed READ_PATHS. 69 -> 76.
// 77 on 2026-10-27, plan 37-40 (D-21, G-37-2): `tools/grugops/package.json` entered (75 files and links written, plus
// the two read-only inputs), because install copies install/runnable-package.json beside the programs (a ninth
// RUNNABLES row) and asks its destination through readForWrite; a FIFO and a directory are planted at it by
// derivation. Measured by this test's failing run (expected 77). 76 -> 77.
// 78 on 2026-10-29, plan 39-05 (TIER-01): `.claude/agents/grugops-tech-lead.md` entered (76 files and links written,
// plus the two read-only inputs), because the Tech Lead role renders one more adapter and install asks its destination
// through readForWrite; a FIFO and a directory are planted at it by derivation. Measured by this test's failing run
// (expected 78). 77 -> 78.
// 79 on 2026-10-29, plan 39-06 (TIER-05): `.claude/agents/grugops-designer.md` entered (77 files and links written,
// plus the two read-only inputs), because the Designer role renders one more adapter and install asks its destination
// through readForWrite; a FIFO and a directory are planted at it by derivation. Measured by this test's failing run
// (expected 79). 78 -> 79.
// 81 on 2026-10-29, plan 39-07 (TIER-02, D-13): `.claude/agents/grugops-software-engineer.md` left and `grugops-software-engineer-junior.md`, `-mid.md` and `-senior.md` entered, because software-engineer.md now declares three levels (one role, three adapters, no base adapter) (79 files and links written, plus the two read-only
// inputs). Measured by this test's failing run (expected 81). 79 -> 81.
// 82 on 2026-11-04, plan 41-03 (RUN-05): `tools/grugops/claim.js` entered (80 files and links written, plus the two
// read-only inputs), because install materializes the host queue tool (one more RUNNABLES row) and asks its destination
// through readForWrite; a FIFO and a directory are planted at it by derivation. Measured by this test's failing run
// (expected 82). 81 -> 82.
// 83 on 2026-11-05, plan 41-09 (RUN-05, D-35): `tools/grugops/note.js` entered (81 files and links written, plus the two
// read-only inputs), because install materializes the host note writer (one more RUNNABLES row) and asks its destination
// through readForWrite; a FIFO and a directory are planted at it by derivation. Measured by this test's failing run
// (expected 83). 82 -> 83.
// 84 on 2026-11-25, plan 44-03 (UP-02, D-08): `tools/grugops/upstream.js` entered (82 files and links written, plus the
// two read-only inputs), because install materializes the host upstream reader (one more RUNNABLES row) and asks its
// destination through readForWrite; a FIFO and a directory are planted at it by derivation. Measured by this test's
// failing run (expected 84). 83 -> 84.
// 85 on 2026-11-26, plan 45-05 (BR-07): `memory-bank/plans/build-requests/.gitkeep` entered as a seeded file (83 files
// and links written, plus the two read-only inputs), because the seed now carries the build-request folder's keeper and
// install asks its destination through readForWrite. Measured by this test's failing run (expected 85). 84 -> 85.
// MOVED 85 -> 222 ON 2026-12-03 BY PLAN 47-14 (D-27): 137 written files entered, the six Consultant adapters under .claude/agents/ (the base adapter and five lens adapters), the 130 committed host role sub-agent files (26 under each of .codex/agents/, .agents/agents/, .opencode/agents/, .github/agents/ and .pi/agents/), and .gitignore (plan 47-09's threads rule block, which install creates in an empty target), each asked
// through readForWrite. Measured by this test's failing run (expected 222).
// 223 on 2026-12-09, plan 47.1-23 (G-47.1-1): `.grugops/test-skips.md` entered as a seeded file, because the seed now
// carries the empty test skip registry and install asks its destination through readForWrite. Measured by this test's
// failing run (expected 223). 222 -> 223.
// 225 on 2026-12-17, plan 49-07 (BOUND-01, RECOV-02, RECOV-03): `tools/grugops/run-bounded.js` and `tools/grugops/recover.js` entered,
// because install materializes the bounded runner and the recovery tool (two more RUNNABLES rows) and asks each
// destination through readForWrite; a FIFO and a directory are planted at each by derivation. Measured by this test's
// failing run (expected 225). 223 -> 225.
const READ_PATH_COUNT = 225;

// A path that carries the run's timestamp names a rename or backup destination that does not exist
// before the run, so nothing can be planted at it; the special file at its SOURCE (the in-repo
// agent-factory/, the root legacy config and the two kit files, all in READ_PATHS under their own
// names) is what the run reads.
const NOT_PLANTABLE: readonly string[] = READ_PATHS.filter((p) => p.includes(ISO_PLACEHOLDER));
const NOT_PLANTABLE_COUNT = 5;
const PLANTABLE: readonly string[] = READ_PATHS.filter((p) => !p.includes(ISO_PLACEHOLDER));

type Shape = "FIFO" | "directory";
type Group = "M1" | "M2";
type RunKind = "install --yes" | "install --yes --migrate" | "uninstall" | "DRY_RUN uninstall" | "install --check" | "install --yes --prune-old-kit";
const RUN_KINDS: readonly RunKind[] = [
  "install --yes",
  "install --yes --migrate",
  "uninstall",
  "DRY_RUN uninstall",
  "install --check",
  "install --yes --prune-old-kit",
];
// Pinned: six run kinds. Plan 33.1-40 added `install.js --yes --prune-old-kit`: prune reads the target's
// marker, the kit-home record and every backup they record (treeRecord), so it meets a FIFO and a directory
// at every derived read path too. Its tree is a migrated one, so the marker records real backups.
const RUN_KIND_COUNT = 6;

// The documented exit codes (install/README.md "Exit codes"): 0 complete, 2 bad usage, 3
// incomplete. `--check` also reports 1 on a doctor FAIL (the README's code-1 row), and every planted
// special file the doctor reads is a FAIL or a WARN, so 1 is in its list.
const ALLOWED_EXIT: Readonly<Record<RunKind, readonly number[]>> = {
  "install --yes": [0, 2, 3],
  "install --yes --migrate": [0, 2, 3],
  uninstall: [0, 2, 3],
  "DRY_RUN uninstall": [0, 2, 3],
  "install --check": [0, 1, 2, 3],
  "install --yes --prune-old-kit": [0, 2, 3],
};

const NO_STACK = /^\s+at .+\(.+:\d+:\d+\)$/m;

// A tree for `run`: an installed target (a default install into an empty target), the old layout the
// --migrate run starts from, or (for prune, plan 33.1-40) a target migrated from the old layout, whose
// marker records the backups --migrate made.
function treeFor(run: RunKind): { target: string; home: string; grugopsHome: string } {
  const root = fresh("case");
  const target = join(root, "target");
  const home = join(root, "home");
  mkdirSync(target);
  mkdirSync(home);
  const grugopsHome = join(home, ".grugops");
  if (run === "install --yes --migrate") {
    makeOldLayoutFixture(target, { rootConfig: true });
  } else if (run === "install --yes --prune-old-kit") {
    makeOldLayoutFixture(target, { rootConfig: true });
    const r = runInstall(target, grugopsHome, ["--migrate", "--backup-edited-kit"], { home, timeoutMs: 120_000 });
    expect(r.status, `the baseline --migrate failed\n${r.stdout}\n${r.stderr}`).toBe(0);
  } else {
    const r = runInstall(target, grugopsHome, [], { home, timeoutMs: 120_000 });
    expect(r.status, `the baseline install failed\n${r.stdout}\n${r.stderr}`).toBe(0);
  }
  return { target, home, grugopsHome };
}

function plant(target: string, rel: string, shape: Shape): string | null {
  const at = join(target, ...rel.split("/"));
  rmSync(at, { recursive: true, force: true });
  mkdirSync(dirname(at), { recursive: true });
  const s = stageShapeOrSkip(shape, at, `special-files ${rel}`);
  return s === null ? null : skipLine(s, "pass D (a directory at every read path)");
}

// Where a planted path is after the run: in place, or (for the in-repo agent-factory/) inside the
// one `agent-factory.bak.<ISO>/` backup --migrate moved it into.
function whereNow(target: string, rel: string): string {
  const at = join(target, ...rel.split("/"));
  if (existsSync(at) || isLink(at)) return at;
  if (rel.startsWith("agent-factory/")) {
    const baks = readdirSync(target).filter((n) => n.startsWith("agent-factory.bak."));
    if (baks.length === 1) return join(target, baks[0], ...rel.split("/").slice(1));
  }
  return at;
}
function isLink(p: string): boolean {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}

function untouchedProblems(target: string, planted: readonly string[], shape: Shape): string[] {
  const problems: string[] = [];
  for (const rel of planted) {
    const at = whereNow(target, rel);
    let st;
    try {
      st = lstatSync(at);
    } catch {
      problems.push(`${rel}: the planted ${shape} is gone`);
      continue;
    }
    if (shape === "FIFO" && !st.isFIFO()) problems.push(`${rel}: no longer a FIFO`);
    if (shape === "directory") {
      if (!st.isDirectory()) problems.push(`${rel}: no longer a directory`);
      else if (readdirSync(at).length > 0) problems.push(`${rel}: something was written into the planted directory`);
    }
  }
  return problems;
}

function runOf(kind: RunKind, t: { target: string; home: string; grugopsHome: string }): Run {
  const opts = { home: t.home, timeoutMs: 60_000 };
  switch (kind) {
    case "install --yes":
      return runInstall(t.target, t.grugopsHome, [], opts);
    case "install --yes --migrate":
      return runInstall(t.target, t.grugopsHome, ["--migrate"], opts);
    case "uninstall":
      return runUninstall(t.target, t.grugopsHome, opts);
    case "DRY_RUN uninstall":
      return runUninstall(t.target, t.grugopsHome, { ...opts, dryRun: true });
    case "install --check":
      return spawnBin(INSTALL_JS, ["--check"], t.target, t.grugopsHome, opts);
    case "install --yes --prune-old-kit":
      return runInstall(t.target, t.grugopsHome, ["--prune-old-kit"], opts);
  }
}

describe("the read path set is derived from real installs (DC-3, plan 33.1-27)", () => {
  it("READ_PATHS: the union over the install variants plus the read-only inputs, count pinned", () => {
    for (const v of SET.variants) {
      console.log(`variant ${v.name} (${v.why}): exit ${v.run.status}, ${v.files.length} file(s), ${v.dirs.length} director(ies)`);
      expect(v.run.status, `variant ${v.name} did not install\n${v.run.stdout}\n${v.run.stderr}`).toBe(0);
      expect(v.files.length, `variant ${v.name} wrote no file`).toBeGreaterThan(0);
    }
    const variantsInUnion = new Set(SET.paths.flatMap((w) => w.variants));
    expect(variantsInUnion.size, "fewer than four install variants contribute to the union").toBeGreaterThanOrEqual(4);
    console.log(`the derived write set (${SET.files.length} file(s), ${SET.dirs.length} director(ies)):\n${describeWritePaths(SET)}`);
    for (const r of READ_ONLY_INPUTS) {
      expect(r.why.trim().length, `${r.path}: no reason`).toBeGreaterThan(0);
      expect(SET.files, `${r.path} is written by an install variant, so it is not read-only`).not.toContain(r.path);
    }
    console.log(`READ_PATHS (${READ_PATHS.length}):\n${READ_PATHS.join("\n")}`);
    expect(READ_PATHS.length).toBe(READ_PATH_COUNT);
    expect(READ_PATHS).toContain(MARKER_REL);
    expect(NOT_PLANTABLE.length, `not plantable: ${NOT_PLANTABLE.join(", ")}`).toBe(NOT_PLANTABLE_COUNT);
    expect(PLANTABLE.length + NOT_PLANTABLE.length).toBe(READ_PATH_COUNT);
    expect(RUN_KINDS.length, `RUN_KINDS: ${RUN_KINDS.join(", ")}`).toBe(RUN_KIND_COUNT);
  });
});

for (const shape of ["FIFO", "directory"] as const) {
  describe(`pass ${shape === "FIFO" ? "F" : "D"}: a ${shape} at every read path (DC-3, plan 33.1-27)`, () => {
    for (const group of ["M1", "M2"] as const satisfies readonly Group[]) {
      for (const kind of RUN_KINDS) {
        it(`${shape} ${group}: ${kind} finishes and leaves every planted ${shape} as it was`, () => {
          const t = treeFor(kind);
          const targets = group === "M1" ? PLANTABLE.filter((p) => p !== MARKER_REL) : [MARKER_REL];
          for (const rel of targets) {
            const skip = plant(t.target, rel, shape);
            if (skip !== null) {
              console.log(skip);
              return;
            }
          }
          const r = runOf(kind, t);
          const verifyLines = r.stdout.split("\n").filter((l) => /^ {2}verify\s/.test(l)).length;
          console.log(`${shape} ${group} ${kind}: exit ${r.status}, ${verifyLines} verify line(s), ${targets.length} planted`);
          const planted = `planted ${shape}s (${targets.length}):\n  ${targets.join("\n  ")}`;
          expect(r.error, `${kind} did not finish within 60 s (${r.error?.message}); ${planted}`).toBeUndefined();
          expect(r.signal, `${kind} was killed by ${r.signal}; ${planted}`).toBeNull();
          expect(r.stderr, `${kind}: uncaught throw\n${r.stderr}`).not.toMatch(NO_STACK);
          expect(ALLOWED_EXIT[kind], `${kind}: exit ${r.status}\n${r.stdout.slice(-3000)}\n${r.stderr}`).toContain(r.status);
          const problems = untouchedProblems(t.target, targets, shape);
          expect(problems, `${kind}:\n${problems.join("\n")}`).toEqual([]);
        });
      }
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// THE KIT-HOME ROOT (plan 33.1-37, brief DC-3 by derivation). The read paths are install-marker.js's own
// constants, so a third kit-home read path added there without a case here fails the pinned count.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

const KIT_HOME_READ_PATHS: readonly string[] = [KIT_HOME_RECORD_REL, ...KIT_ENTRY_PATHS];
// Pinned: the kit-home record install reads (readKitHomeRecord) and each kit entry copyKit decides on
// (owns(kit), treeRecord, dirsSameContent, and --update's VERSION read under the kit root). Plan 43-06 (D-11,
// D-27) made the shipped docs roots kit entries beside the kit root (docs, examples), so 2 became 4.
const KIT_HOME_READ_PATH_COUNT = 4;
type KitHomeRun = "install --yes" | "install --yes --update" | "install --yes --prune-old-kit";
// Plan 33.1-40: prune reads the kit-home record (and the backups it records), so it is a kit-home run too.
const KIT_HOME_RUNS: readonly KitHomeRun[] = ["install --yes", "install --yes --update", "install --yes --prune-old-kit"];

// The tree: an installed kit home whose record was then taken away, the shape of every kit home written
// before this release. Without a record nothing at the kit root is install's, so a planted directory there
// must survive as the recorded backup. (Over a record that names the kit, a directory at the kit root is
// the kit install wrote and is replaced, D-31 item 14; installer-kit-home.test.ts covers that arm, and the
// record damages, a FIFO at the record over a recorded kit included.)
function installedKitHome(): { target: string; home: string; grugopsHome: string } {
  const root = fresh("kithome");
  const target = join(root, "target");
  const home = join(root, "home");
  mkdirSync(target);
  mkdirSync(home);
  const grugopsHome = join(home, ".grugops");
  const r = runInstall(target, grugopsHome, [], { home, timeoutMs: 120_000 });
  expect(r.status, `the baseline install failed\n${r.stdout}\n${r.stderr}`).toBe(0);
  rmSync(join(grugopsHome, KIT_HOME_RECORD_REL));
  return { target, home, grugopsHome };
}
function kitHomeRun(kind: KitHomeRun, t: { target: string; home: string; grugopsHome: string }): Run {
  const args = kind === "install --yes" ? [] : kind === "install --yes --update" ? ["--update"] : ["--prune-old-kit"];
  return runInstall(t.target, t.grugopsHome, args, { home: t.home, timeoutMs: 60_000 });
}
// Where the planted path is now: in place, or (for a kit entry) the one backup copyKit renamed it to.
function kitHomeWhereNow(grugopsHome: string, rel: string): string {
  if (KIT_ENTRY_PATHS.includes(rel)) {
    const baks = readdirSync(grugopsHome).filter((n) => n.startsWith(`${rel}.bak.`));
    if (baks.length === 1) return join(grugopsHome, baks[0]);
  }
  return join(grugopsHome, rel);
}

describe("the kit-home read paths are install-marker.js's own constants (plan 33.1-37)", () => {
  it("KIT_HOME_READ_PATHS: imported, not typed, count pinned", () => {
    console.log(`KIT_HOME_READ_PATHS (${KIT_HOME_READ_PATHS.length}): ${KIT_HOME_READ_PATHS.join(", ")}`);
    expect(KIT_HOME_READ_PATHS.length).toBe(KIT_HOME_READ_PATH_COUNT);
    expect(new Set(KIT_HOME_READ_PATHS).size).toBe(KIT_HOME_READ_PATH_COUNT);
  });
});

for (const shape of ["FIFO", "directory"] as const) {
  describe(`pass ${shape === "FIFO" ? "F" : "D"}: a ${shape} at every kit-home read path (DC-3, plan 33.1-37)`, () => {
    for (const rel of KIT_HOME_READ_PATHS) {
      for (const kind of KIT_HOME_RUNS) {
        it(`${shape} at <GRUGOPS_HOME>/${rel}: ${kind} finishes and leaves it a ${shape}, never opened`, () => {
          const t = installedKitHome();
          const skip = plant(t.grugopsHome, rel, shape);
          if (skip !== null) {
            console.log(skip);
            return;
          }
          const r = kitHomeRun(kind, t);
          console.log(`${shape} at ${rel}, ${kind}: exit ${r.status}`);
          expect(r.error, `${kind} did not finish within 60 s (${r.error?.message})`).toBeUndefined();
          expect(r.signal, `${kind} was killed by ${r.signal}`).toBeNull();
          expect(r.stderr, `${kind}: uncaught throw\n${r.stderr}`).not.toMatch(NO_STACK);
          expect([0, 2, 3], `${kind}: exit ${r.status}\n${r.stdout.slice(-3000)}\n${r.stderr}`).toContain(r.status);
          const at = kitHomeWhereNow(t.grugopsHome, rel);
          const st = lstatSync(at);
          if (shape === "FIFO") expect(st.isFIFO(), `${rel}: no longer a FIFO (looked at ${at})`).toBe(true);
          else {
            expect(st.isDirectory(), `${rel}: no longer a directory (looked at ${at})`).toBe(true);
            expect(readdirSync(at), `${rel}: something was written into the planted directory`).toEqual([]);
          }
        });
      }
    }
  });
}

describe("site case (plan 33.1-37): a FIFO inside an unrecorded kit tree", () => {
  for (const kind of KIT_HOME_RUNS.filter((k) => k !== "install --yes --prune-old-kit")) {
    it(`${kind}: the unrecorded kit root, with a FIFO at its VERSION, is kept as a backup; the FIFO is never opened`, () => {
      const root = fresh("kit-fifo-inside");
      const target = join(root, "target");
      const home = join(root, "home");
      mkdirSync(target);
      mkdirSync(home);
      const grugopsHome = join(home, ".grugops");
      mkdirSync(join(grugopsHome, KIT_ENTRY_PATH), { recursive: true });
      const skip = plant(grugopsHome, `${KIT_ENTRY_PATH}/VERSION`, "FIFO");
      if (skip !== null) {
        console.log(skip);
        return;
      }
      const r = runInstall(target, grugopsHome, kind === "install --yes" ? [] : ["--update"], { home, timeoutMs: 60_000 });
      expect(r.error, `${kind} did not finish within 60 s (${r.error?.message})`).toBeUndefined();
      expect([0, 2, 3], `${kind}: exit ${r.status}\n${r.stdout.slice(-3000)}`).toContain(r.status);
      const backup = kitHomeWhereNow(grugopsHome, KIT_ENTRY_PATH);
      expect(backup, "the unrecorded kit root was not kept as a backup").not.toBe(join(grugopsHome, KIT_ENTRY_PATH));
      expect(lstatSync(join(backup, "VERSION")).isFIFO(), "the FIFO is no longer a FIFO").toBe(true);
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════
// PRUNE'S SITE CASES (plan 33.1-40, review CR-02, brief DC-3). Prune reads every recorded backup with
// treeRecord, which lists a FIFO as `other` and never opens it, and it names a backup-shaped path it has no
// record of by its name alone.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════

describe("site cases (plan 33.1-40): prune and a FIFO", () => {
  function migratedWith(tag: string, before: (target: string) => string | null): { target: string; home: string; grugopsHome: string; skip: string | null } {
    const root = fresh(tag);
    const target = join(root, "target");
    const home = join(root, "home");
    mkdirSync(target);
    mkdirSync(home);
    const grugopsHome = join(home, ".grugops");
    makeOldLayoutFixture(target, { rootConfig: true });
    const skip = before(target);
    if (skip !== null) return { target, home, grugopsHome, skip };
    const r = runInstall(target, grugopsHome, ["--migrate", "--backup-edited-kit"], { home, timeoutMs: 120_000 });
    expect(r.status, `the --migrate failed\n${r.stdout}`).toBe(0);
    return { target, home, grugopsHome, skip: null };
  }
  const kitBackupOf = (target: string): string => {
    const baks = readdirSync(target).filter((n) => n.startsWith("agent-factory.bak."));
    expect(baks.length).toBe(1);
    return join(target, baks[0]);
  };
  const pruneRun = (t: { target: string; home: string; grugopsHome: string }): Run =>
    runInstall(t.target, t.grugopsHome, ["--prune-old-kit"], { home: t.home, timeoutMs: 60_000 });

  it("a FIFO inside a recorded backup tree, there when install recorded it: the record holds, and prune removes the tree without opening the FIFO", () => {
    const t = migratedWith("prune-fifo-recorded", (target) => plant(target, "agent-factory/roles/pipe", "FIFO"));
    if (t.skip !== null) {
      console.log(t.skip);
      return;
    }
    const bak = kitBackupOf(t.target);
    expect(lstatSync(join(bak, "roles", "pipe")).isFIFO(), "the FIFO did not travel inside the backup").toBe(true);
    const r = pruneRun(t);
    expect(r.error, `prune did not finish within 60 s (${r.error?.message})`).toBeUndefined();
    expect(r.stderr).not.toMatch(NO_STACK);
    expect(r.status, r.stdout).toBe(0);
    expect(existsSync(bak), `the recorded tree was not removed\n${r.stdout}`).toBe(false);
  });

  it("a FIFO added to a recorded backup tree after install recorded it: the record does not hold, and prune leaves the tree and the FIFO", () => {
    const t = migratedWith("prune-fifo-added", () => null);
    const bak = kitBackupOf(t.target);
    const skip = plant(bak, "roles/pipe", "FIFO");
    if (skip !== null) {
      console.log(skip);
      return;
    }
    const r = pruneRun(t);
    expect(r.error, `prune did not finish within 60 s (${r.error?.message})`).toBeUndefined();
    expect(r.status, r.stdout).toBe(0);
    expect(lstatSync(join(bak, "roles", "pipe")).isFIFO(), "the FIFO is gone or no longer a FIFO").toBe(true);
  });

  it("a FIFO named like a backup at the target root and in the kit home: named, never opened, never removed", () => {
    const root = fresh("prune-fifo-named");
    const target = join(root, "target");
    const home = join(root, "home");
    mkdirSync(target);
    mkdirSync(home);
    const grugopsHome = join(home, ".grugops");
    mkdirSync(grugopsHome);
    const name = "agent-factory.bak.2026-01-02T03-04-05.678Z";
    for (const r0 of [target, grugopsHome]) {
      const skip = plant(r0, name, "FIFO");
      if (skip !== null) {
        console.log(skip);
        return;
      }
    }
    const r = runInstall(target, grugopsHome, ["--prune-old-kit"], { home, timeoutMs: 60_000 });
    expect(r.error, `prune did not finish within 60 s (${r.error?.message})`).toBeUndefined();
    expect(r.status, r.stdout).toBe(0);
    for (const r0 of [target, grugopsHome]) expect(lstatSync(join(r0, name)).isFIFO(), `${r0}: no longer a FIFO`).toBe(true);
    expect(r.stdout.split("\n").filter((l) => /^ {2}left\s/.test(l) && l.includes(name)).length, r.stdout).toBe(2);
  });
});
