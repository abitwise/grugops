// host-entries.test.ts — the install side of every whole-file host entry (phase 34.1, plan 34.1-01; D-08, D-09,
// D-11, D-20, D-21; T-34-13).
//
// WHAT IS UNDER TEST. A scripted install copies each non-Claude whole-file entry (the agent skill Codex CLI reads,
// `.agents/skills/grugops/SKILL.md`; the OpenCode command; the Pi prompt template) from the committed generated file
// in the kit source (GRUGOPS_SRC), records it in the install ledger as a kit-false `file` entry, and uninstall
// removes it through the ledger walk. `--check` names each kind's entry as a route carrier, and gives each launch
// agent its own line (D-06).
//
// THE ENTRY SET IS DERIVED, NEVER TYPED. ENTRY_RELS is the generator's own renderedEntryRels()
// (scripts/generate-host-entries.ts): the ROUTE_POINTERS path of every adapter kind it renders, then each registry
// row's launch agent (quick task 261018-hs8), with its count asserted; every other ROUTE_POINTERS path is checked to be
// a sentinel-block carrier on disk after an install, so the two sides cannot drift apart silently.
//
// Drives the COMMITTED install/install.js and uninstall.js (npm run build first). Every target and kit home
// (GRUGOPS_HOME) is a scratch directory under one per-file root, removed in afterAll.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect, afterAll } from "vitest";
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { HOST_TOOLS, HOST_TOOL_COUNT, ROUTE_POINTERS, KIT_ROUTE, AGENT_SKILL_REL, ANTIGRAVITY_AGENT_REL, agentFlag, launchSession, type HostTool } from "./host-tools.js";
import { renderedEntryRels } from "../scripts/generate-host-entries.js";
import { LEGACY_ADAPTER_KINDS, contentRecord, fileRecord } from "./install-marker.js";
import { INSTALL_JS, MARKER_REL, PI_SUBAGENTS_DECLARATION, REPO_ROOT, hostSetSource, pathText, runInstall, runPrintedCommand, runUninstall, snapshotTree, spawnBin, type Run } from "./installer-paths.test-support.js";
import { srcHostSubagentFiles } from "./kit-source.js";
import { stageShapeOrSkip, skipLine } from "../scripts/check-platform-shapes.js";
import { fileRecords, markerLedger, readMarkerObject, withLedger, withoutAgentsField } from "./ledger.test-support.js";
import { BOARD_REL } from "./state-layout.js";

const ROOT = mkdtempSync(join(tmpdir(), "ghentries-"));
afterAll(() => rmSync(ROOT, { recursive: true, force: true }));

let n = 0;
/** A fresh scratch row: an empty git repository and a separate kit home, both under ROOT. */
function scratchRow(): { target: string; kitHome: string } {
  const dir = join(ROOT, `r${n++}`);
  const target = join(dir, "t");
  const kitHome = join(dir, "kit");
  mkdirSync(target, { recursive: true });
  spawnSync("git", ["init", "-q", target], { encoding: "utf8" });
  return { target, kitHome };
}

const at = (root: string, rel: string): string => join(root, ...rel.split("/"));
const check = (target: string, kitHome: string): Run => spawnBin(INSTALL_JS, ["--check"], target, kitHome);
const lines = (out: string): string[] => out.split("\n");

/** Every whole-file entry the generator renders, as the registry places it: the generator's own list. */
const ENTRY_RELS: readonly string[] = renderedEntryRels();
/** The pinned count of ENTRY_RELS: it moves only with a reason. Plan 34.1-01: the agent skill (Codex CLI), the Pi
 *  prompt template and the OpenCode command. 3 -> 4 on 2026-10-18 (quick task 261018-hs8, Task 1): the first launch
 *  agent, `.agents/agents/grugops-orchestrator.md` (Antigravity CLI's). 4 -> 7 on 2026-10-18 (quick task 261018-hs8,
 *  Task 2): the launch agents of OpenCode, Copilot CLI and Pi. */
const ENTRY_COUNT = 7;
/** The carriers a default session of registry row `h` reads, from the registry data: entry files, then its kind's
 *  pointers. Its launch agent is not one (D-06, quick task 261018-hs8): only a session started with it reads it. */
const readsOf = (h: (typeof HOST_TOOLS)[number]): string[] => [...h.entryFiles, ...ROUTE_POINTERS[h.adapter]];
/** The doctor's own line for a launch file (D-06): `launch file <rel> …`, whatever its label. */
const launchLinesFor = (stdout: string, rel: string): string[] => lines(stdout).filter((l) => /^ {2}\S+\s+launch file /.test(l) && l.includes(`launch file ${rel} `));

describe("host entries: a scripted install gives Codex CLI its skill entry (plan 34.1-01, D-08, D-20)", () => {
  it(`the derived entry set has ${ENTRY_COUNT} path(s) and includes AGENT_SKILL_REL`, () => {
    expect(ENTRY_RELS.length, ENTRY_RELS.join(", ")).toBe(ENTRY_COUNT);
    expect(ENTRY_RELS).toContain(AGENT_SKILL_REL);
    for (const rel of ENTRY_RELS) expect(rel.startsWith(".gemini/"), rel).toBe(false);
  });

  it("tracer: install writes the committed bytes, records a kit-false file entry, --check names the carrier and Codex's reach line, uninstall removes it and the directories install made", () => {
    const { target, kitHome } = scratchRow();
    const r = runInstall(target, kitHome);
    expect(r.status, r.stdout + r.stderr).toBe(0);

    const file = at(target, AGENT_SKILL_REL);
    expect(lstatSync(file).isFile(), "the skill entry is a regular file").toBe(true);
    const committed = readFileSync(at(REPO_ROOT, AGENT_SKILL_REL));
    expect(readFileSync(file).equals(committed), "the installed bytes equal the committed generated file").toBe(true);
    expect(committed.toString("utf8")).toContain(KIT_ROUTE);
    expect(contentRecord(readFileSync(file)), "premise: the installed bytes hash like the committed file").toBe(contentRecord(committed));

    const marker = readMarkerObject(target);
    const own = fileRecords(marker, false);
    // The record is install-marker.ts fileRecord of the bytes written and the mode the file has now (writtenFileRecord).
    expect(own[AGENT_SKILL_REL], `the ledger has no kit-false file entry for ${AGENT_SKILL_REL}`).toBe(fileRecord(committed, lstatSync(file).mode));
    expect(fileRecords(marker, true)[AGENT_SKILL_REL], "the entry is not recorded as a kit file").toBeUndefined();

    expect(existsSync(at(target, ".gemini/skills/grugops/SKILL.md")), ".gemini/skills/grugops/SKILL.md is never written (D-20)").toBe(false);

    const c = check(target, kitHome);
    expect(c.status, c.stdout + c.stderr).toBe(0);
    expect(
      lines(c.stdout).some((l) => /^ {2}ok\s/.test(l) && l.includes(`kit route carried by ${AGENT_SKILL_REL} (read by `)),
      c.stdout,
    ).toBe(true);
    const codex = HOST_TOOLS.filter((h) => ROUTE_POINTERS[h.adapter].includes(AGENT_SKILL_REL));
    expect(codex.length, "premise: some registry host has the agent-skill entry").toBeGreaterThan(0);
    for (const h of codex) {
      const reach = lines(c.stdout).filter((l) => /^ {2}reach\s/.test(l) && l.includes(`${h.name}: `));
      expect(reach.length, c.stdout).toBe(1);
      expect(reach[0], c.stdout).toContain(`reaches the Orchestrator through`);
      expect(reach[0], c.stdout).toContain(AGENT_SKILL_REL);
    }

    const u = runUninstall(target, kitHome);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(existsSync(file), u.stdout).toBe(false);
    for (const d of [".agents/skills/grugops", ".agents/skills", ".agents"]) expect(existsSync(at(target, d)), `${d} left after uninstall`).toBe(false);
  });
});

