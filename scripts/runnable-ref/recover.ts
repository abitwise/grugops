// recover.ts — the host recovery runnable (phase 49, plan 49-04, RECOV-02, D-14..D-18).
//
// WHAT IT IS. A kit-shipped runnable in the shape of claim.ts and upstream.ts: authored here, compiled to a committed
// recover.js, installed to tools/grugops/recover.js and run on a host with only Node and git present. Workflow 17 runs
// it at session start for each claim the sweep printed `dead` or `reclaimed`, before anything is re-spawned (D-13,
// D-19):
//   - `salvage TASK [--by ADAPTER] [--root DIR]` keeps what a dead agent left uncommitted without touching it (D-14,
//     D-15). For the checkout at the git top level of the root (the current directory, or `--root DIR`), and then for
//     each agent worktree under its `.claude/worktrees/` in path order, it reads the tracked and untracked files into
//     a temporary index (`GIT_INDEX_FILE` in a fresh directory under the system
//     temporary folder), writes a tree from it, and, when that tree differs from HEAD's outside `.grugops/`, builds a
//     commit with `commit-tree` and creates the local branch `grugops/salvage/<TASK>-<yyyymmdd>-<tree7>` at it with
//     `update-ref` and an empty old value, which only creates. The working tree, the real index, HEAD and the
//     checked-out branch stay exactly as they were. Ignored files are never read into the snapshot (D-16); each one is
//     named on an `ignored` line instead. `ADAPTER` is the adapter the claim named in `by`; it goes into the commit
//     subject, and `unknown` stands in when it is not given.
// A second run over the same edits finds the branch whose commit has the same tree and the same parent and names it
// (`already salvaged`), so session start never piles up branches. The factory's own state alone (a queue move under
// `.grugops/`) is never salvaged.
//
// WHICH CHECKOUTS (D-18, D-20). The main checkout first, because an agent on the sequential path or on a host with no
// worktree isolation edits there; its snapshot line is followed by `main-checkout may hold a human's own work in
// progress`, since those edits may be the human's and not the dead agent's. Then each worktree `git worktree list
// --porcelain -z` names whose real path lies under the real path of `.claude/worktrees/`, the one folder grugops knows
// an agent host uses today; a worktree anywhere else is a human's and is neither salvaged nor named. A locked worktree
// is still snapshotted, because a snapshot changes nothing; a prunable one has no directory and is skipped. When
// `.claude` or `.claude/worktrees` is a symbolic link, no worktree there is salvaged and a `refused` line says so
// (T-49-20). A worktree carries no link to the task that made it, so a live agent's worktree from another session can
// be snapshotted under this task's name; the snapshot changes nothing, and the note Workflow 17 records calls it
// unverified.
//
// WHAT IT NEVER DOES (D-15, T-49-16). It never stashes, resets, cleans, checks out, forces, deletes, pushes or merges
// anything, and it never writes the real index or the working tree: its only writes are git objects, one new branch
// per salvage, and the temporary index, whose directory it removes when the snapshot is written. Every git call is exec
// form with the shell option off, a 20 s timeout, and the embedded recoverGitEnv, which drops every inherited `GIT_*`
// variable and sets GIT_OPTIONAL_LOCKS=0, so a status read never rewrites the real index (T-49-17). The salvage
// commit's author and committer are the fixed `grugops salvage <salvage@grugops.invalid>` (49-RESEARCH.md A5), and its
// subject ends in `unverified` (T-49-21). A salvage branch stays local; Workflow 17 forbids an agent to push or merge it.
//
// THE D-12 CONTRACT.
//   exit 0 → the work is done: stdout holds one line per checkout, `salvaged TASK BRANCH COMMIT WHERE`,
//            `already salvaged TASK BRANCH COMMIT WHERE` or `nothing to salvage TASK WHERE`, where WHERE is
//            `main-checkout` for the git top level and the path below it for a worktree, such as
//            `.claude/worktrees/w1`. After a `salvaged` or `already salvaged` line comes, for the main checkout,
//            `main-checkout may hold a human's own work in progress`, then up to 20 `ignored WHERE PATH` lines, one
//            per ignored path git reports there, then `ignored WHERE ... and N more` when there are more.
//   exit 1 → an outcome to act on, never an error: a `refused ...` line. `refused .claude/worktrees is a symbolic
//            link; worktrees there were not salvaged` leaves the worktrees out after the main checkout is salvaged;
//            `refused TASK WHERE: the branch BRANCH already exists with other content (...)` changed nothing there.
//   exit 2 → could not run: a bad argument, a task id or adapter outside the queue's name rule, a task id that makes
//            no valid branch name, a root that is not in a git work tree, a git call that fails, times out or cannot
//            start. Exit 2 prints nothing on stdout and one `Error: ` line on stderr, which names each salvage branch
//            this run already made, so a message never denies a branch that stands. An unexpected error is exit 2 too.
//
// OUTPUT IS SANITIZED. Every value this program prints has each C0, C1 and DEL code point removed by the embedded
// stripControlChars (V7), and stdout is written once, at the end.
//
// BUILTINS ONLY. A host runs this file with no kit and no node_modules, so it imports `node:` builtins and nothing
// else, as namespaces, so the names the generated region imports never collide with its own.
//
// NOTHING HERE IS RETYPED. The git environment, the salvage identity, the branch name, the commit message, the
// porcelain parser and the factory-state rule sit in the generated region, copied verbatim from scripts/recover-model.ts
// (with the queue's name rule from scripts/claim.ts and the sanitizer from scripts/state-rules.ts) by
// scripts/generate-runnable-embeds.ts. scripts/runnable-embeds-freshness.ts fails CI when the region differs from a
// fresh derivation. The part below holds only argv, the git calls, the exit codes and the output lines.
//
// Voice: clear professional voice (CLAUDE.md hard rule): this program keeps work a dead agent left behind.

