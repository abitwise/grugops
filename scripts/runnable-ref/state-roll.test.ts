// state-roll.test.ts — the host state roll (phase 37, plans 37-10 and 37-11, SPLIT-06, SPLIT-01, D-07, D-08, D-09).
//
// Every case runs the COMMITTED state-roll.js copied ALONE into an empty temporary directory, with no
// node_modules and no sibling script reachable: the host emulation that proves the file imports `node:`
// builtins only. Every repository it writes into is an mkdtempSync directory built from the imported
// state-layout constants, never this repository's own tree. The proof and the rollback with a deliberately
// faulty io are unit cases in scripts/state-rules.test.ts (executeRoll); these cases prove the same rules
// run on a host.
//
//   exit 0 → rolled and proven, or nothing to roll; --dry-run writes nothing
//   exit 1 → a write failed part way and both files were restored (plan 37-11 drives it on a host through a
//            directory that refuses writes; the failed-proof branch is driven through executeRoll's unit cases)
//   exit 2 → could not run or refused, with nothing on stdout and nothing written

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
  renameSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import ts from "typescript";
import { skipEntry, skipLine, stageShapeOrSkip, stageSymlinkOrSkip } from "../check-platform-shapes.js";
import {
  ARCHIVE_REL,
  BOARD_DONE_ARCHIVE_REL,
  BOARD_REL,
  BUDGETS,
  DECISIONS_REL,
  MEMORY_BANK_REL,
  PROGRESS_ARCHIVE_REL,
  PROGRESS_REL,
  QUEUE_DONE_REL,
} from "../../install/state-layout.js";
import { parseBoard } from "../board-model.js";
import { DONE_ARCHIVE_HEADING, PROGRESS_ARCHIVE_TITLE } from "../state-rules.js";
import { treeDigest } from "../fault-inject.test-support.js";
import { ROOT_CHAIN_LINK_REFUSAL, rootChainOf } from "../context-io.js";
import { EMBED_CLOSE } from "../generate-runnable-embeds.js";

const ROLL_TS = join(import.meta.dirname, "state-roll.ts");
const ROLL_JS = join(import.meta.dirname, "state-roll.js");
const KEEP = BUDGETS.doneRows;

const tmpRoots: string[] = [];
afterAll(() => {
  for (const d of tmpRoots) rmSync(d, { recursive: true, force: true });
});

function mkTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpRoots.push(d);
  return d;
}

/** The committed .js, copied alone into an empty directory. */
function hostCopy(): string {
  const host = mkTmp("grugops-state-roll-host-");
  const js = join(host, "state-roll.js");
  copyFileSync(ROLL_JS, js);
  return js;
}

const HOST_JS = hostCopy();

function run(...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [HOST_JS, ...args], { encoding: "utf8", cwd: dirname(HOST_JS) });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** A ticket row. */
function row(n: number): string {
  return `- [ABC-${String(n).padStart(3, "0")}] finished ticket ${n}  (engineer, 2026-10-${String((n % 28) + 1).padStart(2, "0")})`;
}

/** The identifier of row(n). */
function idOf(n: number): string {
  return `ABC-${String(n).padStart(3, "0")}`;
}

/** A board whose Done column holds `count` rows, newest first, with columns before and after it. */
function boardText(count: number, eol = "\n"): string {
  return [
    "# Board",
    "_Updated: 2026-10-22 by orchestrator_",
    "",
    "## In Development (WIP 0/3)",
    "",
    "## Done (WIP unlimited)",
    "",
    ...Array.from({ length: count }, (_, i) => row(i + 1)),
    "",
    "## Blocked (visible, time-tracked)",
    "",
  ].join(eol);
}

/** A repository holding `board` at BOARD_REL and nothing else. */
function repo(board: string): string {
  const root = mkTmp("grugops-state-roll-repo-");
  mkdirSync(join(root, dirname(BOARD_REL)), { recursive: true });
  writeFileSync(join(root, BOARD_REL), board);
  return root;
}

/** The bytes at `rel`, after an lstat confirms a regular file is there; null when nothing is. */
function bytesAt(root: string, rel: string): string | null {
  const at = join(root, rel);
  let st;
  try {
    st = lstatSync(at);
  } catch {
    return null;
  }
  if (!st.isFile()) throw new Error(`PREMISE: ${rel} is not a regular file`);
  return readFileSync(at, "utf8");
}

/** The raw bytes at `rel`, after an lstat confirms a regular file is there. */
function rawAt(root: string, rel: string): Buffer {
  const at = join(root, rel);
  if (!lstatSync(at).isFile()) throw new Error(`PREMISE: ${rel} is not a regular file`);
  return readFileSync(at);
}

/** The Done row identifiers of a board-grammar document, in order. */
function doneIds(text: string): string[] {
  return parseBoard(text)
    .columns.filter((c) => c.name === "Done")
    .flatMap((c) => c.rows.map((r) => r.id));
}

/** An exit 2 that wrote nothing: empty stdout, the message on stderr, the board unchanged, no archive. */
function expectRefused(root: string, board: string, message: string, args: readonly string[] = []): void {
  const r = run(root, ...args);
  expect(r.status, r.stdout + r.stderr).toBe(2);
  expect(r.stdout).toBe("");
  expect(r.stderr).toContain(message);
  expect(bytesAt(root, BOARD_REL)).toBe(board);
}

