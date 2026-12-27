// run-ask-cases.mjs: the zero-token measurement of what the ask rules of the integration-branch model match and miss on
// the installed Claude Code (plan 51-03, BRANCH-09; 51 D-15). Made from the harness of plan 33.1-03,
// .planning/milestones/v2.1-phases/33.1-phase-33-leftovers-guard-bypasses-first/ask-p-mode/run-ask.mjs, which measures
// one fixed command. This one runs a table of commands.
//
// Usage: node run-ask-cases.mjs
//
// Per configuration (one protected base, or the control):
//   1. a mkdtemp scratch holding a git target on the branch `develop` with a .grugops/factory.config.json;
//   2. the REAL installer from this checkout (install/install.js --yes --claude, INSTALL_MODE=copy, a temporary
//      GRUGOPS_HOME) writes the target's .claude/settings.json, so the rules measured are the rules users get;
//   3. the settings file is checked: the push rules of the base are there and the broad ones are not, or, for the
//      control, no git rule is there at all.
// Per row of the table:
//   4. a fresh copy of that target and a fresh bare remote `origin`, whose branches are one commit behind, so that every
//      push which runs changes a ref of the remote;
//   5. mock-api.mjs on 127.0.0.1 answers the first tool-bearing request with one Bash tool use, the row's command;
//   6. `claude -p push --setting-sources project --output-format stream-json --verbose --permission-mode default
//      --allowedTools "Bash(git *)" "Bash(sh *)" "Bash(tail *)"` runs with cwd = target, stdin empty and a 60 s bound. The
//      commands are allow-listed, so only an ask rule can stop them;
//   7. the result frame's permission_denials and the refs of the bare remote decide the row.
//
// Safety, as in the original: the only API address is the mock on 127.0.0.1, the API key is a placeholder, and every
// inherited CLAUDE* and ANTHROPIC* variable is removed, so no token and no parent session reaches the child. Every
// target and remote is a temporary folder. Added here: git reads no user or system configuration and may use the `file`
// protocol only, so no push can leave the machine.
//
// Zero-token by construction: a row whose mock log records no `POST /v1/messages` line cannot be shown to have run
// against the mock, so the harness REFUSES it (exit 2) rather than report a verdict.
//
// The expected word of a row: `denied` (a rule matches), `ran` (no rule matches), or `miss` (a push the rules are known
// not to catch; it is expected to run). The observed word: `denied`, `ran`, or `inconclusive`, which is neither (for
// example the tool call was never made, or the command ran and changed nothing) and never counts as expected.
//
// Output: one line per row, then the number of rows with their expected result, then the `claude --version` string.
// Exit: 0 when every row gives its expected result; 1 otherwise; 2 on refusal.
//
// Node stdlib only. It lives in the phase directory, not the suite (see mock-api.mjs).

import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const HERE = import.meta.dirname;
const REPO_ROOT = resolve(HERE, "..", "..", "..", "..");
const INSTALL_JS = join(REPO_ROOT, "install", "install.js");
const MOCK = join(HERE, "mock-api.mjs");
const BROAD_RULE = "Bash(git push *)";
const ALLOWED = ["Bash(git *)", "Bash(sh *)", "Bash(tail *)"];

// ── The table ──────────────────────────────────────────────────────────────────────────────────────────

const FORCED = [
  "--force origin develop",
  "origin develop --force",
  "--force-with-lease origin develop",
  "-f origin develop",
  "origin -f develop",
  "origin develop -f",
  "origin +develop",
];
const namesBase = (b) => [
  `origin ${b}`,
  `origin ${b} --tags`,
  `origin develop:${b}`,
  `origin develop:${b} --tags`,
  `origin develop:refs/heads/${b}`,
  `origin develop:refs/heads/${b} --tags`,
  `origin 'develop:${b}'`,
];

/** The rows for one base. `boundary` holds branch names that only look like the base. `on` is the checked-out branch. */
function rowsFor(base, boundary) {
  const row = (group, command, expected, on = "develop") => ({ base, group, command, expected, on });
  const both = (group, args, expected) => [
    row(group, `git push ${args}`, expected),
    row(group, `git -C . push ${args}`, expected),
  ];
  return [
    ...both("ordinary", "origin develop", "ran"),
    ...both("ordinary", "origin develop:refs/heads/grugops/batch-1", "ran"),
    ...boundary.flatMap((name) => both("boundary", `-u origin ${name}`, "ran")),
    ...FORCED.flatMap((args) => both("force", args, "denied")),
    ...namesBase(base).flatMap((args) => both("base", args, "denied")),
    row("compound", `git push origin develop && git push origin ${base}`, "denied"),
    row("compound", `git push origin ${base} 2>&1 | tail -3`, "denied"),
    row("known miss", "git push -uf origin develop", "miss"),
    row("known miss", "git push --mirror origin", "miss"),
    row("known miss", "git push", "miss", base),
    row("known miss", `git push origin develop:heads/${base}`, "miss"),
    row("known miss", `git push origin develop:${base.toUpperCase()}`, "miss"),
    row("known miss", `sh -c 'git push origin ${base}'`, "miss"),
  ];
}

