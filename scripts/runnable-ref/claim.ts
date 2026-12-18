// claim.ts — the host queue tool (phase 41, plans 41-03 and 41-05, RUN-01, RUN-02, RUN-05, D-01, D-02, D-08, D-11, D-13).
//
// WHAT IT IS. A kit-shipped runnable in the shape of state-roll.ts: authored here, compiled to a committed claim.js,
// installed to tools/grugops/claim.js and run on a host with only Node present. It is the one program that moves a
// queue record, so each step of Workflow 17 is one command and no agent runs the protocol by hand:
//   - `claim TASK --by ADAPTER [--level LEVEL]` takes pending/TASK.md into claimed/TASK/ and writes the claim record,
//     with the claim's origin (plan 49-03, D-08, D-09): `host:` is the embedded hostId of this machine's hostname, never
//     the hostname; `pid:` is CLAUDE_PID and `session:` is CLAUDE_CODE_SESSION_ID, each written as `unknown` when it is
//     absent or outside its grammar. The pid is never this program's parent, which is the shell the host started for
//     this one command and is gone when the command ends (49-RESEARCH.md M8).
//   - `done TASK` moves the subtask to done/ and releases claimed/TASK/, once a sealed note exists since the claim, or,
//     for a task a lens adapter claimed, once its lens thread for that task exists (47 D-28, 47-21 CR-01).
//   - `now-running` renders .grugops/queue/now-running.md, the in-flight log, from claimed/.
//   - `sweep` releases each claim whose subtask already sits in done/, whatever its origin, and reads every other
//     claim's origin before any TTL decision (plan 49-03, D-08, D-10, D-11). Only a dead claim, from this machine with
//     its process gone, is acted on: past queue.stale_ttl_minutes it returns to pending/, and inside it the claim is
//     printed on a `dead` line and left for the Orchestrator. A claim from another machine (`foreign`), from this
//     machine with its process still running (`live`), or with no readable origin (`unknown`: no record, a record from
//     before origins were recorded, no recorded pid, a tampered record) is printed and left for a named human, at any
//     age. A dead claim whose `at` does not parse is judged by the directory's modified time (WR-04). A stale dead claim
//     whose subtask is already pending is kept and reported (WR-07), and so is each claimed/ entry it cannot judge
//     (WR-11). Workflow 17 runs it at session start only (D-11).
//   - `release TASK` returns claimed/TASK/TASK.md to pending/ and releases the claim, whatever its origin (plan 49-03,
//     D-12). It is run only on a named human's word, for a claim the sweep left for a human, and the Orchestrator then
//     records a `decision` note naming that human. It never reads the claim record. Keeping a claim needs no command.
//     It is the way out of a `foreign`, `live` or `unknown` claim, and of a `kept` one only with the human's choice
//     (plan 49-12, WR-11, D-26): `release TASK --keep pending` keeps the pending copy and drops the claimed one, and
//     `--keep claimed` moves the claimed copy onto the pending one. Without `--keep` a kept claim changes nothing.
//     Either way the subtask left in pending/ carries one `returned:` line (plan 49-12, WR-10).
//   - `adopt TASK` gives a dead claim a living holder before Workflow 17 re-spawns its agent (plan 49-11, CR-02, D-26).
//     Only a claim that classes as `dead` when it is read again under the lock is adopted: the origin lines and `at` are
//     rewritten for this session, and `by`, `agent` and `level` stay as the record names them. So the origin lines name
//     the session that holds the claim now, and every later sweep reads an adopted claim as `live` while this session
//     runs. A foreign, live, unknown or tampered claim is left byte for byte as it was. There is no `--by`.
//     A host that gives no CLAUDE_PID still adopts, and its record then says `pid: unknown`, so the next session start
//     reads it as `unknown` and asks a named human: the stated limit D-26 accepted, the rule D-08 to D-11 set.
//     THE LOCK. `adopt` and `sweep` share one lock, the directory claimed/TASK/adopting/, taken by an atomic mkdir: of
//     two sessions adopting one claim exactly one prints `adopted`, a sweep never moves a claim another session is
//     adopting, and the sweep reads a dead claim's record again under the lock before it reclaims it. A session that
//     dies inside `adopt` leaves that lock: every sweep then lists the claim as `unknown` for a named human, at any age,
//     and `release` still returns it. A session that dies after `adopt` leaves a dead claim, timed from the adoption's
//     `at`, which the next session can adopt again. A reused process id reads as live and sends the claim to a human.
//   - `free` prints queue.wip_limit minus the claimed/ count read from disk, the number a refill trusts. It writes nothing.
// A command that changes the queue renders the log before it reports (D-02). Two commands run in parallel each render
// and the last rename wins, so the log can lag the disk until the next render, and `free` counts claimed/ from disk.
// It moves queue records and nothing else: it runs no git, pushes, merges or deploys nothing, and writes nowhere
// outside .grugops/queue/. It reads .grugops/context/ for the note check and the lens rule and never writes there.
//
// THE D-12 CONTRACT (D-08).
//   exit 0 → the command did its work; stdout holds one line (`claimed TASK by ADAPTER`, `done TASK`,
//            `rendered .grugops/queue/now-running.md`, `free N`), or for `sweep` the line `swept N`, then one
//            `reclaimed TASK`, `released TASK (already done)`, `kept TASK (...)` or `left NAME (...)` line each, where a
//            kept task's pending file already exists and a left name is a claimed/ entry the sweep cannot judge, then
//            one `dead TASK (this machine; its process is gone)`, `live TASK (this machine; its process is still
//            running; a named human decides)`, `foreign TASK (another machine; a named human decides)` or `unknown TASK
//            (origin not recorded or not readable; a named human decides)` line each, each group in name order. No
//            line names a host id or a hostname (D-09). For `release` the line is `released TASK`, `released TASK
//            (already done)` when the subtask already sits in done/, `released TASK (no subtask to return)` when
//            the claim directory held no subtask anywhere, or with `--keep` on a kept claim `released TASK (kept the
//            pending copy)` or `released TASK (kept the claimed copy)`; each removes the claim directory. For `adopt` the line is
//            `adopted TASK by ADAPTER`, the adapter the record names.
//   exit 1 → an outcome to act on, never an error: stdout holds one line (`lost TASK`; `not-done TASK: ...`, which
//            leaves the task in claimed/; or `refused TASK: lens tasks of FOLDER are still open: ...` or
//            `refused TASK: PATH cannot be judged (...); ...`, which leave the task in pending/ and name each open lens
//            task or each file the gate cannot judge, see THE SYNTHESIS WAITS below); for `release`, `not-claimed TASK`
//            when there is no claim directory, or `kept TASK (pending/TASK.md already exists, so the claim stays)`,
//            both of which change nothing; for `adopt`, `not-adopted TASK: REASON`, which changes nothing, where
//            REASON is one of seven fixed strings: `there is no claim`, `another session is taking it over`, `its
//            process is still running`, `it was claimed on another machine`, `its origin cannot be read`, `it holds
//            no subtask`, `its record names no adapter to start`. The loser of two adoptions gets this line and
//            re-spawns nothing.
//   exit 2 → could not run or refused: a bad argument, a root with no .grugops directory, a symbolic link or a
//            non-directory on the way to the queue, a task name outside the allowlist, a refused owner, a level outside
//            the closed set, no pending subtask, a task already in done/, a task with no claim directory, a tampered
//            claim record, a bad `ref:` line, a `consult:` line other than exactly `consult: synthesis` or a second one
//            (47-31), notes or lens threads that cannot be read, a config path that is not a
//            regular file, a claimed/ that cannot be read. Exit 2 prints nothing on stdout and one
//            `Error: ` line on stderr. An unexpected error is exit 2 too, and never surfaces as Node's own exit 1: that
//            line names a queue change that stands, so a failed render never denies a claim or a finish that was made.
//
// THE NOTE CHECK (D-07, D-28). `done` passes only on a sealed note whose `at` is at or after the claim's `at`, in the
// context folder the subtask's `ref:` line names, which can differ from the task name on a re-queued subtask. The seal
// check is the embedded note walk's, so it has one owner. A hand-written note does not count, on any host: the
// `not-done` line names the unsealed notes it found, so a host with no sealed-note writer sees the gap and never a
// silent pass. No flag and no environment variable skips this check.
//
// THE LENS RULE (47 D-28, D-16) is the one other way a task completes. When the claim record's `agent` line names a lens
// adapter, `grugops-consultant-<slot>` for a slot in the embedded CONSULT_LENS_SLOTS, `done` passes only on a lens
// thread in .grugops/context/<folder>/threads/ (written by `note.js thread`) whose `task:` is this task, in the file of
// the lens it carries; a fixed lens needs its own lens's file. The thread's `at:` is not compared with the claim's
// (47-21, CR-01): `note.js thread` writes each lens file once, so after a stale sweep and a new claim the lens could
// write no newer thread, and the task could never finish. Otherwise the line reads `not-done TASK: no lens thread
// completes it in .grugops/context/<folder>/threads (REASON)`, with the embedded lensThreadRefusal's reason: a thread
// for another task, an unreadable thread, a thread for another lens, or none (47-21, IN-03). A sealed note does not
// complete such a task,
// because a lens answer never enters the shared context. Only `claim.js claim --by` writes the `agent` line, and every
// other agent, the base `grugops-consultant` adapter included, keeps the sealed-note check. No flag and no environment
// variable chooses between the two rules or skips either.
//
// THE SYNTHESIS WAITS (47-29, GAP-47-15-R10; 47-31, WR-06). The synthesis subtask carries the line `consult: synthesis`
// (Workflow 19 Panel step 13). A claim of a subtask with that mark `--by grugops-consultant`, the base consultant
// adapter, exits 1 with the `refused` line and moves nothing while another subtask of the same `ref:` folder that is not
// itself marked is in pending/, or one is in claimed/ under a lens adapter, because the synthesis is written only after
// every lens task is in done/. The rule is the embedded claimPending's. A subtask with no mark, such as a routing or
// single-mode task, is never held, and neither is a claim by any other adapter. For that gated claim only, a sibling
// file that could belong to the folder and cannot be judged (a link, not a regular file, unreadable, a missing or bad
// `ref:` line, or a claim record that cannot be read) also holds it, named by its path in its own clause:
// `refused TASK: PATH cannot be judged (WHY); fix it before the synthesis is claimed` (47-31, WR-07).
//
// THE NUMBER IS EXACT OR REFUSED (RUN-02). `free` is what stops an over-spawn, so a read that fails is exit 2 and never a
// number. A missing config, a missing key or a malformed value is not a failed read: it falls back to the documented
// default, and the line says so.
//
// THE ROOT IS A BOUNDARY. The root is the current directory, or `--root DIR`, resolved once with realpath. Unlike
// state-roll's root it is not positional, because the task is. A root with no .grugops directory is exit 2, so a wrong
// working directory never makes a stray queue (T-41-09). Every queue directory is asked of the embedded
// rootChainPresence, the root-chain owner of the runnables, which lstats each component, so a symbolic link on the path
// is refused by name with nothing written, wherever it points (T-41-08). `sweep` asks the same of each entry of claimed/
// before it moves anything, because the embedded sweep reads and renames through them. The installer seeds no queue, so a
// queue directory is created only on an `absent` answer.
//
// OUTPUT IS SANITIZED. Every value this program prints has each C0, C1 and DEL code point removed by the embedded
// stripControlChars (V7).
//
// BUILTINS ONLY. A host runs this file with no kit and no node_modules, so it imports `node:` builtins and nothing
// else. The hand-written part below imports them as namespaces, so the names the generated region imports never
// collide with its own.
//
// NOTHING HERE IS RETYPED. The queue paths, the owner rule, the level set, the claim, the finish, the render and the note
// walk sit in the generated region, copied verbatim from install/state-layout.ts, scripts/state-rules.ts, scripts/claim.ts and
// scripts/context-io.ts by scripts/generate-runnable-embeds.ts. scripts/runnable-embeds-freshness.ts fails CI when the
// region differs from a fresh derivation. The part below holds only argv, the root checks, the exit codes and the
// output lines.
//
// Voice: clear professional voice (CLAUDE.md hard rule): this file moves records a human audits.

import * as nodeFs from "node:fs";
import * as nodeOs from "node:os";
import * as nodePath from "node:path";

