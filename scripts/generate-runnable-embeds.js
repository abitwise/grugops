// generate-runnable-embeds.ts — the one embed generator for single-file host runnables (phase 37, plan 37-03,
// SPLIT-05).
//
// WHY THIS EXISTS. A host runnable (scripts/runnable-ref/*.ts, compiled to a committed .js that install copies
// into a host repository) may import `node:` builtins and nothing else: the host runs it with bare Node, with no
// kit and no node_modules. Yet it needs the board grammar, the non-blocking reader, the budget rules and the
// budget numbers, and each of those has one authority module in this repository. Phase 36 recorded the rule:
// such a rule or number reaches a host runnable only by generation into a marked region plus a freshness gate,
// never by a hand copy. This module is that generation, in the shape of scripts/generate-hook-manifest.ts.
//
// WHAT IT DOES. For each row of EMBED_SPECS it parses every named authority with the TypeScript compiler API,
// indexes the authority's top-level declarations (functions, classes, variable statements, type aliases,
// interfaces and enums) by name, and closes the named roots transitively: a declaration joins the closure when
// a name inside a declaration already in it resolves, through the type checker, to that declaration. The
// closure's text is then written between EMBED_OPEN and EMBED_CLOSE in the target, verbatim and in each
// authority's source order, after one merged import line per `node:` specifier.
//
// WHAT IT REFUSES, EACH AS A THROWN ERROR NAMING WHAT IT MET:
//   * a closure that reaches an import whose specifier does not start with `node:` (the module and the
//     specifier are named), because that import would not resolve on a host. One shape is admitted (plan 41-07,
//     D-35): a named import, with no rename, of a name an EARLIER authority of the same row embeds. The name then
//     resolves inside the region, so it needs no import line. A sibling listed at or after the importer, a renamed
//     binding, a namespace or default binding and a name the sibling's closure does not hold are each refused, because
//     the region would not resolve the name, or would read a constant before it is declared;
//   * two embedded declarations, or an embedded declaration and an embedded import, with one name in one
//     target (the name and both modules are named), because one of the two would silently win;
//   * LEGACY_STATE_ROOT_REL, whose quoted value is the spelling the old-state-path gate counts (research
//     Pitfall 2), so a root must be chosen whose closure does not reach it;
//   * a root that is not a top-level declaration of its authority, and an embedded line equal to a marker;
//   * an authority declaration or import named like one of the three generated build stamp names below.
//
// MODULE ROWS (plan 38-02, research Pitfall 9). A row of kind `module` (install/state-migrate.ts) is generated and
// freshness-checked exactly like a runnable, but it is not a host program: its region carries no build stamp line,
// and the stamp and RUNNABLE_SET below are computed over the runnable rows alone, so a module row changes no byte
// of any runnable's region.
//
// THE BUILD STAMP (plan 37-24, D-17, WR-05, AUTH-1). The three targets are installed into a host as separate
// files and never updated in place, so each region also carries three generated lines whose shape
// scripts/runnable-stamp.ts owns: RUNNABLE_SET_STAMP, a sha256 over every EMBED_SPECS target's generated body
// (its target path, a NUL byte, its import lines and declarations, a NUL byte, in EMBED_SPECS order);
// RUNNABLE_SET, the file names built together; and RUNNABLE_SELF, the program carrying the region. A change to
// any authority any target embeds changes the stamp of every region, so programs built from different authorities
// never carry equal stamps. The stamp is never written by hand: the freshness gate re-derives it with the region.
// state-check reads its siblings' stamps and reports runnable-version-skew when one differs from its own.
//
// DEV ONLY. This module and its freshness gate run in this repository's checkout and CI, never on a host. The
// TypeScript compiler is acquired at run time through createRequire, as scripts/js-import-closure.ts does, so
// the committed .js keeps a static import graph of builtins and relative modules only; the `import type`
// below is erased from the emitted .js.
//
// Voice: clear professional voice (CLAUDE.md hard rule): these refusals guard what every host runs.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, posix } from "node:path";
import { isEntrypoint } from "./is-entry.js";
import { RUNNABLE_STAMP_DECLARED_NAMES, formatRunnableStampLines } from "./runnable-stamp.js";
const ROOT = join(import.meta.dirname, "..");
/** The line that opens a generated region. A region is found only where this is a whole line. */
export const EMBED_OPEN = "// <runnable-embeds> GENERATED — do not edit by hand; run `npm run generate:runnable-embeds`";
/** The line that closes a generated region. */
export const EMBED_CLOSE = "// </runnable-embeds>";
/** The kind of `spec`, its absence read as `runnable`. */
export function embedKind(spec) {
    return spec.kind ?? "runnable";
}
/** The rows of `set` the build stamp and RUNNABLE_SET are computed over: its runnable rows, in `set` order. */
export function runnableSpecs(set) {
    return set.filter((s) => embedKind(s) === "runnable");
}
/**
 * Every generated region in the repository. The first row is the state checker (plans 37-03, 37-04 and 37-05):
 * the budget numbers and every state path it reads from install/state-layout.ts, every budget rule, the record
 * rule, the marker rule, the output sanitizer, the NFR index grammar and integrity rule, the progress-entry
 * grammar and the rollable and move-only rules from scripts/state-rules.ts, the board grammar from scripts/board-model.ts, and the non-blocking reader from
 * scripts/context-io.ts. The second row is the trace renderer (plan 37-06): the two context roots and the two
 * trace paths from install/state-layout.ts, the output sanitizer from scripts/state-rules.ts, the trace model
 * from scripts/trace-model.ts, and the note read path (the walk with its skip arms and the seal check, the
 * record projection, the non-blocking reader) and the temp-sibling-plus-rename writer from scripts/context-io.ts.
 * Plan 37-07 (2026-10-22) adds the trace model's comparison to that row: the owned-entry rule, the case-fold
 * collision groups, the generated-header test, the tree comparison and the trace-file read ceiling, so the
 * --check mode and the write mode's refusals compare with the same model state-check embeds (plan 37-09).
 * Plan 37-09 (2026-10-22) adds to the state checker's row the two context roots, the trace model (the note
 * collection, the tree plan, the comparison with its owned-entry rule, the case-fold collision groups, the
 * generated-header test and the trace-file read ceiling) and the note read path (the walk with its skip arms,
 * the record projection), so state-check and the renderer read the same notes and compare with the same code.
 * The writer (atomicWrite) is never a root of this row: state-check is read-only.
 * Plan 37-10 (2026-10-22) adds the third row, the Done roll (D-07, D-08): the board, the archive directory, the
 * Done archive and BUDGETS from install/state-layout.ts; the two Done-roll planners, the plan assembly, the
 * line-conservation proof, the injected-io executor and the output sanitizer from scripts/state-rules.ts; the
 * board grammar and its two normalizations from scripts/board-model.ts; and the non-blocking reader and the
 * temp-sibling-plus-rename writer from scripts/context-io.ts.
 * Plan 37-11 (2026-10-22) adds to that row the progress roll (D-09): the progress file and the progress archive
 * from install/state-layout.ts; the progress planners, the two duplicate refusals, the line-ending rule and the
 * byte measure from scripts/state-rules.ts; and scripts/frontmatter.ts's sectionEndIndex, the one section-extent
 * owner (LANG-07), whose generated copy answers where a progress entry ends (D-16). The move-only surfaces
 * (.grugops/queue/done/ and memory-bank/50-decisions/) are not roots: the roll never reaches them (v3.0 D-7).
 * Plan 37-21 (2026-10-23) adds planCompleteTraceTree to the trace-model roots of the state checker's row and the
 * trace renderer's row (D-17, CR-01, READ-1): the one predicate that says the note read was complete, and the
 * plan given only for a complete read, so the render's two modes and state-check ask the same question.
 * Plan 37-22 (2026-10-23) adds scripts/board-model.ts isTicketId to the trace renderer's row and to the state
 * checker's board-model roots (D-17, WR-01, AUTH-1): the board grammar's one answer to "is this a ticket
 * identifier", which both runnables pass to the trace model, so the trace never keeps a ticket shape of its own.
 * The same plan adds traceFileNameRefusals to the trace renderer's trace-model roots: every planned trace file name
 * is checked before the first write, in both modes.
 * Plan 37-23 (2026-10-23) adds scripts/frontmatter.ts sectionEndIndex to the state checker's row (D-17, WR-02,
 * AUTH-1): progressEntries asks the one section-extent owner which progress lines are `##` section headings, and
 * state-check passes this generated copy, so its ROLLABLE report and state-roll's planner classify dated entries
 * with one fence-aware answer. D-16 admits the copy inside this fresh generated region; the census is unchanged.
 * Plan 37-24 (2026-10-23) adds scripts/runnable-stamp.ts readRunnableStamp to the state checker's row (D-17, WR-05,
 * AUTH-1): state-check reads the build stamp of trace-render.js and state-roll.js beside it with the one reader of
 * the stamp line's shape, and reports runnable-version-skew when a stamp differs from its own.
 * Plan 37-28 (2026-10-23) adds scripts/context-io.ts entryPresence to the context-io roots of the state checker's
 * row and the trace renderer's row (D-18, CR-03, READ-1 round 2): the one absence owner, under which only an lstat
 * ENOENT is "nothing there", so a dangling `notes` link is a failed task in both runnables, never a task with no
 * notes. The same plan adds readTaskNoteRefs and listContextTasks to both rows (D-18, CR-04): the one task read and
 * the one context-root listing, so a context-root entry that is not a task directory (a symbolic link of any kind, a
 * regular file, a FIFO) is a failed task by name in both runnables and no hand-written part decides presence.
 * Plan 37-30 (2026-10-24) adds scripts/context-io.ts entryPresence to the context-io roots of the state roll's row
 * (D-18, READ-1 round 2): state-roll's realDirectoryOrNull and readTextOrThrow ask the one absence owner, so a
 * dangling archive, progress or state-directory link (or a dangling ancestor) is a refusal by name and never absent,
 * and "is this path present" has one answer in all three runnables.
 * Plan 37-33 (2026-10-24) adds scripts/context-io.ts rootChainPresence, isWithin and ROOT_CHAIN_LINK_REFUSAL to the
 * context-io roots of the state checker's row and the trace renderer's row (D-20, CR-05, READ-1 round 3): the
 * root-chain owner, under which no component of the path to a context root, the state directory or the trace
 * directory below the real repository root may be a symbolic link, decided by lstat whatever the link points to, so
 * a context root beneath a link is a refusal by name in both runnables and never an absent root; isWithin is the one
 * boundary predicate the owner and the walk ask.
 * Plan 37-36 (2026-10-24) adds scripts/context-io.ts rootChainPresence, isWithin and ROOT_CHAIN_LINK_REFUSAL to the
 * context-io roots of the state roll's row (D-20, CR-05, READ-1 round 3): state-roll's realDirectoryOrNull asks the
 * root-chain owner with leaf `directory`, so no component of the path to the state directory, the archive directory
 * or the memory bank directory below the real repository root is followed if it is a symbolic link, and a link there
 * is a refusal by name and never an absent directory. The same plan (Task 2) removes scripts/context-io.ts
 * entryPresence from the state roll's row (D-20, IN-13): readTextOrThrow asks the root-chain owner with leaf `entry`,
 * so no hand-written caller of the round-2 owner is left in state-roll and its region no longer declares it.
 * Plan 38-02 (2026-10-28) adds the fourth row, the migrate planner install/state-migrate.ts, of kind `module` (it is
 * not installed into a host, so its region carries no stamp line): the board grammar, the ticket grammar and the
 * ticket stem from scripts/board-model.ts and scripts/board-read.ts, the one section-extent owner from
 * scripts/frontmatter.ts, the task-folder name rule from scripts/context-io.ts, and the roll planners, the
 * conservation proof, the budget and NFR index rules and the output sanitizer from scripts/state-rules.ts. It names
 * no install/state-layout.ts authority: the hand-written part imports those constants from ./state-layout.js, so
 * the region declares none of them twice. The roots are the whole set phase 38 needs, so later plans never edit
 * the row.
 * Plan 41-03 (2026-11-04) adds the row of the host queue tool, scripts/runnable-ref/claim.ts (RUN-05, D-01), a
 * runnable, so claim.js joins RUNNABLE_SET and the build stamp: the queue paths from install/state-layout.ts, the
 * output sanitizer from scripts/state-rules.ts, the queue rules from scripts/claim.ts, and the root-chain owner and
 * the non-blocking reader from scripts/context-io.ts. The scripts/claim.ts roots include what plan 41-05 calls, so
 * that plan needs no generator change. The note walk, readRawNotesWithSkips and recordFromParsed, reaches `done` from
 * the same module, so the seal check has one owner (D-07, D-28); install/state-layout.ts adds CONTEXT_REL for it.
 * Plan 41-07 (2026-11-05) adds the row of the host note writer, scripts/runnable-ref/note.ts (RUN-02, RUN-05, D-35), a
 * runnable, so note.js joins RUNNABLE_SET and the build stamp. Its authorities are listed in this order because a
 * top-level constant must be declared before a later one reads it: the two state paths from install/state-layout.ts,
 * the output sanitizer from scripts/state-rules.ts, the checkpoint names and dispositions from scripts/checkpoints.ts,
 * then the one writer and its render from scripts/context-io.ts, which imports those checkpoint names from its row
 * sibling (the rule in the header above). The seal, the note grammar and every admission rule reach the program through
 * this row alone, so there is one authority (D-35). `appendNote` is the root and the combiner is not, so the program
 * has the in-script tier and no route that trusts a `human:NAME` stamp.
 * Plan 44-01 (2026-11-25) adds the row of the host upstream reader, scripts/runnable-ref/upstream.ts (UP-01, D-08), a
 * runnable, so upstream.js joins RUNNABLE_SET and the build stamp. Its authorities are listed so that every importer
 * follows the siblings it imports: the state directory from install/state-layout.ts, the output sanitizer from
 * scripts/state-rules.ts, the upstream ref prefix from scripts/trace-model.ts, the one text fold from
 * scripts/board-model.ts, the root-chain owner, the boundary predicate and the non-blocking reader from
 * scripts/context-io.ts (the claim.ts set, for the config read), and last scripts/upstream-model.ts, which imports
 * UPSTREAM_REF_PREFIX, normalizeDocument and isWithin from those row siblings. The upstream-model roots include what
 * plans 44-05 and 44-06 call, so those plans need no generator change. The same generation carries the TRC-02 routing
 * rule of scripts/trace-model.ts into the trace renderer and the state checker.
 * Plan 44-11 (2026-11-25, WR-03, TRC-02) adds entryPresence to the upstream.ts row's scripts/context-io.ts roots and a
 * last authority, scripts/runnable-stamp.ts with the root readRunnableStamp (it imports nothing, so it can go last), so
 * `check` compares the build stamp of each sibling program in RUNNABLE_SET with its own, by the rule state-check uses
 * (plan 37-24). EMBED_SPEC_COUNT stays 7.
 * Plan 45-01 (2026-11-26, BR-04, D-05, D-12) adds a new authority to the upstream.ts row, scripts/build-request-model.ts
 * (the one build-request grammar and the `requests` report lines), after scripts/upstream-model.ts and before
 * scripts/runnable-stamp.ts, because it imports UPSTREAM_SOURCE_ID_RE and UPSTREAM_OBJECT_ID_RE from upstream-model,
 * isCalendarDate from state-rules and normalizeDocument from board-model, each an earlier row sibling. The same plan adds
 * BUILD_REQUESTS_REL to the install/state-layout.ts roots and recordEntryNames to the scripts/state-rules.ts roots, for
 * the hand-written `requests` verb's folder listing. EMBED_SPEC_COUNT stays 7.
 * Plan 45-01 (2026-11-26, D-02) also inserts scripts/upstream-git.ts into the upstream.ts row, after
 * scripts/upstream-model.ts and before scripts/build-request-model.ts: the one git launcher and the object reads, moved
 * out of the hand-written part of upstream.ts with no behavior change so the structure validator can call the same read
 * (plan 45-08). It imports isWithin from scripts/context-io.ts and the manifest grammar, the path rule and the blob id
 * from scripts/upstream-model.ts, each an earlier row sibling. Its roots are the names the hand-written part calls.
 * Plan 45-03 (2026-11-26, BR-01, BR-03) inserts scripts/frontmatter.ts into the upstream.ts row, after
 * scripts/upstream-git.ts and before scripts/build-request-model.ts, with the roots unfencedHeadingIndices and
 * sectionEndIndex: the build-request body grammar finds its six sections through the one section owner (LANG-07). The
 * same plan adds HUMAN_STAMP_RE to the scripts/context-io.ts roots (the History grammar's human stamp), isTicketRef to
 * the scripts/trace-model.ts roots and isTicketId to the scripts/board-model.ts roots (the `## Blocks` ticket rule), and
 * UPSTREAM_ID_RE to the scripts/upstream-model.ts roots (the `## Upstream IDs` rule). EMBED_SPEC_COUNT stays 7.
 * Plan 45-04 (2026-11-26, BR-07) adds BUILD_REQUESTS_REL to the install/state-layout.ts roots of the state checker's
 * row: state-check lists the build-request folder and measures each record against BUDGETS.buildRequestBytes, as the
 * structure validator does. EMBED_SPEC_COUNT stays 7.
 * Plan 45-04 (2026-11-26, D-05) also embeds the build-request grammar in the state checker's row, so state-check parses
 * every build-request record with the code the structure validator imports: a scripts/upstream-model.ts authority with
 * the roots UPSTREAM_SOURCE_ID_RE, UPSTREAM_OBJECT_ID_RE and UPSTREAM_ID_RE, then a scripts/build-request-model.ts
 * authority with the roots parseBuildRequestDocument, buildRequestIdOfFileName and BUILD_REQUEST_READ_MAX_BYTES, both
 * after scripts/context-io.ts and before scripts/runnable-stamp.ts, because build-request-model imports from every
 * earlier sibling. Its closure adds isCalendarDate to the scripts/state-rules.ts roots, unfencedHeadingIndices to the
 * scripts/frontmatter.ts roots, isTicketRef to the scripts/trace-model.ts roots and HUMAN_STAMP_RE to the
 * scripts/context-io.ts roots. EMBED_SPEC_COUNT stays 7.
 * Plan 45-06 (2026-11-26, TRC-03, BR-05, BR-06) changes two authorities and adds no root: scripts/upstream-model.ts reads
 * `upstream.escalation_days` in parseUpstreamConfig and gains the statement, citation and changed-ID decisions, and
 * scripts/upstream-git.ts splits its opening checks into upstreamGitOpen and gains the reads at any commit. The
 * regenerated regions follow from those edits; the new functions are no row's roots yet (plans 45-07 and 45-08 call
 * them). EMBED_SPEC_COUNT stays 7.
 * Plan 45-07 (2026-11-26, BR-03, BR-04, BR-06, D-09, D-12, D-13) moves scripts/frontmatter.ts in the upstream.ts row to
 * just after scripts/context-io.ts, before scripts/upstream-model.ts, because upstream-model now imports the section
 * owner (plan 45-06) and a sibling import must name an earlier authority. It adds UPSTREAM_ESCALATION_DAYS_DEFAULT to the
 * scripts/upstream-model.ts roots, upstreamGitCommitProblem to the scripts/upstream-git.ts roots, and the derivations
 * buildRequestChangedSinceCarried, buildRequestLastMoveDate, buildRequestWaitDays and buildRequestIsOverdue (plan 45-03)
 * and buildRequestOverlaps to the scripts/build-request-model.ts roots: the `requests` verb's carry, wait, overlap and
 * undeclared-source lines. EMBED_SPEC_COUNT stays 7.
 * Plan 45-07 Task 2 (2026-11-26, BR-05, D-10, D-11) adds upstreamIdFacts and upstreamChangedIds to the
 * scripts/upstream-model.ts roots and upstreamGitManifestAt, upstreamGitListedBlobs and upstreamGitDescends to the
 * scripts/upstream-git.ts roots: the answer proposal after a pin move and its ancestry warning. EMBED_SPEC_COUNT stays 7.
 * Plan 47-04 (2026-12-03, CON-06, D-16, D-28) adds CONTEXT_THREADS_SUBDIR to the install/state-layout.ts roots of the
 * claim.ts and note.ts rows, and a scripts/consult-model.ts authority to both: the lens adapter predicate and the lens
 * thread format. The claim.ts row lists it before scripts/claim.ts, whose lens completion predicate imports from it
 * (the earlier-sibling shape), and gains that predicate and NOTE_FILE_MAX_BYTES: `done` completes a task a lens
 * adapter claimed on its lens thread, read at the note ceiling. The note.ts row's consult-model roots serve the `thread`
 * verb. EMBED_SPEC_COUNT stays 7.
 * Plan 47-21 (2026-12-05, CON-06, D-28, CR-01) replaces that predicate in the claim.ts row's scripts/claim.ts roots
 * with lensThreadRefusal, which drops the claim-time bound and returns the reason a lens task is not done.
 * EMBED_SPEC_COUNT stays 7.
 * Plan 47-24 (2026-12-06, GAP-47-15-R07, CON-07) adds FACTORY_CONFIG_REL to the install/state-layout.ts roots of the
 * state checker's row, and a new authority after it, install/consult-pin.ts with the root consultRiskPinFindings: the
 * one CON-07 risk-pin check, whose line the structure validator and the installer print too, so state-check reports a
 * `risk` pin in consult.lenses.pin with that line. It imports nothing, so its place in the row is free. The claim.ts and
 * note.ts rows embed scripts/consult-model.ts, which now imports the line from install/consult-pin.ts, but their roots
 * do not reach parseConsultConfig, so neither row reaches that import and neither changes. EMBED_SPEC_COUNT stays 7.
 * Plan 49-01 (2026-12-17, BOUND-01, BOUND-02, D-01..D-07) adds the row of the host bounded runner,
 * scripts/runnable-ref/run-bounded.ts, a runnable, so run-bounded.js joins RUNNABLE_SET and the build stamp, which moves
 * in every runnable's region. Its authorities are the state directory name from install/state-layout.ts (for the walk up
 * to the `.grugops` directory whose config it reads), the output sanitizer from scripts/state-rules.ts, and last
 * scripts/bounded-run-model.ts, which imports nothing: the `bounded_run` defaults and parser, the `--time` and
 * `--memory` argument rules, the byte and GiB arithmetic and the exit codes, so the runnable restates no bound. The row
 * sits after the upstream.ts row and before the module row. EMBED_SPEC_COUNT moves from 7 to 8.
 * Plan 49-03 Task 1 (2026-12-17, RECOV-01, D-08..D-11) adds hostId, claimOrigin, pidLiveness and classifyClaimOrigin
 * to the scripts/claim.ts roots of the claim.ts row: `claim` records where a claim came from, and `sweep` reads that
 * origin before any TTL decision. sweepQueue was a root already and now reaches classifyClaimOrigin through
 * sweepStale; the roots name all four so the runnable can call each. EMBED_SPEC_COUNT stays 8.
 * Plan 49-03 Task 2 (2026-12-17, D-12) adds releaseClaim to the same roots, for `claim.js release`, the way out of a
 * `foreign`, `live` or `unknown` claim the sweep leaves for a named human, and since plan 49-12 (WR-11) of a `kept` one
 * with the human's choice of copy (`--keep`). EMBED_SPEC_COUNT stays 8.
 * Plan 49-04 (2026-12-17, RECOV-02, D-14..D-18) adds the row of the host recovery runnable,
 * scripts/runnable-ref/recover.ts, a runnable, so recover.js joins RUNNABLE_SET and the build stamp, which moves in every
 * runnable's region. Its authorities are the output sanitizer from scripts/state-rules.ts, the queue's name rule
 * isSafeQueueName from scripts/claim.ts, and last scripts/recover-model.ts, which imports that rule from its earlier row
 * sibling: the scrubbed git environment, the fixed salvage identity, the salvage branch name and commit message, the
 * `status --porcelain=v1 -z` parser and the factory-state rule. The row sits after the run-bounded.ts row and before
 * the module row. EMBED_SPEC_COUNT moves from 8 to 9.
 * Plan 49-05 (2026-12-17, RECOV-03, D-19..D-23) adds four roots of scripts/recover-model.ts to the recover.ts row, for
 * `recover.js worktrees` and `worktrees remove`: the worktree list parser, the removal verdict, the list fingerprint and
 * the answer grammar. EMBED_SPEC_COUNT stays 9.
 * Plan 49-06 (2026-12-17, UNQ-01) adds a scripts/claim.ts authority to the state checker's row, after scripts/context-io.ts,
 * with the roots subtaskRefFolder, isSafeQueueName, isOrchestratorName and unqueuedNotes: state-check reports each role
 * note in a live context folder that no claimed or done subtask names, and the rule stays in claim.ts. The four roots
 * reach nothing claim.ts imports. The install/state-layout.ts roots gain QUEUE_CLAIMED_REL. The same plan makes
 * readTaskNoteRefs return each note's id and author beside its refs. EMBED_SPEC_COUNT stays 9.
 * Plan 49-09 (2026-12-18, CR-01, CR-03, WR-04) adds the roots LEFT_OUT_REASON and planSnapshot of
 * scripts/recover-model.ts to the recover.ts row: the salvage snapshot is built from `git status` through that plan,
 * never from a pathspec. Its Task 2 adds unheldChanges, which names every status entry the written tree does not hold,
 * and parseIndexEntriesZ, the `ls-files -s -v -z` parser. EMBED_SPEC_COUNT stays 9.
 * Plan 49-10 (2026-12-18, WR-03, D-24) adds the root worktreeRecordFor of scripts/recover-model.ts to the recover.ts row:
 * a worktree whose `.git` file is lost is salvaged through the one record git keeps for it. It brings its type
 * WorktreeAdminRecord and its two path helpers. EMBED_SPEC_COUNT stays 9.
 * Plan 49-11 (2026-12-18, CR-02, D-26) adds the root adoptClaim of scripts/claim.ts to the claim.ts row, for
 * `claim.js adopt`: a session takes over a dead claim before it re-spawns the agent. It brings ADOPT_LOCK_NAME, the
 * fixed reasons and the shared record writer claimRecordText. Its Task 2 makes sweepStale take the same lock, which
 * sweepQueue reaches already, so no root is added. EMBED_SPEC_COUNT stays 9.
 * Plan 49-13 (2026-12-18, D-24) adds the roots REFUSED_REASON and salvageLeftLines of scripts/recover-model.ts to the
 * recover.ts row: each salvage run that leaves something unsaved ends with one fixed `salvage-left:` line per reason,
 * which the Orchestrator records and counts. EMBED_SPEC_COUNT stays 9.
 * Plan 49-14 (2026-12-18, WR-07, WR-08) adds no root to the run-bounded.ts row: parseBoundedRunConfig now returns
 * BoundedRunConfigResult, kind `ok` or `refused`, and parseTimeArg and the parser read BOUNDED_RUN_MAX_SECONDS; the
 * closure brings both from the roots the row already names, and the program names neither. A damaged config, and a
 * time ceiling above what a Node timer holds, is refused with exit 125. EMBED_SPEC_COUNT stays 9.
 * Plan 49-12 (2026-12-18, WR-10, D-26) adds the root wasReturned of scripts/claim.ts and the root QUEUE_PENDING_REL of
 * install/state-layout.ts to the state checker's row: a pending subtask the sweep or `release` returned carries a
 * `returned:` line, and state-check counts the folder it names as claimed. sweepStale and releaseClaim reach the writer
 * markReturned already, through the claim.ts row's roots. EMBED_SPEC_COUNT stays 9. Its Task 2 (WR-11) gives releaseClaim
 * a third argument, `keep`, for `claim.js release TASK --keep pending|claimed`; releaseClaim is a root already, and it
 * now reaches removeReclaimedClaim, so no root is added. EMBED_SPEC_COUNT stays 9.
 * Plan 49-15 (2026-12-18, D-25, WR-09) adds the roots parseProcStat, parsePsLine, LEFT_SHOWN, parseLeftHandle,
 * formatLeftHandle and leftRunningLine of scripts/bounded-run-model.ts to the run-bounded.ts row: a command that ends
 * and leaves processes running gets one `left running:` line with a handle, and `--check-left` and `--stop-left` act
 * on that handle. leftRunningLine imports stripControlChars from scripts/state-rules.ts, an earlier authority of the
 * same row, so the region holds it once. EMBED_SPEC_COUNT stays 9.
 * Plan 50-02 (2026-12-21, WIN-01, WIN-04, C2, D-06) adds scripts/context-io.ts realPathNative to the upstream.ts row:
 * upstreamGitOpen canonicalizes the source path, the product root and git's top-level with that one native real-path
 * function, so a checkout under an 8.3 short name (RUNNER~1 on windows-latest) is the top of its git checkout and the
 * inside-the-product refusal cannot fail open on a mixed spelling (research Pitfall 1). scripts/upstream-git.ts imports
 * it from scripts/context-io.ts, an earlier authority of the same row. EMBED_SPEC_COUNT stays 9.
 * Plan 50-02 (2026-12-21, WIN-01, C1, D-15) adds scripts/context-io.ts relBelowRoot to the state-check.ts and
 * trace-render.ts rows: readTraceText and relOfPath ask that one predicate whether a path the trace model composed as
 * `<root>/<rel>` is strictly below the root, and take its `/`-joined relative path, instead of a hand-written isWithin
 * test over the `/`-composed spelling, which on win32 (host separator `\`) put no composed path below the root.
 * relBelowRoot reaches isWithin, a root of both rows already. EMBED_SPEC_COUNT stays 9.
 * Plan 50-05 (2026-12-21, WIN-01, C4, D-06) adds a scripts/context-io.ts authority with the root realPathNative to the
 * recover.ts row, after scripts/claim.ts and before scripts/recover-model.ts: recover compares a worktree folder, the
 * worktree list git printed and git's top-level through that one native real-path function on both sides, so an 8.3
 * short spelling of the temporary folder (RUNNER~1 on windows-latest, which the JS realpathSync keeps) cannot hide an
 * agent worktree or read a retry worktree as another checkout (research Pitfall 1). realPathNative reaches only node:fs.
 * EMBED_SPEC_COUNT stays 9.
 */