describe("state-roll.js — Done rows past BUDGETS.doneRows move to the archive on a host (plan 37-10, D-07, D-08)", () => {
  it(`a board with ${KEEP + 3} Done rows keeps ${KEEP}, the other 3 open a new archive, and every other board byte is unchanged`, () => {
    const before = boardText(KEEP + 3);
    const root = repo(before);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const moved = [KEEP + 1, KEEP + 2, KEEP + 3];
    expect(r.stdout).toContain(moved.map((n) => `MOVED   ${idOf(n)}`).join("\n"));
    expect(r.stdout).toContain(BOARD_DONE_ARCHIVE_REL);
    expect(r.stderr).toBe("");

    const after = bytesAt(root, BOARD_REL);
    // Derived independently of the roll: the old bytes with exactly the three row lines removed.
    let expected = before;
    for (const n of moved) expected = expected.replace(`${row(n)}\n`, "");
    expect(after).toBe(expected);
    expect(doneIds(after ?? "")).toEqual(Array.from({ length: KEEP }, (_, i) => idOf(i + 1)));

    const archive = bytesAt(root, BOARD_DONE_ARCHIVE_REL);
    expect(archive).toBe(`${DONE_ARCHIVE_HEADING}\n${moved.map(row).join("\n")}\n`);
    expect(doneIds(archive ?? "")).toEqual(moved.map(idOf));
    expect(readdirSync(join(root, ARCHIVE_REL))).toEqual(["board-done.md"]);
  });

  it("a CRLF board with a byte-order mark keeps CRLF on every remaining line and its mark, and the archive is CRLF too", () => {
    const before = `﻿${boardText(KEEP + 2, "\r\n")}`;
    const root = repo(before);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const after = bytesAt(root, BOARD_REL) ?? "";
    expect(after.startsWith("﻿# Board\r\n")).toBe(true);
    const lines = after.split("\n");
    expect(lines.slice(0, -1).every((l) => l.endsWith("\r"))).toBe(true);
    expect(lines.at(-1)).toBe("");
    let expected = before;
    for (const n of [KEEP + 1, KEEP + 2]) expected = expected.replace(`${row(n)}\r\n`, "");
    expect(after).toBe(expected);
    expect(bytesAt(root, BOARD_DONE_ARCHIVE_REL)).toBe(
      `${DONE_ARCHIVE_HEADING}\r\n${row(KEEP + 1)}\r\n${row(KEEP + 2)}\r\n`,
    );
  });

  it("over an existing archive, the moved rows go above the older ones and every old archive line is kept", () => {
    const root = repo(boardText(KEEP + 2));
    mkdirSync(join(root, ARCHIVE_REL));
    const old = `${DONE_ARCHIVE_HEADING}\n\n${row(90)}\n${row(91)}\n`;
    writeFileSync(join(root, BOARD_DONE_ARCHIVE_REL), old);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(bytesAt(root, BOARD_DONE_ARCHIVE_REL)).toBe(
      `${DONE_ARCHIVE_HEADING}\n\n${row(KEEP + 1)}\n${row(KEEP + 2)}\n${row(90)}\n${row(91)}\n`,
    );
  });

  it(`a board with exactly ${KEEP} Done rows has nothing to roll: exit 0, nothing written, no archive directory`, () => {
    const before = boardText(KEEP);
    const root = repo(before);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain(`holds ${KEEP} row(s), and it keeps ${KEEP} (BUDGETS.doneRows)`);
    expect(bytesAt(root, BOARD_REL)).toBe(before);
    expect(existsSync(join(root, ARCHIVE_REL))).toBe(false);
  });

  it("--dry-run writes nothing: the board is byte-identical and no archive directory or file appears", () => {
    const before = boardText(KEEP + 3);
    const root = repo(before);
    const r = run(root, "--dry-run");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("Dry run: 3 Done row(s) would move");
    expect(r.stdout).toContain("nothing was written");
    expect(bytesAt(root, BOARD_REL)).toBe(before);
    expect(existsSync(join(root, ARCHIVE_REL))).toBe(false);
  });
});

describe("state-roll.js — refusals: exit 2, nothing on stdout, nothing written (plan 37-10)", () => {
  it("no argument, two roots, an unknown option and --dry-run twice are exit 2", () => {
    const root = repo(boardText(1));
    for (const args of [[], [root, root], [root, "--force"], [root, "--dry-run", "--dry-run"]]) {
      const r = run(...args);
      expect(r.status, JSON.stringify(args)).toBe(2);
      expect(r.stdout).toBe("");
    }
  });

  it("a missing board is exit 2 naming it", () => {
    const root = mkTmp("grugops-state-roll-empty-");
    mkdirSync(join(root, dirname(BOARD_REL)), { recursive: true });
    const r = run(root);
    expect(r.status).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain(`the board file ${BOARD_REL} does not exist`);
  });

  it("a moved row carrying an HTML comment is refused by identifier, and nothing moves", () => {
    const before = boardText(KEEP + 1).replace(row(KEEP + 1), `${row(KEEP + 1)} <!-- note -->`);
    const root = repo(before);
    expectRefused(root, before, `${idOf(KEEP + 1)} on line`);
    expect(existsSync(join(root, ARCHIVE_REL))).toBe(false);
  });

  it("an archive with a heading other than the one Done heading is refused, its bytes untouched, and its control bytes never printed", () => {
    const before = boardText(KEEP + 1);
    const root = repo(before);
    mkdirSync(join(root, ARCHIVE_REL));
    const archive = "## Done\u0007 (WIP 1/3)\n";
    writeFileSync(join(root, BOARD_DONE_ARCHIVE_REL), archive);
    expectRefused(root, before, `${BOARD_DONE_ARCHIVE_REL}: the Done archive must carry exactly one column heading`);
    expect(run(root).stderr).not.toContain("\u0007");
    expect(bytesAt(root, BOARD_DONE_ARCHIVE_REL)).toBe(archive);
  });

  it("a board holding bytes that are not UTF-8 is refused: a text write would not keep them", () => {
    const root = repo(boardText(KEEP + 1));
    const raw = Buffer.concat([Buffer.from(boardText(KEEP + 1)), Buffer.from([0xff, 0x0a])]);
    writeFileSync(join(root, BOARD_REL), raw);
    const r = run(root);
    expect(r.status).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain("bytes that are not UTF-8");
    expect(rawAt(root, BOARD_REL).equals(raw)).toBe(true);
  });

  it("a symlinked archive directory pointing outside the repository root is refused as a root-chain link before any write (T-37-18; plan 37-36, D-20)", (ctx) => {
    const before = boardText(KEEP + 1);
    const root = repo(before);
    const outside = mkTmp("grugops-state-roll-outside-");
    const skipped = stageSymlinkOrSkip(
      outside,
      join(root, ARCHIVE_REL),
      "symlink leaving the repository root",
      "scripts/runnable-ref/state-roll.test.ts: the archive directory (plan 37-10)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T233: ${skipLine(skipped, "scripts/runnable-ref/trace-render.test.ts's outside-root cases (the same rule)")}`);
    }
    // Plan 37-36 (D-20): was "resolves outside the repository root"; the link is refused from its lstat, wherever it points.
    expectRefused(root, before, `the archive directory ${ARCHIVE_REL} cannot be used: ${ARCHIVE_REL} ${ROOT_CHAIN_LINK_REFUSAL}`);
    expect(readdirSync(outside)).toEqual([]);
  });

  it("a symlinked board is refused: a roll would replace the link with a file", (ctx) => {
    const before = boardText(KEEP + 1);
    const root = repo(before);
    const elsewhere = join(root, "board-elsewhere.md");
    writeFileSync(elsewhere, before);
    rmSync(join(root, BOARD_REL));
    const skipped = stageSymlinkOrSkip(
      elsewhere,
      join(root, BOARD_REL),
      "symlink inside the repository root",
      "scripts/runnable-ref/state-roll.test.ts: the board (plan 37-10)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T233: ${skipLine(skipped, "the symlinked-archive-directory case beside this one")}`);
    }
    const r = run(root);
    expect(r.status).toBe(2);
    expect(r.stdout).toBe("");
    expect(r.stderr).toContain(`${BOARD_REL} is a symbolic link`);
    expect(lstatSync(join(root, BOARD_REL)).isSymbolicLink()).toBe(true);
    expect(bytesAt(root, "board-elsewhere.md")).toBe(before);
  });

  it("a FIFO at the Done archive is exit 2 naming it, and it is never opened", (ctx) => {
    const before = boardText(KEEP + 1);
    const root = repo(before);
    mkdirSync(join(root, ARCHIVE_REL));
    const skipped = stageShapeOrSkip(
      "FIFO",
      join(root, BOARD_DONE_ARCHIVE_REL),
      "scripts/runnable-ref/state-roll.test.ts: a FIFO at the Done archive (plan 37-10)",
    );
    if (skipped !== null) {
      ctx.skip(`W50-T232: ${skipLine(skipped, "the symlinked-board case (the same lstat-before-open rule)")}`);
    }
    expectRefused(root, before, `${BOARD_DONE_ARCHIVE_REL} is present and is not a regular file`);
  });
});

