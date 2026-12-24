// note-read-sites.test.ts — READ-1 over every read site of note.js (plan 41-12, RUN-02, RUN-05, T-41-52).
//
// THE RULE. A sealed note decides whether `claim.js done` frees a slot, so a read that fails in note.js never reports a
// note: it never ends exit 0 and it never prints `noted`. It ends exit 2 with one `Error: ` line, or exit 1 with one
// `refused` line, because admit() refuses on an unreadable config. If the failed read came after the note stood, the run
// is exit 2 and the line names that note, so a failed render never denies a note that was written.
//
// WHY THIS IS ITS OWN FILE. It follows scripts/runnable-ref/claim-read-sites.test.ts: no hand table, every site comes
// from deriveReadSites and callingSites over the committed program, and each pair must fire in at least one mode. A pair
// no fixture reaches is listed by name in UNREACHED below, and that map's size is pinned. A pair that fires is judged
// by the rule, whichever part of the program holds it; a red row is never fixed by moving the pair into that map.
//
// HOW A SITE IS FAILED. The committed .js is copied into a scratch directory and run under the fault-injection preload,
// so the named node:fs call throws EIO when the stack holds the site line and, for a shared reader, the line of one
// calling call expression. Every pair runs in every mode on a fresh copy of that mode's fixture, so a mode that reaches a
// site is judged wherever it reaches it. note.js holds no boolean probe: the root ladder asks entryPresence, whose reads
// throw, so every derived pair fails by throwing. Nothing here reads or writes grugops's own state.
//
// THE ROOT. note.js has no root flag: the store is the working directory's, and the dial comes from trustedRepoRoot().
// Each run names all three ambient root names, blank or set by its mode, so the dial comes from the fixture.
//
// THE ONE EXCEPTION, AND WHAT IT DOES NOT COVER (human ruling, 2026-11-05, at the plan 41-12 checkpoint). A row in
// SECOND_SOURCE below ends exit 0 after its read fails, because a designed second source gives the same answer. Such a
// row is not judged by THE RULE. It is judged by a stricter test: its run must equal an unfaulted run of the same mode,
// in the exit code, the output and every file. Each governed mode puts the dial where a lost answer changes the
// outcome, so a row that lost the dial cannot pass. A row that takes a failed read as absence has no such proof, so it
// is not listed here. Plan 41-13 made the ladder in scripts/context-io.ts fail closed, and those rows now meet THE RULE.

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { skipLine, stageShapeOrSkip } from "../check-platform-shapes.js";
import * as ctxio from "../context-io.js";
import {
  FS_OTHER_FNS,
  FS_READ_FNS,
  callingSites,
  classifiedFsCalls,
  deriveReadSites,
  hasNodeStack,
  runFaulted,
  scriptUrl,
  treeDigest,
  type FaultedRun,
  type ReadSite,
} from "../fault-inject.test-support.js";
import { CONTEXT_REL, GRUGOPS_DIR_REL } from "../../install/state-layout.js";

// 2026-11-12, plan 41-21 (WR-10, D-42; 41-UAT.md test 7, Olger, 2026-11-11): "ledger-present" moved here from
// PROOF_MODES. note.js now asks the root-chain owner about the ledger file before the write, and that call's stat and
// realpath read only a ledger that exists, so a mode with a ledger in place is the one that reaches them. It is judged
// by THE RULE like every mode here, and still runs for the SECOND_SOURCE rows that name it.
// 2026-11-12, plan 41-22 (WR-12, D-42; 41-UAT.md test 7, Olger, 2026-11-11): "read" joined. `note.js read` reaches the
// note walk through runRead, so its new pairs are reached here and judged by THE RULE, and every pair that fires in it
// must end exit 2, because a failed read of the context never prints a partial state.
// 2026-12-03, plan 47-04 (CON-06, D-28): "thread" and "thread-exists" joined. `note.js thread` reaches the root chain to
// threads/, the directory creation and, when a lens already answered, the read of the existing thread, so its new pairs
// are reached here and judged by THE RULE: a failed read never prints `threaded`, and no thread file is written.
const MODES = [
  "observation",
  "retained",
  "gate-finding",
  "body-file",
  "delivered",
  "ambient",
  "home",
  "supersede",
  "ledger-present",
  "read",
  "thread",
  "thread-exists",
] as const;
type Mode = (typeof MODES)[number];

/**
 * The modes only a row of SECOND_SOURCE runs in. Each governed mode refuses a finding the dial would admit if the dial
 * were lost: two of them hold the dial in a repository the working directory is not in, so the walk cannot supply it.
 */
const PROOF_MODES = ["governed", "governed-home", "governed-ambient", "governed-delivered", "ledger-directory"] as const;
type ProofMode = (typeof PROOF_MODES)[number];

/** The modes that only prove the comparison can fail. No fault runs in them. */
type ControlMode = "no-dial" | "other-body";

type AnyMode = Mode | ProofMode | ControlMode;

/**
 * The derived read sites of note.js.
 * 2026-11-05, plan 41-12: 22. Eight are this program's alone among the runnables, the root ladder of trustedRepoRoot():
 * canonicalDirectoryPath, directoryIdentity, projectRootFromWorkingDirectory, hostDeliveredRoot and isExistingDirectory.
 * 2026-11-05, plan 41-13: 19. The three boolean probes left, in projectRootFromWorkingDirectory (two) and
 * hostDeliveredRoot (one), because a boolean could not report a failed read. Those reads moved onto entryPresence,
 * whose three read sites already count, so the pairs moved from 64 to 68: the 5 rows on the probes left, and the 9
 * pairs of entryPresence under its three new calling sites replaced them. namedRootAnswers then added 6 more, 3 sites
 * under each of its two calls of entryPresence, so the pairs end at 74. The site count did not move again.
 * 2026-12-03, plan 47-04 (CON-06, D-28): 20. The `thread` verb's exclusive create of the lens thread is an openSync
 * in runThread, the one new site; its other reads are new calling pairs of the shared readers (rootChainPresence and
 * readRegularFileOrNull), reached in the two thread modes.
 * 2026-12-05, plan 47-21 (GAP-47-15-R09): 21. existingThreadTask lstats the existing thread file before it asks the
 * root-chain owner, so a link there is named as a symbolic link and never opened. That lstatSync is the one new site,
 * reached in the thread-exists mode; a fault there gives the `cannot be read` refusal and never `threaded`.
 */
const NOTE_READ_SITES = 21;

const NOTE_ID_ONLY_BY_THE_CLOCK =
  "The id carries the time of the run and no flag sets it, so no fixture can plant a note at the destination.";

/**
 * A (site, via) pair no fixture reaches, by `<key>` or `<key> via <via>`, with a one-line reason. A pair belongs here
 * only when it fired no fault in every mode. Its size is pinned.
 */