export const EMBED_SPECS = Object.freeze([
    {
        target: "scripts/runnable-ref/state-check.ts",
        authorities: [
            {
                module: "install/state-layout.ts",
                roots: [
                    "BUDGETS",
                    "BOARD_REL",
                    "LAYOUT_MARKER_REL",
                    "LAYOUT_MARKER_CONTENT",
                    "TICKETS_REL",
                    "NFR_DIR_REL",
                    "TRACE_DIR_REL",
                    "TRACEABILITY_REL",
                    "NFR_CATALOG_REL",
                    "PROGRESS_REL",
                    "DECISIONS_REL",
                    "DECISIONS_ARCHIVE_REL",
                    "QUEUE_DONE_REL",
                    "QUEUE_DONE_ARCHIVE_REL",
                    "QUEUE_CLAIMED_REL",
                    "QUEUE_PENDING_REL",
                    "CONTEXT_REL",
                    "CONTEXT_ARCHIVE_REL",
                    "BUILD_REQUESTS_REL",
                    "FACTORY_CONFIG_REL",
                ],
            },
            { module: "install/consult-pin.ts", roots: ["consultRiskPinFindings"] },
            {
                module: "scripts/state-rules.ts",
                roots: [
                    "markerState",
                    "formatMarkerWarning",
                    "boardBudgetFindings",
                    "doneRowFindings",
                    "indexLineFindings",
                    "fileBytesFinding",
                    "budgetEntryNames",
                    "recordEntryNames",
                    "parseNfrIndex",
                    "nfrIntegrityFindings",
                    "progressEntries",
                    "doneRowCount",
                    "rollableSurfaces",
                    "formatRollable",
                    "progressBytesFinding",
                    "moveOnlyFindings",
                    "integrityFinding",
                    "unmeasuredFinding",
                    "formatFinding",
                    "sortFindings",
                    "stripControlChars",
                    "isCalendarDate",
                ],
            },
            {
                module: "scripts/board-model.ts",
                roots: ["parseBoard", "normalizeDocument", "stripHtmlComments", "isTicketId"],
            },
            { module: "scripts/frontmatter.ts", roots: ["sectionEndIndex", "unfencedHeadingIndices"] },
            {
                module: "scripts/trace-model.ts",
                roots: [
                    "TRACE_GENERATED_HEADER",
                    "buildTraceRows",
                    "collectTraceNotes",
                    "planTraceTree",
                    "planCompleteTraceTree",
                    "caseFoldCollisions",
                    "isGeneratedTraceText",
                    "compareTraceTree",
                    "TRACE_FILE_MAX_BYTES",
                    "isTicketRef",
                ],
            },
            {
                module: "scripts/context-io.ts",
                roots: [
                    "readRegularFileOrNull",
                    "readRawNotesWithSkips",
                    "recordFromParsed",
                    "NOTE_SKIP_ARMS",
                    "entryPresence",
                    "readTaskNoteRefs",
                    "listContextTasks",
                    "rootChainPresence",
                    "isWithin",
                    "relBelowRoot",
                    "ROOT_CHAIN_LINK_REFUSAL",
                    "HUMAN_STAMP_RE",
                ],
            },
            {
                module: "scripts/claim.ts",
                roots: ["subtaskRefFolder", "isSafeQueueName", "isOrchestratorName", "unqueuedNotes", "wasReturned"],
            },
            { module: "scripts/upstream-model.ts", roots: ["UPSTREAM_SOURCE_ID_RE", "UPSTREAM_OBJECT_ID_RE", "UPSTREAM_ID_RE"] },
            {
                module: "scripts/build-request-model.ts",
                roots: ["parseBuildRequestDocument", "buildRequestIdOfFileName", "BUILD_REQUEST_READ_MAX_BYTES"],
            },
            { module: "scripts/runnable-stamp.ts", roots: ["readRunnableStamp"] },
        ],
    },
    {
        target: "scripts/runnable-ref/trace-render.ts",
        authorities: [
            {
                module: "install/state-layout.ts",
                roots: ["CONTEXT_REL", "CONTEXT_ARCHIVE_REL", "TRACE_DIR_REL", "TRACEABILITY_REL"],
            },
            { module: "scripts/state-rules.ts", roots: ["stripControlChars"] },
            { module: "scripts/board-model.ts", roots: ["isTicketId"] },
            {
                module: "scripts/trace-model.ts",
                roots: [
                    "TRACE_GENERATED_HEADER",
                    "classifyRef",
                    "isTicketRef",
                    "buildTraceRows",
                    "renderTicketTrace",
                    "renderTraceIndex",
                    "traceFileName",
                    "collectTraceNotes",
                    "planTraceTree",
                    "planCompleteTraceTree",
                    "traceFileNameRefusals",
                    "compareCodeUnits",
                    "ownedTraceEntries",
                    "caseFoldCollisions",
                    "isGeneratedTraceText",
                    "compareTraceTree",
                    "TRACE_FILE_MAX_BYTES",
                ],
            },
            {
                module: "scripts/context-io.ts",
                roots: [
                    "readRawNotesWithSkips",
                    "recordFromParsed",
                    "readRegularFileOrNull",
                    "atomicWrite",
                    "NOTE_SKIP_ARMS",
                    "entryPresence",
                    "readTaskNoteRefs",
                    "listContextTasks",
                    "rootChainPresence",
                    "isWithin",
                    "relBelowRoot",
                    "ROOT_CHAIN_LINK_REFUSAL",
                ],
            },
        ],
    },
    {
        target: "scripts/runnable-ref/state-roll.ts",
        authorities: [
            {
                module: "install/state-layout.ts",
                roots: ["BOARD_REL", "ARCHIVE_REL", "BOARD_DONE_ARCHIVE_REL", "PROGRESS_REL", "PROGRESS_ARCHIVE_REL", "BUDGETS"],
            },
            {
                module: "scripts/state-rules.ts",
                roots: [
                    "planDoneRoll",
                    "planArchiveInsert",
                    "doneDuplicateRefusal",
                    "planProgressRoll",
                    "planProgressAppend",
                    "lineEndingRefusal",
                    "assembleRoll",
                    "checkConservation",
                    "executeRoll",
                    "utf8Bytes",
                    "stripControlChars",
                ],
            },
            { module: "scripts/board-model.ts", roots: ["parseBoard", "normalizeDocument", "stripHtmlComments"] },
            { module: "scripts/frontmatter.ts", roots: ["sectionEndIndex"] },
            {
                module: "scripts/context-io.ts",
                roots: ["readRegularFileOrNull", "atomicWrite", "rootChainPresence", "isWithin", "ROOT_CHAIN_LINK_REFUSAL"],
            },
        ],
    },
    {
        target: "scripts/runnable-ref/claim.ts",
        authorities: [
            {
                module: "install/state-layout.ts",
                roots: [
                    "GRUGOPS_DIR_REL",
                    "CONTEXT_REL",
                    "CONTEXT_THREADS_SUBDIR",
                    "QUEUE_REL",
                    "QUEUE_PENDING_REL",
                    "QUEUE_CLAIMED_REL",
                    "QUEUE_DONE_REL",
                ],
            },
            { module: "scripts/state-rules.ts", roots: ["stripControlChars"] },
            {
                module: "scripts/consult-model.ts",
                roots: [
                    "CONSULT_LENS_SLOTS",
                    "CONSULT_DYNAMIC_SLOT",
                    "CONSULT_ADAPTER_PREFIX",
                    "CONSULT_ROLE_STEM",
                    "CONSULT_THREAD_PREFIX",
                    "LENS_NAME_RE",
                    "lensAdapterSlot",
                    "lensThreadFileName",
                    "lensThreadNameLens",
                    "parseLensThread",
                ],
            },
            {
                module: "scripts/claim.ts",
                roots: [
                    "claimPending",
                    "completeTask",
                    "renderNowRunning",
                    "claimRecordFields",
                    "subtaskRefFolder",
                    "noteSinceClaim",
                    "lensThreadRefusal",
                    "claimedCount",
                    "freeSlots",
                    "parseQueueConfig",
                    "sweepQueue",
                    "hostId",
                    "claimOrigin",
                    "pidLiveness",
                    "classifyClaimOrigin",
                    "releaseClaim",
                    "adoptClaim",
                ],
            },
            {
                module: "scripts/context-io.ts",
                roots: [
                    "rootChainPresence",
                    "isWithin",
                    "ROOT_CHAIN_LINK_REFUSAL",
                    "readRegularFileOrNull",
                    "readRawNotesWithSkips",
                    "recordFromParsed",
                    "NOTE_FILE_MAX_BYTES",
                ],
            },
        ],
    },
    {
        target: "scripts/runnable-ref/note.ts",
        authorities: [
            { module: "install/state-layout.ts", roots: ["GRUGOPS_DIR_REL", "CONTEXT_REL", "CONTEXT_THREADS_SUBDIR"] },
            { module: "scripts/state-rules.ts", roots: ["stripControlChars"] },
            {
                module: "scripts/consult-model.ts",
                roots: ["CONSULT_THREAD_PREFIX", "CONSULT_ROLE_STEM", "LENS_NAME_RE", "lensThreadFileName", "renderLensThread", "parseLensThread"],
            },
            {
                module: "scripts/checkpoints.ts",
                roots: ["CHECKPOINTS", "CHECKPOINT_DEFAULTS", "STRICTEST_MATRIX", "canonicalizeDisposition"],
            },
            {
                module: "scripts/context-io.ts",
                roots: [
                    "appendNote",
                    "render",
                    "NOTE_KINDS",
                    "rootChainPresence",
                    "isWithin",
                    "ROOT_CHAIN_LINK_REFUSAL",
                    "readRegularFileOrNull",
                    "NOTE_FILE_MAX_BYTES",
                    "canonicalRoleName",
                    "NoteRefusal",
                ],
            },
        ],
    },
    {
        target: "scripts/runnable-ref/upstream.ts",
        authorities: [
            { module: "install/state-layout.ts", roots: ["GRUGOPS_DIR_REL", "BUILD_REQUESTS_REL"] },
            { module: "scripts/state-rules.ts", roots: ["stripControlChars", "isCalendarDate", "recordEntryNames"] },
            { module: "scripts/trace-model.ts", roots: ["UPSTREAM_REF_PREFIX", "isTicketRef"] },
            { module: "scripts/board-model.ts", roots: ["normalizeDocument", "isTicketId"] },
            {
                module: "scripts/context-io.ts",
                roots: [
                    "rootChainPresence",
                    "isWithin",
                    "ROOT_CHAIN_LINK_REFUSAL",
                    "readRegularFileOrNull",
                    "entryPresence",
                    "HUMAN_STAMP_RE",
                    "realPathNative",
                ],
            },
            { module: "scripts/frontmatter.ts", roots: ["unfencedHeadingIndices", "sectionEndIndex"] },
            {
                module: "scripts/upstream-model.ts",
                roots: [
                    "parseUpstreamConfig",
                    "sourcePathFindings",
                    "isManifestPath",
                    "parseManifest",
                    "upstreamRef",
                    "objectFormatOf",
                    "gitBlobId",
                    "fenceLines",
                    "pinState",
                    "checkExitCode",
                    "formatCheckLine",
                    "UPSTREAM_READ_MAX_BYTES",
                    "UPSTREAM_NONE_DECLARED_LINE",
                    "UPSTREAM_SOURCE_ID_RE",
                    "UPSTREAM_OBJECT_ID_RE",
                    "UPSTREAM_ID_RE",
                    "UPSTREAM_ESCALATION_DAYS_DEFAULT",
                    "upstreamIdFacts",
                    "upstreamChangedIds",
                    "UpstreamManifestAt",
                    "upstreamManifestAtOf",
                ],
            },
            {
                module: "scripts/upstream-git.ts",
                roots: [
                    "upstreamGitCommitProblem",
                    "upstreamGitManifestAt",
                    "upstreamGitListedBlobs",
                    "upstreamGitDescends",
                    "upstreamGitAnswers",
                    "upstreamGitAnswer",
                    "upstreamGitText",
                    "upstreamGitEntryAtPin",
                    "upstreamGitBlobText",
                    "upstreamGitUnknownBecause",
                    "UpstreamGitUnknown",
                    "UPSTREAM_GIT_REGULAR_FILE_MODES",
                ],
            },
            {
                module: "scripts/build-request-model.ts",
                roots: [
                    "BUILD_REQUEST_READ_MAX_BYTES",
                    "buildRequestIdOfFileName",
                    "compareBuildRequestIds",
                    "parseBuildRequestDocument",
                    "formatBuildRequestReportLine",
                    "buildRequestReportExitCode",
                    "buildRequestChangedSinceCarried",
                    "buildRequestLastMoveDate",
                    "buildRequestWaitDays",
                    "buildRequestIsOverdue",
                    "buildRequestOverlaps",
                ],
            },
            { module: "scripts/runnable-stamp.ts", roots: ["readRunnableStamp"] },
        ],
    },
    {
        target: "scripts/runnable-ref/run-bounded.ts",
        authorities: [
            { module: "install/state-layout.ts", roots: ["GRUGOPS_DIR_REL"] },
            { module: "scripts/state-rules.ts", roots: ["stripControlChars"] },
            {
                module: "scripts/bounded-run-model.ts",
                roots: [
                    "BOUNDED_RUN_DEFAULTS",
                    "RUN_BOUNDED_EXIT",
                    "parseBoundedRunConfig",
                    "parseTimeArg",
                    "parseMemoryArg",
                    "memoryBytesFromPercent",
                    "formatGiB",
                    "parseProcStat",
                    "parsePsLine",
                    "LEFT_SHOWN",
                    "parseLeftHandle",
                    "formatLeftHandle",
                    "leftRunningLine",
                ],
            },
        ],
    },
    {
        target: "scripts/runnable-ref/recover.ts",
        authorities: [
            { module: "scripts/state-rules.ts", roots: ["stripControlChars"] },
            { module: "scripts/claim.ts", roots: ["isSafeQueueName"] },
            { module: "scripts/context-io.ts", roots: ["realPathNative"] },
            {
                module: "scripts/recover-model.ts",
                roots: [
                    "SALVAGE_BRANCH_PREFIX",
                    "SALVAGE_IDENTITY",
                    "recoverGitEnv",
                    "salvageIdentityEnv",
                    "salvageBranchName",
                    "salvageCommitMessage",
                    "parsePorcelainZ",
                    "onlyFactoryState",
                    "parseWorktreeListZ",
                    "classifyWorktreeRemoval",
                    "worktreeListFingerprint",
                    "parseRemovalAnswer",
                    "LEFT_OUT_REASON",
                    "planSnapshot",
                    "unheldChanges",
                    "parseIndexEntriesZ",
                    "worktreeRecordFor",
                    "REFUSED_REASON",
                    "salvageLeftLines",
                ],
            },
        ],
    },
    {
        target: "install/state-migrate.ts",
        kind: "module",
        authorities: [
            {
                module: "scripts/board-model.ts",
                roots: ["parseBoard", "splitRow", "normalizeDocument", "stripHtmlComments", "isTicketId", "parseTicketDocument"],
            },
            { module: "scripts/board-read.ts", roots: ["ticketStem"] },
            { module: "scripts/frontmatter.ts", roots: ["sectionEndIndex"] },
            { module: "scripts/context-io.ts", roots: ["TASK_NAME_RE"] },
            {
                module: "scripts/state-rules.ts",
                roots: [
                    "planDoneRoll",
                    "planArchiveInsert",
                    "doneDuplicateRefusal",
                    "planProgressRoll",
                    "planProgressAppend",
                    "assembleRoll",
                    "checkConservation",
                    "executeRoll",
                    "lineEndings",
                    "lineEndingRefusal",
                    "utf8Bytes",
                    "boardBudgetFindings",
                    "doneRowFindings",
                    "indexLineFindings",
                    "fileBytesFinding",
                    "progressBytesFinding",
                    "budgetEntryNames",
                    "parseNfrIndex",
                    "nfrLinkTarget",
                    "markerState",
                    "stripControlChars",
                    "formatFinding",
                    "sortFindings",
                ],
            },
        ],
    },
]);
/**
 * A pinned integer, not a derivation: scripts/generate-runnable-embeds.test.ts asserts it equals
 * EMBED_SPECS.length, so a row added or removed without moving this pin fails red.
 * 2026-10-22, plan 37-03: one row, the state checker.
 * 2026-10-22, plan 37-06: two rows; the second is the host trace renderer (SPLIT-03, D-01).
 * 2026-10-22, plan 37-10: three rows; the third is the Done roll, scripts/runnable-ref/state-roll.ts (SPLIT-06, D-08).
 * 2026-10-28, plan 38-02: four rows; the fourth is the migrate planner, install/state-migrate.ts, of kind `module`.
 * 2026-11-04, plan 41-03: five rows; the new one is the host queue tool, scripts/runnable-ref/claim.ts (RUN-05, D-01).
 * 2026-11-05, plan 41-07: six rows; the new one is the host note writer, scripts/runnable-ref/note.ts (RUN-02, D-35).
 * 2026-11-25, plan 44-01: seven rows; the new one is the host upstream reader, scripts/runnable-ref/upstream.ts (UP-01, D-08).
 * 2026-12-17, plan 49-01: eight rows; the new one is the host bounded runner, scripts/runnable-ref/run-bounded.ts (BOUND-01, D-07).
 * 2026-12-17, plan 49-04: nine rows; the new one is the host recovery runnable, scripts/runnable-ref/recover.ts (RECOV-02, D-15).
 */
