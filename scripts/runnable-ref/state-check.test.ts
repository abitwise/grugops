// state-check.test.ts — the host state checker's D-12 contract and marker severity (phase 37, plans 37-03 and
// 37-04): every BUDGETS key, `--json`, sanitized output, links that leave the root, a FIFO, and the read-only
// proof over the syntax tree of state-check.ts.
//
// Every case runs the COMMITTED state-check.js copied ALONE into an empty temporary directory, with no
// node_modules and no sibling script reachable: the host-emulation that proves the file imports `node:`
// builtins only. Each temporary repository is built from the imported state-layout constants, never from a
// spelled path.
//
//   exit 0 → no enforced finding (none at all, or warnings because the marker is not valid)
//   exit 1 → the marker is valid and at least one finding exists
//   exit 2 → could not run, with no pass line on stdout

import { describe, it, expect, afterAll, type TestContext } from "vitest";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { hostname, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { hostCapabilityOrSkip, skipLine, stageNameOrSkip, stageShapeOrSkip, stageSymlinkOrSkip, type SkipEntry } from "../check-platform-shapes.js";
import {
  ARCHIVE_REL,
  BOARD_REL,
  BUDGET_COUNT,
  BUILD_REQUESTS_REL,
  CONTEXT_ARCHIVE_REL,
  CONTEXT_REL,
  BUDGETS,
  DECISIONS_ARCHIVE_REL,
  DECISIONS_REL,
  FACTORY_CONFIG_REL,
  GRUGOPS_ARCHIVE_REL,
  GRUGOPS_DIR_REL,
  LAYOUT_MARKER_CONTENT,
  LAYOUT_MARKER_REL,
  MEMORY_BANK_REL,
  NFR_CATALOG_REL,
  NFR_DIR_REL,
  PROGRESS_REL,
  QUEUE_REL,
  QUEUE_CLAIMED_REL,
  QUEUE_DONE_ARCHIVE_REL,
  QUEUE_DONE_REL,
  QUEUE_PENDING_REL,
  STATE_ROOT_REL,
  TICKETS_REL,
  TRACE_DIR_REL,
  TRACEABILITY_REL,
} from "../../install/state-layout.js";
import { renderTraceIndex } from "../trace-model.js";
import { RUNNABLE_STAMP_LINE, readRunnableStamp } from "../runnable-stamp.js";
import { ciWorkflow, ubuntuBlockCommands } from "../ci-workflow.testkit.js";
import { EMBED_CLOSE } from "../generate-runnable-embeds.js";
import { builtTogetherRemedy, stampedPrograms } from "../fault-inject.test-support.js";
import { consultRiskPinLine } from "../../install/consult-pin.js";

/**
 * The zero-row generated index (plan 37-09): a repository with no published note renders exactly this, so a
 * fixture that plants it has a fresh trace and its cases measure only what they plant.
 */
const ZERO_ROW_INDEX = renderTraceIndex([]);

const CHECK_JS = join(import.meta.dirname, "state-check.js");
const CHECK_TS = join(import.meta.dirname, "state-check.ts");

/**
 * W50-T148, W50-T149 and W50-T238: platform. A board, a notes or task directory, or a sibling program at mode 000 must
 * deny this process a read or a listing. Measured with the corpus capability `chmod 000 enforcement`: root is not
 * denied, and Windows maps chmod onto a read-only attribute, so a mode-000 file is still read there (plan 50-07).
 * Before Phase 50 these conditions read the platform name or root.
 */
const MODE_000_SKIP = hostCapabilityOrSkip("chmod 000 enforcement", "scripts/runnable-ref/state-check.test.ts: a file or a directory at mode 000");
if (MODE_000_SKIP !== null) {
  console.warn(`W50-T148, W50-T149, W50-T238: ${skipLine(MODE_000_SKIP, "scripts/runnable-ref/trace-render.test.ts's CR-01 rows on a POSIX host")}`);
}

const tmpRoots: string[] = [];
afterAll(() => {
  for (const d of tmpRoots) {
    try {
      chmodSync(d, 0o755);
    } catch {
      // already removable
    }
    rmSync(d, { recursive: true, force: true });
  }
});

function mkTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpRoots.push(d);
  return d;
}

/** The committed .js, copied alone into an empty directory. */
function hostCopy(): string {
  const host = mkTmp("grugops-state-check-host-");
  const js = join(host, "state-check.js");
  copyFileSync(CHECK_JS, js);
  return js;
}

const HOST_JS = hostCopy();

function run(...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [HOST_JS, ...args], { encoding: "utf8", cwd: dirname(HOST_JS) });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** A board of exactly `bytes` UTF-8 bytes whose only content is preamble lines, so only boardBytes can break. */
function boardOfBytes(bytes: number): string {
  const head = "# Board\n";
  let body = "";
  while (head.length + body.length + 80 <= bytes) body += `${"x".repeat(79)}\n`;
  const rest = bytes - head.length - body.length;
  if (rest > 0) body += rest === 1 ? "\n" : `${"y".repeat(rest - 1)}\n`;
  const text = head + body;
  expect(Buffer.byteLength(text, "utf8")).toBe(bytes);
  return text;
}

/**
 * A temporary repository holding the given state files, and both index files, whose absence is a finding by
 * name since plan 37-04 (so these board cases measure the board alone).
 */
function repo(files: { board?: string; marker?: string }): string {
  const root = mkTmp("grugops-state-check-repo-");
  for (const rel of [TRACEABILITY_REL, NFR_CATALOG_REL]) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), rel === TRACEABILITY_REL ? ZERO_ROW_INDEX : "# index\n");
  }
  if (files.board !== undefined) {
    mkdirSync(dirname(join(root, BOARD_REL)), { recursive: true });
    writeFileSync(join(root, BOARD_REL), files.board);
  }
  if (files.marker !== undefined) {
    mkdirSync(dirname(join(root, LAYOUT_MARKER_REL)), { recursive: true });
    writeFileSync(join(root, LAYOUT_MARKER_REL), files.marker);
  }
  return root;
}

const OVER = BUDGETS.boardBytes + 1;

/** The MOVE-ONLY count lines of a run's stdout (plan 37-05: one per move-only surface, on every run). */
function countLines(stdout: string): string[] {
  return stdout.split("\n").filter((l) => l.startsWith("MOVE-ONLY "));
}

/**
 * stdout without its report lines, for the cases that are about the findings alone: the MOVE-ONLY and TRACE count lines
 * and, since 2026-12-17 (plan 49-06), the UNQUEUED lines.
 */
function withoutCounts(stdout: string): string {
  return stdout
    .split("\n")
    .filter((l) => !l.startsWith("MOVE-ONLY ") && !l.startsWith("TRACE ") && !l.startsWith("UNQUEUED "))
    .join("\n");
}

describe("state-check.js — the board budget under the marker's severity (D-04, D-05, D-12)", () => {
  it("PREMISE: the copy sits alone in its directory and imports node: builtins only", () => {
    const src = readFileSync(HOST_JS, "utf8");
    const specifiers = [...src.matchAll(/^import [^;]*? from "([^"]+)";/gm)].map((m) => m[1]);
    expect(specifiers.length).toBeGreaterThan(0);
    expect(specifiers.filter((s) => !(s ?? "").startsWith("node:"))).toEqual([]);
  });

  it(`a ${OVER.toLocaleString("en-US")}-byte board with no marker prints a WARN line naming BUDGETS.boardBytes and exits 0`, () => {
    const r = run(repo({ board: boardOfBytes(OVER) }));
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toMatch(/^WARN {5}.*\(BUDGETS\.boardBytes\)$/m);
    expect(r.stdout).toContain(`${BOARD_REL}: 24,577 bytes, budget 24,576 bytes (BUDGETS.boardBytes)`);
    expect(r.stdout).toMatch(/^LAYOUT /m);
    expect(r.stdout).not.toContain("FINDING");
    expect(r.stdout).not.toContain("No findings.");
  });

  it("the same board with the D-14 marker prints a FINDING line and exits 1", () => {
    const r = run(repo({ board: boardOfBytes(OVER), marker: `${LAYOUT_MARKER_CONTENT}\n` }));
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toMatch(/^FINDING {2}.*\(BUDGETS\.boardBytes\)$/m);
    expect(r.stdout).not.toContain("WARN");
    expect(r.stdout).not.toContain("No findings.");
  });

  it("a board at the budget with the marker exits 0 with `No findings.`", () => {
    const r = run(repo({ board: boardOfBytes(BUDGETS.boardBytes), marker: LAYOUT_MARKER_CONTENT }));
    expect(r.status, r.stderr).toBe(0);
    expect(withoutCounts(r.stdout).trim()).toBe("No findings.");
  });

  it("an unrecognized marker is a WARN naming it, and the over-budget board stays a warning with exit 0", () => {
    const r = run(repo({ board: boardOfBytes(OVER), marker: "layout: v2\n" }));
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain(`WARN     ${LAYOUT_MARKER_REL}: layout marker not recognized`);
    expect(r.stdout).toMatch(/^WARN {5}.*\(BUDGETS\.boardBytes\)$/m);
    expect(r.stdout).not.toContain("FINDING");
  });

  it("a missing board is a finding by name: a warning with no marker, exit 1 with the marker", () => {
    const warn = run(repo({}));
    expect(warn.status, warn.stderr).toBe(0);
    expect(warn.stdout).toContain(`WARN     ${BOARD_REL}: not measured`);
    const fail = run(repo({ marker: LAYOUT_MARKER_CONTENT }));
    expect(fail.status, fail.stderr).toBe(1);
    expect(fail.stdout).toContain(`FINDING  ${BOARD_REL}: not measured`);
  });
});

describe("state-check.js — exit 2 is could-not-run, never paired with a pass line", () => {
  const expectCouldNotRun = (r: { status: number | null; stdout: string; stderr: string }): void => {
    expect(r.status, r.stdout).toBe(2);
    expect(r.stdout, "exit 2 prints nothing on stdout").toBe("");
    expect(r.stderr).toMatch(/^Error: /);
    expect(r.stderr).toContain("did not run");
  };

  it("no argument exits 2 and prints usage on stderr", () => {
    const r = run();
    expectCouldNotRun(r);
    expect(r.stderr).toContain("Usage: node state-check.js <repo-root>");
  });

  it("a root that does not exist exits 2", () => {
    expectCouldNotRun(run(join(mkTmp("grugops-state-check-gone-"), "does-not-exist")));
  });

  it("a root that is a file exits 2", () => {
    const dir = mkTmp("grugops-state-check-file-");
    const file = join(dir, "not-a-dir");
    writeFileSync(file, "x");
    expectCouldNotRun(run(file));
  });

  it("a directory at the board path exits 2 naming the board file, and is never treated as absent", () => {
    const root = repo({ marker: LAYOUT_MARKER_CONTENT });
    mkdirSync(join(root, BOARD_REL), { recursive: true });
    const r = run(root);
    expectCouldNotRun(r);
    expect(r.stderr).toContain(BOARD_REL);
  });

  // W50-T148: skipped where chmod 000 denies nothing (MODE_000_SKIP): on win32, which keeps only a read-only attribute
  // and still reads a mode-000 file, and as root, which reads it anyway, there is no unreadable file to build.
  it.skipIf(MODE_000_SKIP !== null)("a board that is present and unreadable exits 2 naming it", () => {
    const root = repo({ board: boardOfBytes(100) });
    chmodSync(join(root, BOARD_REL), 0o000);
    const r = run(root);
    chmodSync(join(root, BOARD_REL), 0o644);
    expectCouldNotRun(r);
    expect(r.stderr).toContain(BOARD_REL);
  });
});

// ── Every budget, the JSON form, sanitized output, links and FIFOs (plan 37-04, SPLIT-05, D-10, D-11, D-12) ──

/** Write `rel` under `root`, creating its parent directories. */
function plant(root: string, rel: string, text: string): void {
  const p = join(root, ...rel.split("/"));
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
}

/** Append text to a file of the repository. */
function appendTo(root: string, rel: string, text: string): void {
  const p = join(root, ...rel.split("/"));
  writeFileSync(p, `${readFileSync(p, "utf8")}${text}`);
}

/** `text` padded with one trailing line of `x` to exactly `bytes` UTF-8 bytes. */
function paddedTo(text: string, bytes: number): string {
  const pad = bytes - Buffer.byteLength(text, "utf8");
  if (pad < 2) throw new Error("PREMISE: the text is already at the requested size");
  return `${text}${"x".repeat(pad - 1)}\n`;
}

/** The NFR catalog line for NFR-001, in the one index line form (plan 37-05, D-13). */
const NFR_LINE_001 = "- [NFR-001](nfr/NFR-001.md) Performance: p95 under 300 ms\n";

/** A board that keeps every budget: one Ready row, and an empty Done column last, where appended rows land. */
const CLEAN_BOARD = "# Board\n\n## Ready (WIP unlimited)\n\n- [ABC-001] a ready ticket\n\n## Done (WIP unlimited)\n";

/**
 * A repository that keeps every budget: a board, both index files, a `.gitkeep` keeper in the ticket, NFR and
 * trace directories, one small ticket, and a progress file. Every path comes from the state-layout constants.
 * The trace index is the zero-row generated one, so the trace is fresh (plan 37-09).
 */
function cleanRepo(marker?: string): string {
  const root = mkTmp("grugops-state-check-clean-");
  plant(root, BOARD_REL, CLEAN_BOARD);
  plant(root, TRACEABILITY_REL, ZERO_ROW_INDEX);
  plant(root, NFR_CATALOG_REL, "# NFR catalog\n");
  for (const dir of [TICKETS_REL, NFR_DIR_REL, TRACE_DIR_REL]) plant(root, `${dir}/.gitkeep`, "");
  plant(root, `${TICKETS_REL}/ABC-001.md`, "# ABC-001\n");
  plant(root, PROGRESS_REL, "# Progress\n");
  if (marker !== undefined) plant(root, LAYOUT_MARKER_REL, marker);
  return root;
}

/**
 * A build request the build-request grammar admits (plan 45-04, BR-07), of exactly `bytes` UTF-8 bytes: the question
 * line is padded with `q`, so only the byte budget can break. Every id, pin and sentence is invented (DEC-12,
 * ABC-014), as in scripts/build-request-fixture.test-support.ts, whose forms this text copies inline.
 */
function buildRequestOfBytes(bytes: number, id = "BR-1"): string {
  const text = (question: string): string =>
    "---\n" +
    `id: ${id}\nstatus: open\nsource: design\npin: 0123456789abcdef0123456789abcdef01234567\nraised: 2026-12-01\n` +
    "---\n" +
    `# ${id}: Which store owns the session token\n\n` +
    `## Question\n\n${question}\n\n` +
    "## Upstream IDs\n\n- DEC-12\n\n" +
    "## Options\n\n- (recommended) The server store owns it.\n- The client store owns it.\n\n" +
    "## Blocks\n\n- ABC-014\n\n" +
    "## History\n\n- 2026-12-01: open, by BA/PM\n\n" +
    "## Answer\n";
  const pad = bytes - Buffer.byteLength(text("Q"), "utf8");
  if (pad < 0) throw new Error("PREMISE: the build request is already larger than the requested size");
  const out = text(`Q${"q".repeat(pad)}`);
  expect(Buffer.byteLength(out, "utf8")).toBe(bytes);
  return out;
}

/**
 * One planter per BUDGETS key, each breaking ONLY its own budget in a clean repository. Typed as a Record over
 * the BUDGETS keys, so a key without a planter fails typecheck, and counted against BUDGET_COUNT below, so the
 * table cannot shrink either.
 */
const planters: Record<keyof typeof BUDGETS, (root: string) => void> = {
  boardBytes: (r) => plant(r, BOARD_REL, paddedTo(CLEAN_BOARD, BUDGETS.boardBytes + 1)),
  boardRowChars: (r) => {
    const head = "- [ABC-901] ";
    appendTo(r, BOARD_REL, `\n${head}${"t".repeat(BUDGETS.boardRowChars + 1 - head.length)}\n`);
  },
  boardUpdatedLines: (r) => appendTo(r, BOARD_REL, "\n_Updated: 2026-10-21 by qe\n_Updated: 2026-10-22 by qe\n"),
  indexEntryBytes: (r) => appendTo(r, NFR_CATALOG_REL, `${"e".repeat(BUDGETS.indexEntryBytes + 1)}\n`),
  ticketBytes: (r) => plant(r, `${TICKETS_REL}/ABC-002.md`, paddedTo("# ABC-002\n", BUDGETS.ticketBytes + 1)),
  nfrBytes: (r) => {
    plant(r, `${NFR_DIR_REL}/NFR-001.md`, paddedTo("# NFR-001\n", BUDGETS.nfrBytes + 1));
    appendTo(r, NFR_CATALOG_REL, NFR_LINE_001);
  },
  traceBytes: (r) => plant(r, `${TRACE_DIR_REL}/ABC-083.md`, paddedTo("# ABC-083\n", BUDGETS.traceBytes + 1)),
  // Plan 45-04 (2026-11-26, BR-07): one admitted build request one byte over its per-file budget.
  buildRequestBytes: (r) => plant(r, `${BUILD_REQUESTS_REL}/BR-1.md`, buildRequestOfBytes(BUDGETS.buildRequestBytes + 1)),
  progressBytes: (r) => plant(r, PROGRESS_REL, paddedTo("# Progress\n", BUDGETS.progressBytes + 1)),
  doneRows: (r) =>
    appendTo(
      r,
      BOARD_REL,
      `\n${Array.from({ length: BUDGETS.doneRows + 1 }, (_v, i) => `- [ABC-${700 + i}] done row`).join("\n")}\n`,
    ),
};

/** The finding lines (WARN or FINDING) that name any budget constant; a ROLLABLE line is a report, not a finding. */
function budgetLines(stdout: string): string[] {
  return stdout.split("\n").filter((l) => /^(WARN|FINDING) /.test(l) && l.includes("(BUDGETS."));
}

type JsonFinding = {
  rel: string;
  key: string;
  measured: number | null;
  budget: number;
  unit: string;
  line: number | null;
};
type JsonMoveOnly = { live: string; archive: string; liveCount: number | null; archivedCount: number | null };
type JsonReport = {
  ok: boolean;
  marker: string;
  enforced: boolean;
  findings: JsonFinding[];
  rollable: string[];
  moveOnly: JsonMoveOnly[];
  trace: { compared: boolean; findings: (JsonFinding & { note: string | null })[] };
  unqueued: { folder: string; id: string; by: string }[];
};

/** Run with `--json` and parse stdout, which must be exactly one JSON document on one line. */
function runJson(root: string): { status: number | null; report: JsonReport; stdout: string; stderr: string } {
  const r = run(root, "--json");
  const lines = r.stdout.split("\n").filter((l) => l.length > 0);
  expect(lines, `stdout: ${r.stdout} stderr: ${r.stderr}`).toHaveLength(1);
  return { ...r, report: JSON.parse(lines[0] ?? "") as JsonReport };
}

/** Every C0 code point except newline, DEL and every C1 code point. Built from numbers: no raw byte here. */
const CONTROL_EXCEPT_NEWLINE = new RegExp("[\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]");

describe("state-check.js — every BUDGETS key, under the marker's severity (plan 37-04, D-04, D-05, D-10)", () => {
  it("the planter table covers every BUDGETS key: its size equals BUDGET_COUNT", () => {
    expect(Object.keys(planters).length).toBe(BUDGET_COUNT);
    expect(Object.keys(planters).sort()).toEqual(Object.keys(BUDGETS).sort());
  });

  it("CONTROL: the clean repository (a .gitkeep in the ticket, NFR and trace directories) prints `No findings.` and exits 0", () => {
    for (const marker of [undefined, LAYOUT_MARKER_CONTENT]) {
      const r = run(cleanRepo(marker));
      expect(r.status, r.stderr).toBe(0);
      expect(withoutCounts(r.stdout)).toBe("No findings.\n");
      expect(countLines(r.stdout)).toEqual([
        `MOVE-ONLY ${QUEUE_DONE_REL}: 0 live, 0 archived`,
        `MOVE-ONLY ${DECISIONS_REL}: 0 live, 0 archived`,
      ]);
      expect(r.stderr).toBe("");
    }
  });

  it.each(Object.keys(BUDGETS) as (keyof typeof BUDGETS)[])(
    "a repository with only BUDGETS.%s broken prints WARN lines naming it, and exits 0 with no marker",
    (key) => {
      const root = cleanRepo();
      planters[key](root);
      const r = run(root);
      expect(r.status, r.stderr).toBe(0);
      const lines = budgetLines(r.stdout);
      expect(lines.length, r.stdout).toBe(1);
      for (const l of lines) {
        expect(l, r.stdout).toContain(`(BUDGETS.${key})`);
        expect(l.startsWith("WARN     "), r.stdout).toBe(true);
      }
      expect(r.stdout).toMatch(/^LAYOUT /m);
      expect(r.stdout).not.toContain("FINDING");
      expect(r.stdout).not.toContain("No findings.");
    },
  );

  it.each(Object.keys(BUDGETS) as (keyof typeof BUDGETS)[])(
    "with the D-14 marker, the broken BUDGETS.%s prints a FINDING line and exits 1",
    (key) => {
      const root = cleanRepo(`${LAYOUT_MARKER_CONTENT}\n`);
      planters[key](root);
      const r = run(root);
      expect(r.status, r.stderr).toBe(1);
      const lines = budgetLines(r.stdout);
      expect(lines.length, r.stdout).toBe(1);
      for (const l of lines) {
        expect(l, r.stdout).toContain(`(BUDGETS.${key})`);
        expect(l.startsWith("FINDING  "), r.stdout).toBe(true);
      }
      expect(r.stdout).not.toContain("WARN");
      expect(r.stdout).not.toContain("No findings.");
    },
  );

  it("a missing index file is a finding by name, never a silent pass", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    rmSync(join(root, ...TRACEABILITY_REL.split("/")));
    const r = run(root);
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toContain(`FINDING  ${TRACEABILITY_REL}: not measured`);
  });

  it("findings print in sortFindings order, and two runs print identical output", () => {
    const root = cleanRepo();
    for (const key of Object.keys(planters) as (keyof typeof BUDGETS)[]) planters[key](root);
    const a = run(root);
    const b = run(root);
    expect(a.stdout).toBe(b.stdout);
    const rels = budgetLines(a.stdout).map((l) => l.slice("WARN     ".length).split(":")[0] ?? "");
    expect(rels.length).toBe(BUDGET_COUNT);
    const sorted = [...rels].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
    expect(rels).toEqual(sorted);
  });
});