import * as nodeChild from "node:child_process";
import * as nodeFs from "node:fs";
import * as nodeOs from "node:os";
import * as nodePath from "node:path";

// <runnable-embeds> GENERATED — do not edit by hand; run `npm run generate:runnable-embeds`
export const RUNNABLE_SET_STAMP = "sha256:c9d24aa9d3004335ed05c2d7f71e16ddf20c64e85d4c43c136b3128352cf1805";
export const RUNNABLE_SET = Object.freeze(["claim.js", "note.js", "recover.js", "run-bounded.js", "state-check.js", "state-roll.js", "trace-render.js", "upstream.js"] as const);
export const RUNNABLE_SELF = "recover.js";
// from scripts/state-rules.ts
export function stripControlChars(text: string, multiLine: boolean): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    const control = c < 0x20 || (c >= 0x7f && c <= 0x9f);
    if (!control || (multiLine && (c === 0x09 || c === 0x0a))) out += text[i];
  }
  return out;
}
// from scripts/claim.ts
export const QUEUE_TASK_NAME_RE = /^[A-Za-z0-9._-]+$/;
export function isSafeQueueName(name: string): boolean {
  // Reject empty, `.`/`..`, path separators, absolute paths, and anything outside the allowlist.
  return QUEUE_TASK_NAME_RE.test(name) && name !== "." && name !== "..";
}
// from scripts/recover-model.ts
export const SALVAGE_BRANCH_PREFIX = "grugops/salvage/";
export const SALVAGE_IDENTITY = Object.freeze({ name: "grugops salvage", email: "salvage@grugops.invalid" });
export function recoverGitEnv(base: Readonly<Record<string, string | undefined>>): Record<string, string | undefined> {
  const env: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(base)) {
    if (!/^GIT_/i.test(key)) env[key] = value;
  }
  env.GIT_OPTIONAL_LOCKS = "0";
  env.GIT_LITERAL_PATHSPECS = "1";
  env.GIT_TERMINAL_PROMPT = "0";
  env.GIT_NO_REPLACE_OBJECTS = "1";
  return env;
}
export function salvageIdentityEnv(): Record<string, string> {
  return {
    GIT_AUTHOR_NAME: SALVAGE_IDENTITY.name,
    GIT_AUTHOR_EMAIL: SALVAGE_IDENTITY.email,
    GIT_COMMITTER_NAME: SALVAGE_IDENTITY.name,
    GIT_COMMITTER_EMAIL: SALVAGE_IDENTITY.email,
  };
}
export function salvageBranchName(task: string, date: Date, tree: string): string | null {
  if (!isSafeQueueName(task)) return null;
  if (Number.isNaN(date.getTime())) return null;
  if (!/^[0-9a-f]{7,}$/.test(tree)) return null;
  const day = date.toISOString().slice(0, 10).replace(/-/g, "");
  return `${SALVAGE_BRANCH_PREFIX}${task}-${day}-${tree.slice(0, 7)}`;
}
export function salvageCommitMessage(task: string, adapter: string): string {
  return (
    `grugops salvage: ${task} (${adapter}), unverified\n` +
    "\n" +
    "A snapshot of uncommitted edits found after the agent's process was gone. Nobody verified these edits, and in\n" +
    "the main checkout they may include a human's own work in progress. An agent never pushes or merges this branch.\n"
  );
}
export type PorcelainEntry = { readonly xy: string; readonly path: string; readonly from: string | null };
export function parsePorcelainZ(text: string): readonly PorcelainEntry[] | null {
  if (text === "") return [];
  if (!text.endsWith("\0")) return null;
  const fields = text.slice(0, -1).split("\0");
  const out: PorcelainEntry[] = [];
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i] as string;
    if (field.length < 4 || field[2] !== " ") return null;
    const xy = field.slice(0, 2);
    const path = field.slice(3);
    if (/[RC]/.test(xy)) {
      const from = fields[i + 1];
      if (from === undefined || from === "") return null;
      out.push({ xy, path, from });
      i++;
    } else {
      out.push({ xy, path, from: null });
    }
  }
  return out;
}
export function onlyFactoryState(paths: readonly string[]): boolean {
  return paths.every((p) => p.startsWith(".grugops/"));
}
// </runnable-embeds>