export const EMBED_SPEC_COUNT = 9;
/** Names the generator never embeds, each with the reason it gives. */
const REFUSED_NAMES = Object.freeze({
    LEGACY_STATE_ROOT_REL: "its quoted value is the spelling the old-state-path gate counts (research Pitfall 2); choose roots whose " +
        "closure does not reach it",
});
// ── The compiler, acquired at run time ─────────────────────────────────────────────────────────────────
let compilerMemo;
/** The TypeScript compiler API, resolved from this module's own location, or a named refusal. */
function compiler() {
    if (compilerMemo !== undefined)
        return compilerMemo;
    try {
        compilerMemo = createRequire(import.meta.url)("typescript");
    }
    catch (e) {
        throw new Error("generate-runnable-embeds: the TypeScript compiler could not be loaded from this checkout " +
            `(${e.message}). This generator is a development tool: run it from a checkout after npm ci.`);
    }
    return compilerMemo;
}
/** The identifiers a destructuring or plain binding name declares. */
function bindingNames(ts, name) {
    if (ts.isIdentifier(name))
        return [name.text];
    const out = [];
    for (const el of name.elements) {
        if (ts.isBindingElement(el))
            out.push(...bindingNames(ts, el.name));
    }
    return out;
}
/** True for an identifier in a position that names a member rather than referring to a declaration. */
function isMemberName(ts, id) {
    const p = id.parent;
    if (p === undefined)
        return false;
    if (ts.isPropertyAccessExpression(p) && p.name === id)
        return true;
    if (ts.isQualifiedName(p) && p.right === id)
        return true;
    if ((ts.isPropertyAssignment(p) ||
        ts.isPropertyDeclaration(p) ||
        ts.isPropertySignature(p) ||
        ts.isMethodDeclaration(p) ||
        ts.isMethodSignature(p) ||
        ts.isGetAccessorDeclaration(p) ||
        ts.isSetAccessorDeclaration(p) ||
        ts.isEnumMember(p)) &&
        p.name === id) {
        return true;
    }
    if (ts.isBindingElement(p) && p.propertyName === id)
        return true;
    return false;
}
/**
 * The authority of the row that `specifier` names, or null. Only a relative `.js` specifier can name one: it resolves
 * against `module`'s own directory, with `.js` read as `.ts`. A bare specifier that happens to spell a row module's
 * path names a package, and stays refused.
 */