// ── Plan 37-11: the progress roll, the refusals before any write, the dry-run PLAN lines, the re-run ──────────

/** One `##` section: its heading, a blank line, `filler` x's, a blank line. */
function section(heading: string, filler: number): string {
  return `## ${heading}\n\n${"x".repeat(filler)}\n\n`;
}

/** A section padded so the whole string is exactly `bytes` bytes (the headings below are ASCII). */
function sectionOf(heading: string, bytes: number): string {
  return section(heading, 1 + bytes - Buffer.byteLength(section(heading, 1)));
}

/**
 * The plan's behavior fixture: 17,000 bytes holding dated entries 2026-10-01, 2026-09-15 and 2026-10-10 and a
 * `## Standing directive` section; moving 2026-09-15 alone leaves it over BUDGETS.progressBytes.
 */
const P_HEAD = "# Progress\n\n";
const P_OCT01 = sectionOf("2026-10-01 sweep", 5_000);
const P_STANDING = section("Standing directive", 40);
const P_SEP15 = sectionOf("2026-09-15 first pass", 400);
const P_OCT10 = sectionOf("2026-10-10 later", 17_000 - Buffer.byteLength(P_HEAD + P_OCT01 + P_STANDING + P_SEP15));
const PROGRESS_17K = P_HEAD + P_OCT01 + P_STANDING + P_SEP15 + P_OCT10;

/** A fenced example of a progress entry: its dated heading sits inside a backtick fence (plan 37-23, WR-02). */
const P_FENCED_EXAMPLE = "```markdown\n## 2020-01-01 example entry\nwhat an entry looks like\n```\n";

/** Over budget; its only dated heading is the fenced example, beside a `## Standing directive` section. */
const P_FENCED_ONLY = `# Progress\n\n${P_FENCED_EXAMPLE}\n${sectionOf("Standing directive", 17_000)}`;

/** A real dated entry holding the fenced example, then a large `## Standing directive` section. */
const P_REAL_ABOVE_FENCE = `# Progress\n\n## 2026-10-01 real entry\ndid things\n\n${P_FENCED_EXAMPLE}\n${sectionOf("Standing directive", 17_000)}`;

/** A repository holding `board` and, when given, `progress` at PROGRESS_REL. */
function repoWith(board: string, progress: string | null): string {
  const root = repo(board);
  if (progress !== null) writeFileSync(join(root, PROGRESS_REL), progress);
  return root;
}

/** Write `text` at `rel` in `root`, creating its directory. */
function plant(root: string, rel: string, text: string): void {
  mkdirSync(join(root, dirname(rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

/** The 1-based line of `text` that is `line`. */
function lineNo(text: string, line: string): number {
  return text.split("\n").indexOf(line) + 1;
}

describe("state-roll.js — the progress roll on a host (plan 37-11, D-09)", () => {
  it("PREMISE: the fixture is 17,000 bytes and over BUDGETS.progressBytes even without 2026-09-15", () => {
    expect(Buffer.byteLength(PROGRESS_17K)).toBe(17_000);
    expect(17_000 - Buffer.byteLength(P_SEP15)).toBeGreaterThan(BUDGETS.progressBytes);
  });

  it("moves 2026-09-15, then 2026-10-01, whole, to the end of a new archive oldest first; the standing section and 2026-10-10 stay", () => {
    const root = repoWith(boardText(1), PROGRESS_17K);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stderr).toBe("");
    expect(r.stdout).toContain("MOVED   `## 2026-09-15 first pass`\nMOVED   `## 2026-10-01 sweep`");
    // Derived independently of the roll: the old bytes with exactly the two entries cut out.
    const after = bytesAt(root, PROGRESS_REL) ?? "";
    expect(after).toBe(P_HEAD + P_STANDING + P_OCT10);
    expect(Buffer.byteLength(after)).toBeLessThanOrEqual(BUDGETS.progressBytes);
    const archive = bytesAt(root, PROGRESS_ARCHIVE_REL) ?? "";
    expect(archive.startsWith(`${PROGRESS_ARCHIVE_TITLE}\n\n<!-- `)).toBe(true);
    expect(archive.endsWith(`-->\n${P_SEP15}${P_OCT01}`)).toBe(true);
    expect(bytesAt(root, BOARD_REL)).toBe(boardText(1));
    expect(existsSync(join(root, BOARD_DONE_ARCHIVE_REL))).toBe(false);
  });

  it("over an existing archive the entries are appended after every old line", () => {
    const root = repoWith(boardText(1), PROGRESS_17K);
    const old = `${PROGRESS_ARCHIVE_TITLE}\n\n${section("2026-08-01 older", 10)}`;
    plant(root, PROGRESS_ARCHIVE_REL, old);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(bytesAt(root, PROGRESS_ARCHIVE_REL)).toBe(`${old}${P_SEP15}${P_OCT01}`);
  });

  it("a progress file over budget with only standing sections is unchanged, exit 0, with a line naming them and the decision records directory", () => {
    const standingOnly = sectionOf("Standing directive", 17_000) + section("Ruling on gates", 10);
    const root = repoWith(boardText(1), standingOnly);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("`## Standing directive`, `## Ruling on gates`");
    expect(r.stdout).toContain(`${DECISIONS_REL}/`);
    expect(bytesAt(root, PROGRESS_REL)).toBe(standingOnly);
    expect(existsSync(join(root, ARCHIVE_REL))).toBe(false);
  });

  it("WR-02: a dated heading inside a fenced block is no entry: the file is unchanged, exit 0, `Nothing can roll` (plan 37-23)", () => {
    const root = repoWith(boardText(1), P_FENCED_ONLY);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stderr).toBe("");
    expect(r.stdout).toContain(`Nothing can roll: ${PROGRESS_REL}`);
    expect(r.stdout).toContain("`## Standing directive`");
    expect(r.stdout).toContain(`${DECISIONS_REL}/`);
    expect(bytesAt(root, PROGRESS_REL)).toBe(P_FENCED_ONLY);
    expect(existsSync(join(root, ARCHIVE_REL))).toBe(false);
  });

  it("WR-02: with a real dated entry above the fence, --dry-run plans that entry, the fence inside its line span (plan 37-23)", () => {
    const board = boardText(1);
    const root = repoWith(board, P_REAL_ABOVE_FENCE);
    const r = run(root, "--dry-run");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const first = lineNo(P_REAL_ABOVE_FENCE, "## 2026-10-01 real entry");
    const last = lineNo(P_REAL_ABOVE_FENCE, "## Standing directive") - 1;
    const fenced = lineNo(P_REAL_ABOVE_FENCE, "## 2020-01-01 example entry");
    expect(first).toBeLessThan(fenced);
    expect(fenced).toBeLessThan(last);
    const bytes = Buffer.byteLength(`${P_REAL_ABOVE_FENCE.split("\n").slice(first - 1, last).join("\n")}\n`);
    expect(r.stdout).toContain(
      `PLAN    progress  \`## 2026-10-01 real entry\`  lines ${first}-${last}  ${bytes} bytes  -> ${PROGRESS_ARCHIVE_REL}`,
    );
    expect(r.stdout).not.toContain("2020-01-01 example entry`  line");
    expect(bytesAt(root, PROGRESS_REL)).toBe(P_REAL_ABOVE_FENCE);
    expect(existsSync(join(root, ARCHIVE_REL))).toBe(false);
  });

  it("the decision records directory the message names is install/state-layout.ts's DECISIONS_REL, typed once", () => {
    const source = readFileSync(ROLL_TS, "utf8");
    expect(source).toContain(`const DECISION_RECORDS_DIR = "${DECISIONS_REL}";`);
    expect(source.split(DECISIONS_REL).length - 1).toBe(1);
  });

  it("both surfaces roll in one run: Done first, then progress, each proven", () => {
    const root = repoWith(boardText(KEEP + 2), PROGRESS_17K);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout.indexOf(`MOVED   ${idOf(KEEP + 1)}`)).toBeLessThan(r.stdout.indexOf("MOVED   `## 2026-09-15"));
    expect(doneIds(bytesAt(root, BOARD_DONE_ARCHIVE_REL) ?? "")).toEqual([idOf(KEEP + 1), idOf(KEEP + 2)]);
    expect(bytesAt(root, PROGRESS_REL)).toBe(P_HEAD + P_STANDING + P_OCT10);
  });
});

describe("state-roll.js — --dry-run prints every planned move and writes nothing (plan 37-11)", () => {
  it("prints a PLAN line per Done row and per progress entry, with line numbers and byte counts", () => {
    const board = boardText(KEEP + 2);
    const root = repoWith(board, PROGRESS_17K);
    const r = run(root, "--dry-run");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const n of [KEEP + 1, KEEP + 2]) {
      expect(r.stdout).toContain(
        `PLAN    done      ${idOf(n)}  line ${lineNo(board, row(n))}  ${Buffer.byteLength(row(n)) + 1} bytes  -> ${BOARD_DONE_ARCHIVE_REL}`,
      );
    }
    const sepStart = lineNo(PROGRESS_17K, "## 2026-09-15 first pass");
    const sepLines = P_SEP15.split("\n").length - 1;
    expect(r.stdout).toContain(
      `PLAN    progress  \`## 2026-09-15 first pass\`  lines ${sepStart}-${sepStart + sepLines - 1}  400 bytes  -> ${PROGRESS_ARCHIVE_REL}`,
    );
    expect(r.stdout).toContain("PLAN    progress  `## 2026-10-01 sweep`  lines 3-6  5000 bytes");
    expect(r.stdout).toContain("nothing was written");
    expect(bytesAt(root, BOARD_REL)).toBe(board);
    expect(bytesAt(root, PROGRESS_REL)).toBe(PROGRESS_17K);
    expect(existsSync(join(root, ARCHIVE_REL))).toBe(false);
  });
});

