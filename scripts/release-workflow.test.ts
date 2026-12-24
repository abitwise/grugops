// release-workflow.test.ts — the shape guard for the packed-install workflow (phase 46, plan 46-06;
// INST-06, INST-10, D-04 gate 3) and the release workflow (plan 46-07; INST-07, INST-06, D-03, D-04,
// D-05; plan 46-13 added the ci-passed job, review WR-03). The release cases are at the end of this file.
//
// It reads .github/workflows/packed-install.yml and .github/workflows/ci.yml as text and checks the
// security and coverage shape the plan's threat model names: one ubuntu pack job uploads the tarball
// and every test job downloads that same artifact (T-46-14); no `run:` script interpolates a workflow
// expression (T-46-15); top-level permissions are read-only with no `id-token` (T-46-16); no
// setup-node step sets a dependency cache (T-46-17); only first-party `actions/*@v4` steps run
// (T-46-SC); and neither file names an npm token, comments included.
//
// It does NOT locate the ubuntu gate block of ci.yml: scripts/ci-workflow.testkit.ts is the one
// authority over that block. This file asks ci.yml whether a job calls the reusable workflow and
// whether its text names a token, and it reads the test job's name line and os list to pin the job
// name the release gate requires (review WR-11). It refuses a test job whose matrix has an exclude
// or include, which it does not read (review IN-27).
//
// It checks text, not behavior: a green run here says the workflow is shaped as planned, not that a
// GitHub runner ran it green. That proof is the CI run itself, recorded in the plan's SUMMARY.
//
// Clear professional voice: this is a release gate.

import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_TIMEOUT_MINUTES, MAX_TIMEOUT_MINUTES, RED_CI_NEXT_STEP, REQUIRED_CI_JOBS, RERUN_NEXT_STEP } from "./release-ci-gate.js";

/** The repository root, resolved from this module's own directory rather than from a caller's cwd. */
const ROOT = join(import.meta.dirname, "..");

const workflow = (file: string): string => readFileSync(join(ROOT, ".github", "workflows", file), "utf8");
const PACKED = workflow("packed-install.yml");
const CI = workflow("ci.yml");
const RELEASE = workflow("release.yml");
const CONTRIBUTING = readFileSync(join(ROOT, "CONTRIBUTING.md"), "utf8");
const GATE = readFileSync(join(ROOT, "scripts", "release-ci-gate.ts"), "utf8");