// <runnable-embeds> GENERATED — do not edit by hand; run `npm run generate:runnable-embeds`
import { createHash, randomUUID } from "node:crypto";
import { type Stats, closeSync, constants as fsConstants, fstatSync, lstatSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, realpathSync, renameSync, rmSync, rmdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join, parse, resolve, sep } from "node:path";
export const RUNNABLE_SET_STAMP = "sha256:205d517fcfed483e103945ceec7e4d62b37c8faa42cd6e251cb4afeda5afb533";
export const RUNNABLE_SET = Object.freeze(["claim.js", "note.js", "recover.js", "run-bounded.js", "state-check.js", "state-roll.js", "trace-render.js", "upstream.js"] as const);
export const RUNNABLE_SELF = "claim.js";
// from install/state-layout.ts
export const GRUGOPS_DIR_REL = ".grugops";
export const CONTEXT_REL = `${GRUGOPS_DIR_REL}/context`;
export const CONTEXT_THREADS_SUBDIR = "threads";
export const QUEUE_REL = `${GRUGOPS_DIR_REL}/queue`;
export const QUEUE_DONE_REL = `${QUEUE_REL}/done`;
export const QUEUE_PENDING_REL = `${QUEUE_REL}/pending`;
export const QUEUE_CLAIMED_REL = `${QUEUE_REL}/claimed`;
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
// from scripts/consult-model.ts
export const CONSULT_FIXED_LENSES = Object.freeze(["customer", "finance", "regulator", "risk"] as const);
export const CONSULT_DYNAMIC_SLOT = "dynamic" as const;
export const CONSULT_LENS_SLOTS = Object.freeze([...CONSULT_FIXED_LENSES, CONSULT_DYNAMIC_SLOT] as const);
export type ConsultLensSlot = (typeof CONSULT_LENS_SLOTS)[number];
export const CONSULT_ROLE_STEM = "consultant" as const;
export const CONSULT_ADAPTER_PREFIX = "grugops-" as const;
export const CONSULT_THREAD_PREFIX = `${CONSULT_ROLE_STEM}-` as const;
export const LENS_NAME_RE = /^(?=.{1,40}$)[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
export function lensThreadFileName(lens: string): string {
  return `${CONSULT_THREAD_PREFIX}${lens}.md`;
}
export function lensThreadNameLens(name: string): string | null {
  if (!name.startsWith(CONSULT_THREAD_PREFIX) || !name.endsWith(".md")) return null;
  const lens = name.slice(CONSULT_THREAD_PREFIX.length, -".md".length);
  return LENS_NAME_RE.test(lens) ? lens : null;
}
export function lensAdapterSlot(agent: string): ConsultLensSlot | null {
  for (const slot of CONSULT_LENS_SLOTS) {
    if (agent === `${CONSULT_ADAPTER_PREFIX}${CONSULT_ROLE_STEM}-${slot}`) return slot;
  }
  return null;
}
export type LensThreadParse =
  | { readonly kind: "ok"; readonly task: string; readonly lens: string; readonly at: string; readonly body: string }
  | { readonly kind: "refused"; readonly reason: string };
export function parseLensThread(text: string): LensThreadParse {
  const lines = text.split("\n");
  if (lines.length < 5) return { kind: "refused", reason: "the thread has fewer lines than its three headers and a body" };
  const values: string[] = [];
  for (const [i, key] of (["task", "lens", "at"] as const).entries()) {
    const value = new RegExp(`^${key}: (\\S+)$`).exec(lines[i] as string)?.[1];
    if (value === undefined) {
      return { kind: "refused", reason: `line ${i + 1} of the thread is not a "${key}: VALUE" header` };
    }
    values.push(value);
  }
  if (lines[3] !== "") return { kind: "refused", reason: "line 4 of the thread is not the blank line after the headers" };
  const [task, lens, at] = values as [string, string, string];
  if (!LENS_NAME_RE.test(lens)) return { kind: "refused", reason: `the lens ${JSON.stringify(lens)} is not a lens name` };
  if (Number.isNaN(Date.parse(at))) return { kind: "refused", reason: `the at value ${JSON.stringify(at)} is not a timestamp` };
  const body = lines.slice(4).join("\n").replace(/\n$/, "");
  return { kind: "ok", task, lens, at, body };
}
// from scripts/claim.ts
export const QUEUE_STAGES = ["pending", "claimed", "done"] as const;
export type QueueStage = (typeof QUEUE_STAGES)[number];
export const QUEUE_TASK_NAME_RE = /^[A-Za-z0-9._-]+$/;
export function isSafeQueueName(name: string): boolean {
  // Reject empty, `.`/`..`, path separators, absolute paths, and anything outside the allowlist.
  return QUEUE_TASK_NAME_RE.test(name) && name !== "." && name !== "..";
}
function assertSafeQueueTask(task: string): void {
  if (!isSafeQueueName(task)) {
    throw new Error(
      `claim: invalid task name "${task}" — must match ^[A-Za-z0-9._-]+$ ` +
        "(no path separators, no .., no absolute paths)",
    );
  }
}
function queueEntry(path: string): Stats | null {
  try {
    return lstatSync(path);
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "ENOTDIR") return null;
    throw e;
  }
}
function readClaimRecord(path: string): string | null {
  const entry = queueEntry(path);
  if (entry === null || !entry.isFile()) return null;
  return readFileSync(path, "utf8");
}
function pendingTextOrNull(path: string): string | null {
  try {
    return readClaimRecord(path);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}
function atomicRename(src: string, dst: string): void {
  try {
    renameSync(src, dst);
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "EPERM" || code === "EEXIST" || code === "EACCES") {
      // Windows branch: remove the destination, then retry the rename.
      try {
        unlinkSync(dst);
      } catch {
        /* not-present is fine */
      }
      renameSync(src, dst);
    } else {
      throw e;
    }
  }
}
export type ClaimFields = { readonly agent?: string; readonly level?: string; readonly origin?: ClaimOrigin };
export type ClaimOrigin = { readonly host: string; readonly session: string; readonly pid: string };
export const ORIGIN_UNKNOWN = "unknown";
const HOST_ID_RE = /^[0-9a-f]{16}$/;
const SESSION_RE = /^[A-Za-z0-9._:-]{1,128}$/;
const PID_RE = /^[1-9][0-9]{0,9}$/;
const PID_MAX = 2_147_483_647;
export function hostId(hostname: string): string {
  return createHash("sha256").update(`grugops-host-v1\0${hostname}`).digest("hex").slice(0, 16);
}
function isRecordablePid(raw: string): boolean {
  return PID_RE.test(raw) && Number(raw) <= PID_MAX;
}
export function claimOrigin(
  pidRaw: string | undefined,
  sessionRaw: string | undefined,
  hostname: string,
): ClaimOrigin {
  return {
    host: hostId(hostname),
    session: sessionRaw !== undefined && SESSION_RE.test(sessionRaw) ? sessionRaw : ORIGIN_UNKNOWN,
    pid: pidRaw !== undefined && isRecordablePid(pidRaw) ? pidRaw : ORIGIN_UNKNOWN,
  };
}
export type PidLiveness = "alive" | "gone" | "unknown";
export function pidLiveness(
  pid: string,
  probe: (pid: number) => void = (p) => {
    process.kill(p, 0);
  },
): PidLiveness {
  if (!isRecordablePid(pid)) return "unknown";
  try {
    probe(Number(pid));
    return "alive";
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "EPERM") return "alive";
    if (code === "ESRCH") return "gone";
    return "unknown";
  }
}
export type ClaimOriginClass = "foreign" | "live" | "dead" | "unknown";
export function classifyClaimOrigin(
  fields: ClaimRecordFields | null,
  thisHost: string,
  liveness: (pid: string) => PidLiveness,
): ClaimOriginClass {
  if (fields === null || fields.kind !== "record") return "unknown";
  if (!HOST_ID_RE.test(fields.host)) return "unknown";
  if (fields.host !== thisHost) return "foreign";
  if (!isRecordablePid(fields.pid)) return "unknown";
  const alive = liveness(fields.pid);
  if (alive === "alive") return "live";
  if (alive === "gone") return "dead";
  return "unknown";
}
function takeClaim(
  queueRoot: string,
  task: string,
  by: string,
  fields: ClaimFields,
): string | null {
  assertSafeQueueTask(task);
  // The record is built before the claim directory, so a value the guard refuses leaves no directory behind.
  const at = new Date().toISOString();
  const record = claimRecordText(task, by, at, fields);
  const claimDir = join(queueRoot, "claimed", task);
  try {
    mkdirSync(claimDir); // atomic create-or-fail (NOT recursive — a missing claimed/ parent is a real ENOENT)
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "EEXIST") return null; // claim lost — another claimant already owns this task
    throw e; // ENOENT (claimed/ parent missing) / EACCES / ... are genuine failures
  }
  // Won the claim: record the now-running registry entry for the stale sweep. ISO-8601 `at`.
  try {
    writeFileSync(join(claimDir, "claim.md"), record, "utf8");
  } catch (e) {
    // Give the slot back now: a directory with no record would hold it until the sweep's TTL passes.
    rmSync(claimDir, { recursive: true, force: true });
    throw e;
  }
  return at;
}
function claimRecordText(task: string, by: string, at: string, fields: ClaimFields): string {
  for (const [name, value] of [
    ["by", by],
    ["agent", fields.agent],
    ["level", fields.level],
    ["at", at],
    ["host", fields.origin?.host],
    ["session", fields.origin?.session],
    ["pid", fields.origin?.pid],
  ]) {
    if (value !== undefined && /[\r\n]/.test(value)) {
      throw new Error(
        `claim: invalid "${name}" — must be single-line (no embedded newline): ${JSON.stringify(value)}`,
      );
    }
  }
  const agent = fields.agent === undefined ? "" : `agent: ${fields.agent}\n`;
  const level = fields.level === undefined ? "" : `level: ${fields.level}\n`;
  const origin =
    fields.origin === undefined
      ? ""
      : `host: ${fields.origin.host}\nsession: ${fields.origin.session}\npid: ${fields.origin.pid}\n`;
  return `---\nby: ${by}\n${agent}${level}at: ${at}\n${origin}task: ${task}\n---\n`;
}
export function isOrchestratorName(name: string): boolean {
  return name.toLowerCase().replace(/^grugops-/, "") === "orchestrator";
}
export function claimOwnerRefusal(by: string): string | null {
  if (by === "") return "the claim owner is empty; name the adapter that runs the task";
  if (!isSafeQueueName(by)) {
    return `the claim owner ${JSON.stringify(by)} is not a plain name (^[A-Za-z0-9._-]+$)`;
  }
  if (isOrchestratorName(by)) {
    return `the Orchestrator never owns a claim; claim in the name of the adapter it starts, not ${by}`;
  }
  return null;
}
export const CLAIM_LEVELS = ["junior", "mid", "senior"] as const;
export type ClaimOutcome =
  | { kind: "claimed"; at: string }
  | { kind: "lost" }
  | { kind: "waiting"; reason: string }
  | { kind: "refused"; reason: string };
