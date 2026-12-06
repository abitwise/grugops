// claim.ts — the file-based task queue + the atomic work-claim primitive (CLAIM-01/02, SC-3).
//
// The concurrency net under the shared-context substrate. Each task is claimed exactly once, so
// within-task writing is normally single-writer — the partition that keeps context-io.ts's write
// path safe. There is NO central lock manager: the directory IS the state.
//
//   Queue layout (CLAIM-01):  .grugops/queue/{pending,claimed,done}/
//     pending/<task>.md       the two-line subtask file of Workflow 17 step 1: a `# subtask <task>` line
//                             and one `ref:` line naming its .grugops/context/ folder, which a
//                             re-queued subtask shares with the task it repeats
//     claimed/<task>/         the claim directory — its existence IS the claim (atomic mkdir)
//       claim.md              the "now-running" registry record: by / at / task, plus the optional
//                             agent / level lines (D-03) (frontmatter)
//     done/<task>.md          the completed subtask
//
//   claimTask (CLAIM-02): mkdirSync(claimed/<task>) is atomic create-or-fail on every platform
//     including NFS — preferred over O_EXCL, which is documented-unreliable on NFS. The FIRST
//     claimant's mkdir succeeds; a SECOND claimant's mkdir throws EEXIST = claim lost (returns
//     false — NOT an error). ANY other code (ENOENT parent-missing, EACCES) is a genuine failure
//     and is rethrown — a real error is never swallowed into a false "lost".
//
//   transition: pending→claimed→done by atomic rename of the subtask file (no daemon, no lock).
//     atomicRename does renameSync and, on the Windows MoveFileEx case (EPERM/EEXIST/EACCES),
//     unlinkSync(dst) then retries — the locked unlink-then-rename branch.
//
//   sweepStale (Task 2, DOGF-02 seed): an explicit generous-configurable wall-clock TTL reclaim of
//     a claim whose claim.md `at` is older than the TTL — NO pid/host liveness. A claim directory with
//     no usable record is judged by the directory's own modified time instead (WR-04).
//
//   The whole lifecycle (RUN-01, plan 41-01): claimPending takes a pending subtask into claimed/ in
//     one call, and completeTask moves it to done/ and removes claimed/<task>/. That removal is what
//     empties the in-flight log: a bare transition(claimed→done) moves only the subtask file and
//     leaves claim.md behind, so the render would keep a row for finished work.
//
//   The lens rule (47 D-28, 47-21 CR-01): lensThreadRefusal decides whether a lens thread completes a
//     task a lens adapter claimed. It has no claim-time bound, because note.js thread writes each lens
//     file once, and a bound would strand a lens task that a stale sweep returned and a new claim took.
//
//   The synthesis waits for its lenses (47-29, GAP-47-15-R10; plan 47-31, WR-06, WR-07; Workflow 19 Panel step 13):
//     the synthesis subtask carries the line `consult: synthesis`, read by subtaskConsultMark, and that mark is the
//     gate's key. A claim of a marked subtask by the base consultant adapter is refused, moving nothing, while another
//     subtask whose `ref:` folder is the same sits in pending/ without the mark, or sits in claimed/ under a lens
//     adapter. A pending one counts because its adapter is not known until it is claimed; a pending one with the mark is
//     another synthesis, so two never hold each other. A subtask with no mark, such as a routing or single-mode task, is
//     never held, and neither is a claim by any other adapter. A `consult:` line other than exactly `consult: synthesis`,
//     or a second one, is refused for every adapter, so a typo never turns the gate off. The refusal is its own outcome,
//     `waiting`. The scan fails closed (T-47-65, T-47-77) but only for that gated claim, and only on a file that could
//     belong to its folder: a sibling subtask file that is a link, is not a regular file or cannot be read, one whose
//     `ref:` lines are missing, include a bad one or name this folder beside another, and a claimed sibling of the
//     folder whose claim record cannot be read, hold the claim. Each is named by its own path in a clause of its own,
//     `<path> cannot be judged (<why>)`, ending `fix it before the synthesis is claimed` (`them` for two or more), placed
//     before the clause that names the open lens tasks, never as a lens task. A readable file whose every `ref:` line
//     names another valid folder is passed over.
//
//   NO RENDER HERE. The mutators do not call renderNowRunning. The program that calls them renders
//     after each one (D-02), so a failed render can be reported without denying a queue change that
//     stands.
//
//   EMBEDDED IN A HOST PROGRAM. scripts/generate-runnable-embeds.ts embeds this library, next to
//     scripts/context-io.ts, into a host runnable. That is why the task-name rule here is named
//     QUEUE_TASK_NAME_RE and assertSafeQueueTask: the generator refuses one name with two targets, and
//     it refuses a closure that reaches a non-`node:` import, so the rule cannot be imported from
//     context-io.ts. A test binds the two patterns. It is also why renderNowRunning takes its root
//     from the caller: DEFAULT_QUEUE_ROOT is an import.meta.dirname path, and only the kit CLI below
//     may reach it.
//
// CRITICAL naming distinction: the queue CLAIM here (hard work-ownership via atomic mkdir) is
// DIFFERENT from the `claim` note-KIND in context-io.ts (a soft, unverified assertion). They never
// share a code path. claim.md (this file, the now-running registry) is NOT a `kind: claim` note.
//
// Build model (D-13): node:fs + node:path ONLY — ZERO host runtime deps. Authored in TypeScript,
// compiled with `tsc` to a committed scripts/claim.js that host machines and CI run with bare Node;
// the freshness.ts build-output gate (OUTPUT_DIRS includes scripts/) proves the committed .js is a
// faithful build of this .ts.
//
// Voice: CLEAR PROFESSIONAL VOICE throughout (CLAUDE.md hard rule — this coordinates work ownership,
// a safety + trace surface, never caveman voice).
//
// Path-traversal mitigation (ASVS V12, T-20-04): the task name is validated against a strict
// allowlist (^[A-Za-z0-9._-]+$, rejecting `.` / `..` / separators / absolute paths) before it is
// joined under the queue root. The queue root itself is a fixed literal (.grugops/queue) in
// production; tests pass an explicit temp root. The queue root is never derived from argv / env / a
// queue file's content as an absolute path.