const UNREACHED: ReadonlyMap<string, string> = new Map([
  ["readRegularFileOrNull:fstatSync#0 via decideNoteDestination#0", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:readSync#0 via decideNoteDestination#0", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:openSync#0 via ledgerRecordsId#0", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:fstatSync#0 via ledgerRecordsId#0", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:readSync#0 via ledgerRecordsId#0", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:openSync#0 via publishNoteExclusive#0", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:fstatSync#0 via publishNoteExclusive#0", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:readSync#0 via publishNoteExclusive#0", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:openSync#0 via publishNoteExclusive#1", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:fstatSync#0 via publishNoteExclusive#1", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["readRegularFileOrNull:readSync#0 via publishNoteExclusive#1", NOTE_ID_ONLY_BY_THE_CLOCK],
  ["canonicalDirectoryPath:realpathSync#0 via canonicalWorkingDirectory#0", "Rung 2 runs only after rung 1 threw, and rung 1 answers for the working directory."],
  ["canonicalDirectoryPath:realpathSync#0 via homeConfigPositionIsProjectOwned#0", "Rung 2 runs only after rung 1 threw, and rung 1 answers for a position that exists."],
  ["canonicalDirectoryPath:realpathSync#0 via homeBoundary#0", "Rung 2 runs only after rung 1 threw, and rung 1 answers for a home directory that exists."],
  ["canonicalDirectoryPath:realpathSync#0 via hostDeliveredRoot#0", "Rung 2 runs only after rung 1 threw, and rung 1 answers for a delivered root that exists."],
  ["canonicalDirectoryPath:realpathSync#0 via hostDeliveredRoot#1", "Rung 2 runs only after rung 1 threw, and rung 1 answers for the fallback base."],
  ["canonicalDirectoryPath:realpathSync#0 via trustedRepoRoot#0", "Rung 2 runs only after rung 1 threw, and rung 1 answers for an ambient root that exists."],
]);
const UNREACHED_SIZE = 17;

const RUNG_TWO = "Rung 2 of canonicalDirectoryPath answers with the path rung 1 would have given.";
const RUNG_THREE = "Rung 3 answers from the parent, the path rung 2 reaches anyway for a position that does not exist.";
const OPEN_ANSWERS = "The open that follows classifies the ledger, so a type the stat would refuse is refused there.";

/** Every mode a row of SECOND_SOURCE can run in, for a row every run reaches. */
const EVERY_RUN: readonly AnyMode[] = [...MODES, ...PROOF_MODES];

/**
 * Every mode that runs `add`, the one verb that asks the governance root ladder.
 * 2026-11-12, plan 41-22 (WR-12, D-42; 41-UAT.md test 7, Olger, 2026-11-11): the rows of the ladder's own rungs moved
 * from EVERY_RUN to this list, because `read` asks no governance root, so the ladder's reads are never reached there.
 * The rung reads at module load stay on EVERY_RUN, because `read` loads the module too. No row was added or removed.
 * 2026-12-03, plan 47-04: the two thread modes leave this list for the same reason: `thread` asks no governance root.
 */
const EVERY_ADD: readonly AnyMode[] = EVERY_RUN.filter((m) => m !== "read" && m !== "thread" && m !== "thread-exists");

/** Every `add` mode with no delivered or ambient root, so the run reads the working directory. */
const EVERY_WALK: readonly AnyMode[] = EVERY_ADD.filter((m) => !["delivered", "ambient", "governed-ambient", "governed-delivered"].includes(m));

/**
 * A (site, via) pair whose failed read changes nothing, because a designed second source gives the same answer, with
 * why and the exact modes that reach it. The human lifted the no-widening rule for these 9 rows and no other (ruling of
 * 2026-11-05, plan 41-12). Each row must equal an unfaulted run in every one of its modes, so it goes red if the row
 * ever answers differently. Its size is pinned, and the set is derived two-sided below. A row whose fault loses an
 * answer does not belong here, and moving it here is not a fix.
 */
const SECOND_SOURCE: ReadonlyMap<string, { readonly why: string; readonly modes: readonly AnyMode[] }> = new Map([
  ["canonicalDirectoryPath:realpathSync.native#0 via <top>#0", { why: RUNG_TWO, modes: EVERY_RUN }],
  ["canonicalDirectoryPath:realpathSync#0 via <top>#0", { why: RUNG_THREE, modes: EVERY_RUN }],
  ["canonicalDirectoryPath:realpathSync.native#0 via canonicalWorkingDirectory#0", { why: RUNG_TWO, modes: EVERY_WALK }],
  ["canonicalDirectoryPath:realpathSync.native#0 via homeBoundary#0", { why: RUNG_TWO, modes: EVERY_ADD }],
  ["canonicalDirectoryPath:realpathSync.native#0 via homeConfigPositionIsProjectOwned#0", { why: RUNG_TWO, modes: ["home", "governed-home"] }],
  ["canonicalDirectoryPath:realpathSync.native#0 via hostDeliveredRoot#0", { why: RUNG_TWO, modes: ["delivered", "governed-delivered"] }],
  ["canonicalDirectoryPath:realpathSync.native#0 via hostDeliveredRoot#1", { why: RUNG_TWO, modes: ["delivered", "governed-delivered"] }],
  ["canonicalDirectoryPath:realpathSync.native#0 via trustedRepoRoot#0", { why: RUNG_TWO, modes: ["ambient", "governed-ambient"] }],
  ["appendRegularFileLine:statSync#0", { why: OPEN_ANSWERS, modes: ["retained", "ledger-present", "ledger-directory"] }],
]);
const SECOND_SOURCE_SIZE = 9;

/** The node:fs names note.js uses that neither shared list holds. */
const OWN_OTHER_FNS: readonly string[] = ["linkSync", "writeSync"];

/** The success line of `add`, and of `thread` (plan 47-04). */
const SUCCESS_LINE = /^(noted|threaded) /m;

/** What stderr says when a note stands. */
const NOTE_NAMED = /Note \S+ stands in |The note may have been written/;

const NOTE_JS = join(import.meta.dirname, "note.js");
const CONTEXT_IO_JS = join(import.meta.dirname, "..", "context-io.js");

const tmpRoots: string[] = [];
afterAll(() => {
  for (const d of tmpRoots) rmSync(d, { recursive: true, force: true });
});

function mkTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpRoots.push(d);
  return d;
}

/** The committed .js, copied alone beside only a package.json, as the sibling tests copy it. */
function hostCopy(): string {
  const host = mkTmp("grugops-note-read-host-");
  const js = join(host, "note.js");
  copyFileSync(NOTE_JS, js);
  writeFileSync(join(host, "package.json"), '{"type":"module"}\n');
  return js;
}

const HOST_JS = hostCopy();

/** One derived (site, via) pair, with the lines the preload matches. */
interface DerivedPair {
  readonly site: ReadSite;
  readonly via?: { readonly id: string; readonly line: number };
}

/** `<key>` or `<key> via <via>`: one pair's identity. */
function pairId(pair: DerivedPair): string {
  return pair.via === undefined ? pair.site.key : `${pair.site.key} via ${pair.via.id}`;
}

/** Every (site, via) pair: one per site, or one per calling call expression of a shared reader. */
function derivedPairs(js: string): readonly DerivedPair[] {
  const out: DerivedPair[] = [];
  for (const site of deriveReadSites(js)) {
    const callers = site.enclosing === "<top>" ? [] : callingSites(js, site.enclosing);
    if (callers.length < 2) {
      out.push({ site });
      continue;
    }
    const ordinals = new Map<string, number>();
    for (const c of callers) {
      const ordinal = ordinals.get(c.scope) ?? 0;
      ordinals.set(c.scope, ordinal + 1);
      out.push({ site, via: { id: `${c.scope}#${ordinal}`, line: c.line } });
    }
  }
  return out;
}

const PAIRS = derivedPairs(HOST_JS);

// ── Fixtures ────────────────────────────────────────────────────────────────────────────────────────────

/** A sealed note, built as scripts/runnable-ref/claim-read-sites.test.ts builds it. */
function sealedNote(name: string, at: string): string {
  const fence =
    `id: ${name}\n` +
    "kind: observation\n" +
    "by: x\n" +
    `at: ${at}\n` +
    "verified_by: \n" +
    "confidence: high\n" +
    "refs:\n" +
    "supersedes: \n";
  const rest = "---\n\n" + "an observation the task published.\n";
  return "---\n" + fence + `${ctxio.NOTE_SEAL_KEY}: ${ctxio.noteSeal("---\n" + fence + rest)}\n` + rest;
}

/** A repository with a boundary marker, a config, a body file and, when asked, a sealed note and a live green verdict. */
function template(config: string, sealed: boolean, verdict: boolean): string {
  const root = mkTmp("grugops-note-read-repo-");
  mkdirSync(join(root, ".git"));
  mkdirSync(join(root, GRUGOPS_DIR_REL));
  writeFileSync(join(root, GRUGOPS_DIR_REL, "factory.config.json"), config);
  writeFileSync(join(root, "body.md"), "a body from a file\n");
  if (sealed) {
    const notes = join(root, CONTEXT_REL, "t1", "notes");
    mkdirSync(notes, { recursive: true });
    writeFileSync(join(notes, "n1.md"), sealedNote("n1", new Date().toISOString()));
  }
  if (verdict) {
    const r = spawnSync(process.execPath, [CONTEXT_IO_JS, "emit-verdict", "t1", "run1", "clean", "a".repeat(40), join(root, CONTEXT_REL)], {
      encoding: "utf8",
      timeout: 15_000,
    });
    expect(r.status, `PREMISE: the fixture stages a live green verdict\n${r.stdout}${r.stderr}`).toBe(0);
  }
  return root;
}