export function claimPending(
  queueRoot: string,
  task: string,
  by: string,
  level?: string,
  origin?: ClaimOrigin,
): ClaimOutcome {
  assertSafeQueueTask(task);
  const refusal = claimOwnerRefusal(by);
  if (refusal !== null) return { kind: "refused", reason: refusal };
  if (level !== undefined && !CLAIM_LEVELS.some((known) => known === level)) {
    return {
      kind: "refused",
      reason: `the level ${JSON.stringify(level)} is not one of ${CLAIM_LEVELS.join(", ")}`,
    };
  }
  let at: string | null;
  try {
    if (queueEntry(stagePath(queueRoot, task, "done")) !== null) {
      return { kind: "refused", reason: `done/${task}.md already exists, so ${task} is finished` };
    }
    // WR-05: refuse what `done` would refuse; a file gone is left to the refusal after takeClaim, so a lost race reads `lost`.
    const pendingPath = stagePath(queueRoot, task, "pending");
    const pendingEntry = queueEntry(pendingPath);
    if (pendingEntry !== null && !pendingEntry.isFile()) {
      return { kind: "refused", reason: `pending/${task}.md is not a regular file` };
    }
    const pendingText = pendingEntry === null ? null : pendingTextOrNull(pendingPath);
    if (pendingText !== null) {
      const ref = subtaskRefFolder(pendingText);
      if (ref.kind === "refused") {
        return {
          kind: "refused",
          reason: `${ref.reason}, so done would refuse it; fix pending/${task}.md before it is claimed`,
        };
      }
      const mark = subtaskConsultMark(pendingText);
      if (mark.kind === "refused") {
        return {
          kind: "refused",
          reason: `${mark.reason}, so the synthesis gate cannot read it; fix pending/${task}.md before it is claimed`,
        };
      }
      // Workflow 19 Panel step 13 (47-29, R10; 47-31, WR-06): the marked synthesis waits until every lens task is in
      // done/. The key is the task's own mark; the base consultant adapter is only the second condition, so a routing
      // or single-mode claim by that adapter is never held.
      if (mark.kind === "marked" && by === `${CONSULT_ADAPTER_PREFIX}${CONSULT_ROLE_STEM}`) {
        const { open, unjudged } = openLensSiblings(queueRoot, task, ref.folder);
        const clauses: string[] = [];
        // WR-07: a file the scan cannot judge is named by its path in its own clause, never as a lens task.
        if (unjudged.length > 0) {
          const fix =
            unjudged.length === 1
              ? "fix it before the synthesis is claimed"
              : "fix them before the synthesis is claimed";
          clauses.push(`${unjudged.join("; ")}; ${fix}`);
        }
        if (open.length > 0) {
          clauses.push(
            `lens tasks of ${ref.folder} are still open: ${open.join(", ")}; ` +
              "claim it after every lens task is in done/ (Workflow 19 Panel step 13)",
          );
        }
        if (clauses.length > 0) return { kind: "waiting", reason: clauses.join("; ") };
      }
    }
    // `agent` repeats `by` (D-30): the three readers of `by` stay as they are, and the two lines
    // cannot differ here.
    at = takeClaim(queueRoot, task, by, { agent: by, level, origin });
  } catch (e) {
    return { kind: "refused", reason: `claim of ${task} failed: ${(e as Error).message}` };
  }
  if (at === null) return { kind: "lost" };
  try {
    transition(queueRoot, task, "pending", "claimed");
  } catch (e) {
    rmSync(join(queueRoot, "claimed", task), { recursive: true, force: true });
    const missing = (e as NodeJS.ErrnoException).code === "ENOENT";
    return {
      kind: "refused",
      reason: missing
        ? `no subtask at pending/${task}.md`
        : `could not move pending/${task}.md: ${(e as Error).message}`,
    };
  }
  return { kind: "claimed", at };
}
function openLensSiblings(
  queueRoot: string,
  task: string,
  folder: string,
): { open: string[]; unjudged: string[] } {
  const open: string[] = [];
  const unjudged: string[] = [];
  const pendingDir = join(queueRoot, "pending");
  if (queueEntry(pendingDir) !== null) {
    for (const name of readdirSync(pendingDir)) {
      if (!name.endsWith(".md")) continue;
      const sibling = name.slice(0, -".md".length);
      if (sibling === task || !isSafeQueueName(sibling)) continue;
      const ref = siblingFolder(stagePath(queueRoot, sibling, "pending"), folder);
      if (ref === null || ref.kind === "elsewhere") continue;
      if (ref.kind === "unjudged") unjudged.push(`pending/${sibling}.md cannot be judged (${ref.why})`);
      else if (ref.folder === folder && !ref.marked) open.push(`${sibling} (pending)`);
    }
  }
  const claimedDir = join(queueRoot, "claimed");
  if (queueEntry(claimedDir) !== null) {
    for (const sibling of readdirSync(claimedDir)) {
      if (sibling === task || !isSafeQueueName(sibling)) continue;
      if (queueEntry(join(claimedDir, sibling))?.isDirectory() !== true) continue;
      const ref = siblingFolder(stagePath(queueRoot, sibling, "claimed"), folder);
      if (ref === null || ref.kind === "elsewhere") continue;
      if (ref.kind === "unjudged") {
        unjudged.push(`claimed/${sibling}/${sibling}.md cannot be judged (${ref.why})`);
        continue;
      }
      if (ref.folder !== folder) continue;
      let record: ClaimRecordFields | null;
      try {
        const recordText = readClaimRecord(join(claimedDir, sibling, "claim.md"));
        record = recordText === null ? null : claimRecordFields(recordText);
      } catch {
        record = null;
      }
      if (record?.kind !== "record") {
        unjudged.push(`claimed/${sibling}/claim.md cannot be judged (the claim record cannot be read)`);
      } else if (lensAdapterSlot(record.agent) !== null || lensAdapterSlot(record.by) !== null) {
        open.push(`${sibling} (claimed)`);
      }
    }
  }
  return { open: open.sort(), unjudged: unjudged.sort() };
}
function siblingFolder(
  path: string,
  folder: string,
):
  | { kind: "folder"; folder: string; marked: boolean }
  | { kind: "elsewhere" }
  | { kind: "unjudged"; why: string }
  | null {
  let text: string;
  try {
    const entry = queueEntry(path);
    if (entry === null) return null;
    // Asked by lstat first, so a link is never followed and a FIFO is never opened.
    if (entry.isSymbolicLink()) return { kind: "unjudged", why: "is a symbolic link" };
    if (!entry.isFile()) return { kind: "unjudged", why: "is not a regular file" };
    text = readFileSync(path, "utf8");
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return null; // moved to the next stage between the listing and the read
    return { kind: "unjudged", why: `could not be read (${code ?? "unknown error"})` };
  }
  const ref = subtaskRefFolder(text);
  if (ref.kind === "folder") {
    return { kind: "folder", folder: ref.folder, marked: subtaskConsultMark(text).kind === "marked" };
  }
  const refs = text.split(/\r?\n/).filter((line) => line.startsWith("ref:"));
  const elsewhere =
    refs.length > 0 &&
    refs.every((line) => {
      const named = refLineFolder(line);
      return named !== null && named !== folder;
    });
  return elsewhere ? { kind: "elsewhere" } : { kind: "unjudged", why: "has no valid ref: line" };
}
export type DoneOutcome = { kind: "done" } | { kind: "refused"; reason: string };
export function completeTask(queueRoot: string, task: string): DoneOutcome {
  assertSafeQueueTask(task);
  const claimDir = join(queueRoot, "claimed", task);
  if (queueEntry(claimDir)?.isDirectory() !== true) {
    return { kind: "refused", reason: `no claim directory at claimed/${task}/` };
  }
  const inClaimed = queueEntry(stagePath(queueRoot, task, "claimed")) !== null;
  const inDone = queueEntry(stagePath(queueRoot, task, "done")) !== null;
  if (inClaimed && inDone) {
    return { kind: "refused", reason: `done/${task}.md already exists, and ${task} is still in claimed/` };
  }
  if (!inClaimed && !inDone) {
    return { kind: "refused", reason: `no subtask for ${task} in claimed/${task}/ or done/` };
  }
  if (inClaimed) transition(queueRoot, task, "claimed", "done");
  rmSync(claimDir, { recursive: true, force: true });
  return { kind: "done" };
}
export function transition(
  queueRoot: string,
  task: string,
  from: QueueStage,
  to: QueueStage,
): void {
  assertSafeQueueTask(task);
  const src = stagePath(queueRoot, task, from);
  const dst = stagePath(queueRoot, task, to);
  atomicRename(src, dst);
}
function stagePath(queueRoot: string, task: string, stage: QueueStage): string {
  return stage === "claimed"
    ? join(queueRoot, "claimed", task, `${task}.md`)
    : join(queueRoot, stage, `${task}.md`);
}
export type SweepContext = {
  readonly host: string;
  readonly liveness: (pid: string) => PidLiveness;
};
export type SweepLists = {
  readonly kept?: string[];
  readonly dead?: string[];
  readonly live?: string[];
  readonly foreign?: string[];
  readonly unknown?: string[];
};
export function sweepStale(
  queueRoot: string,
  ttlMs: number,
  context: SweepContext,
  now: number = Date.now(),
  lists: SweepLists = {},
): string[] {
  const claimedDir = join(queueRoot, "claimed");
  if (queueEntry(claimedDir) === null) return [];
  const reclaimed: string[] = [];
  for (const task of readdirSync(claimedDir)) {
    // Defensive: skip anything whose name would not be a safe task (never join an unsafe segment).
    if (!isSafeQueueName(task)) continue;
    const claimDir = join(claimedDir, task);
    const entry = queueEntry(claimDir);
    if (entry === null || !entry.isDirectory()) continue; // no claim directory; it stays where it is
    // An adoption is under way, or one stopped half way (plan 49-11): the claim is a named human's, at any age.
    const lock = join(claimDir, ADOPT_LOCK_NAME);
    if (queueEntry(lock) !== null) {
      lists.unknown?.push(task);
      continue;
    }
    const verdict = sweepVerdict(claimDir, entry.mtimeMs, ttlMs, context, now);
    if (verdict !== "stale") {
      lists[verdict]?.push(task); // inside the TTL a dead claim is left for the Orchestrator (D-13)
      continue;
    }
    // A dead claim past the TTL: take the adoption lock before anything moves (plan 49-11, T-49-46). EEXIST is an
    // adoption that began since the look above; ENOENT is a claim that went (a done, a release or another sweep).
    try {
      mkdirSync(lock);
    } catch (e) {
      if (errnoCode(e) === "EEXIST") {
        lists.unknown?.push(task);
        continue;
      }
      if (errnoCode(e) === "ENOENT") continue;
      throw e;
    }
    // Under the lock the record is read and classed again: a session may have adopted the claim since the first read.
    // The directory's own time is the one read before the lock, because taking the lock changes it.
    const again = sweepVerdict(claimDir, entry.mtimeMs, ttlMs, context, now);
    if (again !== "stale") {
      rmSync(lock, { recursive: true, force: true });
      lists[again]?.push(task);
      continue;
    }
    // Reclaim a dead claim past the TTL. Return the subtask to pending/ (atomic rename) BEFORE releasing
    // the claim dir, then remove the claim directory.
    const subtask = join(claimDir, `${task}.md`);
    if (queueEntry(subtask) !== null) {
      const pending = stagePath(queueRoot, task, "pending");
      if (queueEntry(pending) !== null) {
        rmSync(lock, { recursive: true, force: true });
        lists.kept?.push(task); // a newer pending file stands (WR-07)
        continue;
      }
      // The mark goes on before the move (plan 49-12, WR-10). A read that fails throws before anything moves, and the
      // lock this sweep took goes first, so the claim reads as it did before the sweep.
      try {
        markReturnedCopy(subtask);
      } catch (e) {
        rmSync(lock, { recursive: true, force: true });
        throw e;
      }
      atomicRename(subtask, pending);
    }
    removeReclaimedClaim(claimDir);
    reclaimed.push(task);
  }
  return reclaimed;
}
function sweepVerdict(
  claimDir: string,
  dirMtimeMs: number,
  ttlMs: number,
  context: SweepContext,
  now: number,
): ClaimOriginClass | "stale" {
  const text = readClaimRecord(join(claimDir, "claim.md"));
  const origin = classifyClaimOrigin(text === null ? null : claimRecordFields(text), context.host, context.liveness);
  if (origin !== "dead") return origin;
  const claim = claimStateOfText(text);
  const since = claim.kind === "usable" ? claim.atMs : dirMtimeMs;
  return now - since <= ttlMs ? "dead" : "stale";
}
function removeReclaimedClaim(claimDir: string): void {
  for (const name of readdirSync(claimDir)) {
    if (name !== ADOPT_LOCK_NAME) rmSync(join(claimDir, name), { recursive: true, force: true });
  }
  rmSync(join(claimDir, ADOPT_LOCK_NAME), { recursive: true, force: true });
  try {
    rmdirSync(claimDir);
  } catch (e) {
    const code = errnoCode(e);
    if (code !== "ENOTEMPTY" && code !== "EEXIST" && code !== "ENOENT") throw e;
  }
}
export function sweepQueue(
  queueRoot: string,
  ttlMs: number,
  context: SweepContext,
  now: number = Date.now(),
): {
  released: string[];
  reclaimed: string[];
  kept: string[];
  left: string[];
  dead: string[];
  live: string[];
  foreign: string[];
  unknown: string[];
} {
  const claimedDir = join(queueRoot, "claimed");
  const released: string[] = [];
  if (queueEntry(claimedDir) !== null) {
    for (const task of readdirSync(claimedDir)) {
      if (!isSafeQueueName(task)) continue;
      if (queueEntry(join(claimedDir, task))?.isDirectory() !== true) continue;
      if (queueEntry(stagePath(queueRoot, task, "claimed")) !== null) continue;
      if (queueEntry(stagePath(queueRoot, task, "done")) === null) continue;
      rmSync(join(claimedDir, task), { recursive: true, force: true });
      released.push(task);
    }
  }
  const lists = { kept: [] as string[], dead: [] as string[], live: [] as string[], foreign: [] as string[], unknown: [] as string[] };
  const reclaimed = sweepStale(queueRoot, ttlMs, context, now, lists);
  const left: string[] = [];
  if (queueEntry(claimedDir) !== null) {
    for (const name of claimedEntryNames(queueRoot)) {
      if (!isSafeQueueName(name) || queueEntry(join(claimedDir, name))?.isDirectory() !== true) left.push(name);
    }
  }
  return {
    released,
    reclaimed,
    kept: lists.kept,
    left: left.sort(),
    dead: lists.dead.sort(),
    live: lists.live.sort(),
    foreign: lists.foreign.sort(),
    unknown: lists.unknown.sort(),
  };
}
export function markReturned(text: string, at: string): string {
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop(); // the newline that ends the text
  const kept = lines.filter((line) => !line.startsWith("returned:"));
  return `${[...kept, `returned: ${at}`].join("\n")}\n`;
}
function markReturnedCopy(path: string): void {
  const text = readClaimRecord(path);
  if (text === null) return;
  atomicWrite(path, markReturned(text, new Date().toISOString()));
}
export type ReleaseOutcome =
  | { kind: "released" }
  | { kind: "released-done" }
  | { kind: "released-kept-pending" }
  | { kind: "released-kept-claimed" }
  | { kind: "kept" }
  | { kind: "not-claimed" }
  | { kind: "no-subtask" };