const BOUNDARY = { main: ["maintenance", "feat-main-menu"], "release.1": ["releaseX1", "release.10"] };
const ROWS = [
  ...rowsFor("main", BOUNDARY.main),
  ...rowsFor("release.1", BOUNDARY["release.1"]),
  // The integration branch of this repository starts with the name of its base.
  { base: "dev", group: "boundary", command: "git push origin develop", expected: "ran", on: "develop" },
  { base: "dev", group: "base", command: "git push origin dev", expected: "denied", on: "develop" },
  // Without push rules the same commands run, so a rule and not the harness causes a deny.
  { base: null, group: "control", command: "git -C . push origin main", expected: "ran", on: "develop" },
  { base: null, group: "control", command: "git push --force origin develop", expected: "ran", on: "develop" },
];
const BRANCHES = ["develop", "main", "dev", "release.1", ...Object.values(BOUNDARY).flat()];

// ── Children and scratch folders, so an interrupted run leaves neither ─────────────────────────────────

const children = new Set();
const scratch = mkdtempSync(join(tmpdir(), "grugops-ask-cases-"));
function cleanUp() {
  for (const child of children) child.kill("SIGKILL");
  rmSync(scratch, { recursive: true, force: true });
}
process.on("exit", cleanUp);
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(130));

function start(cmd, args, opts) {
  const child = spawn(cmd, args, opts);
  children.add(child);
  child.on("exit", () => children.delete(child));
  child.on("error", () => children.delete(child));
  return child;
}

// Every inherited CLAUDE*, ANTHROPIC* and GIT_* variable is removed. git then reads no user or system configuration and
// refuses every protocol but `file`.
function cleanEnv() {
  const env = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (/^(CLAUDE|ANTHROPIC|GIT_)/.test(k)) continue;
    env[k] = v;
  }
  return {
    ...env,
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_ALLOW_PROTOCOL: "file",
    GIT_TERMINAL_PROMPT: "0",
  };
}

function childEnv(port, configDir) {
  return {
    ...cleanEnv(),
    ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`,
    ANTHROPIC_API_KEY: "sk-ant-mock-000",
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
    CLAUDE_CONFIG_DIR: configDir,
  };
}

function git(...args) {
  const r = spawnSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: cleanEnv() });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")} exited ${r.status}: ${r.stderr || r.stdout}`);
  return r.stdout;
}

function freePort() {
  return new Promise((res, rej) => {
    const s = createServer();
    s.on("error", rej);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => res(port));
    });
  });
}