describe("state-check.js --json — one document { ok, marker, enforced, findings } and nothing else (D-12)", () => {
  it("a clean repository with no marker: ok, marker absent, not enforced, no findings, exit 0", () => {
    const r = runJson(cleanRepo());
    expect(r.status).toBe(0);
    expect(r.report).toEqual({
      ok: true,
      marker: "absent",
      enforced: false,
      findings: [],
      rollable: [],
      moveOnly: [
        { live: QUEUE_DONE_REL, archive: QUEUE_DONE_ARCHIVE_REL, liveCount: 0, archivedCount: 0 },
        { live: DECISIONS_REL, archive: DECISIONS_ARCHIVE_REL, liveCount: 0, archivedCount: 0 },
      ],
      trace: { compared: true, findings: [] },
      // 2026-12-17, plan 49-06 (UNQ-01): the document gained `unqueued`, one { folder, id, by } per UNQUEUED line.
      unqueued: [],
    });
    expect(r.stderr).toBe("");
  });

  it("a broken budget with the marker: ok false exactly when the exit code is 1, and the finding carries every field", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    planters.boardRowChars(root);
    const r = runJson(root);
    expect(r.status).toBe(1);
    expect(r.report.ok).toBe(false);
    expect(r.report.marker).toBe("valid");
    expect(r.report.enforced).toBe(true);
    expect(r.report.findings).toHaveLength(1);
    const f = r.report.findings[0];
    expect(Object.keys(f ?? {})).toEqual(expect.arrayContaining(["rel", "key", "measured", "budget", "unit", "line"]));
    expect(f).toMatchObject({ rel: BOARD_REL, key: "boardRowChars", budget: BUDGETS.boardRowChars, unit: "characters" });
    expect(f?.measured).toBe(BUDGETS.boardRowChars + 1);
    expect(typeof f?.line).toBe("number");
  });

  it("the same finding with no marker is a warning: ok true, not enforced, exit 0, and no LAYOUT line on stdout", () => {
    const root = cleanRepo();
    planters.ticketBytes(root);
    const r = runJson(root);
    expect(r.status).toBe(0);
    expect(r.report.ok).toBe(true);
    expect(r.report.enforced).toBe(false);
    expect(r.report.findings.map((f) => f.key)).toEqual(["ticketBytes"]);
    expect(r.report.findings[0]?.line).toBeNull();
  });

  it("an unrecognized marker is marker invalid and not enforced", () => {
    const root = cleanRepo("layout: v2\n");
    planters.nfrBytes(root);
    const r = runJson(root);
    expect(r.status).toBe(0);
    expect(r.report).toMatchObject({ ok: true, marker: "invalid", enforced: false });
  });

  it("could-not-run with --json is exit 2 with nothing on stdout", () => {
    const r = run(join(mkTmp("grugops-state-check-gone-"), "does-not-exist"), "--json");
    expect(r.status).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain("did not run");
  });

  it("an unknown flag is exit 2 with usage on stderr, never a pass", () => {
    const r = run(cleanRepo(), "--jsno");
    expect(r.status).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain("Usage: node state-check.js <repo-root> [--json]");
  });
});

describe("state-check.js — every printed value is sanitized (T-37-07)", () => {
  const ESC = String.fromCharCode(0x1b);
  const BEL = String.fromCharCode(0x07);
  const CSI = String.fromCharCode(0x9b);
  const DEL = String.fromCharCode(0x7f);

  // A host that refuses a control character in a file name (windows-latest) is a printed, counted skip through
  // the platform-shape corpus (plan 33-05, D-16), never a pass.
  it("a ticket file named with ESC, BEL, DEL and a C1 character prints with them removed, in the text and the JSON", (ctx) => {
      const root = cleanRepo(LAYOUT_MARKER_CONTENT);
      const name = `ABC-0${ESC}[31m${CSI}0${BEL}${DEL}2.md`;
      const clean = "ABC-0[31m02.md";
      const skipped = stageNameOrSkip(
        () => plant(root, `${TICKETS_REL}/${name}`, paddedTo("# ticket\n", BUDGETS.ticketBytes + 1)),
        "scripts/runnable-ref/state-check.test.ts: a ticket named with control characters (plan 37-04)",
      );
      if (skipped !== null) {
        ctx.skip(`W50-T224: ${skipLine(skipped, "the root-argument case beside this one (the same sanitizer)")}`);
      }
      const text = run(root);
      expect(text.status, text.stderr).toBe(1);
      expect(text.stdout).toContain(`FINDING  ${TICKETS_REL}/${clean}: 65,537 bytes`);
      expect(CONTROL_EXCEPT_NEWLINE.test(text.stdout), JSON.stringify(text.stdout)).toBe(false);
      const json = runJson(root);
      expect(CONTROL_EXCEPT_NEWLINE.test(json.stdout), JSON.stringify(json.stdout)).toBe(false);
      expect(json.report.findings.map((f) => f.rel)).toEqual([`${TICKETS_REL}/${clean}`]);
  });

  it("a root argument carrying control characters is echoed on stderr with them removed", () => {
    const gone = join(mkTmp("grugops-state-check-gone-"), `no${ESC}]0;title${BEL}pe${CSI}`);
    const r = run(gone);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("no]0;titlepe");
    expect(CONTROL_EXCEPT_NEWLINE.test(r.stderr), JSON.stringify(r.stderr)).toBe(false);
  });
});

describe("state-check.js — a path that resolves outside the root is refused by name, never measured", () => {
  /**
   * Stage a link through the platform-shape corpus; a host without the privilege reports the case skipped with the
   * row (W50-T226; before Phase 50 the caller printed the row and returned, a pass).
   */
  function linkOrSkip(ctx: TestContext, target: string, at: string, position: string): void {
    const skipped = stageSymlinkOrSkip(
      target,
      at,
      "symlink leaving the repository root",
      `scripts/runnable-ref/state-check.test.ts: ${position} (plan 37-04)`,
    );
    if (skipped !== null) ctx.skip(`W50-T226: ${skipLine(skipped, "scripts/validate.test.ts's lstat cases (the same entry rule)")}`);
  }

  // Plan 37-35 (D-20, flagged folder rule): rewritten, not deleted. Plan 37-04 expected "outside the repository root":
  // a link AT a listed folder is now refused from its lstat as a link on the root chain, whatever it points to.
  it("a symlinked ticket directory pointing outside the repository root is refused as a root-chain link and never listed (plan 37-35)", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const outside = mkTmp("grugops-state-check-outside-");
    writeFileSync(join(outside, "ABC-009.md"), paddedTo("# ABC-009\n", BUDGETS.ticketBytes + 1));
    rmSync(join(root, ...TICKETS_REL.split("/")), { recursive: true, force: true });
    linkOrSkip(ctx, outside, join(root, ...TICKETS_REL.split("/")), "a ticket directory linked outside the root");
    const r = run(root);
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toContain(`FINDING  ${TICKETS_REL}: not measured`);
    expect(r.stdout).toContain(`${TICKETS_REL} ${ctxio.ROOT_CHAIN_LINK_REFUSAL}`);
    expect(r.stdout).not.toContain("ABC-009");
    expect(r.stdout).not.toContain("65,537");
  });

  it("a ticket entry linked to a file outside the root is reported as outside the root and not measured", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const outside = mkTmp("grugops-state-check-outside-");
    writeFileSync(join(outside, "big.md"), paddedTo("# big\n", BUDGETS.ticketBytes + 1));
    const at = join(root, ...TICKETS_REL.split("/"), "ABC-010.md");
    linkOrSkip(ctx, join(outside, "big.md"), at, "a ticket entry linked outside the root");
    const r = run(root);
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toContain(`FINDING  ${TICKETS_REL}/ABC-010.md: not measured`);
    expect(r.stdout).toContain("outside the repository root");
    expect(r.stdout).not.toContain("65,537");
  });

  it("a board linked outside the root is a finding by name and is not read", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const outside = mkTmp("grugops-state-check-outside-");
    writeFileSync(join(outside, "board.md"), paddedTo(CLEAN_BOARD, BUDGETS.boardBytes + 1));
    rmSync(join(root, ...BOARD_REL.split("/")));
    linkOrSkip(ctx, join(outside, "board.md"), join(root, ...BOARD_REL.split("/")), "a board linked outside the root");
    const r = run(root);
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toContain(`FINDING  ${BOARD_REL}: not measured`);
    expect(r.stdout).toContain("outside the repository root");
    expect(r.stdout).not.toContain("24,577");
  });

  it("CONTROL: a ticket entry linked inside the root is not outside the root, and is still not measured (lstat)", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const target = join(root, ...TICKETS_REL.split("/"), "ABC-001.md");
    const at = join(root, ...TICKETS_REL.split("/"), "ABC-011.md");
    linkOrSkip(ctx, target, at, "a ticket entry linked inside the root");
    const r = run(root);
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toContain(`FINDING  ${TICKETS_REL}/ABC-011.md: not measured`);
    expect(r.stdout).toContain("not a regular file");
    expect(r.stdout).not.toContain("outside the repository root");
  });
});

/**
 * Stage a FIFO through the platform-shape corpus (plan 33-05, D-16): `mkfifo` followed by `isFIFO()`, so a
 * host that cannot make one reports the case skipped with the row (W50-T225; before Phase 50 the caller printed
 * the row and returned, a pass) instead of passing a case that measured nothing.
 */
function fifoAtOrSkip(ctx: TestContext, at: string, position: string): void {
  const skipped = stageShapeOrSkip("FIFO", at, `scripts/runnable-ref/state-check.test.ts: ${position} (plan 37-04)`);
  if (skipped !== null) {
    ctx.skip(`W50-T225: ${skipLine(skipped, "the directory-at-the-board-path case (the same stat-before-open rule)")}`);
  }
  expect(statSync(at).isFIFO(), "PREMISE: the planted path is not a FIFO").toBe(true);
}

describe("state-check.js — the build-request byte budget (plan 45-04, BR-07, T-45-11, T-45-12)", () => {
  const BR_1 = `${BUILD_REQUESTS_REL}/BR-1.md`;

  it("a build request of exactly BUDGETS.buildRequestBytes bytes with the marker: `No findings.`, exit 0", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, BR_1, buildRequestOfBytes(BUDGETS.buildRequestBytes));
    const r = run(root);
    expect(r.status, r.stdout).toBe(0);
    expect(withoutCounts(r.stdout)).toBe("No findings.\n");
  });

  it("one byte over with the marker: one FINDING naming the file, the measure and the budget, exit 1", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, BR_1, buildRequestOfBytes(BUDGETS.buildRequestBytes + 1));
    const r = run(root);
    expect(r.status, r.stdout).toBe(1);
    expect(budgetLines(r.stdout)).toEqual([`FINDING  ${BR_1}: 8,193 bytes, budget 8,192 bytes (BUDGETS.buildRequestBytes)`]);
  });

  it("a .gitkeep and an over-budget dot-named file in the folder are never measured", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${BUILD_REQUESTS_REL}/.gitkeep`, "");
    plant(root, `${BUILD_REQUESTS_REL}/.draft.md`, paddedTo("# draft\n", BUDGETS.buildRequestBytes + 100));
    const r = run(root);
    expect(r.status, r.stdout).toBe(0);
    expect(withoutCounts(r.stdout)).toBe("No findings.\n");
  });

  it("a file where the folder should be is an unmeasured finding naming the folder", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, BUILD_REQUESTS_REL, "not a folder\n");
    const r = run(root);
    expect(r.status, r.stdout).toBe(1);
    const lines = budgetLines(r.stdout);
    expect(lines, r.stdout).toHaveLength(1);
    expect(lines[0]).toContain(`FINDING  ${BUILD_REQUESTS_REL}: not measured`);
    expect(lines[0]).toContain("(BUDGETS.buildRequestBytes)");
  });

  it("a FIFO named BR-2.md is reported as not a regular file in bounded time, never opened", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    mkdirSync(join(root, ...BUILD_REQUESTS_REL.split("/")), { recursive: true });
    fifoAtOrSkip(ctx, join(root, ...`${BUILD_REQUESTS_REL}/BR-2.md`.split("/")), "a FIFO in the build-request folder");
    const r = spawnSync(process.execPath, [HOST_JS, root], { encoding: "utf8", timeout: 15_000 });
    expect(r.error, "the check did not finish in bounded time: it opened the FIFO").toBeUndefined();
    expect(r.status, r.stdout).toBe(1);
    const lines = budgetLines(r.stdout ?? "");
    expect(lines.filter((l) => l.includes(`${BUILD_REQUESTS_REL}/BR-2.md`) && l.includes("not a regular file")), r.stdout).toHaveLength(1);
  });
});

// ── Every build-request file passes through the one grammar on the host (plan 45-04, D-05, T-45-12, T-45-13) ──────
//
// state-check embeds scripts/build-request-model.ts and parses each record of the build-request folder with it. A
// refusal is a `build-request-refused` finding naming the file and the code, under the marker's severity like every
// other finding; no file text reaches the output. A record that is not a regular file is the budget pass's finding by
// name and is never opened; a name that is not `BR-<n>.md` is refused by its name without being opened. state-check
// reads no clock and runs no git for this.

/**
 * The text of one build-request file (plan 45-04, D-05), invented throughout (DEC-12, ABC-014, `human:jane.example`),
 * in the forms of scripts/build-request-fixture.test-support.ts. Each option plants one defect; none gives an
 * admitted `open` request.
 */
type BuildRequestTextOptions = {
  readonly id?: string;
  readonly status?: string;
  readonly extraFrontmatter?: string;
  readonly question?: string;
  readonly withoutOptions?: boolean;
  readonly history?: string;
  readonly answer?: string;
};
function buildRequestDoc(o: BuildRequestTextOptions = {}): string {
  const id = o.id ?? "BR-1";
  return (
    "---\n" +
    `id: ${id}\nstatus: ${o.status ?? "open"}\nsource: design\npin: 0123456789abcdef0123456789abcdef01234567\nraised: 2026-12-01\n` +
    (o.extraFrontmatter ?? "") +
    "---\n" +
    `# ${id}: Which store owns the session token\n\n` +
    `## Question\n\n${o.question ?? "Which store owns the session token after sign-out?"}\n\n` +
    "## Upstream IDs\n\n- DEC-12\n\n" +
    (o.withoutOptions === true ? "" : "## Options\n\n- (recommended) The server store owns it.\n- The client store owns it.\n\n") +
    "## Blocks\n\n- ABC-014\n\n" +
    `## History\n\n${o.history ?? "- 2026-12-01: open, by BA/PM"}\n\n` +
    `## Answer\n${o.answer ?? ""}`
  );
}

/** The marker a refused file carries; no output of either program may quote it (T-45-13). */
const PLANTED_MARKER = "PLANTED-INJECTION-MARKER-45-04";

/** One refused build-request file per planned defect: its file name, its text and the code the one grammar gives. */
const REFUSED_BUILD_REQUESTS: readonly { readonly what: string; readonly name: string; readonly text: string; readonly code: string }[] = [
  { what: "an unknown frontmatter key", name: "BR-1.md", text: buildRequestDoc({ extraFrontmatter: `${PLANTED_MARKER}: x\n` }), code: "unknown-key" },
  { what: "a missing section", name: "BR-1.md", text: buildRequestDoc({ withoutOptions: true }), code: "bad-section" },
  {
    what: "a History line outside the closed forms",
    name: "BR-1.md",
    text: buildRequestDoc({ history: `- 2026-12-01: opened by BA/PM ${PLANTED_MARKER}` }),
    code: "bad-history-line",
  },
  {
    what: "an `answered` entry by BA/PM",
    name: "BR-1.md",
    text: buildRequestDoc({
      status: "answered",
      history:
        "- 2026-12-01: open, by BA/PM\n- 2026-12-03: carried, by human:jane.example\n" +
        "- 2026-12-09: answered, by BA/PM, pin 89abcdef0123456789abcdef0123456789abcdef",
      answer: "\nDEC-12 at the new pin says the server store owns it.\n",
    }),
    code: "bad-transition",
  },
  { what: "a file named notes.md", name: "notes.md", text: buildRequestDoc(), code: "bad-file-name" },
  { what: "a file named BR-01.md", name: "BR-01.md", text: buildRequestDoc(), code: "bad-file-name" },
  { what: "a frontmatter id that differs from the file name", name: "BR-1.md", text: buildRequestDoc({ id: "BR-2" }), code: "id-mismatch" },
];

// ── A `risk` pin in consult.lenses.pin (plan 47-24, GAP-47-15-R07, CON-07, S-08) ────────────────────────────────
//
// The risk lens joins a consult panel only when the routing pass says the question calls for it. Run M7b of the 47-15
// red team showed a host's state-check printing `No findings.` over a config that pins it. state-check now reads the
// factory config and reports the CON-07 line of install/consult-pin.ts, the line the structure validator and the
// installer print, as a `consult-risk-pin` finding under the marker's severity. A config it cannot read as a regular
// file, or that does not parse, gives no such finding: state-check is not the config's validator.

/** A factory config whose `consult.lenses.pin` is `pin`. */
function consultConfig(pin: readonly string[]): string {
  return `${JSON.stringify({ consult: { mode: "panel", lenses: { pin } } }, null, 2)}\n`;
}

/** The findings and warnings of a run, by their line prefix. */
function findingLines(stdout: string): string[] {
  return stdout.split("\n").filter((l) => l.startsWith("FINDING  ") || l.startsWith("WARN     "));
}

describe("state-check.js — a `risk` pin in consult.lenses.pin is a consult-risk-pin finding (plan 47-24, CON-07)", () => {
  const RISK_PIN_FINDING = `${FACTORY_CONFIG_REL}: ${consultRiskPinLine()} (consult-risk-pin)`;

  it("with a valid marker, a risk pin is one FINDING carrying the CON-07 line, and the run exits 1", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, FACTORY_CONFIG_REL, consultConfig(["finance", "risk"]));
    const r = run(root);
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(1);
    expect(findingLines(r.stdout), r.stdout).toEqual([`FINDING  ${RISK_PIN_FINDING}`]);
    const j = runJson(root);
    expect(j.status).toBe(1);
    expect(j.report.findings.filter((f) => f.key === "consult-risk-pin")).toEqual([
      { rel: FACTORY_CONFIG_REL, key: "consult-risk-pin", measured: null, budget: null, unit: null, line: null, note: consultRiskPinLine() },
    ]);
  });

  it("without the marker the same risk pin is a WARN line and the run exits 0", () => {
    const root = cleanRepo();
    plant(root, FACTORY_CONFIG_REL, consultConfig(["risk"]));
    const r = run(root);
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    expect(findingLines(r.stdout), r.stdout).toEqual([`WARN     ${RISK_PIN_FINDING}`]);
  });

  it.each([
    { what: "no config file", body: null },
    { what: "a config with no consult key", body: '{ "mode": "lean" }\n' },
    { what: "a pin without risk", body: consultConfig(["finance"]) },
    { what: "a pin naming Risk (not the risk lens; the validator reports it)", body: consultConfig(["Risk"]) },
  ])("$what gives no consult-risk-pin finding: `No findings.`, exit 0", ({ body }) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    if (body !== null) plant(root, FACTORY_CONFIG_REL, body);
    const r = run(root);
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    expect(withoutCounts(r.stdout)).toBe("No findings.\n");
  });

  it("a config that is not JSON, or is a directory, is not parsed and gives no consult-risk-pin finding", () => {
    for (const shape of ["not json", "directory"] as const) {
      const root = cleanRepo(LAYOUT_MARKER_CONTENT);
      if (shape === "not json") plant(root, FACTORY_CONFIG_REL, '{ "consult": { "lenses": { "pin": ["risk"] } }\n');
      else mkdirSync(join(root, ...FACTORY_CONFIG_REL.split("/")), { recursive: true });
      const r = run(root);
      expect(r.status, `${shape}: ${r.stdout}${r.stderr}`).toBe(0);
      expect(r.stdout, shape).not.toContain("consult-risk-pin");
    }
  });

  it("a config that is a symbolic link to a risk-pin file is not followed and gives no consult-risk-pin finding", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${STATE_ROOT_REL}/elsewhere/factory.config.json`, consultConfig(["risk"]));
    mkdirSync(join(root, GRUGOPS_DIR_REL), { recursive: true });
    const skipped = stageSymlinkOrSkip(
      join(root, ...STATE_ROOT_REL.split("/"), "elsewhere", "factory.config.json"),
      join(root, ...FACTORY_CONFIG_REL.split("/")),
      "symlink to a regular file",
      "scripts/runnable-ref/state-check.test.ts: a link at the factory config (plan 47-24)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T226: ${skipLine(skipped, "the not-JSON and directory case beside this one (the same read rule)")}`);
    }
    const r = run(root);
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    expect(r.stdout).not.toContain("consult-risk-pin");
  });
});

describe("state-check.js — reads no clock and runs no process (plan 45-04 prohibition)", () => {
  it("the committed state-check.js imports no process module and names no clock: build-request ages and answers are upstream.js requests' job", () => {
    const src = readFileSync(CHECK_JS, "utf8");
    const specifiers = [...src.matchAll(/^import [^;]*? from "([^"]+)";/gm)].map((m) => m[1]);
    expect(specifiers.length).toBeGreaterThan(0);
    for (const banned of ["node:child_process", "node:worker_threads", "node:cluster"]) expect(specifiers, banned).not.toContain(banned);
    const ids = identifierTexts(ts.createSourceFile("state-check.js", src, ts.ScriptTarget.Latest, true));
    for (const clock of ["Date", "performance", "hrtime"]) expect(ids.has(clock), `state-check.js names ${clock}`).toBe(false);
  });
});

/** The repository root of this checkout, for the v3.0.0 comparison below. */
const REPO_ROOT = join(import.meta.dirname, "..", "..");