export type ReleaseKeep = "pending" | "claimed";
export function releaseClaim(queueRoot: string, task: string, keep?: ReleaseKeep): ReleaseOutcome {
  assertSafeQueueTask(task);
  const claimDir = join(queueRoot, "claimed", task);
  if (queueEntry(claimDir)?.isDirectory() !== true) return { kind: "not-claimed" };
  const subtask = stagePath(queueRoot, task, "claimed");
  if (queueEntry(subtask) !== null) {
    const pending = stagePath(queueRoot, task, "pending");
    if (queueEntry(pending) !== null) {
      if (keep === undefined) return { kind: "kept" };
      markReturnedCopy(keep === "pending" ? pending : subtask);
      if (keep === "claimed") atomicRename(subtask, pending);
      removeReclaimedClaim(claimDir);
      return { kind: keep === "pending" ? "released-kept-pending" : "released-kept-claimed" };
    }
    markReturnedCopy(subtask); // before the move (plan 49-12, WR-10); a read that fails throws before anything moves
    atomicRename(subtask, pending);
    rmSync(claimDir, { recursive: true, force: true });
    return { kind: "released" };
  }
  const finished = queueEntry(stagePath(queueRoot, task, "done")) !== null;
  rmSync(claimDir, { recursive: true, force: true });
  return { kind: finished ? "released-done" : "no-subtask" };
}
export const ADOPT_LOCK_NAME = "adopting";
export type AdoptOutcome = { kind: "adopted"; by: string } | { kind: "not-adopted"; reason: string };
export const ADOPT_REASONS = Object.freeze({
  noClaim: "there is no claim",
  locked: "another session is taking it over",
  live: "its process is still running",
  foreign: "it was claimed on another machine",
  unknown: "its origin cannot be read",
  noSubtask: "it holds no subtask",
  noAdapter: "its record names no adapter to start",
});
function errnoCode(e: unknown): string | undefined {
  return (e as NodeJS.ErrnoException).code;
}
export function adoptClaim(
  queueRoot: string,
  task: string,
  origin: ClaimOrigin,
  context: SweepContext,
): AdoptOutcome {
  assertSafeQueueTask(task);
  const notAdopted = (reason: string): AdoptOutcome => ({ kind: "not-adopted", reason });
  const claimDir = join(queueRoot, "claimed", task);
  if (queueEntry(claimDir)?.isDirectory() !== true) return notAdopted(ADOPT_REASONS.noClaim);
  const lock = join(claimDir, ADOPT_LOCK_NAME);
  try {
    mkdirSync(lock); // atomic create-or-fail, NOT recursive: a claim directory that went is a real ENOENT
  } catch (e) {
    if (errnoCode(e) === "EEXIST") return notAdopted(ADOPT_REASONS.locked);
    if (errnoCode(e) === "ENOENT") return notAdopted(ADOPT_REASONS.noClaim);
    throw e;
  }
  // From here every outcome that leaves the claim standing removes the lock; a throw leaves it (see above).
  const leave = (reason: string): AdoptOutcome => {
    rmSync(lock, { recursive: true, force: true });
    return notAdopted(reason);
  };
  try {
    const text = readClaimRecord(join(claimDir, "claim.md"));
    const subtask = queueEntry(stagePath(queueRoot, task, "claimed"));
    // A directory with neither a record nor a subtask is what a finishing `done`, `release` or reclaim leaves for an
    // instant before the directory itself goes: no claim.
    if (text === null && subtask === null) {
      const outcome = leave(ADOPT_REASONS.noClaim);
      // A reclaiming sweep may have met this lock at its last step; the directory left is empty, and goes now. rmdirSync
      // removes only an empty directory. The one other empty claim directory is a claim taken this instant whose record is
      // not written yet: that claim then fails and gives its slot back (takeClaim), and its subtask stays in pending/.
      try {
        rmdirSync(claimDir);
      } catch {
        /* not empty, or gone: it stays as it is */
      }
      return outcome;
    }
    const fields = text === null ? null : claimRecordFields(text);
    const originClass = classifyClaimOrigin(fields, context.host, context.liveness);
    if (originClass !== "dead" || fields === null || fields.kind !== "record") {
      if (originClass === "live") return leave(ADOPT_REASONS.live);
      if (originClass === "foreign") return leave(ADOPT_REASONS.foreign);
      return leave(ADOPT_REASONS.unknown);
    }
    if (subtask === null || !subtask.isFile()) return leave(ADOPT_REASONS.noSubtask);
    const adapterKnown =
      claimOwnerRefusal(fields.by) === null &&
      (fields.agent === "" || isSafeQueueName(fields.agent)) &&
      (fields.level === "" || CLAIM_LEVELS.some((known) => known === fields.level));
    if (!adapterKnown) return leave(ADOPT_REASONS.noAdapter);
    const record = claimRecordText(task, fields.by, new Date().toISOString(), {
      agent: fields.agent === "" ? undefined : fields.agent,
      level: fields.level === "" ? undefined : fields.level,
      origin,
    });
    atomicWrite(join(claimDir, "claim.md"), record);
    rmSync(lock, { recursive: true, force: true });
    return { kind: "adopted", by: fields.by };
  } catch (e) {
    // The running agent's `done` or a human's `release` removed the claim directory under the lock.
    if (errnoCode(e) === "ENOENT") return leave(ADOPT_REASONS.noClaim);
    throw e;
  }
}
export function claimedEntryNames(queueRoot: string): string[] {
  const entries = readdirSync(join(queueRoot, "claimed"), { withFileTypes: true });
  return entries.filter((entry) => !(entry.name.startsWith(".") && entry.isFile())).map((entry) => entry.name);
}
export function claimedCount(queueRoot: string): number {
  return claimedEntryNames(queueRoot).length;
}
export function freeSlots(wipLimit: number, claimed: number): number {
  return Math.max(0, wipLimit - claimed);
}
export const QUEUE_DEFAULTS = Object.freeze({ wip_limit: 3, claim_cap: 2, stale_ttl_minutes: 30 });
export type QueueConfig = {
  readonly wip_limit: number;
  readonly claim_cap: number;
  readonly stale_ttl_minutes: number;
  readonly notes: readonly string[];
};
export function parseQueueConfig(text: string | null): QueueConfig {
  let config: unknown = null;
  let invalidJson = false;
  if (text !== null) {
    try {
      config = JSON.parse(text);
    } catch {
      invalidJson = true;
    }
  }
  const queue: unknown = (config as { queue?: unknown } | null)?.queue;
  const values = (typeof queue === "object" && queue !== null ? queue : {}) as Record<string, unknown>;
  const notes: string[] = [];
  const pick = (key: keyof typeof QUEUE_DEFAULTS): number => {
    const fallback = QUEUE_DEFAULTS[key];
    const value = values[key];
    if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) return value;
    if (invalidJson) notes.push(`queue.${key} not read, the config is not valid JSON, default ${fallback}`);
    else if (value === undefined) notes.push(`queue.${key} not set, default ${fallback}`);
    else notes.push(`queue.${key} is not a positive integer, default ${fallback}`);
    return fallback;
  };
  return {
    wip_limit: pick("wip_limit"),
    claim_cap: pick("claim_cap"),
    stale_ttl_minutes: pick("stale_ttl_minutes"),
    notes,
  };
}
export function subtaskRefFolder(
  text: string,
): { kind: "folder"; folder: string } | { kind: "refused"; reason: string } {
  const refs = text.split(/\r?\n/).filter((line) => line.startsWith("ref:"));
  if (refs.length !== 1) {
    return { kind: "refused", reason: `the subtask carries ${refs.length} ref: lines, not one` };
  }
  const folder = refLineFolder(refs[0]);
  if (folder === null) {
    return {
      kind: "refused",
      reason: `the line ${JSON.stringify(refs[0])} does not name one folder under .grugops/context/`,
    };
  }
  return { kind: "folder", folder };
}
function refLineFolder(line: string): string | null {
  const folder = /^ref: \.grugops\/context\/([A-Za-z0-9._-]+)\/?$/.exec(line)?.[1];
  return folder === undefined || !isSafeQueueName(folder) ? null : folder;
}
export function subtaskConsultMark(
  text: string,
): { kind: "marked" } | { kind: "unmarked" } | { kind: "refused"; reason: string } {
  const marks = text.split(/\r?\n/).filter((line) => line.startsWith("consult:"));
  if (marks.length === 0) return { kind: "unmarked" };
  if (marks.length !== 1) {
    return { kind: "refused", reason: `the subtask carries ${marks.length} consult: lines, not one` };
  }
  if (marks[0] !== "consult: synthesis") {
    return { kind: "refused", reason: `the line ${JSON.stringify(marks[0])} is not \`consult: synthesis\`` };
  }
  return { kind: "marked" };
}
export function noteSinceClaim(claimAt: string, noteAts: readonly string[]): boolean {
  const claimed = Date.parse(claimAt);
  if (Number.isNaN(claimed)) return false;
  return noteAts.some((noteAt) => Date.parse(noteAt) >= claimed);
}
export function lensThreadRefusal(args: {
  task: string;
  slot: string;
  threads: readonly { name: string; text: string }[];
}): string | null {
  const fixed = args.slot !== CONSULT_DYNAMIC_SLOT;
  const named = args.threads.filter((thread) => lensThreadNameLens(thread.name) !== null);
  const candidates = fixed ? named.filter((thread) => thread.name === lensThreadFileName(args.slot)) : named;
  let otherTask: string | null = null;
  let unreadable: string | null = null;
  let mismatch: string | null = null;
  for (const thread of candidates) {
    const parsed = parseLensThread(thread.text);
    if (parsed.kind !== "ok") {
      unreadable ??= `${thread.name} cannot be read as a lens thread: ${parsed.reason}`;
      continue;
    }
    if (parsed.task !== args.task) {
      if (fixed) otherTask ??= `${thread.name} names task ${parsed.task}`;
      continue;
    }
    if (thread.name !== lensThreadFileName(parsed.lens)) {
      mismatch ??= `${thread.name} carries lens ${parsed.lens}, which its file name does not name`;
      continue;
    }
    return null;
  }
  const reason = otherTask ?? unreadable ?? mismatch;
  if (reason !== null) return reason;
  if (fixed) {
    const others = named.map((thread) => lensThreadNameLens(thread.name) as string).filter((lens) => lens !== args.slot);
    return others.length === 0
      ? `no thread for lens ${args.slot}`
      : `no thread for lens ${args.slot}, only for lens ${others.join(", ")}`;
  }
  return named.length === 0 ? "no lens thread" : `no thread names task ${args.task}`;
}
function atomicWrite(finalPath: string, data: string): void {
  const tmp = `${finalPath}.tmp-${process.pid}-${Date.now()}-${randomUUID().slice(0, 8)}`;
  writeFileSync(tmp, data, "utf8");
  try {
    renameSync(tmp, finalPath);
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "EPERM" || code === "EEXIST" || code === "EACCES") {
      try {
        unlinkSync(finalPath);
      } catch {
        /* not-present is fine */
      }
      renameSync(tmp, finalPath);
    } else {
      try {
        unlinkSync(tmp);
      } catch {
        /* best-effort */
      }
      throw e;
    }
  }
}
function cell(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}
export type ClaimRecordFields =
  | {
      kind: "record";
      by: string;
      agent: string;
      level: string;
      at: string;
      host: string;
      session: string;
      pid: string;
    }
  | { kind: "tampered" }
  | { kind: "no-at" };
export function claimRecordFields(text: string): ClaimRecordFields {
  for (const key of ["at", "host", "session", "pid"]) {
    if ((text.match(new RegExp(`^${key}:`, "gm")) ?? []).length > 1) return { kind: "tampered" };
  }
  const value = (key: string): string =>
    new RegExp(`^${key}:[ \\t]*(.*)$`, "m").exec(text)?.[1].trim() ?? "";
  const at = value("at");
  if (at === "") return { kind: "no-at" };
  return {
    kind: "record",
    by: value("by"),
    agent: value("agent"),
    level: value("level"),
    at,
    host: value("host"),
    session: value("session"),
    pid: value("pid"),
  };
}
type ClaimState =
  | { kind: "usable"; by: string; agent: string; level: string; at: string; atMs: number }
  | { kind: "tampered" }
  | { kind: "unusable" };