// ── ONE AGENT, ONE ENTRY (plan 34.1-08, D-06, D-10) ─────────────────────────────────────────────────────────────────
// `install.js --codex` into an empty repository: the shared footprint (AGENTS.md, tools/grugops/, the marker, the seeded
// state) and Codex CLI's one entry, and nothing for any other agent. The class test over every registry row is in
// install/installer-write-set.test.ts ("every agent writes only its own footprint and the shared files").
describe("host entries: a single-agent install writes the shared files and that agent's entry only (plan 34.1-08, D-06, D-10)", () => {
  it("tracer: --codex into an empty repository writes AGENTS.md, tools/grugops/, the marker, the seeded state and the agent skill; nothing under .claude/, .github/, .pi/ or .opencode/, no CLAUDE.md; the marker records agents [codex]", () => {
    const { target, kitHome } = scratchRow();
    const codex = HOST_TOOLS.find((h) => h.id === "codex");
    expect(codex, "premise: the registry has a codex row").toBeDefined();
    const r = runInstall(target, kitHome, [agentFlag(codex!)]);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    // The shared footprint (D-06).
    for (const rel of ["AGENTS.md", MARKER_REL, ".grugops/factory.config.json", BOARD_REL, "memory-bank/00-index.md"]) {
      expect(lstatSync(at(target, rel)).isFile(), `${rel} was not written`).toBe(true);
    }
    expect(lstatSync(at(target, "tools/grugops")).isDirectory(), "tools/grugops/ was not written").toBe(true);
    // Codex CLI's one entry.
    expect(readFileSync(at(target, AGENT_SKILL_REL)).equals(readFileSync(at(REPO_ROOT, AGENT_SKILL_REL))), AGENT_SKILL_REL).toBe(true);
    // Nothing for any other agent (D-10: no .claude/ path at all when Claude Code is not chosen).
    for (const rel of [".claude", "CLAUDE.md", ".github", ".pi", ".opencode", "opencode.json"]) {
      expect(existsSync(at(target, rel)), `${rel} was written by an install that chose only Codex CLI`).toBe(false);
    }
    expect(readMarkerObject(target).agents).toEqual(["codex"]);
  });

  // D-07 (plan 34.1-10, VERDICT-1): the doctor speaks only for the agents installed here. The carriers it must not
  // report are derived: every route carrier (entry files and pointers over HOST_TOOLS) that Codex CLI does not read.
  it("tracer: --codex, then --check: exactly one reach line, for Codex CLI, through AGENTS.md and the agent skill; no carrier line for a file Codex CLI does not read", () => {
    const { target, kitHome } = scratchRow();
    const codex = HOST_TOOLS.find((h) => h.id === "codex");
    expect(codex, "premise: the registry has a codex row").toBeDefined();
    const r = runInstall(target, kitHome, [agentFlag(codex!)]);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const c = check(target, kitHome);
    const reach = lines(c.stdout).filter((l) => /^ {2}reach\s/.test(l));
    expect(reach.length, c.stdout).toBe(1);
    expect(reach[0], c.stdout).toContain(`${codex!.name}: reaches the Orchestrator through AGENTS.md, ${AGENT_SKILL_REL}`);
    const codexReads = new Set(readsOf(codex!));
    const others = [...new Set(HOST_TOOLS.flatMap(readsOf))].filter((rel) => !codexReads.has(rel));
    expect(others.length, "premise: some route carrier is not Codex CLI's").toBeGreaterThan(0);
    for (const rel of ["CLAUDE.md", ".github/copilot-instructions.md"]) expect(others, `premise: ${rel} is a carrier Codex CLI does not read`).toContain(rel);
    for (const rel of others) {
      const named = lines(c.stdout).filter((l) => /^ {2}\S+\s+kit route/.test(l) && (l.includes(`kit route: ${rel} `) || l.includes(`kit route missing from ${rel} `) || l.includes(`kit route carried by ${rel} `)));
      expect(named, `${rel} is reported by --check after a Codex-only install\n${c.stdout}`).toEqual([]);
    }
    // No launch file is Codex CLI's, so a Codex-only install gives none a line (D-06: the doctor's launch lines are
    // for the installed agents' launch files only).
    for (const h of HOST_TOOLS.filter((x) => x.launchAgent !== null)) {
      expect(launchLinesFor(c.stdout, h.launchAgent!), `${h.launchAgent} is reported after a Codex-only install\n${c.stdout}`).toEqual([]);
    }
  });

  // Quick task 261018-hs8 (the tracer, D-03, D-05): Antigravity CLI's launch agent through install, `--check` and
  // uninstall, beside the skill it shares with Codex CLI.
  it("tracer: --codex --antigravity writes the launch agent's committed bytes as a kit-false file entry, --check gives it its own ok line for a session started with Antigravity CLI's launch form (not a route carrier, D-06), and a flag-less uninstall removes it", () => {
    const { target, kitHome } = scratchRow();
    const rows = ["codex", "antigravity"].map((id) => HOST_TOOLS.find((h) => h.id === id));
    expect(rows.every((h) => h !== undefined), "premise: the registry has codex and antigravity rows").toBe(true);
    const agy = rows[1]!;
    expect(agy.launchAgent, "premise: Antigravity CLI's launch agent").toBe(ANTIGRAVITY_AGENT_REL);
    const r = runInstall(target, kitHome, rows.map((h) => agentFlag(h!)));
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const file = at(target, ANTIGRAVITY_AGENT_REL);
    const committed = readFileSync(at(REPO_ROOT, ANTIGRAVITY_AGENT_REL));
    expect(lstatSync(file).isFile(), "the launch agent is a regular file").toBe(true);
    expect(readFileSync(file).equals(committed), "the installed bytes equal the committed generated file").toBe(true);
    expect(reports(r.stdout, "created", ANTIGRAVITY_AGENT_REL), r.stdout).toBe(true);
    // Quick task 261019-mq1 (261018-hs8 review IN-05): the noun comes from the test's literal map, never the registry.
    expect(r.stdout, "the created line names it Antigravity CLI's launch agent").toContain(`${ANTIGRAVITY_AGENT_REL} (${agy.name} ${LAUNCH_NOUN_CAUTION[agy.id][0]})`);
    const marker = readMarkerObject(target);
    expect(fileRecords(marker, false)[ANTIGRAVITY_AGENT_REL], r.stdout).toBe(fileRecord(committed, lstatSync(file).mode));
    expect(fileRecords(marker, true)[ANTIGRAVITY_AGENT_REL], "the entry is not recorded as a kit file").toBeUndefined();
    expect(ledgerEntriesFor(target, ".agents/agents").map((e) => (e as Record<string, unknown>).kind), "the directory install made").toEqual(["dir"]);

    const c = check(target, kitHome);
    expect(c.status, c.stdout + c.stderr).toBe(0);
    const launch = launchLinesFor(c.stdout, ANTIGRAVITY_AGENT_REL);
    expect(launch.length, c.stdout).toBe(1);
    expect(launch[0].startsWith("  ok"), c.stdout).toBe(true);
    const agySession = launchSession(agy);
    expect(agySession, "premise: Antigravity CLI has a launch form").not.toBeNull();
    expect(launch[0], c.stdout).toContain(agySession ?? "");
    // Quick task 261019-ktd (review WR-05): the launch line must carry the form's live-run state.
    expect(launch[0], c.stdout).toContain(` (${liveRunState(agy)}) reads it (${agy.name})`);
    expect(lines(c.stdout).filter((l) => l.includes(`kit route carried by ${ANTIGRAVITY_AGENT_REL} `)), "the launch file is a route carrier line (D-06)").toEqual([]);
    const reach = lines(c.stdout).filter((l) => /^ {2}reach\s/.test(l) && l.includes(`${agy.name}: `));
    expect(reach.length, c.stdout).toBe(1);
    expect(reach[0], c.stdout).not.toContain(ANTIGRAVITY_AGENT_REL);

    const u = runUninstall(target, kitHome);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(existsSync(file), u.stdout).toBe(false);
    for (const d of [".agents/agents", ".agents"]) expect(existsSync(at(target, d)), `${d} left after uninstall`).toBe(false);
  });
});