import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  renameSync,
  unlinkSync,
  rmSync,
  lstatSync,
  type Stats,
} from "node:fs";
import { join } from "node:path";
import { isEntrypoint } from "./is-entry.js";
import { randomUUID } from "node:crypto";
import {
  CONSULT_ADAPTER_PREFIX,
  CONSULT_DYNAMIC_SLOT,
  CONSULT_ROLE_STEM,
  lensAdapterSlot,
  lensThreadFileName,
  lensThreadNameLens,
  parseLensThread,
} from "./consult-model.js";

// ── Fixed queue root (production). Tests pass an explicit root. ──────────────────────────────────
const ROOT = join(import.meta.dirname, "..");
const DEFAULT_QUEUE_ROOT = join(ROOT, ".grugops", "queue");

// The three queue stages, used both as the on-disk layout and as the legal transition endpoints.
export const QUEUE_STAGES = ["pending", "claimed", "done"] as const;
export type QueueStage = (typeof QUEUE_STAGES)[number];

// ── Task-name allowlist (path-traversal mitigation, T-20-04) ─────────────────────────────────────
export const QUEUE_TASK_NAME_RE = /^[A-Za-z0-9._-]+$/;
function isSafeQueueName(name: string): boolean {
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

// ── queueEntry / readClaimRecord: ask what is there before anything opens it (T-41-03). ──────────
// An lstat, so a link is reported as a link and never followed. Nothing there is null: ENOENT, and
// ENOTDIR for a path under a regular file, which is what `claimed/.gitkeep/claim.md` gives. Every
// other failure is rethrown, because a failed look must never read as "nothing there".
function queueEntry(path: string): Stats | null {
  try {
    return lstatSync(path);
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "ENOTDIR") return null;
    throw e;
  }
}