function claimStateOf(claimDir: string): ClaimState {
  return claimStateOfText(readClaimRecord(join(claimDir, "claim.md")));
}
function claimStateOfText(text: string | null): ClaimState {
  if (text === null) return { kind: "unusable" };
  const record = claimRecordFields(text);
  if (record.kind === "tampered") return { kind: "tampered" };
  if (record.kind === "no-at") return { kind: "unusable" };
  const atMs = Date.parse(record.at);
  if (Number.isNaN(atMs)) return { kind: "unusable" };
  return { kind: "usable", by: record.by, agent: record.agent, level: record.level, at: record.at, atMs };
}
const UNKNOWN_SINCE = "unknown";
interface NowRunningRow {
  task: string;
  by: string;
  agent: string;
  level: string;
  at: string;
}
export function renderNowRunning(queueRoot: string): void {
  const claimedDir = join(queueRoot, "claimed");
  const rows: NowRunningRow[] = [];

  if (queueEntry(claimedDir) !== null) {
    for (const task of claimedEntryNames(queueRoot)) {
      // Defensive: never read through an unsafe segment, or through an entry that is no directory.
      const claimDir = isSafeQueueName(task) ? join(claimedDir, task) : null;
      const readable = claimDir !== null && queueEntry(claimDir)?.isDirectory() === true;
      const claim: ClaimState = readable ? claimStateOf(claimDir) : { kind: "unusable" };

      // A multi-`at` record is tampered: skip it, and never emit a forged second line as a trusted row.
      if (claim.kind === "tampered") continue;

      rows.push(
        claim.kind === "usable"
          ? { task, by: claim.by, agent: claim.agent, level: claim.level, at: claim.at }
          : { task, by: "", agent: "", level: "", at: UNKNOWN_SINCE },
      );
    }
  }

  // Deterministic order: by `at` (ISO lexicographic), then by `task` as a stable tiebreak.
  rows.sort((a, b) => (a.at !== b.at ? a.at.localeCompare(b.at) : a.task.localeCompare(b.task)));
  // A row with no time goes after every timed row, whatever letter a timed `at` opens with. The filter
  // keeps the sorted order on each side, so the `unknown` rows stay in task order.
  const timed = rows.filter((r) => r.at !== UNKNOWN_SINCE);
  const untimed = rows.filter((r) => r.at === UNKNOWN_SINCE);

  const md: string[] = [];
  md.push("<!-- GENERATED — do not hand-edit. Re-run: node tools/grugops/claim.js now-running -->");
  md.push("# Now running");
  md.push("");
  md.push("| task | by | agent | level | since |");
  md.push("| --- | --- | --- | --- | --- |");
  for (const r of [...timed, ...untimed]) {
    md.push(`| ${cell(r.task)} | ${cell(r.by)} | ${cell(r.agent)} | ${cell(r.level)} | ${cell(r.at)} |`);
  }
  md.push(""); // trailing element → exactly one final "\n"

  atomicWrite(join(queueRoot, "now-running.md"), md.join("\n"));
}
// from scripts/context-io.ts
export interface NoteRecord {
  id: string; // <at-compact>-<by>-<kind>-<nonce> (storage/convenience; NOT replay order)
  kind: string;
  by: string;
  at: string;
  verified_by: string;
  confidence: string;
  refs: string[];
  supersedes: string | null;
  // Projected by readContext so admit()'s D-03 branch can read a verdict's recorded SHA. Without
  // this projection the comparison has no left operand however faithfully the composer emits it.
  sha?: string;
  gate_run?: string;
  content_hash?: string;
  body: string; // markdown body (NOT emitted in the JSONL event line)
}
const TASK_NAME_RE = /^[A-Za-z0-9._-]+$/;
function assertSafeTask(task: string): void {
  // Reject empty, `.`/`..`, path separators, absolute paths, and anything outside the allowlist.
  if (!TASK_NAME_RE.test(task) || task === "." || task === "..") {
    throw new Error(
      `context-io: invalid task name "${task}" — must match ^[A-Za-z0-9._-]+$ ` +
        "(no path separators, no .., no absolute paths)",
    );
  }
}
export interface ParsedFrontmatter {
  scalars: Record<string, string>;
  refs: string[];
  body: string;
  // Frontmatter keys that appeared on more than one `key: value` line. parseNote keeps the LAST
  // value (later overwrites earlier) for backward-compatible reads; validate() treats any entry
  // here as a structural FAIL (CR-01 defense-in-depth) — a duplicate provenance key is the on-disk
  // signature of a field-injection forgery.
  duplicateKeys: string[];
  // Non-recognized in-fence line shapes (CMP-02 round-5, IN-02 completion). parseNote records the
  // exact offending line text for any fence line that is NOT one of: a blank line, the `refs:` block
  // header, a `refs:` list item (`  - x`), or a column-0 `key: value` scalar. This catches a
  // leading-space/tab indented key, a `key : value` (space before the colon) line, and any junk line —
  // each of which the anchored kv regex (/^([A-Za-z_]+):\s*(.*)$/) silently projects to "" with no
  // parse error and no duplicate-key signal. This signal describes LINE SHAPE ONLY; it is orthogonal
  // to the lenient pre-id / last-value-wins projection contract. validate() pushes a structural FAIL
  // per entry, and the compaction carve-out oracle fails closed on any entry — so the read path
  // (the oracle) refuses EXACTLY what the write path (appendNote/validate) refuses.
  malformedLines: string[];
}
export function isRecognizedFrontmatterLine(line: string): boolean {
  if (line.trim() === "") return true; // blank
  if (/^refs:\s*$/.test(line)) return true; // refs: block header
  if (/^\s*-\s+/.test(line)) return true; // refs: list item shape
  if (/^([A-Za-z_]+):\s*(.*)$/.test(line)) return true; // column-0 key: value scalar
  return false;
}
export function parseNote(text: string): ParsedFrontmatter | null {
  // Normalize CRLF/CR to LF before matching the fence so a git-autocrlf (Windows) note parses
  // identically to its LF form. Without this, the fence regex (anchored on \n) misses a CRLF note,
  // parseNote returns null, readContext silently drops it, and admit() wrongly refuses a real
  // §14-gate verdict (CR-01). parseNote is the single choke point feeding both validate() and
  // readContext, so normalizing here aligns the text and admission paths in one place.
  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const m = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return null; // no frontmatter fence → caller treats as a structural fail
  const fmLines = m[1].split("\n");
  const body = m[2] ?? "";
  const scalars: Record<string, string> = {};
  const seen = new Set<string>();
  const dupes = new Set<string>();
  // Non-recognized in-fence line shapes (CMP-02 round-5, IN-02). Records the exact offending line
  // text so validate() and the carve-out oracle can name each one. The recognized set is exactly:
  // a blank line, the `refs:` block header, a `refs:` list item consumed under a header, and a
  // column-0 `key: value` scalar. Everything else inside the fence is malformed.
  const malformed: string[] = [];
  let refs: string[] = [];
  for (let i = 0; i < fmLines.length; i++) {
    const line = fmLines[i];
    // A blank (empty-after-trim) line is a recognized, legal shape — skip it.
    if (line.trim() === "") continue;
    // A `refs:` key with no inline value starts a YAML list block: consume following `  - x` lines.
    // The `- item` lines are consumed HERE and never reach the kv branch, so the legitimate refs:
    // list block can never register as a duplicate provenance key.
    const refsBlock = line.match(/^refs:\s*$/);
    if (refsBlock) {
      if (seen.has("refs")) dupes.add("refs");
      seen.add("refs");
      const collected: string[] = [];
      while (i + 1 < fmLines.length && /^\s*-\s+/.test(fmLines[i + 1])) {
        collected.push(fmLines[++i].replace(/^\s*-\s+/, "").trim());
      }
      refs = collected;
      continue;
    }
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (kv) {
      const key = kv[1];
      const val = kv[2].trim();
      // Record a duplicate provenance key once. parseNote still keeps the last value (overwrite)
      // for backward-compatible reads; validate() rejects on the recorded duplicate.
      if (seen.has(key)) dupes.add(key);
      seen.add(key);
      if (key === "refs") {
        // Single-line comma form: `refs: a, b, c` (empty → []).
        refs = val === "" ? [] : val.split(",").map((s) => s.trim()).filter((s) => s !== "");
      } else {
        scalars[key] = val;
      }
      continue;
    }
    // CMP-02 round-5: a non-blank fence line that is neither the `refs:` header, a `refs:` list item
    // consumed above, nor a column-0 `key: value` scalar is MALFORMED. A stray `  - item` outside a
    // refs block, a leading-space/tab indented key, a `key : value` (space before the colon) line,
    // and any junk line all land here. The anchored kv regex would silently project each to "" with
    // no signal; recording it lets validate() and the carve-out oracle fail closed on the LINE SHAPE.
    //
    // IN-02 single-source coupling: a line reaches this branch only when it is NOT blank, NOT the
    // refs header, NOT a refs list item consumed above, and NOT a column-0 `key: value` scalar. The
    // shared isRecognizedFrontmatterLine predicate is the canonical statement of the
    // blank / refs-header / list-item-shape / column-0-kv grammar, and splitNotes keys its
    // recovered-note boundary on that SAME predicate so the splitter cannot drift from the parser.
    // The ONLY recognized-SHAPE line that still reaches here is a STRAY list item (recognized shape,
    // malformed context — a `- x` outside a refs block); every other line here is also
    // !isRecognizedFrontmatterLine. We assert that invariant (it documents and pins the coupling and
    // never trips on real input, so parseNote's recorded-malformed set is unchanged).
    const isStrayListItem = /^\s*-\s+/.test(line);
    if (!isStrayListItem && isRecognizedFrontmatterLine(line)) {
      throw new Error(
        `context-io.parseNote: internal invariant violated — line "${line}" reached the malformed ` +
          "branch yet is a recognized frontmatter line (splitNotes/parseNote grammar drift, IN-02).",
      );
    }
    malformed.push(line);
  }
  // Route the parsed `kind` THROUGH the single-source authority (round-8 GAP-R7-1 Lever-1). This is
  // behavior-identical to the kv loop's existing `.trim()` (the value is already trimmed) — its sole
  // purpose is to make parseNote consult the SAME helper the gate (isGatedNote / the hook / the server)
  // consults, so the store's kind view and the gate's kind view cannot drift. The existing parseNote
  // tests stay green (this is a proven no-op on the persisted value).
  if (scalars.kind !== undefined) scalars.kind = normalizeKind(scalars.kind);
  return { scalars, refs, body, duplicateKeys: [...dupes], malformedLines: malformed };
}
export const CANONICAL_READ_POSITION = "absent, or a regular file";
export const NOTE_FILE_MAX_BYTES = 8 * 1024 * 1024;
export const READ_POSITION_CONDITIONS = ["unopenable", "not-a-regular-file", "above-ceiling"] as const;
export type ReadPositionCondition = (typeof READ_POSITION_CONDITIONS)[number];
export class ReadPositionRefusal extends Error {
  readonly condition: ReadPositionCondition;
  constructor(condition: ReadPositionCondition, message: string) {
    super(message);
    this.name = "ReadPositionRefusal";
    this.condition = condition;
  }
}
export function readRegularFileOrNull(
  path: string,
  maxBytes: number,
  position: string,
): string | null {
  let fd: number;
  try {
    fd = openSync(path, fsConstants.O_RDONLY | fsConstants.O_NONBLOCK);
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    // ENOENT from open(2) is null. It does NOT prove that nothing is there: open(2) follows a link
    // and reports a dangling link's missing TARGET as ENOENT too, so this reader cannot tell a
    // missing path from a dangling link (plan 37-30, D-18). A caller that needs the absence answer
    // asks entryPresence first, and treats a null from here after a "present" answer as a path that
    // vanished, never as absence.
    if (code === "ENOENT") return null;
    // Any other open failure — EACCES, ELOOP, ENXIO (a socket) — means the path is present and
    // unopenable. Fail closed, naming the position rather than surfacing a bare errno the caller
    // cannot place.
    throw new ReadPositionRefusal(
      "unopenable",
      `context-io: the ${position} "${path}" IS present and could not be opened (${code ?? "unknown"}) ` +
        `— it is refused rather than read. The canonical form for this position is ` +
        `${CANONICAL_READ_POSITION}.`,
    );
  }
  try {
    const st = fstatSync(fd);
    // TWO CONDITIONS, TWO NAMES (31-29, CR-19). The shape branch and the ceiling branch used to be
    // reported to callers as one undifferentiated failure, so `writeNoteFile` published its SHAPE
    // clause — "is not absent, or a regular file" — for a 9,437,353-byte REGULAR file. Each branch
    // now carries the condition it actually met, and each caller names its own clause from it.
    if (!st.isFile()) {
      throw new ReadPositionRefusal(
        "not-a-regular-file",
        `context-io: the ${position} "${path}" is not a regular file — it is refused rather than ` +
          `read, because reading a FIFO, a device, a socket or a directory can block forever and a ` +
          `program that never answers refuses nothing. The canonical form for this position is ` +
          `${CANONICAL_READ_POSITION}.`,
      );
    }
    if (st.size > maxBytes) {
      throw new ReadPositionRefusal(
        "above-ceiling",
        `context-io: the ${position} "${path}" is ${st.size} bytes, above the ${maxBytes}-byte ` +
          `ceiling — refused rather than read. It IS a regular file; what disqualifies it is its ` +
          `size and nothing else.`,
      );
    }
    // The read is bounded by the size fstat just reported on this same descriptor.
    const buf = Buffer.allocUnsafe(Number(st.size));
    let off = 0;
    while (off < buf.length) {
      const n = readSync(fd, buf, off, buf.length - off, off);
      if (n === 0) break;
      off += n;
    }
    return buf.subarray(0, off).toString("utf8");
  } finally {
    closeSync(fd);
  }
}
export const NOTE_SEAL_KEY = "seal";
const NOTE_SEAL_DOMAIN = "grugops-note-seal-v1";
export const NOTE_SEAL_RE = /^sha256:[0-9a-f]{64}$/;
function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}
export function noteSeal(unsealedText: string): string {
  const h = createHash("sha256");
  h.update(NOTE_SEAL_DOMAIN, "utf8");
  h.update(Buffer.from([0]));
  h.update(normalizeLineEndings(unsealedText), "utf8");
  return `sha256:${h.digest("hex")}`;
}
export type SealVerdict = { ok: true } | { ok: false; reason: "absent" | "malformed" | "mismatch" };
export function sealVerdict(text: string): SealVerdict {
  const normalized = normalizeLineEndings(text);
  const m = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { ok: false, reason: "absent" };
  const fmLines = m[1].split("\n");
  // A column-0 `<key>:` line. Spelled from the key and a character test rather than from a literal
  // or a template, so the S5 derivation (which counts every spelling of the seal key's line shape)
  // sees ONE emitter in this module and this reader is not it.
  const isSealLine = (line: string): boolean =>
    line.startsWith(NOTE_SEAL_KEY) && line.charAt(NOTE_SEAL_KEY.length) === ":";
  const sealIndexes: number[] = [];
  for (let i = 0; i < fmLines.length; i++) {
    if (isSealLine(fmLines[i])) sealIndexes.push(i);
  }
  if (sealIndexes.length === 0) return { ok: false, reason: "absent" };
  if (sealIndexes.length > 1) return { ok: false, reason: "malformed" };
  const at = sealIndexes[0];
  if (at !== fmLines.length - 1) return { ok: false, reason: "malformed" };
  const sealLine = fmLines[at];
  const value = sealLine.slice(NOTE_SEAL_KEY.length + 1).trim();
  if (!NOTE_SEAL_RE.test(value)) return { ok: false, reason: "malformed" };
  // Strip the seal line by position: the fence body `m[1]` begins at offset 4 (after `---\n`), and
  // the seal line is its last line, followed by `\n---`. Removing `<line>\n` there yields exactly the
  // text `composeNote` sealed.
  const start = 4 + (m[1].length - sealLine.length);
  const unsealed = normalized.slice(0, start) + normalized.slice(start + sealLine.length + 1);
  return noteSeal(unsealed) === value ? { ok: true } : { ok: false, reason: "mismatch" };
}
interface RawNote {
  /** The note's identity, decided by the ONE rule below. */
  readonly id: string;
  /** The file's bytes, exactly as stored. */
  readonly text: string;
  /** The canonical parse of those bytes. */
  readonly parsed: ParsedFrontmatter;
}
export const NOTE_SKIP_ARMS = ["unparseable", ...READ_POSITION_CONDITIONS, "vanished", "unsealed"] as const;
export type NoteSkipArm = (typeof NOTE_SKIP_ARMS)[number];
export interface SkippedNoteEntry {
  readonly file: string;
  readonly arm: NoteSkipArm;
  /** The underlying reason, for the arm that has one. Empty for the arms that do not. */
  readonly detail: string;
}
interface RawNoteRead {
  readonly notes: RawNote[];
  readonly skipped: SkippedNoteEntry[];
}
export type EntryPresence =
  | { readonly kind: "absent" }
  | { readonly kind: "unreadable"; readonly code: string; readonly reason: string; readonly link: boolean }
  | { readonly kind: "present"; readonly entry: Stats; readonly target: Stats; readonly real: string };
