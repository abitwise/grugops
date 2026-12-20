#!/usr/bin/env node
// 50-derive-baseline.mjs — the D-09 triage baseline, by test name, from two Windows job logs (Phase 50).
//
// A phase tool, not a shipped module: it lives in the phase directory so no pinned module count in
// scripts/check-foundation-guards.test.ts moves (research Pitfall 5). Node 22, node: modules only.
//
// Mode 1, derive:
//   node 50-derive-baseline.mjs --logs <run-id>=<log path> <run-id>=<log path> [--out <baseline.json>]
//                               [--meta <run-id>=<job-id>,<head sha>] ...
// Each log is the output of `gh run view <run-id> --job <job-id> --log`. The reader strips the
// GitHub log prefix (job and step columns, then the timestamp) and the ANSI colour codes, both the
// raw escape byte and the `^[` caret spelling gh prints, then reads the `Failed Tests N` section's
// `FAIL  <file> > <name>` lines as {file, name} records and the run's `Tests  N failed | ...`
// summary line. It exits 1 when the number of FAIL lines it parsed differs from N, so a parse that
// silently drops lines cannot pass, and writes nothing in that case. (Two tests can share one full
// name, so the distinct-name count may be lower than N; such names keep a `count` and are listed in
// `duplicateNames`.) The baseline records, per run, {id, job, head, summary, failLines,
// distinctNames, duplicateNames, failedFiles, failed}, then `unionFiles` (sorted) and
// `onlyInFirst` / `onlyInSecond` as name sets, compared by name and never by count (D-09).
// Without --meta, the job id and head come from `gh run view <id> --json headSha,jobs` (read-only)
// and are null when gh cannot answer.
//
// Mode 2, verify the triage table:
//   node 50-derive-baseline.mjs --verify-triage <50-baseline.json> <50-TRIAGE.md>
// Prints `MISSING <file>` for each union file with no row in the `## Triage` table (a row whose first
// column names the file), and `BAD ROW <line>` for each row of that table that does not have the six
// D-08 columns. Exits 1 when it printed either, 2 on a usage error or an unreadable input, else 0.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const TRIAGE_HEADER = "| test file | triage id | kind | root-cause cluster | outcome | CI run |";

function usage(message) {
  process.stderr.write(`50-derive-baseline: ${message}\n`);
  process.exit(2);
}

