// record-truth.test.ts — the red-team findings against plan 33.1-34, each as a class (brief DC-1 and
// DC-2, .planning/phases/33.1-phase-33-leftovers-guard-bypasses-first/33.1-GAP-PLANNING-BRIEF.md §1).
// Every claim either binary makes, and every change uninstall makes, rests on what a record proves.
//
// WHAT THE RED TEAM FOUND against 5b55f40d (Node 24.12 and 22.23):
//   B1  `--check` read the marker through readInstallMarker but never asked whether its records could be read, so a
//       marker holding a malformed ledger printed ALL CHECKS PASSED, exit 0, while install and
//       uninstall both reported it as a verify (exit 3). README said `--check` names such a marker.
//   B2  uninstall asked readForWrite about CLAUDE.md or the Copilot file before it asked whether any
//       record says install appended a block there, so a user's `CLAUDE.md -> AGENTS.md` link made
//       every uninstall exit 3 INCOMPLETE, in a repository grugops was never installed into too. The
//       same order (a verify about a path before the question whether install has a record for it)
//       held in the kit-file pass, the runnables pass and the ask-rule pass.
//   L1  a record held only the bytes, so a mode change to a file uninstall removes (chmod) was lost;
//       and an install-created `.claude/settings.json` or `.gemini/settings.json` was deleted as
//       "empty" after a whitespace-only edit.
//   L2  a first-time DRY_RUN install previewed "no seed subtree" and the real run seeded 19 files.
//   L3  uninstall called any file named like a backup "a backup install made" with no record of it,
//       told the user to remove an `.incomplete`-named file by hand, and called a runnable or
//       AGENTS.md that only differs from this kit version "user-modified" / "user-owned or modified".
//   L4  `--target` with no value fell back to the current directory in both binaries.
//
// Items 12 and 13 of the ask-rule record are pending a human decision (plan 33.1-35) and are not
// touched here; install/installer-user-edit.test.ts asserts they still reproduce.
//
// Drives the COMMITTED install/install.js and install/uninstall.js (npm run build first). Hermetic:
// HOME, GRUGOPS_HOME, TARGET and the working directory of every run are scratch directories removed at
// the end; the real repository and the real home are never targeted. Clear professional voice: this is
// a safety surface.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { BLOCK_RELS, KINDS_BY_SCOPE, fileRecord, modeMatches, modeText, readLedger, recordedModeOf, recordMatches } from "./install-marker.js";
import { HOST_TOOLS, PI_LAUNCH_REL, agentCommand, agentFlag } from "./host-tools.js";
import { hostCapabilityOrSkip, skipLine } from "../scripts/check-platform-shapes.js";
import { askRecord, blockRecords, fileRecords, plantLegacyGemini, withLedger } from "./ledger.test-support.js";
import {
  INSTALL_JS,
  MARKER_REL,
  REPO_ROOT,
  UNINSTALL_JS,
  NOTIFY_CONFIG,
  type Run,
  pathText,
  commandContextFor,
  printedCommand,
  printedInvocation,
  rebindMarker,
  runInstall,
  runPrintedCommand,
  runUninstall,
  snapshotTree,
  spawnBin,
  statedKitHome,
  statedSpelling,
  statedWords,
  storedMode,
  userModeEdit,
  makeRepoMarker,
  printedTarget,
} from "./installer-paths.test-support.js";

// 2026-11-28, plan 46-03 (D-14): the scratch root is a repository (makeRepoMarker), so install and --migrate do not refuse the targets below it.
const SCRATCH = makeRepoMarker(realpathSync(mkdtempSync(join(tmpdir(), "grugops-rt34-"))));
afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));
let seq = 0;
function fresh(tag: string): string {
  const d = join(SCRATCH, `${tag}-${seq++}`);
  mkdirSync(d, { recursive: true });
  return d;
}
const NO_STACK = /^\s+at .+\(.+:\d+:\d+\)$/m;
const HOME = fresh("home");
const KIT_HOME = join(HOME, ".grugops");
const at = (t: string, rel: string): string => join(t, ...rel.split("/"));
const lines = (stdout: string, label: string): string[] => stdout.split("\n").filter((l) => new RegExp(`^ {2}${label}\\s`).test(l));
// A relative path is matched in the product's one spelling (pathText, plan 34-12, D-19, WIN-1), so a line
// that prints it under a host-spelled absolute root still names it.
const namingLines = (stdout: string, rel: string): string[] => stdout.split("\n").filter((l) => /^ {2}\S+\s/.test(l) && pathText(l).includes(rel));

function install(t: string, args: readonly string[] = [], dryRun = false, kitHome = KIT_HOME, home = HOME): Run {
  const r = runInstall(t, kitHome, args, { dryRun, home, timeoutMs: 180_000 });
  expect(r.error, "the installer could not be run").toBeUndefined();
  expect(r.stderr).not.toMatch(NO_STACK);
  return r;
}
function uninstall(t: string, dryRun = false): Run {
  const r = runUninstall(t, KIT_HOME, { dryRun, home: HOME, timeoutMs: 120_000 });
  expect(r.error, "the uninstaller could not be run").toBeUndefined();
  expect(r.stderr).not.toMatch(NO_STACK);
  return r;
}
function check(t: string): Run {
  const r = spawnBin(INSTALL_JS, ["--check"], t, KIT_HOME, { home: HOME, timeoutMs: 120_000 });
  expect(r.error, "the doctor could not be run").toBeUndefined();
  expect(r.stderr).not.toMatch(NO_STACK);
  return r;
}
const markerOf = (t: string): Record<string, unknown> => JSON.parse(readFileSync(at(t, MARKER_REL), "utf8")) as Record<string, unknown>;
const writeMarker = (t: string, m: Record<string, unknown>): void => writeFileSync(at(t, MARKER_REL), JSON.stringify(m, null, 2) + "\n");

// One default install into an empty target; every installed case works on a re-bound copy of it.
const BASE = fresh("base");
const BASE_RUN = runInstall(BASE, KIT_HOME, [], { home: HOME, timeoutMs: 180_000 });
function installedCopy(tag: string): string {
  const t = fresh(tag);
  cpSync(BASE, t, { recursive: true, verbatimSymlinks: true });
  rebindMarker(t);
  return t;
}