function rowSibling(module, specifier, rowModules) {
    if (!/^\.\.?\//.test(specifier) || !specifier.endsWith(".js"))
        return null;
    const resolved = posix.join(posix.dirname(module), `${specifier.slice(0, -".js".length)}.ts`);
    return rowModules.includes(resolved) ? resolved : null;
}
/** The closure of `roots` in the authority at `root`/`module`, one of the row's `rowModules`. */
function closeAuthority(root, authority, rowModules) {
    const ts = compiler();
    const abs = join(root, ...authority.module.split("/"));
    let text;
    try {
        text = readFileSync(abs, "utf8");
    }
    catch (e) {
        throw new Error(`generate-runnable-embeds: cannot read the authority ${authority.module} (${e.message})`);
    }
    // noResolve and noLib: the checker binds this one file, so a name resolves to a declaration in it or to one
    // of its import bindings; an imported module is never loaded, and a global resolves to nothing.
    const host = ts.createCompilerHost({}, true);
    const original = host.getSourceFile.bind(host);
    host.getSourceFile = (fileName, languageVersion, onError, shouldCreate) => fileName === abs
        ? ts.createSourceFile(fileName, text, languageVersion, true, ts.ScriptKind.TS)
        : original(fileName, languageVersion, onError, shouldCreate);
    const program = ts.createProgram({
        rootNames: [abs],
        options: {
            noLib: true,
            noResolve: true,
            noEmit: true,
            types: [],
            target: ts.ScriptTarget.ES2022,
            module: ts.ModuleKind.ESNext,
        },
        host,
    });
    const sf = program.getSourceFile(abs);
    if (sf === undefined)
        throw new Error(`generate-runnable-embeds: the compiler did not load ${authority.module}`);
    const checker = program.getTypeChecker();
    const byName = new Map();
    const namesOf = new Map();
    const importsByDecl = new Map();
    for (const st of sf.statements) {
        if (ts.isImportDeclaration(st)) {
            const clause = st.importClause;
            if (clause === undefined || !ts.isStringLiteral(st.moduleSpecifier))
                continue;
            const specifier = st.moduleSpecifier.text;
            if (clause.name !== undefined) {
                importsByDecl.set(clause, {
                    local: clause.name.text,
                    specifier,
                    form: "default",
                    imported: "default",
                    typeOnly: clause.isTypeOnly,
                });
            }
            const nb = clause.namedBindings;
            if (nb !== undefined && ts.isNamespaceImport(nb)) {
                importsByDecl.set(nb, { local: nb.name.text, specifier, form: "namespace", imported: "*", typeOnly: clause.isTypeOnly });
            }
            else if (nb !== undefined) {
                for (const el of nb.elements) {
                    importsByDecl.set(el, {
                        local: el.name.text,
                        specifier,
                        form: "named",
                        imported: (el.propertyName ?? el.name).text,
                        typeOnly: clause.isTypeOnly || el.isTypeOnly,
                    });
                }
            }
            continue;
        }
        let names = [];
        if ((ts.isFunctionDeclaration(st) ||
            ts.isClassDeclaration(st) ||
            ts.isInterfaceDeclaration(st) ||
            ts.isTypeAliasDeclaration(st) ||
            ts.isEnumDeclaration(st)) &&
            st.name !== undefined) {
            names = [st.name.text];
        }
        else if (ts.isVariableStatement(st)) {
            names = st.declarationList.declarations.flatMap((d) => bindingNames(ts, d.name));
        }
        if (names.length === 0)
            continue;
        namesOf.set(st, names);
        for (const n of names)
            byName.set(n, [...(byName.get(n) ?? []), st]);
    }
    const included = new Set();
    const used = new Map();
    const siblings = new Map();
    const queue = [];
    const topLevelOf = (node) => {
        let n = node;
        while (n.parent !== undefined && !ts.isSourceFile(n.parent))
            n = n.parent;
        return n.parent === sf ? n : undefined;
    };
    const visit = (node) => {
        if (ts.isIdentifier(node) && !isMemberName(ts, node)) {
            const p = node.parent;
            const symbol = p !== undefined && ts.isShorthandPropertyAssignment(p) && p.name === node
                ? checker.getShorthandAssignmentValueSymbol(p)
                : checker.getSymbolAtLocation(node);
            for (const decl of symbol?.declarations ?? []) {
                const binding = importsByDecl.get(decl);
                if (binding !== undefined) {
                    if (!binding.specifier.startsWith("node:")) {
                        const sibling = rowSibling(authority.module, binding.specifier, rowModules);
                        if (sibling !== null) {
                            siblings.set(binding.local, { ...binding, sibling });
                            continue;
                        }
                        throw new Error(`generate-runnable-embeds: the closure of ${authority.roots.join(", ")} in ${authority.module} reaches ` +
                            `"${binding.local}", imported from "${binding.specifier}", which is not a node: builtin. A host ` +
                            "runnable may import node: builtins only, so this closure cannot be embedded. Choose other roots, " +
                            "or move what they need into an import-free module.");
                    }
                    used.set(binding.local, binding);
                    continue;
                }
                const top = topLevelOf(decl);
                if (top !== undefined && namesOf.has(top) && !included.has(top))
                    queue.push(...(namesOf.get(top) ?? []));
            }
        }
        ts.forEachChild(node, visit);
    };
    queue.push(...authority.roots);
    for (const r of authority.roots) {
        if (!byName.has(r)) {
            throw new Error(`generate-runnable-embeds: "${r}" is not a top-level declaration of ${authority.module}`);
        }
    }
    while (queue.length > 0) {
        const name = queue.shift();
        const refusal = REFUSED_NAMES[name];
        if (refusal !== undefined) {
            throw new Error(`generate-runnable-embeds: the closure of ${authority.roots.join(", ")} in ${authority.module} reaches ` +
                `${name}, which is never embedded: ${refusal}.`);
        }
        for (const st of byName.get(name) ?? []) {
            if (included.has(st))
                continue;
            included.add(st);
            for (const n of namesOf.get(st) ?? [])
                if (n !== name)
                    queue.push(n);
            visit(st);
        }
    }
    const ordered = sf.statements.filter((st) => included.has(st));
    return {
        module: authority.module,
        statements: ordered.map((st) => st.getText(sf)),
        names: ordered.flatMap((st) => namesOf.get(st) ?? []),
        imports: [...used.values()],
        siblingImports: [...siblings.values()],
    };
}
// ── Rendering one region ───────────────────────────────────────────────────────────────────────────────
/** Code-unit order, never the host locale's. */
function compareCodeUnits(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}
/** The one import element spelling: `name`, or `imported as local`, as the authority wrote it. */
function elementText(b) {
    return b.imported === b.local ? b.local : `${b.imported} as ${b.local}`;
}
/** Who owns the three generated stamp names, in a refusal. */
const STAMP_LINES_OWNER = "the generated build stamp lines (scripts/runnable-stamp.ts)";
/**
 * Throws unless `sibling`, reached from the closure at index `at` of `closures`, is a named import with no rename of
 * a name an earlier authority of the row embeds (plan 41-07, D-35). The name resolves inside the region only then. Each
 * refusal names what it met.
 */
function refuseRowSibling(spec, closures, at, sibling) {
    const importer = closures[at].module;
    const reached = `${spec.target}: ${importer} reaches "${sibling.local}", imported from ${sibling.sibling}`;
    if (sibling.form !== "named") {
        throw new Error(`generate-runnable-embeds: ${reached}, as a ${sibling.form} binding. A region holds declarations and no module ` +
            "object, so only a named import of a row sibling can resolve there.");
    }
    if (sibling.imported !== sibling.local) {
        throw new Error(`generate-runnable-embeds: ${reached}, renamed from "${sibling.imported}". The region declares the name the ` +
            "sibling gave it, so a renamed binding resolves to nothing. Import it under its own name.");
    }
    const source = closures.findIndex((c) => c.module === sibling.sibling);
    if (source >= at) {
        throw new Error(`generate-runnable-embeds: ${reached}, which the row lists at or after ${importer}. A top-level constant must be ` +
            `declared before a later one reads it, so list ${sibling.sibling} first.`);
    }
    if (!closures[source].names.includes(sibling.imported)) {
        throw new Error(`generate-runnable-embeds: ${spec.target}: "${sibling.imported}", which ${importer} imports from ` +
            `${sibling.sibling}, is not in that authority's closure. Add it to the roots of ${sibling.sibling}.`);
    }
}
/**
 * The import lines and declarations a fresh derivation gives for `spec`, without the markers and without the
 * build stamp lines. Throws on every refusal the module header lists.
 */
export function deriveBody(spec, root = ROOT) {
    const modules = spec.authorities.map((a) => a.module);
    const repeated = modules.find((m, i) => modules.indexOf(m) !== i);
    if (repeated !== undefined) {
        throw new Error(`generate-runnable-embeds: ${spec.target} lists the authority ${repeated} twice; list it once with every root`);
    }
    const closures = spec.authorities.map((a) => closeAuthority(root, a, modules));
    closures.forEach((closure, at) => {
        for (const sibling of closure.siblingImports)
            refuseRowSibling(spec, closures, at, sibling);
    });
    // One name, one owner, across every authority's declarations and imports in this target. A name an authority
    // declares in more than one statement (a function's overloads) is one declaration of that authority. The three
    // names the build stamp lines declare are claimed first (plan 37-24), so an authority that declares or imports
    // one of them is refused by name.
    const owner = new Map();
    for (const n of RUNNABLE_STAMP_DECLARED_NAMES)
        owner.set(n, STAMP_LINES_OWNER);
    const importOf = new Map();
    const claim = (name, module) => {
        const prior = owner.get(name);
        if (prior !== undefined && prior !== module) {
            throw new Error(`generate-runnable-embeds: ${spec.target} would embed two declarations named "${name}", one from ${prior} ` +
                `and one from ${module}. One of the two would silently win, so the region is refused. Rename one, or ` +
                "choose roots whose closures do not both reach that name.");
        }
        owner.set(name, module);
    };
    for (const c of closures) {
        for (const n of c.names)
            claim(n, c.module);
    }
    for (const c of closures) {
        for (const b of c.imports) {
            const prior = importOf.get(b.local);
            if (prior !== undefined) {
                if (prior.specifier !== b.specifier || prior.form !== b.form || prior.imported !== b.imported) {
                    throw new Error(`generate-runnable-embeds: ${spec.target} would embed two imports named "${b.local}": ` +
                        `${prior.form} "${prior.imported}" from "${prior.specifier}" and ${b.form} "${b.imported}" from ` +
                        `"${b.specifier}" (the second reached from ${c.module}).`);
                }
                if (!b.typeOnly && prior.typeOnly)
                    importOf.set(b.local, b);
                continue;
            }
            const declared = owner.get(b.local);
            if (declared !== undefined) {
                throw new Error(`generate-runnable-embeds: ${spec.target} would embed a declaration named "${b.local}" from ${declared} ` +
                    `and an import of the same name reached from ${c.module}.`);
            }
            importOf.set(b.local, b);
        }
    }
    const bySpecifier = new Map();
    for (const b of importOf.values())
        bySpecifier.set(b.specifier, [...(bySpecifier.get(b.specifier) ?? []), b]);
    const importLines = [];
    for (const specifier of [...bySpecifier.keys()].sort(compareCodeUnits)) {
        const bindings = bySpecifier.get(specifier) ?? [];
        const named = bindings
            .filter((b) => b.form === "named")
            .sort((a, b) => compareCodeUnits(elementText(a), elementText(b)))
            .map((b) => (b.typeOnly ? `type ${elementText(b)}` : elementText(b)));
        if (named.length > 0)
            importLines.push(`import { ${named.join(", ")} } from ${JSON.stringify(specifier)};`);
        for (const b of bindings.filter((x) => x.form !== "named").sort((a, x) => compareCodeUnits(a.local, x.local))) {
            const kw = b.typeOnly ? "import type" : "import";
            importLines.push(b.form === "namespace"
                ? `${kw} * as ${b.local} from ${JSON.stringify(specifier)};`
                : `${kw} ${b.local} from ${JSON.stringify(specifier)};`);
        }
    }
    const body = [];
    for (const c of closures) {
        body.push(`// from ${c.module}`);
        body.push(...c.statements);
    }
    for (const line of body.join("\n").split("\n")) {
        if (line === EMBED_OPEN || line === EMBED_CLOSE) {
            throw new Error(`generate-runnable-embeds: an embedded declaration for ${spec.target} holds a region marker line`);
        }
    }
    return { imports: importLines, declarations: body };
}
/** The file name a target is installed and run under: its basename, `.ts` changed to `.js`. */
function runnableFileName(target) {
    const base = target.split("/").pop() ?? target;
    if (!base.endsWith(".ts"))
        throw new Error(`generate-runnable-embeds: the target ${target} is not a .ts source`);
    return `${base.slice(0, -".ts".length)}.js`;
}
/** The stamp over bodies already derived, in `set` order. */
function stampOver(set, bodies) {
    const hash = createHash("sha256");
    set.forEach((spec, i) => {
        const body = bodies[i];
        hash.update(spec.target, "utf8");
        hash.update("\0", "utf8");
        hash.update([...body.imports, ...body.declarations].join("\n"), "utf8");
        hash.update("\0", "utf8");
    });
    return `sha256:${hash.digest("hex")}`;
}
/**
 * The build stamp of `set`: `sha256:` and the hex sha256 of, for each runnable spec in `set` order (a module row is
 * skipped, plan 38-02), its target, a NUL byte, its generated body (deriveBody's import lines and declarations,
 * joined by newlines) and a NUL byte. Computed from the authorities, never read from a region, so a hand-edited
 * stamp is stale.
 */
export function runnableSetStamp(set, root = ROOT) {
    const runnables = runnableSpecs(set);
    return stampOver(runnables, runnables.map((s) => deriveBody(s, root)));
}
/**
 * The region a fresh derivation gives for `spec`, markers included: the import lines, the three build stamp lines
 * for the runnable rows of `set` (none for a module row, plan 38-02), then the declarations. `spec` must be a member of `set` (by identity); the generator and the freshness
 * gate pass EMBED_SPECS. Throws on every refusal the module header lists, and when `spec` is not in `set`.
 */
export function deriveRegion(spec, root = ROOT, set = EMBED_SPECS) {
    const at = set.indexOf(spec);
    if (at === -1) {
        throw new Error(`generate-runnable-embeds: ${spec.target} is not a member of the spec set its build stamp is computed over, so ` +
            "its region cannot be derived");
    }
    // A module row's region is its import lines and declarations only (plan 38-02): no stamp line, and the
    // runnables' stamp and RUNNABLE_SET are computed over the runnable rows alone, so adding a module row changes
    // no byte of any runnable's region.
    if (embedKind(spec) === "module") {
        const own = deriveBody(spec, root);
        return [EMBED_OPEN, ...own.imports, ...own.declarations, EMBED_CLOSE].join("\n");
    }
    const runnables = runnableSpecs(set);
    const bodies = runnables.map((s) => deriveBody(s, root));
    const own = bodies[runnables.indexOf(spec)];
    const stampLines = formatRunnableStampLines(stampOver(runnables, bodies), runnables.map((s) => runnableFileName(s.target)), runnableFileName(spec.target));
    return [EMBED_OPEN, ...own.imports, ...stampLines, ...own.declarations, EMBED_CLOSE].join("\n");
}
/**
 * The [start, end) offsets of every generated region in `text`. A region runs from the start of a line that is
 * exactly EMBED_OPEN to the end of the next line that is exactly EMBED_CLOSE, its newline excluded. A marker
 * that appears inside other text (a string literal, a comment after code) is not a marker. Throws on an open
 * marker with no close, a close with no open, and a region opened inside another.
 */
export function regionSpans(text) {
    const spans = [];
    let open = null;
    let offset = 0;
    for (const raw of text.split("\n")) {
        const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
        if (line === EMBED_OPEN) {
            if (open !== null)
                throw new Error("generate-runnable-embeds: a region is opened inside another region");
            open = offset;
        }
        else if (line === EMBED_CLOSE) {
            if (open === null)
                throw new Error("generate-runnable-embeds: a region close marker has no open marker");
            spans.push([open, offset + line.length]);
            open = null;
        }
        offset += raw.length + 1;
    }
    if (open !== null)
        throw new Error("generate-runnable-embeds: a region open marker has no close marker");
    return spans;
}
/**
 * The target's source with its one region replaced by a fresh derivation, in the rewriteHookEntry shape:
 * `changed` is true when the text differs from the file. Throws when either marker is missing, when the
 * target carries more than one region, and on every derivation refusal.
 */
export function rewriteRunnable(spec, root = ROOT) {
    const path = join(root, ...spec.target.split("/"));
    const src = readFileSync(path, "utf8");
    let spans;
    try {
        spans = regionSpans(src);
    }
    catch (e) {
        throw new Error(`generate-runnable-embeds: the region markers are missing or unbalanced in ${spec.target}: ${e.message}`);
    }
    if (spans.length !== 1) {
        throw new Error(`generate-runnable-embeds: ${spec.target} must carry exactly one region between the marker lines, and it ` +
            `carries ${spans.length}. The region markers are missing.`);
    }
    const [a, b] = spans[0];
    const next = src.slice(0, a) + deriveRegion(spec, root, EMBED_SPECS) + src.slice(b);
    return { changed: next !== src, text: next };
}
const isEntry = isEntrypoint(import.meta.url);
if (isEntry) {
    let changedCount = 0;
    for (const spec of EMBED_SPECS) {
        const { changed, text } = rewriteRunnable(spec, ROOT);
        if (changed) {
            writeFileSync(join(ROOT, ...spec.target.split("/")), text, "utf8");
            changedCount++;
        }
    }
    process.stdout.write(`Wrote runnable embeds: ${EMBED_SPECS.length} target(s), ${changedCount} changed` +
        `${changedCount === 0 ? " (unchanged)" : ""}.\n`);
    process.exit(0);
}
