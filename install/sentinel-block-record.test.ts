// sentinel-block-record.test.ts — the CLAUDE.md and Copilot pointer blocks are removed by install's
// record of what it appended, never by their presence (plan 33.1-33; brief DC-2,
// .planning/phases/33.1-phase-33-leftovers-guard-bypasses-first/33.1-GAP-PLANNING-BRIEF.md §1).
//
// WHAT THE RED TEAM FOUND (carried from the plan 33.1-27 and 33.1-28 red-teams to this plan):
//   carry 4   a line the user added INSIDE a grugops block was deleted with the block: CLAUDE.md lost the
//             line, and a Copilot file install had created was then deleted whole;
//   carry 6   the removal rebuilt the file line by line, so trailing blank lines in a user's CLAUDE.md
//             were trimmed, and a Copilot file that was `\n\n` before install ended at 0 bytes after
//             install and uninstall;
//   carry 11  on a target with no install marker, a block was removed because it was there, and the
//             file rewritten: nothing recorded that install appended it.
//
// THE RULE NOW. Install records, in a `block` entry of the marker's one install ledger, the content record
// (install-marker.ts contentRecord: sha256 of the bytes) of the block LINES it appended to each file,
// `<open>\n<body>\n<close>\n`, and what the one newline it wrote before them did (`blank-line` or
// `line-end`; red-team B1 of plan 33.1-33). Uninstall removes a block only when the ledger records one
// for that file AND the file holds exactly one copy of those lines. It removes exactly those lines, and
// the newline before them only when the block is still at the end of the file and the bytes agree with
// the record (the rule is stated and checked as a class at the end of this file), and writes every
// other byte back unchanged, so install followed by uninstall gives back an untouched file byte for
// byte. No marker, a marker without the ledger, a malformed ledger, no entry, a block the user edited
// inside, or two matching copies: nothing is removed, and the file is left and reported.
//
// Drives the COMMITTED install/install.js and install/uninstall.js (npm run build first), with HOME,
// GRUGOPS_HOME and TARGET in scratch directories removed at the end. Clear professional voice: this is a
// safety surface.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect, afterAll } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { hermeticEnv, INSTALL_JS, makeRepoMarker, MARKER_REL, type Run, runInstall, runUninstall, snapshotTree, spawnBin } from "./installer-paths.test-support.js";
import { blockRecords, withLedger } from "./ledger.test-support.js";
import { CONTEXT_THREADS_IGNORE_RULE } from "./state-layout.js";
import { IGNORE_CLOSE, IGNORE_OPEN } from "./install-marker.js";

// 2026-11-28, plan 46-03 (D-14): the scratch root is a repository (makeRepoMarker), so install and --migrate do not refuse the targets below it.
const SCRATCH = makeRepoMarker(realpathSync(mkdtempSync(join(tmpdir(), "grugops-blocks-"))));
afterAll(() => rmSync(SCRATCH, { recursive: true, force: true }));
let seq = 0;
function fresh(tag: string): string {
  const d = join(SCRATCH, `${tag}-${seq++}`);
  mkdirSync(d, { recursive: true });
  return d;
}

const NO_STACK = /^\s+at .+\(.+:\d+:\d+\)$/m;
const COPILOT = ".github/copilot-instructions.md";
const CLAUDE_OPEN = "<!-- GSD:grugops-start-here -->";
const COPILOT_OPEN = "<!-- GSD:grugops-copilot-start-here -->";

interface Box {
  readonly t: string;
  readonly home: string;
}
function box(tag: string): Box {
  const t = fresh(tag);
  const home = fresh(`${tag}-home`);
  return { t, home };
}
const at = (b: Box, rel: string): string => join(b.t, ...rel.split("/"));
function install(b: Box): Run {
  const r = runInstall(b.t, join(b.home, ".grugops"), [], { home: b.home, timeoutMs: 180_000 });
  expect(r.stderr).not.toMatch(NO_STACK);
  expect(r.status, r.stdout).toBe(0);
  return r;
}
function uninstall(b: Box, dryRun = false): Run {
  const r = runUninstall(b.t, join(b.home, ".grugops"), { dryRun, home: b.home, timeoutMs: 120_000 });
  expect(r.stderr).not.toMatch(NO_STACK);
  return r;
}
const bytes = (b: Box, rel: string): Buffer => readFileSync(at(b, rel));
const put = (b: Box, rel: string, body: string | Buffer): void => {
  mkdirSync(join(at(b, rel), ".."), { recursive: true });
  writeFileSync(at(b, rel), body);
};
const marker = (b: Box): Record<string, unknown> => JSON.parse(readFileSync(at(b, MARKER_REL), "utf8"));
const writeMarker = (b: Box, m: Record<string, unknown>): void => writeFileSync(at(b, MARKER_REL), JSON.stringify(m, null, 2) + "\n");
const sha = (s: string | Buffer): string => `sha256:${createHash("sha256").update(s).digest("hex")}`;