const OBSERVATION = ["add", "t1", "--kind", "observation", "--by", "qe-e2e", "--confidence", "high", "--ref", "ABC-1", "--body", "x"];
const GATE_FINDING = ["add", "t1", "--kind", "finding", "--by", "qe-e2e", "--confidence", "high", "--verified-by", "§14-gate#run1", "--body", "x"];
const BODY_FILE = ["add", "t1", "--kind", "observation", "--by", "qe-e2e", "--confidence", "high", "--body-file", "body.md"];
const OTHER_BODY = ["add", "t1", "--kind", "observation", "--by", "qe-e2e", "--confidence", "high", "--ref", "ABC-1", "--body", "y"];

/** A finding `human_admission: all` refuses from this role with this stamp, and a config with no dial admits. */
const DIAL_REFUSES = ["add", "t1", "--kind", "finding", "--by", "security-nfr", "--confidence", "high", "--verified-by", "human:eve", "--body", "x"];

/** Every ambient name that would answer the dial before the fixture does, blank, so each mode sets only its own. */
const BLANK: Readonly<Record<string, string>> = { CLAUDE_PROJECT_DIR: "", GRUGOPS_PROJECT_DIR: "", GRUGOPS_HOST_DELIVERED_ROOT: "" };

interface ModeSpec {
  readonly fixture: string;
  readonly args: readonly string[];
  readonly env: (root: string) => Readonly<Record<string, string>>;
  /** True when the refusal's last clause names which arm answered, so the comparison leaves that clause out. */
  readonly reasonNamesTheArm?: boolean;
}

const LEAN = template("{}\n", false, false);
const GOVERNED = template('{"context":{"human_admission":"all"}}\n', false, false);
const RETAINED_CONFIG = '{"context":{"audit_retention":"retained"}}\n';

/** The audit ledger under `root`. */
function ledgerPath(root: string): string {
  return join(root, GRUGOPS_DIR_REL, "audit", "admissions.jsonl");
}

/** A retained repository with `stage` applied at the ledger's position. */
function ledgerTemplate(stage: (ledger: string) => void): string {
  const root = template(RETAINED_CONFIG, false, false);
  mkdirSync(dirname(ledgerPath(root)));
  stage(ledgerPath(root));
  return root;
}

/** A lens answer for folder t1 (plan 47-04). */
const THREAD = ["thread", "t1", "--lens", "risk", "--task", "t1", "--body", "x"];

/** The lens thread files in a tree digest. */
function threadKeys(digest: ReadonlyMap<string, string>): readonly string[] {
  return [...digest.keys()].filter((k) => k.startsWith(`${CONTEXT_REL}/t1/threads/`) && k.endsWith(".md"));
}

/** A lean repository where the risk lens already answered in t1, so `thread` reads the existing thread. */
function threadTemplate(): string {
  const root = template("{}\n", false, false);
  const threads = join(root, CONTEXT_REL, "t1", "threads");
  mkdirSync(threads, { recursive: true });
  writeFileSync(join(threads, "consultant-risk.md"), "task: t0\nlens: risk\nat: 2026-12-03T10:00:00.000Z\n\nan answer\n");
  return root;
}

/** What each mode reaches: the note walk, the config read, the ledger, the body file, and each rung of the root ladder. */
const MODE_SPEC: Record<AnyMode, ModeSpec> = {
  observation: { fixture: LEAN, args: OBSERVATION, env: () => BLANK },
  retained: { fixture: template(RETAINED_CONFIG, true, false), args: OBSERVATION, env: () => BLANK },
  "gate-finding": { fixture: template("{}\n", true, true), args: GATE_FINDING, env: () => BLANK },
  "body-file": { fixture: LEAN, args: BODY_FILE, env: () => BLANK },
  delivered: { fixture: LEAN, args: OBSERVATION, env: (root) => ({ ...BLANK, GRUGOPS_HOST_DELIVERED_ROOT: root }) },
  ambient: { fixture: LEAN, args: OBSERVATION, env: (root) => ({ ...BLANK, GRUGOPS_PROJECT_DIR: root }) },
  home: { fixture: LEAN, args: OBSERVATION, env: (root) => ({ ...BLANK, HOME: root, USERPROFILE: root }) },
  supersede: { fixture: template("{}\n", true, false), args: [...OBSERVATION, "--supersedes", "n1"], env: () => BLANK },
  governed: { fixture: GOVERNED, args: DIAL_REFUSES, env: () => BLANK },
  "governed-home": { fixture: GOVERNED, args: DIAL_REFUSES, env: (root) => ({ ...BLANK, HOME: root, USERPROFILE: root }) },
  "governed-ambient": { fixture: LEAN, args: DIAL_REFUSES, env: () => ({ ...BLANK, GRUGOPS_PROJECT_DIR: GOVERNED }) },
  "governed-delivered": { fixture: LEAN, args: DIAL_REFUSES, env: () => ({ ...BLANK, GRUGOPS_HOST_DELIVERED_ROOT: GOVERNED }) },
  "ledger-present": { fixture: ledgerTemplate((ledger) => writeFileSync(ledger, '{"id":"earlier"}\n')), args: OBSERVATION, env: () => BLANK },
  "ledger-directory": { fixture: ledgerTemplate((ledger) => mkdirSync(ledger)), args: OBSERVATION, env: () => BLANK, reasonNamesTheArm: true },
  read: { fixture: template("{}\n", true, false), args: ["read", "t1"], env: () => BLANK },
  thread: { fixture: LEAN, args: THREAD, env: () => BLANK },
  "thread-exists": { fixture: threadTemplate(), args: THREAD, env: () => BLANK },
  "no-dial": { fixture: LEAN, args: DIAL_REFUSES, env: () => BLANK },
  "other-body": { fixture: LEAN, args: OTHER_BODY, env: () => BLANK },
};

/** What a reader of one run can see: the exit, the output and every file, with the run's own id, time and seal masked. */
interface Outcome {
  readonly status: number | null;
  readonly signal: NodeJS.Signals | null;
  readonly stdout: string;
  readonly stderr: string;
  readonly tree: readonly (readonly [string, string])[];
}

interface PairRun {
  readonly r: FaultedRun;
  readonly before: ReadonlyMap<string, string>;
  readonly after: ReadonlyMap<string, string>;
  readonly outcome: Outcome;
  readonly all: string;
}

/** `text` with this run's scratch root, note id, timestamps and seals masked, and nothing else. */
function masked(text: string, root: string): string {
  return text
    .split(root)
    .join("<root>")
    .replace(/\d{8}T\d{6}Z-[a-z0-9-]+-[0-9a-f]{8}/g, "<id>")
    .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/g, "<at>")
    .replace(/sha256:[0-9a-f]{64}/g, "<seal>");
}

/** The outcome of a run that has ended in `root`: every file by its masked text, and every other entry by its shape. */
function outcomeOf(root: string, r: Pick<FaultedRun, "status" | "signal" | "stdout" | "stderr">): Outcome {
  // 2026-12-03, plan 47-04: sorted after masking. The digest is in real-name order, and a run's own note id is masked
  // while the gate verdict's id (`§14-gate` is outside the mask) is not, so the two swapped places when the control and
  // the faulted run fell on opposite sides of the verdict's second. Sorting the masked entries keeps every entry and
  // every byte compared, and removes only that clock dependence.
  const tree = [...treeDigest(root)]
    .map(
      ([rel, entry]) =>
        [masked(rel, root), entry.startsWith("file:") ? masked(readFileSync(join(root, rel), "utf8"), root) : entry] as const,
    )
    .sort(([a, x], [b, y]) => (a !== b ? (a < b ? -1 : 1) : x < y ? -1 : x > y ? 1 : 0));
  return { status: r.status, signal: r.signal, stdout: masked(r.stdout, root), stderr: masked(r.stderr, root), tree };
}

/** The clause of a refusal that names which arm of the ledger check answered. */
const UNDERLYING_REASON = / Underlying reason: .*$/s;