describe("state-check.js — every build-request file passes through the one grammar (plan 45-04, D-05)", () => {
  it("an admitted build request with the marker: `No findings.`, exit 0", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${BUILD_REQUESTS_REL}/BR-1.md`, buildRequestDoc());
    const r = run(root);
    expect(r.status, r.stdout).toBe(0);
    expect(withoutCounts(r.stdout)).toBe("No findings.\n");
  });

  it("an open build request withdrawn on a named human's word, with the marker: `No findings.`, exit 0 (plan 45-12, G-45-9)", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(
      root,
      `${BUILD_REQUESTS_REL}/BR-1.md`,
      buildRequestDoc({
        status: "withdrawn",
        history: "- 2026-12-01: open, by BA/PM\n- 2026-12-02: withdrawn, by human:jane.example: floor conflict, the work is re-planned",
      }),
    );
    const r = run(root);
    expect(r.status, r.stdout).toBe(0);
    expect(withoutCounts(r.stdout)).toBe("No findings.\n");
  });

  it.each(REFUSED_BUILD_REQUESTS)("$what is one build-request-refused finding ($code) naming the file", ({ name, text, code }) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const rel = `${BUILD_REQUESTS_REL}/${name}`;
    plant(root, rel, text);
    const r = run(root);
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(1);
    const lines = r.stdout.split("\n").filter((l) => l.startsWith("FINDING  "));
    expect(lines, r.stdout).toEqual([`FINDING  ${rel}: refused by the build-request grammar (${code}) (build-request-refused)`]);
    expect(`${r.stdout}${r.stderr}`).not.toContain(PLANTED_MARKER);
  });

  it("without the marker the same refusal is a WARN line and the run exits 0", () => {
    const root = cleanRepo();
    plant(root, `${BUILD_REQUESTS_REL}/BR-1.md`, buildRequestDoc({ id: "BR-2" }));
    const r = run(root);
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).toContain(`WARN     ${BUILD_REQUESTS_REL}/BR-1.md: refused by the build-request grammar (id-mismatch) (build-request-refused)`);
  });

  it(`the refusal quotes no file text: a refused build-request file whose line is ${PLANTED_MARKER} never shows it, in text or JSON`, () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${BUILD_REQUESTS_REL}/BR-1.md`, buildRequestDoc({ extraFrontmatter: `${PLANTED_MARKER}\n` }));
    const r = run(root);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain(`FINDING  ${BUILD_REQUESTS_REL}/BR-1.md: refused by the build-request grammar (`);
    expect(`${r.stdout}${r.stderr}`).not.toContain(PLANTED_MARKER);
    const j = runJson(root);
    expect(j.stdout).not.toContain(PLANTED_MARKER);
    expect(j.report.findings.filter((f) => f.key === "build-request-refused").map((f) => f.rel)).toEqual([`${BUILD_REQUESTS_REL}/BR-1.md`]);
  });

  it("a FIFO named `pipe` is refused by its name in bounded time, never opened", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    mkdirSync(join(root, ...BUILD_REQUESTS_REL.split("/")), { recursive: true });
    fifoAtOrSkip(ctx, join(root, ...`${BUILD_REQUESTS_REL}/pipe`.split("/")), "a FIFO named pipe in the build-request folder");
    const r = spawnSync(process.execPath, [HOST_JS, root], { encoding: "utf8", timeout: 15_000 });
    expect(r.error, "the check did not finish in bounded time: it opened the FIFO").toBeUndefined();
    expect(r.status, r.stdout).toBe(1);
    const lines = (r.stdout ?? "").split("\n").filter((l) => l.startsWith("FINDING  "));
    expect(lines, r.stdout).toEqual([`FINDING  ${BUILD_REQUESTS_REL}/pipe: refused by the build-request grammar (bad-file-name) (build-request-refused)`]);
  });

  it("a symbolic link named BR-3.md is the budget's not-a-regular-file finding and is never parsed", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${STATE_ROOT_REL}/elsewhere/BR-3.md`, buildRequestDoc({ id: "BR-3" }));
    mkdirSync(join(root, ...BUILD_REQUESTS_REL.split("/")), { recursive: true });
    const skipped = stageSymlinkOrSkip(
      join(root, ...STATE_ROOT_REL.split("/"), "elsewhere", "BR-3.md"),
      join(root, ...BUILD_REQUESTS_REL.split("/"), "BR-3.md"),
      "symlink to a regular file",
      "scripts/runnable-ref/state-check.test.ts: a link in the build-request folder (plan 45-04)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T226: ${skipLine(skipped, "the FIFO case beside this one (the same lstat rule)")}`);
    }
    const r = run(root);
    expect(r.status, r.stdout).toBe(1);
    const lines = r.stdout.split("\n").filter((l) => l.startsWith("FINDING  "));
    expect(lines, r.stdout).toHaveLength(1);
    expect(lines[0]).toContain(`${BUILD_REQUESTS_REL}/BR-3.md: not measured`);
    expect(lines[0]).toContain("not a regular file");
    expect(r.stdout).not.toContain("build-request-refused");
  });

  it("an oversized BR-1.md: this state-check reports the budget; the v3.0.0 state-check prints `No findings.` (the blind spot runnable-version-skew covers)", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${BUILD_REQUESTS_REL}/BR-1.md`, buildRequestOfBytes(BUDGETS.buildRequestBytes + 1));
    const now = run(root);
    expect(now.status, now.stdout).toBe(1);
    expect(budgetLines(now.stdout)).toEqual([
      `FINDING  ${BUILD_REQUESTS_REL}/BR-1.md: 8,193 bytes, budget 8,192 bytes (BUDGETS.buildRequestBytes)`,
    ]);
    const tag = spawnSync("git", ["rev-parse", "-q", "--verify", "refs/tags/v3.0.0"], { cwd: REPO_ROOT, encoding: "utf8" });
    if (tag.status !== 0) {
      console.warn(
        "SKIPPED (plan 45-04): tag v3.0.0 is absent from this clone, so the v3.0.0 state-check was not run; " +
          "only this state-check's half of the comparison ran",
      );
      return; // skip-census: partial-arm
    }
    const old = spawnSync("git", ["show", "v3.0.0:scripts/runnable-ref/state-check.js"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
    expect(old.status, old.stderr).toBe(0);
    const scratch = mkTmp("grugops-state-check-v3.0.0-");
    const oldJs = join(scratch, "state-check.js");
    writeFileSync(oldJs, old.stdout);
    const then = spawnSync(process.execPath, [oldJs, root], { encoding: "utf8", cwd: scratch });
    // win32: the released v3.0.0 state-check carries C1 (fixed in bf00b389 for the current runnables; W50-T176,
    // decided by the named human at the 50-02 checkpoint, option assert-v300-c1): it finds no composed trace path below
    // the root and stops with exit 2 and its could-not-run line. A tagged release cannot change, so that is asserted.
    if (process.platform === "win32") {
      expect(then.status, `${then.stdout}${then.stderr}`).toBe(2);
      expect(then.stdout, `${then.stdout}${then.stderr}`).toBe("");
      expect(then.stderr).toContain("is not below the repository root, so it was not read.");
      return; // skip-census: asserted-arm
    }
    expect(then.status, `${then.stdout}${then.stderr}`).toBe(0);
    expect(withoutCounts(then.stdout)).toBe("No findings.\n");
  });
});

describe("state-check.js — a FIFO at a state path never hangs the check (T-37-31)", () => {
  it("a FIFO at the board path exits 2 naming the board, in bounded time", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    rmSync(join(root, ...BOARD_REL.split("/")));
    fifoAtOrSkip(ctx, join(root, ...BOARD_REL.split("/")), "a FIFO at the board path");
    const r = spawnSync(process.execPath, [HOST_JS, root], { encoding: "utf8", timeout: 15_000 });
    expect(r.error, "the check did not finish in bounded time").toBeUndefined();
    expect(r.status).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain(BOARD_REL);
  });

  it("a FIFO ending .md in the ticket directory is a finding by name, never opened", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    fifoAtOrSkip(ctx, join(root, ...TICKETS_REL.split("/"), "ABC-077.md"), "a FIFO in the ticket directory");
    const r = spawnSync(process.execPath, [HOST_JS, root], { encoding: "utf8", timeout: 15_000 });
    expect(r.error, "the check did not finish in bounded time").toBeUndefined();
    expect(r.status).toBe(1);
    expect(r.stdout).toContain(`FINDING  ${TICKETS_REL}/ABC-077.md: not measured`);
  });
});

describe("state-check.ts is read-only: its syntax tree calls no file-mutating API (SPLIT-05 concurrency)", () => {
  const source = readFileSync(CHECK_TS, "utf8");
  const sf = ts.createSourceFile(CHECK_TS, source, ts.ScriptTarget.ES2022, true);
  const calls: ts.CallExpression[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isCallExpression(n)) calls.push(n);
    n.forEachChild(visit);
  };
  visit(sf);

  /** The called name: the identifier, or the last property of a property access. */
  const calleeName = (c: ts.CallExpression): string => {
    const e = c.expression;
    if (ts.isIdentifier(e)) return e.text;
    if (ts.isPropertyAccessExpression(e)) return e.name.text;
    return `<${ts.SyntaxKind[e.kind]}>`;
  };

  /** Writing to the two standard streams is output, not a file write. */
  const STREAM_WRITES = new Set(["process.stdout.write", "process.stderr.write"]);
  const MUTATING =
    /^(write|writev|writeFile|appendFile|rename|unlink|rm|rmdir|mkdir|mkdtemp|copyFile|cp|symlink|link|truncate|ftruncate|chmod|lchmod|fchmod|chown|lchown|fchown|utimes|lutimes|futimes|createWriteStream|watch|watchFile)(Sync)?$/;

  it("PREMISE: the walk saw the reader's open and the output writes", () => {
    expect(calls.length).toBeGreaterThan(50);
    expect(calls.map(calleeName)).toContain("openSync");
    expect(calls.map((c) => c.expression.getText(sf))).toContain("process.stdout.write");
  });

  // 2026-10-22, plan 37-09: node:crypto joins. The embedded note reader's seal check hashes a note with
  // createHash, which reads only; every specifier is still a `node:` builtin, and no other module is imported.
  it("imports node:crypto, node:fs and node:path only", () => {
    const specifiers = sf.statements
      .filter(ts.isImportDeclaration)
      .map((d) => (d.moduleSpecifier as ts.StringLiteral).text)
      .sort();
    expect([...new Set(specifiers)]).toEqual(["node:crypto", "node:fs", "node:path"]);
  });

  it("calls no write, rename, unlink, rm, rmdir, mkdir, copyFile, symlink, truncate or appendFile API", () => {
    const hits = calls
      .filter((c) => MUTATING.test(calleeName(c)) && !STREAM_WRITES.has(c.expression.getText(sf)))
      .map((c) => c.expression.getText(sf));
    expect(hits).toEqual([]);
  });

  it("calls nothing through a computed member, so no API name can hide from the walk", () => {
    const hits = calls.filter((c) => ts.isElementAccessExpression(c.expression)).map((c) => c.getText(sf));
    expect(hits).toEqual([]);
  });

  it("opens no descriptor with a w, a or r+ flag, or with O_WRONLY, O_RDWR, O_CREAT, O_APPEND or O_TRUNC", () => {
    const opens = calls.filter((c) => /^(open|openSync)$/.test(calleeName(c)));
    expect(opens.length).toBeGreaterThan(0);
    for (const c of opens) {
      const flag = c.arguments[1];
      expect(flag, c.getText(sf)).toBeDefined();
      const text = flag?.getText(sf) ?? "";
      expect(text, c.getText(sf)).not.toMatch(/O_WRONLY|O_RDWR|O_CREAT|O_APPEND|O_TRUNC/);
      if (flag !== undefined && ts.isStringLiteral(flag)) expect(flag.text).toBe("r");
      expect(text).toMatch(/O_RDONLY|^["']r["']$/);
    }
  });
});

// ── The NFR index against the NFR files, on a host (plan 37-05, D-13, SPLIT-02) ──────────────────────

/** The stdout lines that carry an NFR integrity finding. */
function nfrLines(stdout: string): string[] {
  return stdout.split("\n").filter((l) => /\(nfr-[a-z-]+\)$/.test(l));
}

/** A clean repository whose catalog indexes NFR-001 and NFR-002 and whose nfr/ holds both files beside .gitkeep. */
function nfrRepo(marker?: string): string {
  const root = cleanRepo(marker);
  appendTo(root, NFR_CATALOG_REL, `${NFR_LINE_001}- [NFR-002](nfr/NFR-002.md) Security: TLS 1.3 on every endpoint\n`);
  plant(root, `${NFR_DIR_REL}/NFR-001.md`, "# NFR-001\n");
  plant(root, `${NFR_DIR_REL}/NFR-002.md`, "# NFR-002\n");
  return root;
}

describe("state-check.js — the NFR index and the NFR files agree, checked on a host (plan 37-05, D-13)", () => {
  it("CONTROL: an index and nfr/ that agree, with nfr/.gitkeep present, print no NFR finding", () => {
    for (const marker of [undefined, LAYOUT_MARKER_CONTENT]) {
      const r = run(nfrRepo(marker));
      expect(r.status, r.stderr).toBe(0);
      expect(nfrLines(r.stdout), r.stdout).toEqual([]);
      expect(r.stdout).toContain("No findings.");
    }
  });

  it("removing one NFR file prints one WARN finding naming that NFR, and exits 0 with no marker", () => {
    const root = nfrRepo();
    rmSync(join(root, ...`${NFR_DIR_REL}/NFR-002.md`.split("/")));
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    const lines = nfrLines(r.stdout);
    expect(lines, r.stdout).toHaveLength(1);
    expect(lines[0]).toMatch(/^WARN {5}/);
    expect(lines[0]).toContain(`${NFR_DIR_REL}/NFR-002.md`);
    expect(lines[0]).toContain("(nfr-missing-file)");
    expect(r.stdout).not.toContain("No findings.");
  });

  it("the same with the D-14 marker prints a FINDING line and exits 1", () => {
    const root = nfrRepo(LAYOUT_MARKER_CONTENT);
    rmSync(join(root, ...`${NFR_DIR_REL}/NFR-002.md`.split("/")));
    const r = run(root);
    expect(r.status, r.stderr).toBe(1);
    const lines = nfrLines(r.stdout);
    expect(lines, r.stdout).toHaveLength(1);
    expect(lines[0]).toMatch(/^FINDING {2}/);
    expect(lines[0]).toContain("NFR-002");
  });

  it("an unindexed file, a wrong link and a malformed line are each one finding, in --json with null budget and unit", () => {
    const root = nfrRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${NFR_DIR_REL}/NFR-003.md`, "# NFR-003\n");
    appendTo(root, NFR_CATALOG_REL, "- [NFR-009](nfr/../../../etc/passwd) traversal\n- [NFR-004] no link\n");
    const r = runJson(root);
    expect(r.status, r.stderr).toBe(1);
    const nfrKeys = r.report.findings.map((f) => `${f.key}|${f.rel}`).filter((k) => k.startsWith("nfr-"));
    expect(nfrKeys.sort()).toEqual(
      [
        `nfr-link-mismatch|${NFR_CATALOG_REL}`,
        `nfr-malformed-line|${NFR_CATALOG_REL}`,
        `nfr-missing-file|${NFR_DIR_REL}/NFR-009.md`,
        `nfr-unindexed-file|${NFR_DIR_REL}/NFR-003.md`,
      ].sort(),
    );
    for (const f of r.report.findings.filter((x) => x.key.startsWith("nfr-"))) {
      expect(f.budget).toBeNull();
      expect(f.unit).toBeNull();
      expect(f.measured).toBeNull();
    }
  });

  it("an absent nfr/ directory with zero index lines prints no NFR finding", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    rmSync(join(root, ...NFR_DIR_REL.split("/")), { recursive: true });
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    expect(nfrLines(r.stdout)).toEqual([]);
  });

  it("an absent catalog is a finding by name, and every NFR file is then unindexed", () => {
    const root = nfrRepo(LAYOUT_MARKER_CONTENT);
    rmSync(join(root, ...NFR_CATALOG_REL.split("/")));
    const r = run(root);
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toContain(`FINDING  ${NFR_CATALOG_REL}: not measured`);
    expect(nfrLines(r.stdout).filter((l) => l.includes("(nfr-unindexed-file)"))).toHaveLength(2);
  });
});

// ── Rollable surfaces, dated progress entries and the move-only report (plan 37-05, D-07, D-08, D-09) ──

/** The ROLLABLE lines of a run's stdout. */
function rollableLines(stdout: string): string[] {
  return stdout.split("\n").filter((l) => l.startsWith("ROLLABLE "));
}

/** `count` Done rows, appended to the clean board's Done column, which is its last column. */
function addDoneRows(root: string, count: number): void {
  appendTo(root, BOARD_REL, `\n${Array.from({ length: count }, (_v, i) => `- [ABC-${500 + i}] done row`).join("\n")}\n`);
}

/** A progress file of exactly BUDGETS.progressBytes + 1 bytes holding two dated status entries. */
const PROGRESS_TWO_DATED = paddedTo(
  "# Progress\n\n## 2026-10-20 — sweep\nswept\n\n## 2026-10-21\nswept again\n",
  BUDGETS.progressBytes + 1,
);

/** A progress file of the same size holding only standing sections. */
const PROGRESS_STANDING = paddedTo(
  "# Progress\n\n## Standing directive 2026-10-21\nkeep reading\n\n## What works\nmost\n",
  BUDGETS.progressBytes + 1,
);

/** A fenced example of a progress entry: its dated heading sits inside a backtick fence (plan 37-23, WR-02). */
const FENCED_EXAMPLE = "```markdown\n## 2020-01-01 example entry\nwhat an entry looks like\n```\n";

/** Over budget; its only dated heading is the fenced example, beside a `## Standing directive` section. */
const PROGRESS_FENCED_ONLY = paddedTo(
  `# Progress\n\n## Standing directive\nkeep reading\n\n${FENCED_EXAMPLE}\n`,
  BUDGETS.progressBytes + 1,
);

/** The same, with a real dated entry above the fence: the fence is that entry's content. */
const PROGRESS_REAL_ABOVE_FENCE = paddedTo(
  `# Progress\n\n## 2026-10-01 real entry\ndid things\n\n${FENCED_EXAMPLE}\n## Standing directive\nkeep reading\n`,
  BUDGETS.progressBytes + 1,
);

describe("state-check.js — ROLLABLE: the surfaces the daily sweep rolls (plan 37-05, D-07, D-08, D-09)", () => {
  it(`${BUDGETS.doneRows + 1} Done rows print one ROLLABLE line for done naming state-roll; ${BUDGETS.doneRows} print none`, () => {
    const root = cleanRepo();
    addDoneRows(root, BUDGETS.doneRows + 1);
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    expect(rollableLines(r.stdout)).toEqual([
      `ROLLABLE  done: 21 rows, keeps 20 rows (BUDGETS.doneRows) — run node tools/grugops/state-roll.js ${root}`,
    ]);
    const atBudget = cleanRepo();
    addDoneRows(atBudget, BUDGETS.doneRows);
    expect(rollableLines(run(atBudget).stdout)).toEqual([]);
  });

  it("a progress file over budget with two dated entries is rollable, and its finding carries no standing-section note", () => {
    const root = cleanRepo();
    plant(root, PROGRESS_REL, PROGRESS_TWO_DATED);
    const r = run(root);
    expect(rollableLines(r.stdout)).toEqual([
      `ROLLABLE  progress: 16,385 bytes, keeps 16,384 bytes (BUDGETS.progressBytes) — run node tools/grugops/state-roll.js ${root}`,
    ]);
    expect(budgetLines(r.stdout)).toEqual([`WARN     ${PROGRESS_REL}: 16,385 bytes, budget 16,384 bytes (BUDGETS.progressBytes)`]);
  });

  it("the same size with only standing sections is not rollable, and its finding names each standing heading and memory-bank/50-decisions/", () => {
    const root = cleanRepo();
    plant(root, PROGRESS_REL, PROGRESS_STANDING);
    const r = run(root);
    expect(rollableLines(r.stdout)).toEqual([]);
    const lines = budgetLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("`## Standing directive 2026-10-21`");
    expect(lines[0]).toContain("`## What works`");
    expect(lines[0]).toContain(`${DECISIONS_REL}/`);
  });

  it("WR-02: a dated heading inside a fenced block is no entry: not ROLLABLE, and the D-09 note names `## Standing directive` and the decisions folder (plan 37-23)", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, PROGRESS_REL, PROGRESS_FENCED_ONLY);
    const r = run(root);
    expect(r.status, r.stderr).toBe(1);
    expect(rollableLines(r.stdout).filter((l) => l.startsWith("ROLLABLE  progress"))).toEqual([]);
    const lines = budgetLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^FINDING /);
    expect(lines[0]).toContain("`## Standing directive`");
    expect(lines[0]).toContain(`${DECISIONS_REL}/`);
    expect(lines[0]).not.toContain("2020-01-01");
  });

  it("WR-02: the same file with a real dated entry above the fence is ROLLABLE (plan 37-23)", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, PROGRESS_REL, PROGRESS_REAL_ABOVE_FENCE);
    const r = run(root);
    expect(r.status, r.stderr).toBe(1);
    expect(rollableLines(r.stdout).filter((l) => l.startsWith("ROLLABLE  progress"))).toHaveLength(1);
    const lines = budgetLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).not.toContain(`${DECISIONS_REL}/`);
  });

  it("--json carries rollable [\"done\", \"progress\"] in that fixed order when both apply", () => {
    const root = cleanRepo();
    plant(root, PROGRESS_REL, PROGRESS_TWO_DATED);
    addDoneRows(root, BUDGETS.doneRows + 3);
    const r = runJson(root);
    expect(r.report.rollable).toEqual(["done", "progress"]);
    const text = run(root);
    expect(rollableLines(text.stdout).map((l) => l.split(":")[0])).toEqual(["ROLLABLE  done", "ROLLABLE  progress"]);
  });

  it("a ROLLABLE line never changes the exit code by itself: the budget finding does, by the marker", () => {
    const warn = cleanRepo();
    addDoneRows(warn, BUDGETS.doneRows + 1);
    expect(run(warn).status).toBe(0);
    const enforced = cleanRepo(LAYOUT_MARKER_CONTENT);
    addDoneRows(enforced, BUDGETS.doneRows + 1);
    const r = runJson(enforced);
    expect(r.status).toBe(1);
    expect(r.report.findings.map((f) => f.key)).toEqual(["doneRows"]);
    expect(r.report.rollable).toEqual(["done"]);
  });
});