// ── B1: the doctor asks the one reader about the one ledger ─────────────────────────────────────
// The marker fields that are not the ledger (install-marker.ts installMarkerProblems and the binding).
// Since plan 33.1-36 (D-33 (b)) every other key of install's own marker is the one ledger, so the list
// is taken from the marker and asserted to be exactly `ledger`; the kinds are install-marker.ts
// KINDS_BY_SCOPE.target but `backup` (the kinds a default install writes), and each is garbled in turn.
// `agents` (plan 34.1-06, D-04) is the installed set, a list of registry ids, not a ledger.
const NOT_LEDGERS = new Set(["kitVersion", "grugopsHome", "kitRoot", "installMode", "target", "agents"]);
const LEDGERS: readonly string[] = BASE_RUN.status === 0 ? Object.keys(markerOf(BASE)).filter((k) => !NOT_LEDGERS.has(k)) : [];
const LEDGER_COUNT = 1;

describe("B1: `--check` FAILs on a marker that holds a malformed ledger, naming why (brief DC-1)", () => {
  it("the base install exits 0, `--check` passes on it, the marker carries exactly the one ledger, and readLedger reads it ok and refuses it as 'x'", () => {
    expect(BASE_RUN.status, BASE_RUN.stdout).toBe(0);
    expect(LEDGERS, `ledgers: ${LEDGERS.join(", ")}`).toEqual(["ledger"]);
    expect(LEDGERS.length).toBe(LEDGER_COUNT);
    const m = markerOf(BASE);
    expect(readLedger(m).state).toBe("ok");
    expect(readLedger({ ...m, ledger: "x" }).state).toBe("malformed");
    const c = check(installedCopy("check-clean"));
    expect(c.status, c.stdout).toBe(0);
    expect(c.stdout).toContain("ALL CHECKS PASSED");
  });

  // The kinds garbled below: the target scope but `backup`, which no install records in a target yet (plan
  // 33.1-40). `kit` lives only in the kit-home record (plan 33.1-37). A default install writes all of them but
  // `gemini` (phase 34.1 D-12: install no longer writes a gemini entry); the gemini row is seeded from the legacy
  // fixture (ledger.test-support.ts plantLegacyGemini), the entry an earlier install wrote, because --check still
  // reads such a ledger. Plan 34.1-09 (D-14) added `opencode-permission`, which a default install writes (OpenCode is
  // chosen and the kit home is under this file's scratch HOME).
  const GARBLED_KINDS = KINDS_BY_SCOPE.target.filter((k) => k !== "backup");
  const LEGACY_SEEDED_KINDS: readonly string[] = ["gemini"];
  it("the kinds garbled below are the target scope but backup (count pinned); gemini is seeded from the legacy fixture", () => {
    expect([...GARBLED_KINDS]).toEqual(["dir", "file", "block", "gemini", "ask-rules", "opencode-permission"]);
    for (const k of LEGACY_SEEDED_KINDS) expect(GARBLED_KINDS, k).toContain(k);
  });
  for (const kind of GARBLED_KINDS) {
    it(`a malformed ${kind} entry: --check exits 1 with a FAIL that names the malformed install ledger and the entry, and does not print ALL CHECKS PASSED`, () => {
      const t = installedCopy(`b1-${kind}`);
      if (LEGACY_SEEDED_KINDS.includes(kind)) plantLegacyGemini(t, "created");
      let garbled = -1;
      writeMarker(
        t,
        withLedger(markerOf(t), (l) => {
          garbled = l.findIndex((e) => e.kind === kind);
          if (garbled >= 0) l[garbled].extra = "x";
        }),
      );
      expect(garbled, `PREMISE: the base install (or the legacy fixture) wrote a ${kind} entry`).toBeGreaterThanOrEqual(0);
      const before = snapshotTree(t);
      const c = check(t);
      expect(c.status, c.stdout).toBe(1);
      expect(c.stdout).not.toContain("ALL CHECKS PASSED");
      const fails = lines(c.stdout, "FAIL");
      expect(fails.some((l) => /malformed install ledger/.test(l) && l.includes(`entry ${garbled}:`)), c.stdout).toBe(true);
      expect(snapshotTree(t), "--check changed the target").toBe(before);
    });
  }

  it("a ledger that is not a list: one run names it, exit 1", () => {
    const t = installedCopy("b1-all");
    writeMarker(t, { ...markerOf(t), ledger: "x" });
    const c = check(t);
    expect(c.status, c.stdout).toBe(1);
    const failText = lines(c.stdout, "FAIL").join("\n");
    expect(failText).toMatch(/malformed install ledger \(the install ledger is not a list\)/);
  });
});

// ── B2: no record → left; a verify only for a recorded path that cannot be read ─────────────────
function expectZeroBytesAndExit0(t: string, rel: string): void {
  for (const dryRun of [true, false]) {
    const before = snapshotTree(t);
    const u = uninstall(t, dryRun);
    expect(u.status, `${dryRun ? "DRY_RUN " : ""}uninstall\n${u.stdout}`).toBe(0);
    expect(lines(u.stdout, "verify"), u.stdout).toEqual([]);
    expect(snapshotTree(t), `uninstall changed the target\n${u.stdout}`).toBe(before);
    expect(namingLines(u.stdout, rel).some((l) => /^ {2}(left|skipped)\s/.test(l)), `no left or skipped line names ${rel}\n${u.stdout}`).toBe(true);
  }
}