describe("state-roll.js — every ambiguous shape is refused before the first write: exit 2, nothing written (plan 37-11)", () => {
  it("a Done column holding a prose line between rows is exit 2 naming the line", () => {
    const before = boardText(KEEP + 3).replace(`${row(4)}\n`, `${row(4)}\nThis line is prose, not a row.\n`);
    const root = repo(before);
    expectRefused(root, before, `line(s) ${lineNo(before, "This line is prose, not a row.")}`);
    expect(existsSync(join(root, ARCHIVE_REL))).toBe(false);
  });

  it("an archive holding a second column heading is exit 2, its bytes untouched", () => {
    const before = boardText(KEEP + 1);
    const root = repo(before);
    const archive = `${DONE_ARCHIVE_HEADING}\n${row(90)}\n\n## Done (WIP unlimited)\n${row(91)}\n`;
    plant(root, BOARD_DONE_ARCHIVE_REL, archive);
    expectRefused(root, before, `${BOARD_DONE_ARCHIVE_REL}: the Done archive must carry exactly one column heading`);
    expect(bytesAt(root, BOARD_DONE_ARCHIVE_REL)).toBe(archive);
  });

  it("EDGE SPLIT-01: rows 21-23 already at the top of the archive (an interrupted roll) are exit 2 naming the three, nothing doubled", () => {
    const before = boardText(KEEP + 3);
    const root = repo(before);
    // The shape an interruption after the archive write and before the board write leaves.
    const archive = `${DONE_ARCHIVE_HEADING}\n${[KEEP + 1, KEEP + 2, KEEP + 3, 90].map(row).join("\n")}\n`;
    plant(root, BOARD_DONE_ARCHIVE_REL, archive);
    expectRefused(root, before, [KEEP + 1, KEEP + 2, KEEP + 3].map(idOf).join(", "));
    expect(bytesAt(root, BOARD_DONE_ARCHIVE_REL)).toBe(archive);
  });

  it("EDGE SPLIT-06: a progress entry whose heading line is already in the progress archive is exit 2 naming it, nothing doubled", () => {
    const board = boardText(1);
    const root = repoWith(board, PROGRESS_17K);
    const archive = `${PROGRESS_ARCHIVE_TITLE}\n\n${P_SEP15}`;
    plant(root, PROGRESS_ARCHIVE_REL, archive);
    expectRefused(root, board, "`## 2026-09-15 first pass`");
    expect(bytesAt(root, PROGRESS_REL)).toBe(PROGRESS_17K);
    expect(bytesAt(root, PROGRESS_ARCHIVE_REL)).toBe(archive);
  });

  it("a progress refusal with a Done roll due writes neither surface: every refusal is found before the first write", () => {
    const board = boardText(KEEP + 2);
    const root = repoWith(board, PROGRESS_17K);
    plant(root, PROGRESS_ARCHIVE_REL, "# Not the progress archive\n");
    expectRefused(root, board, `${PROGRESS_ARCHIVE_REL}: the progress archive must start with the line`);
    expect(existsSync(join(root, BOARD_DONE_ARCHIVE_REL))).toBe(false);
    expect(bytesAt(root, PROGRESS_REL)).toBe(PROGRESS_17K);
  });

  it("rows from a CRLF board into an existing LF archive are exit 2: the archive would mix line endings", () => {
    const before = boardText(KEEP + 1, "\r\n");
    const root = repo(before);
    const archive = `${DONE_ARCHIVE_HEADING}\n${row(90)}\n`;
    plant(root, BOARD_DONE_ARCHIVE_REL, archive);
    expectRefused(root, before, "mixed LF and CRLF line endings");
    expect(bytesAt(root, BOARD_DONE_ARCHIVE_REL)).toBe(archive);
  });
});

