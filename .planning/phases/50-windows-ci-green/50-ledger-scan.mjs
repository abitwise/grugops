#!/usr/bin/env node
// 50-ledger-scan.mjs — the derived scan of .planning/WINDOWS.md for Windows-OS questions (Phase 50, D-10, WIN-05).
//
// A phase tool, not a shipped module: it lives in the phase directory so no pinned module count in
// scripts/check-foundation-guards.test.ts moves (research Pitfall 5). Node 22, node: modules only.
// It reads the ledger and writes nothing to it; status changes go through gsd-tools only.
//
// Usage: node .planning/phases/50-windows-ci-green/50-ledger-scan.mjs [<path to WINDOWS.md>]
//
// It parses the JSON fence of the ledger (the four-backtick ```` ```json ```` block), keeps the
// entries whose status is open, and prints one line per entry whose description, file or phase
// matches PATTERN, case-insensitively:
//
//   <id>\t<kind>\t<phase>\t<first 160 characters of the description>
//
// WINDOWS.md is the project's open-items ("broken windows") ledger, not a Windows-only file, so a
// match is a candidate only: each one is classified by hand in 50-TRIAGE.md
// `## Ledger reconciliation (WIN-05)`. A row that states a Windows question without any of the
// pattern's words is missed; widen PATTERN and re-run to find it.
//
// Exit codes: 0 when the fence parses (whatever the number of matches); 2 when the file cannot be
// read or the fence cannot be found or parsed as a JSON array.

import { readFileSync } from "node:fs";

const PATTERN = /windows|win32|windows-latest|RUNNER~1|8\.3|USERPROFILE|taskkill/i;
const path = process.argv[2] ?? ".planning/WINDOWS.md";

function fail(message) {
  process.stderr.write(`50-ledger-scan: ${message}\n`);
  process.exit(2);
}

let text;
try {
  text = readFileSync(path, "utf8");
} catch (error) {
  fail(`cannot read ${path}: ${error.message}`);
}

const fence = /^(`{3,})json[ \t]*\r?\n([\s\S]*?)\r?\n\1[ \t]*$/m.exec(text);
if (fence === null) fail(`no json fence in ${path}`);

let entries;
try {
  entries = JSON.parse(fence[2]);
} catch (error) {
  fail(`the json fence of ${path} does not parse: ${error.message}`);
}
if (!Array.isArray(entries)) fail(`the json fence of ${path} is not an array`);

const field = (value) => (value === null || value === undefined ? "" : String(value));
for (const entry of entries) {
  if (entry === null || typeof entry !== "object") fail(`an entry of the json fence is not an object`);
  if (entry.status !== "open") continue;
  const description = field(entry.description);
  if (![description, field(entry.file), field(entry.phase)].some((s) => PATTERN.test(s))) continue;
  const oneLine = description.replace(/\s+/g, " ").slice(0, 160);
  process.stdout.write(`${entry.id}\t${field(entry.kind)}\t${field(entry.phase)}\t${oneLine}\n`);
}