// The text of a claim record, or null when nothing is there or the entry is not a regular file. A
// FIFO must never be opened, because a read of one blocks until a writer comes, and a link names a
// file outside the queue.
function readClaimRecord(path: string): string | null {
  const entry = queueEntry(path);
  if (entry === null || !entry.isFile()) return null;
  return readFileSync(path, "utf8");
}

// The text of a pending subtask, or null when the winner of a claim race moved it away between the look and the read
// (WR-05). Only a vanished file is null; every other failure is rethrown.
function pendingTextOrNull(path: string): string | null {
  try {
    return readClaimRecord(path);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

// ── atomicRename: rename src → dst; on the Windows MoveFileEx case, unlink dst then retry. ───────
// POSIX renameSync atomically replaces an existing destination. Windows (MoveFileEx) is not atomic
// and fails with EPERM/EEXIST/EACCES when the destination already exists — the unlink-then-rename
// branch handles that. Any other error is rethrown.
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

// ── claimTask: atomic mkdir claim (CLAIM-02). First claimant wins; EEXIST = claim lost (false). ──
// On success, writes the now-running registry record claimed/<task>/claim.md (by / at / task, with
// `fields` after `by`) and returns true. On EEXIST returns false (claim lost — NOT an error). On ANY other code (ENOENT
// parent-missing, EACCES, ...) rethrows — a real failure is never swallowed into a false "lost".
export type ClaimFields = { readonly agent?: string; readonly level?: string };

export function claimTask(
  queueRoot: string,
  task: string,
  by: string,
  fields: ClaimFields = {},
): boolean {
  return takeClaim(queueRoot, task, by, fields) !== null;
}

// The claim itself: the `at` written to the record, or null when the claim is lost.
function takeClaim(
  queueRoot: string,
  task: string,
  by: string,
  fields: ClaimFields,
): string | null {
  assertSafeQueueTask(task);
  // Field-injection guard (CR-02): `by` is written raw into claim.md frontmatter. A newline would
  // smuggle a forged `at:` line ahead of the real one, and sweepStale's first-match regex would
  // then read the forged timestamp — making a stale claim un-sweepable forever (queue-lock DoS).
  // Reject any `by`, `agent` or `level` carrying a CR or LF before writing the record: all three are
  // written raw, ahead of `at:`.
  for (const [name, value] of [["by", by], ["agent", fields.agent], ["level", fields.level]]) {
    if (value !== undefined && /[\r\n]/.test(value)) {
      throw new Error(
        `claim: invalid "${name}" — must be single-line (no embedded newline): ${JSON.stringify(value)}`,
      );
    }
  }
  const claimDir = join(queueRoot, "claimed", task);
  try {
    mkdirSync(claimDir); // atomic create-or-fail (NOT recursive — a missing claimed/ parent is a real ENOENT)
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "EEXIST") return null; // claim lost — another claimant already owns this task
    throw e; // ENOENT (claimed/ parent missing) / EACCES / ... are genuine failures
  }
  // Won the claim: record the now-running registry entry for the stale sweep. ISO-8601 `at`.
  const at = new Date().toISOString();
  const agent = fields.agent === undefined ? "" : `agent: ${fields.agent}\n`;
  const level = fields.level === undefined ? "" : `level: ${fields.level}\n`;
  try {
    writeFileSync(
      join(claimDir, "claim.md"),
      `---\nby: ${by}\n${agent}${level}at: ${at}\ntask: ${task}\n---\n`,
      "utf8",
    );
  } catch (e) {
    // Give the slot back now: a directory with no record would hold it until the sweep's TTL passes.
    rmSync(claimDir, { recursive: true, force: true });
    throw e;
  }
  return at;
}

// ── claimOwnerRefusal: who may own a claim (D-13, T-41-04). ─────────────────────────────────────
// The Orchestrator claims only in the name of the adapter it starts, never as itself. A reason is
// returned for an empty name, a name outside the task-name allowlist, and a name whose stem is
// `orchestrator`. This is an instruction backstop, not a boundary: an agent can edit files.
export function claimOwnerRefusal(by: string): string | null {
  if (by === "") return "the claim owner is empty; name the adapter that runs the task";
  if (!isSafeQueueName(by)) {
    return `the claim owner ${JSON.stringify(by)} is not a plain name (^[A-Za-z0-9._-]+$)`;
  }
  if (by.toLowerCase().replace(/^grugops-/, "") === "orchestrator") {
    return `the Orchestrator never owns a claim; claim in the name of the adapter it starts, not ${by}`;
  }
  return null;
}

// The closed set of engineer levels a claim may name. A binding case keeps it equal to the LEVELS
// rows of scripts/model-tiers.ts; it is not imported, because a host program embeds this library.
export const CLAIM_LEVELS = ["junior", "mid", "senior"] as const;

// ── claimPending: claim a pending subtask and move it into the claim directory (RUN-01, D-04). ──
// The claim directory comes first, on purpose. A check of the pending file first would turn a lost
// race into a refusal, because the winner has already moved that file. So a second claimant meets
// EEXIST and reads `lost`, and only the claimant that won the directory can find the subtask missing,
// in which case it removes its own directory and refuses. A real failure is a refusal, never a false
// `lost` (D-08).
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
    at = takeClaim(queueRoot, task, by, { agent: by, level });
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

// ── openLensSiblings: what the marked synthesis claim waits for (47-29, GAP-47-15-R10; 47-31, WR-06, WR-07). ──
// Runs only for a subtask marked `consult: synthesis` claimed by the base consultant adapter. Two lists, each in
// code-unit order. `open` holds every other subtask whose one `ref:` folder is `folder`, as `<task> (<stage>)`: each
// one in pending/ that is not itself marked (a marked one is another synthesis, never a lens task), and each one in
// claimed/ whose claim record names a lens adapter in `agent` (or, in an old record, `by`). A claimed/ entry that is not
// a directory, or a claim directory with no subtask in it, holds no subtask and is passed over.
//
// FAIL CLOSED, SCOPED (T-47-65, T-47-77, WR-07). `unjudged` holds each sibling file the scan cannot judge and that could
// belong to `folder`, as `<path> cannot be judged (<why>)`, the path from the queue root: a subtask file that is a
// symbolic link, is not a regular file or cannot be read; one whose `ref:` lines are missing, include a bad line or
// name `folder` beside another line; and, for a claimed sibling of this folder, `claimed/<task>/claim.md` when the
// claim record is absent, not a regular file, unreadable, tampered or has no `at`, because its adapter cannot be known.
// A readable regular file with at least one `ref:` line, every one naming a valid folder other than `folder`, cannot
// belong here and is passed over, so a broken subtask of another consult never holds this one. A damaged or planted
// file of this folder never opens the gate by failing to parse. The scan reads and never writes; a listing of pending/
// or claimed/ that fails is thrown to the caller, which refuses the claim.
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

// What a sibling subtask file says about `folder` (T-47-65, T-47-77): null when nothing is there; its one folder and
// whether it is marked; `elsewhere` when every one of its `ref:` lines names a valid folder other than `folder`; or why
// it cannot be judged.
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

// ── completeTask: move the subtask to done/ and release the claim (RUN-01, Pitfall 1). ──────────
// When the subtask is no longer in claimed/<task>/ but done/<task>.md exists, an earlier run stopped
// between the rename and the removal: finish it by releasing the claim. A subtask in both places, or
// in neither, is refused and nothing moves.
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

// ── transition: move the subtask file between stages by atomic rename (CLAIM-01). ───────────────
// pending/<task>.md → claimed/<task>/<task>.md → done/<task>.md. The directory IS the state; there
// is no central lock manager. The claim directory (claimed/<task>/) must already exist (claimTask
// created it) when moving INTO claimed.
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

// The on-disk path of a subtask file at a given stage. In claimed/ the subtask lives INSIDE the
// claim directory (claimed/<task>/<task>.md) alongside claim.md; in pending/ and done/ it is a flat
// file (pending/<task>.md, done/<task>.md).
function stagePath(queueRoot: string, task: string, stage: QueueStage): string {
  return stage === "claimed"
    ? join(queueRoot, "claimed", task, `${task}.md`)
    : join(queueRoot, stage, `${task}.md`);
}

// ── sweepStale: explicit generous-TTL wall-clock stale-claim reclaim (CLAIM-02, DOGF-02 seed). ──
//
// Reads every claimed/<task>/claim.md, and when `now - Date.parse(at) > ttlMs` it RECLAIMS the task:
// the subtask file (claimed/<task>/<task>.md, if present) is returned to pending/<task>.md by atomic
// rename, then the claim directory is released (rmSync recursive). Returns the list of reclaimed task
// names (DOGF-02 asserts a stale claim is reclaimed). A fresh claim (within the TTL) is left
// untouched — the sweep is conservative, so it has a real no-op path too (no-fabrication).
//
// A DIRECTORY WITH NO USABLE RECORD (WR-04): a record that is absent, a link, a FIFO or any other
// non-regular file, one with no `at`, or one whose `at` does not parse gives no time to judge. Such a
// directory holds a slot, so it is judged by its own modified time with the same `<=`: inside the TTL
// it stays, and past it the directory is reclaimed. The age is taken from the unrounded `mtimeMs`. A
// tampered record is reclaimed at any age. A claimed entry that is not a directory stays where it is.
//
// A NEWER PENDING FILE ALWAYS STANDS (WR-07). When pending/<task>.md already exists, a stale claim's
// subtask is not moved onto it, because a rename would replace it. Nothing moves for that task: the
// claim directory and its subtask stay, the task is not counted as reclaimed, and it is pushed onto
// `kept` so the caller can name it. A human decides which copy is right.
//
// WALL-CLOCK TTL ONLY — this deliberately reads NO pid/host or any liveness signal. pid/host liveness
// is rejected as not portable cross-machine / on NFS (heartbeat/advisory-lease liveness is deferred
// to v2.x, PAR-05). The TTL VALUE is supplied by the CALLER — a config dial wiring it is a LATER
// phase (Phase 22/25); Phase 20 ships the RULE, not the dial. The default must be GENEROUS — it must
// EXCEED a real agent turn — and is explicitly NOT DeLM's 300 s. `now` is injectable for deterministic
// testing; production passes the real clock.
export function sweepStale(
  queueRoot: string,
  ttlMs: number,
  now: number = Date.now(),
  kept: string[] = [],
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
    // Defense-in-depth (CR-02): the design writes EXACTLY ONE `at:` line. More than one is a
    // tampered/malformed record (the on-disk signature of a `by`-injection that smuggled a forged
    // `at:`). Do NOT trust the first match — treat the claim as compromised and reclaim it, rather
    // than leaving it un-sweepable forever.
    const claim = claimStateOf(claimDir);
    if (claim.kind !== "tampered") {
      const since = claim.kind === "usable" ? claim.atMs : entry.mtimeMs;
      if (now - since <= ttlMs) continue; // fresh (within TTL) → leave it alone
    }
    // Reclaim: stale-by-TTL OR tampered (multi-`at`). Return the subtask to pending/ (atomic
    // rename) BEFORE releasing the claim dir, then remove the claim directory. Wall-clock only —
    // no liveness probe.
    const subtask = join(claimDir, `${task}.md`);
    if (queueEntry(subtask) !== null) {
      const pending = stagePath(queueRoot, task, "pending");
      if (queueEntry(pending) !== null) {
        kept.push(task); // a newer pending file stands (WR-07)
        continue;
      }
      atomicRename(subtask, pending);
    }
    rmSync(claimDir, { recursive: true, force: true });
    reclaimed.push(task);
  }
  return reclaimed;
}