describe("state-roll.js — the move-only surfaces are never touched (v3.0 D-7)", () => {
  it("a planted file under .grugops/queue/done/ and one under memory-bank/50-decisions/ keep their bytes and mtime through a real roll", () => {
    const root = repoWith(boardText(KEEP + 2), PROGRESS_17K);
    const planted = [`${QUEUE_DONE_REL}/task-001.md`, `${DECISIONS_REL}/0001-standing.md`];
    const past = new Date("2026-01-02T03:04:05Z");
    for (const rel of planted) {
      plant(root, rel, `kept ${rel}\n`);
      utimesSync(join(root, rel), past, past);
    }
    const before = planted.map((rel) => lstatSync(join(root, rel)).mtimeMs);
    const r = run(root);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("MOVED   `## 2026-09-15");
    planted.forEach((rel, k) => {
      expect(bytesAt(root, rel)).toBe(`kept ${rel}\n`);
      expect(lstatSync(join(root, rel)).mtimeMs).toBe(before[k]);
    });
    expect(readdirSync(join(root, QUEUE_DONE_REL))).toEqual(["task-001.md"]);
    expect(readdirSync(join(root, DECISIONS_REL))).toEqual(["0001-standing.md"]);
  });

  it("the runnable does not embed or name the move-only paths' constants", () => {
    const source = readFileSync(ROLL_TS, "utf8");
    expect(source.match(/QUEUE_DONE_REL|QUEUE_DONE_ARCHIVE_REL|DECISIONS_REL|DECISIONS_ARCHIVE_REL/g)).toBeNull();
  });
});

/**
 * Make the directory at `dir` refuse writes for the duration of `body`, or report the case skipped when this host
 * does not enforce it (root, or a platform that ignores directory modes): a probe write decides, never a guess.
 * W50-T240: windows-latest lets the process write a mode-0555 directory (plan 50-07); before Phase 50 the case
 * printed the row and returned, a pass.
 */
function withReadOnlyDir(ctx: TestContext, dir: string, position: string, body: () => void): void {
  chmodSync(dir, 0o555);
  try {
    const probe = join(dir, ".write-probe");
    let enforced = false;
    try {
      writeFileSync(probe, "");
      rmSync(probe);
    } catch {
      enforced = true;
    }
    if (!enforced) {
      ctx.skip(
        `W50-T240: ${skipLine(skipEntry("read-only directory", position, "this host lets the process write a 0555 directory"), "the executeRoll faulty-io cases in scripts/state-rules.test.ts")}`,
      );
    }
    body();
  } finally {
    chmodSync(dir, 0o755);
  }
}

describe("state-roll.js — exit 1 on a host: a write that fails part way is rolled back (plan 37-11)", () => {
  it("a Done roll whose board write fails after the archive write is exit 1: both files hold their old bytes", (ctx) => {
    const before = boardText(KEEP + 2);
    const root = repo(before);
    mkdirSync(join(root, ARCHIVE_REL));
    const archive = `${DONE_ARCHIVE_HEADING}\n${row(90)}\n`;
    writeFileSync(join(root, BOARD_DONE_ARCHIVE_REL), archive);
    withReadOnlyDir(ctx, join(root, dirname(BOARD_REL)), "scripts/runnable-ref/state-roll.test.ts: the board directory (plan 37-11)", () => {
      const r = run(root);
      expect(r.status, r.stdout + r.stderr).toBe(1);
      expect(r.stdout).toContain("ROLLED BACK (Done)");
      expect(bytesAt(root, BOARD_REL)).toBe(before);
      expect(bytesAt(root, BOARD_DONE_ARCHIVE_REL)).toBe(archive);
    });
  });

  it("a progress roll that fails after a proven Done roll is exit 1: the Done roll stays, the progress files hold their old bytes", (ctx) => {
    const board = boardText(KEEP + 2);
    const root = repoWith(board, PROGRESS_17K);
    withReadOnlyDir(ctx, join(root, dirname(PROGRESS_REL)), "scripts/runnable-ref/state-roll.test.ts: the memory bank directory (plan 37-11)", () => {
      const r = run(root);
      expect(r.status, r.stdout + r.stderr).toBe(1);
      expect(r.stdout).toContain(`MOVED   ${idOf(KEEP + 1)}`);
      expect(r.stdout).toContain("ROLLED BACK (progress)");
      expect(doneIds(bytesAt(root, BOARD_REL) ?? "")).toHaveLength(KEEP);
      expect(doneIds(bytesAt(root, BOARD_DONE_ARCHIVE_REL) ?? "")).toEqual([idOf(KEEP + 1), idOf(KEEP + 2)]);
      expect(bytesAt(root, PROGRESS_REL)).toBe(PROGRESS_17K);
      expect(existsSync(join(root, PROGRESS_ARCHIVE_REL))).toBe(false);
    });
  });
});

describe("state-roll.ts imports node: builtins only and carries its rules in the generated region (plan 37-10)", () => {
  const source = readFileSync(ROLL_TS, "utf8");
  const sf = ts.createSourceFile(ROLL_TS, source, ts.ScriptTarget.ES2022, true);

  it("every import is a node: builtin", () => {
    const specifiers = sf.statements
      .filter(ts.isImportDeclaration)
      .map((d) => (d.moduleSpecifier as ts.StringLiteral).text);
    expect(specifiers.length).toBeGreaterThan(0);
    expect(specifiers.filter((s) => !s.startsWith("node:"))).toEqual([]);
  });

  it("the region carries executeRoll, checkConservation and atomicWrite exactly once each", () => {
    for (const name of [
      "executeRoll",
      "checkConservation",
      "planDoneRoll",
      "planArchiveInsert",
      "planProgressRoll",
      "planProgressAppend",
      "doneDuplicateRefusal",
      "lineEndingRefusal",
      "sectionEndIndex",
      "atomicWrite",
    ]) {
      expect(source.split(`export function ${name}(`).length - 1, name).toBe(1);
    }
  });
});

// ── Plan 37-30 (D-18, READ-1 round 2): a dangling link at a state-roll position is never absent ─────────────

/** The shared shape of the owner's reason for a link whose target cannot be reached (the path itself or an ancestor). */
const UNREACHABLE_LINK = /symbolic link .*target (that )?cannot be reached/;

/**
 * Where a row plants its dangling link, what the fixture needs besides the board and the progress file, and the
 * reason the refusal carries. Plan 37-36 (D-20): a directory position is asked of the root-chain owner, so a dangling
 * link there is refused as a link on the root chain (`root-chain`); a file position keeps the owner's reason for a
 * link whose target cannot be reached (`unreachable`).
 */