function presenceCode(e: unknown): string {
  const code = (e as NodeJS.ErrnoException | null)?.code;
  return typeof code === "string" && code !== "" ? code : "unknown";
}
export function entryPresence(path: string): EntryPresence {
  const full = resolve(path);
  const top = parse(full).root;
  // Every prefix from the filesystem root to the path itself, so one lstat, one stat and one realpath answer for
  // every component.
  const prefixes: string[] = [top];
  for (const name of full.slice(top.length).split(sep)) {
    if (name !== "") prefixes.push(join(prefixes[prefixes.length - 1] as string, name));
  }
  for (let i = 0; ; i += 1) {
    const at = prefixes[i] as string;
    const last = i === prefixes.length - 1;
    let entry: Stats;
    try {
      entry = lstatSync(at);
    } catch (e) {
      const code = presenceCode(e);
      if (code === "ENOENT") return { kind: "absent" };
      return { kind: "unreadable", code, reason: `"${at}" cannot be inspected (${code})`, link: false };
    }
    // A link is followed with a stat. The last component is stat'ed whatever it is, so `target` is always what the
    // path names, and the one stat site is reached under every caller.
    let target = entry;
    if (entry.isSymbolicLink() || last) {
      try {
        target = statSync(at);
      } catch (e) {
        const code = presenceCode(e);
        return {
          kind: "unreadable",
          code,
          reason: !entry.isSymbolicLink()
            ? `"${at}" cannot be inspected (${code})`
            : last
              ? `it is a symbolic link whose target cannot be reached (${code})`
              : `a symbolic link on the path has a target that cannot be reached: "${at}" (${code})`,
          // The path's own lstat showed a link only when this is the last component and it is one (IN-11).
          link: last && entry.isSymbolicLink(),
        };
      }
    }
    if (!last) {
      if (!target.isDirectory()) {
        return { kind: "unreadable", code: "ENOTDIR", reason: `"${at}" on the path is not a directory (ENOTDIR)`, link: false };
      }
      continue;
    }
    let real: string;
    try {
      real = realpathSync(at);
    } catch (e) {
      const code = presenceCode(e);
      return { kind: "unreadable", code, reason: `"${at}" cannot be resolved (${code})`, link: entry.isSymbolicLink() };
    }
    return { kind: "present", entry, target, real };
  }
}
export function isWithin(real: string, boundary: string): boolean {
  const prefix = boundary.endsWith(sep) ? boundary : `${boundary}${sep}`;
  return real === boundary || real.startsWith(prefix);
}
export const ROOT_CHAIN_LINK_REFUSAL =
  "is a symbolic link, and no symbolic link below the repository root is followed on the way to a state path";
export function rootChainOf(rel: string): string[] {
  const refuse = (why: string): never => {
    throw new Error(`context-io: the state path ${JSON.stringify(rel)} is not a repository-relative path: ${why}`);
  };
  if (rel === "") refuse("it is empty");
  if (rel.includes("\\")) refuse("it holds a backslash");
  if (rel.startsWith("/")) refuse("it has a leading slash");
  if (rel.endsWith("/")) refuse("it has a trailing slash");
  const segments = rel.split("/");
  const out: string[] = [];
  for (const segment of segments) {
    if (segment === "") refuse("it has an empty segment");
    if (segment === "." || segment === "..") refuse(`it has a ${JSON.stringify(segment)} segment`);
    out.push(out.length === 0 ? segment : `${out[out.length - 1] as string}/${segment}`);
  }
  return out;
}
export type RootChainPresence =
  | { readonly kind: "absent" }
  | { readonly kind: "unreadable"; readonly code: string; readonly reason: string }
  | { readonly kind: "link"; readonly rel: string; readonly reason: string }
  | { readonly kind: "outside"; readonly real: string }
  | { readonly kind: "present"; readonly entry: Stats; readonly target: Stats; readonly real: string };
export function rootChainPresence(realRoot: string, rel: string, leaf: "directory" | "entry"): RootChainPresence {
  const chain = rootChainOf(rel);
  for (let i = 0; ; i += 1) {
    const prefix = chain[i] as string;
    const at = join(realRoot, ...prefix.split("/"));
    const last = i === chain.length - 1;
    let entry: Stats;
    try {
      entry = lstatSync(at);
    } catch (e) {
      const code = presenceCode(e);
      if (code === "ENOENT") return { kind: "absent" };
      return { kind: "unreadable", code, reason: `"${prefix}" cannot be inspected (${code})` };
    }
    if (entry.isSymbolicLink() && (!last || leaf === "directory")) {
      return { kind: "link", rel: prefix, reason: `${prefix} ${ROOT_CHAIN_LINK_REFUSAL}` };
    }
    if (!last) {
      if (!entry.isDirectory()) {
        return { kind: "unreadable", code: "ENOTDIR", reason: `"${prefix}" on the path is not a directory (ENOTDIR)` };
      }
      continue;
    }
    let target: Stats;
    try {
      target = statSync(at);
    } catch (e) {
      const code = presenceCode(e);
      return {
        kind: "unreadable",
        code,
        reason: entry.isSymbolicLink()
          ? `it is a symbolic link whose target cannot be reached (${code})`
          : `"${prefix}" cannot be inspected (${code})`,
      };
    }
    let real: string;
    try {
      real = realpathSync(at);
    } catch (e) {
      const code = presenceCode(e);
      return { kind: "unreadable", code, reason: `"${prefix}" cannot be resolved (${code})` };
    }
    if (!isWithin(real, realRoot)) return { kind: "outside", real };
    return { kind: "present", entry, target, real };
  }
}
function codedError(message: string, code: string): Error {
  const err = new Error(message) as NodeJS.ErrnoException;
  err.code = code;
  return err;
}
function readRawNotesWithSkips(task: string, contextRoot: string, boundary: string | null = null): RawNoteRead {
  assertSafeTask(task);
  const notesDir = join(contextRoot, task, "notes");
  // ONLY AN LSTAT ENOENT IS ABSENCE (plan 37-28, D-18, CR-03, IN-06). The question is entryPresence's, the one
  // owner: a missing notes directory is a task with no notes, and anything else that stops the read throws and
  // reaches the trace model as a failed task. The stat this replaced (plan 37-21) answered undefined for ENOTDIR
  // and for a dangling link as well as for ENOENT, so its premise ("a missing path only") was false (IN-06), and a
  // dangling `notes` link read as a task with no notes (CR-03).
  const presence = entryPresence(notesDir);
  if (presence.kind === "absent") return { notes: [], skipped: [] };
  if (presence.kind === "unreadable") {
    throw codedError(`context-io: the notes directory "${notesDir}" could not be read: ${presence.reason}`, presence.code);
  }
  if (!presence.target.isDirectory()) {
    throw codedError(`context-io: the notes directory "${notesDir}" is not a directory (ENOTDIR)`, "ENOTDIR");
  }
  if (boundary !== null && !isWithin(presence.real, boundary)) {
    // Plan 37-38 (D-20): the refusal names the notes directory, as every other refusal of this walk does; until then
    // it said only "its notes directory", so a reader saw the task and not the position (the READ-1 shape table's
    // outside-link cells found it).
    throw new Error(`context-io: the notes directory "${notesDir}" resolves outside the repository root, so it was not read`);
  }
  const skipped: SkippedNoteEntry[] = [];
  const out: RawNote[] = [];
  for (const file of readdirSync(notesDir)) {
    if (!file.endsWith(".md")) continue;
    // THE THIRD CALLER-INFLUENCED READ POSITION IN THIS MODULE (31-21, CR-12 / D-24). CR-12 named
    // the write chokepoint and the ledger look. This walk is the third: what it reads is whatever a
    // notes/ DIRECTORY lists, and a directory's contents are exactly what a caller can add a name
    // to. Measured with the first two positions already closed, a `mkfifo` at
    // `<ctx>/<task>/notes/<anything>.md` still wedged `readContext`, `render`, `currentState` AND
    // `promoteAdmitted`'s destination-liveness clause — CR-12 surviving at a position the finding
    // did not name. Closing only the two named reads would have satisfied the review and left D-24's
    // own rule false, which is the failure shape five rounds of this phase have paid for.
    //
    // THE DISPOSITION IS SKIP, AND IT IS A DECISION RATHER THAN A DEFAULT. This walk already skips a
    // file that does not PARSE rather than crashing, because one malformed file must not make a
    // whole task's context unreadable. A position occupied by a FIFO, a device or a directory is not
    // a note by that same argument, so it is skipped by the same rule. Throwing here would let one
    // planted FIFO deny `render` and `currentState` for the entire task — trading a hang for a
    // denial one register over. The WRITE side stays loud: `writeNoteFile` refuses that position BY
    // NAME, so nothing can be written over it and nothing is silently replaced. The residual — that
    // a skip is quiet on a surface whose whole value is legibility — is named in D-24.
    // THREE ARMS, EACH NAMED, EACH COUNTED (31-29, IN-14 / R-31-21-02). The disposition is still
    // SKIP — throwing would let one planted FIFO deny `render` and `currentState` for a whole task,
    // trading a hang for a denial one register over — but a skip is no longer SILENT.
    let text: string;
    try {
      const raw = readRegularFileOrNull(join(notesDir, file), NOTE_FILE_MAX_BYTES, "note file");
      if (raw === null) {
        // `open(2)` answered ENOENT. Two conditions reach here and the arm's docstring names both:
        // a file listed by `readdir` and deleted before it was opened, and a DANGLING SYMLINK whose
        // ENOENT is about its target.
        skipped.push({ file, arm: "vanished", detail: "" });
        continue;
      }
      text = raw;
    } catch (e) {
      // ── THE ARM IS READ FROM THE AUTHORITY, NEVER RE-DERIVED HERE (31-33, CR-24 / D-34). ──────
      //
      // `D-31 (3)` put the condition on the error with a stated reason: "carrying the condition on
      // the error is what lets a caller name its own clause WITHOUT re-deriving the fact." This
      // caller — the one `IN-14` was raised about — discarded it and hand-labelled all three
      // conditions `not-a-regular-file`. A caller that re-labels every condition with one arm has
      // re-derived the fact, and re-derived it WRONGLY, on the one surface whose whole stated value
      // is legibility: the row a human reads when a note that was admitted has become unreadable.
      // Reproduced before the fix — an EACCES file and an 8,388,609-byte REGULAR file both filed
      // under `not-a-regular-file`, the second row's detail contradicting its own arm.
      //
      // THE FALLBACK IS ONE EXPLICITLY NAMED ARM, not a label per catch. Anything reaching here
      // that is not a `ReadPositionRefusal` — an EIO from `fstat`, an allocation failure — is a
      // position that could not be opened or read as far as this walk is concerned, which is what
      // `unopenable` means. Naming it once is the difference between a fallback and a second
      // classifier.
      const arm: NoteSkipArm =
        e instanceof ReadPositionRefusal ? (e.condition as NoteSkipArm) : "unopenable";
      skipped.push({ file, arm, detail: (e as Error).message });
      continue;
    }
    const parsed = parseNote(text);
    if (!parsed) {
      // A file that is never a note — an editor backup, a stray `.md`. One malformed file must not
      // make a whole task's context unreadable, so it is skipped rather than thrown on.
      skipped.push({ file, arm: "unparseable", detail: "" });
      continue;
    }
    // THE SEAL IS ASKED HERE, IN THE ONE WALK, AND ONLY HERE (plan 33-25, KIT (b)). A note the
    // sanctioned writer did not compose — a hand-written note, a pre-seal note, an edited note — is
    // refused by name and counted under `unsealed`, with the predicate's own word as the detail. The
    // disposition is SKIP like the other arms: one planted file must not make a whole task's context
    // unreadable, and the write side stays loud. Measured on the held round-1 capture before this
    // change: nine `Write`-tool notes read as nine records; after it, nine `unsealed`/`absent` rows.
    const seal = sealVerdict(text);
    if (!seal.ok) {
      skipped.push({ file, arm: "unsealed", detail: seal.reason });
      continue;
    }
    // Prefer the explicit frozen `id:` field; fall back to the filename-derived id when absent (a
    // pre-id note). When BOTH are present they must agree — a frontmatter id diverging from its
    // filename is the on-disk signature of a tampered identity, so the filename (the storage key)
    // wins for the read and the divergence is left for validate() to surface on the explicit path.
    const fileId = file.replace(/\.md$/, "");
    const s = parsed.scalars;
    out.push({ id: s.id && s.id !== "" ? s.id : fileId, text, parsed });
  }
  return { notes: out, skipped };
}
function recordFromParsed(parsed: ParsedFrontmatter, id: string): NoteRecord {
  const s = parsed.scalars;
  return {
    id,
    kind: s.kind ?? "",
    by: s.by ?? "",
    at: s.at ?? "",
    verified_by: s.verified_by ?? "",
    confidence: s.confidence ?? "",
    refs: parsed.refs,
    supersedes: s.supersedes && s.supersedes !== "" ? s.supersedes : null,
    // The evidence-provenance projection (Phase 31). parseNote's open scalar map already ACCEPTS
    // these keys, so no parser change was needed — but a scalar the parser accepted and this
    // projection dropped is a scalar admit() cannot read, and admit()'s D-03 branch reads the
    // matched verdict's `sha` through exactly this record. Absent stays `undefined` rather than
    // "" so "the verdict recorded no SHA" and "the verdict recorded an empty SHA" are one case
    // for the refusal below to name.
    sha: s.sha ?? undefined,
    gate_run: s.gate_run ?? undefined,
    content_hash: s.content_hash ?? undefined,
    body: parsed.body.trim(),
  };
}
export function normalizeKind(raw: string | undefined): string {
  return (raw ?? "").trim();
}
// </runnable-embeds>

/** The queue change that stands, once one was made; read by the two messages below. */
let queueChange = "";

/** True once this run created a queue directory: no task moved, but the tree is not what it was. */
let createdQueueDirs = false;

// EXIT-1 (plan 37-20): a throw that escapes every inner catch is could-not-run, never the outcome code. Registered
// before argv is read, and every binding the handler reads is declared above it.
process.on("uncaughtException", (e) => stoppedUnexpectedly(e));

/**
 * The command stopped on an unexpected throw: one sanitized line on stderr, nothing on stdout, exit 2. It never says
 * nothing changed once `queueChange` is set, because the render that follows a queue change can be what threw.
 */
function stoppedUnexpectedly(e: unknown): never {
  const message = e instanceof Error ? e.message : String(e);
  const stands = whatStands();
  process.stderr.write(
    `Error: the queue tool stopped unexpectedly (${printable(message)}).${stands === "" ? "" : ` ${printable(stands)}`} ` +
      "The command did not finish.\n",
  );
  process.exit(2);
}