// ── sweepQueue: release what finished, then reclaim what went stale. ────────────────────────────
// A claim directory whose subtask has left it and sits in done/ is finished work, whatever its age
// and whatever its record, which is not read here: an earlier run stopped between the rename and the
// removal. It is released and reported apart from a reclaim, because a release returns nothing to
// pending/. A claimed entry that is not a directory stays where it is, as sweepStale leaves it, and
// is named on `left` with every name that is not a safe queue name, so a human can remove it (WR-11).
// `kept` names each stale claim sweepStale left because its subtask already sits in pending/ (WR-07).
export function sweepQueue(
  queueRoot: string,
  ttlMs: number,
  now: number = Date.now(),
): { released: string[]; reclaimed: string[]; kept: string[]; left: string[] } {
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
  const kept: string[] = [];
  const reclaimed = sweepStale(queueRoot, ttlMs, now, kept);
  const left: string[] = [];
  if (queueEntry(claimedDir) !== null) {
    for (const name of claimedEntryNames(queueRoot)) {
      if (!isSafeQueueName(name) || queueEntry(join(claimedDir, name))?.isDirectory() !== true) left.push(name);
    }
  }
  return { released, reclaimed, kept, left: left.sort() };
}

// ── claimedEntryNames / claimedCount / freeSlots: what the width cap sees (RUN-02). ─────────────
// Names every entry in claimed/ except a keeper: a name that starts with `.` and is a regular file,
// such as git's `.gitkeep`. That is the keeper rule of claimedQueueRefusal in install/install.ts.
// Anything else is named, link and stray file included: over-counting can never over-spawn. It throws
// when the directory cannot be read; a host program asks the root-chain owner first. The count and
// the render both start from this one listing, so `free` and the in-flight log agree on every entry but
// a tampered record, which is counted and shows no row (WR-04).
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