/** One log line without the job, step and timestamp columns and without colour codes. */
function cleanLine(raw) {
  let line = raw.replace(/^[^\t]*\t[^\t]*\t/, "");
  if (line.charCodeAt(0) === 0xfeff) line = line.slice(1);
  line = line.replace(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z ?/, "");
  line = line.replace(/(?:\x1b|\^\[)\[[0-9;]*[A-Za-z]/g, "");
  return line;
}

function parseLog(path) {
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch (error) {
    usage(`cannot read log ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
  const lines = text.split(/\r?\n/).map(cleanLine);
  const sectionAt = lines.findIndex((l) => /^\s*⎯*\s*Failed Tests \d+\s*⎯*\s*$/.test(l));
  if (sectionAt < 0) usage(`${path}: no "Failed Tests N" section`);
  const sectionCount = Number(/Failed Tests (\d+)/.exec(lines[sectionAt])[1]);
  const summaryLine = lines.find((l) => /^\s*Tests\s+\d+ failed\b/.test(l));
  if (summaryLine === undefined) usage(`${path}: no "Tests  N failed | ..." summary line`);
  const summary = summaryLine.trim().replace(/\s+/g, " ");
  const summaryFailed = Number(/Tests (\d+) failed/.exec(summary)[1]);
  const failed = [];
  for (let i = sectionAt + 1; i < lines.length; i += 1) {
    const m = /^ FAIL {2}(\S+) > (.+)$/.exec(lines[i]);
    if (m === null) continue;
    failed.push({ file: m[1].replaceAll("\\", "/"), name: m[2].trimEnd() });
  }
  return { summary, summaryFailed, sectionCount, failed };
}

function ghMeta(id) {
  try {
    const out = execFileSync("gh", ["run", "view", id, "--json", "headSha,jobs"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    const json = JSON.parse(out);
    const job = (json.jobs ?? []).find((j) => j.name === "test (windows-latest)");
    return { job: job === undefined ? null : String(job.databaseId), head: json.headSha ?? null };
  } catch {
    return { job: null, head: null };
  }
}

const nameKey = (r) => `${r.file} > ${r.name}`;

function derive(args) {
  const logs = [];
  const meta = new Map();
  let out = join(HERE, "50-baseline.json");
  let mode = null;
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === "--logs") mode = "logs";
    else if (a === "--out") {
      if (i + 1 >= args.length) usage("--out needs a path");
      out = args[++i];
    } else if (a === "--meta") {
      if (i + 1 >= args.length) usage("--meta needs <run-id>=<job-id>,<head>");
      const m = /^(\d+)=(\d+),([0-9a-f]{7,40})$/.exec(args[++i]);
      if (m === null) usage("--meta takes <run-id>=<job-id>,<head sha>");
      meta.set(m[1], { job: m[2], head: m[3] });
    } else if (mode === "logs") {
      const m = /^(\d+)=(.+)$/.exec(a);
      if (m === null) usage(`a --logs entry is <run-id>=<log path>, not ${JSON.stringify(a)}`);
      logs.push({ id: m[1], path: m[2] });
    } else usage(`unexpected argument ${a}`);
  }
  if (logs.length !== 2) usage(`--logs takes exactly two <run-id>=<log path> entries, got ${logs.length}`);

  let bad = false;
  const runs = logs.map(({ id, path }) => {
    const parsed = parseLog(path);
    // The parse is checked against the summary by FAIL line, one per failed test. Two tests can share
    // one full name (a parametrized case that does not vary its title), so the distinct-name count
    // can be lower than the summary without any line being dropped; those names are recorded with
    // their multiplicity in `failed[].count` and listed in `duplicateNames`, never folded away.
    if (parsed.failed.length !== parsed.summaryFailed) {
      process.stdout.write(`COUNT MISMATCH run ${id}: parsed ${parsed.failed.length} FAIL lines, the summary says ${parsed.summaryFailed} failed\n`);
      bad = true;
    }
    if (parsed.sectionCount !== parsed.summaryFailed) {
      process.stdout.write(`COUNT MISMATCH run ${id}: the Failed Tests section says ${parsed.sectionCount}, the summary says ${parsed.summaryFailed}\n`);
      bad = true;
    }
    const m = meta.get(id) ?? ghMeta(id);
    const failedFiles = [...new Set(parsed.failed.map((r) => r.file))].sort();
    const counts = new Map();
    for (const r of parsed.failed) {
      const k = nameKey(r);
      const seen = counts.get(k);
      if (seen === undefined) counts.set(k, { file: r.file, name: r.name, count: 1 });
      else seen.count += 1;
    }
    const failed = [...counts.values()]
      .sort((a, b) => nameKey(a).localeCompare(nameKey(b)))
      .map((r) => (r.count > 1 ? r : { file: r.file, name: r.name }));
    const duplicateNames = failed.filter((r) => r.count !== undefined).map((r) => `${nameKey(r)} (x${r.count})`);
    process.stdout.write(
      `run ${id}: ${parsed.failed.length} FAIL lines, ${failed.length} distinct names (${duplicateNames.length} name(s) shared by more than one test) in ${failedFiles.length} files; summary "${parsed.summary}"\n`,
    );
    return { id, job: m.job, head: m.head, summary: parsed.summary, failLines: parsed.failed.length, distinctNames: failed.length, duplicateNames, failedFiles, failed };
  });
  if (bad) {
    process.stdout.write("not written: a parsed count differs from its run's summary line\n");
    process.exit(1);
  }
  const [first, second] = runs;
  const firstNames = new Set(first.failed.map(nameKey));
  const secondNames = new Set(second.failed.map(nameKey));
  const baseline = {
    note: "D-09 triage baseline: failed tests by name per run. Compare by `<file> > <full name>`, never by count.",
    runs,
    unionFiles: [...new Set([...first.failedFiles, ...second.failedFiles])].sort(),
    onlyInFirst: [...firstNames].filter((k) => !secondNames.has(k)).sort(),
    onlyInSecond: [...secondNames].filter((k) => !firstNames.has(k)).sort(),
  };
  writeFileSync(out, `${JSON.stringify(baseline, null, 2)}\n`);
  process.stdout.write(`union ${baseline.unionFiles.length} files; ${baseline.onlyInFirst.length} names only in ${first.id}, ${baseline.onlyInSecond.length} only in ${second.id}\nwrote ${out}\n`);
}

/** The cells of one markdown table row; `\|` inside a cell is not a separator. */
function cells(row) {
  const inner = row.trim().replace(/^\|/, "").replace(/\|$/, "");
  return inner.split(/(?<!\\)\|/).map((c) => c.trim());
}

function verifyTriage(args) {
  if (args.length !== 2) usage("--verify-triage takes <50-baseline.json> <50-TRIAGE.md>");
  let baseline;
  let triage;
  try {
    baseline = JSON.parse(readFileSync(args[0], "utf8"));
    triage = readFileSync(args[1], "utf8").split(/\r?\n/);
  } catch (error) {
    usage(`cannot read input: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!Array.isArray(baseline.unionFiles) || baseline.unionFiles.length === 0) usage(`${args[0]} has no unionFiles`);
  const sectionAt = triage.findIndex((l) => l.trim() === "## Triage");
  if (sectionAt < 0) usage(`${args[1]} has no "## Triage" section`);
  const headerAt = triage.findIndex((l, i) => i > sectionAt && l.trim() === TRIAGE_HEADER);
  if (headerAt < 0) usage(`${args[1]}: the ## Triage section has no table with the header ${TRIAGE_HEADER}`);
  const rows = [];
  for (let i = headerAt + 2; i < triage.length && triage[i].trim().startsWith("|"); i += 1) rows.push({ line: i + 1, text: triage[i] });
  let bad = false;
  const named = new Set();
  for (const row of rows) {
    const c = cells(row.text);
    if (c.length !== 6 || c.some((cell) => cell === "")) {
      process.stdout.write(`BAD ROW ${row.line}: ${row.text}\n`);
      bad = true;
      continue;
    }
    named.add(c[0].replaceAll("`", ""));
  }
  for (const file of baseline.unionFiles) {
    if (!named.has(file)) {
      process.stdout.write(`MISSING ${file}\n`);
      bad = true;
    }
  }
  process.stdout.write(`${rows.length} triage rows; ${baseline.unionFiles.length} union files checked\n`);
  process.exit(bad ? 1 : 0);
}

const argv = process.argv.slice(2);
if (argv[0] === "--verify-triage") verifyTriage(argv.slice(1));
else if (argv.includes("--logs")) derive(argv);
else usage("give --logs <run-id>=<log> <run-id>=<log>, or --verify-triage <baseline.json> <TRIAGE.md>");