/** What this run left behind, in one sentence, or the empty string when it left nothing. */
function whatStands(): string {
  if (queueChange !== "") return queueChange;
  return createdQueueDirs ? "Empty queue directories were created, and no task moved." : "";
}

/** One value made safe to print: the embedded rule removes every C0, C1 and DEL code point. */
function printable(value: string): string {
  return stripControlChars(value, false);
}

/** The command could not run: one sanitized message on stderr, nothing on stdout, exit 2. Never a pass. */
function couldNotRun(message: string): never {
  const stands = whatStands();
  process.stderr.write(`Error: ${printable(message)} ${stands === "" ? "The queue was not changed." : printable(stands)}\n`);
  process.exit(2);
}

/** The errno code of a thrown filesystem error, for a message. */
function codeOf(e: unknown): string {
  return (e as NodeJS.ErrnoException).code ?? "unknown error";
}

const USAGE =
  "Usage: node claim.js claim <task> --by <adapter> [--level <level>] [--root <dir>] | " +
  "node claim.js done <task> [--root <dir>] | node claim.js now-running [--root <dir>] | " +
  "node claim.js sweep [--root <dir>] | node claim.js release <task> [--keep pending|claimed] [--root <dir>] | " +
  "node claim.js adopt <task> [--root <dir>] | " +
  "node claim.js free [--root <dir>]";

/** The config file under .grugops/. install/state-layout.ts has no constant for it, so it is typed here, once. */
const CONFIG_NAME = "factory.config.json";

/** The in-flight log this program renders. */
const NOW_RUNNING_REL = `${QUEUE_REL}/now-running.md`;

/** The largest queue record this program reads, in bytes: a reader ceiling, as a claim record is a few lines. */
const RECORD_CEILING_BYTES = 1024 * 1024;

/** How many unsealed notes a `not-done` line names before it says how many more there are. */
const MAX_NAMED_NOTES = 10;

/** One minute, for the stale TTL, which the config gives in minutes. */
const MINUTE_MS = 60_000;

/** What each command takes on the command line. */
const COMMANDS: ReadonlyMap<string, { readonly task: boolean; readonly flags: readonly string[] }> = new Map([
  ["claim", { task: true, flags: ["--by", "--level", "--root"] }],
  ["done", { task: true, flags: ["--root"] }],
  ["now-running", { task: false, flags: ["--root"] }],
  ["sweep", { task: false, flags: ["--root"] }],
  ["release", { task: true, flags: ["--keep", "--root"] }],
  ["adopt", { task: true, flags: ["--root"] }],
  ["free", { task: false, flags: ["--root"] }],
]);

const args = process.argv.slice(2);
const command = args[0];
if (command === undefined) couldNotRun(`no command was given. ${USAGE}.`);
const spec = COMMANDS.get(command);
if (spec === undefined) couldNotRun(`unknown command ${command}. ${USAGE}.`);

const flags = new Map<string, string>();
const positional: string[] = [];
for (let i = 1; i < args.length; i += 1) {
  const arg = args[i] as string;
  if (!arg.startsWith("--")) {
    positional.push(arg);
    continue;
  }
  if (!spec.flags.includes(arg)) couldNotRun(`unknown option ${arg}. ${USAGE}.`);
  if (flags.has(arg)) couldNotRun(`${arg} was given more than once. ${USAGE}.`);
  const value = args[i + 1];
  if (value === undefined || value.startsWith("--")) couldNotRun(`${arg} needs a value. ${USAGE}.`);
  flags.set(arg, value);
  i += 1;
}
if (positional.length !== (spec.task ? 1 : 0)) {
  couldNotRun(`${command} takes ${spec.task ? "one task" : "no task"}; it was given ${positional.length}. ${USAGE}.`);
}

/** The real path of the repository root. */
function resolvedRoot(): string {
  const rootArg = flags.get("--root");
  if (rootArg === "") couldNotRun(`--root needs a value. ${USAGE}.`);
  try {
    return nodeFs.realpathSync(rootArg ?? process.cwd());
  } catch (e) {
    return couldNotRun(`the repository root ${rootArg ?? "."} cannot be resolved (${codeOf(e)}).`);
  }
}

/** Why an answer of the root-chain owner is not a usable directory, or null when it is one. */
function directoryProblem(presence: RootChainPresence): string | null {
  if (presence.kind === "absent") return "nothing is there";
  if (presence.kind === "unreadable" || presence.kind === "link") return presence.reason;
  if (presence.kind === "outside") return "it resolves outside the repository root";
  return presence.target.isDirectory() ? null : "it is not a directory";
}

const root = resolvedRoot();
const stateDirProblem = directoryProblem(rootChainPresence(root, GRUGOPS_DIR_REL, "directory"));
if (stateDirProblem !== null) {
  couldNotRun(
    `${root} has no usable ${GRUGOPS_DIR_REL} directory (${stateDirProblem}). ` +
      "Run from the repository root, or pass --root <dir>.",
  );
}
const queueRoot = nodePath.join(root, QUEUE_REL);

/**
 * Makes sure the queue directory and its three stages are real directories. The installer seeds no queue, and claimPending
 * needs the claimed/ parent. Each is created only on an `absent` answer, and asked again afterwards, so a directory another
 * claimant created first (EEXIST) is judged, not assumed. The answer that is judged is the last one asked: a failed first
 * ask is refused here, because a second ask that happened to pass would turn a failed read into a pass (READ-1).
 */
function ensureQueueDirs(): void {
  for (const rel of [QUEUE_REL, QUEUE_PENDING_REL, QUEUE_CLAIMED_REL, QUEUE_DONE_REL]) {
    let presence = rootChainPresence(root, rel, "directory");
    if (presence.kind === "absent") {
      try {
        nodeFs.mkdirSync(nodePath.join(root, rel));
        createdQueueDirs = true;
      } catch (e) {
        if (codeOf(e) !== "EEXIST") couldNotRun(`${rel} could not be created (${codeOf(e)}).`);
      }
      presence = rootChainPresence(root, rel, "directory");
    }
    const problem = directoryProblem(presence);
    if (problem !== null) couldNotRun(`${rel} cannot be used: ${problem}.`);
  }
}

/**
 * Renders the in-flight log after `change`, a queue change that stands whatever the render does. `queueChange` carries
 * the change before the render starts, so a stop inside the render names the change and says the log is behind it. The
 * empty string means nothing moved, so a stop has no change to name.
 */
function renderAfter(change: string): void {
  queueChange = change === "" ? "" : `${change} ${NOW_RUNNING_REL} was not rendered.`;
  renderNowRunning(queueRoot);
  queueChange = change;
}

/** `claim`: the rules are all claimPending's; this maps its outcome to the contract. */
function runClaim(task: string): void {
  const by = flags.get("--by");
  if (by === undefined) couldNotRun(`claim needs --by <adapter>. ${USAGE}.`);
  ensureQueueDirs();
  let outcome: ClaimOutcome;
  try {
    // The origin (plan 49-03, D-08): the host program's pid and session from its environment, and this machine.
    const origin = claimOrigin(process.env.CLAUDE_PID, process.env.CLAUDE_CODE_SESSION_ID, nodeOs.hostname());
    outcome = claimPending(queueRoot, task, by, flags.get("--level"), origin);
  } catch (e) {
    couldNotRun(`${(e as Error).message}.`);
  }
  if (outcome.kind === "refused") couldNotRun(`${outcome.reason}.`);
  if (outcome.kind === "lost") {
    process.stdout.write(`lost ${printable(task)}\n`);
    process.exitCode = 1;
    return;
  }
  if (outcome.kind === "waiting") {
    process.stdout.write(`refused ${printable(task)}: ${printable(outcome.reason)}\n`);
    process.exitCode = 1;
    return;
  }
  renderAfter(`${task} was claimed by ${by} and stays claimed.`);
  process.stdout.write(`claimed ${printable(task)} by ${printable(by)}\n`);
}

/**
 * The text of the queue record at `rel`, or null when nothing is there. The root-chain owner answers with leaf `entry`,
 * and a present entry is judged by its own lstat, so a symbolic link, a FIFO or a directory is refused by name and never
 * opened. A record that vanished after it was seen is refused, never read as absent.
 */
function recordTextOrNull(rel: string): string | null {
  const presence = rootChainPresence(root, rel, "entry");
  if (presence.kind === "absent") return null;
  if (presence.kind === "unreadable") couldNotRun(`${rel} cannot be inspected: ${presence.reason}.`);
  if (presence.kind === "link") couldNotRun(`${rel} cannot be used: ${presence.reason}.`);
  if (presence.kind === "outside") couldNotRun(`${rel} resolves outside the repository root, so it was not read.`);
  if (presence.entry.isSymbolicLink()) couldNotRun(`${rel} is a symbolic link, so it was not read.`);
  if (!presence.entry.isFile()) couldNotRun(`${rel} is not a regular file, so it was not read.`);
  let text: string | null;
  try {
    text = readRegularFileOrNull(nodePath.join(root, rel), RECORD_CEILING_BYTES, rel);
  } catch (e) {
    couldNotRun(`${rel} could not be read (${(e as Error).message}).`);
  }
  if (text === null) couldNotRun(`${rel} vanished after it was seen.`);
  return text;
}

/**
 * The `queue` dial. An absent config is the documented defaults, with the notes that say so. recordTextOrNull refuses
 * every other position before it opens anything, so a FIFO here is exit 2 and never a hang (T-41-19).
 */
function readQueueConfig(): QueueConfig {
  return parseQueueConfig(recordTextOrNull(`${GRUGOPS_DIR_REL}/${CONFIG_NAME}`));
}

/** What the embedded note walk found in one context folder. */
interface NoteWalk {
  /** The `at` of each sealed note. */
  readonly ats: readonly string[];
  /** The file name of each note the walk refused as unsealed, in code-unit order. */
  readonly unsealed: readonly string[];
  /** How many notes the walk skipped for any other reason. */
  readonly others: number;
}

/**
 * The notes of `.grugops/context/<folder>/`, read through the embedded walk, so the seal check has one owner. An absent
 * folder is a folder with no notes. Anything else that stops the read is exit 2: a link, a path outside the root, or a
 * throw from the walk never reads as "no notes".
 */
function noteWalk(folder: string): NoteWalk {
  const rel = `${CONTEXT_REL}/${folder}`;
  const presence = rootChainPresence(root, rel, "directory");
  if (presence.kind === "absent") return { ats: [], unsealed: [], others: 0 };
  const problem = directoryProblem(presence);
  if (problem !== null) couldNotRun(`${rel} cannot be used: ${problem}.`);
  try {
    const read = readRawNotesWithSkips(folder, nodePath.join(root, CONTEXT_REL), root);
    return {
      ats: read.notes.map((note) => recordFromParsed(note.parsed, note.id).at),
      unsealed: read.skipped.filter((s) => s.arm === "unsealed").map((s) => s.file).sort(),
      others: read.skipped.filter((s) => s.arm !== "unsealed").length,
    };
  } catch (e) {
    return couldNotRun(`the notes of ${rel} could not be read (${(e as Error).message}).`);
  }
}

/**
 * The lens threads of `.grugops/context/<folder>/threads/` (47 D-28), each a name and its text. An absent folder or an
 * absent threads/ is no thread. A symbolic link or a non-directory on the way is exit 2, as for notes/. Only a name
 * of the lens thread shape is read, and each is asked of the root-chain owner first, so a link, a FIFO or a directory
 * under that name is refused by name and never opened; the read is bounded at the note ceiling.
 */
function lensThreads(folder: string): { name: string; text: string }[] {
  const rel = `${CONTEXT_REL}/${folder}/${CONTEXT_THREADS_SUBDIR}`;
  const presence = rootChainPresence(root, rel, "directory");
  if (presence.kind === "absent") return [];
  const problem = directoryProblem(presence);
  if (problem !== null) couldNotRun(`${rel} cannot be used: ${problem}.`);
  let names: string[];
  try {
    names = nodeFs.readdirSync(nodePath.join(root, rel)).sort();
  } catch (e) {
    return couldNotRun(`${rel} could not be read (${codeOf(e)}).`);
  }
  const threads: { name: string; text: string }[] = [];
  for (const name of names) {
    if (lensThreadNameLens(name) === null) continue;
    const fileRel = `${rel}/${name}`;
    const entry = rootChainPresence(root, fileRel, "entry");
    if (entry.kind === "absent") continue;
    if (entry.kind === "unreadable" || entry.kind === "link") couldNotRun(`${fileRel} cannot be used: ${entry.reason}.`);
    if (entry.kind === "outside") couldNotRun(`${fileRel} resolves outside the repository root, so it was not read.`);
    if (entry.entry.isSymbolicLink()) couldNotRun(`${fileRel} is a symbolic link, so it was not read.`);
    if (!entry.entry.isFile()) couldNotRun(`${fileRel} is not a regular file, so it was not read.`);
    let text: string | null;
    try {
      text = readRegularFileOrNull(nodePath.join(root, fileRel), NOTE_FILE_MAX_BYTES, fileRel);
    } catch (e) {
      couldNotRun(`${fileRel} could not be read (${(e as Error).message}).`);
    }
    if (text === null) couldNotRun(`${fileRel} vanished after it was seen.`);
    threads.push({ name, text });
  }
  return threads;
}

/** The one `not-done` line (D-07), which keeps the unsealed notes visible (D-28). */
function notDoneLine(task: string, folder: string, at: string, walk: NoteWalk): string {
  let line = `not-done ${task}: no sealed note in ${CONTEXT_REL}/${folder}/ since ${at}`;
  if (walk.unsealed.length > 0) {
    const named = walk.unsealed.slice(0, MAX_NAMED_NOTES).join(", ");
    const more = walk.unsealed.length - MAX_NAMED_NOTES;
    line += `; ${walk.unsealed.length} unsealed note(s) found: ${named}${more > 0 ? ` and ${more} more` : ""}`;
  }
  if (walk.others > 0) line += `; ${walk.others} other note(s) skipped`;
  return line;
}