describe("state-check.js — MOVE-ONLY: a move leaves one copy (plan 37-05, SPLIT-06, v3.0 D-7)", () => {
  it("a name in both .grugops/queue/done/ and its archive folder is one finding naming both paths", () => {
    const root = cleanRepo();
    plant(root, `${QUEUE_DONE_REL}/T-1.md`, "# T-1\n");
    plant(root, `${QUEUE_DONE_ARCHIVE_REL}/T-1.md`, "# T-1\n");
    plant(root, `${QUEUE_DONE_ARCHIVE_REL}/T-0.md`, "# T-0\n");
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    const copies = r.stdout.split("\n").filter((l) => l.endsWith("(move-only-copy)"));
    expect(copies).toHaveLength(1);
    expect(copies[0]).toMatch(/^WARN {5}/);
    expect(copies[0]).toContain(`${QUEUE_DONE_REL}/T-1.md`);
    expect(copies[0]).toContain(`${QUEUE_DONE_ARCHIVE_REL}/T-1.md`);
    expect(countLines(r.stdout)).toContain(`MOVE-ONLY ${QUEUE_DONE_REL}: 1 live, 2 archived`);
  });

  it("the same for memory-bank/50-decisions/, and with the D-14 marker it exits 1", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${DECISIONS_REL}/ADR-001.md`, "# ADR-001\n");
    plant(root, `${DECISIONS_ARCHIVE_REL}/ADR-001.md`, "# ADR-001\n");
    const r = runJson(root);
    expect(r.status, r.stderr).toBe(1);
    expect(r.report.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`move-only-copy|${DECISIONS_REL}/ADR-001.md`]);
    expect(r.report.moveOnly[1]).toEqual({ live: DECISIONS_REL, archive: DECISIONS_ARCHIVE_REL, liveCount: 1, archivedCount: 1 });
  });

  it("one counts line per surface is printed on every run, and counts alone never change the exit code", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${DECISIONS_REL}/ADR-001.md`, "# ADR-001\n");
    plant(root, `${DECISIONS_ARCHIVE_REL}/ADR-000.md`, "# ADR-000\n");
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    expect(countLines(r.stdout)).toEqual([
      `MOVE-ONLY ${QUEUE_DONE_REL}: 0 live, 0 archived`,
      `MOVE-ONLY ${DECISIONS_REL}: 1 live, 1 archived`,
    ]);
    expect(r.stdout).toContain("No findings.");
  });

  it("a .gitkeep in all four folders is no finding and is never counted: a live folder with .gitkeep and one record prints 1 live", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    for (const dir of [QUEUE_DONE_REL, QUEUE_DONE_ARCHIVE_REL, DECISIONS_REL, DECISIONS_ARCHIVE_REL]) {
      plant(root, `${dir}/.gitkeep`, "");
    }
    plant(root, `${DECISIONS_REL}/ADR-template.md`, "# template\n");
    const r = run(root);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).not.toContain("(move-only-copy)");
    expect(countLines(r.stdout)).toEqual([
      `MOVE-ONLY ${QUEUE_DONE_REL}: 0 live, 0 archived`,
      `MOVE-ONLY ${DECISIONS_REL}: 1 live, 0 archived`,
    ]);
  });

  it("a live folder linked outside the root is a finding by name and is never listed", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const outside = mkTmp("grugops-state-check-outside-");
    plant(outside, "ADR-001.md", "# ADR-001\n");
    mkdirSync(dirname(join(root, ...DECISIONS_REL.split("/"))), { recursive: true });
    const skipped = stageSymlinkOrSkip(
      outside,
      join(root, ...DECISIONS_REL.split("/")),
      "symlink leaving the repository root",
      "scripts/runnable-ref/state-check.test.ts: a decisions folder linked outside the root (plan 37-05)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T226: ${skipLine(skipped, "the outside-root cases of plan 37-04 (the same locate rule)")}`);
    }
    const r = runJson(root);
    expect(r.status, r.stderr).toBe(1);
    expect(r.report.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`move-only-unlisted|${DECISIONS_REL}`]);
    expect(r.report.moveOnly[1]?.liveCount).toBeNull();
  });
});

// ── Trace freshness on a host (plan 37-09, SPLIT-05, SPLIT-03, D-01, D-03) ────────────────────────────
// state-check embeds the renderer's own trace model (collectTraceNotes, planTraceTree, compareTraceTree) and
// note reader (readRawNotesWithSkips), so it compares a host's rendered trace files with its published notes
// and writes nothing. Each repository is rendered by the COMMITTED trace-render.js, copied alone into its own
// empty directory, so the two runnables are compared as a host runs them.

const RENDER_HOST_JS = (() => {
  const host = mkTmp("grugops-state-check-render-host-");
  const js = join(host, "trace-render.js");
  copyFileSync(join(import.meta.dirname, "trace-render.js"), js);
  return js;
})();

const ctxio: typeof import("../context-io.js") = await import(
  pathToFileURL(join(import.meta.dirname, "..", "context-io.js")).href
);

/** The committed queue library, which returns a claimed subtask to pending/ (plan 49-12, WR-10). */
const claimLib: typeof import("../claim.js") = await import(pathToFileURL(join(import.meta.dirname, "..", "claim.js")).href);

/** The renderer on a repository, as a host runs it. */
function render(root: string, ...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [RENDER_HOST_JS, root, ...args], { encoding: "utf8", cwd: dirname(RENDER_HOST_JS) });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** Render the repository and require the render to succeed. */
function renderOk(root: string): void {
  const r = render(root);
  expect(r.status, `render: ${r.stdout} ${r.stderr}`).toBe(0);
}

/** The text of a note carrying `refs`, sealed through the committed seal export (as trace-render.test.ts does). */
function noteText(name: string, refs: readonly string[]): string {
  const fence =
    `id: ${name}\n` +
    "kind: artifact-ref\n" +
    "by: engineer\n" +
    "at: 2026-10-22T10:00:00Z\n" +
    "verified_by: \n" +
    "confidence: high\n" +
    "refs:\n" +
    refs.map((r) => `  - ${r}`).join("\n") +
    "\n" +
    "supersedes: \n";
  const rest = "---\n\n" + "an artifact-ref note carrying trace refs.\n";
  return "---\n" + fence + `${ctxio.NOTE_SEAL_KEY}: ${ctxio.noteSeal("---\n" + fence + rest)}\n` + rest;
}

/** Plant a sealed note under `<root>/<contextRel>/<task>/notes/<name>.md`. */
function plantNote(root: string, contextRel: string, task: string, name: string, refs: readonly string[]): void {
  plant(root, `${contextRel}/${task}/notes/${name}.md`, noteText(name, refs));
}

/** A clean repository with one sealed note for ABC-001 in the live context root, rendered by the host renderer. */
function tracedRepo(marker?: string): string {
  const root = cleanRepo(marker);
  plantNote(root, CONTEXT_REL, "taskA", "n1", ["ABC-001", "NFR-002", "src/a.ts", "a.spec.ts"]);
  renderOk(root);
  return root;
}

/** The finding lines (WARN or FINDING) about the trace: every key the trace check uses begins `trace-`. */
function traceLines(stdout: string): string[] {
  return stdout.split("\n").filter((l) => /^(WARN|FINDING) /.test(l) && /\(trace-[a-z-]+\)$/.test(l));
}

/** The TRACE report line: the renderer's own --check summary, prefixed. */
function traceReportLines(stdout: string): string[] {
  return stdout.split("\n").filter((l) => l.startsWith("TRACE "));
}

const REMEDY = "node tools/grugops/trace-render.js";

describe("state-check.js — a host's rendered trace is fresh, checked with the renderer's own model (plan 37-09, D-01)", () => {
  it("a repository the renderer just rendered prints no trace finding, and --json carries trace.compared true", () => {
    for (const marker of [undefined, LAYOUT_MARKER_CONTENT]) {
      const root = tracedRepo(marker);
      const r = run(root);
      expect(r.status, `${r.stdout} ${r.stderr}`).toBe(0);
      expect(traceLines(r.stdout)).toEqual([]);
      expect(r.stdout).toContain("No findings.");
      const j = runJson(root);
      expect(j.status).toBe(0);
      expect(j.report.trace).toEqual({ compared: true, findings: [] });
    }
  });

  it("the TRACE line is the renderer's own --check summary for the same repository, read and skip counts included", () => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${CONTEXT_REL}/taskB/notes/broken.md`, "not a note at all\n");
    const check = render(root, "--check");
    expect(check.status, check.stdout).toBe(0);
    const summary = check.stdout.split("\n").filter((l) => l.startsWith("The trace is fresh: "));
    expect(summary).toHaveLength(1);
    expect(summary[0]).toContain("2 task(s) and 1 note(s) read");
    expect(summary[0]).toContain("unparseable 1");
    expect(traceReportLines(run(root).stdout)).toEqual([`TRACE    ${summary[0]}`]);
  });

  it("a new sealed note for a new ticket (no re-render) names the missing trace file and the changed index: WARN and exit 0 with no marker", () => {
    const root = tracedRepo();
    plantNote(root, CONTEXT_REL, "taskA", "n2", ["ABC-002", "#41"]);
    const r = run(root);
    expect(r.status, `${r.stdout} ${r.stderr}`).toBe(0);
    const lines = traceLines(r.stdout);
    expect(lines).toHaveLength(2);
    expect(lines.every((l) => l.startsWith("WARN     ") && l.endsWith("(trace-stale)"))).toBe(true);
    expect(lines.some((l) => l.startsWith(`WARN     ${TRACE_DIR_REL}/ABC-002.md: `))).toBe(true);
    expect(lines.some((l) => l.startsWith(`WARN     ${TRACEABILITY_REL}: `))).toBe(true);
    for (const l of lines) expect(l).toContain(`run ${REMEDY} ${root}`);
    expect(traceReportLines(r.stdout)).toHaveLength(1);
    expect(traceReportLines(r.stdout)[0]).toMatch(/^TRACE {4}The trace is not fresh: 2 difference\(s\); /);
  });

  it("the same with the D-14 marker is a FINDING per file and exits 1; --json names each in trace.findings", () => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    plantNote(root, CONTEXT_REL, "taskA", "n2", ["ABC-002", "#41"]);
    const r = run(root);
    expect(r.status, `${r.stdout} ${r.stderr}`).toBe(1);
    expect(traceLines(r.stdout).every((l) => l.startsWith("FINDING  "))).toBe(true);
    const j = runJson(root);
    expect(j.status).toBe(1);
    expect(j.report.ok).toBe(false);
    expect(j.report.trace.compared).toBe(true);
    expect(j.report.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([
      `trace-stale|${TRACEABILITY_REL}`,
      `trace-stale|${TRACE_DIR_REL}/ABC-002.md`,
    ]);
    expect(j.report.findings.map((f) => `${f.key}|${f.rel}`)).toEqual(
      j.report.trace.findings.map((f) => `${f.key}|${f.rel}`),
    );
  });

  it("a note removed after the render leaves an extra generated trace file, named as trace-stale", () => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    rmSync(join(root, ...`${CONTEXT_REL}/taskA/notes/n1.md`.split("/")));
    const j = runJson(root);
    expect(j.status).toBe(1);
    expect(j.report.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([
      `trace-stale|${TRACEABILITY_REL}`,
      `trace-stale|${TRACE_DIR_REL}/ABC-001.md`,
    ]);
    expect(j.report.trace.findings[1]?.note).toContain("a fresh render removes it");
  });

  it("D-03: a note only in the archive context root counts exactly like one in the live root", () => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    const from = join(root, ...`${CONTEXT_REL}/taskA`.split("/"));
    const to = join(root, ...`${CONTEXT_ARCHIVE_REL}/taskA`.split("/"));
    plant(root, `${CONTEXT_ARCHIVE_REL}/taskA/notes/n1.md`, readFileSync(join(from, "notes", "n1.md"), "utf8"));
    rmSync(from, { recursive: true });
    expect(statSync(to).isDirectory()).toBe(true);
    const fresh = runJson(root);
    expect(fresh.status, JSON.stringify(fresh.report)).toBe(0);
    expect(fresh.report.trace).toEqual({ compared: true, findings: [] });
    plantNote(root, CONTEXT_ARCHIVE_REL, "taskC", "n3", ["ABC-003", "UAT-12"]);
    const stale = runJson(root);
    expect(stale.status).toBe(1);
    expect(stale.report.trace.findings.map((f) => f.rel)).toEqual([TRACEABILITY_REL, `${TRACE_DIR_REL}/ABC-003.md`]);
  });

  it("a hand-written traceability.md is one WARN line naming it and no compare result; --json carries trace.compared false", () => {
    const root = cleanRepo();
    plant(root, TRACEABILITY_REL, "# Traceability\n\n| Ticket | Code |\n| --- | --- |\n| ABC-001 | #41 |\n");
    plantNote(root, CONTEXT_REL, "taskA", "n1", ["ABC-001", "#41"]);
    const r = run(root);
    expect(r.status, `${r.stdout} ${r.stderr}`).toBe(0);
    const lines = traceLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(new RegExp(`^WARN {5}${TRACEABILITY_REL.replace(/[.]/g, "[.]")}: .*\\(trace-hand-written\\)$`));
    expect(r.stdout).not.toContain("(trace-stale)");
    expect(traceReportLines(r.stdout)).toEqual([]);
    const j = runJson(root);
    expect(j.status).toBe(0);
    expect(j.report.trace.compared).toBe(false);
    expect(j.report.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`trace-hand-written|${TRACEABILITY_REL}`]);
  });

  it("the same hand-written index with the D-14 marker is one finding and exits 1", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, TRACEABILITY_REL, "# Traceability\n");
    const r = run(root);
    expect(r.status, `${r.stdout} ${r.stderr}`).toBe(1);
    expect(traceLines(r.stdout)).toHaveLength(1);
    expect(traceLines(r.stdout)[0]).toMatch(/^FINDING {2}.*\(trace-hand-written\)$/);
    const j = runJson(root);
    expect(j.status).toBe(1);
    expect(j.report.trace.compared).toBe(false);
  });

  it("a hand-written file in the trace directory of a rendered tree is a finding by name, never fresh", () => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${TRACE_DIR_REL}/ABC-099.md`, "# my own notes\n");
    const j = runJson(root);
    expect(j.status).toBe(1);
    expect(j.report.trace.compared).toBe(true);
    expect(j.report.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`trace-hand-written|${TRACE_DIR_REL}/ABC-099.md`]);
  });

  // Plan 37-22 (WR-01): this case expected one trace-collision finding naming `ABC-1, abc-1`. Under the board
  // grammar abc-1 is not a ticket, so ABC-1 with abc-1 is one ticket and no collision.
  it("two ticket identifiers that fold to one file name are a finding: ABC-1 with abc-1 is none, since abc-1 is no ticket under the board grammar", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plantNote(root, CONTEXT_REL, "taskA", "n1", ["ABC-1", "#1"]);
    plantNote(root, CONTEXT_REL, "taskB", "n2", ["abc-1", "#2"]);
    expect(render(root).status).toBe(0);
    expect(render(root, "--check").status).toBe(0);
    const j = runJson(root);
    expect(j.status).toBe(0);
    expect(j.report.trace.findings.filter((f) => f.key === "trace-collision")).toEqual([]);
    expect(j.report.trace).toEqual({ compared: true, findings: [] });
  });

  it("CONTROL: a fresh render plus .gitkeep and .DS_Store in the trace directory yields no trace finding (the plan 37-07 owned-entry rule)", () => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${TRACE_DIR_REL}/.gitkeep`, "");
    plant(root, `${TRACE_DIR_REL}/.DS_Store`, "Bud1 binary metadata\n");
    const r = run(root);
    expect(r.status, `${r.stdout} ${r.stderr}`).toBe(0);
    expect(traceLines(r.stdout)).toEqual([]);
    const j = runJson(root);
    expect(j.report.trace).toEqual({ compared: true, findings: [] });
  });

  it("a context root linked outside the repository root is not compared: a finding by name and trace.compared false", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const outside = mkTmp("grugops-state-check-outside-context-");
    plantNote(outside, "ctx", "taskA", "n1", ["ABC-001"]);
    mkdirSync(dirname(join(root, ...CONTEXT_REL.split("/"))), { recursive: true });
    const skipped = stageSymlinkOrSkip(
      join(outside, "ctx"),
      join(root, ...CONTEXT_REL.split("/")),
      "symlink leaving the repository root",
      "scripts/runnable-ref/state-check.test.ts: a context root linked outside the root (plan 37-09)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T226: ${skipLine(skipped, "the outside-root cases of plan 37-04 (the same locate rule)")}`);
    }
    const j = runJson(root);
    expect(j.status).toBe(1);
    expect(j.report.trace.compared).toBe(false);
    expect(j.report.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`trace-not-compared|${CONTEXT_REL}`]);
  });

  it("a FIFO at a planned trace file is exit 2 naming it, in bounded time, with nothing on stdout (T-37-32)", (ctx) => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    const at = join(root, ...`${TRACE_DIR_REL}/ABC-001.md`.split("/"));
    rmSync(at);
    fifoAtOrSkip(ctx, at, "a FIFO at a planned trace file");
    for (const extra of [[], ["--json"]]) {
      const r = spawnSync(process.execPath, [HOST_JS, root, ...extra], { encoding: "utf8", timeout: 15_000 });
      expect(r.error, "the check did not finish in bounded time").toBeUndefined();
      expect(r.status).toBe(2);
      expect(r.stdout).toBe("");
      expect(r.stderr).toContain(`${TRACE_DIR_REL}/ABC-001.md`);
    }
  });

  // Plan 37-21 (D-17 Gap 1, CR-01, READ-1): a task whose notes cannot be read is never a task with no notes.
  // The trace is not compared (trace.compared false), each unreadable task is one trace-not-compared finding by
  // name under the marker's severity, and no TRACE line says fresh. Both shapes: the task's notes directory at
  // mode 000, and the task directory itself (the realpath arm).
  for (const shape of [
    { name: "the notes directory", rel: `${CONTEXT_REL}/taskA/notes` },
    { name: "the task directory", rel: `${CONTEXT_REL}/taskA` },
  ] as const) {
    // W50-T149: skipped where chmod 000 denies nothing (MODE_000_SKIP).
    it.skipIf(MODE_000_SKIP !== null)(
      `CR-01: ${shape.name} at mode 000 is trace-not-compared naming the task, with and without the D-14 marker, never fresh`,
      () => {
        for (const marker of [LAYOUT_MARKER_CONTENT, undefined]) {
          const root = tracedRepo(marker);
          const at = join(root, ...shape.rel.split("/"));
          expect(statSync(at).isDirectory(), "PREMISE: the target is a real directory").toBe(true);
          chmodSync(at, 0o000);
          let text: { status: number | null; stdout: string; stderr: string };
          let j: { status: number | null; report: JsonReport; stdout: string; stderr: string };
          try {
            text = run(root);
            j = runJson(root);
          } finally {
            chmodSync(at, 0o755);
          }
          const expected = marker === undefined ? 0 : 1;
          expect(text.status, `${text.stdout} ${text.stderr}`).toBe(expected);
          expect(text.stdout).not.toContain("The trace is fresh");
          expect(traceReportLines(text.stdout)).toEqual([]);
          const lines = traceLines(text.stdout);
          expect(lines).toHaveLength(1);
          expect(lines[0]).toMatch(
            new RegExp(`^${marker === undefined ? "WARN {5}" : "FINDING {2}"}\\.grugops/context/taskA: .*\\(trace-not-compared\\)$`),
          );
          expect(j.status).toBe(expected);
          expect(j.report.trace.compared).toBe(false);
          expect(j.report.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`trace-not-compared|${CONTEXT_REL}/taskA`]);
          expect(j.report.trace.findings[0]?.note).toContain("this task's notes could not be read (");
          expect(j.report.trace.findings[0]?.note).toContain("the render refuses to run until they can be read");
        }
      },
    );
  }

  // Plan 37-28 (D-18, CR-03, READ-1 round 2): a dangling `notes` link is a failed task, never a task with no notes.
  // The link's target is renamed after the render, so the link dangles; only an lstat ENOENT is absence (the
  // embedded entryPresence), so the task is one trace-not-compared finding by name, with and without the marker,
  // in both context roots (D-03), and no TRACE line says fresh.
  for (const contextRel of [CONTEXT_REL, CONTEXT_ARCHIVE_REL] as const) {
    it(`CR-03: ${contextRel}: a dangling notes link is trace-not-compared naming the task, with and without the D-14 marker, never fresh`, (ctx) => {
      for (const marker of [LAYOUT_MARKER_CONTENT, undefined]) {
        const root = cleanRepo(marker);
        const taskDir = join(root, ...contextRel.split("/"), "taskA");
        plant(root, `${contextRel}/taskA/real-notes/n1.md`, noteText("n1", ["ABC-001", "src/a.ts"]));
        const skipped = stageSymlinkOrSkip(
          join(taskDir, "real-notes"),
          join(taskDir, "notes"),
          "symlink to a directory inside the repository root",
          `scripts/runnable-ref/state-check.test.ts: the CR-03 dangling notes link (plan 37-28, ${contextRel})`,
        );
        if (skipped !== null) {
          ctx.skip(`W50-T226: ${skipLine(skipped, "the CR-01 rows of this describe (the same failed-task rule)")}`);
        }
        renderOk(root);
        expect(lstatSync(join(root, ...TRACE_DIR_REL.split("/"), "ABC-001.md")).isFile(), "PREMISE: ABC-001.md was rendered").toBe(true);
        renameSync(join(taskDir, "real-notes"), join(taskDir, "moved-notes"));
        expect(lstatSync(join(taskDir, "notes")).isSymbolicLink(), "PREMISE: notes is still a link").toBe(true);
        const text = run(root);
        const j = runJson(root);
        const expected = marker === undefined ? 0 : 1;
        expect(text.status, `${text.stdout} ${text.stderr}`).toBe(expected);
        expect(text.stdout).not.toContain("The trace is fresh");
        expect(traceReportLines(text.stdout)).toEqual([]);
        const lines = traceLines(text.stdout);
        expect(lines).toHaveLength(1);
        const rel = `${contextRel}/taskA`.replace(/[.]/g, "\\.");
        expect(lines[0]).toMatch(new RegExp(`^${marker === undefined ? "WARN {5}" : "FINDING {2}"}${rel}: .*\\(trace-not-compared\\)$`));
        expect(j.status).toBe(expected);
        expect(j.report.trace.compared).toBe(false);
        expect(j.report.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`trace-not-compared|${contextRel}/taskA`]);
        expect(j.report.trace.findings[0]?.note).toContain("this task's notes could not be read (");
        expect(j.report.trace.findings[0]?.note).toContain("symbolic link");
      }
    });
  }

  // Plan 37-28 (D-18, CR-04): every context-root entry is a task, a keeper or a failed task. A task directory
  // replaced by a link, and each non-directory shape at a task position, is one trace-not-compared finding naming
  // the entry, with and without the marker, in both context roots; keepers (regular dot-named files) are neither.
  const CR04_SHAPES: readonly {
    readonly label: string;
    readonly name: string;
    readonly stage: (root: string, contextDir: string, at: string, position: string) => SkipEntry | null;
  }[] = [
    {
      label: "taskA replaced by a link to an in-root directory holding the same note",
      name: "taskA",
      stage: (root, contextDir, at, position) => {
        renameSync(join(contextDir, "taskA"), join(root, "moved-task"));
        return stageSymlinkOrSkip(join(root, "moved-task"), at, "symlink to a directory inside the repository root", position);
      },
    },
    {
      label: "a symbolic link to a regular file",
      name: "taskL",
      stage: (root, _c, at, position) => {
        writeFileSync(join(root, "a-regular-file.txt"), "x\n");
        return stageSymlinkOrSkip(join(root, "a-regular-file.txt"), at, "symlink to a regular file", position);
      },
    },
    {
      label: "a dangling symbolic link",
      name: "taskD",
      stage: (root, _c, at, position) => stageSymlinkOrSkip(join(root, "no-such-target"), at, "dangling symlink", position),
    },
    {
      label: "a regular file",
      name: "taskB",
      stage: (_r, _c, at) => {
        writeFileSync(at, "not a task\n");
        return null;
      },
    },
    { label: "a FIFO", name: "taskC", stage: (_r, _c, at, position) => stageShapeOrSkip("FIFO", at, position) },
    {
      label: "a symbolic link named .gitkeep",
      name: ".gitkeep",
      stage: (root, _c, at, position) => {
        writeFileSync(join(root, "a-keeper-target.txt"), "");
        return stageSymlinkOrSkip(join(root, "a-keeper-target.txt"), at, "symlink to a regular file", position);
      },
    },
    // 2026-10-27, plan 37-41 (D-21, WR-14): the same shapes under names outside the task grammar carry the remedy,
    // because the entry's own lstat decides before the name rule.
    {
      label: "a regular file foo bar.txt (WR-14)",
      name: "foo bar.txt",
      stage: (_r, _c, at) => {
        writeFileSync(at, "an editor artefact\n");
        return null;
      },
    },
    { label: "a FIFO notes (1).md (WR-14)", name: "notes (1).md", stage: (_r, _c, at, position) => stageShapeOrSkip("FIFO", at, position) },
    {
      label: "a symbolic link my link to an in-root directory (WR-14)",
      name: "my link",
      stage: (root, _c, at, position) => {
        mkdirSync(join(root, "elsewhere-task", "notes"), { recursive: true });
        return stageSymlinkOrSkip(join(root, "elsewhere-task"), at, "symlink to a directory inside the repository root", position);
      },
    },
    {
      label: "a dangling symbolic link gone link (WR-14)",
      name: "gone link",
      stage: (root, _c, at, position) => stageSymlinkOrSkip(join(root, "no-such-target"), at, "dangling symlink", position),
    },
  ];
  let cr04RowsRun = 0;
  let cr04RowsSkipped = 0;
  for (const contextRel of [CONTEXT_REL, CONTEXT_ARCHIVE_REL] as const) {
    for (const shape of CR04_SHAPES) {
      it(`CR-04: ${contextRel}: ${shape.label} is trace-not-compared naming the entry, with and without the D-14 marker, never fresh`, (ctx) => {
        cr04RowsRun += 1;
        for (const marker of [LAYOUT_MARKER_CONTENT, undefined]) {
          const root = cleanRepo(marker);
          plantNote(root, contextRel, "taskA", "n1", ["ABC-001", "src/a.ts"]);
          renderOk(root);
          const contextDir = join(root, ...contextRel.split("/"));
          const skipped = shape.stage(
            root,
            contextDir,
            join(contextDir, shape.name),
            `scripts/runnable-ref/state-check.test.ts: CR-04 ${shape.label} (plan 37-28, ${contextRel})`,
          );
          if (skipped !== null) {
            cr04RowsSkipped += 1;
            ctx.skip(`${skipped.shape === "FIFO" ? "W50-T225" : "W50-T226"}: ${skipLine(skipped, "the other CR-04 rows of this describe (the same failed-task rule)")}`);
          }
          const text = run(root);
          const j = runJson(root);
          const expected = marker === undefined ? 0 : 1;
          expect(text.status, `${text.stdout} ${text.stderr}`).toBe(expected);
          expect(text.stdout).not.toContain("The trace is fresh");
          expect(traceReportLines(text.stdout)).toEqual([]);
          const lines = traceLines(text.stdout);
          expect(lines).toHaveLength(1);
          // Plan 37-41 (WR-14): every regex metacharacter is escaped, since the new names hold spaces and parentheses.
          const rel = `${contextRel}/${shape.name}`.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          expect(lines[0]).toMatch(new RegExp(`^${marker === undefined ? "WARN {5}" : "FINDING {2}"}${rel}: .*\\(trace-not-compared\\)$`));
          expect(j.status).toBe(expected);
          expect(j.report.trace.compared).toBe(false);
          expect(j.report.trace.findings.map((f) => `${f.key}|${f.rel}`)).toEqual([`trace-not-compared|${contextRel}/${shape.name}`]);
          // Plan 37-37 (IN-11): a context-root entry that is not a task says so and carries the stray-entry remedy,
          // never the notes wording.
          expect(j.report.trace.findings[0]?.note).toContain("this context-root entry is not a task (");
          expect(j.report.trace.findings[0]?.note).toContain(ctxio.STRAY_CONTEXT_ENTRY_REMEDY);
          expect(j.report.trace.findings[0]?.note).not.toContain("until they can be read");
          // Text mode carries the remedy on the entry's own line, FINDING with the marker and WARN without it.
          expect(lines[0]).toContain(`: the trace was not compared: this context-root entry is not a task (`);
          expect(lines[0]).toContain(`; ${ctxio.STRAY_CONTEXT_ENTRY_REMEDY} (trace-not-compared)`);
        }
      });
    }

    it(`CR-04 CONTROL: ${contextRel}: a regular .gitkeep and .DS_Store beside taskA are keepers: no finding, the trace fresh`, () => {
      const root = cleanRepo(LAYOUT_MARKER_CONTENT);
      plantNote(root, contextRel, "taskA", "n1", ["ABC-001", "src/a.ts"]);
      renderOk(root);
      const contextDir = join(root, ...contextRel.split("/"));
      writeFileSync(join(contextDir, ".gitkeep"), "");
      writeFileSync(join(contextDir, ".DS_Store"), "Bud1 metadata\n");
      const text = run(root);
      expect(text.status, `${text.stdout} ${text.stderr}`).toBe(0);
      expect(traceLines(text.stdout)).toEqual([]);
      expect(text.stdout).toContain("The trace is fresh: 1 task(s)");
      const j = runJson(root);
      expect(j.report.trace).toEqual({ compared: true, findings: [] });
    });
  }

  it("the CR-04 shape table ran every shape in both roots, and none was skipped on darwin or linux (plan 37-41)", () => {
    // 2026-10-27, plan 37-41 (D-21, WR-14): 6 -> 10, the four out-of-grammar shapes.
    expect(CR04_SHAPES).toHaveLength(10);
    expect(cr04RowsRun).toBe(CR04_SHAPES.length * 2);
    console.log(`CR-04 shape rows skipped for the platform: ${cr04RowsSkipped}`);
    if (process.platform === "darwin" || process.platform === "linux") expect(cr04RowsSkipped).toBe(0);
  });

  it("IN-11 text mode: a stray README.md in the live context root prints one FINDING line ending in the stray-entry remedy (plan 37-37)", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plantNote(root, CONTEXT_REL, "taskA", "n1", ["ABC-001", "src/a.ts"]);
    renderOk(root);
    writeFileSync(join(root, ...CONTEXT_REL.split("/"), "README.md"), "# About this directory\n");
    const text = run(root);
    expect(text.status, `${text.stdout} ${text.stderr}`).toBe(1);
    expect(text.stdout).not.toContain("The trace is fresh");
    expect(traceLines(text.stdout)).toEqual([
      `FINDING  ${CONTEXT_REL}/README.md: the trace was not compared: this context-root entry is not a task ` +
        `(it is not a directory, so it is not a task); ${ctxio.STRAY_CONTEXT_ENTRY_REMEDY} (trace-not-compared)`,
    ]);
    expect(text.stdout).not.toContain("until they can be read");
  });

  it("the embedded region carries the comparison and no writer: compareTraceTree once, atomicWrite never", () => {
    const source = readFileSync(CHECK_TS, "utf8");
    expect(source.match(/export function compareTraceTree\b/g) ?? []).toHaveLength(1);
    expect(source.match(/export function readRawNotesWithSkips\b|function readRawNotesWithSkips\b/g) ?? []).toHaveLength(1);
    expect(source).not.toMatch(/function atomicWrite\b/);
  });
});