// ── parseQueueConfig: read the `queue` dial from the text of factory.config.json (RUN-02). ──────
// A value counts only as a positive safe integer. Anything else falls back to QUEUE_DEFAULTS and adds
// a note, so a caller can say which value it did not use. It never throws on content: the config file
// is user content and may be malformed. `text` is null when there is no file. A binding case keeps
// QUEUE_DEFAULTS equal to the seed config.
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

// ── subtaskRefFolder: the context folder a subtask names (T-41-16). ─────────────────────────────
// A subtask carries exactly one `ref:` line, and every `ref:` line is counted: a good line beside a
// bad one is refused, as a second `at:` line is. Its folder is one segment under .grugops/context/,
// inside the task-name allowlist, so the value can be joined under the context root.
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

// The one folder under .grugops/context/ that a single `ref:` line names, inside the task-name allowlist, or null.
function refLineFolder(line: string): string | null {
  const folder = /^ref: \.grugops\/context\/([A-Za-z0-9._-]+)\/?$/.exec(line)?.[1];
  return folder === undefined || !isSafeQueueName(folder) ? null : folder;
}

// ── subtaskConsultMark: is this subtask the consult synthesis (47-31, WR-06, Workflow 19 Panel step 13)? ──────────
// The synthesis subtask carries a third line, exactly `consult: synthesis`. Every `consult:` line is counted, as every
// `ref:` line is: none is unmarked, one exact line is marked, and a second line or any other spelling is refused, so a
// typo never turns the synthesis gate off by reading as unmarked. No flag and no environment variable sets the mark.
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