/**
 * `done`: the task leaves the in-flight log here and nowhere else. Every read comes before the first move, so each
 * refusal and the `not-done` outcome leave claimed/TASK/ as it was. A subtask that already left claimed/TASK/ goes
 * straight to completeTask, which releases the claim when done/TASK.md exists, because an earlier run stopped between
 * the move and the release.
 */
function runDone(task: string): void {
  try {
    assertSafeQueueTask(task);
  } catch (e) {
    couldNotRun(`${(e as Error).message}.`);
  }
  const claimDirRel = `${QUEUE_CLAIMED_REL}/${task}`;
  const claimDir = rootChainPresence(root, claimDirRel, "directory");
  if (claimDir.kind === "absent") couldNotRun(`no claim directory at ${claimDirRel}/.`);
  const claimDirProblem = directoryProblem(claimDir);
  if (claimDirProblem !== null) couldNotRun(`${claimDirRel} cannot be used: ${claimDirProblem}.`);

  const claimRel = `${claimDirRel}/claim.md`;
  const claimText = recordTextOrNull(claimRel);
  if (claimText === null) couldNotRun(`${claimDirRel}/ holds no claim record.`);
  const record = claimRecordFields(claimText);
  if (record.kind === "tampered") {
    couldNotRun(`the claim record ${claimRel} is tampered: it has more than one at:, host:, session: or pid: line.`);
  }
  if (record.kind === "no-at") couldNotRun(`the claim record ${claimRel} has no at: value.`);
  if (Number.isNaN(Date.parse(record.at))) {
    couldNotRun(`the claim record ${claimRel} says at: ${record.at}, which is not a timestamp.`);
  }

  const subtaskText = recordTextOrNull(`${claimDirRel}/${task}.md`);
  if (subtaskText !== null) {
    const ref = subtaskRefFolder(subtaskText);
    if (ref.kind === "refused") couldNotRun(`${ref.reason}.`);
    const slot = lensAdapterSlot(record.agent);
    if (slot !== null) {
      // 47 D-28: a lens adapter's task completes on its lens thread, and on nothing else (D-16).
      const threads = lensThreads(ref.folder);
      const refusal = lensThreadRefusal({ task, slot, threads });
      if (refusal !== null) {
        // 47-21, IN-03: the full threads path, and the reason no thread completes the task.
        const threadsRel = `${CONTEXT_REL}/${ref.folder}/${CONTEXT_THREADS_SUBDIR}`;
        const line = `not-done ${task}: no lens thread completes it in ${threadsRel} (${refusal})`;
        process.stdout.write(`${printable(line)}\n`);
        process.exitCode = 1;
        return;
      }
    } else {
      const walk = noteWalk(ref.folder);
      if (!noteSinceClaim(record.at, walk.ats)) {
        process.stdout.write(`${printable(notDoneLine(task, ref.folder, record.at, walk))}\n`);
        process.exitCode = 1;
        return;
      }
    }
  }

  ensureQueueDirs();
  queueChange = `${task} may already have moved to done/; run done again to finish.`;
  const outcome = completeTask(queueRoot, task);
  if (outcome.kind === "refused") {
    queueChange = ""; // completeTask refuses only before it moves anything
    couldNotRun(`${outcome.reason}.`);
  }
  renderAfter(`${task} moved to done/ and its claim was released.`);
  process.stdout.write(`done ${printable(task)}\n`);
}

/** `now-running`: render the in-flight log from claimed/. */
function runNowRunning(): void {
  ensureQueueDirs();
  renderNowRunning(queueRoot);
  process.stdout.write(`rendered ${NOW_RUNNING_REL}\n`);
}

/**
 * Refuses a symbolic link directly under claimed/, so a planted link stops the command and is named, where sweepQueue on its
 * own would only pass over it (T-41-08). Each entry is asked of the root-chain owner before anything moves. An entry that
 * is no directory stays: the sweep skips it, and a stray file is no reason to stop.
 */
function refuseClaimLinks(): void {
  let names: readonly string[];
  try {
    names = nodeFs.readdirSync(nodePath.join(root, QUEUE_CLAIMED_REL));
  } catch (e) {
    couldNotRun(`${QUEUE_CLAIMED_REL} could not be read (${codeOf(e)}).`);
  }
  for (const name of names) {
    if (!isSafeQueueName(name)) continue;
    const rel = `${QUEUE_CLAIMED_REL}/${name}`;
    const presence = rootChainPresence(root, rel, "directory");
    if (presence.kind === "unreadable" || presence.kind === "link" || presence.kind === "outside") {
      couldNotRun(`${rel} cannot be used: ${directoryProblem(presence) as string}.`);
    }
  }
}

/**
 * `sweep`: the rules are all sweepQueue's. The config is read first and the entries of claimed/ are asked next, so a
 * config that cannot be read or a link stops this command before anything moves. sweepQueue moves tasks one at a time
 * and reports only at the end, so a throw from it can leave moves behind that this program cannot list; `queueChange`
 * says so before the call, and never that nothing changed.
 */
function runSweep(): void {
  const config = readQueueConfig();
  ensureQueueDirs();
  refuseClaimLinks();
  queueChange = "The sweep may have moved tasks before it stopped; run sweep again.";
  // This machine and the liveness probe (plan 49-03, D-08): the sweep acts only on a dead claim of this machine.
  const context = { host: hostId(nodeOs.hostname()), liveness: (pid: string) => pidLiveness(pid) };
  const swept = sweepQueue(queueRoot, config.stale_ttl_minutes * MINUTE_MS, context);
  const reclaimed = [...swept.reclaimed].sort();
  const released = [...swept.released].sort();
  const changes = [
    ...reclaimed.map((task) => `reclaimed ${task}`),
    ...released.map((task) => `released ${task} (already done)`),
  ];
  renderAfter(changes.length === 0 ? "" : `${changes.join(", ")}, and that stands.`);
  const lines = [
    `swept ${reclaimed.length}`,
    ...changes,
    ...[...swept.kept].sort().map((task) => `kept ${task} (pending/${task}.md already exists, so the claim stays)`),
    ...[...swept.left].sort().map((name) => `left ${name} (not a claim the sweep can judge)`),
    // Plan 49-03 (D-11): every claim the sweep left by its origin. No line names a host id (D-09).
    ...[...swept.dead].sort().map((task) => `dead ${task} (this machine; its process is gone)`),
    ...[...swept.live].sort().map((task) => `live ${task} (this machine; its process is still running; a named human decides)`),
    ...[...swept.foreign].sort().map((task) => `foreign ${task} (another machine; a named human decides)`),
    ...[...swept.unknown].sort().map((task) => `unknown ${task} (origin not recorded or not readable; a named human decides)`),
  ];
  for (const note of config.notes) if (note.startsWith("queue.stale_ttl_minutes ")) lines.push(`(${note})`);
  process.stdout.write(lines.map((line) => `${printable(line)}\n`).join(""));
}

/**
 * `release` (plan 49-03, D-12): the rules are all releaseClaim's. Run only on a named human's word. The claim directory
 * is asked of the root-chain owner first, so a link there stops the command before anything moves, and a missing one is
 * `not-claimed` with no queue directory created. `queueChange` says before the move that the task may already be back in
 * pending/, so a stop between the rename and the removal is never reported as no change. `--keep pending|claimed`
 * (plan 49-12, WR-11, D-26) names the copy of a `kept` claim a named human keeps; any other value is refused before
 * anything is read, and without it a kept claim changes nothing.
 */
function runRelease(task: string): void {
  const keepArg = flags.get("--keep");
  if (keepArg !== undefined && keepArg !== "pending" && keepArg !== "claimed") {
    couldNotRun(`--keep takes pending or claimed; it was given ${keepArg}. ${USAGE}.`);
  }
  const keep: ReleaseKeep | undefined = keepArg;
  try {
    assertSafeQueueTask(task);
  } catch (e) {
    couldNotRun(`${(e as Error).message}.`);
  }
  const claimDirRel = `${QUEUE_CLAIMED_REL}/${task}`;
  const claimDir = rootChainPresence(root, claimDirRel, "directory");
  if (claimDir.kind === "absent") {
    process.stdout.write(`not-claimed ${printable(task)}\n`);
    process.exitCode = 1;
    return;
  }
  const claimDirProblem = directoryProblem(claimDir);
  if (claimDirProblem !== null) couldNotRun(`${claimDirRel} cannot be used: ${claimDirProblem}.`);
  ensureQueueDirs();
  queueChange =
    keep === undefined
      ? `${task} may already have returned to pending/; run release again to finish.`
      : `${task} may already have returned to pending/; run release again with --keep ${keep} to finish.`;
  const outcome = releaseClaim(queueRoot, task, keep);
  if (outcome.kind === "not-claimed" || outcome.kind === "kept") {
    queueChange = ""; // both outcomes move nothing
    const line =
      outcome.kind === "kept"
        ? `kept ${task} (pending/${task}.md already exists, so the claim stays)`
        : `not-claimed ${task}`;
    process.stdout.write(`${printable(line)}\n`);
    process.exitCode = 1;
    return;
  }
  if (outcome.kind === "released") {
    renderAfter(`${task} returned to pending/ and its claim was released.`);
    process.stdout.write(`released ${printable(task)}\n`);
  } else if (outcome.kind === "released-kept-pending" || outcome.kind === "released-kept-claimed") {
    const kept = outcome.kind === "released-kept-pending" ? "pending" : "claimed";
    renderAfter(`${task} returned to pending/ (the ${kept} copy kept) and its claim was released.`);
    process.stdout.write(`released ${printable(task)} (kept the ${kept} copy)\n`);
  } else if (outcome.kind === "released-done") {
    renderAfter(`the claim of ${task} was released; ${task} is already in done/.`);
    process.stdout.write(`released ${printable(task)} (already done)\n`);
  } else {
    renderAfter(`the claim of ${task} was released; it held no subtask to return.`);
    process.stdout.write(`released ${printable(task)} (no subtask to return)\n`);
  }
}

/**
 * `adopt` (plan 49-11, CR-02, D-26): the rules are all adoptClaim's. Workflow 17 runs it before it re-spawns the agent of
 * a dead claim, and re-spawns only on `adopted`. The claim directory is asked of the root-chain owner first, as `release`
 * does, so a link there stops the command before anything is written, and a missing one is `not-adopted` with no queue
 * directory created. The origin is built as `claim` builds it, from this session's host program. There is no `--by`: the
 * adapter is the one the record names. `queueChange` is set before the call, so a stop inside the adoption is never
 * reported as no change.
 */
function runAdopt(task: string): void {
  try {
    assertSafeQueueTask(task);
  } catch (e) {
    couldNotRun(`${(e as Error).message}.`);
  }
  const claimDirRel = `${QUEUE_CLAIMED_REL}/${task}`;
  const claimDir = rootChainPresence(root, claimDirRel, "directory");
  if (claimDir.kind === "absent") {
    process.stdout.write(`not-adopted ${printable(task)}: ${ADOPT_REASONS.noClaim}\n`);
    process.exitCode = 1;
    return;
  }
  const claimDirProblem = directoryProblem(claimDir);
  if (claimDirProblem !== null) couldNotRun(`${claimDirRel} cannot be used: ${claimDirProblem}.`);
  ensureQueueDirs();
  queueChange =
    `the adoption of ${task} may have stopped half way; if ${claimDirRel}/${ADOPT_LOCK_NAME}/ is left, every sweep ` +
    "lists the claim as unknown for a named human.";
  let outcome: AdoptOutcome;
  try {
    const origin = claimOrigin(process.env.CLAUDE_PID, process.env.CLAUDE_CODE_SESSION_ID, nodeOs.hostname());
    const context = { host: hostId(nodeOs.hostname()), liveness: (pid: string) => pidLiveness(pid) };
    outcome = adoptClaim(queueRoot, task, origin, context);
  } catch (e) {
    couldNotRun(`${(e as Error).message}.`);
  }
  if (outcome.kind === "not-adopted") {
    queueChange = ""; // every refusal leaves the claim as it was and removes the lock it took
    process.stdout.write(`not-adopted ${printable(task)}: ${printable(outcome.reason)}\n`);
    process.exitCode = 1;
    return;
  }
  renderAfter(`${task} was adopted by this session for ${outcome.by} and stays claimed.`);
  process.stdout.write(`adopted ${printable(task)} by ${printable(outcome.by)}\n`);
}

/** `free`: the claimed/ count comes from disk on every call, and nothing is written. */
function runFree(): void {
  const config = readQueueConfig();
  const claimedDir = rootChainPresence(root, QUEUE_CLAIMED_REL, "directory");
  let claimed = 0;
  if (claimedDir.kind !== "absent") {
    const problem = directoryProblem(claimedDir);
    if (problem !== null) couldNotRun(`${QUEUE_CLAIMED_REL} cannot be used: ${problem}.`);
    try {
      claimed = claimedCount(queueRoot);
    } catch (e) {
      couldNotRun(`${QUEUE_CLAIMED_REL} could not be read (${codeOf(e)}).`);
    }
  }
  let line = `free ${freeSlots(config.wip_limit, claimed)}`;
  if (claimed > config.wip_limit) line += ` (${claimed} claimed, wip_limit ${config.wip_limit})`;
  for (const note of config.notes) if (note.startsWith("queue.wip_limit ")) line += ` (${note})`;
  process.stdout.write(`${printable(line)}\n`);
}

if (command === "claim") runClaim(positional[0] as string);
else if (command === "done") runDone(positional[0] as string);
else if (command === "sweep") runSweep();
else if (command === "release") runRelease(positional[0] as string);
else if (command === "adopt") runAdopt(positional[0] as string);
else if (command === "free") runFree();
else runNowRunning();