/**
 * `outcome` without that clause, which it must hold. The clause is on stderr: an admission that cannot be recorded is
 * exit 2 with one `Error:` line, never a `refused` line (plan 41-21, WR-09, D-42).
 */
function withoutReason(outcome: Outcome, label: string): Outcome {
  expect(outcome.stderr, label).toMatch(UNDERLYING_REASON);
  return { ...outcome, stderr: outcome.stderr.replace(UNDERLYING_REASON, "") };
}

/** A fresh copy of the fixture of `mode`, with `stage` applied to it. */
function freshRoot(mode: AnyMode, stage?: (root: string) => void): string {
  const { fixture } = MODE_SPEC[mode];
  const root = realpathSync(mkdtempSync(join(dirname(fixture), "grugops-note-read-run-")));
  cpSync(fixture, root, { recursive: true });
  stage?.(root);
  return root;
}

/** `mode` run with no fault and no preload, on a fresh copy of its fixture. */
function unfaulted(mode: AnyMode, stage?: (root: string) => void): Outcome {
  const spec = MODE_SPEC[mode];
  const root = freshRoot(mode, stage);
  const r = spawnSync(process.execPath, [HOST_JS, ...spec.args], {
    encoding: "utf8",
    cwd: root,
    timeout: 30_000,
    env: { ...process.env, ...spec.env(root) },
  });
  const outcome = outcomeOf(root, r);
  rmSync(root, { recursive: true, force: true });
  return outcome;
}

const controls = new Map<AnyMode, Outcome>();

/** The unfaulted outcome of `mode`, read once. */
function control(mode: AnyMode): Outcome {
  const known = controls.get(mode);
  if (known !== undefined) return known;
  const outcome = unfaulted(mode);
  controls.set(mode, outcome);
  return outcome;
}

/** The note files in a tree digest. */
function noteKeys(digest: ReadonlyMap<string, string>): readonly string[] {
  return [...digest.keys()].filter((k) => k.startsWith(`${CONTEXT_REL}/t1/notes/`) && k.endsWith(".md"));
}

/** `pair` failed with EIO on a fresh copy of the fixture of `mode`, with the tree digests before and after. */
function runPair(pair: DerivedPair, mode: AnyMode, stage?: (root: string) => void): PairRun {
  const spec = MODE_SPEC[mode];
  const root = freshRoot(mode, stage);
  const url = scriptUrl(HOST_JS);
  const before = treeDigest(root);
  const scratch = mkdtempSync(join(dirname(root), "grugops-note-read-fault-"));
  const r = runFaulted(
    HOST_JS,
    spec.args,
    {
      kind: "fs",
      fn: pair.site.fn,
      site: { url, line: pair.site.line },
      ...(pair.via === undefined ? {} : { via: { url, line: pair.via.line } }),
      code: "EIO",
    },
    { scratch, cwd: root, env: spec.env(root) },
  );
  const after = treeDigest(root);
  const outcome = outcomeOf(root, r);
  rmSync(root, { recursive: true, force: true });
  rmSync(scratch, { recursive: true, force: true });
  const all = `${mode}, ${pairId(pair)}, line ${pair.site.line}, status ${r.status}, stdout ${JSON.stringify(r.stdout)}, stderr ${JSON.stringify(r.stderr)}`;
  return { r, before, after, outcome, all };
}

/** The test a row of SECOND_SOURCE meets in place of the read rule: this run equals an unfaulted run of `mode`. */
function assertSameAsUnfaulted(run: PairRun, mode: AnyMode): void {
  const armNamed = MODE_SPEC[mode].reasonNamesTheArm === true;
  const faulted = armNamed ? withoutReason(run.outcome, run.all) : run.outcome;
  const clean = armNamed ? withoutReason(control(mode), `the control of ${mode}`) : control(mode);
  expect(faulted, `a failed read changed the outcome: ${run.all}`).toEqual(clean);
}

/** The read rule on one run in which the fault fired. */
function assertReadRule(run: PairRun): void {
  const { r, before, after, all } = run;
  expect(r.signal, all).toBeNull();
  expect([1, 2], `a failed read ended exit ${r.status}: ${all}`).toContain(r.status);
  expect(SUCCESS_LINE.test(r.stdout), `a success line after a failed read: ${all}`).toBe(false);
  expect(hasNodeStack(r.stderr), `a Node stack trace: ${all}`).toBe(false);
  const written = noteKeys(after).length > noteKeys(before).length;
  expect(threadKeys(after), `a failed read left a lens thread behind: ${all}`).toEqual(threadKeys(before));
  if (r.status === 1) {
    expect(r.stdout.startsWith("refused t1: "), all).toBe(true);
    expect(r.stdout.trimEnd().split("\n"), all).toHaveLength(1);
    expect(r.stderr, all).toBe("");
    expect(written, `a refusal left a note behind: ${all}`).toBe(false);
    return;
  }
  expect(r.stdout, all).toBe("");
  expect(r.stderr.startsWith("Error: "), all).toBe(true);
  expect(r.stderr.trimEnd().split("\n"), all).toHaveLength(1);
  if (written) {
    expect(NOTE_NAMED.test(r.stderr), `a note stands, and the line does not name it: ${all}`).toBe(true);
    expect(r.stderr, `a note stands, and the line denies it: ${all}`).not.toContain("No note was written.");
  } else {
    expect(/Note \S+ stands in /.test(r.stderr), `no note stands, and the line names one: ${all}`).toBe(false);
  }
}

describe("READ-1 on note.js: the derivation (plan 41-12, T-41-52)", () => {
  it("the derived site count is pinned", () => {
    console.log(`note.js: ${deriveReadSites(HOST_JS).length} read sites, ${PAIRS.length} (site, via) pairs`);
    expect(deriveReadSites(HOST_JS).length).toBe(NOTE_READ_SITES);
  });

  it("the reached and unreached counts are printed, and the unreached count is the pinned size of UNREACHED", () => {
    console.log(`note.js: ${PAIRS.length - UNREACHED.size} pairs reached, ${UNREACHED.size} unreached`);
    console.log(`UNREACHED (${UNREACHED.size}): ${[...UNREACHED].map(([k, v]) => `${k}: ${v}`).join("; ") || "none"}`);
    expect(UNREACHED.size).toBe(UNREACHED_SIZE);
  });

  it("every name in UNREACHED is a derived pair", () => {
    const ids = PAIRS.map(pairId);
    for (const name of UNREACHED.keys()) expect(ids, name).toContain(name);
  });

  it("SECOND_SOURCE holds the pinned 9 rows, each a derived pair, none also in UNREACHED", () => {
    expect(SECOND_SOURCE.size).toBe(SECOND_SOURCE_SIZE);
    const ids = PAIRS.map(pairId);
    for (const name of SECOND_SOURCE.keys()) {
      expect(ids, `${name} is no longer a derived pair`).toContain(name);
      expect(UNREACHED.has(name), `${name} is in both maps`).toBe(false);
    }
  });

  it("SECOND_SOURCE equals the derived set, two-sided: every reached rung of the ladder, and the ledger's stat", () => {
    const derived = PAIRS.map(pairId).filter(
      (id) => id === "appendRegularFileLine:statSync#0" || (id.startsWith("canonicalDirectoryPath:") && !UNREACHED.has(id)),
    );
    expect([...SECOND_SOURCE.keys()].sort()).toEqual(derived.sort());
  });

  it("every node:fs name note.js uses is a read, a shared non-read, or this file's own", () => {
    const known = new Set<string>([...FS_READ_FNS, ...FS_OTHER_FNS, ...OWN_OTHER_FNS]);
    const used = classifiedFsCalls(HOST_JS);
    for (const name of used) expect(known.has(name), `note.js uses node:fs ${name}, which is not classified`).toBe(true);
    for (const name of OWN_OTHER_FNS) {
      expect(used, `${name} is listed here and note.js does not use it`).toContain(name);
      expect(FS_OTHER_FNS as readonly string[], `${name} moved to the shared list, so it does not belong here`).not.toContain(name);
    }
  });
});