describe("B2: uninstall asks the record before it reports a path it cannot read (brief DC-2)", () => {
  it("never installed: CLAUDE.md -> AGENTS.md is left, exit 0, zero bytes, real and DRY_RUN", () => {
    const t = fresh("b2-never-claude");
    writeFileSync(at(t, "AGENTS.md"), "# my own agents file\n");
    symlinkSync("AGENTS.md", at(t, "CLAUDE.md"));
    expectZeroBytesAndExit0(t, "CLAUDE.md");
  });

  it("never installed: .github/copilot-instructions.md -> ../AGENTS.md is left, exit 0, zero bytes, real and DRY_RUN", () => {
    const t = fresh("b2-never-copilot");
    writeFileSync(at(t, "AGENTS.md"), "# my own agents file\n");
    mkdirSync(at(t, ".github"));
    symlinkSync("../AGENTS.md", at(t, ".github/copilot-instructions.md"));
    expectZeroBytesAndExit0(t, ".github/copilot-instructions.md");
  });

  for (const rel of ["CLAUDE.md", ".github/copilot-instructions.md"]) {
    it(`installed over a linked ${rel}: install refuses it (exit 3), and uninstall then leaves it and exits 0 (no record of a block there)`, () => {
      const t = fresh("b2-installed-link");
      writeFileSync(at(t, "AGENTS.md"), "# my own agents file\n");
      if (rel.includes("/")) mkdirSync(at(t, ".github"));
      symlinkSync(rel.includes("/") ? "../AGENTS.md" : "AGENTS.md", at(t, rel));
      const i = install(t);
      expect(i.status, i.stdout).toBe(3);
      expect(Object.keys(blockRecords(markerOf(t)))).not.toContain(rel);
      const d = uninstall(t, true);
      expect(d.status, d.stdout).toBe(0);
      const u = uninstall(t);
      expect(u.status, u.stdout).toBe(0);
      expect(lines(u.stdout, "verify"), u.stdout).toEqual([]);
      expect(readFileSync(at(t, "AGENTS.md"), "utf8")).toBe("# my own agents file\n");
    });
  }

  it("guard: a recorded CLAUDE.md replaced by a link is still a verify (the record exists and the path cannot be read)", () => {
    const t = installedCopy("b2-recorded-link");
    expect(Object.keys(blockRecords(markerOf(t)))).toContain("CLAUDE.md");
    rmSync(at(t, "CLAUDE.md"));
    symlinkSync("AGENTS.md", at(t, "CLAUDE.md"));
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(3);
    expect(lines(u.stdout, "verify").some((l) => l.includes("CLAUDE.md")), u.stdout).toBe(true);
  });

  // The sibling passes: the same order held in each of them.
  it("sibling, kit files: never installed, a link at a skill path and at an adapter path are left, exit 0, zero bytes", () => {
    const t = fresh("b2-kit-link");
    writeFileSync(at(t, "mine.md"), "my own file\n");
    mkdirSync(at(t, ".claude/skills/grugops"), { recursive: true });
    mkdirSync(at(t, ".claude/agents"), { recursive: true });
    symlinkSync("../../../mine.md", at(t, ".claude/skills/grugops/SKILL.md"));
    symlinkSync("../../mine.md", at(t, ".claude/agents/grugops-orchestrator.md"));
    expectZeroBytesAndExit0(t, ".claude/skills/grugops/SKILL.md");
  });

  it("sibling, kit files: never installed, `.claude` a link to the user's directory is left, exit 0, zero bytes", () => {
    const t = fresh("b2-kit-way");
    mkdirSync(at(t, "userclaude/skills/grugops"), { recursive: true });
    writeFileSync(at(t, "userclaude/skills/grugops/SKILL.md"), "my own skill\n");
    symlinkSync("userclaude", at(t, ".claude"));
    expectZeroBytesAndExit0(t, ".claude/skills/grugops/SKILL.md");
  });

  it("sibling, runnables: never installed, a link at tools/grugops/host-protection.js is left, exit 0, zero bytes", () => {
    const t = fresh("b2-runnable-link");
    writeFileSync(at(t, "mine.js"), "// my own file\n");
    mkdirSync(at(t, "tools/grugops"), { recursive: true });
    symlinkSync("../../mine.js", at(t, "tools/grugops/host-protection.js"));
    expectZeroBytesAndExit0(t, "tools/grugops/host-protection.js");
  });

  it("sibling, runnables: never installed, `tools` a link to the user's directory is left, exit 0, zero bytes", () => {
    const t = fresh("b2-runnable-way");
    mkdirSync(at(t, "usertools/grugops"), { recursive: true });
    writeFileSync(at(t, "usertools/grugops/host-protection.js"), "// my own file\n");
    symlinkSync("usertools", at(t, "tools"));
    expectZeroBytesAndExit0(t, "tools/grugops/host-protection.js");
  });

  it("sibling, ask rules: an install that recorded no ask rule, then a link at .claude/settings.json: left, exit 0", () => {
    const t = fresh("b2-ask-link");
    mkdirSync(at(t, ".grugops"));
    writeFileSync(at(t, ".grugops/factory.config.json"), NOTIFY_CONFIG);
    const i = install(t);
    expect(i.status, i.stdout).toBe(0);
    const led = askRecord(markerOf(t)) as { added: unknown[]; createdFile: boolean };
    expect(led.added).toEqual([]);
    expect(led.createdFile).toBe(false);
    writeFileSync(at(t, "mysettings.json"), '{ "mine": true }\n');
    symlinkSync("../mysettings.json", at(t, ".claude/settings.json"));
    const d = uninstall(t, true);
    expect(d.status, d.stdout).toBe(0);
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(0);
    expect(lines(u.stdout, "verify"), u.stdout).toEqual([]);
    expect(readFileSync(at(t, "mysettings.json"), "utf8")).toBe('{ "mine": true }\n');
  });

  it("guard, gemini: never installed, a link at .gemini/settings.json is left, exit 0, zero bytes", () => {
    const t = fresh("b2-gemini-link");
    writeFileSync(at(t, "g.json"), '{ "mine": true }\n');
    mkdirSync(at(t, ".gemini"));
    symlinkSync("../g.json", at(t, ".gemini/settings.json"));
    expectZeroBytesAndExit0(t, ".gemini/settings.json");
  });

  it("guard, kit files: a recorded skill replaced by a link is still a verify", () => {
    const t = installedCopy("b2-kit-recorded-link");
    writeFileSync(at(t, "mine.md"), "my own file\n");
    rmSync(at(t, ".claude/skills/grugops-gate/SKILL.md"));
    symlinkSync("../../../mine.md", at(t, ".claude/skills/grugops-gate/SKILL.md"));
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(3);
    expect(lines(u.stdout, "verify").some((l) => pathText(l).includes("grugops-gate/SKILL.md")), u.stdout).toBe(true);
  });
});