/** The block install appended to `rel`, cut out of the installed file: the bytes after `before`. */
function appendedBlock(b: Box, rel: string, before: Buffer): Buffer {
  const now = bytes(b, rel);
  expect(now.subarray(0, before.length).equals(before), `PREMISE: install appended to ${rel} rather than rewriting it`).toBe(true);
  return now.subarray(before.length);
}

describe("sentinel blocks are removed by install's block entry (plan 33.1-33, carry 4, 6, 11)", () => {
  it("install records the exact block it appended to CLAUDE.md and the Copilot file, as a content record of its lines and the separator it wrote", () => {
    const b = box("record");
    const claude = Buffer.from("# Mine\n\nkeep me\n");
    put(b, "CLAUDE.md", claude);
    install(b);
    const m = marker(b);
    const blocks = blockRecords(m) as Record<string, { block: string; separator: string }>;
    // Plan 47-09 (D-28): every scripted install also appends the local context threads rule block to `.gitignore`.
    expect(Object.keys(blocks).sort()).toEqual([COPILOT, "CLAUDE.md", ".gitignore"].sort());
    const appended = appendedBlock(b, "CLAUDE.md", claude);
    expect(appended[0], "install wrote one separator newline before the block lines").toBe(0x0a);
    expect(blocks["CLAUDE.md"]).toEqual({ block: sha(appended.subarray(1)), separator: "blank-line" });
    // install created the Copilot file: the whole file is the separator and the block lines.
    expect(blocks[COPILOT]).toEqual({ block: sha(bytes(b, COPILOT).subarray(1)), separator: "blank-line" });
  });

  for (const [name, body] of [
    ["trailing blank lines", "# Mine\n\nlast line\n\n\n\n"],
    ["no final newline", "# Mine\nlast line without a newline"],
    ["CRLF line ends and a trailing blank line", "# Mine\r\n\r\nline\r\n\r\n"],
    ["only blank lines", "\n\n"],
    ["a line that looks like a sentinel but is not on its own line", `text ${CLAUDE_OPEN} inline\n`],
  ] as const) {
    it(`carry 6: install then uninstall gives back a user CLAUDE.md and Copilot file byte for byte (${name})`, () => {
      const b = box("roundtrip");
      put(b, "CLAUDE.md", body);
      put(b, COPILOT, body);
      install(b);
      const installed = snapshotTree(b.t);
      const dry = uninstall(b, true);
      expect(snapshotTree(b.t), `DRY_RUN changed the target\n${dry.stdout}`).toBe(installed);
      const r = uninstall(b);
      expect(r.status, r.stdout).toBe(0);
      expect(bytes(b, "CLAUDE.md").equals(Buffer.from(body)), `CLAUDE.md is not what it was:\n${JSON.stringify(bytes(b, "CLAUDE.md").toString())}`).toBe(true);
      expect(bytes(b, COPILOT).equals(Buffer.from(body)), `${COPILOT} is not what it was:\n${JSON.stringify(bytes(b, COPILOT).toString())}`).toBe(true);
    });
  }

  it("carry 6: a pre-existing `\\n\\n` Copilot file is 2 bytes after install and uninstall, never 0", () => {
    const b = box("copilot-blank");
    put(b, COPILOT, "\n\n");
    install(b);
    const r = uninstall(b);
    expect(r.status, r.stdout).toBe(0);
    expect(bytes(b, COPILOT).toString()).toBe("\n\n");
  });

  it("the user's lines before and after the block survive exactly; the block lines go, and the newline before them stays (red-team B1: text follows the block, so which newline install added is not known)", () => {
    const b = box("around");
    const claude = "# Mine\n";
    put(b, "CLAUDE.md", claude);
    install(b);
    const installed = bytes(b, "CLAUDE.md").toString();
    writeFileSync(at(b, "CLAUDE.md"), `# A line the user added at the top\n${installed}## Added after the block\n\n`);
    const r = uninstall(b);
    expect(r.status, r.stdout).toBe(0);
    expect(bytes(b, "CLAUDE.md").toString()).toBe(`# A line the user added at the top\n${claude}\n## Added after the block\n\n`);
    expect(r.stdout).toMatch(/^ {2}removed\s+CLAUDE\.md start-here pointer \(sentinel block only; rest of file preserved, including the newline before the block — the block is no longer at the end of the file/m);
  });

  for (const dryRun of [false, true]) {
    const mode = dryRun ? "DRY_RUN" : "real";
    it(`carry 4 (${mode}): a line the user added inside a grugops block is kept; the block and the file are left byte for byte and reported`, () => {
      const b = box(`inside-${mode}`);
      put(b, "CLAUDE.md", "# Mine\n");
      install(b);
      for (const [rel, open] of [["CLAUDE.md", CLAUDE_OPEN], [COPILOT, COPILOT_OPEN]] as const) {
        const cur = bytes(b, rel).toString();
        writeFileSync(at(b, rel), cur.replace(`${open}\n`, `${open}\nMY OWN LINE, inside the block\n`));
      }
      const beforeClaude = bytes(b, "CLAUDE.md");
      const beforeCopilot = bytes(b, COPILOT);
      const r = uninstall(b, dryRun);
      expect(bytes(b, "CLAUDE.md").equals(beforeClaude), r.stdout).toBe(true);
      expect(existsSync(at(b, COPILOT)), `${COPILOT} was deleted with the user's line in it\n${r.stdout}`).toBe(true);
      expect(bytes(b, COPILOT).equals(beforeCopilot), r.stdout).toBe(true);
      expect(r.stdout).toMatch(/^ {2}left\s+CLAUDE\.md start-here pointer \(the grugops block in it no longer matches the block install recorded appending/m);
      expect(r.stdout).toMatch(/^ {2}left\s+\.github\/copilot-instructions\.md pointer \(the grugops block in it no longer matches the block install recorded appending/m);
    });

    it(`carry 11 (${mode}): with no install marker, a hand-copied grugops block is left and the target changes by zero bytes`, () => {
      const b = box(`nomarker-${mode}`);
      put(b, "CLAUDE.md", "# Mine\n");
      install(b);
      rmSync(at(b, MARKER_REL));
      const before = snapshotTree(b.t);
      const r = uninstall(b, dryRun);
      expect(snapshotTree(b.t), r.stdout).toBe(before);
      expect(r.stdout).toMatch(/^ {2}left\s+CLAUDE\.md start-here pointer \(there is no install marker, so there is no record that install appended this block/m);
    });

    it(`an install ledger with no block entries leaves the block and says there is no record (${mode})`, () => {
      const b = box(`legacy-${mode}`);
      put(b, "CLAUDE.md", "# Mine\n");
      install(b);
      writeMarker(b, withLedger(marker(b), (l) => l.filter((e) => e.kind !== "block")));
      const beforeClaude = bytes(b, "CLAUDE.md");
      const r = uninstall(b, dryRun);
      expect(bytes(b, "CLAUDE.md").equals(beforeClaude), r.stdout).toBe(true);
      expect(r.stdout).toMatch(/^ {2}left\s+CLAUDE\.md start-here pointer \(there is no record that install appended this block — it is not in the install ledger/m);
    });

    it(`a malformed block entry is a verify: no block is removed and the marker is kept (${mode})`, () => {
      const b = box(`malformed-${mode}`);
      put(b, "CLAUDE.md", "# Mine\n");
      install(b);
      // A block entry without its separator (the plan-33 format, before the separator was recorded), and
      // one whose block is not a record, are malformed.
      writeMarker(
        b,
        withLedger(marker(b), (l) => [
          ...l.filter((e) => e.kind !== "block"),
          { path: "CLAUDE.md", kind: "block", block: `sha256:${"0".repeat(64)}` },
          { path: COPILOT, kind: "block", block: "not a record", separator: "blank-line" },
        ]),
      );
      const beforeClaude = bytes(b, "CLAUDE.md");
      const beforeMarker = bytes(b, MARKER_REL);
      const r = uninstall(b, dryRun);
      expect(r.status, r.stdout).toBe(3);
      expect(bytes(b, "CLAUDE.md").equals(beforeClaude), r.stdout).toBe(true);
      expect(existsSync(at(b, MARKER_REL)), r.stdout).toBe(true);
      expect(r.stdout).toMatch(/malformed install ledger/);
      if (dryRun) expect(bytes(b, MARKER_REL).equals(beforeMarker)).toBe(true);
    });
  }

  it("two spans that both match the record: which one install appended is not known, so neither is removed", () => {
    const b = box("twice");
    put(b, "CLAUDE.md", "# Mine\n");
    install(b);
    const installed = bytes(b, "CLAUDE.md");
    const block = installed.subarray("# Mine\n".length);
    writeFileSync(at(b, "CLAUDE.md"), Buffer.concat([installed, block]));
    const before = bytes(b, "CLAUDE.md");
    const r = uninstall(b);
    expect(bytes(b, "CLAUDE.md").equals(before), r.stdout).toBe(true);
    expect(r.stdout).toMatch(/^ {2}left\s+CLAUDE\.md start-here pointer \(it holds 2 copies of the block install recorded appending/m);
  });

  it("a re-install keeps the record (the block is already there, so nothing is appended), and uninstall still reverses the first install exactly", () => {
    const b = box("reinstall");
    const claude = "# Mine\n\n\n";
    put(b, "CLAUDE.md", claude);
    install(b);
    const first = blockRecords(marker(b))["CLAUDE.md"];
    install(b);
    expect(blockRecords(marker(b))["CLAUDE.md"]).toEqual(first);
    const r = uninstall(b);
    expect(r.status, r.stdout).toBe(0);
    expect(bytes(b, "CLAUDE.md").toString()).toBe(claude);
  });

  // Plan 33.1-36, category (iii): "a kept marker drops the blocks this run removed, so a block the user
  // pastes back later is left by the next run" was deleted. Its premise was a marker kept for ANOTHER
  // malformed ledger while the block record stayed usable; with one ledger, a malformed entry makes the
  // whole ledger malformed, so no block is removed and the marker is kept verbatim (the malformed-entry
  // case above). Plan 33.1-39 keeps a marker with left entries and brings the kept-marker rewrite back.
});

// ── red-team B1 of plan 33.1-33: the separator newline ─────────────────────────────────────────────
// Install appends `\n` + the block lines to the END of the file. The `\n` is a separator: it made a
// blank line (the file was empty, absent, or ended with a newline) or it ended the user's last line
// (the file ended without one). The plan-33 build removed `\n<open>…<close>\n` wherever it was, so
// the `\n` it took could be the user's: moving the block lines between two lines joined them
// (`L1L2`), deleting the blank line took the final newline (`L1\nL2`), and text added after a block
// in a file with no final newline was glued to the last line (`L1MORE`).
//
// THE RULE (stated here, independently of the implementation, and checked for every case below):
//   - the block LINES (open line through close line and its newline, exactly the bytes the record
//     proves) are removed wherever the one matching copy is. They are whole lines, so removing them
//     never joins two lines;
//   - the separator newline before them is removed only when the block is still at the END of the
//     file, where install appended it, and the record and the bytes before it agree that it is
//     install's: for a `blank-line` separator the line before the block must be blank; for a
//     `line-end` separator (the file had no final newline) the newline is install's by the record;
//   - otherwise the separator stays: a moved block, or one with text after it, loses its lines and
//     keeps the newline before it, because which newline install added can no longer be shown.
// Every user byte survives, no two lines are joined, and a file the user did not touch comes back
// byte for byte.
describe("the separator newline is removed only when it is provably install's (red-team B1 of plan 33.1-33)", () => {
  const COPILOT_CLOSE_LINE = "<!-- GSD:grugops-copilot-start-here-end -->";
  const CLAUDE_CLOSE_LINE = "<!-- GSD:grugops-start-here-end -->";
  const FILES = [
    { rel: "CLAUDE.md", open: CLAUDE_OPEN, close: CLAUDE_CLOSE_LINE, label: "CLAUDE\\.md start-here pointer" },
    { rel: COPILOT, open: COPILOT_OPEN, close: COPILOT_CLOSE_LINE, label: "\\.github\\/copilot-instructions\\.md pointer" },
  ] as const;
  // What the file held before install (null: absent, install creates it).
  const SHAPES: ReadonlyArray<readonly [string, string | null]> = [
    ["absent", null],
    ["empty", ""],
    ["ends with a newline", "L1\nL2\n"],
    ["no final newline", "L1\nL2"],
    ["ends with a blank line", "L1\n\n"],
    ["CRLF", "L1\r\nL2\r\n"],
  ];
  type Mut = (orig: string, block: string) => string | null;
  // Each mutation is applied to the installed file, `orig + "\n" + block`. null: not applicable.
  const firstLineEnd = (orig: string): number => orig.indexOf("\n") + 1;
  const MUTATIONS: ReadonlyArray<readonly [string, Mut]> = [
    ["as installed", (o, b) => `${o}\n${b}`],
    ["blank line before the block deleted", (o, b) => (o === "" || o.endsWith("\n") ? `${o}${b}` : null)],
    ["block lines moved after the first line", (o, b) => (firstLineEnd(o) > 0 ? `${o.slice(0, firstLineEnd(o))}${b}${o.slice(firstLineEnd(o))}\n` : null)],
    ["block moved with its blank line after the first line", (o, b) => (firstLineEnd(o) > 0 ? `${o.slice(0, firstLineEnd(o))}\n${b}${o.slice(firstLineEnd(o))}` : null)],
    ["text added after the block", (o, b) => `${o}\n${b}MORE\n`],
    ["a line added at the top", (o, b) => `TOP\n${o}\n${b}`],
    ["block lines moved to the top of the file", (o, b) => `${b}${o}\n`],
  ];

  /** The rule above, as bytes: what uninstall must leave for `pre` (the file before uninstall). */
  function expected(pre: string, block: string, orig: string): string {
    const k = pre.indexOf(block);
    const u = pre.slice(0, k) + pre.slice(k + block.length);
    const atEnd = k + block.length === pre.length;
    if (!atEnd || k === 0) return u;
    const lineEnd = orig !== "" && !orig.endsWith("\n");
    if (lineEnd) return u.slice(0, -1);
    return u === "\n" || u.endsWith("\n\n") ? u.slice(0, -1) : u;
  }

  for (const [shapeName, orig] of SHAPES) {
    for (const [mutName, mut] of MUTATIONS) {
      const o = orig ?? "";
      const probe = mut(o, "B\n");
      if (probe === null) continue;
      it(`${shapeName} + ${mutName}: every user byte survives, no line is joined, and the preview matches the real run (CLAUDE.md and Copilot)`, () => {
        const b = box("sep");
        for (const f of FILES) if (orig !== null) put(b, f.rel, orig);
        install(b);
        const pre = new Map<string, string>();
        for (const f of FILES) {
          const installed = bytes(b, f.rel).toString("utf8");
          const k = installed.lastIndexOf(`${f.open}\n`);
          expect(k, `PREMISE: install appended the block to ${f.rel}`).toBeGreaterThan(0);
          const block = installed.slice(k);
          expect(installed, `PREMISE: install appended "\\n" + block to ${f.rel}`).toBe(`${o}\n${block}`);
          expect(block.endsWith(`${f.close}\n`)).toBe(true);
          const p = mut(o, block) as string;
          writeFileSync(at(b, f.rel), p);
          pre.set(f.rel, p);
        }
        const before = snapshotTree(b.t);
        const dry = uninstall(b, true);
        expect(snapshotTree(b.t), `DRY_RUN changed the target\n${dry.stdout}`).toBe(before);
        const r = uninstall(b);
        expect([0, 3], r.stdout).toContain(r.status);
        for (const f of FILES) {
          const p = pre.get(f.rel) as string;
          const block = p.slice(p.indexOf(`${f.open}\n`), p.indexOf(`${f.close}\n`) + f.close.length + 1);
          const want = expected(p, block, o);
          const gone = orig === null && mutName === "as installed";
          if (gone) {
            expect(existsSync(at(b, f.rel)), `${f.rel}: install created it and it holds only what install wrote\n${r.stdout}`).toBe(false);
          } else {
            expect(existsSync(at(b, f.rel)), `${f.rel} was deleted\n${r.stdout}`).toBe(true);
            expect(JSON.stringify(bytes(b, f.rel).toString("utf8")), `${f.rel}: before uninstall ${JSON.stringify(p)}\n${r.stdout}`).toBe(JSON.stringify(want));
          }
          // The preview names what the real run did: a would-remove line exactly when a removed line.
          const removedRe = new RegExp(`^ {2}removed\\s+${f.label} \\(sentinel block`, "m");
          const wouldRe = new RegExp(`^ {2}would-remove\\s+${f.label} \\(sentinel block`, "m");
          expect(removedRe.test(r.stdout), `${f.rel}: the block lines were not removed\n${r.stdout}`).toBe(true);
          expect(wouldRe.test(dry.stdout), `${f.rel}: the preview does not name the removal\n${dry.stdout}`).toBe(true);
        }
      });
    }
  }

  it("the three repros, literally: moved lines are not joined, a deleted blank line keeps the final newline, text after a block in a file with no final newline keeps its own line", () => {
    const cases: ReadonlyArray<readonly [string, Mut, string]> = [
      ["L1\nL2\n", (_o, b) => `L1\n${b}L2\n\n`, "L1\nL2\n\n"],
      ["L1\nL2\n", (_o, b) => `L1\nL2\n${b}`, "L1\nL2\n"],
      ["L1", (_o, b) => `L1\n${b}MORE\n`, "L1\nMORE\n"],
    ];
    for (const [orig, mut, want] of cases) {
      const b = box("repro");
      put(b, "CLAUDE.md", orig);
      install(b);
      const installed = bytes(b, "CLAUDE.md").toString("utf8");
      writeFileSync(at(b, "CLAUDE.md"), mut(orig, installed.slice(installed.indexOf(`${CLAUDE_OPEN}\n`))) as string);
      const r = uninstall(b);
      expect(JSON.stringify(bytes(b, "CLAUDE.md").toString("utf8")), r.stdout).toBe(JSON.stringify(want));
    }
  });

  it("install records the separator it supplied: `blank-line` after a newline or into an empty or new file, `line-end` after a last line with no newline", () => {
    for (const [orig, sep] of [["L1\n", "blank-line"], ["", "blank-line"], [null, "blank-line"], ["L1", "line-end"]] as const) {
      const b = box("sep-record");
      if (orig !== null) put(b, "CLAUDE.md", orig);
      install(b);
      const rec = blockRecords(marker(b))["CLAUDE.md"];
      const installed = bytes(b, "CLAUDE.md").toString("utf8");
      const lines = installed.slice(installed.indexOf(`${CLAUDE_OPEN}\n`));
      expect(rec, JSON.stringify(blockRecords(marker(b)))).toEqual({ block: sha(lines), separator: sep });
    }
  });

  for (const [what, edit] of [
    ["converted to CRLF line ends", (s: string) => s.replace(/\n/g, "\r\n")],
    ["with trailing spaces on the close line", (s: string) => s.replace(`${CLAUDE_CLOSE_LINE}\n`, `${CLAUDE_CLOSE_LINE}   \n`)],
  ] as const) {
    it(`wording: a block ${what} is left, and the reason says it no longer matches what install recorded (not "without a matching close marker")`, () => {
      const b = box("wording");
      put(b, "CLAUDE.md", "# Mine\n");
      install(b);
      writeFileSync(at(b, "CLAUDE.md"), edit(bytes(b, "CLAUDE.md").toString("utf8")));
      const before = bytes(b, "CLAUDE.md");
      const r = uninstall(b);
      expect(bytes(b, "CLAUDE.md").equals(before), r.stdout).toBe(true);
      const line = r.stdout.split("\n").find((l) => /^ {2}left\s+CLAUDE\.md start-here pointer/.test(l)) ?? "";
      expect(line, r.stdout).toMatch(/no longer matches the block install recorded appending/);
      expect(line).not.toMatch(/without a matching close marker/);
    });
  }
});

// ── The local context threads rule in `.gitignore` (phase 47, plan 47-09, D-28; RESEARCH Pitfall 8) ─────────────────
// Every scripted install adds CONTEXT_THREADS_IGNORE_RULE to the target's `.gitignore` inside one grugops sentinel block,
// through the same ensureBlock machinery as the CLAUDE.md block (a separate sentinel map, IGNORE_BLOCKS), recorded in
// the install ledger as a `block` entry. Uninstall removes only the recorded block and deletes `.gitignore` only when
// install created it and it still holds exactly what install wrote. `.gitignore` is a shared path: a per-agent
// uninstall keeps it while another agent stays installed.
describe(".gitignore threads rule (47-09)", () => {
  const GI = ".gitignore";
  const LINES = `${IGNORE_OPEN}\n${CONTEXT_THREADS_IGNORE_RULE}\n${IGNORE_CLOSE}\n`;
  const lineOf = (out: string, status: string): string | undefined =>
    out.split("\n").find((l) => new RegExp(`^ {2}${status}\\s+\\.gitignore \\(local context threads rule\\)`).test(l));
  const installFor = (b: Box, flags: readonly string[], dryRun = false): Run => {
    const r = runInstall(b.t, join(b.home, ".grugops"), flags, { home: b.home, dryRun, timeoutMs: 180_000 });
    expect(r.stderr).not.toMatch(NO_STACK);
    expect(r.status, r.stdout).toBe(0);
    return r;
  };

  it("the rule line is the state-layout constant (premise)", () => {
    expect(CONTEXT_THREADS_IGNORE_RULE).toBe("**/.grugops/context/*/threads/");
    expect(IGNORE_OPEN.startsWith("#") && IGNORE_CLOSE.startsWith("#"), "both sentinels are git comments").toBe(true);
  });

  it("(a) no .gitignore: install creates it holding only the block (its separator newline, then the open, rule and close lines) and records the block and the created file", () => {
    const b = box("gi-create");
    const r = install(b);
    expect(lineOf(r.stdout, "created"), r.stdout).toBeDefined();
    expect(bytes(b, GI).toString("utf8")).toBe(`\n${LINES}`);
    const rec = blockRecords(marker(b))[GI];
    expect(rec, JSON.stringify(blockRecords(marker(b)))).toEqual({ block: sha(LINES), separator: "blank-line" });
  });

  it("(b) a user .gitignore with no final newline: the block is appended after a line end and the user's line is kept byte for byte", () => {
    const b = box("gi-append");
    put(b, GI, "node_modules/");
    install(b);
    expect(bytes(b, GI).toString("utf8")).toBe(`node_modules/\n${LINES}`);
    expect(blockRecords(marker(b))[GI]).toEqual({ block: sha(LINES), separator: "line-end" });
  });

  it("(c) a second install changes no byte of .gitignore and reports the block as present", () => {
    const b = box("gi-rerun");
    put(b, GI, "node_modules/\n");
    install(b);
    const first = bytes(b, GI);
    const r = install(b);
    expect(bytes(b, GI).equals(first), r.stdout).toBe(true);
    expect(lineOf(r.stdout, "skipped"), r.stdout).toMatch(/sentinel already present/);
    expect(bytes(b, GI).toString("utf8").split(IGNORE_OPEN).length - 1, "exactly one block").toBe(1);
  });

  it("(d) a user .gitignore that already holds the rule line: install writes nothing there, says so, and records no block", () => {
    const b = box("gi-user-rule");
    const body = `dist/\n${CONTEXT_THREADS_IGNORE_RULE}   \nnode_modules/\n`;
    put(b, GI, body);
    const r = install(b);
    expect(bytes(b, GI).toString("utf8")).toBe(body);
    expect(lineOf(r.stdout, "skipped"), r.stdout).toMatch(/already ignores the local context threads/);
    expect(blockRecords(marker(b))[GI]).toBeUndefined();
  });

  it("(e) --dry-run reports would-add for .gitignore and writes nothing", () => {
    const b = box("gi-dry");
    put(b, GI, "node_modules/\n");
    const before = snapshotTree(b.t);
    const r = installFor(b, ["--claude", "--dry-run"]);
    expect(lineOf(r.stdout, "would-add"), r.stdout).toBeDefined();
    expect(snapshotTree(b.t), r.stdout).toBe(before);
    expect(bytes(b, GI).toString("utf8")).toBe("node_modules/\n");
  });

  it("(f) uninstall after (b) gives the user's .gitignore back byte for byte", () => {
    const b = box("gi-undo-append");
    put(b, GI, "node_modules/");
    install(b);
    const r = uninstall(b);
    expect(r.status, r.stdout).toBe(0);
    expect(JSON.stringify(bytes(b, GI).toString("utf8")), r.stdout).toBe(JSON.stringify("node_modules/"));
  });

  it("(g) uninstall after (a) deletes the .gitignore install created", () => {
    const b = box("gi-undo-create");
    install(b);
    const r = uninstall(b);
    expect(r.status, r.stdout).toBe(0);
    expect(existsSync(at(b, GI)), r.stdout).toBe(false);
  });

  it("(h) uninstall after (a), when the user appended a line, keeps .gitignore with that line and removes only the block", () => {
    const b = box("gi-undo-user-line");
    install(b);
    writeFileSync(at(b, GI), Buffer.concat([bytes(b, GI), Buffer.from("dist/\n")]));
    const r = uninstall(b);
    expect(r.status, r.stdout).toBe(0);
    expect(existsSync(at(b, GI)), r.stdout).toBe(true);
    const now = bytes(b, GI).toString("utf8");
    expect(now, r.stdout).toContain("dist/\n");
    expect(now).not.toContain(IGNORE_OPEN);
    expect(now).not.toContain(CONTEXT_THREADS_IGNORE_RULE);
  });

  it("(i) .gitignore is shared: `uninstall --codex` while Claude Code stays keeps the block; removing the last agent takes it out", () => {
    const b = box("gi-shared");
    put(b, GI, "node_modules/\n");
    installFor(b, ["--claude", "--codex"]);
    const installed = bytes(b, GI);
    const partial = runUninstall(b.t, join(b.home, ".grugops"), { home: b.home, timeoutMs: 120_000 }, ["--codex"]);
    expect(partial.stderr).not.toMatch(NO_STACK);
    expect(bytes(b, GI).equals(installed), partial.stdout).toBe(true);
    expect(blockRecords(marker(b))[GI], "the kept marker still records the block").toBeDefined();
    const last = runUninstall(b.t, join(b.home, ".grugops"), { home: b.home, timeoutMs: 120_000 }, ["--claude"]);
    expect(last.status, last.stdout).toBe(0);
    expect(bytes(b, GI).toString("utf8"), last.stdout).toBe("node_modules/\n");
  });

  // ── Task 2: the block on the installer's other paths ──────────────────────────────────────────
  // --check reads with a hermetic HOME and an empty PATH folder (hermeticEnv), so no real `claude` or home skill
  // folder reaches the doctor's output.
  const check = (b: Box, extra: readonly string[] = []): Run => {
    const bin = join(b.home, "bin");
    mkdirSync(bin, { recursive: true });
    const r = spawnBin(INSTALL_JS, ["--check", ...extra], b.t, join(b.home, ".grugops"), {
      home: b.home,
      env: hermeticEnv(b.home, bin),
      timeoutMs: 120_000,
    });
    expect(r.stderr).not.toMatch(NO_STACK);
    return r;
  };
  const giLine = (out: string): string => out.split("\n").find((l) => /^ {2}\S+\s+\.gitignore[ :]/.test(l)) ?? "";

  it("--check on a fresh install prints one ok line saying .gitignore holds the rule in install's block", () => {
    const b = box("gi-check-ok");
    installFor(b, ["--claude"]);
    const r = check(b);
    expect(r.status, r.stdout).toBe(0);
    const lines = r.stdout.split("\n").filter((l) => /^ {2}\S+\s+\.gitignore[ :]/.test(l));
    expect(lines, r.stdout).toHaveLength(1);
    expect(lines[0]).toMatch(/^ {2}ok\s+\.gitignore holds the local context threads rule \(\*\*\/\.grugops\/context\/\*\/threads\/\), in install's grugops block$/);
    expect(lines[0]).not.toMatch(/\bgit\b/);
  });

  it("--check after the user deleted the block prints the missing line as a WARN: exit 0, and --strict promotes it to exit 1", () => {
    const b = box("gi-check-missing");
    put(b, GI, "node_modules/\n");
    installFor(b, ["--claude"]);
    writeFileSync(at(b, GI), "node_modules/\n");
    const before = snapshotTree(b.t);
    const r = check(b);
    const line = giLine(r.stdout);
    expect(line, r.stdout).toMatch(/^ {2}WARN\s+\.gitignore does not hold the local context threads rule/);
    expect(line).toContain("re-run install.js");
    expect(r.stdout).toMatch(/ALL CHECKS PASSED \(1 warning\(s\)\)/);
    expect(r.status, r.stdout).toBe(0);
    const strict = check(b, ["--strict"]);
    expect(strict.status, strict.stdout).toBe(1);
    expect(snapshotTree(b.t), "--check never writes").toBe(before);
  });

  it("a user edit inside the block is kept by a re-install, and --check reports the block as edited", () => {
    const b = box("gi-edited");
    put(b, GI, "node_modules/\n");
    installFor(b, ["--claude"]);
    const edited = bytes(b, GI).toString("utf8").replace(`${CONTEXT_THREADS_IGNORE_RULE}\n`, `${CONTEXT_THREADS_IGNORE_RULE}\ntmp/\n`);
    writeFileSync(at(b, GI), edited);
    const re = installFor(b, ["--claude"]);
    expect(bytes(b, GI).toString("utf8"), re.stdout).toBe(edited);
    const r = check(b);
    expect(giLine(r.stdout), r.stdout).toMatch(/^ {2}ok\s+\.gitignore: the grugops block was edited by hand, so install leaves it as it is; the file still holds the local context threads rule/);
    // An edit that takes the rule out of the block is a WARN that names the edit.
    writeFileSync(at(b, GI), edited.replace(`${CONTEXT_THREADS_IGNORE_RULE}\n`, ""));
    const gone = check(b);
    expect(giLine(gone.stdout), gone.stdout).toMatch(/^ {2}WARN\s+\.gitignore: the grugops block was edited by hand and no longer holds the local context threads rule/);
  });

  it("--update on an unedited block changes no byte of .gitignore (it refreshes the kit home only)", () => {
    const b = box("gi-update");
    put(b, GI, "node_modules/");
    installFor(b, ["--claude"]);
    const before = bytes(b, GI);
    const r = runInstall(b.t, join(b.home, ".grugops"), ["--update"], { home: b.home, timeoutMs: 180_000 });
    expect(r.stderr).not.toMatch(NO_STACK);
    expect(r.status, r.stdout).toBe(0);
    expect(bytes(b, GI).equals(before), r.stdout).toBe(true);
    // A plain re-install, the doctor's remedy, is the run that writes the target; on an unedited block it too changes nothing.
    installFor(b, ["--claude"]);
    expect(bytes(b, GI).equals(before)).toBe(true);
  });
});