// ── Sibling programs built together (plan 37-24, D-17, WR-05, AUTH-1) ─────────────────────────────────────
//
// The programs of RUNNABLE_SET are installed side by side and never updated in place. Each case copies every
// COMMITTED .js file that carries a build stamp into one new directory, edits only the copies, and runs the copied
// state-check.js, which reads its siblings from its own directory. The stamp line is read and written through
// scripts/runnable-stamp.ts, the one owner of its shape. claim.js joined on 2026-11-04 (plan 41-03): it shares
// authorities with the others. 2026-12-18, plan 49-08 (GATE-01): the set is read from the stamped programs beside
// this test, never spelled out here, so a program joining it moves no expectation in this file.

/** The programs a host installs together: every stamped .js file beside this test. */
const SIBLING_NAMES = stampedPrograms(import.meta.dirname);

/** The committed programs copied into one new directory. */
function siblingHost(): string {
  const dir = mkTmp("grugops-state-check-siblings-");
  for (const n of SIBLING_NAMES) copyFileSync(join(import.meta.dirname, n), join(dir, n));
  return dir;
}

/** The copied state-check.js in `dir`, on `root`. */
function runSiblings(dir: string, root: string, ...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [join(dir, "state-check.js"), root, ...args], {
    encoding: "utf8",
    cwd: dir,
    timeout: 15_000,
  });
  expect(r.error, "the check did not finish in bounded time").toBeUndefined();
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** The finding lines (WARN or FINDING) whose key is runnable-version-skew. */
function skewLines(stdout: string): string[] {
  return stdout.split("\n").filter((l) => /^(WARN|FINDING) /.test(l) && l.endsWith("(runnable-version-skew)"));
}

/** The stamp the committed state-check.js carries. */
function committedStamp(): string {
  const read = readRunnableStamp(readFileSync(CHECK_JS, "utf8"));
  if (read.kind !== "stamp") throw new Error(`PREMISE: the committed state-check.js carries one stamp, not ${read.kind}`);
  return read.stamp;
}

/** Rewrite the copied program `name` in `dir` with `edit`, and require the edit to change it. */
function editCopy(dir: string, name: string, edit: (text: string) => string): void {
  const at = join(dir, name);
  const before = readFileSync(at, "utf8");
  const after = edit(before);
  expect(after, `PREMISE: the edit changed the copied ${name}`).not.toBe(before);
  writeFileSync(at, after);
}

/** One hex digit of the copy's stamp changed: the first digit after `sha256:`, moved to another hex digit. */
function changeOneStampDigit(text: string): string {
  const read = readRunnableStamp(text);
  expect(read.kind, "PREMISE: the copy carries exactly one stamp").toBe("stamp");
  const stamp = read.kind === "stamp" ? read.stamp : "";
  const digit = stamp.charAt("sha256:".length);
  const changed = `sha256:${digit === "a" ? "b" : "a"}${stamp.slice("sha256:".length + 1)}`;
  return text.replace(`"${stamp}"`, `"${changed}"`);
}

/** The stamp line removed from the copy. */
function removeStampLine(text: string): string {
  return text
    .split("\n")
    .filter((l) => !RUNNABLE_STAMP_LINE.test(l))
    .join("\n");
}

describe("state-check.js — a sibling built from other authorities is runnable-version-skew (plan 37-24, D-17, WR-05)", () => {
  it("PREMISE: the committed programs built together carry one equal stamp", () => {
    for (const n of ["state-check.js", "trace-render.js", "state-roll.js", "claim.js"]) {
      expect(SIBLING_NAMES, "the cases below edit this copy").toContain(n);
    }
    const own = committedStamp();
    for (const n of SIBLING_NAMES) {
      expect(readRunnableStamp(readFileSync(join(import.meta.dirname, n), "utf8")), n).toEqual({ kind: "stamp", stamp: own });
    }
  });

  it("the committed programs built together in one directory, a clean repository with the marker: exit 0, no runnable-version-skew", () => {
    const dir = siblingHost();
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const r = runSiblings(dir, root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).not.toContain("runnable-version-skew");
    expect(r.stdout).toContain("No findings.");
    const j = runSiblings(dir, root, "--json");
    expect(j.status).toBe(0);
    expect((JSON.parse(j.stdout) as JsonReport).findings).toEqual([]);
  });

  it("one hex digit of the copied claim.js stamp changed: exit 1, one FINDING naming claim.js (plan 41-03, Open Question 4)", () => {
    const dir = siblingHost();
    editCopy(dir, "claim.js", changeOneStampDigit);
    const r = runSiblings(dir, cleanRepo(LAYOUT_MARKER_CONTENT));
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const lines = skewLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(`${join(realpathSync(dir), "claim.js")}: `); // the host's separator (plan 50-05, W50-T179)
    expect(lines[0]).toContain(committedStamp());
  });

  it("one hex digit of the copied trace-render.js stamp changed: exit 1, one FINDING naming trace-render.js and both stamps; --json carries it", () => {
    const dir = siblingHost();
    editCopy(dir, "trace-render.js", changeOneStampDigit);
    const theirs = readRunnableStamp(readFileSync(join(dir, "trace-render.js"), "utf8"));
    expect(theirs.kind).toBe("stamp");
    const theirStamp = theirs.kind === "stamp" ? theirs.stamp : "";
    const own = committedStamp();
    expect(theirStamp).not.toBe(own);
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const r = runSiblings(dir, root);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const lines = skewLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^FINDING {2}/);
    expect(lines[0]).toContain(`${join(realpathSync(dir), "trace-render.js")}: `); // the host's separator (plan 50-05, W50-T179)
    expect(lines[0]).toContain(theirStamp);
    expect(lines[0]).toContain(own);
    // 2026-11-25, plan 44-01 (UP-01, D-08): the six-member set, read from a run of this case; upstream.js joins it.
    // 2026-12-17, plan 49-01 (BOUND-01, D-07): the seven-member set, read from a run of this case; run-bounded.js
    // joins it.
    // 2026-12-17, plan 49-04 (RECOV-02, D-15): the eight-member set, read from a run of this case; recover.js joins it.
    // 2026-12-18, plan 49-08 (GATE-01): the set is read from the stamped programs beside this test, not spelled out.
    expect(lines[0]).toContain(builtTogetherRemedy(import.meta.dirname));
    expect(r.stdout.split("\n").filter((l) => /^(WARN|FINDING) /.test(l)), "the skew is the only finding").toHaveLength(1);

    const j = runSiblings(dir, root, "--json");
    expect(j.status).toBe(1);
    const report = JSON.parse(j.stdout) as JsonReport;
    expect(report.ok).toBe(false);
    const skew = report.findings.filter((f) => f.key === "runnable-version-skew") as (JsonFinding & { note: string })[];
    expect(skew).toHaveLength(1);
    expect(skew[0]?.rel).toBe(join(realpathSync(dir), "trace-render.js"));
    expect(skew[0]?.note).toContain(`(stamp ${theirStamp}) than state-check.js (stamp ${own})`);
  });

  it("the stamp line removed from the copied trace-render.js: the finding says it carries no build stamp", () => {
    const dir = siblingHost();
    editCopy(dir, "trace-render.js", removeStampLine);
    const r = runSiblings(dir, cleanRepo(LAYOUT_MARKER_CONTENT));
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const lines = skewLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("trace-render.js: it carries no build stamp, so an older kit built it");
  });

  it("trace-render.js absent: exit 0, no finding (a host may run state-check alone)", () => {
    const dir = siblingHost();
    rmSync(join(dir, "trace-render.js"));
    const r = runSiblings(dir, cleanRepo(LAYOUT_MARKER_CONTENT));
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(skewLines(r.stdout)).toEqual([]);
    expect(r.stdout).toContain("No findings.");
  });

  it("the same altered copy without the marker: a WARN line and exit 0", () => {
    const dir = siblingHost();
    editCopy(dir, "trace-render.js", changeOneStampDigit);
    const r = runSiblings(dir, cleanRepo());
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const lines = skewLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^WARN {5}.*trace-render\.js: it was built from different authorities/);
  });

  // READ-1 (DC-3): a sibling that is present and cannot be read is a named finding, in bounded time, never a pass.
  // W50-T238: skipped where chmod 000 denies nothing (MODE_000_SKIP). Before Phase 50 the case printed a line and
  // returned on win32 or as root, a pass.
  it.skipIf(MODE_000_SKIP !== null)("a sibling at mode 000 is runnable-version-skew naming `unopenable`, never a pass", () => {
    const dir = siblingHost();
    const at = join(dir, "trace-render.js");
    expect(lstatSync(at).isFile(), "PREMISE: the sibling is a regular file").toBe(true);
    chmodSync(at, 0o000);
    let r: { status: number | null; stdout: string; stderr: string };
    let j: { status: number | null; stdout: string; stderr: string };
    try {
      let readable = true;
      try {
        readFileSync(at);
      } catch {
        readable = false;
      }
      expect(readable, "PREMISE: mode 000 denies this account a read").toBe(false);
      const root = cleanRepo(LAYOUT_MARKER_CONTENT);
      r = runSiblings(dir, root);
      j = runSiblings(dir, root, "--json");
    } finally {
      chmodSync(at, 0o644);
    }
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const lines = skewLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("trace-render.js: it could not be read (unopenable), so its build could not be compared with state-check.js");
    expect(j.status).toBe(1);
    const skew = (JSON.parse(j.stdout) as JsonReport).findings.filter((f) => f.key === "runnable-version-skew");
    expect(skew).toHaveLength(1);
  });

  it("a FIFO at a sibling path is runnable-version-skew naming `not-a-regular-file`, in bounded time", (ctx) => {
    const dir = siblingHost();
    const at = join(dir, "state-roll.js");
    rmSync(at);
    const skipped = stageShapeOrSkip("FIFO", at, "scripts/runnable-ref/state-check.test.ts: a FIFO at a sibling path (plan 37-24)");
    if (skipped !== null) {
      ctx.skip(`W50-T225: ${skipLine(skipped, "the mode-000 sibling case beside this one (the same reader)")}`);
    }
    expect(lstatSync(at).isFIFO(), "PREMISE: the planted path is a FIFO").toBe(true);
    const r = runSiblings(dir, cleanRepo(LAYOUT_MARKER_CONTENT));
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const lines = skewLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("state-roll.js: it could not be read (not-a-regular-file)");
  });

  it("a sibling copy holding two stamp lines: the finding says it carries 2 build stamps", () => {
    const dir = siblingHost();
    editCopy(dir, "trace-render.js", (text) => {
      const line = text.split("\n").find((l) => RUNNABLE_STAMP_LINE.test(l)) as string;
      return text.replace(`${line}\n`, `${line}\n${line}\n`);
    });
    expect(lstatSync(join(dir, "trace-render.js")).isFile()).toBe(true);
    expect(readRunnableStamp(readFileSync(join(dir, "trace-render.js"), "utf8"))).toEqual({ kind: "ambiguous", count: 2 });
    const r = runSiblings(dir, cleanRepo(LAYOUT_MARKER_CONTENT));
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const lines = skewLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("trace-render.js: it carries 2 build stamps");
  });

  it("programs installed under the repository root are named by their path under the root (tools/grugops/)", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const dir = join(root, "tools", "grugops");
    mkdirSync(dir, { recursive: true });
    for (const n of SIBLING_NAMES) copyFileSync(join(import.meta.dirname, n), join(dir, n));
    editCopy(dir, "state-roll.js", changeOneStampDigit);
    const r = runSiblings(dir, root);
    expect(r.status, r.stdout + r.stderr).toBe(1);
    const lines = skewLines(r.stdout);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^FINDING {2}tools\/grugops\/state-roll\.js: it was built from different authorities/);
  });
});

// ── grugops's own tree, in CI, in FAIL mode (plan 37-19, SPLIT-05, D-06, T-37-26) ─────────────────────────
//
// The CI line and this file are wired at both ends: ci.yml runs the committed checker against the own tree
// inside the ubuntu gate block, and this case fails the day that line is dropped, moved out of the block, or
// moved after the validator. The block is read through the one ubuntu-block authority, never a locator of
// this file's own.
describe("state-check — grugops's own tree runs it in CI (plan 37-19, SPLIT-05)", () => {
  const REPO = join(import.meta.dirname, "..", "..");
  const OWN_LINE = "node scripts/runnable-ref/state-check.js .";
  const VALIDATOR_LINE = "VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js";

  it("the ubuntu gate block runs the checker against the own tree once, right before the validator line", () => {
    const commands = ubuntuBlockCommands(ciWorkflow());
    expect(commands, "PREMISE: the block is the gate block").toContain("npm run freshness:adapters");
    expect(commands.filter((c) => c === OWN_LINE)).toHaveLength(1);
    expect(commands.filter((c) => c === VALIDATOR_LINE)).toHaveLength(1);
    expect(commands.indexOf(OWN_LINE)).toBe(commands.indexOf(VALIDATOR_LINE) - 1);
  });

  it("the committed checker on the own tree: marker valid, enforced, no finding, exit 0", () => {
    const r = spawnSync(process.execPath, [HOST_JS, REPO, "--json"], {
      encoding: "utf8",
      cwd: dirname(HOST_JS),
      timeout: 60_000,
    });
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    const report = JSON.parse(r.stdout) as { marker: string; enforced: boolean; findings: unknown[] };
    expect(report.marker).toBe("valid");
    expect(report.enforced).toBe(true);
    expect(report.findings).toEqual([]);
  });
});

// ── Plan 37-29 (D-18, IN-10, READ-1 round 2): a dangling link at a state path is never absent ───────────────
// Before this plan `locate` read a realpath ENOENT as absent, so any dangling link at a state path was "nothing
// there": a dangling layout marker dropped a migrated repository to WARN, a dangling progress file or folder was
// silently clean, and a dangling trace file read as missing while the renderer refused it. locate now asks the
// generated entryPresence, where only an lstat ENOENT is absence.

/** The absence owner's reason for a link, at the path or on it, whose target cannot be reached. */
const UNREACHABLE_LINK = /symbolic link .*target (that )?cannot be reached/;

const DANGLING_POSITION = "scripts/runnable-ref/state-check.test.ts: READ-1 round 2, a dangling state path (plan 37-29)";