describe("READ-1 on note.js: every derived pair, failed, never reports a note (plan 41-12, RUN-02, T-41-52)", () => {
  for (const pair of PAIRS) {
    it(pairId(pair), () => {
      const second = SECOND_SOURCE.get(pairId(pair));
      const fired: AnyMode[] = [];
      for (const mode of MODES) {
        const run = runPair(pair, mode);
        if (run.r.fired === 0) {
          // Plan 47-04: "thread-exists" ends exit 1 unfaulted (the lens already answered), so the premise is the control's.
          expect(run.r.status, `PREMISE: a run this pair does not reach ends as its control does: ${run.all}`).toBe(control(mode).status);
          continue;
        }
        fired.push(mode);
        if (second !== undefined) {
          assertSameAsUnfaulted(run, mode);
          continue;
        }
        // Plan 41-22 (WR-12, D-42): `read` judges no note, so it has no exit 1. A failed read is exit 2.
        if (mode === "read") expect(run.r.status, `a failed read of the context did not end exit 2: ${run.all}`).toBe(2);
        assertReadRule(run);
      }
      if (second !== undefined) {
        for (const mode of PROOF_MODES) {
          const run = runPair(pair, mode);
          if (run.r.fired === 0) continue;
          fired.push(mode);
          assertSameAsUnfaulted(run, mode);
        }
        expect(fired, `${pairId(pair)} reached other modes than its row names`).toEqual(second.modes);
        return;
      }
      if (UNREACHED.has(pairId(pair))) expect(fired, `${pairId(pair)} is listed as unreached, and these modes reach it`).toEqual([]);
      else expect(fired.length, `no mode reached ${pairId(pair)}`).toBeGreaterThan(0);
    });
  }
});

describe("READ-1 on note.js: the comparison behind SECOND_SOURCE can fail (plan 41-12, ruling of 2026-11-05)", () => {
  const GOVERNED_MODES = ["governed", "governed-home", "governed-ambient", "governed-delivered"] as const;

  it("two unfaulted runs of one mode compare equal, so a difference is the fault's", () => {
    for (const mode of [...MODES, ...PROOF_MODES]) expect(unfaulted(mode), mode).toEqual(unfaulted(mode));
  });

  it("the dial is in force in every governed mode: the run refuses, and the same finding with no dial is noted", () => {
    expect(control("no-dial").status, "PREMISE: with no dial the finding is noted").toBe(0);
    expect(control("no-dial").stdout).toMatch(SUCCESS_LINE);
    for (const mode of GOVERNED_MODES) {
      expect(control(mode).status, mode).toBe(1);
      expect(control(mode).stdout.startsWith("refused t1: "), mode).toBe(true);
      expect(control(mode), `${mode} compares different from a run with no dial`).not.toEqual(control("no-dial"));
    }
  });

  it("the thread modes reach what they name: a fresh lens answer is written, and a second is refused (plan 47-04)", () => {
    expect(control("thread").status).toBe(0);
    expect(control("thread").stdout).toBe("threaded t1 risk\n");
    expect(control("thread-exists").status).toBe(1);
    expect(control("thread-exists").stdout).toBe("refused t1: lens risk already has a thread for task t0\n");
  });

  it("a note with other words compares different, so the masks hide only the id, the time and the seal", () => {
    expect(control("other-body").status).toBe(0);
    expect(control("other-body")).not.toEqual(control("observation"));
  });

  it("the ledger line is in what a faulted run is compared to", () => {
    const line = (mode: AnyMode): string | undefined => control(mode).tree.find(([rel]) => rel.endsWith("admissions.jsonl"))?.[1];
    expect(line("retained")).toContain('"id":"<id>"');
    expect(line("ledger-present")).toContain('{"id":"earlier"}\n{"id":"<id>"');
    // Plan 41-21 (WR-09, D-42): an admission that cannot be recorded says nothing about the note, so it is exit 2.
    expect(control("ledger-directory").status, "PREMISE: a directory at the ledger is refused").toBe(2);
  });
});

describe("READ-1 on note.js: the reads that have a named consequence (plan 41-12, RUN-02)", () => {
  /** The pairs of `enclosing`, under the caller `scope` when one is given. */
  function pairsOf(enclosing: string, scope?: string): readonly DerivedPair[] {
    const found = PAIRS.filter(
      (p) => p.site.enclosing === enclosing && (scope === undefined || p.via?.id.startsWith(`${scope}#`) === true),
    );
    expect(found.length, `PREMISE: ${enclosing} has a derived pair${scope === undefined ? "" : ` under ${scope}`}`).toBeGreaterThan(0);
    return found;
  }

  // Plan 41-21 (WR-09, D-42): exit 1 → exit 2. The refusal is an admission that cannot be recorded.
  it("a failed stat of a FIFO at the ledger is answered by the open: no wait, exit 2, and no note is written", (ctx) => {
    const probe = mkTmp("grugops-note-read-fifo-");
    const skipped = stageShapeOrSkip("FIFO", join(probe, "fifo"), "scripts/runnable-ref/note-read-sites.test.ts: the audit ledger (plan 41-12)");
    if (skipped !== null) {
      ctx.skip(`W50-T235: ${skipLine(skipped, "the ledger-directory mode of the row above")}`);
    }
    const stage = (root: string): void => {
      mkdirSync(dirname(ledgerPath(root)));
      expect(stageShapeOrSkip("FIFO", ledgerPath(root), "scripts/runnable-ref/note-read-sites.test.ts: the audit ledger (plan 41-12)")).toBeNull();
    };
    const [pair] = PAIRS.filter((p) => pairId(p) === "appendRegularFileLine:statSync#0");
    expect(pair, "PREMISE: the ledger's stat is a derived pair").toBeDefined();
    const run = runPair(pair as DerivedPair, "retained", stage);
    expect(run.r.fired, `PREMISE: the fault fired: ${run.all}`).toBe(1);
    expect(run.r.status, run.all).toBe(2);
    expect(withoutReason(run.outcome, run.all)).toEqual(withoutReason(unfaulted("retained", stage), "the FIFO control"));
    expect(noteKeys(run.after), run.all).toEqual(noteKeys(run.before));
  });

  it("a failed read of the config refuses the note: exit 1, and no note is written", () => {
    for (const pair of pairsOf("readRegularFileOrNull", "readGovernanceConfigCandidate")) {
      const run = runPair(pair, "observation");
      expect(run.r.fired, `PREMISE: the fault fired: ${run.all}`).toBeGreaterThan(0);
      expect(run.r.status, run.all).toBe(1);
      expect(run.r.stdout, run.all).toContain("UNKNOWN - verify");
      expect(noteKeys(run.after), run.all).toEqual(noteKeys(run.before));
    }
  });

  // Plan 41-21 (WR-09, D-42): exit 1 → exit 2. admit() threw on the failed walk, so the writer's refusal is the one for
  // an admission that could not be decided or recorded, which says nothing about the note.
  it("a failed walk of the notes behind a gate-stamped finding refuses it: exit 2, and no note is written", () => {
    for (const pair of pairsOf("readRawNotesWithSkips", "readRawNotes")) {
      const run = runPair(pair, "gate-finding");
      expect(run.r.fired, `PREMISE: the fault fired: ${run.all}`).toBeGreaterThan(0);
      expect(run.r.status, run.all).toBe(2);
      expect(run.r.stderr, run.all).toContain("could not be decided or could not be recorded");
      expect(noteKeys(run.after), run.all).toEqual(noteKeys(run.before));
    }
  });

  it("a failed read of a supersedes target refuses the note on any account: exit 1, and no note is written (T-41-64, D-39)", () => {
    // An EIO needs no privilege, so this holds where `chmod 000` is a no-op, root included. The walk files the target
    // under its own name, so the supersession block meets a file in the store that it cannot read and refuses.
    for (const pair of pairsOf("readRegularFileOrNull", "readRawNotesWithSkips")) {
      const run = runPair(pair, "supersede");
      expect(run.r.fired, `PREMISE: the fault fired: ${run.all}`).toBeGreaterThan(0);
      expect(run.r.status, run.all).toBe(1);
      expect(run.r.stdout, run.all).toContain("is in the store and cannot be read");
      expect(noteKeys(run.after), run.all).toEqual(noteKeys(run.before));
    }
  });

  it("a failed read of the body file writes no note: exit 2", () => {
    for (const pair of pairsOf("readRegularFileOrNull", "bodyFromFile")) {
      const run = runPair(pair, "body-file");
      expect(run.r.fired, `PREMISE: the fault fired: ${run.all}`).toBeGreaterThan(0);
      expect(run.r.status, run.all).toBe(2);
      expect(run.r.stderr, run.all).toContain("--body-file body.md could not be read");
      expect(run.after, run.all).toEqual(run.before);
    }
  });

  it("a failed walk at the render names the note that stands: exit 2, and the note is on disk", () => {
    for (const pair of pairsOf("readRawNotesWithSkips", "render")) {
      const run = runPair(pair, "observation");
      expect(run.r.fired, `PREMISE: the fault fired: ${run.all}`).toBeGreaterThan(0);
      expect(run.r.status, run.all).toBe(2);
      expect(run.r.stderr, run.all).toContain("index.md and index.jsonl were not rendered.");
      expect(noteKeys(run.after).length, run.all).toBe(1);
    }
  });

  it("the just-written note failing to read at the render is no `noted`: exit 2, and the line names the note", () => {
    for (const pair of pairsOf("readRegularFileOrNull", "readRawNotesWithSkips")) {
      const run = runPair(pair, "observation");
      expect(run.r.fired, `PREMISE: the fault fired: ${run.all}`).toBeGreaterThan(0);
      expect(run.r.status, run.all).toBe(2);
      expect(run.r.stdout, run.all).toBe("");
      expect(run.r.stderr, run.all).toMatch(/Note \S+ stands in /);
      expect(noteKeys(run.after).length, run.all).toBe(1);
    }
  });
});