// ── EACH LAUNCH AGENT, ALONE (quick task 261018-hs8, Task 2; D-03, D-05) ─────────────────────────────────────────────
// Derived over the launch-bearing registry rows: an install with only that agent's flag writes its launch file with
// the committed bytes as a kit-false file entry, and `--check` prints its own launch-file `ok` line, worded by the
// row's launchSession ("a session started with" a command form, "a session where you pick" a panel form; quick task
// 261018-vfm). It is not a route carrier (D-06, human 2026-10-18; reverses planner decision PD-1), so the agent's
// reach line does not name it.
const LAUNCH_ROWS = HOST_TOOLS.filter((h) => h.launchAgent !== null);
/**
 * What install's lines call each launch file, and the warning its closing line prints after the launch form, as
 * literals (quick task 261019-mq1, 261018-hs8 review WR-02, IN-05): Pi reads its launch file as text, so it is a
 * launch file, and its form carries the trust warning; the other three are agent definitions the host lists.
 */
const LAUNCH_NOUN_CAUTION: Readonly<Record<string, readonly [string, string | null]>> = {
  antigravity: ["launch agent", null],
  opencode: ["launch agent", null],
  copilot: ["launch agent", null],
  pi: ["launch file", "the flag reads the file into Pi's system prompt without Pi's project-trust check, so only use it in a repository you trust"],
};
/**
 * The live-run note of a row's launch form, built here from verifiedLive with literals, never by the helper under test
 * (quick task 261019-ktd, review WR-05, WR-10): null when nobody ran the form live.
 */
function liveRunNote(h: HostTool): string | null {
  const run = h.launchForm === null ? null : h.launchForm.verifiedLive;
  if (run === null) return null;
  return "verified live by a human on " + run.date + (run.hostVersion === null ? ", host version not recorded" : " on " + h.name + " " + run.hostVersion);
}
/** The live-run state a `--check` launch line carries: the note, or the literal of LAUNCH_NOT_LIVE. */
function liveRunState(h: HostTool): string {
  const note = liveRunNote(h);
  return note === null ? "UNKNOWN - verify: no live run" : note;
}
describe(`host entries: each launch agent after a single-agent install (${LAUNCH_ROWS.map((h) => h.id).join(", ")})`, () => {
  it("premise: the launch-bearing rows are the four the registry names", () => {
    expect(LAUNCH_ROWS.map((h) => h.id)).toEqual(["antigravity", "opencode", "copilot", "pi"]);
  });

  for (const h of LAUNCH_ROWS) {
    it(`${agentFlag(h)} only, then --check: ${h.launchAgent} is written and recorded, and has its own launch \`ok\` line for ${h.name}, outside the reach line`, () => {
      const { target, kitHome } = scratchRow();
      const rel = h.launchAgent!;
      const r = runInstall(target, kitHome, [agentFlag(h)]);
      expect(r.status, r.stdout + r.stderr).toBe(0);
      const file = at(target, rel);
      const committed = readFileSync(at(REPO_ROOT, rel));
      expect(readFileSync(file).equals(committed), "the installed bytes equal the committed generated file").toBe(true);
      // Re-pinned 2026-10-19 by quick task 261019-mq1 (261018-hs8 review WR-02, IN-05): the created line names the file
      // with the literal noun of LAUNCH_NOUN_CAUTION (Pi's file is never a "launch agent"), and the row's closing line
      // holds `. Warning: <caution>` exactly when the map gives the row one.
      const [noun, caution] = LAUNCH_NOUN_CAUTION[h.id] ?? ["(no noun in the test's map)", null];
      expect(r.stdout, "the created line names the launch file with its noun").toContain(`${rel} (${h.name} ${noun})`);
      if (h.id === "pi") expect(r.stdout, "Pi's file is not a launch agent").not.toContain(`(${h.name} launch agent)`);
      const closing = lines(r.stdout).filter((l) => l.startsWith(`  ${h.name}: `));
      expect(closing.length, `${h.id}: one closing line\n${r.stdout}`).toBe(1);
      if (caution !== null) expect(closing[0], `${h.id}: the closing line warns`).toContain(". Warning: " + caution);
      else expect(closing[0], `${h.id}: a warning on a form with no caution`).not.toContain(". Warning: ");
      const marker = readMarkerObject(target);
      expect(fileRecords(marker, false)[rel], r.stdout).toBe(fileRecord(committed, lstatSync(file).mode));
      const c = check(target, kitHome);
      expect(c.status, c.stdout + c.stderr).toBe(0);
      const launch = launchLinesFor(c.stdout, rel);
      expect(launch.length, c.stdout).toBe(1);
      expect(launch[0].startsWith("  ok"), c.stdout).toBe(true);
      const session = launchSession(h);
      expect(session, `premise: ${h.id} has a launch form`).not.toBeNull();
      expect(launch[0], c.stdout).toContain(session ?? "");
      expect(launch[0], c.stdout).toContain(`(${h.name})`);
      // Quick task 261019-ktd (review WR-05): the launch line must carry the form's live-run state, and install's
      // closing line gives the verified-live note exactly when the row has one.
      expect(launch[0], c.stdout).toContain(` (${liveRunState(h)}) reads it (${h.name})`);
      const note = liveRunNote(h);
      if (note !== null) expect(r.stdout, `${h.id}: install's closing line gives the verified-live note`).toContain(note);
      else expect(r.stdout, `${h.id}: a verified-live note for a form nobody ran live`).not.toContain("verified live by a human");
      expect(lines(c.stdout).filter((l) => l.includes(`kit route carried by ${rel} `)), "the launch file is a route carrier line (D-06)").toEqual([]);
      const reach = lines(c.stdout).filter((l) => /^ {2}reach\s/.test(l));
      expect(reach.length, c.stdout).toBe(1);
      expect(reach[0], c.stdout).toContain(`${h.name}: `);
      expect(reach[0], c.stdout).not.toContain(rel);
    }, 120_000);
  }
});

