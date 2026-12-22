#!/usr/bin/env node
// 50-probe-report.mjs — reads vitest JSON reports by test file and full test name (Phase 50, D-09, D-11).
//
// A phase tool, not a shipped module: it lives in the phase directory so no pinned module count in
// scripts/check-foundation-guards.test.ts moves (research Pitfall 5). Node 22, node: modules only.
//
// Usage: node 50-probe-report.mjs [options] <report.json> [<report.json> ...]
//
// Each reported test-file path is absolute and, on a Windows runner, spelled with backslashes. The
// reader turns backslashes into `/` and maps the path to the longest tracked `*.test.ts` path
// (`git ls-files '*.test.ts'`) that it ends with, so a Windows report and a Linux report name the
// same file the same way. A path that matches no tracked file is kept as it is.
//
// Output: one summary line per file (passed, failed, skipped), and one line per test that did not
// pass, `<status> <file> > <fullName>`, followed by the first line of its first failure message.
//
// Options:
//   --files a,b,...          exit 2 when a named file is absent from every report (no vacuous pass)
//   --allow-failed           failed tests alone do not set exit 1
//   --forbid <text>          (repeatable) exit 1 when any failure message contains the text
//   --require-pass <file>::<name substring>
//                            (repeatable) exit 1 unless a test of that file whose fullName contains
//                            the substring has status passed
//   --skips                  print only the skipped tests
//   --skipped-not-in <other.json>
//                            print the tests skipped in the given reports that are not skipped in
//                            the other report (for example the Windows-only skips)
//   --triage <50-TRIAGE.md>  with --skipped-not-in: exit 1 when a printed skip has no line in the
//                            triage file naming both its file and its fullName. With --log: exit 1
//                            when a W50 id on a Windows-only printed skip row names no table row
//                            of the triage file (a line starting `|` that holds `| W50-T<nnn> |`),
//                            printed as `UNKNOWN-ID <id> <file> > <test path>`
//   --log <file>             (plan 50-13, T-50-33, T-50-36) a CI job log saved with
//                            `gh run view --job <id> --log` or `gh run view <run-id> --log`, or a
//                            plain local vitest output. A line with three or more tab-separated
//                            fields is `<job>`, `<step>`, `<ISO timestamp> <text>`; it is read only
//                            when its step starts with `Vitest` or is `UNKNOWN STEP`, and its text
//                            is the third field onward with the leading timestamp removed. A line
//                            with fewer fields is read whole. Colour codes are removed in both
//                            spellings (the ESC byte, and gh's caret form `^[[` ... `m`), then the
//                            text is trimmed. A text `stdout | <file>` or `stderr | <file>`,
//                            optionally followed by ` > <test path>`, names the test the following
//                            lines belong to, until a blank text. A printed skip row is a text
//                            matching `^(W50-T\d{3}(, ?W50-T\d{3})*: ?)?SKIP(PED)?\b`; it is labeled
//                            when it holds `W50-T\d{3}`. Each Windows-only row without a label is
//                            printed, in log order, as `UNLABELED <file> > <test path> :: <first
//                            160 characters of the row>` (`UNLABELED (no test) :: ...` outside any
//                            test's block) and sets exit 1. The last line is `<n> printed skip
//                            row(s) in <log>; <w> Windows-only; <u> without a W50 id`. A case that
//                            prints a SKIPPED row and returns is counted passed in the JSON report,
//                            so this is the check that finds such a hidden pass in a CI run.
//   --log-not-in <file>      with --log: a log read by the same rules (for example the Ubuntu leg of
//                            the same run). A row whose text is also a row there is not Windows-only
//                            and needs no W50 id. Rows are compared as a set of texts, so the
//                            verdict does not depend on line order
//
// Exit codes: 0 when every check holds; 1 on a failed test (unless --allow-failed), a forbidden
// failure text, an unmet --require-pass, an untriaged skip, an UNLABELED row or an UNKNOWN-ID; 2 on
// a usage error, an unreadable report, a --files entry absent from every report, a --log or
// --log-not-in file that cannot be read, or a --log file of which no line was read (no vitest step
// line), so a wrong or empty log never passes. Exit 2 wins over exit 1.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SKIPPED = new Set(["skipped", "pending", "todo"]);