const DANGLING_ROWS: readonly {
  readonly label: string;
  readonly rel: string;
  readonly archiveDir: boolean;
  readonly reason: "root-chain" | "unreachable";
}[] = [
  { label: "the archive directory", rel: ARCHIVE_REL, archiveDir: false, reason: "root-chain" },
  { label: "the Done archive", rel: BOARD_DONE_ARCHIVE_REL, archiveDir: true, reason: "unreachable" },
  { label: "the progress file", rel: PROGRESS_REL, archiveDir: false, reason: "unreachable" },
  { label: "the progress archive", rel: PROGRESS_ARCHIVE_REL, archiveDir: true, reason: "unreachable" },
  { label: "the state directory", rel: dirname(BOARD_REL), archiveDir: false, reason: "root-chain" },
];

const DANGLING_MODES: readonly (readonly string[])[] = [[], ["--dry-run"]];

/**
 * A repository where both rolls are planned (a Done column over BUDGETS.doneRows, a progress file over budget),
 * with a dangling link at `rel`; or the printed platform reason the link could not be made.
 */
function danglingRepo(rel: string, archiveDir: boolean): string | { readonly skip: string } {
  const root = repoWith(boardText(KEEP + 1), PROGRESS_17K);
  if (archiveDir) mkdirSync(join(root, ARCHIVE_REL));
  const at = join(root, rel);
  rmSync(at, { recursive: true, force: true });
  const skipped = stageSymlinkOrSkip(
    join(root, "no-such-target"),
    at,
    "dangling symlink (its target does not exist)",
    `scripts/runnable-ref/state-roll.test.ts: a dangling link at ${rel} (plan 37-30)`,
  );
  if (skipped !== null) return { skip: skipLine(skipped, "the dangling-link rows of state-check.test.ts (the same absence owner)") };
  if (!lstatSync(at).isSymbolicLink()) throw new Error(`PREMISE: ${rel} is a link`);
  return root;
}

describe("state-roll.js — a dangling link at an archive or progress position is refused by name, never absent (plan 37-30, D-18)", () => {
  for (const row of DANGLING_ROWS) {
    for (const mode of DANGLING_MODES) {
      const label = mode.length === 0 ? "write mode" : "--dry-run";
      it(`${row.label} (${row.rel}), ${label}: exit 2 naming the path, nothing written`, (ctx: TestContext) => {
        const root = danglingRepo(row.rel, row.archiveDir);
        if (typeof root !== "string") {
          ctx.skip(`W50-T233: ${root.skip}`);
        }
        const before = treeDigest(root);
        const r = run(root, ...mode);
        expect(r.status, r.stdout + r.stderr).toBe(2);
        expect(r.stdout).toBe("");
        expect(r.stderr).toContain(row.rel);
        expect(r.stderr).toContain("Nothing was rolled.");
        expect(treeDigest(root)).toEqual(before);
      });

      it(`${row.label} (${row.rel}), ${label}: the refusal carries ${row.reason === "root-chain" ? "the root-chain reason (plan 37-36, D-20)" : "the owner's reason"}`, (ctx: TestContext) => {
        const root = danglingRepo(row.rel, row.archiveDir);
        if (typeof root !== "string") {
          ctx.skip(`W50-T233: ${root.skip}`);
        }
        const r = run(root, ...mode);
        expect(r.status, r.stdout + r.stderr).toBe(2);
        // Plan 37-36 (D-20): a directory row's reason was the unreachable-target reason; it is now the root-chain one.
        if (row.reason === "root-chain") expect(r.stderr).toContain(`${row.rel} ${ROOT_CHAIN_LINK_REFUSAL}`);
        else expect(r.stderr).toMatch(UNREACHABLE_LINK);
      });
    }
  }

  for (const mode of DANGLING_MODES) {
    const label = mode.length === 0 ? "write mode" : "--dry-run";
    it(`a dangling ${MEMORY_BANK_REL} (an ancestor of every state path), ${label}: exit 2 by the link with the root-chain reason, never "does not exist"`, (ctx: TestContext) => {
      const root = danglingRepo(MEMORY_BANK_REL, false);
      if (typeof root !== "string") {
        ctx.skip(`W50-T233: ${root.skip}`);
      }
      const before = treeDigest(root);
      const r = run(root, ...mode);
      expect(r.status, r.stdout + r.stderr).toBe(2);
      expect(r.stdout).toBe("");
      // Plan 37-36 (D-20): was the unreachable-target reason; the memory bank is on the root chain of every state path.
      expect(r.stderr).toContain(`${MEMORY_BANK_REL} ${ROOT_CHAIN_LINK_REFUSAL}`);
      expect(r.stderr).not.toContain("does not exist");
      expect(treeDigest(root)).toEqual(before);
    });
  }
});

// ── Plan 37-36 (D-19, D-20, CR-05, READ-1 round 3): a state-roll directory beneath a root-chain link ─────────
//
// Below the real repository root, no component of the path to the state directory, the archive directory or the
// memory bank directory may be a symbolic link, whatever it points to (D-20). Each position on the chain gets four
// links: to an empty directory outside the root (the CR-05 shape: the directory's content moved away, so a followed
// link reads as "nothing there"), to the moved content outside the root, to the moved content in the root, and a
// dangling link. Every run is exit 2 naming the link with ROOT_CHAIN_LINK_REFUSAL and writes nothing, inside the root
// or at the link's target.

/** The root-chain positions of the state-roll directories, derived from the owner's chain of the deepest one. */
const ROLL_CHAIN: readonly string[] = rootChainOf(ARCHIVE_REL);

/** The four links a position gets. */
const ROLL_LINK_SHAPES = [
  "a link to an empty directory outside the root",
  "a link to the moved content outside the root",
  "a link to the moved content in the root",
  "a dangling link",
] as const;
type RollLinkShape = (typeof ROLL_LINK_SHAPES)[number];

const ROLL_LINK_MODES: readonly (readonly string[])[] = [["--dry-run"], []];

let rollLinkCellsRun = 0;
let rollLinkCellsSkipped = 0;

/**
 * A repository where both rolls are planned (a Done column over BUDGETS.doneRows, a progress file over budget with
 * dated entries, an archive directory), with the directory at `position` moved and a link of `shape` in its place.
 * Returns the root and the outside directory holding whatever moved out of the root, or the printed skip reason.
 */