/**
 * One state path made a dangling link, and what state-check must do: exit 2 naming it (a required file or a
 * trace position), exit 1 with a FINDING naming it under `key`, or (plan 37-33, D-20) exit 1 with a
 * trace-not-compared FINDING naming it with the root-chain reason. `setup` adds what the row needs first.
 */
type DanglingRow = {
  readonly rel: string;
  readonly outcome: "could-not-run" | "finding" | "trace-not-compared";
  readonly key?: string;
  /**
   * Plan 37-35 (D-20, the flagged folder rule): a listed folder is asked with leaf `directory`, so a link AT it,
   * dangling or not, is refused from its lstat with the root-chain reason, not the unreachable-target reason.
   */
  readonly reason?: "root-chain";
  readonly setup?: (root: string) => void;
};
const DANGLING_STATE_ROWS: readonly DanglingRow[] = [
  { rel: LAYOUT_MARKER_REL, outcome: "could-not-run" },
  { rel: BOARD_REL, outcome: "could-not-run" },
  { rel: TRACEABILITY_REL, outcome: "could-not-run" },
  { rel: NFR_CATALOG_REL, outcome: "could-not-run" },
  { rel: PROGRESS_REL, outcome: "finding", key: "(BUDGETS.progressBytes)" },
  { rel: `${TICKETS_REL}/ABC-001.md`, outcome: "finding", key: "(BUDGETS.ticketBytes)" },
  {
    rel: `${NFR_DIR_REL}/NFR-001.md`,
    outcome: "finding",
    key: "(BUDGETS.nfrBytes)",
    setup: (root) => {
      plant(root, `${NFR_DIR_REL}/NFR-001.md`, "# NFR-001\n");
      appendTo(root, NFR_CATALOG_REL, NFR_LINE_001);
    },
  },
  // Plan 37-35 (D-20, flagged folder rule): the six folder rows below are rewritten, not deleted. Plan 37-29 expected
  // the unreachable-target reason; a link at a listed folder is now the root-chain owner's `link` answer.
  { rel: TICKETS_REL, outcome: "finding", key: "(BUDGETS.ticketBytes)", reason: "root-chain" },
  { rel: NFR_DIR_REL, outcome: "finding", key: "(BUDGETS.nfrBytes)", reason: "root-chain" },
  { rel: QUEUE_DONE_REL, outcome: "finding", key: "(move-only-unlisted)", reason: "root-chain" },
  { rel: QUEUE_DONE_ARCHIVE_REL, outcome: "finding", key: "(move-only-unlisted)", reason: "root-chain" },
  { rel: DECISIONS_REL, outcome: "finding", key: "(move-only-unlisted)", reason: "root-chain" },
  { rel: DECISIONS_ARCHIVE_REL, outcome: "finding", key: "(move-only-unlisted)", reason: "root-chain" },
  { rel: `${TRACE_DIR_REL}/ABC-001.md`, outcome: "could-not-run" },
  // Plan 37-33 (D-20, CR-05): rewritten, not deleted. Plan 37-29 made a dangling trace directory exit 2 with the
  // unreachable-target reason; a symbolic link at the trace directory, present or dangling, is now the root-chain
  // owner's `link` answer, which state-check reports as trace-not-compared naming the directory.
  { rel: TRACE_DIR_REL, outcome: "trace-not-compared" },
];

let danglingRowsRun = 0;

describe("READ-1 round 2: a dangling link at a state path is never absent (plan 37-29, D-18, IN-10)", () => {
  for (const row of DANGLING_STATE_ROWS) {
    const title =
      row.outcome === "could-not-run"
        ? "exit 2 naming it"
        : row.outcome === "trace-not-compared"
          ? "exit 1 with a trace-not-compared FINDING naming it with the root-chain reason"
          : `exit 1 with a FINDING naming it ${row.key ?? ""}${row.reason === "root-chain" ? " with the root-chain reason" : ""}`;
    it(`${row.rel} a dangling link: ${title}`, (ctx) => {
      danglingRowsRun += 1;
      const root = tracedRepo(LAYOUT_MARKER_CONTENT);
      row.setup?.(root);
      const premise = run(root);
      expect(premise.status, `PREMISE: the repository is clean\n${premise.stdout}${premise.stderr}`).toBe(0);
      expect(premise.stdout).toContain("No findings.");
      const at = join(root, ...row.rel.split("/"));
      rmSync(at, { recursive: true, force: true });
      mkdirSync(dirname(at), { recursive: true });
      const skip = stageSymlinkOrSkip(join(root, "gone"), at, "dangling symlink (its target does not exist)", `${DANGLING_POSITION} (${row.rel})`);
      if (skip !== null) {
        ctx.skip(`W50-T226: ${skipLine(skip, "the CR-03 rows of trace-render.test.ts (the same absence owner)")}`);
      }
      expect(lstatSync(at).isSymbolicLink(), "PREMISE: the position is a link").toBe(true);
      const r = run(root);
      const all = `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
      if (row.outcome === "could-not-run") {
        expect(r.status, all).toBe(2);
        expect(r.stdout, all).toBe("");
        expect(r.stderr, all).toContain(row.rel);
        expect(r.stderr, all).toMatch(UNREACHABLE_LINK);
        expect(r.stderr, all).not.toContain("stopped unexpectedly (");
        return;
      }
      if (row.outcome === "trace-not-compared") {
        expect(r.status, all).toBe(1);
        const named = r.stdout.split("\n").filter((l) => l.startsWith(`FINDING  ${row.rel}: `) && l.endsWith("(trace-not-compared)"));
        expect(named, all).toHaveLength(1);
        expect(named[0], all).toContain(`${row.rel} ${ctxio.ROOT_CHAIN_LINK_REFUSAL}`);
        expect(r.stdout, all).not.toContain("The trace is fresh");
        return;
      }
      expect(r.status, all).toBe(1);
      const named = r.stdout.split("\n").filter((l) => l.startsWith(`FINDING  ${row.rel}: `) && l.includes(row.key ?? ""));
      expect(named, all).toHaveLength(1);
      if (row.reason === "root-chain") expect(named[0], all).toContain(`${row.rel} ${ctxio.ROOT_CHAIN_LINK_REFUSAL}`);
      else expect(named[0], all).toMatch(UNREACHABLE_LINK);
    });
  }

  it("a sibling program (state-roll.js beside the state-check copy) made a dangling link: exit 1 with a runnable-version-skew FINDING naming it", (ctx) => {
    const dir = siblingHost();
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const premise = runSiblings(dir, root);
    expect(premise.status, `PREMISE: the siblings agree\n${premise.stdout}${premise.stderr}`).toBe(0);
    const at = join(dir, "state-roll.js");
    rmSync(at);
    const skip = stageSymlinkOrSkip(join(dir, "gone.js"), at, "dangling symlink (its target does not exist)", `${DANGLING_POSITION} (a sibling program)`);
    if (skip !== null) {
      ctx.skip(`W50-T226: ${skipLine(skip, "the plan 37-24 sibling rows of this file")}`);
    }
    const r = runSiblings(dir, root);
    const all = `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
    expect(r.status, all).toBe(1);
    const skew = skewLines(r.stdout);
    expect(skew, all).toHaveLength(1);
    expect(skew[0], all).toContain("state-roll.js");
    expect(skew[0], all).toMatch(UNREACHABLE_LINK);
  });

  it("the table ran one row per state path", () => {
    expect(DANGLING_STATE_ROWS).toHaveLength(15);
    expect(danglingRowsRun).toBe(DANGLING_STATE_ROWS.length);
  });
});

// ── Plan 37-35 (D-19 CR-05, D-20): every state path state-check reads is asked of the root-chain owner ──────────
// Until this plan locate asked entryPresence, which follows every link on the way down. A migrated repository whose
// `memory-bank` was moved away and replaced by a link to an empty directory outside the root read its layout marker
// as absent, so state-check ran in WARN mode and exited 0 (the CR-05 shape at the one file that decides severity).
// locate now asks the generated rootChainPresence: below the real root a symbolic link on the parent chain of any
// state path is refused from its lstat, whatever it points to.

/** The root-chain owner's reason for a link on the chain (plan 37-33, D-20), from the committed context-io.js. */
const ROOT_CHAIN_LINK_REFUSAL: string = ctxio.ROOT_CHAIN_LINK_REFUSAL;

/** The four link shapes D-20 names: whatever a root-chain link points to, the answer is the same. */
const CHAIN_LINK_SHAPES = ["an empty outside directory", "the moved content outside the root", "the moved content in-root", "dangling"] as const;
type ChainLinkShape = (typeof CHAIN_LINK_SHAPES)[number];

/**
 * Replace the directory at `rel` with a symbolic link of `shape`: the original moves to a sibling scratch directory
 * outside the root (and the link names an empty outside directory, the moved content, or nothing), or to an in-root
 * sibling the checker never reads. Returns the skip line when the host cannot make a link, null when it made one.
 */
function linkChainPosition(root: string, rel: string, shape: ChainLinkShape, position: string): string | null {
  const at = join(root, ...rel.split("/"));
  expect(lstatSync(at).isDirectory(), `PREMISE: ${rel} is a real directory before the link`).toBe(true);
  const outside = mkTmp("grugops-state-check-chain-outside-");
  let target: string;
  let described: string;
  if (shape === "the moved content in-root") {
    target = join(root, `moved-${rel.split("/").join("__")}`);
    renameSync(at, target);
    described = "symlink to a directory inside the repository root";
  } else if (shape === "the moved content outside the root") {
    target = join(outside, "moved");
    renameSync(at, target);
    described = "symlink leaving the repository root";
  } else if (shape === "an empty outside directory") {
    renameSync(at, join(outside, "moved"));
    target = join(outside, "empty");
    mkdirSync(target);
    described = "symlink leaving the repository root";
  } else {
    renameSync(at, join(outside, "moved"));
    target = join(outside, "no-such-target");
    described = "dangling symlink (its target does not exist)";
  }
  const skipped = stageSymlinkOrSkip(target, at, described, `scripts/runnable-ref/state-check.test.ts: ${position} (plan 37-35)`);
  if (skipped !== null) return skipLine(skipped, "the CR-05 rows of trace-render.test.ts (the same root-chain owner)");
  expect(lstatSync(at).isSymbolicLink(), `PREMISE: ${rel} is a link`).toBe(true);
  return null;
}

/** The two root-chain positions above the layout marker (memory-bank/plans/.layout), derived from the owner's chain. */
const MARKER_CHAIN = ctxio.rootChainOf(LAYOUT_MARKER_REL).slice(0, -1);

let markerCellsRun = 0;
let markerCellsSkipped = 0;

describe("D-20: the layout marker behind a root-chain link is never read and never absent (plan 37-35, CR-05)", () => {
  it("PREMISE: the positions above the marker are memory-bank and memory-bank/plans", () => {
    expect(MARKER_CHAIN).toEqual([MEMORY_BANK_REL, STATE_ROOT_REL]);
  });

  for (const position of MARKER_CHAIN) {
    for (const shape of CHAIN_LINK_SHAPES) {
      it(`${position} a link to ${shape}: exit 2 naming the layout marker and ${position} with the root-chain reason, never WARN mode`, (ctx) => {
        markerCellsRun += 1;
        const root = tracedRepo(LAYOUT_MARKER_CONTENT);
        const premise = run(root);
        expect(premise.status, `PREMISE: the repository is clean\n${premise.stdout}${premise.stderr}`).toBe(0);
        expect(premise.stdout).toContain("No findings.");
        const refused = linkChainPosition(root, position, shape, `the layout marker behind a link at ${position} (${shape})`);
        if (refused !== null) {
          markerCellsSkipped += 1;
          ctx.skip(`W50-T226: ${refused}`);
        }
        const r = run(root);
        const j = run(root, "--json");
        const all = `text: status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}\njson: status ${j.status}\nstdout:\n${j.stdout}\nstderr:\n${j.stderr}`;
        expect(r.status, all).toBe(2);
        expect(r.stdout, all).toBe("");
        expect(r.stderr, all).toContain("layout marker");
        expect(r.stderr, all).toContain(LAYOUT_MARKER_REL);
        expect(r.stderr, all).toContain(`${position} ${ROOT_CHAIN_LINK_REFUSAL}`);
        expect(r.stderr, all).not.toContain("stopped unexpectedly (");
        expect(j.status, all).toBe(2);
        expect(j.stdout, all).toBe("");
        for (const text of [r.stdout, r.stderr, j.stdout, j.stderr]) {
          expect(text, all).not.toContain("no layout marker");
          expect(text, all).not.toContain("WARN");
          expect(text, all).not.toContain("No findings.");
          expect(text, all).not.toContain("The trace is fresh");
        }
      });
    }
  }

  it("CONTROL: with no link anywhere the repository exits 0 with `No findings.`; with the marker really removed it runs in WARN mode as before", () => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    const clean = run(root);
    expect(clean.status, clean.stdout + clean.stderr).toBe(0);
    expect(withoutCounts(clean.stdout)).toBe("No findings.\n");
    rmSync(join(root, ...LAYOUT_MARKER_REL.split("/")));
    planters.ticketBytes(root);
    const warn = run(root);
    expect(warn.status, warn.stdout + warn.stderr).toBe(0);
    expect(warn.stdout).toMatch(/^WARN {5}.*\(BUDGETS\.ticketBytes\)$/m);
    expect(warn.stdout).toContain(`LAYOUT   no layout marker at ${LAYOUT_MARKER_REL}`);
    expect(warn.stdout).not.toContain("FINDING");
    const j = runJson(root);
    expect(j.status).toBe(0);
    expect(j.report).toMatchObject({ ok: true, marker: "absent", enforced: false });
  });

  it("every marker cell ran, and none was skipped on darwin or linux", () => {
    expect(markerCellsRun).toBe(MARKER_CHAIN.length * CHAIN_LINK_SHAPES.length);
    if (process.platform === "darwin" || process.platform === "linux") expect(markerCellsSkipped).toBe(0);
  });
});

// Plan 37-35 (Rule 1, the 37-34 backslash handover): locate hands every state path to the root-chain owner, whose
// rootChainOf refuses a name holding a backslash (the state-layout ENCODING rule). Such a name is refused by name,
// never through the unexpected-throw backstop: a record in a listed folder is an unmeasured finding naming it, and a
// file in the trace directory is exit 2 naming it, the answer trace-render gives the same file since plan 37-34.
// W50-T150: platform. Skipped on win32, where a backslash is a path separator (path.win32), so no file name can hold
// one; every case of this describe plants such a name.
describe.skipIf(process.platform === "win32")("a state path name the state layout cannot hold is refused by name (plan 37-35)", () => {
  const BACKSLASH_NAME = "a\\b.md";

  it("a ticket file whose name holds a backslash is one unmeasured finding naming it, exit 1 with the marker", () => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${TICKETS_REL}/${BACKSLASH_NAME}`, "# ticket\n");
    const j = runJson(root);
    const all = `status ${j.status}\n${j.stdout}\n${j.stderr}`;
    expect(j.status, all).toBe(1);
    expect(j.report.findings.map((f) => `${f.key}|${f.rel}`), all).toEqual([`ticketBytes|${TICKETS_REL}/${BACKSLASH_NAME}`]);
    expect((j.report.findings[0] as JsonFinding & { note: string | null }).note, all).toContain("holds a backslash");
    expect(j.stderr, all).toBe("");
  });

  it("a trace-directory file whose name holds a backslash is exit 2 naming it, never the unexpected-throw backstop", () => {
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${TRACE_DIR_REL}/${BACKSLASH_NAME}`, readFileSync(join(root, ...`${TRACE_DIR_REL}/ABC-001.md`.split("/")), "utf8"));
    const r = run(root);
    const all = `status ${r.status}\n${r.stdout}\n${r.stderr}`;
    expect(r.status, all).toBe(2);
    expect(r.stdout, all).toBe("");
    expect(r.stderr, all).toContain(`the trace file ${TRACE_DIR_REL}/${BACKSLASH_NAME}`);
    expect(r.stderr, all).toContain("holds a backslash");
    expect(r.stderr, all).not.toContain("failed unexpectedly");
    expect(r.stderr, all).not.toContain("stopped unexpectedly (");
  });
});

// ── Plan 37-35 Task 2 (D-20, IN-13): the root-chain position table as state-check sees it, the flagged folder and
// queue rows, and the census that holds state-check to one boundary predicate ───────────────────────────────────

/** A finding of the --json document with its note. */
type NotedFinding = JsonFinding & { note: string | null };

/** `key|rel` of each finding, sorted: the identity a row compares. */
function findingIds(report: JsonReport): string[] {
  return report.findings.map((f) => `${f.key}|${f.rel}`).sort();
}

/**
 * A migrated, rendered repository holding a note in each context root and a `.gitkeep` in the queue-done and
 * decisions folders and their archives, so every root-chain position below the root is a real directory.
 */
function positionRepo(): string {
  const root = cleanRepo(LAYOUT_MARKER_CONTENT);
  plantNote(root, CONTEXT_REL, "taskA", "n1", ["ABC-001", "src/a.ts"]);
  plantNote(root, CONTEXT_ARCHIVE_REL, "taskB", "n2", ["ABC-002", "src/b.ts"]);
  for (const dir of [QUEUE_DONE_REL, QUEUE_DONE_ARCHIVE_REL, DECISIONS_REL, DECISIONS_ARCHIVE_REL]) plant(root, `${dir}/.gitkeep`, "");
  renderOk(root);
  return root;
}

/**
 * Every root-chain position state-check asks below the root, other than the two above the layout marker (the marker
 * describe holds those): the union of the owner's chains over both context roots, the trace directory and the
 * decisions archive's parent.
 */
const D20_POSITIONS: readonly string[] = [
  ...new Set(
    [CONTEXT_REL, CONTEXT_ARCHIVE_REL, TRACE_DIR_REL, ARCHIVE_REL, dirname(DECISIONS_ARCHIVE_REL)].flatMap((rel) => ctxio.rootChainOf(rel)),
  ),
].filter((p) => !MARKER_CHAIN.includes(p));

/**
 * The findings a link at each position gives, by `key|rel`: a trace-not-compared finding for the context root or the
 * trace directory at or beneath the link (the first one traceReport reaches), a move-only-unlisted finding for each
 * move-only folder beneath it, and the trace directory's byte-budget finding when the link is at it.
 */
const D20_EXPECTED: Readonly<Record<string, readonly string[]>> = {
  [GRUGOPS_DIR_REL]: [`move-only-unlisted|${QUEUE_DONE_ARCHIVE_REL}`, `move-only-unlisted|${QUEUE_DONE_REL}`, `trace-not-compared|${CONTEXT_REL}`],
  [CONTEXT_REL]: [`trace-not-compared|${CONTEXT_REL}`],
  [GRUGOPS_ARCHIVE_REL]: [`move-only-unlisted|${QUEUE_DONE_ARCHIVE_REL}`, `trace-not-compared|${CONTEXT_ARCHIVE_REL}`],
  [CONTEXT_ARCHIVE_REL]: [`trace-not-compared|${CONTEXT_ARCHIVE_REL}`],
  [TRACE_DIR_REL]: [`trace-not-compared|${TRACE_DIR_REL}`, `traceBytes|${TRACE_DIR_REL}`],
  [ARCHIVE_REL]: [`move-only-unlisted|${DECISIONS_ARCHIVE_REL}`],
};

/**
 * The one position whose link leaves the trace compared: the decisions archive's parent holds no trace path, so the
 * trace is compared and fresh beside its move-only-unlisted finding (see the 37-35 SUMMARY, deviation 1).
 */
const TRACE_COMPARED_POSITIONS: ReadonlySet<string> = new Set([ARCHIVE_REL]);

let positionCellsRun = 0;
let positionCellsSkipped = 0;

describe("D-20: every root-chain position as state-check sees it (plan 37-35)", () => {
  it("the position list is derived from the owner's chains, its size is 6, and the expected table covers exactly it", () => {
    expect([...D20_POSITIONS].sort()).toEqual(
      [GRUGOPS_DIR_REL, CONTEXT_REL, GRUGOPS_ARCHIVE_REL, CONTEXT_ARCHIVE_REL, TRACE_DIR_REL, ARCHIVE_REL].sort(),
    );
    expect(D20_POSITIONS).toHaveLength(6);
    expect(Object.keys(D20_EXPECTED).sort()).toEqual([...D20_POSITIONS].sort());
  });

  for (const position of D20_POSITIONS) {
    for (const shape of CHAIN_LINK_SHAPES) {
      it(`${position} a link to ${shape}: named findings with the root-chain reason, exit 1 with the marker and WARN with exit 0 without it`, (ctx) => {
        positionCellsRun += 1;
        const root = positionRepo();
        const premise = run(root);
        expect(premise.status, `PREMISE: the repository is clean\n${premise.stdout}${premise.stderr}`).toBe(0);
        expect(premise.stdout).toContain("No findings.");
        const refused = linkChainPosition(root, position, shape, `the D-20 position ${position} (${shape})`);
        if (refused !== null) {
          positionCellsSkipped += 1;
          ctx.skip(`W50-T226: ${refused}`);
        }
        const expected = D20_EXPECTED[position] ?? [];
        const compared = TRACE_COMPARED_POSITIONS.has(position);

        const j = runJson(root);
        const r = run(root);
        const all = `json: status ${j.status}\n${j.stdout}\n${j.stderr}\ntext: status ${r.status}\n${r.stdout}\n${r.stderr}`;
        expect(j.status, all).toBe(1);
        expect(findingIds(j.report), all).toEqual(expected);
        for (const f of j.report.findings as NotedFinding[]) {
          expect(f.note, `${f.key}|${f.rel} carries the root-chain reason\n${all}`).toContain(`${position} ${ROOT_CHAIN_LINK_REFUSAL}`);
        }
        expect(j.report.trace.compared, all).toBe(compared);
        expect(j.report.trace.findings.map((f) => f.key).filter((k) => k === "trace-stale"), all).toEqual([]);
        expect(r.status, all).toBe(1);
        expect(r.stdout.split("\n").filter((l) => l.startsWith("FINDING  ")), all).toHaveLength(expected.length);
        for (const text of [r.stdout, r.stderr]) {
          expect(text, all).not.toContain("trace-stale");
          expect(text, all).not.toContain("No findings.");
          if (!compared) expect(text, all).not.toContain("The trace is fresh");
        }
        if (compared) expect(r.stdout, all).toContain("The trace is fresh");

        rmSync(join(root, ...LAYOUT_MARKER_REL.split("/")));
        const w = run(root);
        const wall = `no marker: status ${w.status}\n${w.stdout}\n${w.stderr}`;
        expect(w.status, wall).toBe(0);
        expect(w.stdout.split("\n").filter((l) => l.startsWith("WARN     ")), wall).toHaveLength(expected.length);
        expect(w.stdout, wall).not.toContain("FINDING");
        expect(w.stdout, wall).not.toContain("No findings.");
        expect(w.stdout, wall).not.toContain("trace-stale");
        expect(w.stdout, wall).toContain(`LAYOUT   no layout marker at ${LAYOUT_MARKER_REL}`);
        if (!compared) expect(w.stdout, wall).not.toContain("The trace is fresh");
      });
    }
  }

  it("CONTROL, file leaf rule kept: an in-root link to a regular file holding the marker is read through, and the marker is valid", (ctx) => {
    const root = positionRepo();
    const at = join(root, ...LAYOUT_MARKER_REL.split("/"));
    const target = join(root, "marker-target");
    renameSync(at, target);
    const skipped = stageSymlinkOrSkip(target, at, "symlink to a regular file", "scripts/runnable-ref/state-check.test.ts: the marker as an in-root link (plan 37-35)");
    if (skipped !== null) {
      ctx.skip(`W50-T226: ${skipLine(skipped, "the file-follow shape cells of read-sites.test.ts")}`);
    }
    const j = runJson(root);
    expect(j.status, j.stdout + j.stderr).toBe(0);
    expect(j.report).toMatchObject({ marker: "valid", enforced: true, findings: [] });
    expect(j.report.trace).toEqual({ compared: true, findings: [] });
  });

  it("CONTROL, file leaf rule kept: a link at a ticket file is still an unmeasured finding naming it, not a root-chain refusal", (ctx) => {
    const root = positionRepo();
    const at = join(root, ...TICKETS_REL.split("/"), "ABC-011.md");
    const skipped = stageSymlinkOrSkip(
      join(root, ...TICKETS_REL.split("/"), "ABC-001.md"),
      at,
      "symlink to a regular file",
      "scripts/runnable-ref/state-check.test.ts: a ticket file as an in-root link (plan 37-35)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T226: ${skipLine(skipped, "the plan 37-04 in-root ticket-entry control")}`);
    }
    const j = runJson(root);
    expect(j.status, j.stdout + j.stderr).toBe(1);
    expect(findingIds(j.report)).toEqual([`ticketBytes|${TICKETS_REL}/ABC-011.md`]);
    const note = (j.report.findings[0] as NotedFinding).note ?? "";
    expect(note).toContain("not a regular file");
    expect(note).not.toContain(ROOT_CHAIN_LINK_REFUSAL);
  });

  it("every position cell ran, and none was skipped on darwin or linux", () => {
    expect(positionCellsRun).toBe(D20_POSITIONS.length * CHAIN_LINK_SHAPES.length);
    if (process.platform === "darwin" || process.platform === "linux") expect(positionCellsSkipped).toBe(0);
  });
});