function usage(message) {
  process.stderr.write(`50-probe-report: ${message}\n`);
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { files: null, allowFailed: false, forbid: [], requirePass: [], skips: false, skippedNotIn: null, triage: null, log: null, logNotIn: null, reports: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = () => {
      if (i + 1 >= argv.length) usage(`${arg} needs a value`);
      i += 1;
      return argv[i];
    };
    if (arg === "--files") opts.files = value().split(",").map((s) => s.trim()).filter((s) => s !== "");
    else if (arg === "--allow-failed") opts.allowFailed = true;
    else if (arg === "--forbid") opts.forbid.push(value());
    else if (arg === "--require-pass") {
      const spec = value();
      const at = spec.indexOf("::");
      if (at <= 0 || at + 2 >= spec.length) usage(`--require-pass takes <file>::<name substring>, not ${JSON.stringify(spec)}`);
      opts.requirePass.push({ file: spec.slice(0, at), name: spec.slice(at + 2) });
    } else if (arg === "--skips") opts.skips = true;
    else if (arg === "--skipped-not-in") opts.skippedNotIn = value();
    else if (arg === "--triage") opts.triage = value();
    else if (arg === "--log") opts.log = value();
    else if (arg === "--log-not-in") opts.logNotIn = value();
    else if (arg.startsWith("--")) usage(`unknown option ${arg}`);
    else opts.reports.push(arg);
  }
  if (opts.reports.length === 0) usage("no report given");
  if (opts.triage !== null && opts.skippedNotIn === null && opts.log === null) usage("--triage needs --skipped-not-in or --log");
  if (opts.logNotIn !== null && opts.log === null) usage("--log-not-in needs --log");
  return opts;
}