// ── L1: the record carries the mode; "empty" means install's own emptied shape ─────────────────
/** Every file uninstall removes whole from an untouched default install, taken from the marker's one ledger. */
function removableFiles(m: Record<string, unknown>): string[] {
  const out = new Set<string>(Object.keys(fileRecords(m)));
  const ledger = m.ledger as Array<Record<string, unknown>>;
  for (const e of ledger) {
    if ((e.kind === "gemini" || e.kind === "ask-rules" || e.kind === "opencode-permission") && e.createdFile === true) out.add(e.path as string);
  }
  return [...out].sort();
}
const REMOVABLE: readonly string[] = BASE_RUN.status === 0 ? removableFiles(markerOf(BASE)) : [];
/**
 * 24 kit files, AGENTS.md, CLAUDE.md, the Copilot file, the Pi prompt template, 4 runnables, the Claude
 * settings file (and, until phase 34.1 D-12, the Gemini settings file). 33 -> 34 on 2026-10-06 (plan 34-04): `.pi/prompts/grugops.md` entered the
 * marker's removable set because install now writes the Pi prompt template unconditionally (D-17);
 * derived listing (the assertion message lists REMOVABLE) named it between the Copilot file and AGENTS.md.
 * 34 -> 36 on 2026-10-11 (plan 34.1-01, D-08, D-11): `.agents/skills/grugops/SKILL.md` and
 * `.opencode/commands/grugops.md` entered, because install writes the whole-file host entry of each chosen agent
 * and this test chooses every agent (runInstall's withAgentFlags); the derived listing names them first and beside
 * the Copilot file.
 * 36 -> 35 on 2026-10-11 (plan 34.1-03, D-12): `.gemini/settings.json` left, because install no longer creates it
 * (no gemini entry with createdFile true is written); the derived listing no longer names it. A legacy created
 * settings file is still removed by uninstall (install/uninstall-removal.test.ts, "legacy Gemini entry (D-12)").
 * 35 -> 36 on 2026-10-12 (plan 34.1-09, D-14): `opencode.json` entered, because a default install chooses OpenCode
 * and, with the kit home under this file's scratch HOME, creates opencode.json holding the OpenCode external_directory
 * rule (an opencode-permission entry with createdFile true); the derived listing names it after CLAUDE.md.
 * 36 -> 37 on 2026-10-18 (quick task 261018-hs8, Task 1): `.agents/agents/grugops-orchestrator.md` entered, because
 * install writes the launch agent of each chosen agent that has one (HostTool.launchAgent) and this test chooses every
 * agent; the derived listing names it first.
 * 37 -> 40 on 2026-10-18 (quick task 261018-hs8, Task 2): the launch agents of OpenCode, Copilot CLI and Pi
 * (`.opencode/agents/grugops-orchestrator.md`, `.github/agents/grugops-orchestrator.agent.md`,
 * `.pi/grugops-orchestrator.md`) entered, for the same reason; Antigravity CLI's joined in Task 1, and Codex CLI has none.
 * 40 -> 41 on 2026-10-18 (quick task 261018-hs8, Task 4): `tools/grugops/LICENSE` entered, because install copies the root
 * LICENSE beside the runnables (a fifth RUNNABLES row) and records it; the derived listing names it before the runnables.
 * 41 -> 44 on 2026-10-22 (plan 37-13, SPLIT-05): `tools/grugops/state-check.js`, `tools/grugops/trace-render.js` and
 * `tools/grugops/state-roll.js` entered, because install materializes the three state runnables (three more RUNNABLES
 * rows) and records each; measured by this test's printed listing.
 * 44 -> 45 on 2026-10-27, plan 37-40 (D-21, G-37-2): `tools/grugops/package.json` entered, because install copies
 * install/runnable-package.json beside the programs (a ninth RUNNABLES row) and records it; measured by this test's
 * failing run (expected 45).
 * 45 -> 46 on 2026-10-29, plan 39-05 (TIER-01): `.claude/agents/grugops-tech-lead.md` entered, because the Tech Lead
 * role renders one more adapter and install records it; measured by this test's printed listing.
 * 46 -> 47 on 2026-10-29, plan 39-06 (TIER-05): `.claude/agents/grugops-designer.md` entered, because the Designer
 * role renders one more adapter and install records it; measured by this test's printed listing (expected 47).
 * 47 -> 49 on 2026-10-29, plan 39-07 (TIER-02, D-13): `.claude/agents/grugops-software-engineer.md` left and `grugops-software-engineer-junior.md`, `-mid.md` and `-senior.md` entered, because software-engineer.md now declares three levels (one role, three adapters, no base adapter); install records each; measured by this test's
 * failing run (expected 49).
 * 49 -> 50 on 2026-11-04, plan 41-03 (RUN-05): `tools/grugops/claim.js` entered, because install materializes the host
 * queue tool (one more RUNNABLES row) and records it; measured by this test's failing run (expected 50).
 * 50 -> 51 on 2026-11-05, plan 41-09 (RUN-05, D-35): `tools/grugops/note.js` entered, because install materializes the
 * host note writer (one more RUNNABLES row) and records it; measured by this test's failing run (expected 51).
 * 51 -> 52 on 2026-11-25, plan 44-03 (UP-02, D-08): `tools/grugops/upstream.js` entered, because install materializes
 * the host upstream reader (one more RUNNABLES row) and records it; measured by this test's failing run (expected 52).
 * MOVED 52 -> 189 ON 2026-12-03 BY PLAN 47-14 (D-27): 137 files entered, the six Consultant adapters under .claude/agents/ (the base adapter and five lens adapters), the 130 committed host role sub-agent files (26 under each of .codex/agents/, .agents/agents/, .opencode/agents/, .github/agents/ and .pi/agents/), and .gitignore (plan 47-09's threads rule block, which install creates in an empty target); install records
 * each; measured by this test's failing run (expected 189).
 * 189 -> 191 on 2026-12-17, plan 49-07 (BOUND-01, RECOV-02, RECOV-03): `tools/grugops/run-bounded.js` and `tools/grugops/recover.js` entered,
 * because install materializes the bounded runner and the recovery tool (two more RUNNABLES rows) and records each;
 * measured by this test's failing run (expected 191).
 */
const REMOVABLE_COUNT = 191;

/**
 * The pointer files install created (plan 34-22, D-23, WR-10): the paths that hold both a `block` entry and a
 * `file` entry in the base install's one ledger. Uninstall removes the block from such a file first and then
 * decides the file in removeOwnedEmptyFile, which compares the record with the bytes and mode the file had
 * before the block removal. Derived from the marker, not listed; the count is asserted.
 */
function createdPointerFiles(m: Record<string, unknown>): string[] {
  const files = fileRecords(m);
  return Object.keys(blockRecords(m))
    .filter((rel) => rel in files)
    .sort();
}
const CREATED_POINTERS: readonly string[] = BASE_RUN.status === 0 ? createdPointerFiles(markerOf(BASE)) : [];
/**
 * CLAUDE.md and .github/copilot-instructions.md when this was written (plan 34-22).
 * MOVED 2 -> 3 ON 2026-12-03 BY PLAN 47-14 (D-27): `.gitignore` joined, because install creates it in an empty target
 * to hold plan 47-09's threads rule block (a block entry and a file entry at one path); measured by this test's failing
 * run (".github/copilot-instructions.md .gitignore CLAUDE.md: expected 3 to be 2").
 */