/** Every salvage branch this run created, so a could-not-run message never denies one that stands. */
const made: string[] = [];

// EXIT-1 (plan 37-20): a throw that escapes every inner catch is could-not-run, never the outcome code. Registered
// before argv is read, and every binding the handler reads is declared above it.
process.on("uncaughtException", (e) => stoppedUnexpectedly(e));

/** The sentence that names the salvage branches this run made, or says it made none. */
function madeSentence(): string {
  return made.length === 0 ? " It made no salvage branch." : ` The salvage branches it made stand: ${made.join(", ")}.`;
}

/** The command stopped on an unexpected throw: one sanitized line on stderr, nothing on stdout, exit 2. */
function stoppedUnexpectedly(e: unknown): never {
  const message = e instanceof Error ? e.message : String(e);
  process.stderr.write(
    `Error: the recovery tool stopped unexpectedly (${printable(message)}).${printable(madeSentence())} The command did not finish.\n`,
  );
  process.exit(2);
}

/** One value made safe to print on one line: the embedded rule removes every C0, C1 and DEL code point. */
function printable(value: string): string {
  return stripControlChars(value.replace(/\s*[\r\n]+\s*/g, " "), false);
}

/** The command could not run: one sanitized message on stderr, nothing on stdout, exit 2. Never a pass. */
function couldNotRun(message: string): never {
  process.stderr.write(`Error: ${printable(message)}${made.length === 0 ? "" : printable(madeSentence())}\n`);
  process.exit(2);
}

const USAGE = "Usage: node recover.js salvage <task-id> [--by <adapter>] [--root <dir>]";

/** How long one git call may run, in milliseconds. */
const GIT_TIMEOUT_MS = 20_000;

/** The most output one git call may give, in bytes. */
const GIT_MAX_BUFFER = 64 * 1024 * 1024;

/** How many ignored paths a checkout's report names before it counts the rest. */
const IGNORED_SHOWN = 20;

/** The name the main checkout's lines use. */
const MAIN_CHECKOUT = "main-checkout";

/** The line after each main-checkout snapshot (D-18). */
const HUMAN_WORK_LINE = `${MAIN_CHECKOUT} may hold a human's own work in progress`;

/**
 * The folder, below the git top level, that agent worktrees live in (D-20): Claude Code's. Another host's folder is
 * added only once it is verified.
 */
const AGENT_WORKTREES_REL = ".claude/worktrees";

/** What one git call gave. */
type GitRun = { readonly status: number | null; readonly stdout: string; readonly stderr: string };

/**
 * Runs `git -C <dir> <args>`: exec form with the shell option off, a 20 s timeout, the embedded recoverGitEnv with
 * `extra` laid over it. A launch failure, a timeout or a signal is could-not-run.
 */
