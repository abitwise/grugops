// claim.ts — the file-based task queue + the atomic work-claim primitive (CLAIM-01/02, SC-3).
//
// The concurrency net under the shared-context substrate. Each task is claimed exactly once, so
// within-task writing is normally single-writer — the partition that keeps context-io.ts's write
// path safe. There is NO central lock manager: the directory IS the state.
//
//   Queue layout (CLAIM-01):  .grugops/queue/{pending,claimed,done}/
//     pending/<task>.md       the subtask file of Workflow 17 step 1. The Orchestrator writes it with a
//                             `# subtask <task>` line and one `ref:` line naming its .grugops/context/
//                             folder, which a re-queued subtask shares with the task it repeats; a consult
//                             synthesis subtask has one more line, `consult: synthesis`. claim.js adds one
//                             `returned: <ISO-8601 time>` line when it returns the subtask (plan 49-12)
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
//   sweepStale (Task 2, DOGF-02 seed; plan 49-03, D-08, D-11): reads each claim's origin first, and acts
//     only on a dead claim from this machine, reclaiming it once its claim.md `at` is older than the
//     configurable TTL. A dead claim whose record has no usable `at` is judged by the directory's own
//     modified time instead (WR-04). A claim from another machine, from a process still running, or
//     with no readable origin is reported and left for a named human, at any age.
//
//   releaseClaim (plan 49-03, D-12) returns one claim to pending/ on a named human's word, whatever its
//     origin, and never reads the record; a pending/<task>.md that already exists stands (WR-07) unless the
//     human chooses which copy to keep (`keep`, plan 49-12, WR-11).
//
//   adoptClaim (plan 49-11, CR-02, D-26) gives a dead claim a living holder before its agent is re-spawned: under the
//     lock claimed/<task>/adopting/ (ADOPT_LOCK_NAME), which sweepStale takes too, it reads the record again and, only
//     for a claim that is `dead` then, rewrites the origin lines and `at` for the adopting session.
//
//   The origin of a claim (plan 49-03, D-08, D-09): claim.md records `host:` (hostId, a short hash of
//     the hostname, never the hostname), `session:` and `pid:`. They name the session that holds the claim now: the one
//     that took it, or the one that adopted it since (plan 49-11). The program that calls claimPending or adoptClaim
//     reads those from its host and passes them in, through claimOrigin; nothing here reads the
//     environment or the hostname.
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
import { mkdirSync, writeFileSync, readFileSync, readdirSync, renameSync, unlinkSync, rmSync, rmdirSync, lstatSync, } from "node:fs";
import { join } from "node:path";
import { isEntrypoint } from "./is-entry.js";
import { createHash, randomUUID } from "node:crypto";
import { CONSULT_ADAPTER_PREFIX, CONSULT_DYNAMIC_SLOT, CONSULT_ROLE_STEM, lensAdapterSlot, lensThreadFileName, lensThreadNameLens, parseLensThread, } from "./consult-model.js";
// ── Fixed queue root (production). Tests pass an explicit root. ──────────────────────────────────
const ROOT = join(import.meta.dirname, "..");
const DEFAULT_QUEUE_ROOT = join(ROOT, ".grugops", "queue");
// The three queue stages, used both as the on-disk layout and as the legal transition endpoints.
export const QUEUE_STAGES = ["pending", "claimed", "done"];
// ── Task-name allowlist (path-traversal mitigation, T-20-04) ─────────────────────────────────────
export const QUEUE_TASK_NAME_RE = /^[A-Za-z0-9._-]+$/;
// Exported for scripts/recover-model.ts (plan 49-04, RECOV-02, T-49-18): a salvage branch name holds a task id, and
// the queue's one name rule decides it.
export function isSafeQueueName(name) {
    // Reject empty, `.`/`..`, path separators, absolute paths, and anything outside the allowlist.
    return QUEUE_TASK_NAME_RE.test(name) && name !== "." && name !== "..";
}
function assertSafeQueueTask(task) {
    if (!isSafeQueueName(task)) {
        throw new Error(`claim: invalid task name "${task}" — must match ^[A-Za-z0-9._-]+$ ` +
            "(no path separators, no .., no absolute paths)");
    }
}
// ── queueEntry / readClaimRecord: ask what is there before anything opens it (T-41-03). ──────────
// An lstat, so a link is reported as a link and never followed. Nothing there is null: ENOENT, and
// ENOTDIR for a path under a regular file, which is what `claimed/.gitkeep/claim.md` gives. Every
// other failure is rethrown, because a failed look must never read as "nothing there".
function queueEntry(path) {
    try {
        return lstatSync(path);
    }
    catch (e) {
        const code = e.code;
        if (code === "ENOENT" || code === "ENOTDIR")
            return null;
        throw e;
    }
}
// The text of a claim record, or null when nothing is there or the entry is not a regular file. A
// FIFO must never be opened, because a read of one blocks until a writer comes, and a link names a
// file outside the queue.
function readClaimRecord(path) {
    const entry = queueEntry(path);
    if (entry === null || !entry.isFile())
        return null;
    return readFileSync(path, "utf8");
}
// The text of a pending subtask, or null when the winner of a claim race moved it away between the look and the read
// (WR-05). Only a vanished file is null; every other failure is rethrown.
function pendingTextOrNull(path) {
    try {
        return readClaimRecord(path);
    }
    catch (e) {
        if (e.code === "ENOENT")
            return null;
        throw e;
    }
}
// ── atomicRename: rename src → dst; on the Windows MoveFileEx case, unlink dst then retry. ───────
// POSIX renameSync atomically replaces an existing destination. Windows (MoveFileEx) is not atomic
// and fails with EPERM/EEXIST/EACCES when the destination already exists — the unlink-then-rename
// branch handles that. Any other error is rethrown.
function atomicRename(src, dst) {
    try {
        renameSync(src, dst);
    }
    catch (e) {
        const code = e.code;
        if (code === "EPERM" || code === "EEXIST" || code === "EACCES") {
            // Windows branch: remove the destination, then retry the rename.
            try {
                unlinkSync(dst);
            }
            catch {
                /* not-present is fine */
            }
            renameSync(src, dst);
        }
        else {
            throw e;
        }
    }
}
/** The literal a session or pid outside its grammar is recorded as. */
export const ORIGIN_UNKNOWN = "unknown";
const HOST_ID_RE = /^[0-9a-f]{16}$/;
const SESSION_RE = /^[A-Za-z0-9._:-]{1,128}$/;
const PID_RE = /^[1-9][0-9]{0,9}$/;
const PID_MAX = 2_147_483_647;
// The machine a claim came from, as the first 16 hex characters of sha256 over a fixed prefix, a NUL
// byte and the hostname (D-09). The queue is committed, so the hostname itself never enters it; the
// prefix keeps the hash specific to this use. Two machines with the same hostname share an id (T-49-34).
export function hostId(hostname) {
    return createHash("sha256").update(`grugops-host-v1\0${hostname}`).digest("hex").slice(0, 16);
}
/** True when `raw` is a pid in the recorded grammar: a decimal from 1 to 2147483647. */
function isRecordablePid(raw) {
    return PID_RE.test(raw) && Number(raw) <= PID_MAX;
}
// The three origin values a claim records, from the raw values the caller read: the pid from the host
// program's own variable, the session id from the host's session variable, and the hostname.
export function claimOrigin(pidRaw, sessionRaw, hostname) {
    return {
        host: hostId(hostname),
        session: sessionRaw !== undefined && SESSION_RE.test(sessionRaw) ? sessionRaw : ORIGIN_UNKNOWN,
        pid: pidRaw !== undefined && isRecordablePid(pidRaw) ? pidRaw : ORIGIN_UNKNOWN,
    };
}
export function pidLiveness(pid, probe = (p) => {
    process.kill(p, 0);
}) {
    if (!isRecordablePid(pid))
        return "unknown";
    try {
        probe(Number(pid));
        return "alive";
    }
    catch (e) {
        const code = e.code;
        if (code === "EPERM")
            return "alive";
        if (code === "ESRCH")
            return "gone";
        return "unknown";
    }
}
export function classifyClaimOrigin(fields, thisHost, liveness) {
    if (fields === null || fields.kind !== "record")
        return "unknown";
    if (!HOST_ID_RE.test(fields.host))
        return "unknown";
    if (fields.host !== thisHost)
        return "foreign";
    if (!isRecordablePid(fields.pid))
        return "unknown";
    const alive = liveness(fields.pid);
    if (alive === "alive")
        return "live";
    if (alive === "gone")
        return "dead";
    return "unknown";
}
export function claimTask(queueRoot, task, by, fields = {}) {
    return takeClaim(queueRoot, task, by, fields) !== null;
}
// The claim itself: the `at` written to the record, or null when the claim is lost.
function takeClaim(queueRoot, task, by, fields) {
    assertSafeQueueTask(task);
    // The record is built before the claim directory, so a value the guard refuses leaves no directory behind.
    const at = new Date().toISOString();
    const record = claimRecordText(task, by, at, fields);
    const claimDir = join(queueRoot, "claimed", task);
    try {
        mkdirSync(claimDir); // atomic create-or-fail (NOT recursive — a missing claimed/ parent is a real ENOENT)
    }
    catch (e) {
        const code = e.code;
        if (code === "EEXIST")
            return null; // claim lost — another claimant already owns this task
        throw e; // ENOENT (claimed/ parent missing) / EACCES / ... are genuine failures
    }
    // Won the claim: record the now-running registry entry for the stale sweep. ISO-8601 `at`.
    try {
        writeFileSync(join(claimDir, "claim.md"), record, "utf8");
    }
    catch (e) {
        // Give the slot back now: a directory with no record would hold it until the sweep's TTL passes.
        rmSync(claimDir, { recursive: true, force: true });
        throw e;
    }
    return at;
}
// ── claimRecordText: the one grammar of a claim record (plan 49-11; the by-injection guard, CR-02; T-49-10, T-49-45). ──
// A claim and an adoption both write through it, so the two can never write different records. The keys come in one
// order: by, the optional agent and level, at, the three optional origin lines, task.
// Field-injection guard: every value is written raw into the frontmatter. A newline in `by`, `agent`, `level` or `at`
// would smuggle a forged `at:` line ahead of the real one, and a newline in `host`, `session` or `pid` would smuggle a
// second origin or `at:` line; claimRecordFields then reads the record as tampered and the claim could never be swept
// (a queue-lock DoS). So each of the seven values carrying a CR or LF is refused before anything is written. The task
// itself has passed the queue's name rule.
function claimRecordText(task, by, at, fields) {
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
            throw new Error(`claim: invalid "${name}" — must be single-line (no embedded newline): ${JSON.stringify(value)}`);
        }
    }
    const agent = fields.agent === undefined ? "" : `agent: ${fields.agent}\n`;
    const level = fields.level === undefined ? "" : `level: ${fields.level}\n`;
    const origin = fields.origin === undefined
        ? ""
        : `host: ${fields.origin.host}\nsession: ${fields.origin.session}\npid: ${fields.origin.pid}\n`;
    return `---\nby: ${by}\n${agent}${level}at: ${at}\n${origin}task: ${task}\n---\n`;
}
// ── isOrchestratorName: is this adapter or role name the Orchestrator's own (D-13, plan 49-06)? ───
// The stem rule: lowercase, with a leading `grugops-` taken off. claimOwnerRefusal and unqueuedNotes share it.
export function isOrchestratorName(name) {
    return name.toLowerCase().replace(/^grugops-/, "") === "orchestrator";
}
// ── claimOwnerRefusal: who may own a claim (D-13, T-41-04). ─────────────────────────────────────
// The Orchestrator claims only in the name of the adapter it starts, never as itself. A reason is
// returned for an empty name, a name outside the task-name allowlist, and a name whose stem is
// `orchestrator`. This is an instruction backstop, not a boundary: an agent can edit files.
export function claimOwnerRefusal(by) {
    if (by === "")
        return "the claim owner is empty; name the adapter that runs the task";
    if (!isSafeQueueName(by)) {
        return `the claim owner ${JSON.stringify(by)} is not a plain name (^[A-Za-z0-9._-]+$)`;
    }
    if (isOrchestratorName(by)) {
        return `the Orchestrator never owns a claim; claim in the name of the adapter it starts, not ${by}`;
    }
    return null;
}
// The closed set of engineer levels a claim may name. A binding case keeps it equal to the LEVELS
// rows of scripts/model-tiers.ts; it is not imported, because a host program embeds this library.
export const CLAIM_LEVELS = ["junior", "mid", "senior"];
// `origin` (plan 49-03, D-08) is what the claim records of where it came from; the host program passes
// it from claimOrigin. A claim taken with none writes no origin lines and reads as `unknown` to the sweep.
export function claimPending(queueRoot, task, by, level, origin) {
    assertSafeQueueTask(task);
    const refusal = claimOwnerRefusal(by);
    if (refusal !== null)
        return { kind: "refused", reason: refusal };
    if (level !== undefined && !CLAIM_LEVELS.some((known) => known === level)) {
        return {
            kind: "refused",
            reason: `the level ${JSON.stringify(level)} is not one of ${CLAIM_LEVELS.join(", ")}`,
        };
    }
    let at;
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
                const clauses = [];
                // WR-07: a file the scan cannot judge is named by its path in its own clause, never as a lens task.
                if (unjudged.length > 0) {
                    const fix = unjudged.length === 1
                        ? "fix it before the synthesis is claimed"
                        : "fix them before the synthesis is claimed";
                    clauses.push(`${unjudged.join("; ")}; ${fix}`);
                }
                if (open.length > 0) {
                    clauses.push(`lens tasks of ${ref.folder} are still open: ${open.join(", ")}; ` +
                        "claim it after every lens task is in done/ (Workflow 19 Panel step 13)");
                }
                if (clauses.length > 0)
                    return { kind: "waiting", reason: clauses.join("; ") };
            }
        }
        // `agent` repeats `by` (D-30): the three readers of `by` stay as they are, and the two lines
        // cannot differ here.
        at = takeClaim(queueRoot, task, by, { agent: by, level, origin });
    }
    catch (e) {
        return { kind: "refused", reason: `claim of ${task} failed: ${e.message}` };
    }
    if (at === null)
        return { kind: "lost" };
    try {
        transition(queueRoot, task, "pending", "claimed");
    }
    catch (e) {
        rmSync(join(queueRoot, "claimed", task), { recursive: true, force: true });
        const missing = e.code === "ENOENT";
        return {
            kind: "refused",
            reason: missing
                ? `no subtask at pending/${task}.md`
                : `could not move pending/${task}.md: ${e.message}`,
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
function openLensSiblings(queueRoot, task, folder) {
    const open = [];
    const unjudged = [];
    const pendingDir = join(queueRoot, "pending");
    if (queueEntry(pendingDir) !== null) {
        for (const name of readdirSync(pendingDir)) {
            if (!name.endsWith(".md"))
                continue;
            const sibling = name.slice(0, -".md".length);
            if (sibling === task || !isSafeQueueName(sibling))
                continue;
            const ref = siblingFolder(stagePath(queueRoot, sibling, "pending"), folder);
            if (ref === null || ref.kind === "elsewhere")
                continue;
            if (ref.kind === "unjudged")
                unjudged.push(`pending/${sibling}.md cannot be judged (${ref.why})`);
            else if (ref.folder === folder && !ref.marked)
                open.push(`${sibling} (pending)`);
        }
    }
    const claimedDir = join(queueRoot, "claimed");
    if (queueEntry(claimedDir) !== null) {
        for (const sibling of readdirSync(claimedDir)) {
            if (sibling === task || !isSafeQueueName(sibling))
                continue;
            if (queueEntry(join(claimedDir, sibling))?.isDirectory() !== true)
                continue;
            const ref = siblingFolder(stagePath(queueRoot, sibling, "claimed"), folder);
            if (ref === null || ref.kind === "elsewhere")
                continue;
            if (ref.kind === "unjudged") {
                unjudged.push(`claimed/${sibling}/${sibling}.md cannot be judged (${ref.why})`);
                continue;
            }
            if (ref.folder !== folder)
                continue;
            let record;
            try {
                const recordText = readClaimRecord(join(claimedDir, sibling, "claim.md"));
                record = recordText === null ? null : claimRecordFields(recordText);
            }
            catch {
                record = null;
            }
            if (record?.kind !== "record") {
                unjudged.push(`claimed/${sibling}/claim.md cannot be judged (the claim record cannot be read)`);
            }
            else if (lensAdapterSlot(record.agent) !== null || lensAdapterSlot(record.by) !== null) {
                open.push(`${sibling} (claimed)`);
            }
        }
    }
    return { open: open.sort(), unjudged: unjudged.sort() };
}
// What a sibling subtask file says about `folder` (T-47-65, T-47-77): null when nothing is there; its one folder and
// whether it is marked; `elsewhere` when every one of its `ref:` lines names a valid folder other than `folder`; or why
// it cannot be judged.
function siblingFolder(path, folder) {
    let text;
    try {
        const entry = queueEntry(path);
        if (entry === null)
            return null;
        // Asked by lstat first, so a link is never followed and a FIFO is never opened.
        if (entry.isSymbolicLink())
            return { kind: "unjudged", why: "is a symbolic link" };
        if (!entry.isFile())
            return { kind: "unjudged", why: "is not a regular file" };
        text = readFileSync(path, "utf8");
    }
    catch (e) {
        const code = e.code;
        if (code === "ENOENT")
            return null; // moved to the next stage between the listing and the read
        return { kind: "unjudged", why: `could not be read (${code ?? "unknown error"})` };
    }
    const ref = subtaskRefFolder(text);
    if (ref.kind === "folder") {
        return { kind: "folder", folder: ref.folder, marked: subtaskConsultMark(text).kind === "marked" };
    }
    const refs = text.split(/\r?\n/).filter((line) => line.startsWith("ref:"));
    const elsewhere = refs.length > 0 &&
        refs.every((line) => {
            const named = refLineFolder(line);
            return named !== null && named !== folder;
        });
    return elsewhere ? { kind: "elsewhere" } : { kind: "unjudged", why: "has no valid ref: line" };
}
export function completeTask(queueRoot, task) {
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
    if (inClaimed)
        transition(queueRoot, task, "claimed", "done");
    rmSync(claimDir, { recursive: true, force: true });
    return { kind: "done" };
}
// ── transition: move the subtask file between stages by atomic rename (CLAIM-01). ───────────────
// pending/<task>.md → claimed/<task>/<task>.md → done/<task>.md. The directory IS the state; there
// is no central lock manager. The claim directory (claimed/<task>/) must already exist (claimTask
// created it) when moving INTO claimed.
export function transition(queueRoot, task, from, to) {
    assertSafeQueueTask(task);
    const src = stagePath(queueRoot, task, from);
    const dst = stagePath(queueRoot, task, to);
    atomicRename(src, dst);
}
// The on-disk path of a subtask file at a given stage. In claimed/ the subtask lives INSIDE the
// claim directory (claimed/<task>/<task>.md) alongside claim.md; in pending/ and done/ it is a flat
// file (pending/<task>.md, done/<task>.md).
function stagePath(queueRoot, task, stage) {
    return stage === "claimed"
        ? join(queueRoot, "claimed", task, `${task}.md`)
        : join(queueRoot, stage, `${task}.md`);
}
export function sweepStale(queueRoot, ttlMs, context, now = Date.now(), lists = {}) {
    const claimedDir = join(queueRoot, "claimed");
    if (queueEntry(claimedDir) === null)
        return [];
    const reclaimed = [];
    for (const task of readdirSync(claimedDir)) {
        // Defensive: skip anything whose name would not be a safe task (never join an unsafe segment).
        if (!isSafeQueueName(task))
            continue;
        const claimDir = join(claimedDir, task);
        const entry = queueEntry(claimDir);
        if (entry === null || !entry.isDirectory())
            continue; // no claim directory; it stays where it is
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
        }
        catch (e) {
            if (errnoCode(e) === "EEXIST") {
                lists.unknown?.push(task);
                continue;
            }
            if (errnoCode(e) === "ENOENT")
                continue;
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
            }
            catch (e) {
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
// What the sweep may do with one claim directory: its origin class, with `stale` for a dead claim past the TTL. One read
// of the record. A record with more than one `at:`, `host:`, `session:` or `pid:` line is tampered (CR-02): it carries
// no origin to trust, so it is `unknown` and left, never reclaimed. A dead claim whose `at` does not parse is judged by
// `dirMtimeMs`, the directory's modified time (WR-04).
function sweepVerdict(claimDir, dirMtimeMs, ttlMs, context, now) {
    const text = readClaimRecord(join(claimDir, "claim.md"));
    const origin = classifyClaimOrigin(text === null ? null : claimRecordFields(text), context.host, context.liveness);
    if (origin !== "dead")
        return origin;
    const claim = claimStateOfText(text);
    const since = claim.kind === "usable" ? claim.atMs : dirMtimeMs;
    return now - since <= ttlMs ? "dead" : "stale";
}
// Removes a reclaimed claim directory the sweep holds the lock of, or a `kept` claim directory a named human settles with
// releaseClaim's `keep` (plan 49-12): every entry but the lock first, then the lock, then the directory. While the lock
// stands no adoption can start, so an adoption that starts later finds neither a record nor a subtask, says `there is no
// claim`, and removes the then empty directory itself; that is the one way the last step can meet ENOTEMPTY, and the
// reclaim stands.
function removeReclaimedClaim(claimDir) {
    for (const name of readdirSync(claimDir)) {
        if (name !== ADOPT_LOCK_NAME)
            rmSync(join(claimDir, name), { recursive: true, force: true });
    }
    rmSync(join(claimDir, ADOPT_LOCK_NAME), { recursive: true, force: true });
    try {
        rmdirSync(claimDir);
    }
    catch (e) {
        const code = errnoCode(e);
        if (code !== "ENOTEMPTY" && code !== "EEXIST" && code !== "ENOENT")
            throw e;
    }
}
// ── sweepQueue: release what finished, then judge each claim by its origin. ─────────────────────
// A claim directory whose subtask has left it and sits in done/ is finished work, whatever its age,
// its record and its origin, none of which is read here: an earlier run stopped between the rename and
// the removal. It is released and reported apart from a reclaim, because a release returns nothing to
// pending/ and adopts no work. A claimed entry that is not a directory stays where it is, as sweepStale
// leaves it, and is named on `left` with every name that is not a safe queue name, so a human can
// remove it (WR-11). `kept` names each stale dead claim sweepStale left because its subtask already
// sits in pending/ (WR-07). `dead`, `live`, `foreign` and `unknown` name each claim sweepStale left by
// its origin (plan 49-03, D-11). The context is required: there is no sweep that does not read origins.
// The release of a finished claim takes no adoption lock (plan 49-11): it returns nothing to anyone, and a lock a dead
// adoption left must not hold a slot for work that is done.
export function sweepQueue(queueRoot, ttlMs, context, now = Date.now()) {
    const claimedDir = join(queueRoot, "claimed");
    const released = [];
    if (queueEntry(claimedDir) !== null) {
        for (const task of readdirSync(claimedDir)) {
            if (!isSafeQueueName(task))
                continue;
            if (queueEntry(join(claimedDir, task))?.isDirectory() !== true)
                continue;
            if (queueEntry(stagePath(queueRoot, task, "claimed")) !== null)
                continue;
            if (queueEntry(stagePath(queueRoot, task, "done")) === null)
                continue;
            rmSync(join(claimedDir, task), { recursive: true, force: true });
            released.push(task);
        }
    }
    const lists = { kept: [], dead: [], live: [], foreign: [], unknown: [] };
    const reclaimed = sweepStale(queueRoot, ttlMs, context, now, lists);
    const left = [];
    if (queueEntry(claimedDir) !== null) {
        for (const name of claimedEntryNames(queueRoot)) {
            if (!isSafeQueueName(name) || queueEntry(join(claimedDir, name))?.isDirectory() !== true)
                left.push(name);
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
// ── markReturned / wasReturned: the queue remembers that a returned task was claimed (plan 49-12, WR-10, D-26). ──
// A subtask the sweep reclaims or a human releases goes back to pending/, and the role notes its agent wrote stay in the
// folder its `ref:` line names. Without a record of the claim, state-check would report those notes as work that skipped
// the queue (UNQUEUED). So sweepStale and releaseClaim add one line `returned: <ISO-8601 time>` to the claimed copy, by
// atomicWrite, before the atomic rename that returns it: a stop in between leaves a marked copy in claimed/ and never a
// half-written file. Nothing else writes the line; a claim, an adoption and `done` move the file with the line in it.
// A subtask returned twice carries one line, the newest. subtaskRefFolder and subtaskConsultMark read only their own
// lines, so the mark changes no folder and no consult mark. The line enters the queue grammar that host repositories
// commit, so a later change has to keep reading it (D-26). A subtask a 3.1.0 or older program returned has no line.
/** `text` with every line that opens with `returned:` removed and one `returned: <at>` line at the end, then one newline. */
export function markReturned(text, at) {
    const lines = text.split("\n");
    if (lines[lines.length - 1] === "")
        lines.pop(); // the newline that ends the text
    const kept = lines.filter((line) => !line.startsWith("returned:"));
    return `${[...kept, `returned: ${at}`].join("\n")}\n`;
}
// An ISO-8601 time with each field in its range. It names no clock (no Date), because state-check embeds wasReturned and
// reads no clock (plan 45-04).
const RETURNED_LINE_RE = /^returned: \d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,9})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)\r?$/;
/** True when `text` has a line `returned: ` followed by an ISO-8601 time, and nothing after it. */
export function wasReturned(text) {
    return text.split("\n").some((line) => RETURNED_LINE_RE.test(line));
}
// Marks the copy of a subtask at `path` as returned, through atomicWrite: the claimed copy before it moves, or the pending
// copy a named human keeps (releaseClaim with `keep`). A copy that is no regular file is left as it is, without a mark. A
// read or a write that fails is thrown, before the caller moves anything.
function markReturnedCopy(path) {
    const text = readClaimRecord(path);
    if (text === null)
        return;
    atomicWrite(path, markReturned(text, new Date().toISOString()));
}
export function releaseClaim(queueRoot, task, keep) {
    assertSafeQueueTask(task);
    const claimDir = join(queueRoot, "claimed", task);
    if (queueEntry(claimDir)?.isDirectory() !== true)
        return { kind: "not-claimed" };
    const subtask = stagePath(queueRoot, task, "claimed");
    if (queueEntry(subtask) !== null) {
        const pending = stagePath(queueRoot, task, "pending");
        if (queueEntry(pending) !== null) {
            if (keep === undefined)
                return { kind: "kept" };
            markReturnedCopy(keep === "pending" ? pending : subtask);
            if (keep === "claimed")
                atomicRename(subtask, pending);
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
// ── adoptClaim: a session takes over a dead claim before it re-spawns the agent (plan 49-11, CR-02, D-13, D-26). ──
// Workflow 17 re-spawns the agent of a dead claim in the slot the claim already holds. Until the record names the session
// that holds the claim now, every later sweep still reads it as dead: another session would start a second agent on the
// same task and, past the TTL, take the task away from the first. So the origin lines (`host:`, `session:`, `pid:`) name
// the claim's current holder, and this is the one function that changes them. `by`, `agent` and `level` stay as the
// record names them, and `at` is fresh, so the new agent's `done` needs a sealed note written after the adoption.
//
// THE LOCK. One directory, claimed/<task>/ADOPT_LOCK_NAME, taken by a non-recursive mkdirSync, which is atomic
// create-or-fail as the claim directory itself is. sweepStale takes the same lock before it reclaims anything, so an
// adoption never writes a claim a sweep is reclaiming, and a sweep never moves a claim another session is adopting. Of
// two sessions adopting one claim, the second meets the lock (`another session is taking it over`) or, after the first
// has finished, reads a claim whose process runs (`its process is still running`); exactly one is `adopted`.
//
// THE RECORD IS READ UNDER THE LOCK, and only a claim that classes as `dead` then is adopted. A `foreign`, `live` or
// `unknown` claim, a tampered or record-less one included, is left byte for byte as it was, for a named human (D-11,
// D-12). The claim must also hold its subtask, and its record must name an adapter to start: an owner claimOwnerRefusal
// accepts, an `agent` that is empty or a plain name, and a `level` that is empty or one of CLAIM_LEVELS (T-49-45).
//
// A DEATH AT ANY POINT LEAVES A CLAIM SOMEBODY CAN ACT ON. Every path that leaves the claim standing removes the lock it
// took. A throw leaves the lock on purpose: a claim directory holding it reads as `unknown` to every sweep, so a named
// human decides, and releaseClaim still returns its subtask. A session that dies after the adoption leaves a record whose
// process is gone: the next sweep reads it as `dead` again, with the TTL counted from the adoption's `at`, and it can be
// adopted again. An ENOENT after the lock means the running agent's `done` or a human's `release` removed the claim
// directory: `there is no claim`. A reused process id reads as live, which sends the claim to a human: the safe way.
//
// A host that gives no process id records `pid: unknown`: such a claim adopts on this machine, and the next sweep reads
// it as `unknown` and asks a named human, the limit D-08 to D-11 already set for such hosts (D-26). The reasons are fixed
// strings: no reason names a host id, a hostname or a process id (D-09, T-49-48).
export const ADOPT_LOCK_NAME = "adopting";
/** The seven reasons adoptClaim gives, each a fixed string. */
export const ADOPT_REASONS = Object.freeze({
    noClaim: "there is no claim",
    locked: "another session is taking it over",
    live: "its process is still running",
    foreign: "it was claimed on another machine",
    unknown: "its origin cannot be read",
    noSubtask: "it holds no subtask",
    noAdapter: "its record names no adapter to start",
});
function errnoCode(e) {
    return e.code;
}
export function adoptClaim(queueRoot, task, origin, context) {
    assertSafeQueueTask(task);
    const notAdopted = (reason) => ({ kind: "not-adopted", reason });
    const claimDir = join(queueRoot, "claimed", task);
    if (queueEntry(claimDir)?.isDirectory() !== true)
        return notAdopted(ADOPT_REASONS.noClaim);
    const lock = join(claimDir, ADOPT_LOCK_NAME);
    try {
        mkdirSync(lock); // atomic create-or-fail, NOT recursive: a claim directory that went is a real ENOENT
    }
    catch (e) {
        if (errnoCode(e) === "EEXIST")
            return notAdopted(ADOPT_REASONS.locked);
        if (errnoCode(e) === "ENOENT")
            return notAdopted(ADOPT_REASONS.noClaim);
        throw e;
    }
    // From here every outcome that leaves the claim standing removes the lock; a throw leaves it (see above).
    const leave = (reason) => {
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
            }
            catch {
                /* not empty, or gone: it stays as it is */
            }
            return outcome;
        }
        const fields = text === null ? null : claimRecordFields(text);
        const originClass = classifyClaimOrigin(fields, context.host, context.liveness);
        if (originClass !== "dead" || fields === null || fields.kind !== "record") {
            if (originClass === "live")
                return leave(ADOPT_REASONS.live);
            if (originClass === "foreign")
                return leave(ADOPT_REASONS.foreign);
            return leave(ADOPT_REASONS.unknown);
        }
        if (subtask === null || !subtask.isFile())
            return leave(ADOPT_REASONS.noSubtask);
        const adapterKnown = claimOwnerRefusal(fields.by) === null &&
            (fields.agent === "" || isSafeQueueName(fields.agent)) &&
            (fields.level === "" || CLAIM_LEVELS.some((known) => known === fields.level));
        if (!adapterKnown)
            return leave(ADOPT_REASONS.noAdapter);
        const record = claimRecordText(task, fields.by, new Date().toISOString(), {
            agent: fields.agent === "" ? undefined : fields.agent,
            level: fields.level === "" ? undefined : fields.level,
            origin,
        });
        atomicWrite(join(claimDir, "claim.md"), record);
        rmSync(lock, { recursive: true, force: true });
        return { kind: "adopted", by: fields.by };
    }
    catch (e) {
        // The running agent's `done` or a human's `release` removed the claim directory under the lock.
        if (errnoCode(e) === "ENOENT")
            return leave(ADOPT_REASONS.noClaim);
        throw e;
    }
}
// ── claimedEntryNames / claimedCount / freeSlots: what the width cap sees (RUN-02). ─────────────
// Names every entry in claimed/ except a keeper: a name that starts with `.` and is a regular file,
// such as git's `.gitkeep`. That is the keeper rule of claimedQueueRefusal in install/install.ts.
// Anything else is named, link and stray file included: over-counting can never over-spawn. It throws
// when the directory cannot be read; a host program asks the root-chain owner first. The count and
// the render both start from this one listing, so `free` and the in-flight log agree on every entry but
// a tampered record, which is counted and shows no row (WR-04).
export function claimedEntryNames(queueRoot) {
    const entries = readdirSync(join(queueRoot, "claimed"), { withFileTypes: true });
    return entries.filter((entry) => !(entry.name.startsWith(".") && entry.isFile())).map((entry) => entry.name);
}
export function claimedCount(queueRoot) {
    return claimedEntryNames(queueRoot).length;
}
export function freeSlots(wipLimit, claimed) {
    return Math.max(0, wipLimit - claimed);
}
// ── parseQueueConfig: read the `queue` dial from the text of factory.config.json (RUN-02). ──────
// A value counts only as a positive safe integer. Anything else falls back to QUEUE_DEFAULTS and adds
// a note, so a caller can say which value it did not use. It never throws on content: the config file
// is user content and may be malformed. `text` is null when there is no file. A binding case keeps
// QUEUE_DEFAULTS equal to the seed config.
export const QUEUE_DEFAULTS = Object.freeze({ wip_limit: 3, claim_cap: 2, stale_ttl_minutes: 30 });
export function parseQueueConfig(text) {
    let config = null;
    let invalidJson = false;
    if (text !== null) {
        try {
            config = JSON.parse(text);
        }
        catch {
            invalidJson = true;
        }
    }
    const queue = config?.queue;
    const values = (typeof queue === "object" && queue !== null ? queue : {});
    const notes = [];
    const pick = (key) => {
        const fallback = QUEUE_DEFAULTS[key];
        const value = values[key];
        if (typeof value === "number" && Number.isSafeInteger(value) && value > 0)
            return value;
        if (invalidJson)
            notes.push(`queue.${key} not read, the config is not valid JSON, default ${fallback}`);
        else if (value === undefined)
            notes.push(`queue.${key} not set, default ${fallback}`);
        else
            notes.push(`queue.${key} is not a positive integer, default ${fallback}`);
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
export function subtaskRefFolder(text) {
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
function refLineFolder(line) {
    const folder = /^ref: \.grugops\/context\/([A-Za-z0-9._-]+)\/?$/.exec(line)?.[1];
    return folder === undefined || !isSafeQueueName(folder) ? null : folder;
}
// ── unqueuedNotes: the role notes whose work took no queue claim (UNQ-01, plan 49-06). ───────────
// A role works on a claimed subtask, and that subtask names the context folder its notes go to. So a note
// by a role, in a folder that no claimed or done subtask names, was written by an agent that skipped the
// queue. The Orchestrator takes no claim (D-13) and the gate's verdict is nobody's subtask, so neither is
// one. Pure: the caller reads the notes and the subtasks. It is a report and never a gate, because a
// repository from before the queue holds notes without claims. Sorted by folder, then id, in byte order.
const GATE_NOTE_AUTHOR = "§14-gate"; // GATE_IDENTITY of scripts/context-io.ts; state-check.test.ts binds the two
export function unqueuedNotes(notes, referencedFolders) {
    const byteOrder = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));
    return notes
        .filter((n) => !referencedFolders.has(n.folder) && n.by !== GATE_NOTE_AUTHOR && !isOrchestratorName(n.by))
        .sort((a, b) => byteOrder(a.folder, b.folder) || byteOrder(a.id, b.id));
}
// ── subtaskConsultMark: is this subtask the consult synthesis (47-31, WR-06, Workflow 19 Panel step 13)? ──────────
// The synthesis subtask carries a third line, exactly `consult: synthesis`. Every `consult:` line is counted, as every
// `ref:` line is: none is unmarked, one exact line is marked, and a second line or any other spelling is refused, so a
// typo never turns the synthesis gate off by reading as unmarked. No flag and no environment variable sets the mark.
export function subtaskConsultMark(text) {
    const marks = text.split(/\r?\n/).filter((line) => line.startsWith("consult:"));
    if (marks.length === 0)
        return { kind: "unmarked" };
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
export function noteSinceClaim(claimAt, noteAts) {
    const claimed = Date.parse(claimAt);
    if (Number.isNaN(claimed))
        return false;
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
export function lensThreadRefusal(args) {
    const fixed = args.slot !== CONSULT_DYNAMIC_SLOT;
    const named = args.threads.filter((thread) => lensThreadNameLens(thread.name) !== null);
    const candidates = fixed ? named.filter((thread) => thread.name === lensThreadFileName(args.slot)) : named;
    let otherTask = null;
    let unreadable = null;
    let mismatch = null;
    for (const thread of candidates) {
        const parsed = parseLensThread(thread.text);
        if (parsed.kind !== "ok") {
            unreadable ??= `${thread.name} cannot be read as a lens thread: ${parsed.reason}`;
            continue;
        }
        if (parsed.task !== args.task) {
            if (fixed)
                otherTask ??= `${thread.name} names task ${parsed.task}`;
            continue;
        }
        if (thread.name !== lensThreadFileName(parsed.lens)) {
            mismatch ??= `${thread.name} carries lens ${parsed.lens}, which its file name does not name`;
            continue;
        }
        return null;
    }
    const reason = otherTask ?? unreadable ?? mismatch;
    if (reason !== null)
        return reason;
    if (fixed) {
        const others = named.map((thread) => lensThreadNameLens(thread.name)).filter((lens) => lens !== args.slot);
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
function atomicWrite(finalPath, data) {
    const tmp = `${finalPath}.tmp-${process.pid}-${Date.now()}-${randomUUID().slice(0, 8)}`;
    writeFileSync(tmp, data, "utf8");
    try {
        renameSync(tmp, finalPath);
    }
    catch (e) {
        const code = e.code;
        if (code === "EPERM" || code === "EEXIST" || code === "EACCES") {
            try {
                unlinkSync(finalPath);
            }
            catch {
                /* not-present is fine */
            }
            renameSync(tmp, finalPath);
        }
        else {
            try {
                unlinkSync(tmp);
            }
            catch {
                /* best-effort */
            }
            throw e;
        }
    }
}
// ── cell(): escape free-text before it enters a pipe-delimited markdown table cell. ─────────────
// Cloned from context-io.ts cell() (l.884-888): backslash first, then pipe, then flatten newlines.
function cell(s) {
    return s.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}
export function claimRecordFields(text) {
    for (const key of ["at", "host", "session", "pid"]) {
        if ((text.match(new RegExp(`^${key}:`, "gm")) ?? []).length > 1)
            return { kind: "tampered" };
    }
    const value = (key) => new RegExp(`^${key}:[ \\t]*(.*)$`, "m").exec(text)?.[1].trim() ?? "";
    const at = value("at");
    if (at === "")
        return { kind: "no-at" };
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
function claimStateOf(claimDir) {
    return claimStateOfText(readClaimRecord(join(claimDir, "claim.md")));
}
function claimStateOfText(text) {
    if (text === null)
        return { kind: "unusable" };
    const record = claimRecordFields(text);
    if (record.kind === "tampered")
        return { kind: "tampered" };
    if (record.kind === "no-at")
        return { kind: "unusable" };
    const atMs = Date.parse(record.at);
    if (Number.isNaN(atMs))
        return { kind: "unusable" };
    return { kind: "usable", by: record.by, agent: record.agent, level: record.level, at: record.at, atMs };
}
// The `since` of a row that has no time to show.
const UNKNOWN_SINCE = "unknown";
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
export function renderNowRunning(queueRoot) {
    const claimedDir = join(queueRoot, "claimed");
    const rows = [];
    if (queueEntry(claimedDir) !== null) {
        for (const task of claimedEntryNames(queueRoot)) {
            // Defensive: never read through an unsafe segment, or through an entry that is no directory.
            const claimDir = isSafeQueueName(task) ? join(claimedDir, task) : null;
            const readable = claimDir !== null && queueEntry(claimDir)?.isDirectory() === true;
            const claim = readable ? claimStateOf(claimDir) : { kind: "unusable" };
            // A multi-`at` record is tampered: skip it, and never emit a forged second line as a trusted row.
            if (claim.kind === "tampered")
                continue;
            rows.push(claim.kind === "usable"
                ? { task, by: claim.by, agent: claim.agent, level: claim.level, at: claim.at }
                : { task, by: "", agent: "", level: "", at: UNKNOWN_SINCE });
        }
    }
    // Deterministic order: by `at` (ISO lexicographic), then by `task` as a stable tiebreak.
    rows.sort((a, b) => (a.at !== b.at ? a.at.localeCompare(b.at) : a.task.localeCompare(b.task)));
    // A row with no time goes after every timed row, whatever letter a timed `at` opens with. The filter
    // keeps the sorted order on each side, so the `unknown` rows stay in task order.
    const timed = rows.filter((r) => r.at !== UNKNOWN_SINCE);
    const untimed = rows.filter((r) => r.at === UNKNOWN_SINCE);
    const md = [];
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
        }
        else {
            console.error("usage: claim.js now-running [queueRoot]");
            process.exit(1);
        }
    }
    catch (e) {
        console.error(`claim: ${e.message}`);
        process.exit(1);
    }
}