// ── noteSinceClaim: was a note written since the claim (D-07)? ──────────────────────────────────
// The boundary is inclusive: a note at the claim's own instant counts. An unparseable note `at` is
// ignored, because NaN compares false, and an unparseable claim `at` gives false.
export function noteSinceClaim(claimAt: string, noteAts: readonly string[]): boolean {
  const claimed = Date.parse(claimAt);
  if (Number.isNaN(claimed)) return false;
  return noteAts.some((noteAt) => Date.parse(noteAt) >= claimed);
}

// ── lensThreadRefusal: does a lens answer complete this task (47 D-28, 47-21 CR-01)? ─────────────
// The completion rule of a task a lens adapter claimed. A lens answer never becomes a sealed note
// (47 D-16), so such a task completes on its thread in the folder's local tier instead. A thread
// completes the task when its file name is `consultant-<lens>.md` for the lens it carries, it parses,
// and its `task` is this task. A fixed-lens adapter (`slot` not `dynamic`) needs its own lens's
// thread; the dynamic adapter accepts any lens.
//
// No claim-time bound (47-21, CR-01). Unlike noteSinceClaim, the thread's `at` is not compared with
// the claim's `at`. `note.js thread` creates each lens file once per folder and never replaces it, so
// once a stale sweep had returned a claimed lens task to pending/ and a new claim had stamped a later
// `at`, the lens could write no newer thread and the task could never finish. A thread that names this
// task in its own lens file can only be that lens's answer for this task or a hand-written file, and a
// hand-written thread is the residual AR-47-08 already accepts.
//
// Returns null when a thread completes the task, and otherwise one short reason for the `not-done`
// line, in this order: the claiming lens's file names another task; a thread file cannot be read as a
// lens thread; a thread file's name disagrees with its lens line; no thread for the lens (for
// `dynamic`, none naming this task). Pure: the caller reads the files.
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