const CREATED_POINTER_COUNT = 3;

describe("L1: a mode change or a whitespace edit is a user edit, and the file is left (brief DC-2)", () => {
  it("REMOVABLE is taken from the marker, has REMOVABLE_COUNT files, and an untouched copy's uninstall removes every one", () => {
    expect(REMOVABLE.length, REMOVABLE.join("\n")).toBe(REMOVABLE_COUNT);
    const t = installedCopy("l1-untouched");
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(0);
    for (const rel of REMOVABLE) expect(existsSync(at(t, rel)), `${rel} survived an untouched uninstall\n${u.stdout}`).toBe(false);
  });

  // The one recorded-mode comparison on the stored change itself (WIN-2, plan 34-13). The read-only rows below
  // reach it through uninstall for every removable file but the two pointer files: there a read-only file stops
  // the block removal before the comparison is asked. The pointer rows (plan 34-22, D-23) reach it for those
  // two through uninstall with a writable mode change, where the host stores POSIX permission bits; on a host
  // that does not, they print their skip (WINDOWS.md row), and this direct case stays for every host.
  it("modeMatches / recordMatches: a mode the user cleared the write bits of no longer matches the recorded mode", () => {
    const d = fresh("l1-compare");
    const p = join(d, "f.md");
    const bytes = Buffer.from("install wrote this\n");
    writeFileSync(p, bytes);
    const record = fileRecord(bytes, storedMode(p));
    expect(recordedModeOf(record)).toBe(record.slice(record.indexOf(";mode=") + ";mode=".length));
    expect(modeMatches(recordedModeOf(record), storedMode(p))).toBe(true);
    expect(recordMatches(record, bytes, storedMode(p))).toEqual({ holds: true, modeChecked: true });
    const mode = userModeEdit(p);
    expect(modeMatches(recordedModeOf(record), mode)).toBe(false);
    const c = recordMatches(record, bytes, mode);
    expect(c.holds).toBe(false);
    expect("modeChanged" in c ? c.modeChanged : undefined).toMatch(/^its file mode is [0-7]{4}, not the [0-7]{4} install wrote$/);
    // A record with no mode compares the bytes only; a malformed mode suffix never matches (fail closed).
    expect(recordedModeOf(record.slice(0, record.indexOf(";mode=")))).toBeUndefined();
    expect(modeMatches(undefined, mode)).toBe(true);
    expect(modeMatches(recordedModeOf(`${record.slice(0, record.indexOf(";mode="))};mode=x`), mode)).toBe(false);
  });

  it("the pointer files install created are taken from the marker (a block entry and a file entry at one path) and are CREATED_POINTER_COUNT", () => {
    expect(CREATED_POINTERS.length, CREATED_POINTERS.join("\n")).toBe(CREATED_POINTER_COUNT);
    for (const rel of CREATED_POINTERS) expect(REMOVABLE, `${rel} is a created pointer file but not removable`).toContain(rel);
  });

  // WR-10 (plan 34-22, D-23): a WRITABLE mode change to a pointer file install created. The block removal writes
  // the file (its mode kept), the file is blank after it, and removeOwnedEmptyFile compares the record with the
  // bytes and mode read before the removal: the mode differs, so the file is the user's and is left, blank, with
  // the user's mode. The change must keep the owner write bit, so it is a POSIX permission bit beyond read-only
  // (the other-read bit is toggled); a host that cannot store one asks the measured capability and the case is
  // reported skipped with W50-T246 (plan 50-13, D-05): ctx.skip with the remainder row. windows-latest showed the
  // capability absent in ci 51058299991 (job 157647743100), where each case printed the row and returned, so the
  // JSON report counted it passed (WINDOWS.md row 321). No mode is a literal: both are read back and rendered with
  // modeText.
  for (const rel of CREATED_POINTERS) {
    it(`${rel} (a pointer file install created): a writable chmod-only edit reaches the recorded-mode comparison; the file stays blank with the user's mode, exit 0`, (ctx) => {
      const absent = hostCapabilityOrSkip("POSIX permission bits beyond read-only", `install/record-truth.test.ts: L1 pointer ${rel}`);
      if (absent !== null) {
        ctx.skip(`W50-T246: ${skipLine(absent, `this L1 pointer ${rel} case on a host that stores POSIX permission bits (a POSIX CI leg); the direct modeMatches / recordMatches case still runs here`)}`);
      }
      const t = installedCopy("l1-pointer-mode");
      const p = at(t, rel);
      const before = storedMode(p);
      chmodSync(p, before ^ 0o004); // mode-census: posix-bits
      const edited = storedMode(p);
      expect(edited, `${rel}: the host stored no mode change`).not.toBe(before);
      expect((edited & 0o200) !== 0, `${rel}: the edited mode ${modeText(edited)} lost the owner write bit, so the block removal could not write`).toBe(true);
      const u = uninstall(t);
      expect(u.status, `${rel}: uninstall did not exit 0 (a 3 means the block removal did not write; read the verify line)\n${u.stdout}`).toBe(0);
      expect(existsSync(p), `${rel} was removed although the user changed its mode\n${u.stdout}`).toBe(true);
      expect(readFileSync(p, "utf8"), `${rel} is not blank after the block removal`).toMatch(/^[ \t\r\n]*$/);
      expect(storedMode(p), `${rel} lost the user's mode`).toBe(edited);
      const named = lines(u.stdout, "left").filter((l) => pathText(l).includes(rel));
      const want = `its file mode is ${modeText(edited)}, not the ${modeText(before)} install wrote`;
      expect(
        named.some((l) => l.includes(want)),
        `${rel}: no left line carries "${want}"\n${u.stdout}`,
      ).toBe(true);
    }, 30_000);
  }

  for (const rel of REMOVABLE) {
    it(`${rel}: a chmod-only edit survives uninstall (the file stays, with the user's mode)`, () => {
      const t = installedCopy("l1-mode");
      const p = at(t, rel);
      // A mode change every platform stores (WIN-2, run 37521787426): the write bits cleared. A read-only
      // created settings file may make uninstall's in-place edit fail; exit 3 is accepted for that, and the
      // file must still be there with the user's mode.
      const mode = userModeEdit(p);
      const u = uninstall(t);
      expect([0, 3], u.stdout).toContain(u.status);
      expect(existsSync(p), `${rel} was removed after a mode change\n${u.stdout}`).toBe(true);
      expect(storedMode(p), `${rel} lost the user's mode`).toBe(mode);
    }, 30_000);
  }

  for (const rel of [".claude/settings.json", ".gemini/settings.json", "opencode.json"]) {
    for (const [name, change] of [
      ["an extra final newline", (s: string): string => `${s}\n`],
      ["CRLF line ends", (s: string): string => s.replace(/\n/g, "\r\n")],
    ] as const) {
      it(`${rel} (created by install): ${name} is a user edit, and the file is left`, () => {
        const t = installedCopy("l1-ws");
        // Phase 34.1 D-12: the Gemini settings file is one an earlier install created, planted with its entry.
        if (rel === ".gemini/settings.json") plantLegacyGemini(t, "created");
        const p = at(t, rel);
        writeFileSync(p, change(readFileSync(p, "utf8")));
        const u = uninstall(t);
        expect([0, 3], u.stdout).toContain(u.status);
        expect(existsSync(p), `${rel} was deleted as empty after a whitespace-only edit\n${u.stdout}`).toBe(true);
      });
    }
  }

  it("a record written without a mode (before the mode was recorded) compares the bytes only, removes the untouched file, and says so", () => {
    const t = installedCopy("l1-old-record");
    const strip = (v: unknown): unknown => (typeof v === "string" ? v.replace(/;mode=[0-7]+$/, "") : v);
    const m = withLedger(markerOf(t), (l) => {
      for (const e of l) {
        if (e.kind === "file") e.content = strip(e.content);
        if (e.kind === "gemini" && typeof e.fileContent === "string") e.fileContent = strip(e.fileContent);
        if (e.kind === "ask-rules" || e.kind === "opencode-permission") delete e.fileMode;
      }
    });
    writeMarker(t, m);
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(0);
    expect(existsSync(at(t, "tools/grugops/host-protection.js"))).toBe(false);
    const line = namingLines(u.stdout, "tools/grugops/host-protection.js").find((l) => /^ {2}removed\s/.test(l)) ?? "";
    expect(line, u.stdout).toMatch(/no file mode|without a file mode|mode was not recorded/);
  });
});