function git(dir: string, args: readonly string[], extra: Readonly<Record<string, string>> = {}): GitRun {
  const r = nodeChild.spawnSync("git", ["-C", dir, ...args], {
    shell: false,
    timeout: GIT_TIMEOUT_MS,
    maxBuffer: GIT_MAX_BUFFER,
    windowsHide: true,
    encoding: "utf8",
    env: { ...recoverGitEnv(process.env), ...extra },
  });
  if (r.error !== undefined) couldNotRun(`git ${args[0]} could not run in ${dir}: ${r.error.message}`);
  if (r.signal !== null) couldNotRun(`git ${args[0]} was stopped by ${r.signal} in ${dir}`);
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** The first non-empty line of a git call's stderr, or its exit status when it printed none. */
function complaint(run: GitRun): string {
  return run.stderr.split("\n").map((l) => l.trim()).find((l) => l !== "") ?? `exit status ${run.status}`;
}

/** `git -C <dir> <args>` that must exit 0; its stdout. Any other status is could-not-run, naming git's complaint. */
function gitOk(dir: string, args: readonly string[], extra: Readonly<Record<string, string>> = {}): string {
  const run = git(dir, args, extra);
  if (run.status !== 0) couldNotRun(`git ${args[0]} failed in ${dir}: ${complaint(run)}`);
  return run.stdout;
}

/** The NUL-separated fields of `text`, without the empty field after the last NUL. */
function nulFields(text: string): string[] {
  return text.split("\0").filter((f) => f !== "");
}

/** HEAD's commit id in `dir`, or null when HEAD names no commit yet (an unborn branch, 49-RESEARCH.md A6). */
function headCommit(dir: string): string | null {
  const run = git(dir, ["rev-parse", "--verify", "-q", "HEAD^{commit}"]);
  if (run.status === 0) return run.stdout.trim();
  if (run.status === 1 && run.stdout.trim() === "") return null;
  return couldNotRun(`git rev-parse failed in ${dir}: ${complaint(run)}`);
}

/**
 * The tree of `dir`'s tracked and untracked files, never its ignored ones (D-16), built in a temporary index so the
 * real index is never read into or written (D-15). An agent worktree under `.claude/worktrees/` is a checkout of its
 * own, never a part of this one, so that folder is left out.
 */
function snapshotTree(dir: string, head: string | null): string {
  const tmp = nodeFs.mkdtempSync(nodePath.join(nodeOs.tmpdir(), "grugops-salvage-"));
  // A run git stops ends in `process.exit`, which skips a `finally`, so the removal is an exit listener too.
  const removeTmp = (): void => nodeFs.rmSync(tmp, { recursive: true, force: true });
  process.once("exit", removeTmp);
  try {
    const withIndex = { GIT_INDEX_FILE: nodePath.join(tmp, "index") };
    gitOk(dir, head === null ? ["read-tree", "--empty"] : ["read-tree", head], withIndex);
    // The one call that reads pathspec magic, for the exclusion: `.` and the excluded folder are fixed text. git
    // refuses a pathspec beyond a symbolic link, and never walks into one, so a linked `.claude` needs no exclusion.
    const claudeDir = lstatOrNull(nodePath.join(dir, nodePath.dirname(AGENT_WORKTREES_REL)));
    const exclude = claudeDir?.isDirectory() === true ? [`:(exclude)${AGENT_WORKTREES_REL}`] : [];
    gitOk(dir, ["add", "-A", "--", ".", ...exclude], { ...withIndex, GIT_LITERAL_PATHSPECS: "0" });
    return gitOk(dir, ["write-tree"], withIndex).trim();
  } finally {
    removeTmp();
    process.removeListener("exit", removeTmp);
  }
}

/** The paths that differ between HEAD and `tree` (every path of `tree` when there is no HEAD). */
function changedPaths(dir: string, head: string | null, tree: string): string[] {
  const out =
    head === null
      ? gitOk(dir, ["ls-tree", "-r", "-z", "--name-only", tree])
      : gitOk(dir, ["diff-tree", "-r", "-z", "--no-renames", "--name-only", head, tree]);
  return nulFields(out);
}

/** The salvage branch whose commit holds `tree` on the parent `head` (none for no HEAD), with its commit; else null. */
function existingSalvage(dir: string, tree: string, head: string | null): { branch: string; commit: string } | null {
  const out = gitOk(dir, [
    "for-each-ref",
    "--format=%(refname)%00%(objectname)%00%(tree)%00%(parent)",
    `refs/heads/${SALVAGE_BRANCH_PREFIX}`,
  ]);
  for (const line of out.split("\n")) {
    const [ref, commit, refTree, parent] = line.split("\0");
    if (ref === undefined || commit === undefined || refTree !== tree || (parent ?? "") !== (head ?? "")) continue;
    return { branch: ref.slice("refs/heads/".length), commit };
  }
  return null;
}

/** Up to IGNORED_SHOWN `ignored WHERE PATH` lines for `dir`, then one count line for the rest (D-16). */
function ignoredLines(dir: string, where: string): string[] {
  const text = gitOk(dir, ["status", "--porcelain=v1", "-z", "--ignored", "--untracked-files=normal"]);
  const entries = parsePorcelainZ(text);
  if (entries === null) couldNotRun(`git status gave output this program cannot read in ${dir}`);
  const ignored = entries.filter((e) => e.xy === "!!").map((e) => e.path);
  const lines = ignored.slice(0, IGNORED_SHOWN).map((p) => `ignored ${where} ${p}`);
  if (ignored.length > IGNORED_SHOWN) lines.push(`ignored ${where} ... and ${ignored.length - IGNORED_SHOWN} more`);
  return lines;
}

/** An agent worktree: its directory, and the path below the top level its lines name it by. */
type AgentWorktree = { readonly dir: string; readonly where: string };

/** The lstat of `path`, or null when nothing is there. */
function lstatOrNull(path: string): nodeFs.Stats | null {
  try {
    return nodeFs.lstatSync(path);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

/** True when `path` lies strictly below `base`, both real paths. */
function isBelow(base: string, path: string): boolean {
  const rel = nodePath.relative(base, path);
  return rel !== "" && rel !== ".." && !rel.startsWith(`..${nodePath.sep}`) && !nodePath.isAbsolute(rel);
}

/** The records of `git worktree list --porcelain -z`: each a map of its attribute lines, ended by an empty field. */
function worktreeRecords(text: string): ReadonlyMap<string, string>[] {
  const records: Map<string, string>[] = [];
  let record = new Map<string, string>();
  for (const field of text.split("\0")) {
    if (field === "") {
      if (record.size > 0) records.push(record);
      record = new Map<string, string>();
      continue;
    }
    const space = field.indexOf(" ");
    record.set(space < 0 ? field : field.slice(0, space), space < 0 ? "" : field.slice(space + 1));
  }
  return records;
}

/**
 * The agent worktrees of the checkout at `top`, in path order (D-20), or null when `.claude` or `.claude/worktrees` is
 * a symbolic link (T-49-20). Each kept worktree's real path lies below the real path of `.claude/worktrees/`; a
 * prunable one, whose directory is gone, is skipped. A locked one is kept: a snapshot changes nothing.
 */
function agentWorktrees(top: string): AgentWorktree[] | null {
  const realTop = nodeFs.realpathSync(top);
  let folder = realTop;
  for (const part of AGENT_WORKTREES_REL.split("/")) {
    folder = nodePath.join(folder, part);
    const st = lstatOrNull(folder);
    if (st === null) return [];
    if (st.isSymbolicLink()) return null;
    if (!st.isDirectory()) return [];
  }
  const base = nodeFs.realpathSync(folder);
  const found: AgentWorktree[] = [];
  for (const record of worktreeRecords(gitOk(top, ["worktree", "list", "--porcelain", "-z"]))) {
    const path = record.get("worktree");
    if (path === undefined || record.has("prunable") || lstatOrNull(path) === null) continue;
    const real = nodeFs.realpathSync(path);
    if (!isBelow(base, real)) continue;
    found.push({ dir: real, where: nodePath.relative(realTop, real).split(nodePath.sep).join("/") });
  }
  return found.sort((a, b) => (a.where < b.where ? -1 : a.where > b.where ? 1 : 0));
}

/** What a salvage of one checkout gave: its lines and whether it is an outcome to act on. */
type CheckoutReport = { readonly kind: "salvaged" | "already" | "nothing" | "refused"; readonly lines: string[] };

/** Salvage the checkout at `dir`, reported as `where`. Writes git objects and at most one new branch, nothing else. */
function salvageCheckout(dir: string, where: string, task: string, adapter: string): CheckoutReport {
  const head = headCommit(dir);
  const tree = snapshotTree(dir, head);
  const changed = changedPaths(dir, head, tree);
  if (changed.length === 0 || onlyFactoryState(changed)) {
    return { kind: "nothing", lines: [`nothing to salvage ${task} ${where}`] };
  }
  const found = existingSalvage(dir, tree, head);
  if (found !== null) {
    return {
      kind: "already",
      lines: [`already salvaged ${task} ${found.branch} ${found.commit} ${where}`, ...snapshotLines(dir, where)],
    };
  }
  const name = salvageBranchName(task, new Date(), tree);
  if (name === null) return couldNotRun(`no salvage branch name could be made for task ${task} and tree ${tree}`);
  if (git(dir, ["check-ref-format", "--branch", name]).status !== 0) {
    return couldNotRun(`task id ${task} makes the branch name ${name}, which git does not accept`);
  }
  const parent = head === null ? [] : ["-p", head];
  const commit = gitOk(
    dir,
    ["commit-tree", "--no-gpg-sign", tree, ...parent, "-m", salvageCommitMessage(task, adapter)],
    salvageIdentityEnv(),
  ).trim();
  const created = git(dir, ["update-ref", "-m", `grugops salvage ${task}`, `refs/heads/${name}`, commit, ""]);
  if (created.status !== 0) {
    return {
      kind: "refused",
      lines: [`refused ${task} ${where}: the branch ${name} already exists with other content (${complaint(created)}); nothing was changed`],
    };
  }
  made.push(name);
  return { kind: "salvaged", lines: [`salvaged ${task} ${name} ${commit} ${where}`, ...snapshotLines(dir, where)] };
}

/** The lines after a snapshot: for the main checkout the human-work line (D-18), then the ignored paths (D-16). */
function snapshotLines(dir: string, where: string): string[] {
  return [...(where === MAIN_CHECKOUT ? [HUMAN_WORK_LINE] : []), ...ignoredLines(dir, where)];
}

/** The parsed command line of `salvage`. */
type SalvageArgs = { readonly task: string; readonly adapter: string; readonly root: string };

/** The `salvage` arguments, or could-not-run with the usage line. */
function parseSalvageArgs(args: readonly string[]): SalvageArgs {
  if (args[0] !== "salvage") couldNotRun(USAGE);
  const task = args[1];
  if (task === undefined || task.startsWith("--")) couldNotRun(USAGE);
  const options = new Map<string, string>();
  for (let i = 2; i < args.length; i += 2) {
    const flag = args[i] as string;
    const value = args[i + 1];
    if ((flag !== "--by" && flag !== "--root") || value === undefined || options.has(flag)) couldNotRun(USAGE);
    options.set(flag, value);
  }
  if (!isSafeQueueName(task)) couldNotRun(`the task id ${task} is outside the queue's name rule ^[A-Za-z0-9._-]+$`);
  const adapter = options.get("--by") ?? "unknown";
  if (!isSafeQueueName(adapter)) couldNotRun(`the adapter ${adapter} is outside the queue's name rule ^[A-Za-z0-9._-]+$`);
  let root: string;
  try {
    root = nodeFs.realpathSync(nodePath.resolve(options.get("--root") ?? process.cwd()));
  } catch (e) {
    return couldNotRun(`the root cannot be read: ${(e as Error).message}`);
  }
  return { task, adapter, root };
}

const parsed = parseSalvageArgs(process.argv.slice(2));
const top = gitOk(parsed.root, ["rev-parse", "--show-toplevel"]).trim();
if (top === "") couldNotRun(`${parsed.root} is not inside a git work tree`);
const probe = salvageBranchName(parsed.task, new Date(), "0000000");
if (probe === null || git(top, ["check-ref-format", "--branch", probe]).status !== 0) {
  couldNotRun(`the task id ${parsed.task} makes no branch name git accepts under ${SALVAGE_BRANCH_PREFIX}`);
}

// The worktrees are listed before anything is written, so a list git cannot give stops the run with nothing made.
const worktrees = agentWorktrees(top);
const reports: CheckoutReport[] = [salvageCheckout(top, MAIN_CHECKOUT, parsed.task, parsed.adapter)];
if (worktrees === null) {
  reports.push({ kind: "refused", lines: [`refused ${AGENT_WORKTREES_REL} is a symbolic link; worktrees there were not salvaged`] });
} else {
  for (const w of worktrees) reports.push(salvageCheckout(w.dir, w.where, parsed.task, parsed.adapter));
}
const out = reports.flatMap((r) => r.lines);
process.stdout.write(`${out.map(printable).join("\n")}\n`);
process.exitCode = reports.some((r) => r.kind === "refused") ? 1 : 0;