// ── atomicWrite: write a unique temp sibling, then rename onto the final path. ──────────────────
// Cloned from context-io.ts atomicWrite (l.622-647). POSIX renameSync atomically replaces; Windows
// (MoveFileEx) is not atomic and fails EPERM/EEXIST/EACCES when the destination exists — the
// unlink-then-rename branch handles that. now-running.md is a derived artifact regenerated wholesale,
// so the Windows branch may fire on regen. More than one process writes it: agents running `done` in
// parallel each render, and the rename that lands last wins even when its listing is older, so the log
// can lag the disk until the next render; the `claimed/` count read from disk stays the truth
// (Workflow 17). On any other error the temp is cleaned up and the error rethrown (a broken write never
// leaves a half-file as the "render").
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

// ── cell(): escape free-text before it enters a pipe-delimited markdown table cell. ─────────────
// Cloned from context-io.ts cell() (l.884-888): backslash first, then pipe, then flatten newlines.
function cell(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

// ── claimRecordFields: the one reading of a claim record (T-41-02). ─────────────────────────────
// Exactly one `at:` line is written; more than one is `tampered`, the on-disk signature of an
// injection that smuggled a forged `at:`. A record with no `at` value is `no-at`. An absent `by`,
// `agent` or `level` line reads as the empty string, so an old record stays valid (D-03). A value
// stops at its own line: an empty `by:` must not take the next line as its value.
export type ClaimRecordFields =
  | { kind: "record"; by: string; agent: string; level: string; at: string }
  | { kind: "tampered" }
  | { kind: "no-at" };

export function claimRecordFields(text: string): ClaimRecordFields {
  if ((text.match(/^at:/gm) ?? []).length > 1) return { kind: "tampered" };
  const value = (key: string): string =>
    new RegExp(`^${key}:[ \\t]*(.*)$`, "m").exec(text)?.[1].trim() ?? "";
  const at = value("at");
  if (at === "") return { kind: "no-at" };
  return { kind: "record", by: value("by"), agent: value("agent"), level: value("level"), at };
}

// ── claimStateOf: what a claim directory's record gives the sweep and the render (WR-04). ───────
// `usable` is a record whose `at` parses, so it has a place on the timeline. `tampered` is the
// T-23-01 signature. `unusable` is everything else: no record, a link, a FIFO or any other non-regular
// file, a record with no `at`, and an `at` that does not parse. readClaimRecord stays the only reader.
type ClaimState =
  | { kind: "usable"; by: string; agent: string; level: string; at: string; atMs: number }
  | { kind: "tampered" }
  | { kind: "unusable" };

function claimStateOf(claimDir: string): ClaimState {
  const text = readClaimRecord(join(claimDir, "claim.md"));
  if (text === null) return { kind: "unusable" };
  const record = claimRecordFields(text);
  if (record.kind === "tampered") return { kind: "tampered" };
  if (record.kind === "no-at") return { kind: "unusable" };
  const atMs = Date.parse(record.at);
  if (Number.isNaN(atMs)) return { kind: "unusable" };
  return { kind: "usable", by: record.by, agent: record.agent, level: record.level, at: record.at, atMs };
}

// The `since` of a row that has no time to show.
const UNKNOWN_SINCE = "unknown";

// A single now-running row: a usable claim record's fields, or a bare name with UNKNOWN_SINCE.
interface NowRunningRow {
  task: string;
  by: string;
  agent: string;
  level: string;
  at: string;
}

// ── renderNowRunning: derive .grugops/queue/now-running.md from the claim registry (D-14). ──────
//
// Lists claimed/ through claimedEntryNames and emits a deterministic, GENERATED-headered markdown table
// (task, by, agent, level, since), sorted by `at` then `task` with every `unknown` row last, with a
// single trailing newline — byte-reproducible (running twice over the same registry produces identical
// bytes; it carries no wall-clock of its own).
// An empty/absent claimed/ yields a header-only render (vacuous, no crash). This is the human-facing
// "what is running" view and the SC2 width-evidence source.
//
// EVERY ENTRY THE COUNT SEES HAS A ROW (WR-04), but for a tampered record. A safe-named directory with
// a usable record keeps its fields. Anything else shows only its name, with empty `by`, `agent` and
// `level` and a `since` of `unknown`: a directory with no usable record, a stray file, a link, and a
// name outside the allowlist. An unsafe name is never joined into a path, and an entry that is not a
// directory is never read through. No field of an unusable record reaches the table.
//
// SECURITY CARVE-OUT (T-23-01, V5 — load-bearing): the parse is claimStateOf, the same reading
// sweepStale uses. A claim.md is written with EXACTLY ONE `at:`
// line; MORE than one is a tampered/malformed record (the on-disk signature of a `by`-injection that
// smuggled a forged `at:`). A tampered record is NEVER emitted as a trusted row — it is skipped, never
// trusted on the first (or second) match. There is deliberately NO permissive multi-match frontmatter
// parser here: a forged second `at:` line is a queue-lock DoS, and trusting it would let a tampered
// claim masquerade as a running row.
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

// ── CLI entrypoint (only when run directly, never on import) ─────────────────────────────────────
// import.meta.url === the executed file's URL when run via `node claim.js ...`. The freshness gate
// and the package.json script invoke `node scripts/claim.js now-running [queueRoot]`.
const isMain = isEntrypoint(import.meta.url);

if (isMain) {
  const [cmd, ...rest] = process.argv.slice(2);
  try {
    if (cmd === "now-running") {
      const queueRoot = rest[0]; // optional explicit root (tests / the gate pass a temp root)
      renderNowRunning(queueRoot ?? DEFAULT_QUEUE_ROOT);
      console.log("rendered .grugops/queue/now-running.md from the claim registry.");
      process.exit(0);
    } else {
      console.error("usage: claim.js now-running [queueRoot]");
      process.exit(1);
    }
  } catch (e) {
    console.error(`claim: ${(e as Error).message}`);
    process.exit(1);
  }
}