function rootChainLinkRepo(
  position: string,
  shape: RollLinkShape,
): { readonly root: string; readonly outside: string } | { readonly skip: string } {
  const root = repoWith(boardText(KEEP + 5), PROGRESS_17K);
  mkdirSync(join(root, ARCHIVE_REL));
  const outside = mkTmp("grugops-state-roll-chain-outside-");
  const at = join(root, position);
  const flat = position.split("/").join("__");
  const movedOutside = join(outside, `moved-${flat}`);
  const movedInRoot = join(root, `moved-${flat}`);
  let target: string;
  switch (shape) {
    case "a link to an empty directory outside the root":
      renameSync(at, movedOutside);
      target = join(outside, "empty");
      mkdirSync(target);
      break;
    case "a link to the moved content outside the root":
      renameSync(at, movedOutside);
      target = movedOutside;
      break;
    case "a link to the moved content in the root":
      renameSync(at, movedInRoot);
      target = movedInRoot;
      break;
    case "a dangling link":
      renameSync(at, movedOutside);
      target = join(outside, "no-such-target");
      break;
  }
  const skipped = stageSymlinkOrSkip(
    target,
    at,
    shape === "a dangling link" ? "dangling symlink (its target does not exist)" : "symlink to a directory",
    `scripts/runnable-ref/state-roll.test.ts: ${shape} at ${position} (plan 37-36)`,
  );
  if (skipped !== null) return { skip: skipLine(skipped, "the root-chain rows of trace-render.test.ts and state-check.test.ts") };
  if (!lstatSync(at).isSymbolicLink()) throw new Error(`PREMISE: ${position} is a link`);
  return { root, outside };
}