// ── L2: the DRY_RUN seed preview reads the seed the real run would copy ─────────────────────────
function seedFiles(root: string, base = ""): string[] {
  const out: string[] = [];
  for (const e of readdirSync(join(root, base), { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...seedFiles(root, rel));
    else if (e.isFile()) out.push(rel);
  }
  return out.sort();
}

describe("L2: a first DRY_RUN install (no kit home yet) previews the seed the real run writes", () => {
  it("every seed file is previewed `would-add` and then `created` by the real run; no 'no seed subtree' line", () => {
    const seed = seedFiles(join(REPO_ROOT, "agent-factory", "seed"));
    expect(seed.length).toBeGreaterThan(0);
    const home = fresh("l2-home");
    const kitHome = join(home, ".grugops");
    const t = fresh("l2-target");
    const d = install(t, [], true, kitHome, home);
    expect(existsSync(kitHome), "DRY_RUN created the kit home").toBe(false);
    expect(d.stdout).not.toMatch(/no seed subtree/);
    const would = new Set(lines(d.stdout, "would-add").map((l) => l.trim().split(/\s+/)[1]));
    const r = install(t, [], false, kitHome, home);
    const created = new Set(lines(r.stdout, "created").map((l) => l.trim().split(/\s+/)[1]));
    for (const rel of seed) {
      expect(created.has(rel), `the real run did not create ${rel}\n${r.stdout}`).toBe(true);
      expect(would.has(rel), `the DRY_RUN preview did not name ${rel}\n${d.stdout}`).toBe(true);
    }
  });
});

// ── L3: wording asserts only what the run proved ────────────────────────────────────────────────
const STAMP = "2026-01-01T00-00-00.000Z";
const BACKUPS = [`.claude/agents/notes.md.grugops-edited-${STAMP}`, `.claude/agents/notes.md.grugops-edited-${STAMP}.incomplete`];
function expectHonestBackupLines(stdout: string): void {
  for (const rel of BACKUPS) {
    const ls = namingLines(stdout, rel.split("/").pop()!);
    expect(ls.length, `no line names ${rel}\n${stdout}`).toBeGreaterThan(0);
    for (const l of ls) {
      expect(l, "a line claims install made a file nothing records").not.toMatch(/a backup install made|incomplete copy install could not finish/);
      expect(l, "a line tells the user to remove a file nothing records install made").not.toMatch(/remove it by hand/);
      expect(l).toMatch(/^ {2}left\s/);
      expect(l).toMatch(/name matches/);
    }
  }
}

describe("L3: uninstall's wording asserts only what the run proved", () => {
  it("no marker: a user's files named like install's backups are left, never called install's, and the user is not told to remove them", () => {
    const t = fresh("l3-nomarker");
    mkdirSync(at(t, ".claude/agents"), { recursive: true });
    for (const rel of BACKUPS) writeFileSync(at(t, rel), "the user's own notes\n");
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(0);
    expectHonestBackupLines(u.stdout);
    for (const rel of BACKUPS) expect(existsSync(at(t, rel))).toBe(true);
  });

  it("with a marker: the same files are still not claimed (install records no backup)", () => {
    const t = installedCopy("l3-marker");
    for (const rel of BACKUPS) writeFileSync(at(t, rel), "the user's own notes\n");
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(0);
    expectHonestBackupLines(u.stdout);
  });

  it("an install ledger with no kit-false file entries: a differing runnable and AGENTS.md are said to differ from this kit version, not to be the user's", () => {
    const t = installedCopy("l3-kitversion");
    writeMarker(t, withLedger(markerOf(t), (l) => l.filter((e) => !(e.kind === "file" && e.kit === false))));
    writeFileSync(at(t, "tools/grugops/host-protection.js"), readFileSync(at(t, "tools/grugops/host-protection.js"), "utf8") + "// earlier version\n");
    writeFileSync(at(t, "AGENTS.md"), readFileSync(at(t, "AGENTS.md"), "utf8") + "earlier version\n");
    const u = uninstall(t);
    const run = namingLines(u.stdout, "tools/grugops/host-protection.js").join("\n");
    expect(run, u.stdout).not.toMatch(/user-modified/);
    expect(run, u.stdout).toMatch(/differs from this kit version's file/);
    const agents = namingLines(u.stdout, "AGENTS.md").filter((l) => !pathText(l).includes("tools/")).join("\n");
    expect(agents, u.stdout).not.toMatch(/user-owned or modified/);
    expect(agents, u.stdout).toMatch(/differs from this kit version's/);
  });

  // Quick task 261019-mq1 (261018-hs8 review IN-06): a file at a path no earlier grugops version wrote (Pi's launch
  // file) that the record does not list and that differs from the kit's. The left line states what the run saw (it
  // differs) and that the run cannot tell who wrote it; it guesses neither an earlier grugops version nor the user.
  it("an unrecorded launch file that differs from the kit's: the left line says the run cannot tell who wrote it, and guesses neither grugops nor the user", () => {
    const t = installedCopy("l3-launch");
    writeMarker(t, withLedger(markerOf(t), (l) => l.filter((e) => e.path !== PI_LAUNCH_REL)));
    const mine = "the user's own Pi notes\n";
    writeFileSync(at(t, PI_LAUNCH_REL), mine);
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(0);
    const left = namingLines(u.stdout, PI_LAUNCH_REL).filter((l) => /^ {2}left\s/.test(l));
    expect(left.length, u.stdout).toBeGreaterThan(0);
    const said = left.join("\n");
    expect(said, u.stdout).toMatch(/differs from this kit version's file/);
    expect(said, u.stdout).toContain("nothing this run read shows who wrote it");
    expect(said, u.stdout).not.toMatch(/earlier grugops version/);
    expect(said, u.stdout).not.toMatch(/user-modified|user-owned/);
    expect(readFileSync(at(t, PI_LAUNCH_REL), "utf8")).toBe(mine);
  });
});

// ── L4: a value-taking flag with no value is bad usage (exit 2) ─────────────────────────────────
// The value-taking flags: `--target` is the only one in either binary (install.ts and uninstall.ts
// argument loops); every other flag is a boolean.
describe("L4: `--target` with no value is bad usage in both binaries (exit 2), never the current directory", () => {
  const CASES: ReadonlyArray<readonly [string, readonly string[]]> = [
    ["install.js", ["--target"]],
    ["install.js", ["--target="]],
    ["install.js", ["--target", "--yes"]],
    ["install.js", ["--yes", "--target"]],
    ["uninstall.js", ["--target"]],
    ["uninstall.js", ["--target="]],
    ["uninstall.js", ["--target", "--allow-self"]],
  ];
  for (const [bin, args] of CASES) {
    it(`${bin} ${args.join(" ")}: exit 2 with a usage line, nothing written`, () => {
      const cwd = fresh("l4-cwd");
      const envTarget = fresh("l4-env");
      const l4Home = fresh("l4-h");
      const env: NodeJS.ProcessEnv = { ...process.env, GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: join(fresh("l4-home"), ".grugops"), HOME: l4Home, USERPROFILE: l4Home, TARGET: envTarget, DRY_RUN: "1" };
      const before = snapshotTree(cwd) + snapshotTree(envTarget);
      // agent-flag-census: every CASES row is a `--target` with no value, which exits 2 in the argument loop of both binaries
      const r = spawnSync(process.execPath, [bin === "install.js" ? INSTALL_JS : UNINSTALL_JS, ...args], { cwd, env, encoding: "utf8", timeout: 60_000, input: "" });
      expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(2);
      expect(r.stderr).toMatch(/--target/);
      expect(r.stderr).toMatch(/usage/i);
      expect(snapshotTree(cwd) + snapshotTree(envTarget)).toBe(before);
    });
  }
});

// ── D-30 (phase 34.1 gap round 1, DI-06, brief CLEAN-1 and 33.1 DC-2) ─────────────────────────────────────────────────
// A CLAUDE.md or Copilot file install created, whose grugops block the user already removed, used to stay blank with no
// line naming it: the file rule deletes a pointer file only from the bytes read before THIS run's block removal, and
// there are none when the block is already gone. It is still never deleted; it is named on a `left` line with a by-hand
// remedy, its entry is held, so the agent that owns it stays recorded (D-29), and deleting the file and running the
// command the run printed finishes the reversal. A file with the user's lines, and a file install did not create, get
// no line from this arm. Every expected command is built with agentCommand and agentFlag.
describe("D-30 (DI-06): a blank pointer file install created, whose block the user removed, is named and kept", () => {
  const CLAUDE = HOST_TOOLS.find((h) => h.id === "claude")!;
  const COPILOT = HOST_TOOLS.find((h) => h.id === "copilot")!;
  const [CLAUDE_MD, COPILOT_MD] = BLOCK_RELS;
  /** The `left` lines whose message starts with `rel` (the file, not its block label). */
  const leftFor = (stdout: string, rel: string): string[] => lines(stdout, "left").filter((l) => pathText(l).replace(/^ {2}left\s+/, "").startsWith(`${rel} (`));
  const expectNamedAndKept = (line: string | undefined, out: string): void => {
    expect(line, out).toBeDefined();
    for (const want of ["install created it", "its grugops block is no longer in it", "it is blank", "it was not removed", "delete it by hand"]) {
      expect(line!, `the left line does not say "${want}"`).toContain(want);
    }
  };
  const ledgerHas = (t: string, rel: string, kind: string): boolean =>
    ((markerOf(t).ledger as Array<Record<string, unknown>>) ?? []).some((e) => e.path === rel && e.kind === kind);
  const markerPresent = (t: string): boolean => existsSync(at(t, MARKER_REL));

  it("(a) CLAUDE.md made blank: one `left` line names it, it is kept byte for byte, Claude Code stays recorded, and the printed flag-less command finishes once it is deleted", () => {
    const t = fresh("d30-a");
    expect(install(t, [agentFlag(CLAUDE)]).status).toBe(0);
    expect(ledgerHas(t, CLAUDE_MD, "file"), "install did not record creating CLAUDE.md").toBe(true);
    writeFileSync(at(t, CLAUDE_MD), "\n");
    const before = readFileSync(at(t, CLAUDE_MD));
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(0);
    const named = leftFor(u.stdout, CLAUDE_MD);
    expect(named.length, u.stdout).toBe(1);
    expectNamedAndKept(named[0], u.stdout);
    expect(readFileSync(at(t, CLAUDE_MD)).equals(before), "CLAUDE.md changed").toBe(true);
    expect(markerPresent(t), "the marker was removed while CLAUDE.md is held").toBe(true);
    expect(markerOf(t).agents).toEqual([CLAUDE.id]);
    expect(ledgerHas(t, CLAUDE_MD, "file"), "the CLAUDE.md file entry left the ledger").toBe(true);
    const finish = agentCommand("uninstall.js", printedTarget(t), [], commandContextFor({ grugopsHome: KIT_HOME }));
    expect(u.stdout).toContain(`\`${finish}\``);
    expect(printedCommand(u.stdout)).toBe(finish);
    // Builder-independent (plan 34.1-47): the assignments are the stated ones (statedWords), then `node` and the
    // absolute uninstall.js.
    const inv = printedInvocation(printedCommand(u.stdout));
    expect(statedSpelling(inv.assigned), "the uninstall command's assignments are not the stated ones").toEqual(statedWords("uninstall.js", { kitHome: KIT_HOME, home: HOME }));
    expect(pathText(inv.words.slice(0, 2).join(" ")), "the uninstall script is not named by its absolute path").toBe(`node ${pathText(UNINSTALL_JS)}`);
    rmSync(at(t, CLAUDE_MD));
    const f = runPrintedCommand(u.stdout, { home: HOME, timeoutMs: 120_000 });
    expect(pathText(f.premise.grugopsHome), "premise: the child's kit home is the stated one").toBe(
      statedKitHome("uninstall.js", { kitHome: KIT_HOME, home: HOME }),
    );
    expect(f.status, f.stdout + f.stderr).toBe(0);
    expect(markerPresent(t), `the marker is still there after the printed command\n${f.stdout}`).toBe(false);
  }, 60_000);

  it("(b) the Copilot file made blank, then uninstall --copilot: a `left` line names it, both agents stay recorded, and the printed Copilot command finishes once it is deleted", () => {
    const t = fresh("d30-b");
    expect(install(t, [agentFlag(CLAUDE), agentFlag(COPILOT)]).status).toBe(0);
    expect(ledgerHas(t, COPILOT_MD, "file"), "install did not record creating the Copilot file").toBe(true);
    writeFileSync(at(t, COPILOT_MD), "");
    const u = runUninstall(t, KIT_HOME, { home: HOME, timeoutMs: 120_000 }, [agentFlag(COPILOT)]);
    expect(u.status, u.stdout).toBe(0);
    const named = leftFor(u.stdout, COPILOT_MD);
    expect(named.length, u.stdout).toBe(1);
    expectNamedAndKept(named[0], u.stdout);
    expect(readFileSync(at(t, COPILOT_MD), "utf8")).toBe("");
    expect(markerOf(t).agents).toEqual([CLAUDE.id, COPILOT.id]);
    const finish = agentCommand("uninstall.js", printedTarget(t), [COPILOT], commandContextFor({ grugopsHome: KIT_HOME }));
    expect(u.stdout).toContain(`\`${finish}\``);
    expect(printedCommand(u.stdout)).toBe(finish);
    // Builder-independent (plan 34.1-47): the assignments are the stated ones (statedWords), then `node` and the
    // absolute uninstall.js.
    const inv = printedInvocation(printedCommand(u.stdout));
    expect(statedSpelling(inv.assigned), "the uninstall command's assignments are not the stated ones").toEqual(statedWords("uninstall.js", { kitHome: KIT_HOME, home: HOME }));
    expect(pathText(inv.words.slice(0, 2).join(" ")), "the uninstall script is not named by its absolute path").toBe(`node ${pathText(UNINSTALL_JS)}`);
    rmSync(at(t, COPILOT_MD));
    const f = runPrintedCommand(u.stdout, { home: HOME, timeoutMs: 120_000 });
    expect(pathText(f.premise.grugopsHome), "premise: the child's kit home is the stated one").toBe(
      statedKitHome("uninstall.js", { kitHome: KIT_HOME, home: HOME }),
    );
    expect(f.status, f.stdout + f.stderr).toBe(0);
    expect(markerOf(t).agents).toEqual([CLAUDE.id]);
  }, 60_000);

  it("(c) CLAUDE.md holding the user's lines and no block: no `left` line names it, it is byte-identical, and the marker is removed", () => {
    const t = fresh("d30-c");
    expect(install(t, [agentFlag(CLAUDE)]).status).toBe(0);
    writeFileSync(at(t, CLAUDE_MD), "my notes\n");
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(0);
    expect(leftFor(u.stdout, CLAUDE_MD), u.stdout).toEqual([]);
    expect(readFileSync(at(t, CLAUDE_MD), "utf8")).toBe("my notes\n");
    expect(markerPresent(t), u.stdout).toBe(false);
  }, 60_000);

  it("(d) a CLAUDE.md the user had (empty), block appended by install and removed by the user: no `file` entry, no line from the new arm, file unchanged", () => {
    const t = fresh("d30-d");
    writeFileSync(at(t, CLAUDE_MD), "");
    expect(install(t, [agentFlag(CLAUDE)]).status).toBe(0);
    expect(ledgerHas(t, CLAUDE_MD, "block"), "install recorded no block in the user's CLAUDE.md").toBe(true);
    expect(ledgerHas(t, CLAUDE_MD, "file"), "install recorded creating a CLAUDE.md the user had").toBe(false);
    writeFileSync(at(t, CLAUDE_MD), "");
    const u = uninstall(t);
    expect(u.status, u.stdout).toBe(0);
    expect(leftFor(u.stdout, CLAUDE_MD), u.stdout).toEqual([]);
    expect(u.stdout).not.toContain("its grugops block is no longer in it");
    expect(readFileSync(at(t, CLAUDE_MD), "utf8")).toBe("");
  }, 60_000);

  it("(e) DRY_RUN of (a): zero bytes change, and the same `left` line is printed as by the real run", () => {
    const t = fresh("d30-e");
    expect(install(t, [agentFlag(CLAUDE)]).status).toBe(0);
    writeFileSync(at(t, CLAUDE_MD), "\n");
    const before = snapshotTree(t);
    const dry = uninstall(t, true);
    expect(dry.status, dry.stdout).toBe(0);
    expect(snapshotTree(t), "a DRY_RUN uninstall changed the target").toBe(before);
    const dryNamed = leftFor(dry.stdout, CLAUDE_MD);
    expect(dryNamed.length, dry.stdout).toBe(1);
    expectNamedAndKept(dryNamed[0], dry.stdout);
    const real = uninstall(t);
    expect(real.status, real.stdout).toBe(0);
    expect(leftFor(real.stdout, CLAUDE_MD)).toEqual(dryNamed);
  }, 60_000);
});