/** The hand-written part of the committed state-check.ts (after EMBED_CLOSE), as a syntax tree. */
function handWrittenCheck(): ts.SourceFile {
  const lines = readFileSync(CHECK_TS, "utf8").split("\n");
  const close = lines.indexOf(EMBED_CLOSE);
  expect(close, "PREMISE: state-check.ts carries the region's close line").toBeGreaterThan(0);
  return ts.createSourceFile("state-check.ts", lines.slice(close + 1).join("\n"), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
}

/** Every call expression in a subtree. */
function callsUnder(n: ts.Node, out: ts.CallExpression[] = []): ts.CallExpression[] {
  if (ts.isCallExpression(n)) out.push(n);
  ts.forEachChild(n, (c) => {
    callsUnder(c, out);
  });
  return out;
}

/** The called name of a call: `f(...)` or `x.f(...)`. */
function calleeName(call: ts.CallExpression): string | null {
  if (ts.isIdentifier(call.expression)) return call.expression.text;
  if (ts.isPropertyAccessExpression(call.expression)) return call.expression.name.text;
  return null;
}

/** Every identifier text in a subtree. */
function identifierTexts(n: ts.Node, out: Set<string> = new Set()): Set<string> {
  if (ts.isIdentifier(n)) out.add(n.text);
  ts.forEachChild(n, (c) => {
    identifierTexts(c, out);
  });
  return out;
}

/** The name of the function a node sits in (a declaration, or a const holding an arrow or function), or `<top>`. */
function enclosingFunction(n: ts.Node): string {
  for (let p: ts.Node | undefined = n.parent; p !== undefined; p = p.parent) {
    if (ts.isFunctionDeclaration(p) && p.name !== undefined) return p.name.text;
    if ((ts.isArrowFunction(p) || ts.isFunctionExpression(p)) && ts.isVariableDeclaration(p.parent) && ts.isIdentifier(p.parent.name)) {
      return p.parent.name.text;
    }
  }
  return "<top>";
}

/** The folders state-check lists, other than the trace directory (a D-20 position already), by their constant. */
// 2026-11-26, plan 45-04 (BR-07): 6 -> 7 members. BUILD_REQUESTS_REL joins: state-check lists the build-request
// folder for its per-file byte budget, so a link at it is the folder's one finding like the other listed folders.
// 2026-12-17, plan 49-06 (UNQ-01): 7 -> 8 members. QUEUE_CLAIMED_REL joins: state-check lists the claimed folder to
// learn which context folders a claimed subtask names, and a link at it is its one unqueued-not-checked finding.
const LISTED_FOLDERS = [
  TICKETS_REL,
  NFR_DIR_REL,
  BUILD_REQUESTS_REL,
  QUEUE_CLAIMED_REL,
  QUEUE_PENDING_REL,
  QUEUE_DONE_REL,
  QUEUE_DONE_ARCHIVE_REL,
  DECISIONS_REL,
  DECISIONS_ARCHIVE_REL,
] as const;
const LISTED_FOLDER_NAMES = [
  "TICKETS_REL",
  "NFR_DIR_REL",
  "BUILD_REQUESTS_REL",
  "QUEUE_CLAIMED_REL",
  "QUEUE_PENDING_REL",
  "QUEUE_DONE_REL",
  "QUEUE_DONE_ARCHIVE_REL",
  "DECISIONS_REL",
  "DECISIONS_ARCHIVE_REL",
];

/**
 * The byte-budget key a linked folder's one finding carries; the claimed folder's is unqueued-not-checked (plan 49-06),
 * as is the pending folder's (plan 49-12), and a move-only folder's is move-only-unlisted.
 */
function folderKey(folder: string): string {
  if (folder === TICKETS_REL) return "ticketBytes";
  if (folder === NFR_DIR_REL) return "nfrBytes";
  if (folder === BUILD_REQUESTS_REL) return "buildRequestBytes";
  if (folder === QUEUE_CLAIMED_REL || folder === QUEUE_PENDING_REL) return "unqueued-not-checked";
  return "move-only-unlisted";
}

const OVER_BUDGET_TICKET = `${TICKETS_REL}/ABC-2.md`;

/**
 * A migrated, rendered repository with real record files in every listed folder: two tickets (ABC-2.md one byte
 * over BUDGETS.ticketBytes), one NFR file the catalog indexes, one admitted build request under its budget (plan
 * 45-04), two records in each move-only folder, one claimed subtask (plan 49-06) and one returned pending subtask
 * (plan 49-12).
 */
function folderRepo(): string {
  const root = tracedRepo(LAYOUT_MARKER_CONTENT);
  plant(root, `${TICKETS_REL}/ABC-1.md`, "# ABC-1\n");
  plant(root, OVER_BUDGET_TICKET, paddedTo("# ABC-2\n", BUDGETS.ticketBytes + 1));
  plant(root, `${NFR_DIR_REL}/NFR-001.md`, "# NFR-001\n");
  appendTo(root, NFR_CATALOG_REL, NFR_LINE_001);
  plant(root, `${BUILD_REQUESTS_REL}/BR-1.md`, buildRequestOfBytes(1024));
  plant(root, `${QUEUE_CLAIMED_REL}/T-5/T-5.md`, "# T-5.md\n");
  // Plan 49-12 (WR-10): one returned pending subtask, so the pending folder's listing and record read are reached.
  plant(root, `${QUEUE_PENDING_REL}/T-6.md`, "# subtask T-6\nreturned: 2026-12-18T10:00:00.000Z\n");
  const records: Readonly<Record<string, readonly string[]>> = {
    [QUEUE_DONE_REL]: ["T-1.md", "T-2.md"],
    [QUEUE_DONE_ARCHIVE_REL]: ["T-3.md", "T-4.md"],
    [DECISIONS_REL]: ["ADR-001.md", "ADR-002.md"],
    [DECISIONS_ARCHIVE_REL]: ["ADR-003.md", "ADR-004.md"],
  };
  for (const [dir, names] of Object.entries(records)) for (const name of names) plant(root, `${dir}/${name}`, `# ${name}\n`);
  return root;
}

/** The folder rows: an in-root link at each listed folder, and the tickets folder under the three other link shapes. */
const FOLDER_ROWS: readonly { readonly folder: string; readonly shape: ChainLinkShape }[] = [
  ...LISTED_FOLDERS.map((folder) => ({ folder, shape: "the moved content in-root" as const })),
  ...CHAIN_LINK_SHAPES.filter((s) => s !== "the moved content in-root").map((shape) => ({ folder: TICKETS_REL, shape })),
];

let folderRowsRun = 0;
let folderRowsSkipped = 0;

describe("flagged: a link at a listed folder is the folder's one finding, and no file beneath it is read (plan 37-35)", () => {
  // 2026-12-18, plan 49-12 (WR-10): 8 -> 9 members, QUEUE_PENDING_REL.
  it("LISTED_FOLDERS has 9 members, and each is a listDirectory or moveOnlyReport argument in the committed state-check.ts", () => {
    expect(LISTED_FOLDERS).toHaveLength(9);
    const source = handWrittenCheck();
    const args = new Set(
      callsUnder(source)
        .filter((c) => calleeName(c) === "listDirectory" || calleeName(c) === "moveOnlyReport")
        .flatMap((c) => c.arguments.filter(ts.isIdentifier).map((a) => a.text)),
    );
    for (const name of LISTED_FOLDER_NAMES) expect(args.has(name), `${name} is listed by state-check`).toBe(true);
    expect(args.has("TRACE_DIR_REL"), "the trace directory is listed too (a D-20 position)").toBe(true);
  });

  it("CONTROL: the same files in the real folders with no link: ABC-2.md is its ticketBytes finding, every other file is measured clean, both move-only counts are 2", () => {
    const root = folderRepo();
    const j = runJson(root);
    const all = `status ${j.status}\n${j.stdout}\n${j.stderr}`;
    expect(j.status, all).toBe(1);
    expect(findingIds(j.report), all).toEqual([`ticketBytes|${OVER_BUDGET_TICKET}`]);
    expect(j.report.findings[0]?.measured, all).toBe(BUDGETS.ticketBytes + 1);
    expect(j.report.moveOnly, all).toEqual([
      { live: QUEUE_DONE_REL, archive: QUEUE_DONE_ARCHIVE_REL, liveCount: 2, archivedCount: 2 },
      { live: DECISIONS_REL, archive: DECISIONS_ARCHIVE_REL, liveCount: 2, archivedCount: 2 },
    ]);
    expect(j.report.trace).toEqual({ compared: true, findings: [] });
  });

  for (const row of FOLDER_ROWS) {
    it(`${row.folder} a link to ${row.shape}: exactly the folder's one finding with the root-chain reason, nothing beneath it, the trace fresh`, (ctx) => {
      folderRowsRun += 1;
      const root = folderRepo();
      const refused = linkChainPosition(root, row.folder, row.shape, `a link at the listed folder ${row.folder} (${row.shape})`);
      if (refused !== null) {
        folderRowsSkipped += 1;
        ctx.skip(`W50-T226: ${refused}`);
      }
      const j = runJson(root);
      const all = `status ${j.status}\n${j.stdout}\n${j.stderr}`;
      expect(j.status, all).toBe(1);
      const own = `${folderKey(row.folder)}|${row.folder}`;
      const expected = row.folder === TICKETS_REL ? [own] : [own, `ticketBytes|${OVER_BUDGET_TICKET}`].sort();
      expect(findingIds(j.report), all).toEqual(expected);
      const folderFinding = (j.report.findings as NotedFinding[]).find((f) => f.rel === row.folder);
      expect(folderFinding?.note ?? "", all).toContain(`${row.folder} ${ROOT_CHAIN_LINK_REFUSAL}`);
      expect(j.report.findings.filter((f) => f.rel.startsWith(`${row.folder}/`)), `no finding names a file beneath ${row.folder}\n${all}`).toEqual([]);
      const surface = j.report.moveOnly.find((m) => m.live === row.folder || m.archive === row.folder);
      if (surface !== undefined) {
        expect(surface.live === row.folder ? surface.liveCount : surface.archivedCount, `the linked side's count is null\n${all}`).toBeNull();
      }
      expect(j.report.trace, all).toEqual({ compared: true, findings: [] });

      rmSync(join(root, ...LAYOUT_MARKER_REL.split("/")));
      const w = run(root);
      const wall = `no marker: status ${w.status}\n${w.stdout}\n${w.stderr}`;
      expect(w.status, wall).toBe(0);
      const named = w.stdout.split("\n").filter((l) => l.startsWith(`WARN     ${row.folder}: `));
      expect(named, wall).toHaveLength(1);
      expect(named[0], wall).toContain(ROOT_CHAIN_LINK_REFUSAL);
      expect(w.stdout, wall).not.toContain("No findings.");
      expect(w.stdout, wall).not.toContain("FINDING");
    });
  }

  it("every folder row ran, and none was skipped on darwin or linux", () => {
    // 2026-11-26, plan 45-04 (BR-07): 9 -> 10. LISTED_FOLDERS gained BUILD_REQUESTS_REL, so one more in-root row.
    // 2026-12-17, plan 49-06 (UNQ-01): 10 -> 11. LISTED_FOLDERS gained QUEUE_CLAIMED_REL, so one more in-root row.
    // 2026-12-18, plan 49-12 (WR-10): 11 -> 12. LISTED_FOLDERS gained QUEUE_PENDING_REL, so one more in-root row.
    expect(FOLDER_ROWS).toHaveLength(12);
    expect(folderRowsRun).toBe(FOLDER_ROWS.length);
    if (process.platform === "darwin" || process.platform === "linux") expect(folderRowsSkipped).toBe(0);
  });
});

describe("flagged: a link at .grugops/queue (plan 37-35)", () => {
  // 2026-12-17, plan 49-06 (UNQ-01): one finding -> two. The repository holds a role note, so state-check also asks the
  // claimed folder beneath the link, and that folder is an unqueued-not-checked finding for the same reason.
  // 2026-12-18, plan 49-12 (WR-10): two findings -> three. state-check reads the pending folder too, for a returned
  // subtask, and that folder is an unqueued-not-checked finding for the same reason.
  it("an in-root link at .grugops/queue is one move-only-unlisted finding naming .grugops/queue/done and one unqueued-not-checked finding each naming .grugops/queue/claimed and .grugops/queue/pending, exit 1, the trace fresh", (ctx) => {
    expect(dirname(QUEUE_DONE_REL), "PREMISE: .grugops/queue is the parent of the queue-done folder").toBe(QUEUE_REL);
    expect(D20_POSITIONS.includes(QUEUE_REL), "PREMISE: .grugops/queue is not a D-20 position").toBe(false);
    const root = tracedRepo(LAYOUT_MARKER_CONTENT);
    plant(root, `${QUEUE_DONE_REL}/T-1.md`, "# T-1\n");
    const premise = runJson(root);
    expect(premise.status, premise.stdout + premise.stderr).toBe(0);
    expect(premise.report.moveOnly[0]?.liveCount).toBe(1);
    const refused = linkChainPosition(root, QUEUE_REL, "the moved content in-root", "a link at .grugops/queue");
    if (refused !== null) ctx.skip(`W50-T226: ${refused}`);
    const j = runJson(root);
    const r = run(root);
    const all = `json: status ${j.status}\n${j.stdout}\n${j.stderr}\ntext: status ${r.status}\n${r.stdout}\n${r.stderr}`;
    expect(j.status, all).toBe(1);
    expect(findingIds(j.report), all).toEqual([
      `move-only-unlisted|${QUEUE_DONE_REL}`,
      `unqueued-not-checked|${QUEUE_CLAIMED_REL}`,
      `unqueued-not-checked|${QUEUE_PENDING_REL}`,
    ]);
    for (const f of j.report.findings as NotedFinding[]) expect(f.note ?? "", all).toContain(`${QUEUE_REL} ${ROOT_CHAIN_LINK_REFUSAL}`);
    expect(j.report.unqueued, `the queue was not read, so no note is reported\n${all}`).toEqual([]);
    expect(j.report.moveOnly[0], all).toEqual({ live: QUEUE_DONE_REL, archive: QUEUE_DONE_ARCHIVE_REL, liveCount: null, archivedCount: 0 });
    expect(j.report.trace, all).toEqual({ compared: true, findings: [] });
    expect(r.status, all).toBe(1);
    expect(r.stdout, all).toContain("The trace is fresh");
  });
});

describe("IN-13 census: state-check keeps no hand-written boundary copy (plan 37-35)", () => {
  // Each clause is a soft expectation, so one run names every clause the source breaks.
  it("over the hand-written part of state-check.ts (syntax tree): no insideRoot node, entryPresence only in runnableSkewFindings, every rootChainPresence call passes root first, no startsWith call mentions root, runnableSkewFindings calls isWithin and readTraceText calls relBelowRoot", () => {
    const source = handWrittenCheck();
    const insideRootNodes: string[] = [];
    const visit = (n: ts.Node): void => {
      if (ts.isIdentifier(n) && n.text === "insideRoot") {
        const { line } = source.getLineAndCharacterOfPosition(n.getStart(source));
        insideRootNodes.push(`line ${line + 1}: ${n.parent.getText(source).slice(0, 80)}`);
      }
      ts.forEachChild(n, visit);
    };
    visit(source);
    expect.soft(insideRootNodes, "an identifier named insideRoot (a declaration, a call or any other reference)").toEqual([]);

    const calls = callsUnder(source);
    expect.soft(
      calls.filter((c) => calleeName(c) === "entryPresence").map(enclosingFunction),
      "entryPresence is called only by runnableSkewFindings (a sibling program, not a state path)",
    ).toEqual(["runnableSkewFindings"]);

    const owner = calls.filter((c) => calleeName(c) === "rootChainPresence");
    expect(owner.length, "PREMISE: state-check calls the root-chain owner").toBeGreaterThan(0);
    for (const c of owner) {
      const first = c.arguments[0];
      expect.soft(first !== undefined && ts.isIdentifier(first) && first.text === "root", `${c.getText(source)} passes root first`).toBe(true);
    }
    expect.soft(owner.map(enclosingFunction).sort(), "state-check's root-chain positions: locate and traceDirectory").toEqual(["locate", "traceDirectory"]);

    const rootPrefix = calls.filter((c) => calleeName(c) === "startsWith" && c.arguments.some((a) => identifierTexts(a).has("root")));
    expect.soft(rootPrefix.map((c) => c.getText(source)), "a startsWith call whose argument mentions root").toEqual([]);

    // Plan 50-02 (C1, D-15): readTraceText asks the generated relBelowRoot, the one predicate for a path the trace
    // model composed as `<root>/<rel>`, and keeps no isWithin test of its own over that `/`-composed spelling.
    for (const [fn, predicate] of [["runnableSkewFindings", "isWithin"], ["readTraceText", "relBelowRoot"]] as const) {
      const named = calls.filter((c) => enclosingFunction(c) === fn).map(calleeName);
      expect(named.length, `PREMISE: ${fn} is in the hand-written part`).toBeGreaterThan(0);
      expect.soft(named, `${fn} asks the generated ${predicate}`).toContain(predicate);
    }
    const traceReadCalls = calls.filter((c) => enclosingFunction(c) === "readTraceText").map(calleeName);
    expect.soft(traceReadCalls, "readTraceText keeps no isWithin test of its own").not.toContain("isWithin");
  });
});

// ── Plan 37-41 (D-21, IN-14): state-check reads no state file through a link at its own position ──────────────
// Until this plan state-check followed an in-root link at the board, the trace index and the NFR catalog, which
// state-roll and trace-render refuse with exit 2, so state-check could print `ROLLABLE ... run node
// tools/grugops/state-roll.js`, a command that then exits 2 (37-REVIEW.md IN-14). readState now refuses a leaf link
// at every state file except the layout marker, the one member of state-check's read-through list (plan 37-04's
// file-follow rule, kept by D-21 and flagged for the human). The progress file keeps its earlier refusal: sizeFinding's
// lstat reports a link there as a not-measured finding before readState is reached.

const IN14_POSITION = "scripts/runnable-ref/state-check.test.ts: a state file as an in-root link (plan 37-41, IN-14)";

/** A committed sibling program, copied alone into its own empty directory, as a host runs it. */
function in14Host(name: "state-roll.js" | "trace-render.js"): string {
  const host = mkTmp(`grugops-state-check-in14-${name.replace(".js", "")}-`);
  const js = join(host, name);
  copyFileSync(join(import.meta.dirname, name), js);
  return js;
}
const IN14_ROLL_JS = in14Host("state-roll.js");
const IN14_RENDER_JS = in14Host("trace-render.js");

function in14Run(js: string, ...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [js, ...args], { encoding: "utf8", cwd: dirname(js) });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** Every entry under `root` with its kind and content (a link by its target text), so a run's writes are visible. */
function in14Digest(root: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const rel of (readdirSync(root, { recursive: true }) as string[]).sort()) {
    const p = join(root, rel);
    const st = lstatSync(p);
    out.set(rel, st.isSymbolicLink() ? `link ${readlinkSync(p)}` : st.isFile() ? `file ${readFileSync(p, "base64")}` : st.isDirectory() ? "dir" : "other");
  }
  return out;
}

/**
 * A migrated repository with both rolls due: the D-14 marker, a Done column one row over BUDGETS.doneRows, and a
 * progress file one byte over BUDGETS.progressBytes holding two dated entries.
 */
function in14Repo(): string {
  const root = cleanRepo(LAYOUT_MARKER_CONTENT);
  addDoneRows(root, BUDGETS.doneRows + 1);
  plant(root, PROGRESS_REL, PROGRESS_TWO_DATED);
  return root;
}

let in14LinksStaged = 0;
let in14LinksSkipped = 0;

/**
 * Move the file at `rel` to an in-root target beside the state tree and put a link to it in its place; the skip line
 * when the link was refused, null when it was staged.
 */