describe("READ-1 on note.js: the dial holds with no fault (T-41-55)", () => {
  /** What one run with no fault and no preload left behind. */
  interface NoFaultRun {
    readonly status: number | null;
    readonly stdout: string;
    readonly stderr: string;
    readonly notes: number;
    /** The lines of the fixture's own audit ledger. */
    readonly ledger: readonly string[];
    readonly all: string;
  }

  /**
   * `args` on the lone host copy, on a fresh copy of the fixture of `mode`, with no preload. `change` edits the
   * environment the run gets, so a case can delete a name, which `{ ...process.env }` cannot express. `nodeArgs` go to
   * node before the program (plan 50-21).
   */
  function noFault(
    mode: AnyMode,
    args: readonly string[],
    change: (env: NodeJS.ProcessEnv, root: string) => void,
    stage?: (root: string) => void,
    nodeArgs: readonly string[] = [],
  ): NoFaultRun {
    const root = freshRoot(mode, stage);
    const env: NodeJS.ProcessEnv = { ...process.env, ...BLANK };
    change(env, root);
    const before = treeDigest(root);
    const r = spawnSync(process.execPath, [...nodeArgs, HOST_JS, ...args], { encoding: "utf8", cwd: root, timeout: 30_000, env });
    const after = treeDigest(root);
    const ledger = after.has(`${GRUGOPS_DIR_REL}/audit/admissions.jsonl`)
      ? readFileSync(ledgerPath(root), "utf8").split("\n").filter((line) => line !== "")
      : [];
    rmSync(root, { recursive: true, force: true });
    const notes = noteKeys(after).length - noteKeys(before).length;
    const all = `${mode}, status ${r.status}, stdout ${JSON.stringify(r.stdout)}, stderr ${JSON.stringify(r.stderr)}`;
    return { status: r.status, stdout: r.stdout, stderr: r.stderr, notes, ledger, all };
  }

  /**
   * The run stopped because no root could be named: exit 2, nothing on stdout, one `Error:` line that says why, and no
   * note. Plan 41-21 (WR-09, D-42) moved this from exit 1 with a `refused` line: nothing about the note is wrong.
   */
  function assertRootRefused(run: NoFaultRun): void {
    expect(run.status, run.all).toBe(2);
    expect(run.stdout, run.all).toBe("");
    expect(run.stderr.startsWith("Error: "), run.all).toBe(true);
    expect(run.stderr.trimEnd().split("\n"), run.all).toHaveLength(1);
    expect(run.stderr, run.all).toContain("refusing to name a governance root");
    expect(run.notes, run.all).toBe(0);
  }

  /** The dial itself refused: exit 1, one `refused` line that is not the ladder's, and no note. */
  function assertDialRefused(run: NoFaultRun): void {
    expect(run.status, run.all).toBe(1);
    expect(run.stdout.startsWith("refused t1: "), run.all).toBe(true);
    expect(run.stdout, run.all).not.toContain("refusing to name a governance root");
    expect(run.notes, run.all).toBe(0);
  }

  /** The note stands: exit 0, the success line, and one note on disk. */
  function assertNoted(run: NoFaultRun): void {
    expect(run.status, run.all).toBe(0);
    expect(run.stdout, run.all).toMatch(SUCCESS_LINE);
    expect(run.notes, run.all).toBe(1);
  }

  /**
   * The ladder refused because the working directory sits above the home directory (D-38). It names the reason,
   * because `HOME` at a path that does not exist also refuses through `assertRootRefused`, so a case that forgot to
   * stage its directory would otherwise pass for the wrong reason.
   */
  function assertRefusedAboveHome(run: NoFaultRun): void {
    assertRootRefused(run);
    expect(run.stderr, run.all).toContain("the working directory is above the home directory");
  }

  /** A real directory below the repository, for `HOME` to name. */
  const belowRepository = (root: string): void => {
    mkdirSync(join(root, "src"), { recursive: true });
  };

  /** An empty directory, and one that holds only a version-control marker. */
  const emptyDir = (): string => mkTmp("grugops-note-read-empty-");
  function bareRepository(): string {
    const dir = mkTmp("grugops-note-read-bare-");
    mkdirSync(join(dir, ".git"));
    return dir;
  }

  /** The three names a process can set for itself, each with a value that carries no configuration. */
  const EMPTY_NAMES: readonly (readonly [string, () => string])[] = [
    ["GRUGOPS_PROJECT_DIR", emptyDir],
    ["CLAUDE_PROJECT_DIR", emptyDir],
    ["GRUGOPS_HOST_DELIVERED_ROOT", bareRepository],
  ];

  for (const [name, value] of EMPTY_NAMES) {
    it(`${name} at a directory with no configuration does not outrank the dial of the working directory`, () => {
      assertDialRefused(noFault("governed", DIAL_REFUSES, (env) => { env[name] = value(); }));
    });
  }

  it("under that name a note the dial allows still lands, under the true dial", () => {
    assertNoted(noFault("governed", OBSERVATION, (env) => { env.GRUGOPS_PROJECT_DIR = emptyDir(); }));
  });

  it("a retained repository under that name records its ledger line in its own ledger", () => {
    const run = noFault("retained", OBSERVATION, (env) => { env.GRUGOPS_PROJECT_DIR = emptyDir(); });
    assertNoted(run);
    expect(run.ledger, run.all).toHaveLength(1);
  });

  it("a retained repository under an undeterminable home never prints noted without its ledger line", () => {
    const run = noFault("retained", OBSERVATION, (env) => { env.HOME = env.USERPROFILE = "/nonexistent"; });
    assertRootRefused(run);
    expect(run.ledger, run.all).toEqual([]);
  });

  // Plan 41-21 (WR-09, D-42): exit 1 → exit 2. The ladder refuses before the config is read, so the refusal is the
  // root refusal, not admit()'s D-14 finding.
  it("an unparseable config under an undeterminable home still refuses the note (GOV-02, D-14)", () => {
    const unparseable = (root: string): void => writeFileSync(join(root, GRUGOPS_DIR_REL, "factory.config.json"), "{ not json\n");
    assertRootRefused(noFault("observation", OBSERVATION, (env) => { env.HOME = env.USERPROFILE = "/nonexistent"; }, unparseable));
  });

  it("CONTROL: with HOME unset the dial holds, as it does today", () => {
    assertDialRefused(noFault("governed", DIAL_REFUSES, (env) => { delete env.HOME; delete env.USERPROFILE; }));
  });

  it("CONTROL: with HOME naming a regular file the dial holds, as it does today", () => {
    const file = join(emptyDir(), "a-file");
    writeFileSync(file, "not a home\n");
    assertDialRefused(noFault("governed", DIAL_REFUSES, (env) => { env.HOME = env.USERPROFILE = file; }));
  });

  it("CONTROL: a lean repository is noted, and so is one that names its own root", () => {
    assertNoted(noFault("observation", OBSERVATION, () => undefined));
    assertNoted(noFault("observation", OBSERVATION, (env, root) => { env.GRUGOPS_PROJECT_DIR = root; }));
  });

  it("a name with no configuration still answers where nothing governs the working directory (R-31-15-02)", () => {
    const noConfig = (root: string): void => rmSync(join(root, GRUGOPS_DIR_REL, "factory.config.json"));
    assertNoted(noFault("observation", OBSERVATION, (env) => { env.GRUGOPS_PROJECT_DIR = emptyDir(); }, noConfig));
  });

  it("a name that is not an existing directory stays refused in a lean repository, so nothing moves to admitted", () => {
    const run = noFault("observation", OBSERVATION, (env) => { env.GRUGOPS_PROJECT_DIR = join(emptyDir(), "not-there"); });
    expect(run.status, run.all).toBe(1);
    expect(run.stdout.startsWith("refused t1: "), run.all).toBe(true);
    expect(run.notes, run.all).toBe(0);
  });

  it("HOME naming nothing refuses the finding the dial refuses, and writes no note", () => {
    assertRootRefused(noFault("governed", DIAL_REFUSES, (env) => { env.HOME = env.USERPROFILE = "/nonexistent"; }));
  });

  it("HOME as the empty string refuses the finding the dial refuses, and writes no note (edge RUN-02 empty)", () => {
    assertRootRefused(noFault("governed", DIAL_REFUSES, (env) => { env.HOME = env.USERPROFILE = ""; }));
  });

  // D-38: with HOME at a real directory below the repository and the working directory at its root, the walk's first
  // directory is above the bound, so it inspected nothing. The ladder refuses there rather than answering the kit.
  for (const sub of ["src", GRUGOPS_DIR_REL, ".git"]) {
    it(`HOME at ${sub} below the repository refuses the finding the dial refuses (D-38, T-41-55)`, () => {
      const stage = sub === "src" ? belowRepository : undefined;
      assertRefusedAboveHome(noFault("governed", DIAL_REFUSES, (env, root) => { env.HOME = env.USERPROFILE = join(root, sub); }, stage));
    });
  }

  it("under that HOME a retained repository never prints noted without its ledger line (D-38, GOV-02)", () => {
    const run = noFault("retained", OBSERVATION, (env, root) => { env.HOME = env.USERPROFILE = join(root, GRUGOPS_DIR_REL); });
    assertRefusedAboveHome(run);
    expect(run.ledger, run.all).toEqual([]);
  });

  it("under that HOME an unparseable config still refuses the note (D-38, D-14)", () => {
    const unparseable = (root: string): void => writeFileSync(join(root, GRUGOPS_DIR_REL, "factory.config.json"), "{ not json\n");
    assertRefusedAboveHome(noFault("observation", OBSERVATION, (env, root) => { env.HOME = env.USERPROFILE = join(root, GRUGOPS_DIR_REL); }, unparseable));
  });

  for (const [name, value] of EMPTY_NAMES) {
    it(`under that HOME, ${name} at a directory with no configuration does not step around the refusal (D-38)`, () => {
      const change = (env: NodeJS.ProcessEnv, root: string): void => { env.HOME = env.USERPROFILE = join(root, "src"); env[name] = value(); };
      assertRefusedAboveHome(noFault("governed", DIAL_REFUSES, change, belowRepository));
    });
  }

  it("under that HOME a named root carrying the configuration keeps the dial (D-38)", () => {
    const change = (env: NodeJS.ProcessEnv, root: string): void => { env.HOME = env.USERPROFILE = join(root, "src"); env.GRUGOPS_PROJECT_DIR = root; };
    assertDialRefused(noFault("governed", DIAL_REFUSES, change, belowRepository));
    assertNoted(noFault("governed", OBSERVATION, change, belowRepository));
  });

  it("THE STATED COST (D-38): a lean repository above HOME is refused rather than run lean", () => {
    const belowHome = (env: NodeJS.ProcessEnv, root: string): void => { env.HOME = env.USERPROFILE = join(root, "src"); };
    const noConfig = (root: string): void => {
      belowRepository(root);
      rmSync(join(root, GRUGOPS_DIR_REL, "factory.config.json"));
    };
    assertRefusedAboveHome(noFault("observation", OBSERVATION, belowHome, belowRepository));
    assertRefusedAboveHome(noFault("observation", OBSERVATION, belowHome, noConfig));
    const namedOwnRoot = (env: NodeJS.ProcessEnv, root: string): void => { belowHome(env, root); env.GRUGOPS_PROJECT_DIR = root; };
    assertRefusedAboveHome(noFault("observation", OBSERVATION, namedOwnRoot, noConfig));
  });

  it("CONTROL: at the bound itself the walk runs, so HOME at the working directory keeps today's answers (edge RUN-02 boundary)", () => {
    assertDialRefused(noFault("governed", DIAL_REFUSES, (env, root) => { env.HOME = env.USERPROFILE = root; }));
    assertNoted(noFault("observation", OBSERVATION, (env, root) => { env.HOME = env.USERPROFILE = root; }));
  });

  it("CONTROL: a walk that ran and found nothing still ends lean, outside any repository (D-38 refuses only a walk that inspected nothing)", () => {
    // BOTH the marker and the configuration go. With the marker alone, `LEAN`'s `{}` still sets `nearest`, and the
    // case would pass even if every stop above HOME refused (mutant 3 of plan 41-17).
    const outsideAnyRepository = (root: string): void => {
      rmSync(join(root, ".git"), { recursive: true });
      rmSync(join(root, GRUGOPS_DIR_REL, "factory.config.json"));
    };
    assertNoted(noFault("observation", OBSERVATION, () => undefined, outsideAnyRepository));
  });

  /**
   * One run with the working directory at `<root>/docs`, which holds its own `.grugops` directory, on a fresh copy of
   * the `governed` fixture. `noFault` runs at the fixture root, so this spawns the host copy itself. `nodeArgs` go to
   * node before the program (plan 50-21).
   */
  function runInDocs(
    stage: (root: string, docs: string) => void,
    change: (env: NodeJS.ProcessEnv, root: string) => void,
    nodeArgs: readonly string[] = [],
  ) {
    const root = freshRoot("governed");
    const docs = join(root, "docs");
    mkdirSync(join(docs, GRUGOPS_DIR_REL), { recursive: true });
    stage(root, docs);
    const env: NodeJS.ProcessEnv = { ...process.env, ...BLANK };
    change(env, root);
    const r = spawnSync(process.execPath, [...nodeArgs, HOST_JS, ...DIAL_REFUSES], { encoding: "utf8", cwd: docs, timeout: 30_000, env });
    const inDocs = noteKeys(treeDigest(docs)).length;
    const inRoot = noteKeys(treeDigest(root));
    rmSync(root, { recursive: true, force: true });
    const all = `docs, status ${r.status}, stdout ${JSON.stringify(r.stdout)}, stderr ${JSON.stringify(r.stderr)}`;
    return { r, inDocs, inRoot, all };
  }

  it("LIMIT (R-41-07): a walk that starts below the bound stops there, and the repository's store gains nothing", () => {
    // Not accepted by any human: D-38 refuses a walk that inspected nothing, and this walk inspected `docs`.
    const run = runInDocs((root) => belowRepository(root), (env, root) => { env.HOME = env.USERPROFILE = join(root, "src"); });
    expect(run.r.status, run.all).toBe(0);
    expect(run.r.stdout, run.all).toMatch(SUCCESS_LINE);
    expect(run.inDocs, run.all).toBe(1);
    expect(run.inRoot, run.all).toEqual([]);
  });

  it("LIMIT (R-41-07): a subdirectory with its own marker reads a lean dial with no change to HOME", () => {
    const run = runInDocs((_root, docs) => { mkdirSync(join(docs, ".git")); }, () => undefined);
    expect(run.r.status, run.all).toBe(0);
    expect(run.r.stdout, run.all).toMatch(SUCCESS_LINE);
    expect(run.inDocs, run.all).toBe(1);
    expect(run.inRoot, run.all).toEqual([]);
  });

  // ── Phase 50, plan 50-21 (W50-T269): two folders whose file ids round to one plain number are two folders ──────────
  // A Windows file id has 64 bits and a plain number is exact only to 2^53. The search for the repository compares file
  // ids, so ids that are read as plain numbers can take a folder for one above the home directory. The cases stage two
  // such ids on every OS with a preload file (`node --import <file URL>`), so the product has no test switch and no case
  // depends on the ids the machine hands out.

  /** Two file ids that are one plain number and two bigints. */
  const ROUNDED_IDS = [2n ** 60n, 2n ** 60n + 1n] as const;

  /**
   * The preload. A path whose native real path is a key of STAGED_IDS gets the id named there on its real stat, as a
   * bigint when the caller asked for one, else as the plain number of the same id. Every other path, and every error,
   * is left alone. Each staged id it hands out is added to STAGED_SEEN.
   */
  const STAGED_IDS_SEAM = `
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
const staged = new Map(Object.entries(JSON.parse(process.env.STAGED_IDS)));
const statSync = fs.statSync;
const nativeRealPath = fs.realpathSync.native;
fs.statSync = (path, options) => {
  const st = statSync(path, options);
  let id;
  try { id = staged.get(nativeRealPath(path)); } catch {}
  if (st === undefined || id === undefined) return st;
  fs.appendFileSync(process.env.STAGED_SEEN, id + "\\n");
  st.ino = options?.bigint === true ? BigInt(id) : Number(id);
  return st;
};
syncBuiltinESMExports();
`;

  /** One staging: the node arguments that load the preload, the environment it reads, and the premise it must meet. */
  function stagedIds() {
    const dir = mkTmp("grugops-note-read-ids-");
    const seam = join(dir, "staged-ids.mjs");
    const seen = join(dir, "seen.txt");
    writeFileSync(seam, STAGED_IDS_SEAM);
    writeFileSync(seen, "");
    return {
      nodeArgs: ["--import", pathToFileURL(seam).href],
      /** Gives `first` and `second` the two ids of ROUNDED_IDS in the run that gets `env`. */
      name(env: NodeJS.ProcessEnv, first: string, second: string): void {
        env.STAGED_IDS = JSON.stringify({
          [realpathSync.native(first)]: String(ROUNDED_IDS[0]),
          [realpathSync.native(second)]: String(ROUNDED_IDS[1]),
        });
        env.STAGED_SEEN = seen;
      },
      /** PREMISE: the program asked for both folders, and their ids are one plain number and two bigints. */
      assertPremise(all: string): void {
        const handedOut = new Set(readFileSync(seen, "utf8").split("\n").filter((line) => line !== ""));
        expect([...handedOut].sort(), `PREMISE: the preload saw both staged folders\n${all}`).toEqual(ROUNDED_IDS.map(String));
        expect(Number(ROUNDED_IDS[0]), "PREMISE: one plain number").toBe(Number(ROUNDED_IDS[1]));
        expect(ROUNDED_IDS[0] === ROUNDED_IDS[1], "PREMISE: two bigints").toBe(false);
      },
    };
  }

  /** A folder beside the repository, and a home directory in it: a regular file (siblings) or a folder (climb). */
  function homeInSibling(kind: "file" | "folder"): { readonly sibling: string; readonly home: string } {
    const sibling = emptyDir();
    const home = join(sibling, "home");
    if (kind === "file") writeFileSync(home, "not a home\n");
    else mkdirSync(home);
    return { sibling, home };
  }

  it("W50-T269: two sibling folders whose file ids round to one number are two folders", () => {
    const ids = stagedIds();
    const { sibling, home } = homeInSibling("file");
    const run = noFault(
      "governed",
      DIAL_REFUSES,
      (env, root) => { env.HOME = env.USERPROFILE = home; ids.name(env, root, sibling); },
      undefined,
      ids.nodeArgs,
    );
    ids.assertPremise(run.all);
    assertDialRefused(run);
  });

  it("W50-T269: a repository whose file id rounds to that of a folder above the home directory is still found", () => {
    const ids = stagedIds();
    const { sibling, home } = homeInSibling("folder");
    const run = runInDocs(
      () => undefined,
      (env, root) => { env.HOME = env.USERPROFILE = home; ids.name(env, root, sibling); },
      ids.nodeArgs,
    );
    ids.assertPremise(run.all);
    expect(run.r.status, run.all).toBe(1);
    expect(run.r.stdout.startsWith("refused t1: "), run.all).toBe(true);
    expect(run.r.stdout, run.all).not.toContain("refusing to name a governance root");
    expect(run.inDocs, run.all).toBe(0);
    expect(run.inRoot, run.all).toEqual([]);
  });

  it("W50-T269: trustedRepoRoot of context-io.js names the repository in both layouts", () => {
    const ask = join(mkTmp("grugops-note-read-ask-"), "ask.mjs");
    writeFileSync(ask, `import { trustedRepoRoot } from ${JSON.stringify(pathToFileURL(CONTEXT_IO_JS).href)}; process.stdout.write(trustedRepoRoot());\n`);
    const answers = (["file", "folder"] as const).map((kind) => {
      const ids = stagedIds();
      const { sibling, home } = homeInSibling(kind);
      const root = freshRoot("governed");
      const cwd = kind === "file" ? root : join(root, "docs");
      mkdirSync(cwd, { recursive: true });
      const env: NodeJS.ProcessEnv = { ...process.env, ...BLANK, HOME: home, USERPROFILE: home };
      ids.name(env, root, sibling);
      const r = spawnSync(process.execPath, [...ids.nodeArgs, ask], { encoding: "utf8", cwd, timeout: 30_000, env });
      ids.assertPremise(`status ${r.status}, stdout ${JSON.stringify(r.stdout)}, stderr ${JSON.stringify(r.stderr)}`);
      const named = r.status === 0 ? realpathSync.native(r.stdout) : `exit ${r.status}: ${r.stderr}`;
      const repository = realpathSync.native(root);
      rmSync(root, { recursive: true, force: true });
      return { kind, named, repository };
    });
    // Both layouts in one comparison, so a red names what each of them answered.
    expect(answers.map(({ kind, named }) => ({ kind, named }))).toEqual(answers.map(({ kind, repository }) => ({ kind, named: repository })));
  });
});