/** Joins wrapped lines: a newline, optional spaces and an optional `#` or `//` marker become one space. */
const joined = (text: string): string => text.replace(/[ \t]*\n[ \t]*(?:#|\/\/)?[ \t]*/g, " ");

/** The joined text, lower-cased, with every backtick removed. */
const flatOf = (text: string): string => joined(text).toLowerCase().replaceAll("`", "");

const indentOf = (line: string): number => line.length - line.trimStart().length;

/**
 * A job's name line under `jobs:`: indented exactly two spaces, the name (bare, or in double or single
 * quotes, which YAML and GitHub accept; review IN-44) and a colon, then optional whitespace and an
 * optional comment, so a trailing comment or space cannot hide a job (review IN-39).
 */
const JOB_LINE_RE = /^ {2}["']?([A-Za-z0-9_-]+)["']?:\s*(?:#.*)?$/;

/**
 * jobBlock: the lines of one job under `jobs:`, from `  <name>:` up to the next non-empty line
 * indented two spaces or less. Empty when the job is absent, so a missing job fails the
 * containment checks that follow rather than passing over nothing.
 */
function jobBlock(text: string, name: string): string[] {
  const lines = text.split("\n");
  const jobsAt = lines.indexOf("jobs:");
  if (jobsAt < 0) return [];
  const start = lines.findIndex((line, i) => i > jobsAt && JOB_LINE_RE.exec(line)?.[1] === name);
  if (start < 0) return [];
  let end = start + 1;
  while (end < lines.length && (lines[end].trim() === "" || indentOf(lines[end]) > 2)) end += 1;
  return lines.slice(start, end);
}

/** The non-empty lines under one top-level key (`on:`, `permissions:`), up to the next top-level line. */
function topLevelBlock(text: string, key: string): string[] {
  const lines = text.split("\n");
  const start = lines.indexOf(`${key}:`);
  if (start < 0) return [];
  const out: string[] = [];
  for (let i = start + 1; i < lines.length && (lines[i].trim() === "" || indentOf(lines[i]) > 0); i += 1) {
    if (lines[i].trim() !== "" && !lines[i].trim().startsWith("#")) out.push(lines[i]);
  }
  return out;
}

/** The names of every job under `jobs:` (the lines JOB_LINE_RE reads). */
function jobNames(text: string): string[] {
  const lines = text.split("\n");
  const jobsAt = lines.indexOf("jobs:");
  return lines
    .slice(jobsAt + 1)
    .map((line) => JOB_LINE_RE.exec(line)?.[1])
    .filter((name): name is string => name !== undefined);
}

/**
 * testJobNames: every name ci.yml gives its test job over the os matrix, in the list's order (phase
 * 50, D-01: the release gate requires each of them). It reads the job's one four-space `name:` line,
 * requires exactly one `os: [` line, and fills the os placeholder of the name with each element of
 * that list. It returns null when the job, that name line or that os list is missing, when the list
 * is empty, or when a filled-in name still holds a workflow expression (for example a second matrix
 * dimension). Null fails the agreement test, so a shape it cannot read fails rather than passes
 * (review WR-11). It also returns null when the job's block has an `exclude:` or `include:` line,
 * because a matrix exclude or include can drop or change a leg and this helper does not read either
 * (review IN-27); a step key with either name also gives null, which fails closed.
 */
function testJobNames(text: string): string[] | null {
  const block = jobBlock(text, "test");
  if (block.some((line) => /^\s*(exclude|include):/.test(line))) return null;
  const nameLines = block.filter((line) => /^ {4}name:/.test(line));
  if (nameLines.length !== 1) return null;
  const osLines = block.filter((line) => /^\s*os:\s*\[/.test(line));
  if (osLines.length !== 1) return null;
  const list = /\[([^\]]*)\]/.exec(osLines[0]);
  if (list === null) return null;
  const oses = list[1].split(",").map((item) => item.trim()).filter((item) => item !== "");
  if (oses.length === 0) return null;
  const template = nameLines[0].replace(/^ {4}name:/, "").trim();
  const names = oses.map((os) => template.replace(/\$\{\{\s*matrix\.os\s*\}\}/g, os));
  if (names.some((name) => name === "" || name.includes("${{"))) return null;
  return names;
}

/**
 * A checkout step's `uses:` line, with or without the step's leading `- `, and with the value bare or
 * opened by a double or single quote, so a quoted value cannot hide a checkout (review IN-44).
 */
const CHECKOUT_USES_RE = /^\s*(?:- )?uses:\s*["']?actions\/checkout@/;

/** Each checkout step of one workflow file: the job it sits in and the step's lines. */
function checkoutsOf(text: string): { job: string; step: string[] }[] {
  const out: { job: string; step: string[] }[] = [];
  for (const name of jobNames(text)) {
    const job = jobBlock(text, name);
    job.forEach((line, i) => {
      if (!CHECKOUT_USES_RE.test(line)) return;
      let end = i + 1;
      while (end < job.length && !/^ {6}- /.test(job[end])) end += 1;
      out.push({ job: name, step: job.slice(i, end) });
    });
  }
  return out;
}

/**
 * Why a checkout in `files` ([name, text] pairs) may keep its token in .git/config; empty when none
 * may (review WR-16). Every checkout line in a file must sit in a job the parser reads, so a job the
 * parser misses cannot hide one, and `persist-credentials: false` must be an input under the step's
 * `with:` block, not a key of `env:` or any other block (review IN-39).
 */
function checkoutCredentialProblems(files: readonly [string, string][]): string[] {
  const problems: string[] = [];
  for (const [file, text] of files) {
    const all = text.split("\n").filter((line) => CHECKOUT_USES_RE.test(line)).length;
    const parsed = checkoutsOf(text);
    if (parsed.length !== all) problems.push(`${file}: ${all} checkout line(s), but only ${parsed.length} in jobs the parser reads`);
    for (const { job, step } of parsed) {
      const w = step.indexOf("        with:");
      if (w < 0) {
        problems.push(`${file} ${job}: the checkout has no with: block, so it keeps a token in .git/config`);
        continue;
      }
      const rest = step.slice(w + 1);
      const end = rest.findIndex((line) => line.trim() !== "" && indentOf(line) <= 8);
      const inputs = end < 0 ? rest : rest.slice(0, end);
      if (!inputs.includes("          persist-credentials: false")) {
        problems.push(`${file} ${job}: the checkout's with: block does not set persist-credentials: false, so it keeps a token in .git/config`);
      }
    }
  }
  return problems;
}

/**
 * runScriptLines: every line of every `run:` script, the inline value of `run: <cmd>` and each
 * line of a `run: |` block (the lines indented deeper than the `run:` key).
 */
function runScriptLines(text: string): string[] {
  const lines = text.split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const m = /^(\s*(?:- )?)run:\s*(.*)$/.exec(lines[i]);
    if (m === null) continue;
    const keyColumn = m[1].length;
    const value = m[2];
    if (value !== "|" && value !== ">" && value !== "|-" && value !== ">-") {
      out.push(value);
      continue;
    }
    let j = i + 1;
    while (j < lines.length && (lines[j].trim() === "" || indentOf(lines[j]) > keyColumn)) {
      if (lines[j].trim() !== "") out.push(lines[j]);
      j += 1;
    }
    i = j - 1;
  }
  return out;
}

describe("the helpers read the shapes they claim to read (planted inputs)", () => {
  const planted = [
    "on:",
    "  workflow_call:",
    "jobs:",
    "  a:",
    "    steps:",
    "      - run: echo one",
    "      - name: block",
    "        run: |",
    "          echo two",
    "",
    "          echo ${{ github.ref }}",
    "        shell: bash",
    "  # a comment at job indentation ends the block",
    "  b:",
    "    runs-on: x",
  ].join("\n");

  it("jobBlock bounds a job at the next line indented two spaces or less, and is empty for a missing job", () => {
    expect(jobBlock(planted, "a")).toHaveLength(9);
    expect(jobBlock(planted, "b")).toEqual(["  b:", "    runs-on: x"]);
    expect(jobBlock(planted, "missing")).toEqual([]);
  });

  it("runScriptLines returns inline and block script lines, stops at the block's end and sees an expression", () => {
    expect(runScriptLines(planted)).toEqual(["echo one", "          echo two", "          echo ${{ github.ref }}"]);
    expect(runScriptLines(planted).some((line) => line.includes("${{"))).toBe(true);
  });

  it("topLevelBlock and jobNames read the trigger and the job list", () => {
    expect(topLevelBlock(planted, "on")).toEqual(["  workflow_call:"]);
    expect(jobNames(planted)).toEqual(["a", "b"]);
  });

  it("jobNames and jobBlock read a job whose name line has a trailing comment or trailing whitespace (review IN-39)", () => {
    const text = ["jobs:", "  a: # note", "    runs-on: x", "  b:  ", "    runs-on: y"].join("\n");
    expect(jobNames(text)).toEqual(["a", "b"]);
    expect(jobBlock(text, "a")).toEqual(["  a: # note", "    runs-on: x"]);
    expect(jobBlock(text, "b")).toEqual(["  b:  ", "    runs-on: y"]);
  });

  it("jobNames and jobBlock read a job whose key is quoted, double or single (review IN-44)", () => {
    const text = ["jobs:", "  a:", "    runs-on: x", '  "extra":', "    runs-on: y", "  'other': # note", "    runs-on: z"].join("\n");
    expect(jobNames(text)).toEqual(["a", "extra", "other"]);
    expect(jobBlock(text, "extra")).toEqual(['  "extra":', "    runs-on: y"]);
    expect(jobBlock(text, "other")).toEqual(["  'other': # note", "    runs-on: z"]);
  });

  /** A workflow with one clean job and one job `extra`, named by `jobLine`, whose checkout lines are `checkout`. */
  const credentialShape = (jobLine: string, checkout: readonly string[]): string =>
    [
      "jobs:",
      "  ok:",
      "    steps:",
      "      - uses: actions/checkout@v4",
      "        with:",
      "          persist-credentials: false",
      jobLine,
      "    steps:",
      "      - name: Checkout",
      ...checkout,
      "      - run: echo hi",
    ].join("\n");
  const CLEAN_CHECKOUT = ["        uses: actions/checkout@v4", "        with:", "          fetch-depth: 0", "          persist-credentials: false"];

  it("checkoutCredentialProblems passes a workflow whose every checkout sets persist-credentials: false under with:", () => {
    expect(checkoutCredentialProblems([["w.yml", credentialShape("  extra:", CLEAN_CHECKOUT)]])).toEqual([]);
  });

  it("checkoutCredentialProblems passes a clean checkout whose uses: value and job key are quoted (review IN-44)", () => {
    const quoted = ['        uses: "actions/checkout@v4"', ...CLEAN_CHECKOUT.slice(1)];
    expect(checkoutCredentialProblems([["w.yml", credentialShape('  "extra":', quoted)]])).toEqual([]);
  });

  const leaks: Array<[string, string, readonly string[]]> = [
    ["a plain checkout", "  extra:", ["        uses: actions/checkout@v4"]],
    ["persist-credentials: true", "  extra:", ["        uses: actions/checkout@v4", "        with:", "          persist-credentials: true"]],
    ["a plain checkout in a job whose name line has a comment", "  extra: # note", ["        uses: actions/checkout@v4"]],
    ["a plain checkout in a job whose name line has trailing whitespace", "  extra: ", ["        uses: actions/checkout@v4"]],
    ["persist-credentials under env:, not with:", "  extra:", ["        uses: actions/checkout@v4", "        env:", "          persist-credentials: false"]],
    [
      "persist-credentials under env: after a with: block",
      "  extra:",
      ["        uses: actions/checkout@v4", "        with:", "          fetch-depth: 0", "        env:", "          persist-credentials: false"],
    ],
  ];
  for (const [label, jobLine, checkout] of leaks) {
    it(`checkoutCredentialProblems reports ${label} (review WR-16, IN-39)`, () => {
      expect(checkoutCredentialProblems([["w.yml", credentialShape(jobLine, checkout)]])).not.toEqual([]);
    });
  }

  /** Quoted shapes YAML and GitHub accept: a quoted uses: value, and a quoted job key (review IN-44). */
  const quotedLeaks: Array<[string, string, readonly string[]]> = [
    ["a plain checkout whose uses: value is double-quoted", "  extra:", ['        uses: "actions/checkout@v4"']],
    ["a plain checkout whose uses: value is single-quoted", "  extra:", ["        uses: 'actions/checkout@v4'"]],
    ["a plain checkout in a job whose key is quoted", '  "extra":', ["        uses: actions/checkout@v4"]],
  ];
  for (const [label, jobLine, checkout] of quotedLeaks) {
    it(`checkoutCredentialProblems reports ${label} (review IN-44)`, () => {
      expect(checkoutCredentialProblems([["w.yml", credentialShape(jobLine, checkout)]])).not.toEqual([]);
    });
  }

  /**
   * A ci.yml test job with `name` as its name line and `os` as its os list line (review WR-11), and
   * `matrixExtra` as further matrix lines right after the os line (review IN-27).
   */
  const ciShape = (name: string | null, os: string, matrixExtra: readonly string[] = []): string =>
    [
      "jobs:",
      "  test:",
      ...(name === null ? [] : [name]),
      "    runs-on: ${{ matrix.os }}",
      "    strategy:",
      "      fail-fast: false",
      "      matrix:",
      os,
      ...matrixExtra,
      "",
      "    steps:",
      "      - name: Checkout",
      "        uses: actions/checkout@v4",
      "  packed-install:",
      "    uses: ./.github/workflows/packed-install.yml",
    ].join("\n");
  const REAL_OS = "        os: [ubuntu-latest, windows-latest]";

  it("testJobNames fills the os placeholder with every os of the real shape and of a renamed job", () => {
    expect(testJobNames(ciShape("    name: test (${{ matrix.os }})", REAL_OS))).toEqual(["test (ubuntu-latest)", "test (windows-latest)"]);
    expect(testJobNames(ciShape("    name: unit (${{ matrix.os }})", REAL_OS))).toEqual(["unit (ubuntu-latest)", "unit (windows-latest)"]);
  });

  it("testJobNames gives null for a second matrix dimension and for an empty os list, and one name for a one-os list", () => {
    expect(testJobNames(ciShape("    name: test (${{ matrix.os }}, ${{ matrix.node }})", REAL_OS))).toBeNull();
    expect(testJobNames(ciShape("    name: test (${{ matrix.os }})", "        os: []"))).toBeNull();
    // A list that drops a leg gives fewer names, which the agreement test below then fails.
    expect(testJobNames(ciShape("    name: test (${{ matrix.os }})", "        os: [windows-latest]"))).toEqual(["test (windows-latest)"]);
  });

  it("testJobNames gives a third name for a third os, so the agreement with REQUIRED_CI_JOBS fails until the gate lists it (D-01)", () => {
    const names = testJobNames(ciShape("    name: test (${{ matrix.os }})", "        os: [ubuntu-latest, windows-latest, macos-latest]"));
    expect(names).toEqual(["test (ubuntu-latest)", "test (windows-latest)", "test (macos-latest)"]);
    expect(new Set(names)).not.toEqual(new Set(REQUIRED_CI_JOBS));
  });

  it("testJobNames gives null with no test job, or a test job with no four-space name line", () => {
    expect(testJobNames(planted)).toBeNull();
    expect(testJobNames(ciShape(null, REAL_OS))).toBeNull();
  });

  it("testJobNames gives null when the test job's matrix has an exclude or an include (review IN-27)", () => {
    const realName = "    name: test (${{ matrix.os }})";
    expect(testJobNames(ciShape(realName, REAL_OS, ["        exclude:", "          - os: ubuntu-latest"]))).toBeNull();
    expect(testJobNames(ciShape(realName, REAL_OS, ["        include:", "          - os: ubuntu-latest", "            node: 22"]))).toBeNull();
  });
});

describe(".github/workflows/packed-install.yml", () => {
  it("is triggered only by workflow_call", () => {
    expect(topLevelBlock(PACKED, "on")).toEqual(["  workflow_call:"]);
  });

  it("has top-level permissions of contents: read and no id-token anywhere", () => {
    expect(topLevelBlock(PACKED, "permissions")).toEqual(["  contents: read"]);
    expect(PACKED).not.toContain("id-token");
  });

  it("packs once on ubuntu with Node 24 and uploads the grugops-tarball artifact", () => {
    const pack = jobBlock(PACKED, "pack");
    expect(pack).toContain("    runs-on: ubuntu-latest");
    expect(pack).toContain("          node-version: 24");
    expect(pack).toContain("        run: npm pack");
    expect(pack).toContain("        uses: actions/upload-artifact@v4");
    expect(pack).toContain("          name: grugops-tarball");
    expect(pack).toContain("          if-no-files-found: error");
    const packers = jobNames(PACKED).filter((name) => jobBlock(PACKED, name).some((line) => /\bnpm pack\b/.test(line)));
    expect(packers, "only the pack job may run npm pack: one tarball for every system").toEqual(["pack"]);
  });

  it("runs the round-trip check on ubuntu-latest and windows-latest with Node 22", () => {
    const install = jobBlock(PACKED, "install");
    expect(install).toContain("    needs: pack");
    expect(install).toContain("    runs-on: ${{ matrix.os }}");
    expect(install).toContain("      fail-fast: false");
    expect(install).toContain("        os: [ubuntu-latest, windows-latest]");
    expect(install).toContain("          node-version: 22");
    expect(install).toContain("        run: node scripts/packed-install-check.js --tarball tarball --checkout .");
  });

  it("every job that needs the pack job downloads the same grugops-tarball artifact", () => {
    const consumers = jobNames(PACKED).filter((name) => jobBlock(PACKED, name).includes("    needs: pack"));
    expect(consumers.length, "at least the install job consumes the tarball").toBeGreaterThan(0);
    for (const name of consumers) {
      const block = jobBlock(PACKED, name);
      expect(block, `${name} downloads the artifact`).toContain("        uses: actions/download-artifact@v4");
      expect(block, `${name} names the pack job's artifact`).toContain("          name: grugops-tarball");
    }
  });

  it("no setup-node step sets a dependency cache", () => {
    const setupNode = PACKED.split("\n").filter((line) => line.includes("uses: actions/setup-node@"));
    expect(setupNode.length, "the workflow has setup-node steps to check").toBeGreaterThan(1);
    expect(PACKED.split("\n").filter((line) => /^\s*cache(-dependency-path)?:/.test(line))).toEqual([]);
  });

  it("no line of a run script interpolates a workflow expression", () => {
    const scripts = runScriptLines(PACKED);
    expect(scripts.length, "the workflow has run scripts to check").toBeGreaterThan(1);
    expect(scripts.filter((line) => line.includes("${{"))).toEqual([]);
  });

  it("runs the README's npx.cmd form under Windows PowerShell 5.1 with a Restricted process policy", () => {
    const job = jobBlock(PACKED, "windows-npx-cmd");
    expect(job).toContain("    needs: pack");
    expect(job).toContain("    runs-on: windows-latest");
    expect(job).toContain("          node-version: 24");
    expect(job).toContain("        shell: powershell");
    const script = job.map((line) => line.trim());
    expect(script).toContain("$ErrorActionPreference = 'Continue'");
    const policyAt = script.indexOf("Set-ExecutionPolicy -Scope Process -ExecutionPolicy Restricted -Force");
    expect(policyAt, "the process policy is set to Restricted").toBeGreaterThanOrEqual(0);
    const calls = script.map((line, i) => [line, i] as const).filter(([line]) => line.startsWith("npx.cmd --yes --package="));
    expect(calls.map(([line]) => line)).toEqual([
      "npx.cmd --yes --package=$tgz grugops --target $repo --claude --yes",
      "npx.cmd --yes --package=$tgz grugops --check --target $repo",
      "npx.cmd --yes --package=$tgz grugops uninstall --target $repo --claude",
    ]);
    for (const [line, i] of calls) {
      expect(i, `${line} runs after the policy is set`).toBeGreaterThan(policyAt);
      expect(script[i + 1], `${line} is followed by its exit-code check`).toBe("if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }");
    }
    expect(script.filter((line) => /^npx(\.ps1)?\s/.test(line)), "plain npx is never run: A4 stays UNKNOWN - verify").toEqual([]);
  });

  it("proves the Node floor on Node 20 for all three entries", () => {
    const job = jobBlock(PACKED, "node-floor");
    expect(job).toContain("    runs-on: ubuntu-latest");
    expect(job).toContain("          node-version: 20");
    expect(PACKED.split("\n").filter((line) => line.trim() === "node-version: 20")).toHaveLength(1);
    const text = job.join("\n");
    for (const entry of ["install/install.js", "install/uninstall.js", "install/grugops.js"]) {
      expect(text, `node-floor runs ${entry}`).toContain(entry);
    }
    expect(text).toContain("expected='grugops needs Node.js 22 or later; this is Node.js 20'");
    expect(text).toContain('if [ "$code" -ne 1 ]; then');
    expect(text).toContain('exit "$failed"');
  });

  it("has exactly the four planned jobs", () => {
    expect(jobNames(PACKED)).toEqual(["pack", "install", "windows-npx-cmd", "node-floor"]);
  });

  it("uses only first-party actions/* steps on the v4 major", () => {
    const uses = PACKED.split("\n").filter((line) => /^\s*(- )?uses:/.test(line));
    expect(uses.length).toBeGreaterThan(0);
    expect(uses.filter((line) => !/uses: actions\/[a-z-]+@v4$/.test(line.trim()))).toEqual([]);
  });
});

describe("no npm token is named and ci.yml calls the reusable workflow", () => {
  it("neither packed-install.yml nor ci.yml contains an npm token name, comments included", () => {
    for (const [file, text] of [
      ["packed-install.yml", PACKED],
      ["ci.yml", CI],
    ] as const) {
      expect(text.length, `${file} was read`).toBeGreaterThan(0);
      expect(text.includes("NPM_TOKEN"), `${file} names NPM_TOKEN`).toBe(false);
      expect(text.includes("NODE_AUTH_TOKEN"), `${file} names NODE_AUTH_TOKEN`).toBe(false);
    }
  });

  it("ci.yml has a packed-install job that uses ./.github/workflows/packed-install.yml", () => {
    expect(jobBlock(CI, "packed-install")).toContain("    uses: ./.github/workflows/packed-install.yml");
    expect(CI.split("\n").filter((line) => line.trim() === "uses: ./.github/workflows/packed-install.yml")).toHaveLength(1);
  });

  it("ci.yml grants every job read-only repository contents (review IN-06)", () => {
    expect(topLevelBlock(CI, "permissions")).toEqual(["  contents: read"]);
    expect(CI.split("\n").filter((line) => /^\s+permissions:/.test(line)), "no job widens the top-level grant").toEqual([]);
  });
});

describe(".github/workflows/release.yml: the trigger and the gates job (plan 46-07)", () => {
  it("is triggered only by tags named vX.Y.Z or vX.Y.Z-rc.N, so milestone tags start nothing", () => {
    expect(topLevelBlock(RELEASE, "on")).toEqual([
      "  push:",
      "    tags:",
      "      - 'v[0-9]+.[0-9]+.[0-9]+'",
      "      - 'v[0-9]+.[0-9]+.[0-9]+-rc.[0-9]+'",
    ]);
  });

  it("has top-level permissions of contents: read and one run per tag (review IN-03)", () => {
    expect(topLevelBlock(RELEASE, "permissions")).toEqual(["  contents: read"]);
    expect(topLevelBlock(RELEASE, "concurrency")).toEqual(["  group: release-${{ github.ref_name }}", "  cancel-in-progress: false"]);
  });

  it("the gates job checks version agreement and the on-main ancestry first, then build freshness", () => {
    const gates = jobBlock(RELEASE, "gates");
    expect(gates).toContain("    runs-on: ubuntu-latest");
    expect(gates).toContain("          fetch-depth: 0");
    expect(gates).toContain("          node-version: 22");
    expect(gates).toContain("        run: npm ci");
    const trimmed = gates.map((line) => line.trim());
    const agreement = trimmed.indexOf('node scripts/version-agreement.js "$TAG"');
    const fetch = trimmed.indexOf("git fetch origin main");
    const ancestry = trimmed.indexOf('git merge-base --is-ancestor "$GITHUB_SHA" origin/main');
    const freshness = trimmed.indexOf("run: npm run freshness");
    expect(agreement, "the version agreement check runs").toBeGreaterThan(0);
    expect(trimmed[agreement - 1], "the agreement check opens its step's run script").toBe("run: |");
    expect(trimmed.slice(agreement - 4, agreement - 1), "the tag reaches the step through env").toContain("TAG: ${{ github.ref_name }}");
    expect(fetch, "main is fetched after the agreement check").toBe(agreement + 1);
    expect(ancestry, "the tagged commit must be an ancestor of main").toBe(agreement + 2);
    expect(freshness, "freshness runs after the agreement and on-main step").toBeGreaterThan(ancestry);
    expect(trimmed.findIndex((line) => line.startsWith("run: npm ci")), "npm ci runs before the checks").toBeLessThan(agreement);
  });

  it("names github.ref_name only on TAG env lines and the per-tag concurrency group, and no run script interpolates a workflow expression", () => {
    const refLines = RELEASE.split("\n").filter((line) => line.includes("github.ref_name"));
    expect(refLines.length, "the tag reaches the workflow somewhere").toBeGreaterThan(0);
    // A concurrency group is a key, not a script, so naming the tag there opens no injection path (review IN-03).
    expect(refLines.filter((line) => line.trim() !== "TAG: ${{ github.ref_name }}")).toEqual(["  group: release-${{ github.ref_name }}"]);
    const scripts = runScriptLines(RELEASE);
    expect(scripts.length, "the workflow has run scripts to check").toBeGreaterThan(1);
    expect(scripts.filter((line) => line.includes("${{"))).toEqual([]);
  });
});

describe(".github/workflows/release.yml: the packed-install gate and the staged publish (plan 46-07)", () => {
  it("has exactly the four planned jobs: gates, then ci-passed and packed-install, then publish needing both", () => {
    expect(jobNames(RELEASE)).toEqual(["gates", "ci-passed", "packed-install", "publish"]);
    expect(jobBlock(RELEASE, "ci-passed")).toContain("    needs: gates");
    expect(jobBlock(RELEASE, "packed-install")).toContain("    needs: gates");
    expect(jobBlock(RELEASE, "packed-install")).toContain("    uses: ./.github/workflows/packed-install.yml");
    expect(jobBlock(RELEASE, "publish")).toContain("    needs: [packed-install, ci-passed]");
    expect(jobBlock(RELEASE, "publish").filter((line) => /^\s*needs:/.test(line))).toEqual(["    needs: [packed-install, ci-passed]"]);
  });

  it("grants id-token: write exactly once, inside the publish job", () => {
    expect(RELEASE.split("\n").filter((line) => line.includes("id-token"))).toEqual(["      id-token: write"]);
    const publish = jobBlock(RELEASE, "publish");
    expect(publish).toContain("    permissions:");
    expect(publish).toContain("      contents: read");
    expect(publish).toContain("      id-token: write");
  });

  it("the publish job runs Node 24 against the npm registry and refuses an npm older than 11.15.0", () => {
    const publish = jobBlock(RELEASE, "publish");
    expect(publish).toContain("    runs-on: ubuntu-latest");
    expect(publish).toContain("          node-version: 24");
    expect(publish).toContain("          registry-url: https://registry.npmjs.org");
    const text = publish.join("\n");
    expect(text).toContain('v="$(npm --version)"');
    expect(text).toContain("(a > 11 || (a === 11 && b >= 15))");
    expect(text).toContain("process.exit(1)");
    const check = publish.findIndex((line) => line.includes("(a === 11 && b >= 15)"));
    const stage = publish.findIndex((line) => line.includes("npm stage publish"));
    expect(check, "the npm floor check runs").toBeGreaterThan(0);
    expect(stage, "the npm floor check runs before the stage").toBeGreaterThan(check);
  });

  it("stages, never publishes directly: one npm stage publish and no npm publish text anywhere", () => {
    expect(RELEASE.split("\n").filter((line) => line.includes("npm stage publish"))).toEqual([
      '          npm stage publish "./${files[0]}" --tag "$DIST"',
    ]);
    expect(RELEASE).not.toMatch(/npm\s+publish/);
  });

  it("re-validates the tag with an anchored regex and picks next for -rc. tags and latest otherwise", () => {
    const script = jobBlock(RELEASE, "publish").map((line) => line.trim());
    const validate = script.indexOf('if [[ ! "$TAG" =~ ^v[0-9]+\\.[0-9]+\\.[0-9]+(-rc\\.[0-9]+)?$ ]]; then');
    const dist = script.indexOf('if [[ "$TAG" == *-rc.* ]]; then DIST=next; else DIST=latest; fi');
    const stage = script.findIndex((line) => line.startsWith("npm stage publish"));
    expect(validate, "the anchored tag check is present").toBeGreaterThan(0);
    expect(script[validate + 2], "a tag that fails the check stops the step").toBe("exit 1");
    expect(dist, "the dist-tag follows the check").toBeGreaterThan(validate);
    expect(stage, "the stage follows the dist-tag choice").toBeGreaterThan(dist);
    const stepStart = script.lastIndexOf("- name: Stage the tested tarball (a named human approves)", validate);
    expect(script.slice(stepStart, validate), "the tag reaches the stage step through env").toContain("TAG: ${{ github.ref_name }}");
  });

  it("stages the downloaded grugops-tarball artifact the packed-install jobs tested, by path", () => {
    const publish = jobBlock(RELEASE, "publish");
    const downloads = publish.filter((line) => line.startsWith("        uses: actions/download-artifact@"));
    expect(downloads, "the publish job downloads one artifact").toHaveLength(1);
    expect(publish).toContain("          name: grugops-tarball");
    expect(publish).toContain("          path: tarball");
    const script = publish.map((line) => line.trim());
    const download = script.indexOf(downloads[0].trim());
    const glob = script.indexOf("files=(tarball/grugops-*.tgz)");
    const one = script.indexOf('if [ "${#files[@]}" -ne 1 ]; then');
    const version = script.indexOf('if [ "${files[0]}" != "tarball/grugops-${TAG#v}.tgz" ]; then');
    const stage = script.indexOf('npm stage publish "./${files[0]}" --tag "$DIST"');
    expect(download, "the artifact is downloaded").toBeGreaterThan(0);
    expect(glob, "the stage step reads the downloaded folder").toBeGreaterThan(download);
    expect(one, "exactly one tarball is required").toBeGreaterThan(glob);
    expect(version, "the tarball must carry the tag's version").toBeGreaterThan(one);
    expect(stage, "the stage command names the tested file").toBeGreaterThan(version);
    expect(publish.filter((line) => /\bnpm pack\b/.test(line)), "the publish job never repacks").toEqual([]);
  });

  it("no setup-node step in release.yml sets a dependency cache", () => {
    expect(RELEASE.split("\n").filter((line) => line.includes("uses: actions/setup-node@")).length).toBe(3);
    expect(RELEASE.split("\n").filter((line) => /^\s*cache(-dependency-path)?:/.test(line))).toEqual([]);
  });

  it("outside the publish job, steps use only first-party actions/* on the v4 major, plus the local reusable workflow", () => {
    const uses = jobNames(RELEASE)
      .filter((name) => name !== "publish")
      .flatMap((name) => jobBlock(RELEASE, name))
      .filter((line) => /^\s*(- )?uses:/.test(line))
      .map((line) => line.trim());
    expect(uses.length, "the other jobs run actions").toBeGreaterThan(1);
    expect(uses.filter((line) => !/^(- )?uses: actions\/[a-z-]+@v4$/.test(line))).toEqual(["uses: ./.github/workflows/packed-install.yml"]);
  });

  it("every checkout in the release run sets persist-credentials: false, including the reusable workflows it calls, and the publish job has none (review IN-04, WR-16)", () => {
    // The jobs of a reusable workflow run inside the release run, so its checkouts count too.
    const called = RELEASE.split("\n")
      .map((line) => /^\s*uses: \.\/\.github\/workflows\/([A-Za-z0-9._-]+)$/.exec(line))
      .filter((m): m is RegExpExecArray => m !== null)
      .map((m) => m[1]);
    expect(called, "the reusable workflows the release run calls").toEqual(["packed-install.yml"]);
    const files: [string, string][] = [["release.yml", RELEASE], ...called.map((file): [string, string] => [file, workflow(file)])];
    const jobsWithCheckout = Object.fromEntries(files.map(([file, text]) => [file, checkoutsOf(text).map((c) => c.job)]));
    expect(jobsWithCheckout).toEqual({
      "release.yml": ["gates", "ci-passed"],
      "packed-install.yml": ["pack", "install", "node-floor"],
    });
    expect(checkoutCredentialProblems(files)).toEqual([]);
    expect(jobBlock(RELEASE, "publish").filter((line) => line.includes("actions/checkout")), "the publish job checks nothing out").toEqual([]);
  });

  it("the publish job pins each action to a full commit SHA with its v4 release in a comment (review IN-05)", () => {
    const uses = jobBlock(RELEASE, "publish")
      .filter((line) => /^\s*(- )?uses:/.test(line))
      .map((line) => line.trim());
    expect(uses.map((line) => line.replace(/@.*$/, ""))).toEqual(["uses: actions/setup-node", "uses: actions/download-artifact"]);
    for (const line of uses) {
      expect(line, "a full commit SHA and the release it is").toMatch(/^uses: actions\/[a-z-]+@[0-9a-f]{40} # v4\.[0-9]+\.[0-9]+$/);
    }
  });
});

describe(".github/workflows/release.yml: the ci-passed job reads CI's result on the tagged commit (plan 46-13, WR-03)", () => {
  it("needs gates, times out at 270 minutes, and holds exactly contents: read and actions: read (D-02)", () => {
    const job = jobBlock(RELEASE, "ci-passed");
    expect(job).toContain("    needs: gates");
    expect(job).toContain("    runs-on: ubuntu-latest");
    expect(job).toContain("    timeout-minutes: 270");
    const at = job.indexOf("    permissions:");
    expect(at, "the job declares its own permissions").toBeGreaterThan(0);
    const perms: string[] = [];
    for (let i = at + 1; i < job.length && indentOf(job[i]) > 4; i += 1) if (job[i].trim() !== "") perms.push(job[i]);
    expect(perms).toEqual(["      contents: read", "      actions: read"]);
  });

  it("checks out without persisted credentials, runs Node 22, and runs the gate script with the token on an env line", () => {
    const job = jobBlock(RELEASE, "ci-passed");
    expect(job).toContain("          persist-credentials: false");
    expect(job).toContain("          node-version: 22");
    const run = job.indexOf("        run: node scripts/release-ci-gate.js");
    expect(run, "the gate script runs").toBeGreaterThan(0);
    const stepStart = job.slice(0, run).map((line) => line.trimStart().startsWith("- name:")).lastIndexOf(true);
    const step = job.slice(stepStart, run + 1);
    expect(step).toContain("        env:");
    expect(step).toContain("          GH_TOKEN: ${{ github.token }}");
    expect(RELEASE.split("\n").filter((line) => line.includes("release-ci-gate.js"))).toEqual(["        run: node scripts/release-ci-gate.js"]);
  });

  it("grants actions: read exactly once, and no job other than ci-passed names actions:", () => {
    expect(RELEASE.split("\n").filter((line) => line.includes("actions: read"))).toEqual(["      actions: read"]);
    for (const name of jobNames(RELEASE).filter((n) => n !== "ci-passed")) {
      expect(jobBlock(RELEASE, name).filter((line) => /^\s*actions:/.test(line)), `${name} names actions:`).toEqual([]);
    }
    expect(topLevelBlock(RELEASE, "permissions")).toEqual(["  contents: read"]);
  });

  it("the job timeout leaves at least 5 minutes beyond the gate's largest wait (plan 46-15, WR-06)", () => {
    const lines = jobBlock(RELEASE, "ci-passed").filter((line) => /^ {4}timeout-minutes:/.test(line));
    expect(lines).toHaveLength(1);
    const timeout = Number(/^ {4}timeout-minutes: (\d+)$/.exec(lines[0])?.[1]);
    // Room for checkout, Node setup and a last poll after the gate's own deadline.
    expect(timeout).toBeGreaterThanOrEqual(MAX_TIMEOUT_MINUTES + 5);
  });

  it("names github.token only on the GH_TOKEN env line", () => {
    expect(RELEASE.split("\n").filter((line) => line.includes("github.token"))).toEqual(["          GH_TOKEN: ${{ github.token }}"]);
  });
});

describe("ci.yml's test matrix produces exactly the job names the release gate requires (plan 46-20, WR-11; phase 50, D-01)", () => {
  it("the set of names ci.yml's test job gives over its os matrix equals REQUIRED_CI_JOBS, in both directions", () => {
    const names = testJobNames(CI);
    expect(names, "ci.yml's test job is in a shape testJobNames reads").not.toBeNull();
    // No duplicate names, so the set comparison below sees every leg.
    expect(new Set(names).size).toBe((names ?? []).length);
    expect(new Set(names)).toEqual(new Set(REQUIRED_CI_JOBS));
  });
});

describe(".github/workflows/release.yml: the publish job runs in the protected environment npm-release (plan 46-13, WR-04)", () => {
  it("the publish job declares environment: npm-release at job level", () => {
    expect(jobBlock(RELEASE, "publish")).toContain("    environment: npm-release");
  });

  it("release.yml declares exactly one environment, inside the publish job", () => {
    const lines = RELEASE.split("\n").filter((line) => /^\s*environment:/.test(line));
    expect(lines).toEqual(["    environment: npm-release"]);
    for (const name of jobNames(RELEASE).filter((n) => n !== "publish")) {
      expect(jobBlock(RELEASE, name).filter((line) => /^\s*environment:/.test(line)), `${name} declares an environment`).toEqual([]);
    }
  });
});

describe("no file in .github/workflows/ names an npm token (plan 46-07, D-05)", () => {
  it("every workflow file is free of NPM_TOKEN and NODE_AUTH_TOKEN, comments included", () => {
    const dir = join(ROOT, ".github", "workflows");
    const files = readdirSync(dir).filter((name) => statSync(join(dir, name)).isFile());
    expect(files, "the folder holds at least ci.yml, packed-install.yml and release.yml").toEqual(
      expect.arrayContaining(["ci.yml", "packed-install.yml", "release.yml", "windows-probe.yml"]),
    );
    for (const name of files) {
      const text = readFileSync(join(dir, name), "utf8");
      expect(text.includes("NPM_TOKEN"), `${name} names NPM_TOKEN`).toBe(false);
      expect(text.includes("NODE_AUTH_TOKEN"), `${name} names NODE_AUTH_TOKEN`).toBe(false);
    }
  });
});

describe(".github/workflows/windows-probe.yml: the Windows probe (Phase 50, D-11, D-12)", () => {
  const PROBE = workflow("windows-probe.yml");
  const PROBE_STEP_NAME = "      - name: Vitest on the named files";

  /** The lines of the probe job's step named `name`, up to the next step marker. Empty when absent. */
  const probeStep = (stepLine: string): string[] => {
    const job = jobBlock(PROBE, "probe");
    const at = job.indexOf(stepLine);
    if (at < 0) return [];
    let end = at + 1;
    while (end < job.length && !/^ {6}- /.test(job[end])) end += 1;
    return job.slice(at, end);
  };

  it("is triggered only by workflow_dispatch: no push, pull_request, schedule or workflow_run key", () => {
    expect(topLevelBlock(PROBE, "on").filter((line) => indentOf(line) === 2)).toEqual(["  workflow_dispatch:"]);
    expect(PROBE.split("\n").filter((line) => /^\s*(push|pull_request|pull_request_target|schedule|workflow_run|workflow_call):/.test(line))).toEqual([]);
  });

  it("has top-level permissions of exactly contents: read, and no job declares its own", () => {
    expect(topLevelBlock(PROBE, "permissions")).toEqual(["  contents: read"]);
    expect(PROBE.split("\n").filter((line) => /^\s+permissions:/.test(line)), "no job widens the top-level grant").toEqual([]);
    expect(PROBE).not.toContain("id-token");
  });

  it("has one job, probe, on windows-latest with one timeout-minutes", () => {
    expect(jobNames(PROBE)).toEqual(["probe"]);
    const job = jobBlock(PROBE, "probe");
    expect(job).toContain("    runs-on: windows-latest");
    expect(job.filter((line) => /^ {4}timeout-minutes: \d+$/.test(line))).toHaveLength(1);
  });

  it("no line of a run script interpolates a workflow expression", () => {
    const scripts = runScriptLines(PROBE);
    expect(scripts.length, "the workflow has run scripts to check").toBeGreaterThan(3);
    expect(scripts.filter((line) => line.includes("${{"))).toEqual([]);
  });

  it("the checkout keeps no credentials", () => {
    expect(checkoutsOf(PROBE).map((c) => c.job)).toEqual(["probe"]);
    expect(checkoutCredentialProblems([["windows-probe.yml", PROBE]])).toEqual([]);
  });

  it("uses only first-party actions/* steps on the v4 major", () => {
    const uses = PROBE.split("\n").filter((line) => /^\s*(- )?uses:/.test(line));
    expect(uses.length).toBeGreaterThan(2);
    expect(uses.filter((line) => !/^(- )?uses: actions\/[a-z-]+@v4$/.test(line.trim()))).toEqual([]);
  });

  it("the bash step takes both inputs only through env:, refuses an empty list and checks each entry against the anchored .test.ts pattern", () => {
    const step = probeStep(PROBE_STEP_NAME);
    expect(step.length, "the probe step exists").toBeGreaterThan(0);
    expect(step).toContain("        shell: bash");
    expect(step).toContain("        env:");
    expect(step).toContain("          FILES: ${{ inputs.files }}");
    expect(step).toContain("          NAME_FILTER: ${{ inputs.name_filter }}");
    // The inputs are named nowhere else in the file, so no other step or script can read them.
    expect(PROBE.split("\n").filter((line) => line.includes("inputs."))).toEqual([
      "          FILES: ${{ inputs.files }}",
      "          NAME_FILTER: ${{ inputs.name_filter }}",
    ]);
    const script = step.map((line) => line.trim());
    expect(script).toContain("set -euo pipefail");
    expect(script).toContain('echo "refused: no files given"');
    expect(script).toContain('if ! [[ "$f" =~ ^[A-Za-z0-9_./-]+\\.test\\.ts$ ]]; then');
    const vitestAt = script.findIndex((line) => line.startsWith('npx vitest "${args[@]}"'));
    const refuseAt = script.indexOf('echo "refused: no files given"');
    expect(vitestAt, "vitest runs in the step").toBeGreaterThan(0);
    expect(refuseAt, "the refusals come before vitest starts").toBeLessThan(vitestAt);
    expect(script.some((line) => line.includes("--reporter=json --outputFile.json=vitest-report.json"))).toBe(true);
  });

  it("the bash step refuses a file in the excluded e2e lane and a file that is not at this commit, before vitest starts (review WR-05)", () => {
    const script = probeStep(PROBE_STEP_NAME).map((line) => line.trim());
    const vitestAt = script.findIndex((line) => line.startsWith('npx vitest "${args[@]}"'));
    const patternAt = script.indexOf('if ! [[ "$f" =~ ^[A-Za-z0-9_./-]+\\.test\\.ts$ ]]; then');
    expect(patternAt, "the pattern check exists").toBeGreaterThan(0);
    for (const [condition, message] of [
      ['if [[ "$f" == scripts/e2e/* || "$f" == */scripts/e2e/* ]]; then', 'echo "refused: $f is in the e2e lane, which this probe excludes"'],
      ['if [ ! -f "$f" ]; then', 'echo "refused: $f is not a file at this commit"'],
    ]) {
      const at = script.indexOf(condition);
      expect(at, `${condition} comes after the pattern check`).toBeGreaterThan(patternAt);
      expect(at, `${condition} comes before vitest starts`).toBeLessThan(vitestAt);
      expect(script.slice(at, at + 4)).toEqual([condition, message, "exit 2", "fi"]);
    }
    // The lane the check names is the lane vitest is told to leave out.
    expect(script.some((line) => line.startsWith("args=(run --exclude '**/scripts/e2e/**' "))).toBe(true);
  });

  // The report check is the text of a heredoc in the workflow. These cases take that text from the file and run it, so
  // they test what the runner runs and not a copy of it.
  const REPORT_CHECK_START = "          node --input-type=commonjs - <<'REPORT_CHECK'";
  const REPORT_CHECK_END = "          REPORT_CHECK";
  const reportCheckSource = (): string => {
    const step = probeStep(PROBE_STEP_NAME);
    const start = step.indexOf(REPORT_CHECK_START);
    const end = step.indexOf(REPORT_CHECK_END);
    expect(start, "the report check starts in the probe step").toBeGreaterThan(0);
    expect(end, "the report check ends in the probe step").toBeGreaterThan(start + 1);
    return step.slice(start + 1, end).map((line) => line.slice(10)).join("\n");
  };

  type FakeFile = { name: string; statuses: string[] };
  const runReportCheck = (files: string, nameFilter: string, report: FakeFile[]): { status: number | null; stdout: string; stderr: string } => {
    const dir = mkdtempSync(join(tmpdir(), "grugops-probe-check-"));
    try {
      const testResults = report.map((f) => ({ name: f.name, assertionResults: f.statuses.map((status, i) => ({ fullName: `case ${i}`, status })) }));
      writeFileSync(join(dir, "vitest-report.json"), JSON.stringify({ testResults }));
      const r = spawnSync(process.execPath, ["--input-type=commonjs", "-"], {
        cwd: dir,
        encoding: "utf8",
        input: reportCheckSource(),
        env: { ...process.env, FILES: files, NAME_FILTER: nameFilter },
      });
      return { status: r.status, stdout: r.stdout, stderr: r.stderr };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it("the report check runs after vitest, as the last command of the step, and reads the inputs from the environment only (review WR-05)", () => {
    const step = probeStep(PROBE_STEP_NAME);
    const vitestAt = step.findIndex((line) => line.trim().startsWith('npx vitest "${args[@]}"'));
    expect(step.indexOf(REPORT_CHECK_START)).toBe(vitestAt + 1);
    expect(step.slice(step.indexOf(REPORT_CHECK_END) + 1).filter((line) => line.trim() !== "" && !line.trim().startsWith("#"))).toEqual([]);
    const source = reportCheckSource();
    expect(source).toContain("process.env.FILES");
    expect(source).toContain("process.env.NAME_FILTER");
    expect(source).not.toContain("${{");
  });

  const WIN = "D:\\a\\grugops\\grugops\\";
  for (const [label, files, filter, report, status, line] of [
    ["a named file absent from the report", "scripts/a.test.ts install/b.test.ts", "", [{ name: "/w/scripts/a.test.ts", statuses: ["passed"] }], 2, "refused: install/b.test.ts is not in the vitest report, so it did not run"],
    ["a file whose name only ends like a reported one", "scripts/a.test.ts", "", [{ name: "/w/scripts/extra-a.test.ts", statuses: ["passed"] }], 2, "refused: scripts/a.test.ts is not in the vitest report, so it did not run"],
    ["a file on a second input line, which bash does not read", "scripts/a.test.ts\nscripts/c.test.ts", "", [{ name: "/w/scripts/a.test.ts", statuses: ["passed"] }], 2, "refused: scripts/c.test.ts is not in the vitest report, so it did not run"],
    ["a name filter that ran no test", "scripts/a.test.ts", "no test has this name", [{ name: "/w/scripts/a.test.ts", statuses: ["skipped", "pending", "todo"] }], 2, "refused: the name filter ran 0 of 3 tests"],
    ["a name filter with one passed test", "scripts/a.test.ts", "case", [{ name: "/w/scripts/a.test.ts", statuses: ["passed", "skipped"] }], 0, null],
    ["a name filter with one failed test", "scripts/a.test.ts", "case", [{ name: "/w/scripts/a.test.ts", statuses: ["failed", "skipped"] }], 0, null],
    ["no name filter and every file present", "scripts/a.test.ts  ./install/b.test.ts", "", [{ name: "/w/scripts/a.test.ts", statuses: ["passed"] }, { name: "/w/install/b.test.ts", statuses: ["skipped"] }], 0, null],
    ["a report path with backslashes", "scripts/a.test.ts", "", [{ name: `${WIN}scripts\\a.test.ts`, statuses: ["passed"] }], 0, null],
  ] as [string, string, string, FakeFile[], number, string | null][]) {
    it(`the report check, over a fake report: ${label} gives exit ${status} (review WR-05)`, () => {
      const r = runReportCheck(files, filter, report);
      expect(r.stderr).toBe("");
      expect(r.stdout.split(/\r?\n/).filter((l) => l.startsWith("refused:"))).toEqual(line === null ? [] : [line]);
      expect(r.status).toBe(status);
    });
  }

  it("uploads vitest-report.json as the vitest-report artifact even when vitest fails", () => {
    const step = probeStep("      - name: Upload the vitest report");
    expect(step).toContain("        if: always()");
    expect(step).toContain("        uses: actions/upload-artifact@v4");
    expect(step).toContain("          name: vitest-report");
    expect(step).toContain("          path: vitest-report.json");
    expect(step).toContain("          if-no-files-found: error");
  });

  it("ci.yml writes a vitest JSON report on every test leg and uploads it per os (Phase 50, research Pitfall 6)", () => {
    const test = jobBlock(CI, "test");
    expect(test).toContain(
      "        run: npx vitest run --exclude '**/scripts/e2e/**' --reporter=default --reporter=json --outputFile.json=.tmp-build/vitest-report.json",
    );
    const at = test.indexOf("      - name: Upload the vitest report (every leg)");
    expect(at, "the upload step exists").toBeGreaterThan(0);
    let end = at + 1;
    while (end < test.length && !/^ {6}- /.test(test[end])) end += 1;
    const step = test.slice(at, end);
    expect(step).toContain("        if: always()");
    expect(step).toContain("          name: vitest-report-${{ matrix.os }}");
    expect(step).toContain("          path: .tmp-build/vitest-report.json");
    // Review WR-03: a failed upload does not fail the leg. No other step of the job may be let off, and the job itself
    // may not either, so a red test or gate still fails it.
    expect(step).toContain("        continue-on-error: true");
    expect(test.filter((line) => /^\s*(- )?["']?continue-on-error["']?\s*:/.test(line))).toEqual(["        continue-on-error: true"]);
  });

  it("the ci.yml test job has one job-level limit, above the slowest measured Windows leg and below the release gate's wait (review WR-04)", () => {
    // 50-TRIAGE.md, Decisions: the slowest measured test (windows-latest) job took 197 minutes (196m58s).
    const slowestWindowsLegMinutes = 197;
    const limits = jobBlock(CI, "test").filter((line) => /^ {4}["']?timeout-minutes["']?\s*:/.test(line));
    expect(limits).toHaveLength(1);
    const minutes = Number(limits[0].split(":")[1]);
    expect(minutes).toBeGreaterThan(slowestWindowsLegMinutes);
    expect(minutes).toBeLessThan(DEFAULT_TIMEOUT_MINUTES);
  });
});

describe("the gate script, release.yml and CONTRIBUTING.md state the same wait and the same next steps (plan 46-15, WR-05, WR-06)", () => {
  for (const [label, text] of [
    ["scripts/release-ci-gate.ts", GATE],
    [".github/workflows/release.yml", RELEASE],
    ["CONTRIBUTING.md", CONTRIBUTING],
  ] as const) {
    it(`every 'up to N minutes' in ${label} names DEFAULT_TIMEOUT_MINUTES, and there is at least one`, () => {
      const found = [...joined(text).matchAll(/up to (\d+) minutes/g)].map((m) => Number(m[1]));
      expect(found.length, `${label} states the wait`).toBeGreaterThan(0);
      for (const n of found) expect(n, `${label} says up to ${n} minutes`).toBe(DEFAULT_TIMEOUT_MINUTES);
    });
  }

  it("CONTRIBUTING.md quotes both next-step lines verbatim", () => {
    expect(CONTRIBUTING).toContain(RED_CI_NEXT_STEP);
    expect(CONTRIBUTING).toContain(RERUN_NEXT_STEP);
  });
});

describe("the gate script, release.yml and CONTRIBUTING.md state the same tag-push check, red-CI rule, re-run causes and scoped re-run (plan 46-18, WR-07, WR-08, WR-09, IN-16)", () => {
  for (const [label, text] of [
    ["scripts/release-ci-gate.ts", GATE],
    [".github/workflows/release.yml", RELEASE],
    ["CONTRIBUTING.md", CONTRIBUTING],
  ] as const) {
    const lower = joined(text).toLowerCase();

    it(`${label} lists the five re-run causes in the header's words (IN-16)`, () => {
      expect(lower).toContain("a timeout, an api refusal, a rate limit past the deadline, an invalid environment, or a response it could not read");
    });

    it(`${label} scopes the re-run to the only failed job (WR-09)`, () => {
      expect(lower).toContain("only failed job");
    });

    it(`${label} names GITHUB_REF_NAME for the tag-push check (WR-07)`, () => {
      expect(text).toContain("GITHUB_REF_NAME");
    });

    it(`${label} neither rests the tag-push check on timing nor sends the maintainer to a whole-run re-run (WR-07, WR-09)`, () => {
      expect(lower).not.toContain("always waits");
      expect(lower).not.toContain("re-run the failed jobs");
    });
  }

  it("CONTRIBUTING.md names the targeted re-run by job id and neither whole-run form (WR-09)", () => {
    expect(CONTRIBUTING).toContain("gh run rerun --job");
    expect(CONTRIBUTING).toContain("databaseId");
    expect(CONTRIBUTING).not.toContain("--failed");
    expect(CONTRIBUTING).not.toContain("Re-run failed jobs");
  });

  it("CONTRIBUTING.md tells the maintainer not to cancel a ci run on the tagged commit (WR-08)", () => {
    expect(joined(CONTRIBUTING)).toContain("Do not cancel a `ci` run on the tagged commit; a cancelled run fails the gate.");
  });

  it("release.yml says a cancelled ci job is not red CI (WR-08)", () => {
    // The sentence that carries the rule, not the bare word (review IN-20), stated directly (review IN-23).
    expect(joined(RELEASE).toLowerCase()).toContain("a cancelled ci job is not red ci; it takes the re-run step");
    expect(joined(RELEASE).toLowerCase()).not.toContain("including a cancelled ci job");
  });
});

describe("the gate script, release.yml and CONTRIBUTING.md state the same run-level red rule, one list of re-run conclusions and a remedy for each (plan 46-19, WR-10, IN-18, IN-20, IN-21)", () => {
  for (const [label, text] of [
    ["scripts/release-ci-gate.ts", GATE],
    [".github/workflows/release.yml", RELEASE],
    ["CONTRIBUTING.md", CONTRIBUTING],
  ] as const) {
    const flat = flatOf(text);

    it(`${label} gives the one list of conclusions sent to the re-run step (IN-18)`, () => {
      expect(flat).toContain("cancelled, stale, action_required, skipped or any other conclusion that is not red ci");
      expect(flat).not.toContain("stale or waiting for approval");
    });

    for (const phrase of ["re-run that ci run first", "approve that ci run first", "a re-run will not change it", "not red ci by the gate's rule"]) {
      it(`${label} says '${phrase}' (IN-18)`, () => {
        expect(flat).toContain(phrase);
      });
    }

    it(`${label} names startup_failure and the at-once fail on a run that completed without the job (WR-10)`, () => {
      expect(flat).toContain("startup_failure");
      expect(flat).toContain("completed without one of the required jobs fails the gate at once");
    });
  }

  it("CONTRIBUTING.md says every ci push run on the commit counts, branch runs included, and how to check before tagging (IN-21)", () => {
    expect(flatOf(CONTRIBUTING)).toContain("branch runs included");
    expect(CONTRIBUTING).toContain("gh run list --workflow ci.yml --commit");
  });

  it("CONTRIBUTING.md no longer pairs the cancelled and skipped conclusions (IN-18)", () => {
    expect(flatOf(CONTRIBUTING)).not.toContain("cancelled or skipped");
  });
});

describe("the gate script, release.yml and CONTRIBUTING.md state the per-run check before tagging, the start-up rule's reason, the cancelled-job rule and a skipped job or run (plan 46-20, WR-12, IN-22, IN-23, IN-24)", () => {

  for (const [label, text] of [
    ["scripts/release-ci-gate.ts", GATE],
    [".github/workflows/release.yml", RELEASE],
    ["CONTRIBUTING.md", CONTRIBUTING],
  ] as const) {
    it(`${label} says 'a skipped job or run' (IN-24)`, () => {
      expect(flatOf(text)).toContain("a skipped job or run");
    });
  }

  it("the gate header gives the true reason for the start-up rule, not a defect in the commit (IN-22)", () => {
    expect(flatOf(GATE)).toContain("to stay safe, even when another run on the same commit started");
    expect(flatOf(GATE)).not.toContain("defect in that commit");
  });

  it("the gate header says why a run-level timed_out takes the re-run step (IN-24)", () => {
    expect(flatOf(GATE)).toContain("a run that completed timed_out without that job takes the re-run step");
  });

  it("CONTRIBUTING.md step 2 checks both required test jobs of each run before tagging (WR-12, D-01)", () => {
    expect(CONTRIBUTING).toContain("select(.name == $n)");
    expect(CONTRIBUTING).toContain(`(${REQUIRED_CI_JOBS.map((job) => `"${job}"`).join(", ")}) as $n`);
    // Plan 46-21 replaced the field-list and every-run assertions that stood here (review WR-13).
    expect(CONTRIBUTING).not.toContain("re-run any that was cancelled");
  });
});

describe("CONTRIBUTING.md step 2 prints each run's own state beside each test job's, says what each line means and gives the lasting reason (plan 46-21, WR-13, IN-28; phase 50, D-01)", () => {
  const viewLines = CONTRIBUTING.split("\n").filter((line) => line.includes('gh run view "$id"'));
  const occurrences = (text: string, part: string): number => text.split(part).length - 1;

  it("the check asks for each run's own status and conclusion and prints them before the job (WR-13)", () => {
    expect(viewLines).toHaveLength(1);
    expect(viewLines[0]).toContain("--json databaseId,headBranch,status,conclusion,jobs");
    expect(viewLines[0]).toContain('\\(.status)/\\(.conclusion): " + ');
  });

  it("the job names in the check are exactly REQUIRED_CI_JOBS, each once (WR-13, D-01)", () => {
    expect(viewLines).toHaveLength(1);
    for (const job of REQUIRED_CI_JOBS) expect(occurrences(viewLines[0], job), job).toBe(1);
    expect(occurrences(viewLines[0], "test (")).toBe(REQUIRED_CI_JOBS.length);
  });

  it("step 2 says what each line means (WR-13)", () => {
    const flat = flatOf(CONTRIBUTING);
    expect(flat).toContain("each run must end with completed/success for both its test jobs");
    expect(flat).toContain("check again before you tag if you can");
    expect(flat).toContain("the run is completed and a test job shows missing");
    // Bullets 1 and 3: green test jobs are ready whatever the run concludes; re-run only a completed run (review IN-31).
    expect(flat).toContain("that run is ready, whatever its own conclusion");
    expect(flat).toContain("once the run is completed, re-run it");
  });

  it("step 2 gives the lasting reason the run conclusion is not enough (IN-28)", () => {
    expect(flatOf(CONTRIBUTING)).toContain("includes every job of the run, such as packed-install, so it does not show whether both test jobs passed");
  });

  it("the old step-2 wording is gone (WR-13, IN-28)", () => {
    expect(CONTRIBUTING).not.toContain("--json databaseId,headBranch,jobs");
    expect(CONTRIBUTING).not.toContain("A run still queued or in progress is fine");
    expect(flatOf(CONTRIBUTING)).not.toContain("every run must show");
    expect(flatOf(CONTRIBUTING)).not.toContain("for every run today");
  });
});

describe("CONTRIBUTING.md step 2 checks the commit is on GitHub's main before the run check, and says what an empty output means (plan 46-22; plan 46-23, review WR-14; plan 46-24, review WR-15, IN-32, IN-33)", () => {
  it("the on-main check comes before the run check and is the gates job's own test (review WR-15, IN-32)", () => {
    const gates = jobBlock(RELEASE, "gates").map((line) => line.trim());
    const fetch = gates.find((line) => line === "git fetch origin main");
    const ancestry = gates.find((line) => line.startsWith("git merge-base --is-ancestor"));
    expect(fetch, "the gates job fetches GitHub's main").toBe("git fetch origin main");
    expect(ancestry, "the gates job tests ancestry").toBeDefined();
    expect(ancestry, "the gates job tests the tagged commit").toContain('"$GITHUB_SHA"');
    const onMain = `${fetch} && ${(ancestry ?? "").replace('"$GITHUB_SHA"', '"$sha"')} && echo "on main" || echo "not on main"`;

    const lines = CONTRIBUTING.split("\n");
    const matches = lines.flatMap((line, i) => (line.trim() === onMain ? [i] : []));
    expect(matches, "step 2 gives the gates job's on-main test as one line").toHaveLength(1);
    const step2 = lines.findIndex((line) => line.startsWith("2. Push `main`."));
    const runCheck = lines.findIndex((line) => line.includes("gh run list") && line.includes('--commit "$sha"'));
    const step3 = lines.findIndex((line, i) => i > step2 && line.startsWith("3. "));
    expect(step2, "step 2 is present").toBeGreaterThanOrEqual(0);
    expect(matches[0], "the on-main check is inside step 2").toBeGreaterThan(step2);
    expect(runCheck, "the on-main check comes before the run check").toBeGreaterThan(matches[0]);
    expect(step3, "the run check is inside step 2").toBeGreaterThan(runCheck);

    const flat = flatOf(CONTRIBUTING);
    expect(flat).toContain("tag only a commit on github's main; the gates job fails any other, and the version is spent");
    expect(flat).toContain("if it prints not on main, do not tag: push main first");
  });

  it("no output: the commit is on main, so wait for its run, and look into a run that never appears before tagging (review WR-14, IN-33)", () => {
    const flat = flatOf(CONTRIBUTING);
    // release.yml: ci-passed needs gates, and gates fails a tag on a commit not on main (review WR-14).
    expect(flat).toContain("if the check prints nothing, no ci push run is listed for that commit yet");
    expect(flat).toContain("printed on main, wait until its run is listed and run the check again");
    expect(flat).toContain("if no run is listed a few minutes after the push, open the actions tab for that push and find out why before you tag");
    // The tag push starts the ci run the gate waits for, so a commit with no branch-push run can
    // still pass; the reason to look first is that the same cause would stop that run (review IN-35).
    expect(flat).toContain("whatever stopped that run would also stop the run the tag push starts, which ci-passed waits for until its 250-minute deadline");
    expect(flat).not.toContain("a release run on a commit with no ci run cannot pass ci-passed");
    expect(flat).not.toContain("if the commit is not on main yet");
    expect(flat).not.toContain("and the gate would wait: push it");
  });
});

describe("the gate header, release.yml and CONTRIBUTING.md say the windows leg is required since phase 50 and give the new wait (plan 46-22, IN-30; phase 50, D-01, D-02)", () => {
  for (const [label, text] of [
    ["scripts/release-ci-gate.ts", GATE],
    [".github/workflows/release.yml", RELEASE],
    ["CONTRIBUTING.md", CONTRIBUTING],
  ] as const) {
    const flat = flatOf(text);

    it(`${label} does not rest on a claim that holds only today (IN-30)`, () => {
      expect(flat).not.toContain("every run today");
      expect(flat).not.toContain("failure today");
    });

    it(`${label} says the windows leg is required since phase 50 (D-01)`, () => {
      expect(flat).toContain("is required since phase 50");
    });

    it(`${label} no longer says the windows leg is not required or names the old wait (D-01, D-02)`, () => {
      for (const old of [
        "leg is not required",
        "windows leg is not counted",
        "it ignores the windows leg",
        "which the gate ignores",
        "never holds the gate and never fails it",
        "up to 90 minutes",
        "90-minute",
        "timeout of 120",
        "120-minute",
        "1 to 110",
      ]) {
        expect(flat, `${label} still says '${old}'`).not.toContain(old);
      }
    });
  }

  for (const [label, text] of [
    ["scripts/release-ci-gate.ts", GATE],
    [".github/workflows/release.yml", RELEASE],
  ] as const) {
    it(`${label} keeps the phase 46 reason the windows leg was once left out (IN-30)`, () => {
      expect(flatOf(text)).toContain("failed every run when this gate was written");
    });
  }
});