// ── The log check (plan 50-13) ──────────────────────────────────────────────────────────────────
const ESC_COLOUR = /\u001b\[[0-9;]*m/g;
const CARET_COLOUR = /\^\[\[[0-9;]*m/g;
const LEADING_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z ?/;
const BLOCK_HEAD = /^(stdout|stderr) \| (\S+)(?: > (.*))?$/;
const SKIP_ROW = /^(W50-T\d{3}(, ?W50-T\d{3})*: ?)?SKIP(PED)?\b/;
const W50_ID = /W50-T\d{3}/g;

/** A step this check reads: a vitest step, or a log gh could not split into steps. */
const vitestStep = (step) => step.startsWith("Vitest") || step === "UNKNOWN STEP";

/**
 * One log's printed skip rows as {text, file, test}, in log order, and the count of lines read.
 * Exits 2 when the file cannot be read.
 */
function readLog(path, flag) {
  let raw;
  try {
    raw = readFileSync(path, "utf8");
  } catch (error) {
    usage(`cannot read ${flag} file ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
  const rows = [];
  let read = 0;
  let block = null;
  for (const rawLine of raw.split("\n")) {
    const line = rawLine.endsWith("\r") ? rawLine.slice(0, -1) : rawLine;
    const fields = line.split("\t");
    let text;
    if (fields.length >= 3) {
      if (!vitestStep(fields[1])) continue;
      text = fields.slice(2).join("\t").replace(/^\uFEFF/, "").replace(LEADING_TIMESTAMP, "");
    } else {
      text = line.replace(/^\uFEFF/, "");
    }
    text = text.replace(ESC_COLOUR, "").replace(CARET_COLOUR, "").trim();
    if (text === "") {
      block = null;
      continue;
    }
    read += 1;
    const head = BLOCK_HEAD.exec(text);
    if (head !== null) {
      block = { file: head[2], test: head[3] ?? null };
      continue;
    }
    if (SKIP_ROW.test(text)) rows.push({ text, file: block?.file ?? null, test: block?.test ?? null });
  }
  return { rows, read };
}

/** Where a row was printed, as `<file> > <test path>`, `<file>`, or `(no test)`. */
function rowPlace(row) {
  if (row.file === null) return "(no test)";
  return row.test === null ? row.file : `${row.file} > ${row.test}`;
}

/** The W50 ids the triage file's table rows carry. Exits 2 when the file cannot be read. */
function triageTableIds(path) {
  let lines;
  try {
    lines = readFileSync(path, "utf8").split("\n");
  } catch (error) {
    usage(`cannot read triage file ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
  const ids = new Set();
  for (const line of lines) {
    if (!line.startsWith("|")) continue;
    for (const m of line.matchAll(/\| (W50-T\d{3}) \|/g)) ids.add(m[1]);
  }
  return ids;
}

/** The log check. Returns true when a row is UNLABELED or carries an UNKNOWN-ID. */
function checkLog(opts) {
  const log = readLog(opts.log, "--log");
  if (log.read === 0) usage(`no line of --log file ${opts.log} was read (no vitest step line); is it a vitest job log?`);
  const otherTexts = opts.logNotIn === null ? new Set() : new Set(readLog(opts.logNotIn, "--log-not-in").rows.map((r) => r.text));
  const ids = opts.triage === null ? null : triageTableIds(opts.triage);
  let windowsOnly = 0;
  let unlabeled = 0;
  let failed = false;
  for (const row of log.rows) {
    if (otherTexts.has(row.text)) continue;
    windowsOnly += 1;
    const rowIds = [...new Set(row.text.match(W50_ID) ?? [])];
    if (rowIds.length === 0) {
      unlabeled += 1;
      failed = true;
      process.stdout.write(`UNLABELED ${rowPlace(row)} :: ${row.text.slice(0, 160)}\n`);
      continue;
    }
    if (ids === null) continue;
    for (const id of rowIds) {
      if (!ids.has(id)) {
        failed = true;
        process.stdout.write(`UNKNOWN-ID ${id} ${rowPlace(row)}\n`);
      }
    }
  }
  process.stdout.write(`${log.rows.length} printed skip row(s) in ${opts.log}; ${windowsOnly} Windows-only; ${unlabeled} without a W50 id\n`);
  return failed;
}

/** Tracked test files, read once from the repository the cwd is in. Empty when git cannot answer. */
function trackedTestFiles() {
  try {
    const top = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
    return execFileSync("git", ["-C", top, "ls-files", "*.test.ts"], { encoding: "utf8" })
      .split("\n")
      .filter((line) => line !== "")
      .sort((a, b) => b.length - a.length);
  } catch {
    return [];
  }
}

function makeMapper(tracked) {
  return (reported) => {
    const posix = reported.replaceAll("\\", "/");
    for (const rel of tracked) {
      if (posix === rel || posix.endsWith(`/${rel}`)) return rel;
    }
    return posix;
  };
}

/** One report's tests as {file, fullName, status, message}. Exits 2 on an unreadable report. */
function readReport(path, mapFile) {
  let json;
  try {
    json = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    usage(`cannot read report ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (json === null || typeof json !== "object" || !Array.isArray(json.testResults)) {
    usage(`report ${path} has no testResults array; is it a vitest JSON report?`);
  }
  const tests = [];
  const files = [];
  for (const result of json.testResults) {
    const file = mapFile(String(result.name ?? ""));
    files.push({ file, status: result.status, message: typeof result.message === "string" ? result.message : "" });
    for (const a of result.assertionResults ?? []) {
      const messages = Array.isArray(a.failureMessages) ? a.failureMessages : [];
      tests.push({
        file,
        fullName: String(a.fullName ?? a.title ?? ""),
        status: String(a.status ?? "unknown"),
        message: messages.length > 0 ? String(messages[0]) : "",
        allMessages: messages.map(String),
      });
    }
  }
  return { tests, files };
}

function firstLine(text) {
  const line = text.split("\n").find((l) => l.trim() !== "");
  return line === undefined ? "" : line.trim();
}

const key = (t) => `${t.file} > ${t.fullName}`;

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const mapFile = makeMapper(trackedTestFiles());
  const tests = [];
  const fileRecords = [];
  for (const path of opts.reports) {
    const r = readReport(path, mapFile);
    tests.push(...r.tests);
    fileRecords.push(...r.files);
  }

  let usageExit = false;
  let failExit = false;

  // --skipped-not-in: Windows-only skips, by name.
  if (opts.skippedNotIn !== null) {
    const other = readReport(opts.skippedNotIn, mapFile);
    const otherSkipped = new Set(other.tests.filter((t) => SKIPPED.has(t.status)).map(key));
    const only = [...new Set(tests.filter((t) => SKIPPED.has(t.status)).map(key))].filter((k) => !otherSkipped.has(k)).sort();
    let triageLines = null;
    if (opts.triage !== null) {
      try {
        triageLines = readFileSync(opts.triage, "utf8").split("\n");
      } catch (error) {
        usage(`cannot read triage file ${opts.triage}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    for (const k of only) {
      const at = k.indexOf(" > ");
      const file = k.slice(0, at);
      const name = k.slice(at + 3);
      let mark = "";
      if (triageLines !== null && !triageLines.some((line) => line.includes(file) && line.includes(name))) {
        mark = "UNTRIAGED ";
        failExit = true;
      }
      process.stdout.write(`${mark}skipped-only-here ${k}\n`);
    }
    process.stdout.write(`${only.length} test(s) skipped here and not in ${opts.skippedNotIn}\n`);
  } else if (opts.skips) {
    for (const t of tests.filter((x) => SKIPPED.has(x.status))) process.stdout.write(`${t.status} ${key(t)}\n`);
  } else {
    const byFile = new Map();
    for (const t of tests) {
      const c = byFile.get(t.file) ?? { passed: 0, failed: 0, skipped: 0, other: 0 };
      if (t.status === "passed") c.passed += 1;
      else if (t.status === "failed") c.failed += 1;
      else if (SKIPPED.has(t.status)) c.skipped += 1;
      else c.other += 1;
      byFile.set(t.file, c);
    }
    // A file that failed to load reports no tests, and a failing hook can fail a file whose tests
    // all passed; name both so neither passes unseen.
    for (const f of fileRecords) {
      const c = byFile.get(f.file) ?? { passed: 0, failed: 0, skipped: 0, other: 0 };
      if (f.status === "failed") {
        c.fileStatus = "failed";
        c.fileMessage = f.message;
      }
      byFile.set(f.file, c);
    }
    for (const [file, c] of [...byFile.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      const extra = c.other > 0 ? `, other ${c.other}` : "";
      const total = c.passed + c.failed + c.skipped + c.other;
      const loadNote = c.fileStatus === "failed" ? (total === 0 ? " (no tests reported; the file failed)" : " (the file failed)") : "";
      process.stdout.write(`${file}: passed ${c.passed}, failed ${c.failed}, skipped ${c.skipped}${extra}${loadNote}\n`);
      if (c.fileStatus === "failed") {
        if (firstLine(c.fileMessage ?? "") !== "") process.stdout.write(`    ${firstLine(c.fileMessage)}\n`);
        if (!opts.allowFailed) failExit = true;
      }
    }
    for (const t of tests.filter((x) => x.status !== "passed")) {
      process.stdout.write(`${t.status} ${key(t)}\n`);
      if (t.message !== "") process.stdout.write(`    ${firstLine(t.message)}\n`);
    }
  }

  if (!opts.allowFailed && tests.some((t) => t.status === "failed")) failExit = true;

  // --log: the printed skip rows of a CI job log that carry no W50 id (plan 50-13).
  if (opts.log !== null && checkLog(opts)) failExit = true;

  for (const text of opts.forbid) {
    const hits = tests.filter((t) => t.status === "failed" && t.allMessages.some((m) => m.includes(text)));
    if (hits.length > 0) {
      process.stdout.write(`FORBIDDEN ${JSON.stringify(text)} in ${hits.length} failure message(s)\n`);
      failExit = true;
    }
  }

  for (const req of opts.requirePass) {
    const ok = tests.some((t) => t.file === req.file && t.fullName.includes(req.name) && t.status === "passed");
    if (!ok) {
      process.stdout.write(`NOT PASSED ${req.file} > *${req.name}*\n`);
      failExit = true;
    }
  }

  if (opts.files !== null) {
    const seen = new Set([...tests.map((t) => t.file), ...fileRecords.map((f) => f.file)]);
    for (const f of opts.files) {
      if (!seen.has(f)) {
        process.stdout.write(`ABSENT ${f} is in no report\n`);
        usageExit = true;
      }
    }
  }

  process.exit(usageExit ? 2 : failExit ? 1 : 0);
}

main();