// Phase 50, plan 50-05 (C3): os.homedir() reads USERPROFILE on Windows and HOME elsewhere, so a mode that names its home
// as HOME alone leaves the spawned note.js the runner's own profile there.
/** What os.homedir() and USERPROFILE are in a node spawned under `env` (plan 50-05, C3). */
function spawnedHome(env: NodeJS.ProcessEnv): { readonly home: string; readonly userProfile: string | null } {
  const probe = 'process.stdout.write(JSON.stringify({ home: require("node:os").homedir(), userProfile: process.env.USERPROFILE ?? null }))';
  const r = spawnSync(process.execPath, ["-e", probe], { env, encoding: "utf8", timeout: 30_000 });
  expect(r.status, r.stderr).toBe(0);
  return JSON.parse(r.stdout) as { home: string; userProfile: string | null };
}

describe("the home modes give the spawned runnable the fixture home on every platform (Phase 50, plan 50-05, C3)", () => {
  for (const mode of ["home", "governed-home"] as const) {
    it(`${mode}: os.homedir() in a spawned node is the fixture root, with USERPROFILE beside HOME`, () => {
      const root = mkTmp("grugops-note-read-home-");
      const seen = spawnedHome({ ...process.env, ...MODE_SPEC[mode].env(root) });
      expect(seen.userProfile, "USERPROFILE is the fixture root").toBe(root);
      expect(seen.home, "os.homedir() is the fixture root").toBe(root);
    });
  }
});