describe("D-20: a state-roll directory beneath a root-chain link is refused, nothing rolled (plan 37-36, CR-05)", () => {
  it("PREMISE: the positions are the owner's chain of the archive directory: the memory bank, the state directory, the archive directory", () => {
    expect(ROLL_CHAIN).toEqual([MEMORY_BANK_REL, dirname(BOARD_REL), ARCHIVE_REL]);
    expect(ROLL_CHAIN).toHaveLength(3);
    expect(ROLL_CHAIN).toContain(dirname(PROGRESS_REL));
  });

  for (const position of ROLL_CHAIN) {
    for (const shape of ROLL_LINK_SHAPES) {
      for (const mode of ROLL_LINK_MODES) {
        const label = mode.length === 0 ? "write mode" : "--dry-run";
        it(`${position} as ${shape}, ${label}: exit 2 naming ${position} with the root-chain reason, nothing written`, (ctx: TestContext) => {
          rollLinkCellsRun += 1;
          const fixture = rootChainLinkRepo(position, shape);
          if ("skip" in fixture) {
            rollLinkCellsSkipped += 1;
            ctx.skip(`W50-T233: ${fixture.skip}`);
          }
          const { root, outside } = fixture;
          const before = treeDigest(root);
          const outsideBefore = treeDigest(outside);
          const r = run(root, ...mode);
          const all = `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
          expect(r.status, all).toBe(2);
          expect(r.stdout, all).toBe("");
          expect(r.stderr, all).toContain(`${position} ${ROOT_CHAIN_LINK_REFUSAL}`);
          expect(r.stderr, all).toContain("Nothing was rolled.");
          expect(r.stderr, all).not.toContain("install grugops first");
          expect(r.stderr, all).not.toContain("stopped unexpectedly (");
          expect(treeDigest(root), `nothing was written in the root, at the link or through it\n${all}`).toEqual(before);
          expect(treeDigest(outside), `nothing was written outside the root\n${all}`).toEqual(outsideBefore);
        });
      }
    }
  }

  for (const mode of ROLL_LINK_MODES) {
    const label = mode.length === 0 ? "write mode" : "--dry-run";
    it(`CONTROL: no link anywhere and no archive directory, ${label}: the roll ${mode.length === 0 ? "creates the archive directory and rolls" : "is planned and nothing is written"} (exit 0)`, () => {
      const root = repoWith(boardText(KEEP + 5), PROGRESS_17K);
      expect(existsSync(join(root, ARCHIVE_REL)), "PREMISE: no archive directory").toBe(false);
      const r = run(root, ...mode);
      const all = `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;
      expect(r.status, all).toBe(0);
      expect(r.stderr, all).toBe("");
      if (mode.length === 0) {
        expect(lstatSync(join(root, ARCHIVE_REL)).isDirectory(), all).toBe(true);
        expect(r.stdout, all).toContain(`Rolled 5 Done row(s)`);
        expect(doneIds(bytesAt(root, BOARD_DONE_ARCHIVE_REL) ?? "")).toHaveLength(5);
        expect(bytesAt(root, PROGRESS_ARCHIVE_REL)).not.toBeNull();
      } else {
        expect(existsSync(join(root, ARCHIVE_REL)), all).toBe(false);
        expect(r.stdout, all).toContain("Dry run: 5 Done row(s) would move from");
      }
    });
  }

  it("every linked cell ran, and on darwin and linux none was skipped", () => {
    console.log(`D-20 state-roll link cells run: ${rollLinkCellsRun}; skipped for the platform: ${rollLinkCellsSkipped}`);
    expect(rollLinkCellsRun).toBe(ROLL_CHAIN.length * ROLL_LINK_SHAPES.length * ROLL_LINK_MODES.length);
    if (process.platform === "darwin" || process.platform === "linux") expect(rollLinkCellsSkipped).toBe(0);
  });
});

// ── Plan 37-36 (D-20): a link above the repository root is never seen ──────────────────────────────────────────

/** A scratch directory holding `real/repo`, a repository with both rolls planned and an archive directory. */
function aboveRootRoll(): { readonly scratch: string; readonly realRoot: string } {
  const scratch = mkTmp("grugops-state-roll-above-");
  const realRoot = join(scratch, "real", "repo");
  plant(realRoot, BOARD_REL, boardText(KEEP + 5));
  plant(realRoot, PROGRESS_REL, PROGRESS_17K);
  mkdirSync(join(realRoot, ARCHIVE_REL));
  return { scratch, realRoot };
}

/** `<scratch>/alias`, a link to `<scratch>/real`, or the printed skip reason. */
function aliasOf(scratch: string): string | { readonly skip: string } {
  const alias = join(scratch, "alias");
  const skipped = stageSymlinkOrSkip(
    join(scratch, "real"),
    alias,
    "symlink to a directory outside the repository root",
    "scripts/runnable-ref/state-roll.test.ts: a link above the repository root (plan 37-36)",
  );
  if (skipped !== null) return { skip: skipLine(skipped, "every state-roll case given a real root path") };
  if (!lstatSync(alias).isSymbolicLink()) throw new Error("PREMISE: the alias is a link above the root");
  return join(alias, "repo");
}

describe("D-20: a root path through a link above the repository root still rolls (plan 37-36)", () => {
  it("--dry-run given <scratch>/alias/repo plans as the run given <scratch>/real/repo: the same exit code and stdout, nothing written", (ctx: TestContext) => {
    const { scratch, realRoot } = aboveRootRoll();
    const aliasRoot = aliasOf(scratch);
    if (typeof aliasRoot !== "string") {
      ctx.skip(`W50-T233: ${aliasRoot.skip}`);
    }
    const before = treeDigest(realRoot);
    const viaAlias = run(aliasRoot, "--dry-run");
    const viaReal = run(realRoot, "--dry-run");
    const all = `alias ${viaAlias.status}\n${viaAlias.stdout}${viaAlias.stderr}\nreal ${viaReal.status}\n${viaReal.stdout}${viaReal.stderr}`;
    expect(viaReal.status, all).toBe(0);
    expect(viaReal.stdout, all).toContain("Dry run: 5 Done row(s) would move from");
    expect(viaAlias, all).toEqual(viaReal);
    expect(treeDigest(realRoot), "a dry run writes nothing").toEqual(before);
  });

  it("write mode given <scratch>/alias/repo rolls as the run given <scratch>/real/repo on a fresh copy: the same exit code, stdout and written bytes", (ctx: TestContext) => {
    const aliased = aboveRootRoll();
    const aliasRoot = aliasOf(aliased.scratch);
    if (typeof aliasRoot !== "string") {
      ctx.skip(`W50-T233: ${aliasRoot.skip}`);
    }
    const plain = aboveRootRoll();
    expect(treeDigest(aliased.realRoot), "PREMISE: the two copies start equal").toEqual(treeDigest(plain.realRoot));
    const viaAlias = run(aliasRoot);
    const viaReal = run(plain.realRoot);
    const all = `alias ${viaAlias.status}\n${viaAlias.stdout}${viaAlias.stderr}\nreal ${viaReal.status}\n${viaReal.stdout}${viaReal.stderr}`;
    expect(viaReal.status, all).toBe(0);
    expect(viaReal.stderr, all).toBe("");
    expect(viaReal.stdout, all).toContain("Rolled 5 Done row(s)");
    expect(viaReal.stdout, all).toContain("progress entry(ies)");
    expect(viaAlias, all).toEqual(viaReal);
    expect(treeDigest(aliased.realRoot), `the roll through the alias wrote the same bytes\n${all}`).toEqual(treeDigest(plain.realRoot));
    expect(bytesAt(aliased.realRoot, BOARD_DONE_ARCHIVE_REL), all).not.toBeNull();
  });
});

// ── Plan 37-36 (IN-13, D-20): state-roll keeps no hand-written boundary copy and no round-2 owner ─────────────

/** The hand-written part of the committed state-roll.ts (after EMBED_CLOSE), as a syntax tree. */
function handWrittenRoll(): ts.SourceFile {
  const lines = readFileSync(ROLL_TS, "utf8").split("\n");
  const close = lines.indexOf(EMBED_CLOSE);
  expect(close, "PREMISE: state-roll.ts carries the region's close line").toBeGreaterThan(0);
  return ts.createSourceFile("state-roll.ts", lines.slice(close + 1).join("\n"), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
}

/** Every identifier node named `name` in a tree, by line and its parent's text. Comments are not nodes. */
function identifierNodes(source: ts.SourceFile, name: string): string[] {
  const out: string[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isIdentifier(n) && n.text === name) {
      const { line } = source.getLineAndCharacterOfPosition(n.getStart(source));
      out.push(`line ${line + 1}: ${n.parent.getText(source).slice(0, 80)}`);
    }
    ts.forEachChild(n, visit);
  };
  visit(source);
  return out;
}

/** Every call expression in a subtree. */
function callsOf(n: ts.Node, out: ts.CallExpression[] = []): ts.CallExpression[] {
  if (ts.isCallExpression(n)) out.push(n);
  ts.forEachChild(n, (c) => {
    callsOf(c, out);
  });
  return out;
}

/** The called name of a call: `f(...)` or `x.f(...)`. */
function calledName(call: ts.CallExpression): string | null {
  if (ts.isIdentifier(call.expression)) return call.expression.text;
  if (ts.isPropertyAccessExpression(call.expression)) return call.expression.name.text;
  return null;
}

/** The name of the function declaration a node sits in, or `<top>`. */
function enclosingDeclaration(n: ts.Node): string {
  for (let p: ts.Node | undefined = n.parent; p !== undefined; p = p.parent) {
    if (ts.isFunctionDeclaration(p) && p.name !== undefined) return p.name.text;
  }
  return "<top>";
}

/** Every identifier text under a node. */
function identifierTextsOf(n: ts.Node, out: Set<string> = new Set()): Set<string> {
  if (ts.isIdentifier(n)) out.add(n.text);
  ts.forEachChild(n, (c) => {
    identifierTextsOf(c, out);
  });
  return out;
}

describe("IN-13 census: state-roll keeps no hand-written boundary copy (plan 37-36)", () => {
  // Each clause is a soft expectation, so one run names every clause the source breaks.
  it("over the hand-written part of state-roll.ts (syntax tree): no insideRoot node, no entryPresence node, every rootChainPresence call passes root first, no startsWith call mentions root, the check after the archive directory is created calls isWithin", () => {
    const source = handWrittenRoll();
    expect.soft(identifierNodes(source, "insideRoot"), "an identifier named insideRoot (a declaration, a call or any other reference)").toEqual([]);
    expect.soft(identifierNodes(source, "entryPresence"), "an identifier named entryPresence (the round-2 owner)").toEqual([]);

    const calls = callsOf(source);
    const owner = calls.filter((c) => calledName(c) === "rootChainPresence");
    expect(owner.length, "PREMISE: state-roll calls the root-chain owner").toBeGreaterThan(0);
    for (const c of owner) {
      const first = c.arguments[0];
      expect.soft(first !== undefined && ts.isIdentifier(first) && first.text === "root", `${c.getText(source)} passes root first`).toBe(true);
    }
    expect.soft(owner.map(enclosingDeclaration).sort(), "state-roll's root-chain positions: readTextOrThrow and realDirectoryOrNull").toEqual([
      "readTextOrThrow",
      "realDirectoryOrNull",
    ]);

    const rootPrefix = calls.filter((c) => calledName(c) === "startsWith" && c.arguments.some((a) => identifierTextsOf(a).has("root")));
    expect.soft(rootPrefix.map((c) => c.getText(source)), "a startsWith call whose argument mentions root").toEqual([]);

    // The block that creates the archive directory: the top-level `if` whose body calls mkdirSync.
    const creating = source.statements.filter(
      (st) => ts.isIfStatement(st) && callsOf(st.thenStatement).some((c) => calledName(c) === "mkdirSync"),
    );
    expect(creating, "PREMISE: one top-level block creates the archive directory").toHaveLength(1);
    const createCalls = callsOf(creating[0] as ts.Node).map(calledName);
    expect.soft(createCalls, "the check after the archive directory is created asks the generated isWithin").toContain("isWithin");
  });

  it("over the WHOLE committed state-roll.js (syntax tree, generated region included): no identifier named entryPresence, though a generated comment names it", () => {
    const text = readFileSync(ROLL_JS, "utf8");
    // PREMISE, by text: the comment the generator copies from context-io.ts readRegularFileOrNull names the round-2
    // owner. It is a comment, not a node, so the census below neither counts it nor can be defeated by it.
    expect(text, "PREMISE: the generated readRegularFileOrNull comment names entryPresence").toContain("asks entryPresence first");
    const sf = ts.createSourceFile(ROLL_JS, text, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
    expect(identifierNodes(sf, "entryPresence"), "an identifier named entryPresence anywhere in state-roll.js").toEqual([]);
  });
});
