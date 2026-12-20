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
//                            triage file naming both its file and its fullName
//
// Exit codes: 0 when every check holds; 1 on a failed test (unless --allow-failed), a forbidden
// failure text, an unmet --require-pass or an untriaged skip; 2 on a usage error, an unreadable
// report, or a --files entry absent from every report. Exit 2 wins over exit 1.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SKIPPED = new Set(["skipped", "pending", "todo"]);

function usage(message) {
  process.stderr.write(`50-probe-report: ${message}\n`);
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { files: null, allowFailed: false, forbid: [], requirePass: [], skips: false, skippedNotIn: null, triage: null, reports: [] };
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
    else if (arg.startsWith("--")) usage(`unknown option ${arg}`);
    else opts.reports.push(arg);
  }
  if (opts.reports.length === 0) usage("no report given");
  if (opts.triage !== null && opts.skippedNotIn === null) usage("--triage needs --skipped-not-in");
  return opts;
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