function in14Link(root: string, rel: string): string | null {
  const at = join(root, ...rel.split("/"));
  const target = join(root, `in14-target-${rel.split("/").join("-")}`);
  renameSync(at, target);
  const skipped = stageSymlinkOrSkip(target, at, "symlink to a regular file", `${IN14_POSITION} (${rel})`);
  if (skipped !== null) {
    in14LinksSkipped += 1;
    return skipLine(skipped, "the IN-14 cells of scripts/runnable-ref/read-sites.test.ts (the same leaf rule)");
  }
  in14LinksStaged += 1;
  return null;
}

/** state-check's could-not-run for a leaf link: exit 2 in text and --json, an empty stdout, stderr naming `rel`. */
function expectLeafLinkRefused(root: string, rel: string): void {
  for (const args of [[root], [root, "--json"]]) {
    const r = run(...args);
    const all = `${args.join(" ")}: status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
    expect(r.status, all).toBe(2);
    expect(r.stdout, all).toBe("");
    expect(r.stderr, all).toContain(`${rel}: it is a symbolic link`);
    expect(r.stderr, all).toContain("replace the link with the file it points to");
    expect(`${r.stdout}${r.stderr}`, all).not.toContain("ROLLABLE");
  }
}

describe("IN-14 (plan 37-41, D-21): state-check refuses a leaf link at the board and the indexes, as state-roll and trace-render do", () => {
  it("IN-14 CONTROL: with no link, the over-budget repository prints a ROLLABLE line for done and for progress, exit 1", () => {
    const root = in14Repo();
    const r = run(root);
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(1);
    expect(rollableLines(r.stdout).map((l) => l.split(":")[0])).toEqual(["ROLLABLE  done", "ROLLABLE  progress"]);
    const j = runJson(root);
    expect(j.status).toBe(1);
    expect(j.report.rollable).toEqual(["done", "progress"]);
  });

  it("IN-14: the board as an in-root link to a regular file holding it: state-check exit 2 naming it and no ROLLABLE line; state-roll exit 2 naming it", (ctx) => {
    const root = in14Repo();
    const refused = in14Link(root, BOARD_REL);
    if (refused !== null) ctx.skip(`W50-T226: ${refused}`);
    const before = in14Digest(root);
    expectLeafLinkRefused(root, BOARD_REL);
    const roll = in14Run(IN14_ROLL_JS, root);
    expect(roll.status, roll.stderr).toBe(2);
    expect(roll.stderr).toContain(`${BOARD_REL} is a symbolic link`);
    expect(in14Digest(root)).toEqual(before);
  });

  it("IN-14: the trace index as an in-root link: state-check exit 2 naming it; trace-render --check and write exit 2; every trace file and the index target kept", (ctx) => {
    const root = in14Repo();
    plantNote(root, CONTEXT_REL, "taskA", "n1", ["ABC-001", "src/a.ts"]);
    renderOk(root);
    const refused = in14Link(root, TRACEABILITY_REL);
    if (refused !== null) ctx.skip(`W50-T226: ${refused}`);
    const before = in14Digest(root);
    expect(before.get(join(...TRACE_DIR_REL.split("/"), "ABC-001.md")), "PREMISE: a rendered trace file").toMatch(/^file /);
    expectLeafLinkRefused(root, TRACEABILITY_REL);
    for (const args of [[root, "--check"], [root]]) {
      const r = in14Run(IN14_RENDER_JS, ...args);
      expect(r.status, `${args.join(" ")}: ${r.stdout}${r.stderr}`).toBe(2);
      expect(r.stderr).toContain(TRACEABILITY_REL);
    }
    expect(in14Digest(root)).toEqual(before);
  });

  it("IN-14: the NFR catalog as an in-root link: state-check exit 2 naming it", (ctx) => {
    const root = in14Repo();
    const refused = in14Link(root, NFR_CATALOG_REL);
    if (refused !== null) ctx.skip(`W50-T226: ${refused}`);
    const before = in14Digest(root);
    expectLeafLinkRefused(root, NFR_CATALOG_REL);
    expect(in14Digest(root)).toEqual(before);
  });

  it("IN-14: the progress file as an in-root link: state-check exit 1 with one not-measured finding naming it and no ROLLABLE progress line; state-roll exit 2 naming it", (ctx) => {
    const root = in14Repo();
    const refused = in14Link(root, PROGRESS_REL);
    if (refused !== null) ctx.skip(`W50-T226: ${refused}`);
    const before = in14Digest(root);
    const r = run(root);
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(1);
    expect(rollableLines(r.stdout).filter((l) => l.startsWith("ROLLABLE  progress"))).toEqual([]);
    const j = runJson(root);
    expect(j.status).toBe(1);
    expect(j.report.rollable).not.toContain("progress");
    const progress = j.report.findings.filter((f) => f.rel === PROGRESS_REL);
    expect(progress.map((f) => [f.key, f.measured])).toEqual([["progressBytes", null]]);
    expect((progress[0] as NotedFinding).note).toContain("not a regular file, so it was not measured");
    const roll = in14Run(IN14_ROLL_JS, root);
    expect(roll.status, roll.stderr).toBe(2);
    expect(roll.stderr).toContain(PROGRESS_REL);
    expect(in14Digest(root)).toEqual(before);
  });

  it("IN-14 CONTROL: the layout marker as an in-root link to a regular file holding it is still read through (marker valid, exit 0)", (ctx) => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const refused = in14Link(root, LAYOUT_MARKER_REL);
    if (refused !== null) ctx.skip(`W50-T226: ${refused}`);
    const j = runJson(root);
    expect(j.status, j.stdout + j.stderr).toBe(0);
    expect(j.report).toMatchObject({ marker: "valid", enforced: true, findings: [] });
  });

  it("IN-14: the read-through list holds the layout marker alone, declared once in the hand-written part", () => {
    const source = readFileSync(CHECK_TS, "utf8");
    const decl = source.match(/^const LEAF_LINK_READ_THROUGH: ReadonlySet<string> = new Set\(\[(.*)\]\);$/gm) ?? [];
    expect(decl).toEqual(["const LEAF_LINK_READ_THROUGH: ReadonlySet<string> = new Set([LAYOUT_MARKER_REL]);"]);
  });

  it("IN-14: every link row staged its link, and none was skipped on darwin or linux", () => {
    expect(in14LinksStaged + in14LinksSkipped).toBe(5);
    if (process.platform === "darwin" || process.platform === "linux") expect(in14LinksSkipped).toBe(0);
  });
});

// ── UNQUEUED: role notes whose work took no queue claim (plan 49-06, UNQ-01) ──────────────────────────────────
// On the 47-16 live runs OpenCode and Pi wrote a designer note with no queue at all, and nothing said so. A sealed
// note by a role, in a live context folder that no claimed or done subtask names on its `ref:` line, is one UNQUEUED
// line. It is a report: every case compares the exit code with the same repository without it.

/** The UNQUEUED lines of a run's stdout. */
function unqueuedLines(stdout: string): string[] {
  return stdout.split("\n").filter((l) => l.startsWith("UNQUEUED"));
}

/** One sealed observation note by `by` in the live context folder, written through appendNote; its id. */
function writeRoleNote(root: string, folder: string, by: string, at = "2026-12-03T10:00:00Z", refs: string[] = ["src/a.ts"]): string {
  const note = { kind: "observation" as const, by, at, verified_by: "", confidence: "high", refs, supersedes: null };
  return ctxio.appendNote(folder, note, "what the role saw", join(root, ...CONTEXT_REL.split("/")), undefined, root);
}

/** The text of a subtask whose `ref:` line names `folder` (Workflow 17 step 1). */
function subtaskText(task: string, folder: string): string {
  return `# subtask ${task}\nref: ${CONTEXT_REL}/${folder}/\n`;
}

/** The text and the JSON run of one repository, which must agree on the exit code and on what is unqueued. */
function bothRuns(root: string): { status: number | null; lines: string[]; stdout: string; report: JsonReport } {
  const text = run(root);
  const json = runJson(root);
  expect(json.status, `${text.stdout}${text.stderr}\n${json.stdout}`).toBe(text.status);
  const lines = unqueuedLines(text.stdout);
  expect(json.report.unqueued.map((u) => `UNQUEUED ${u.folder} ${u.id} by ${u.by}`)).toEqual(lines);
  return { status: text.status, lines, stdout: text.stdout, report: json.report };
}

describe("state-check.js — UNQUEUED: a role note in a folder no claimed or done subtask names (plan 49-06, UNQ-01)", () => {
  it("tracer: a designer note in abc-2 beside a done record naming abc-1 is one UNQUEUED line, and the exit code does not move", () => {
    const build = (withNote: boolean): { root: string; id: string } => {
      const root = cleanRepo(LAYOUT_MARKER_CONTENT);
      plant(root, `${QUEUE_DONE_REL}/T-1.md`, subtaskText("T-1", "abc-1"));
      writeRoleNote(root, "abc-1", "engineer");
      const id = withNote ? writeRoleNote(root, "abc-2", "designer") : "";
      renderOk(root);
      return { root, id };
    };
    const without = bothRuns(build(false).root);
    expect(without.status, without.stdout).toBe(0);
    expect(without.lines).toEqual([]);
    const { root, id } = build(true);
    const r = bothRuns(root);
    expect(r.status, r.stdout).toBe(without.status);
    expect(r.lines).toEqual([`UNQUEUED abc-2 ${id} by designer`]);
    expect(r.report.unqueued).toEqual([{ folder: "abc-2", id, by: "designer" }]);
    expect(r.report.findings, "an UNQUEUED line is never a finding").toEqual([]);
    expect(r.stdout).toContain("No findings.");
  });

  /**
   * The 47-16 live-run shape: `.grugops/` with `context/`, `factory.config.json` and `install.json`, and no `queue/`. One
   * designer observation stands in one folder, written with no claim. OpenCode named the folder `demo-1`, Pi `DEMO-1`.
   */
  function liveRunShape(folder: string, withNote: boolean): { root: string; id: string } {
    const root = mkTmp("grugops-state-check-47-16-");
    plant(root, FACTORY_CONFIG_REL, "{}\n");
    plant(root, `${GRUGOPS_DIR_REL}/install.json`, "{}\n");
    mkdirSync(join(root, ...CONTEXT_REL.split("/")), { recursive: true });
    const id = withNote ? writeRoleNote(root, folder, "designer", "2026-12-03T10:00:00Z", ["DEMO-1"]) : "";
    expect(readdirSync(join(root, GRUGOPS_DIR_REL)), "PREMISE: the run made no queue").not.toContain("queue");
    return { root, id };
  }

  it("the OpenCode shape of 47-16 prints `UNQUEUED demo-1 <id> by designer` and keeps its exit code", () => {
    const without = bothRuns(liveRunShape("demo-1", false).root);
    const { root, id } = liveRunShape("demo-1", true);
    const r = bothRuns(root);
    expect(without.lines).toEqual([]);
    expect(r.lines, r.stdout).toEqual([`UNQUEUED demo-1 ${id} by designer`]);
    expect(r.status, r.stdout).toBe(without.status);
    expect(r.report.findings.filter((f) => f.key.startsWith("unqueued"))).toEqual([]);
  });

  it("the Pi shape of 47-16 prints `UNQUEUED DEMO-1 <id> by designer` and keeps its exit code", () => {
    const without = bothRuns(liveRunShape("DEMO-1", false).root);
    const { root, id } = liveRunShape("DEMO-1", true);
    const r = bothRuns(root);
    expect(without.lines).toEqual([]);
    expect(r.lines, r.stdout).toEqual([`UNQUEUED DEMO-1 ${id} by designer`]);
    expect(r.status, r.stdout).toBe(without.status);
    expect(r.report.findings.filter((f) => f.key.startsWith("unqueued"))).toEqual([]);
  });

  /** A migrated, clean repository `build` fills, rendered; state-check must exit 0 on it, as it does on the empty one. */
  function migrated(build: (root: string) => void): ReturnType<typeof bothRuns> {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    build(root);
    renderOk(root);
    const r = bothRuns(root);
    expect(r.status, r.stdout).toBe(0);
    expect(r.report.findings, r.stdout).toEqual([]);
    return r;
  }

  it("an older repository whose claimed, done and archived subtasks name every folder prints no line", () => {
    const r = migrated((root) => {
      plant(root, `${QUEUE_CLAIMED_REL}/.gitkeep`, "");
      plant(root, `${QUEUE_CLAIMED_REL}/T-1/T-1.md`, subtaskText("T-1", "a-1"));
      plant(root, `${QUEUE_CLAIMED_REL}/T-1/owner.md`, subtaskText("T-1", "a-9"));
      plant(root, `${QUEUE_DONE_REL}/T-2.md`, subtaskText("T-2", "a-2"));
      plant(root, `${QUEUE_DONE_ARCHIVE_REL}/T-3.md`, subtaskText("T-3", "a-3"));
      for (const folder of ["a-1", "a-2", "a-3"]) writeRoleNote(root, folder, "engineer");
    });
    expect(r.lines).toEqual([]);
    expect(r.report.trace.compared).toBe(true);
  });

  it("a note by the Orchestrator and the gate's verdict in an unreferenced folder print no line", () => {
    const r = migrated((root) => {
      writeRoleNote(root, "a-1", "orchestrator");
      const verdict = ctxio.emitVerdict("a-1", "ABC-1", "clean", "0123456789abcdef0123456789abcdef01234567", join(root, ...CONTEXT_REL.split("/")));
      expect(verdict, "PREMISE: the gate wrote its verdict").not.toBeNull();
    });
    expect(r.lines).toEqual([]);
  });

  it("a folder in the context archive that no subtask names is closed history: no line", () => {
    const r = migrated((root) => plantNote(root, CONTEXT_ARCHIVE_REL, "old-1", "n1", ["src/a.ts"]));
    expect(r.lines).toEqual([]);
  });

  it("a folder that only a pending subtask names is reported: the agent wrote without a claim", () => {
    let id = "";
    const r = migrated((root) => {
      plant(root, `${QUEUE_PENDING_REL}/T-1.md`, subtaskText("T-1", "a-1"));
      id = writeRoleNote(root, "a-1", "engineer");
    });
    expect(r.lines).toEqual([`UNQUEUED a-1 ${id} by engineer`]);
  });

  // WR-10 (plan 49-12, D-26): the queue remembers that a returned task was claimed. claim.js writes one `returned:` line
  // into the subtask it returns, and a pending subtask that carries it names its folder as a claimed one does.
  const SWEEP_TTL_MS = 60_000;
  const SWEEP_HOST = claimLib.hostId(hostname());
  /** Claims T-1, whose `ref:` names a-1, writes a role note in a-1, then returns T-1 with `back`. */
  function claimNoteReturn(root: string, back: (queue: string) => void): string {
    const queue = join(root, ...QUEUE_REL.split("/"));
    plant(root, `${QUEUE_PENDING_REL}/T-1.md`, subtaskText("T-1", "a-1"));
    mkdirSync(join(queue, "claimed"), { recursive: true });
    const origin = { host: SWEEP_HOST, session: "s-1", pid: "4242" };
    expect(claimLib.claimPending(queue, "T-1", "grugops-engineer", undefined, origin).kind, "PREMISE: T-1 is claimed").toBe("claimed");
    const id = writeRoleNote(root, "a-1", "engineer");
    back(queue);
    expect(existsSync(join(root, ...`${QUEUE_PENDING_REL}/T-1.md`.split("/"))), "PREMISE: T-1 is back in pending/").toBe(true);
    expect(existsSync(join(root, ...`${QUEUE_CLAIMED_REL}/T-1`.split("/"))), "PREMISE: the claim is gone").toBe(false);
    return id;
  }

  it("tracer: claim, note and a release leave no UNQUEUED line, because the returned subtask says it was claimed (WR-10)", () => {
    const r = migrated((root) => {
      claimNoteReturn(root, (queue) => expect(claimLib.releaseClaim(queue, "T-1")).toEqual({ kind: "released" }));
    });
    expect(r.lines, r.stdout).toEqual([]);
  });

  it("claim, note and a sweep's reclaim past the TTL leave no UNQUEUED line (WR-10)", () => {
    const r = migrated((root) => {
      claimNoteReturn(root, (queue) => {
        const swept = claimLib.sweepQueue(queue, SWEEP_TTL_MS, { host: SWEEP_HOST, liveness: () => "gone" }, Date.now() + 2 * SWEEP_TTL_MS);
        expect(swept.reclaimed).toEqual(["T-1"]);
      });
    });
    expect(r.lines, r.stdout).toEqual([]);
  });

  it("a pending subtask whose `returned:` line holds no time names no folder, so its note is reported", () => {
    let id = "";
    const r = migrated((root) => {
      plant(root, `${QUEUE_PENDING_REL}/T-1.md`, `${subtaskText("T-1", "a-1")}returned: yesterday\n`);
      plant(root, `${QUEUE_PENDING_REL}/T-2.md`, `${subtaskText("T-2", "a-2")}returned: 2026-12-18T10:00:00.000Z\n`);
      id = writeRoleNote(root, "a-1", "engineer");
      writeRoleNote(root, "a-2", "engineer");
    });
    expect(r.lines).toEqual([`UNQUEUED a-1 ${id} by engineer`]);
  });

  it("a done record with no ref: line, or one that leaves the context, names no folder", () => {
    let id = "";
    const r = migrated((root) => {
      plant(root, `${QUEUE_DONE_REL}/T-1.md`, "# subtask T-1\n");
      plant(root, `${QUEUE_DONE_REL}/T-2.md`, `# subtask T-2\nref: ${CONTEXT_REL}/../a-1/\n`);
      id = writeRoleNote(root, "a-1", "engineer");
    });
    expect(r.lines).toEqual([`UNQUEUED a-1 ${id} by engineer`]);
  });

  it("adjacency: with a-1 named by a done record and a-2 by none, only the notes of a-2 print", () => {
    let id = "";
    const r = migrated((root) => {
      plant(root, `${QUEUE_DONE_REL}/T-1.md`, subtaskText("T-1", "a-1"));
      writeRoleNote(root, "a-1", "engineer");
      id = writeRoleNote(root, "a-2", "engineer");
    });
    expect(r.lines).toEqual([`UNQUEUED a-2 ${id} by engineer`]);
  });

  it("empty: with no .grugops/context/ there is no line and `unqueued` is []", () => {
    const r = migrated(() => {});
    expect(r.lines).toEqual([]);
    expect(r.report.unqueued).toEqual([]);
  });

  it("ordering: notes written in reverse print sorted by folder, then by id", () => {
    const ids: Record<string, string> = {};
    const r = migrated((root) => {
      for (const [folder, at] of [
        ["b-1", "2026-12-03T10:00:00Z"],
        ["a-1", "2026-12-03T12:00:00Z"],
        ["a-1", "2026-12-03T11:00:00Z"],
      ] as const) {
        ids[`${folder} ${at.slice(11, 13)}`] = writeRoleNote(root, folder, "engineer", at);
      }
    });
    expect(r.lines).toEqual(["a-1 11", "a-1 12", "b-1 10"].map((k) => `UNQUEUED ${k.slice(0, 3)} ${ids[k]} by engineer`));
  });

  it("an unsealed file in notes/ is not a note, so it is never reported", () => {
    const r = migrated((root) => plant(root, `${CONTEXT_REL}/a-1/notes/x.md`, "---\nkind: observation\nby: designer\n---\n\nhand-written\n"));
    expect(r.lines).toEqual([]);
  });

  // A subtask that could not be read may name the folder. So the report names that subtask and accuses nobody.
  const unreadable: readonly { readonly title: string; readonly rel: string; readonly stage: (at: string) => void }[] = [
    { title: "a done record that is a directory", rel: `${QUEUE_DONE_REL}/T-1.md`, stage: (at) => mkdirSync(at, { recursive: true }) },
    { title: "a claimed subtask that is a directory", rel: `${QUEUE_CLAIMED_REL}/T-1/T-1.md`, stage: (at) => mkdirSync(at, { recursive: true }) },
    // Plan 49-12 (WR-10): a pending subtask is read too, since a returned one names its folder.
    { title: "a pending subtask that is a directory", rel: `${QUEUE_PENDING_REL}/T-1.md`, stage: (at) => mkdirSync(at, { recursive: true }) },
    {
      title: "an archived record over the reader's ceiling",
      rel: `${QUEUE_DONE_ARCHIVE_REL}/T-1.md`,
      stage: (at) => {
        mkdirSync(dirname(at), { recursive: true });
        writeFileSync(at, Buffer.alloc(16 * 1024 * 1024 + 1, 0x78));
      },
    },
  ];
  for (const { title, rel, stage } of unreadable) {
    it(`${title} is one unqueued-not-checked finding naming it, and no UNQUEUED line prints`, () => {
      const root = cleanRepo(LAYOUT_MARKER_CONTENT);
      writeRoleNote(root, "a-1", "engineer");
      stage(join(root, ...rel.split("/")));
      renderOk(root);
      const r = bothRuns(root);
      expect(r.status, r.stdout).toBe(1);
      expect(r.report.findings.map((f) => `${f.key}|${f.rel}`), r.stdout).toEqual([`unqueued-not-checked|${rel}`]);
      expect(r.lines).toEqual([]);
    });
  }

  it("with no role note the queue is not read for this report, so the same unreadable record is no finding", () => {
    const r = migrated((root) => {
      mkdirSync(join(root, ...`${QUEUE_DONE_REL}/T-1.md`.split("/")), { recursive: true });
      writeRoleNote(root, "a-1", "orchestrator");
    });
    expect(r.lines).toEqual([]);
  });

  it("a stray file in the live context root is named once, by the trace, and the readable notes still print", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    const id = writeRoleNote(root, "a-1", "engineer");
    renderOk(root);
    plant(root, `${CONTEXT_REL}/stray.txt`, "x");
    const r = bothRuns(root);
    expect(r.status).toBe(1);
    expect(r.report.findings.map((f) => `${f.key}|${f.rel}`), r.stdout).toEqual([`trace-not-compared|${CONTEXT_REL}/stray.txt`]);
    expect(r.lines).toEqual([`UNQUEUED a-1 ${id} by engineer`]);
  });

  it("with a hand-written trace index, which stops the trace compare, the same stray file is an unqueued-not-checked finding", () => {
    const root = cleanRepo(LAYOUT_MARKER_CONTENT);
    plant(root, TRACEABILITY_REL, "# my own trace\n");
    plant(root, `${CONTEXT_REL}/stray.txt`, "x");
    const r = bothRuns(root);
    expect(r.report.findings.map((f) => `${f.key}|${f.rel}`), r.stdout).toContain(`unqueued-not-checked|${CONTEXT_REL}/stray.txt`);
  });
});