// ── --check SPEAKS FOR THE INSTALLED AGENTS ONLY (plan 34.1-10, D-07; VERDICT-1) ────────────────────────────────────
// Every registry row, derived (count asserted): an install with only that agent's flag, then `--check`. The doctor
// reaches ALL CHECKS PASSED at exit 0 with exactly one reach line, naming that row; the Claude Code adapter
// cross-check runs only for the `claude-kit` row. Then the two fallbacks of the installed set: a legacy marker (no
// `agents` field, a usable ledger) and a v2.1.0-shaped marker (no ledger), which falls to detection with a note.
const reachOf = (stdout: string): string[] => lines(stdout).filter((l) => /^ {2}reach\s/.test(l));
/** The host name a reach line is about (the text before its first `: `, after the label column). */
const reachHost = (line: string): string => line.trim().replace(/^reach\s+/, "").split(": ")[0];
// The line names the kit root by its absolute path in the installer's spelling: `/…` on POSIX, `C:/…` on Windows
// (Phase 50, W50-T004).
const ADAPTER_AGREE = /^ {2}ok\s+kit-root sources agree \((?:\/|[A-Za-z]:\/)/;
const MARKER_AGREE = /^ {2}ok\s+kit-root sources agree \(rule and marker: .*\); no Claude Code adapter is installed here, so no adapter KIT= line was read$/;

describe("--check reports only the installed agents: one reach line per installed agent (plan 34.1-10, D-07)", () => {
  it(`the registry has ${HOST_TOOL_COUNT} rows, one single-agent case each`, () => {
    expect(HOST_TOOLS.length).toBe(HOST_TOOL_COUNT);
  });

  for (const h of HOST_TOOLS) {
    it(`${agentFlag(h)} only, then --check: exit 0, ALL CHECKS PASSED, exactly one reach line, for ${h.name}; the adapter cross-check ${h.adapter === "claude-kit" ? "runs" : "is replaced by the rule-and-marker one"}`, () => {
      const { target, kitHome } = scratchRow();
      const r = runInstall(target, kitHome, [agentFlag(h)]);
      expect(r.status, r.stdout + r.stderr).toBe(0);
      expect(readMarkerObject(target).agents, "premise: the marker records the one agent").toEqual([h.id]);
      const c = check(target, kitHome);
      expect(c.status, c.stdout + c.stderr).toBe(0);
      expect(lines(c.stdout), c.stdout).toContain("ALL CHECKS PASSED");
      const reach = reachOf(c.stdout);
      expect(reach.map(reachHost), c.stdout).toEqual([h.name]);
      expect(reach[0], c.stdout).toContain(`${h.name}: reaches the Orchestrator through`);
      const claude = h.adapter === "claude-kit";
      expect(lines(c.stdout).some((l) => ADAPTER_AGREE.test(l) && !l.includes("rule and marker")), `the adapter cross-check's ok line\n${c.stdout}`).toBe(claude);
      expect(lines(c.stdout).some((l) => MARKER_AGREE.test(l)), `the rule-and-marker cross-check's ok line\n${c.stdout}`).toBe(!claude);
      if (!claude) {
        // No line names a path under the target's `.claude/` (a Claude Code adapter), and the install wrote none. Both
        // sides in pathText's one spelling (WIN-1 path-spelling census).
        expect(lines(c.stdout).filter((l) => pathText(l).includes(pathText(join(target, ".claude")))), c.stdout).toEqual([]);
        expect(existsSync(at(target, ".claude")), "premise: no .claude/ in the target").toBe(false);
      }
    }, 120_000);
  }

  it("a legacy marker (every agent installed, then `agents` deleted): reach lines for exactly the LEGACY_ADAPTER_KINDS rows", () => {
    const { target, kitHome } = scratchRow();
    const r = runInstall(target, kitHome);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    withoutAgentsField(target);
    const legacy = HOST_TOOLS.filter((h) => LEGACY_ADAPTER_KINDS.includes(h.adapter));
    expect(legacy.map((h) => h.id), "premise: the legacy rule's rows (D-23)").toEqual(["claude", "copilot", "pi"]);
    const c = check(target, kitHome);
    expect(c.status, c.stdout + c.stderr).toBe(0);
    expect(reachOf(c.stdout).map(reachHost), c.stdout).toEqual(legacy.map((h) => h.name));
    expect(lines(c.stdout).some((l) => l.includes("no installed set is recorded")), c.stdout).toBe(false);
  }, 120_000);

  it("a v2.1.0-shaped marker with no ledger in a target holding .claude: the detection note and a reach line for Claude Code", () => {
    const { target, kitHome } = scratchRow();
    const claude = HOST_TOOLS.find((h) => h.adapter === "claude-kit");
    expect(claude, "premise: a claude-kit row").toBeDefined();
    const r = runInstall(target, kitHome, [agentFlag(claude!)]);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    // The marker as v2.1.0 wrote it: the kit fields and the target, no `agents` and no `ledger` (D-23).
    const m = readMarkerObject(target);
    const v210 = { kitVersion: m.kitVersion, grugopsHome: m.grugopsHome, kitRoot: m.kitRoot, installMode: m.installMode, target: m.target };
    writeMarkerObject(target, v210);
    const detected = HOST_TOOLS.filter((h) => existsSync(at(target, h.detect)));
    expect(detected.map((h) => h.id), "premise: only .claude is detected").toEqual([claude!.id]);
    const c = check(target, kitHome);
    const notes = linesUnder(c.stdout, "note").filter((l) => l.includes("no installed set is recorded in .grugops/install.json, so --check reports the agents detected here"));
    expect(notes.length, c.stdout).toBe(1);
    expect(notes[0], c.stdout).toContain(`${claude!.name}: ${claude!.detect}`);
    expect(reachOf(c.stdout).map(reachHost), c.stdout).toEqual([claude!.name]);
  }, 120_000);
});

// ── EVERY WHOLE-FILE ENTRY (plan 34.1-01, task 2; briefs DC-2, DC-3; T-34-13) ─────────────────────────────────────────

/** The report lines of `stdout` under `label`: two-space indent, then the label as the first token. */
const linesUnder = (stdout: string, label: string): string[] =>
  stdout.split(/\r?\n/).filter((l) => l.startsWith("  ") && l.trim().split(/\s+/)[0] === label);
/** Whether `stdout` has a `label` line whose subject is `rel`. */
const reports = (stdout: string, label: string, rel: string): boolean => linesUnder(stdout, label).some((l) => l.trim().split(/\s+/)[1] === rel);
/** Write `marker` back as install does (two-space indent, final newline). */
const writeMarkerObject = (target: string, marker: Record<string, unknown>): void =>
  writeFileSync(at(target, MARKER_REL), JSON.stringify(marker, null, 2) + "\n");
/** Every ledger entry (any kind) whose path is `rel`. */
const ledgerEntriesFor = (target: string, rel: string): unknown[] => markerLedger(target).filter((e) => e.path === rel);

/**
 * A kit source without the whole-file entries: every tracked file of this repository outside `.planning/`, copied,
 * except `skip`. Built once (it is the slowest step of this file).
 */
let SRC_WITHOUT_ENTRIES: string | null = null;
function kitSourceWithoutEntries(): string {
  if (SRC_WITHOUT_ENTRIES !== null) return SRC_WITHOUT_ENTRIES;
  const src = join(ROOT, "src-without-entries");
  const ls = spawnSync("git", ["-C", REPO_ROOT, "ls-files", "-z"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  expect(ls.status, ls.stderr).toBe(0);
  const skip = new Set(ENTRY_RELS);
  let copied = 0;
  for (const rel of ls.stdout.split("\0")) {
    if (rel === "" || rel.startsWith(".planning/") || skip.has(rel)) continue;
    const from = at(REPO_ROOT, rel);
    if (!existsSync(from) || !lstatSync(from).isFile()) continue;
    mkdirSync(dirname(at(src, rel)), { recursive: true });
    cpSync(from, at(src, rel));
    copied += 1;
  }
  expect(copied, "premise: the kit source copy holds files").toBeGreaterThan(0);
  for (const rel of ENTRY_RELS) expect(existsSync(at(src, rel)), `premise: the copy has no ${rel}`).toBe(false);
  SRC_WITHOUT_ENTRIES = src;
  return src;
}

describe(`host entries: every whole-file entry, derived (${ENTRY_RELS.length}: ${ENTRY_RELS.join(", ")})`, () => {
  it("each entry is a committed file in this repository that carries KIT_ROUTE", () => {
    for (const rel of ENTRY_RELS) {
      expect(lstatSync(at(REPO_ROOT, rel)).isFile(), rel).toBe(true);
      expect(readFileSync(at(REPO_ROOT, rel), "utf8"), rel).toContain(KIT_ROUTE);
    }
  });

  it("the other ROUTE_POINTERS paths are sentinel-block carriers on disk after an install, so the entry set and the block set partition them", () => {
    const { target, kitHome } = scratchRow();
    const r = runInstall(target, kitHome);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const others = [...new Set(HOST_TOOLS.flatMap((h) => [...ROUTE_POINTERS[h.adapter]]))].filter((rel) => !ENTRY_RELS.includes(rel));
    expect(others.length, "premise: some ROUTE_POINTERS path is a block carrier").toBeGreaterThan(0);
    for (const rel of others) expect(readFileSync(at(target, rel), "utf8"), rel).toMatch(/<!-- GSD:grugops-[a-z-]*start-here -->/);
  });

  it("install writes each entry's committed bytes, as a kit-false file entry; uninstall removes every one", () => {
    const { target, kitHome } = scratchRow();
    const r = runInstall(target, kitHome);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const marker = readMarkerObject(target);
    for (const rel of ENTRY_RELS) {
      const committed = readFileSync(at(REPO_ROOT, rel));
      expect(readFileSync(at(target, rel)).equals(committed), rel).toBe(true);
      expect(reports(r.stdout, "created", rel), r.stdout).toBe(true);
      expect(fileRecords(marker, false)[rel], rel).toBe(fileRecord(committed, lstatSync(at(target, rel)).mode));
    }
    const u = runUninstall(target, kitHome);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    for (const rel of ENTRY_RELS) expect(existsSync(at(target, rel)), `${rel} left after uninstall`).toBe(false);
  });

  it("a user's own file at every entry path is left byte for byte, gets no ledger entry, and survives uninstall", () => {
    const { target, kitHome } = scratchRow();
    const own = (rel: string): string => `# My own ${rel}\n\nMy own instructions.\n`;
    for (const rel of ENTRY_RELS) {
      mkdirSync(dirname(at(target, rel)), { recursive: true });
      writeFileSync(at(target, rel), own(rel));
    }
    const r = runInstall(target, kitHome);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const rel of ENTRY_RELS) {
      expect(readFileSync(at(target, rel), "utf8"), rel).toBe(own(rel));
      expect(ledgerEntriesFor(target, rel), rel).toEqual([]);
      expect(reports(r.stdout, "skipped", rel), r.stdout).toBe(true);
    }
    const u = runUninstall(target, kitHome);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    for (const rel of ENTRY_RELS) expect(readFileSync(at(target, rel), "utf8"), `${rel} after uninstall`).toBe(own(rel));
  });

  it("install's own unedited copy from an earlier install whose bytes differ is reported `refreshed` and replaced with the committed bytes", () => {
    const { target, kitHome } = scratchRow();
    const first = runInstall(target, kitHome);
    expect(first.status, first.stdout + first.stderr).toBe(0);
    // Each entry as an earlier install left it: the text without KIT_ROUTE, and the ledger record of those bytes
    // (keeping its `;mode=` suffix), as install recorded what it wrote.
    for (const rel of ENTRY_RELS) {
      const stale = readFileSync(at(target, rel), "utf8").replace(` ${KIT_ROUTE}`, "");
      expect(stale.includes(KIT_ROUTE), `premise: ${rel}'s stale text holds no route`).toBe(false);
      writeFileSync(at(target, rel), stale);
      writeMarkerObject(
        target,
        withLedger(readMarkerObject(target), (entries) => {
          const e = entries.find((x) => x.kind === "file" && x.path === rel);
          expect(e, `premise: the ledger records ${rel}`).toBeDefined();
          const content = String((e as Record<string, unknown>).content);
          const i = content.indexOf(";mode=");
          (e as Record<string, unknown>).content = contentRecord(stale) + (i === -1 ? "" : content.slice(i));
        }),
      );
    }
    const again = runInstall(target, kitHome);
    expect(again.status, again.stdout + again.stderr).toBe(0);
    const marker = readMarkerObject(target);
    for (const rel of ENTRY_RELS) {
      expect(reports(again.stdout, "refreshed", rel), again.stdout).toBe(true);
      const committed = readFileSync(at(REPO_ROOT, rel));
      expect(readFileSync(at(target, rel)).equals(committed), rel).toBe(true);
      expect(fileRecords(marker, false)[rel], rel).toBe(fileRecord(committed, lstatSync(at(target, rel)).mode));
    }
  });

  it("a DRY_RUN writes no entry and reports `would-add` for every one", () => {
    const { target, kitHome } = scratchRow();
    const r = runInstall(target, kitHome, [], { dryRun: true });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const rel of ENTRY_RELS) {
      expect(reports(r.stdout, "would-add", rel), r.stdout).toBe(true);
      expect(existsSync(at(target, rel)), rel).toBe(false);
    }
  });

  it("a kit source without the entries: each is reported `skipped`, naming the kit source, and nothing is written or recorded", () => {
    const src = kitSourceWithoutEntries();
    const { target, kitHome } = scratchRow();
    const r = runInstall(target, kitHome, [], { src });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const rel of ENTRY_RELS) {
      const line = linesUnder(r.stdout, "skipped").find((l) => l.trim().split(/\s+/)[1] === rel);
      expect(line, r.stdout).toBeDefined();
      expect(line).toContain(`the kit source has no ${rel}`);
      expect(existsSync(at(target, rel)), rel).toBe(false);
      expect(ledgerEntriesFor(target, rel), rel).toEqual([]);
    }
  }, 120_000);

  it("T-34-13: two installs with different GRUGOPS_HOME and different targets write byte-identical entries holding no absolute path", () => {
    const a = scratchRow();
    const b = scratchRow();
    expect(a.kitHome).not.toBe(b.kitHome);
    const ra = runInstall(a.target, a.kitHome);
    const rb = runInstall(b.target, b.kitHome);
    expect(ra.status, ra.stdout + ra.stderr).toBe(0);
    expect(rb.status, rb.stdout + rb.stderr).toBe(0);
    for (const rel of ENTRY_RELS) {
      const ta = readFileSync(at(a.target, rel), "utf8");
      const tb = readFileSync(at(b.target, rel), "utf8");
      expect(ta, rel).toBe(tb);
      for (const v of [a.kitHome, b.kitHome, a.target, b.target, ROOT, tmpdir()]) expect(ta.includes(v), `${rel} names ${v}`).toBe(false);
      expect(ta, `${rel} holds a leading-slash path`).not.toMatch(/(^|[\s`"'(=])\/[^\s]/m);
    }
  });
});

// ── HOST ROLE SUB-AGENT SETS (phase 47, plan 47-11, D-20, D-22) ─────────────────────────────────────────────────────
// install --<host> writes that host's role sub-agent set: the SET is the kit source's committed files
// (srcHostSubagentFiles), the BYTES are the mirror render's. Until plan 47-14 commits the sets this repository has
// none, so every case installs from hostSetSource(), a temporary copy of the working tree in which the generator has
// written them. Each case uses a scratch HOME.

/** The registry row with id `id`. */
const rowOf = (id: string): HostTool => {
  const h = HOST_TOOLS.find((x) => x.id === id);
  if (h === undefined) throw new Error(`premise: the registry has a ${id} row`);
  return h;
};
/** A scratch row with a scratch HOME beside it. */
function hostSetRow(): { target: string; kitHome: string; home: string } {
  const row = scratchRow();
  const home = join(dirname(row.target), "home");
  mkdirSync(home, { recursive: true });
  return { ...row, home };
}
/** Every committed file of host `id`'s set in `src`, as target-relative paths. */
function setOf(src: string, id: string): string[] {
  const set = srcHostSubagentFiles(src, id);
  if (set === null) throw new Error(`premise: ${id}'s set in ${src} can be read`);
  return set;
}

describe("host sub-agent sets (47-11)", () => {
  it("tracer (47-11): install --opencode writes one file per committed OpenCode role file, with the generator's zero-config bytes, plus the launch agent; uninstall --opencode removes them all", () => {
    const src = hostSetSource();
    const { target, kitHome, home } = hostSetRow();
    const opencode = rowOf("opencode");
    const set = setOf(src, "opencode");
    expect(set.length, "premise: the temporary source carries an OpenCode set").toBeGreaterThan(0);
    for (const rel of set) expect(rel.startsWith(opencode.subagents.adapterDir), rel).toBe(true);
    expect(existsSync(at(target, ".opencode")), "premise: the target has no .opencode").toBe(false);

    const r = runInstall(target, kitHome, [agentFlag(opencode)], { src, home });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const marker = readMarkerObject(target);
    for (const rel of set) {
      const written = readFileSync(at(target, rel));
      expect(written.equals(readFileSync(at(src, rel))), `${rel}: the installed bytes are not the generator's`).toBe(true);
      expect(reports(r.stdout, "created", rel), r.stdout).toBe(true);
      expect(fileRecords(marker, false)[rel], `${rel} is not a kit-false ledger file entry`).toBe(fileRecord(written, lstatSync(at(target, rel)).mode));
      expect(written.toString("utf8"), `${rel} carries a model line at zero config`).not.toMatch(/^model:/m);
    }
    expect(lstatSync(at(target, opencode.launchAgent!)).isFile(), "the launch agent is written").toBe(true);
    expect(set, "the launch agent is not a member of the set").not.toContain(opencode.launchAgent);

    const u = runUninstall(target, kitHome, { src, home }, [agentFlag(opencode)]);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    for (const rel of set) expect(existsSync(at(target, rel)), `${rel} left after uninstall`).toBe(false);
    expect(existsSync(at(target, ".opencode")), "the .opencode tree install made is gone, as before the install").toBe(false);
  }, 240_000);

  // Each other host's set lands at its documented paths (scripts/host-subagents.ts subagentFileRel; HOST_TOOLS
  // subagents.adapterDir), with the zero-config bytes the temporary source's generator wrote.
  const FORMS: ReadonlyArray<readonly [string, RegExp]> = [
    ["codex", /^\.codex\/agents\/grugops-[a-z0-9-]+\.toml$/],
    ["antigravity", /^\.agents\/agents\/grugops-[a-z0-9-]+\/agent\.md$/],
    ["copilot", /^\.github\/agents\/grugops-[a-z0-9-]+\.agent\.md$/],
    ["pi", /^\.pi\/agents\/grugops-[a-z0-9-]+\.md$/],
  ];
  for (const [id, form] of FORMS) {
    it(`47-11: install --${id} writes ${id}'s whole set at its documented paths with the generator's zero-config bytes`, () => {
      const src = hostSetSource();
      const { target, kitHome, home } = hostSetRow();
      const h = rowOf(id);
      const set = setOf(src, id);
      expect(set.length, `premise: the temporary source carries a ${id} set`).toBeGreaterThan(0);
      expect(set.length, `${id}'s set is not the same size as OpenCode's`).toBe(setOf(src, "opencode").length);
      const r = runInstall(target, kitHome, [agentFlag(h)], { src, home });
      expect(r.status, r.stdout + r.stderr).toBe(0);
      const marker = readMarkerObject(target);
      for (const rel of set) {
        expect(rel, `${rel} is not ${id}'s documented form`).toMatch(form);
        expect(rel.startsWith(h.subagents.adapterDir), rel).toBe(true);
        const written = readFileSync(at(target, rel));
        expect(written.equals(readFileSync(at(src, rel))), `${rel}: the installed bytes are not the generator's`).toBe(true);
        expect(fileRecords(marker, false)[rel], `${rel} is not a kit-false ledger file entry`).toBe(fileRecord(written, lstatSync(at(target, rel)).mode));
      }
    }, 240_000);
  }

  it("47-11: install --dry-run --opencode prints would-add for each OpenCode role file and writes none", () => {
    const src = hostSetSource();
    const { target, kitHome, home } = hostSetRow();
    const set = setOf(src, "opencode");
    const r = runInstall(target, kitHome, [agentFlag(rowOf("opencode"))], { src, home, dryRun: true });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const rel of set) {
      expect(reports(r.stdout, "would-add", rel), `${rel}\n${r.stdout}`).toBe(true);
      expect(existsSync(at(target, rel)), rel).toBe(false);
    }
    expect(existsSync(at(target, ".opencode")), "DRY_RUN wrote under .opencode").toBe(false);
  }, 240_000);

  it("47-11: a second install --opencode writes nothing in the set and reports each file present", () => {
    const src = hostSetSource();
    const { target, kitHome, home } = hostSetRow();
    const set = setOf(src, "opencode");
    const first = runInstall(target, kitHome, [agentFlag(rowOf("opencode"))], { src, home });
    expect(first.status, first.stdout + first.stderr).toBe(0);
    const before = set.map((rel) => [rel, readFileSync(at(target, rel)), lstatSync(at(target, rel)).mtimeMs] as const);
    const again = runInstall(target, kitHome, [agentFlag(rowOf("opencode"))], { src, home });
    expect(again.status, again.stdout + again.stderr).toBe(0);
    for (const [rel, bytes, mtime] of before) {
      expect(readFileSync(at(target, rel)).equals(bytes), rel).toBe(true);
      expect(lstatSync(at(target, rel)).mtimeMs, `${rel} was rewritten`).toBe(mtime);
      const line = linesUnder(again.stdout, "skipped").find((l) => l.trim().split(/\s+/)[1] === rel);
      expect(line, `${rel}\n${again.stdout}`).toBeDefined();
      expect(line).toContain("install's own, already current");
      expect(reports(again.stdout, "created", rel), rel).toBe(false);
    }
    expect(Object.keys(fileRecords(readMarkerObject(target), false)).filter((p) => set.includes(p)).length, "a record was dropped").toBe(set.length);
  }, 240_000);

  it("47-11: a user's own file at .opencode/agents/grugops-designer.md is left byte for byte and reported; the rest of the set lands", () => {
    const src = hostSetSource();
    const { target, kitHome, home } = hostSetRow();
    const set = setOf(src, "opencode");
    const mine = ".opencode/agents/grugops-designer.md";
    expect(set, "premise: the set has the designer").toContain(mine);
    const own = "---\ndescription: my own designer\n---\nMy own instructions.\n";
    mkdirSync(dirname(at(target, mine)), { recursive: true });
    writeFileSync(at(target, mine), own);
    const r = runInstall(target, kitHome, [agentFlag(rowOf("opencode"))], { src, home });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(readFileSync(at(target, mine), "utf8")).toBe(own);
    expect(reports(r.stdout, "skipped", mine), r.stdout).toBe(true);
    expect(ledgerEntriesFor(target, mine), "the user's file was recorded").toEqual([]);
    for (const rel of set.filter((x) => x !== mine)) expect(readFileSync(at(target, rel)).equals(readFileSync(at(src, rel))), rel).toBe(true);
    const u = runUninstall(target, kitHome, { src, home }, [agentFlag(rowOf("opencode"))]);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(readFileSync(at(target, mine), "utf8"), "uninstall changed the user's file").toBe(own);
  }, 240_000);

  it("47-11: a user's own .github/agents/my-own.agent.md survives install --copilot and uninstall --copilot", () => {
    const src = hostSetSource();
    const { target, kitHome, home } = hostSetRow();
    const mine = ".github/agents/my-own.agent.md";
    const own = "---\ndescription: mine\n---\nMine.\n";
    mkdirSync(dirname(at(target, mine)), { recursive: true });
    writeFileSync(at(target, mine), own);
    const copilot = rowOf("copilot");
    const r = runInstall(target, kitHome, [agentFlag(copilot)], { src, home });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(readFileSync(at(target, mine), "utf8")).toBe(own);
    expect(setOf(src, "copilot").every((rel) => existsSync(at(target, rel))), "the Copilot set did not land").toBe(true);
    const u = runUninstall(target, kitHome, { src, home }, [agentFlag(copilot)]);
    expect(u.status, u.stdout + u.stderr).toBe(0);
    expect(readFileSync(at(target, mine), "utf8"), "uninstall changed the user's own agent").toBe(own);
    for (const rel of setOf(src, "copilot")) expect(existsSync(at(target, rel)), `${rel} left after uninstall`).toBe(false);
  }, 240_000);

  it("47-11: models.hosts reaches the installed files: under tiered, the OpenCode files of opus adapters carry the mapped model, the others none", () => {
    const src = hostSetSource();
    const { target, kitHome, home } = hostSetRow();
    mkdirSync(at(target, ".grugops"), { recursive: true });
    writeFileSync(at(target, ".grugops/factory.config.json"), JSON.stringify({ models: { preset: "tiered", hosts: { opencode: { opus: "p/m-x" } } } }) + "\n");
    const r = runInstall(target, kitHome, [agentFlag(rowOf("claude")), agentFlag(rowOf("opencode"))], { src, home });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    let opus = 0;
    let other = 0;
    for (const rel of setOf(src, "opencode")) {
      const name = rel.slice(".opencode/agents/".length);
      const claude = readFileSync(at(target, `.claude/agents/${name}`), "utf8");
      const text = readFileSync(at(target, rel), "utf8");
      if (/^model: opus$/m.test(claude)) {
        opus++;
        expect(text, `${rel} (opus under tiered)`).toMatch(/^model: "p\/m-x"$/m);
      } else {
        other++;
        expect(text, `${rel} (not opus under tiered)`).not.toMatch(/^model:/m);
      }
    }
    expect(opus, "no adapter resolved to opus under tiered: the case is vacuous").toBeGreaterThan(0);
    expect(other, "every adapter resolved to opus: the case is vacuous").toBeGreaterThan(0);
  }, 240_000);

  it("47-11: a refused models.hosts map (an unknown host) writes no host set and the run ends INCOMPLETE with exit 3, naming the host", () => {
    const src = hostSetSource();
    const { target, kitHome, home } = hostSetRow();
    mkdirSync(at(target, ".grugops"), { recursive: true });
    writeFileSync(at(target, ".grugops/factory.config.json"), JSON.stringify({ models: { hosts: { gemini: {} } } }) + "\n");
    const r = runInstall(target, kitHome, [agentFlag(rowOf("opencode"))], { src, home });
    expect(r.status, r.stdout + r.stderr).toBe(3);
    expect(r.stdout + r.stderr).toContain("gemini");
    expect(r.stdout).toContain("== install INCOMPLETE");
    for (const rel of setOf(src, "opencode")) expect(existsSync(at(target, rel)), rel).toBe(false);
  }, 240_000);
});

// ── Pi requires the pi-subagents package (phase 47, plan 47-11, D-25) ───────────────────────────────────────────────
// install reads two files for the declaration, never runs `pi`, and never installs the package. Every case here opts
// out of the harness's seeded Pi agent directory (`piSubagents: false`), runs with its own scratch HOME, and deletes
// PI_CODING_AGENT_DIR unless the case sets it, so no case reads the developer's real ~/.pi.
describe("pi-subagents check (47-11)", () => {
  const pi = (): HostTool => rowOf("pi");
  const REMEDY = "pi install npm:pi-subagents";
  const SET_VERIFY = ".pi/agents/ (Pi sub-agents)";
  /** Write `text` at `<root>/<rel>`, making the folders. */
  const plant = (root: string, rel: string, text: string): void => {
    mkdirSync(dirname(at(root, rel)), { recursive: true });
    writeFileSync(at(root, rel), text);
  };
  /** Install with `--pi` (and `extra`), with no seeded Pi directory; `env` is applied last. */
  const installPi = (
    row: { target: string; kitHome: string; home: string },
    env: Readonly<Record<string, string | undefined>> = {},
    extra: { dryRun?: boolean; src?: string } = {},
  ): Run =>
    runInstall(row.target, row.kitHome, [agentFlag(pi())], {
      home: row.home,
      piSubagents: false,
      dryRun: extra.dryRun,
      src: extra.src,
      env: { PI_CODING_AGENT_DIR: undefined, ...env },
    });
  /** The refusal of a run that named Pi: exit 1, the remedy on its own line, and nothing written. */
  const expectRefused = (r: Run, before: string, target: string): void => {
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const out = r.stdout + r.stderr;
    expect(out.split("\n").map((l) => l.trim()), out).toContain(REMEDY);
    expect(out).toContain("https://pi.dev/packages/pi-subagents");
    expect(out).toContain("grugops never installs it");
    expect(out).toContain("Pi 1.2.0 or later");
    expect(out).toContain("project trust is declined");
    expect(snapshotTree(target), "the refused run changed the target").toBe(before);
  };

  it("47-11: --pi with nothing declared refuses with exit 1, prints the remedy and leaves the target byte-identical", () => {
    const row = hostSetRow();
    const before = snapshotTree(row.target);
    const r = installPi(row);
    expectRefused(r, before, row.target);
    expect(existsSync(row.kitHome), "the refused run made the kit home").toBe(false);
    expect(pathText(r.stderr)).toContain(pathText(join(row.home, ".pi", "agent", "settings.json")));
  });

  it("47-11: the string form in <HOME>/.pi/agent/settings.json passes", () => {
    const row = hostSetRow();
    plant(row.home, ".pi/agent/settings.json", PI_SUBAGENTS_DECLARATION);
    const r = installPi(row);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout + r.stderr).not.toContain(REMEDY);
  });

  it("47-11: the object form with a version in the target's .pi/settings.json passes", () => {
    const row = hostSetRow();
    plant(row.target, ".pi/settings.json", '{"packages":[{"source":"npm:pi-subagents@0.90.0"}]}\n');
    const r = installPi(row);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout + r.stderr).not.toContain(REMEDY);
  });

  it("47-11: PI_CODING_AGENT_DIR naming a directory that declares the package passes with no home file", () => {
    const row = hostSetRow();
    const agentDir = mkdtempSync(join(dirname(row.target), "pi-agent-"));
    plant(agentDir, "settings.json", PI_SUBAGENTS_DECLARATION);
    expect(existsSync(at(row.home, ".pi")), "premise: no home file").toBe(false);
    const r = installPi(row, { PI_CODING_AGENT_DIR: agentDir });
    expect(r.status, r.stdout + r.stderr).toBe(0);
  });

  it("47-11: PI_CODING_AGENT_DIR naming an empty directory refuses even when the home file declares the package", () => {
    const row = hostSetRow();
    const agentDir = mkdtempSync(join(dirname(row.target), "pi-agent-"));
    plant(row.home, ".pi/agent/settings.json", PI_SUBAGENTS_DECLARATION);
    const before = snapshotTree(row.target);
    const r = installPi(row, { PI_CODING_AGENT_DIR: agentDir });
    expectRefused(r, before, row.target);
    expect(pathText(r.stderr)).toContain(pathText(join(agentDir, "settings.json")));
  });

  for (const entry of ['"npm:pi-subagents-fork"', '"npm:other"', '{"source":"npm:pi-subagents-fork@1.0.0"}']) {
    it(`47-11: a packages entry ${entry} does not declare the package, so --pi refuses`, () => {
      const row = hostSetRow();
      plant(row.home, ".pi/agent/settings.json", `{"packages":[${entry}]}\n`);
      const before = snapshotTree(row.target);
      expectRefused(installPi(row), before, row.target);
    });
  }

  it("47-11: a malformed home settings.json refuses and names the parse problem", () => {
    const row = hostSetRow();
    plant(row.home, ".pi/agent/settings.json", '{"packages":["npm:pi-subagents"\n');
    const before = snapshotTree(row.target);
    const r = installPi(row);
    expectRefused(r, before, row.target);
    expect(r.stderr).toMatch(/Problem: .*settings\.json is not valid JSON/);
  });

  it("47-11: --dry-run --pi with nothing declared refuses the same way", () => {
    const row = hostSetRow();
    const before = snapshotTree(row.target);
    const r = installPi(row, {}, { dryRun: true });
    expectRefused(r, before, row.target);
  });

  it("47-11: --claude alone never reads either Pi file (a FIFO at the home path reports no problem)", (ctx) => {
    const row = hostSetRow();
    mkdirSync(at(row.home, ".pi/agent"), { recursive: true });
    // The FIFO is staged through the platform-shape corpus (scripts/check-platform-shapes.ts), which names a
    // skip where a FIFO cannot be made, instead of spawning mkfifo directly (scripts/uat-gate-exit-contract.test.ts).
    // The case is then reported skipped (W50-T256).
    const fifoAt = at(row.home, ".pi/agent/settings.json");
    const skipped = stageShapeOrSkip("FIFO", fifoAt, `the Pi settings file under the scratch home ${fifoAt}`);
    if (skipped !== null) {
      ctx.skip(`W50-T256: ${skipLine(skipped, "the other Pi declaration cases in this block")}`);
    }
    const r = runInstall(row.target, row.kitHome, [agentFlag(rowOf("claude"))], {
      home: row.home,
      piSubagents: false,
      env: { PI_CODING_AGENT_DIR: undefined },
    });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    // Both sides in pathText's one spelling (WIN-1 path-spelling census).
    expect(pathText(r.stdout + r.stderr)).not.toContain(pathText(join(row.home, ".pi")));
    expect(r.stdout + r.stderr).not.toContain(REMEDY);
  });

  /** A target with `.pi/` and `.claude/`, so detection selects Pi and Claude Code; installs from the temporary source. */
  const detectedRow = (): { target: string; kitHome: string; home: string } => {
    const row = hostSetRow();
    mkdirSync(at(row.target, ".pi"), { recursive: true });
    mkdirSync(at(row.target, ".claude"), { recursive: true });
    return row;
  };
  const runDetected = (row: { target: string; kitHome: string; home: string }, src: string, dryRun = false): Run =>
    // agent-flag-census: the detected and recorded Pi cases run install.js with no agent flag on purpose, so Pi is selected without being named (D-25)
    spawnBin(INSTALL_JS, ["--yes"], row.target, row.kitHome, {
      src,
      home: row.home,
      dryRun,
      piSubagents: false,
      env: { PI_CODING_AGENT_DIR: undefined },
    });
  /** The detected or recorded skip: exit 3, the verify line with the remedy, and INCOMPLETE. */
  const expectSkipped = (r: Run): void => {
    expect(r.status, r.stdout + r.stderr).toBe(3);
    const verifyLines = linesUnder(r.stdout, "verify").join("\n");
    expect(verifyLines, r.stdout).toContain(SET_VERIFY);
    expect(r.stdout.split("\n").map((l) => l.trim()), r.stdout).toContain(REMEDY);
    expect(r.stdout).toContain("== install INCOMPLETE");
  };

  it("47-11: Pi detected with nothing declared skips only Pi's sub-agent set, exits 3 and ends INCOMPLETE", () => {
    const src = hostSetSource();
    expect(setOf(src, "pi").length, "premise: the temporary source carries a Pi set").toBeGreaterThan(0);
    const row = detectedRow();
    const r = runDetected(row, src);
    expectSkipped(r);
    expect(existsSync(at(row.target, ".pi/agents")), "a Pi sub-agent file was written").toBe(false);
    expect(lstatSync(at(row.target, ".pi/prompts/grugops.md")).isFile(), "Pi's prompt template is written").toBe(true);
    expect(lstatSync(at(row.target, pi().launchAgent!)).isFile(), "Pi's launch file is written").toBe(true);
    expect(lstatSync(at(row.target, ".claude/agents/grugops-orchestrator.md")).isFile(), "Claude Code's files are written").toBe(true);
  }, 240_000);

  it("47-11: the same detected run under --dry-run prints the same verify and leaves the target byte-identical", () => {
    const src = hostSetSource();
    const row = detectedRow();
    const before = snapshotTree(row.target);
    const r = runDetected(row, src, true);
    expectSkipped(r);
    expect(snapshotTree(row.target), "the DRY_RUN changed the target").toBe(before);
  }, 240_000);

  it("47-11: Pi recorded by an earlier --pi install, re-run with no flag after the declaration is removed, leaves every .pi/agents/ file byte-identical", () => {
    const src = hostSetSource();
    const row = hostSetRow();
    plant(row.home, ".pi/agent/settings.json", PI_SUBAGENTS_DECLARATION);
    const first = installPi(row, {}, { src });
    expect(first.status, first.stdout + first.stderr).toBe(0);
    const set = setOf(src, "pi");
    for (const rel of set) expect(existsSync(at(row.target, rel)), `${rel} not installed`).toBe(true);
    const agentsBefore = snapshotTree(at(row.target, ".pi/agents"));
    rmSync(at(row.home, ".pi"), { recursive: true, force: true });
    const r = runDetected(row, src);
    expectSkipped(r);
    expect(snapshotTree(at(row.target, ".pi/agents")), "the skipped run changed a Pi sub-agent file").toBe(agentsBefore);
  }, 240_000);
});

// ── the harness home is the child's home on every OS (Phase 50, C3, W50-T004 and W50-T005) ────────────────────────────
// Node's os.homedir() "On Windows, it uses the USERPROFILE environment variable if defined" (Node os docs), so a helper
// that hands a spawned installer a scratch home through HOME alone lets it read the runner's real profile on Windows:
// the start run's pi-subagents reds. The support module has no test module of its own, so its two home-setting sites are
// held here: spawnBin, through a child that prints what it sees, and runPrintedCommand, through its premise.
describe("the harness home is the spawned child's home on every OS (Phase 50, C3)", () => {
  const probe = join(ROOT, "homedir-probe.mjs");
  writeFileSync(
    probe,
    'import { homedir } from "node:os";\nprocess.stdout.write(JSON.stringify({ homedir: homedir(), USERPROFILE: process.env.USERPROFILE ?? null }));\n',
  );

  it("spawnBin with a scratch home: the child's os.homedir() and USERPROFILE are that home", () => {
    const home = mkdtempSync(join(ROOT, "home-"));
    const r = spawnBin(probe, [], ROOT, join(home, ".grugops"), { home });
    expect(r.status, r.stderr).toBe(0);
    const seen = JSON.parse(r.stdout) as { homedir: string; USERPROFILE: string | null };
    expect(seen.homedir, "the child's os.homedir() is not the scratch home").toBe(home);
    expect(seen.USERPROFILE, "the child's USERPROFILE is not the scratch home").toBe(home);
  });

  it("runPrintedCommand with a scratch home: the child's environment holds it as HOME and as USERPROFILE", () => {
    const home = mkdtempSync(join(ROOT, "home-"));
    const target = mkdtempSync(join(ROOT, "t-"));
    const q = (s: string): string => "'" + s + "'";
    const text = "`GRUGOPS_HOME=" + q(join(home, ".grugops")) + " INSTALL_MODE=copy GRUGOPS_SRC=" + q(REPO_ROOT) + " node " + q(INSTALL_JS) + " --target " + q(target) + " --check`";
    const r = runPrintedCommand(text, { home, timeoutMs: 120_000 });
    expect(r.premise.home, "the child's HOME is not the scratch home").toBe(home);
    expect(r.premise.userProfile, "the child's USERPROFILE is not the scratch home").toBe(home);
  }, 180_000);
});