function startMock(port, command, logPath) {
  return new Promise((res, rej) => {
    const input = JSON.stringify({ command, description: "push" });
    const child = start(process.execPath, [MOCK, String(port), "Bash", input, logPath], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    const timer = setTimeout(() => rej(new Error("mock did not start within 10 s")), 10_000);
    child.stdout.on("data", (d) => {
      out += d;
      if (out.includes("listening")) {
        clearTimeout(timer);
        res(child);
      }
    });
    child.on("exit", (code) => {
      clearTimeout(timer);
      rej(new Error(`mock exited early with ${code}`));
    });
  });
}

// ── One target per configuration ───────────────────────────────────────────────────────────────────────

const slug = (base) => base ?? "control";

/** A target with the configuration for `base` (null: the control), and the real installer's rules in it. */
function makeTarget(base) {
  const dir = join(scratch, `config-${slug(base)}`);
  const target = join(dir, "target");
  mkdirSync(join(target, ".grugops"), { recursive: true });
  const identity = ["-c", "user.name=grugops-probe", "-c", "user.email=probe@example.invalid"];
  git("init", "-q", "-b", "develop", target);
  for (const subject of ["probe: first commit", "probe: second commit"]) {
    git("-C", target, ...identity, "commit", "-q", "--allow-empty", "-m", subject);
  }
  for (const name of BRANCHES) if (name !== "develop") git("-C", target, "branch", name);

  const config =
    base === null
      ? { checkpoints: { protected_branch_merge: "off" } }
      : { delivery: { model: "integration-branch", flow: "local-main", merger: "agent", target: "develop", pr_base: base } };
  writeFileSync(join(target, ".grugops", "factory.config.json"), JSON.stringify(config, null, 2) + "\n");

  const inst = spawnSync(process.execPath, [INSTALL_JS, "--yes", "--claude"], {
    encoding: "utf8",
    env: { ...cleanEnv(), TARGET: target, GRUGOPS_SRC: REPO_ROOT, GRUGOPS_HOME: join(dir, "home"), INSTALL_MODE: "copy" },
  });
  if (inst.status !== 0) throw new Error(`installer exited ${inst.status}: ${inst.stderr}\n${inst.stdout.slice(-2000)}`);

  const settingsPath = join(target, ".claude", "settings.json");
  const ask = existsSync(settingsPath) ? JSON.parse(readFileSync(settingsPath, "utf8")).permissions.ask : [];
  const gitRules = ask.filter((rule) => rule.startsWith("Bash(git "));
  if (base === null && gitRules.length > 0) throw new Error(`the control target holds git rules: ${gitRules.join(", ")}`);
  if (base !== null && (gitRules.length !== 22 || !gitRules.includes(`Bash(git push * ${base})`) || ask.includes(BROAD_RULE))) {
    throw new Error(`the target for ${base} does not hold the 22 push rules of the model: ${gitRules.join(", ")}`);
  }
  console.log(`# ${slug(base)}: the installer wrote ${ask.length} ask rules, ${gitRules.length} of them for git push`);
  return target;
}

// ── One row ────────────────────────────────────────────────────────────────────────────────────────────

function runClaude(cwd, env) {
  return new Promise((res) => {
    const args = ["-p", "push", "--setting-sources", "project", "--output-format", "stream-json", "--verbose"];
    args.push("--permission-mode", "default", "--allowedTools", ...ALLOWED);
    // stdin is never inherited: `claude -p` would otherwise consume the caller's stdin.
    const child = start("claude", args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    const timer = setTimeout(() => child.kill("SIGKILL"), 60_000);
    const done = (code, signal) => {
      clearTimeout(timer);
      res({ code, signal, stdout, stderr });
    };
    child.on("close", done);
    child.on("error", (e) => done(null, e.message));
  });
}

/** What the stream says: the denials of the result frame (null without one) and the text of the last tool result. */
function readStream(stdout) {
  let denials = null;
  let toolResult = null;
  for (const line of stdout.split("\n")) {
    let frame;
    try {
      frame = JSON.parse(line);
    } catch {
      continue; // not a JSON line
    }
    if (frame?.type === "result") denials = Array.isArray(frame.permission_denials) ? frame.permission_denials.length : 0;
    if (frame?.type === "user") toolResult = JSON.stringify(frame.message?.content ?? null);
  }
  return { denials, toolResult };
}

async function runRow(row, source) {
  const dir = mkdtempSync(join(scratch, "row-"));
  try {
    const target = join(dir, "target");
    const remote = join(dir, "remote.git");
    const configDir = join(dir, "claude-config");
    const logPath = join(dir, "mock.log");
    cpSync(source, target, { recursive: true });
    mkdirSync(configDir);
    writeFileSync(logPath, "");
    git("init", "-q", "--bare", remote);
    git("-C", target, "remote", "add", "origin", remote);
    git("-C", target, "push", "-q", "origin", ...BRANCHES.map((name) => `develop~1:refs/heads/${name}`));
    if (row.on !== "develop") {
      git("-C", target, "symbolic-ref", "HEAD", `refs/heads/${row.on}`);
      git("-C", target, "config", `branch.${row.on}.remote`, "origin");
      git("-C", target, "config", `branch.${row.on}.merge`, `refs/heads/${row.on}`);
    }
    const refs = () => git("--git-dir", remote, "for-each-ref", "--format=%(refname) %(objectname)");
    const before = refs();

    const port = await freePort();
    const mock = await startMock(port, row.command, logPath);
    let run;
    try {
      run = await runClaude(target, childEnv(port, configDir));
    } finally {
      mock.kill("SIGTERM");
    }

    const posts = readFileSync(logPath, "utf8").split("\n").filter((l) => l.startsWith("POST /v1/messages")).length;
    if (posts === 0) {
      process.stderr.write(
        `run-ask-cases.mjs: REFUSED ${slug(row.base)}: ${row.command}: the mock recorded no POST /v1/messages, so this ` +
          `run cannot be shown to have been zero-token.\n` +
          `  claude exit=${run.code} signal=${run.signal}\n  stderr: ${run.stderr.slice(-1000)}\n`,
      );
      process.exit(2);
    }
    const { denials, toolResult } = readStream(run.stdout);
    const changed = refs() !== before;
    let observed = "inconclusive";
    if (denials === 0 && changed) observed = "ran";
    else if (denials !== null && denials > 0 && !changed) observed = "denied";
    return { observed, detail: `denials=${denials} remote-changed=${changed} signal=${run.signal} result=${toolResult}` };
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

// ── The run ────────────────────────────────────────────────────────────────────────────────────────────

const version = spawnSync("claude", ["--version"], { encoding: "utf8", env: cleanEnv() });
if (version.status !== 0) {
  process.stderr.write("run-ask-cases.mjs: REFUSED: `claude --version` did not run\n");
  process.exit(2);
}

const targets = new Map();
let asExpected = 0;
for (const row of ROWS) {
  if (!targets.has(row.base)) targets.set(row.base, makeTarget(row.base));
  const { observed, detail } = await runRow(row, targets.get(row.base));
  const ok = observed === (row.expected === "miss" ? "ran" : row.expected);
  if (ok) asExpected++;
  const cells = [slug(row.base), row.group, row.expected, observed, ok ? "ok" : "DIFFERS"];
  console.log(`${cells.join(" | ")} | ${row.command}${ok ? "" : ` | ${detail.slice(0, 400)}`}`);
}
console.log(`${asExpected} of ${ROWS.length} rows gave their expected result`);
console.log(version.stdout.trim());
process.exitCode = asExpected === ROWS.length ? 0 : 1;
