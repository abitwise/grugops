// compactor.ts — the deterministic carve-out invariant checker over (raw thread → promoted notes).
//
// This is the MECHANICAL FLOOR of the body/frontmatter seam (Phase 22, D-01). The division of
// labor is crisp and load-bearing:
//
//   • The AGENT compresses note BODIES. Distillation is semantic — the role reads its verbose local
//     trajectory and writes the terse gist (caveman token-economy applied to memory). That is the
//     intelligence, and it lives in the role / Workflow 18, never here.
//
//   • This TOOL protects note STRUCTURE. compactor.ts is node:fs-only with ZERO host runtime deps
//     (D-13/D-15) — it CANNOT call an LLM and MUST NOT summarize. Its only job before a promotion
//     is a deterministic carve-out check: nothing load-bearing was dropped on the way from the raw
//     thread to the proposed promoted notes.
//
// The carve-out (CMP-02), enforced identically at every dial value (D-05 — un-dialable):
//   1. Every failed-attempt note id present in the raw thread SURVIVES into the promoted set
//      (DeLM reusable dead-ends are never compacted away). A dropped id → refuse, name the id.
//   2. The load-bearing provenance fields verified_by / supersedes / by / at are INTACT on every
//      promoted note. A dropped field → refuse, name the field. (IN-01) This holds on EVERY kind —
//      INCLUDING failed-attempts: the round-4 oracle unification folds the FA path into the same
//      id-keyed byte-equal pass as durable notes, so this claim is now literally true with no
//      FA exemption to launder authorship through.
//   3. Promotion routes ONLY through context-io.ts's appendNote — this file forks NO writer of
//      .grugops/context/ (the single sanctioned write path + the Phase-21 admission gate are
//      preserved; the guard_context_writes foundation guard still holds).
//
// The ONLY structural fold this tool may reuse is context-io.ts's deterministic currentState()
// supersedes collapse (D-03). Any other dedup / merge / "drop a duplicate observation" is a
// judgment in disguise — that is the agent's body-compression job, NOT the tool's. Keep this tool
// mechanically dumb and un-cheatable; the mechanical/semantic line stays crisp.
//
// Re-verify (D-12) routes ONLY through context-io.ts's admit(): a promoted finding's §14-gate#<id>
// stamp must still cross-check a live green verdict. A faithful body compaction re-admits cheaply
// (the verdict verified the WORK, not the prose). A compaction that materially changed the finding
// such that its stamp no longer cross-checks is REFUSED → it honestly degrades to a claim with
// confidence "UNKNOWN - verify" (the Phase-21 escape hatch) — NEVER a hand-carried stamp, NEVER a
// faked pass.
//
// On any dropped carve-out element: refuse, process.exit(1), and NAME the dropped element — the
// same fail-closed, name-the-fault posture as context-io.ts's appendNote and the MCP admission gate.
//
// Build model (D-13): authored in TypeScript, compiled with `tsc` to a committed scripts/compactor.js
// that hosts and CI run with bare Node; the freshness.ts gate (OUTPUT_DIRS includes scripts/)
// auto-discovers compactor.js and proves it is a faithful build of this .ts.
//
// Voice: CLEAR PROFESSIONAL VOICE throughout (CLAUDE.md hard rule — trace + safety + token surface,
// never caveman voice).
//
// CLI:
//   node scripts/compactor.js check <threadDir> <promotedDir> [--compaction=<dial>]
//     # exit 0 = carve-out intact; exit 1 = a load-bearing element was dropped (named on stderr)

import { readFileSync, readdirSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { isEntrypoint } from "./is-entry.js";
import { join } from "node:path";
import { CONTEXT_THREADS_SUBDIR } from "../install/state-layout.js";
import {
  appendNote,
  assertNoteFields,
  promoteAdmitted as ctxPromoteAdmitted,
  admit,
  currentState,
  noteId,
  parseNote,
  sealVerdict,
  splitNotes,
  validate,
  NOTE_KINDS,
  type NoteInput,
  type NoteRecord,
} from "./context-io.js";

// ── Context root (production). Tests pass an explicit root. ──────────────────────────────────────
const REPO_ROOT = join(import.meta.dirname, "..");
const DEFAULT_CONTEXT_ROOT = join(REPO_ROOT, ".grugops", "context");
const DEFAULT_CONFIG_ROOT = join(REPO_ROOT, ".grugops");

// ── The three dial values (D-04). aggressive is the lean default (CMP-03). ───────────────────────
export const COMPACTION_DIALS = ["aggressive", "balanced", "retain-raw"] as const;
export type CompactionDial = (typeof COMPACTION_DIALS)[number];
const DEFAULT_DIAL: CompactionDial = "aggressive";

// ── Path-traversal allowlist (V12) — reuse context-io.ts's assertSafeTask discipline. ───────────
// BOTH the <task> and the <agent> segments of .grugops/context/<task>/threads/<agent>.md are
// caller-supplied identifiers; validate each before interpolating it into a filesystem path.
const SAFE_SEGMENT_RE = /^[A-Za-z0-9._-]+$/;
function assertSafeSegment(kind: string, value: string): void {
  if (!SAFE_SEGMENT_RE.test(value) || value === "." || value === "..") {
    throw new Error(
      `compactor: invalid ${kind} "${value}" — must match ^[A-Za-z0-9._-]+$ ` +
        "(no path separators, no .., no absolute paths)",
    );
  }
}

// ── Minimal frontmatter read (read-only; never a write path). ────────────────────────────────────
// The compactor READS provenance fields off raw thread + promoted note files to compare them. This
// is not note I/O into the shared context — promotion still routes solely through appendNote.
//
// IN-02 (round-4 oracle unification): the read path adopts the SINGLE exported `parseNote` from
// context-io.ts — the SAME parser appendNote's validate path uses — so the path the carve-out oracle
// parses provably CANNOT drift from the path the writer validates. The hand-rolled fence regex + kv
// loop + seen/dupes machinery that used to live here is DELETED; `readNoteFields` now projects the
// shared parser's ParsedFrontmatter (scalars / body / duplicateKeys) into the compactor's NoteFields
// shape. The duplicate-key fail-closed defense is PRESERVED because `parseNote` already tracks every
// repeated frontmatter key in `duplicateKeys`, which the carve-out's duplicate-key loop consumes.
interface NoteFields {
  id: string;
  kind: string;
  by: string;
  at: string;
  verified_by: string;
  supersedes: string;
  body: string;
  // Frontmatter keys that appeared on more than one `key: value` line (from the shared parser). The
  // carve-out treats ANY entry here as a fail-closed structural finding — a duplicate provenance key
  // is the on-disk signature of a field-injection / id-collision forgery on the path the oracle
  // parses. Sourced from context-io.parseNote's seen/dupes machinery (IN-02), not a local copy.
  duplicateKeys: string[];
  // Non-recognized in-fence line shapes (CMP-02 round-5, IN-02 completion). The carve-out fails
  // closed on ANY entry (gate (a)) — an indented / `key : value` provenance line silently projects to
  // "" under the lenient parser and would let the byte-equal loop compare ""==="" on a line whose
  // bytes differ. Sourced from context-io.parseNote.malformedLines, not a local copy.
  malformedLines: string[];
  // The VERBATIM on-disk note bytes (readFileSync result), carried so the carve-out can run the
  // shared validate() (gate (b)) on the exact bytes — never a re-serialization from the parsed
  // scalars, which would silently normalize an indented/CRLF line away before validate() sees it.
  text: string;
}

// Project the shared parser's output into the compactor's NoteFields. Returns null when the shared
// parser returns null (no valid `---` fence) — the caller (readNoteDir) surfaces that as a
// fail-closed structural finding naming the file (WR-02), never a silent drop.
function readNoteFields(text: string): NoteFields | null {
  const parsed = parseNote(text);
  if (!parsed) return null;
  const s = parsed.scalars;
  return {
    id: s.id ?? "",
    kind: s.kind ?? "",
    by: s.by ?? "",
    at: s.at ?? "",
    verified_by: s.verified_by ?? "",
    supersedes: s.supersedes ?? "",
    body: parsed.body.trim(),
    duplicateKeys: parsed.duplicateKeys,
    malformedLines: parsed.malformedLines,
    // Carry the VERBATIM on-disk bytes (never a re-serialization) so gate (b) runs validate() on the
    // exact text the writer would have validated — an indented/CRLF line must reach validate() intact.
    text,
  };
}

// The result of reading a notes/*.md-style directory: the parsed fields keyed by filename, PLUS the
// names of any `.md` files the shared parser could not parse (no valid `---` fence). An unparseable
// file is NOT silently dropped (WR-02) — it is carried to checkCarveOut as a fail-closed structural
// finding, the same posture as the missing-thread guard at the CLI.
interface NoteDirResult {
  notes: Map<string, NoteFields>;
  unparseable: string[];
}

// Read every notes/*.md-style file under a directory, PER NOTE.
//
// CMP-02 ROUND-6 (the 5th-bypass fix): the production raw-thread representation is a SINGLE
// threads/<agent>.md file (D-08) that the write path builds by APPENDING each note as a `---…---`
// fence. The previous read path called parseNote ONCE per file; parseNote matches only the FIRST
// fence, so every note after the first was folded into note #1's body — invisible to the round-5
// gates, the byte-equal loop, AND the required-survival set. A §14-gate-verified finding (or an
// unconditionally-required failed-attempt) buried as note #2+ was silently dropped at exit 0.
//
// THE CLASS-LEVEL INVARIANT this restores: the read path recovers EXACTLY the per-note set the write
// path emitted — same note count, same frozen ids, same verbatim bytes — or fails closed. We split
// each file into its per-note slices via the SHARED splitNotes (context-io.ts), which single-sources
// its boundary grammar with parseNote (a carved note equals a parsed note, body included — they
// cannot drift, IN-02), and key EACH note by `<file>#<n>` so the Map holds one record per note (n is
// 0-based, the note's index within the file). Because every note now reaches the Map as its own
// record, the downstream id-keyed survival match, both round-5 gates, and the byte-equal loop run PER
// NOTE — a buried note enters the required-survival set and its drop is refused.
//
// A trailing/leading non-boundary remainder (e.g. un-fenced free scratch mixed into a thread file via
// the no-`note` writeThread path, WR-01) is surfaced by splitNotes as `trailingMalformed`; we route
// the FILE NAME into the existing `unparseable` fail-closed channel (checkCarveOut already emits a
// fail-closed finding per unparseable entry) so a mixed scratch/fenced file is refused naming the
// file, never silently read. Applied UNIFORMLY on BOTH the raw thread side AND the promoted side — a
// one-fence promoted file yields exactly `<file>#0`, a single code path with no per-side special case.
function readNoteDir(dir: string): NoteDirResult {
  const notes = new Map<string, NoteFields>();
  const unparseable: string[] = [];
  if (!existsSync(dir)) return { notes, unparseable };
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".md")) continue;
    const fileText = readFileSync(join(dir, file), "utf8");
    const split = splitNotes(fileText);
    split.notes.forEach((noteText, n) => {
      // Key each note uniquely within the file so the Map never clobbers a multi-note file's later
      // notes (the 5th-bypass root cause). n is 0-based — the note's document-order index in the file.
      const key = `${file}#${n}`;
      const fields = readNoteFields(noteText);
      if (fields) {
        notes.set(key, fields);
      } else {
        // Defensive: a splitNotes element should always parse (its boundary reuses parseNote's
        // recognized-line set), but if it does not, fail closed naming the per-note key.
        unparseable.push(key);
      }
    });
    // A non-boundary remainder (un-fenced scratch mixed with fenced notes, or an all-scratch file)
    // fails closed naming the file — never a silent read (WR-01 / WR-02).
    if (split.trailingMalformed !== null) {
      unparseable.push(file);
    }
  }
  return { notes, unparseable };
}

// ── Failed-attempt naming token (WR-01). The frozen `id` is the IDENTITY/SURVIVAL key for a ──────
// failed-attempt — exactly as for a durable note (round-4 oracle unification). The body `FA-<token>`
// is NOT an identity: two distinct dead-ends may share one token, and a token is forgeable. We read
// it ONLY to enrich a dropped-FA message with a human-legible signal ("failed-attempt FA-1 (id …)").
// It NEVER keys survival or dedup (WR-01) — that is the frozen id alone.
function failedAttemptToken(filename: string, fields: NoteFields): string | null {
  const fromBody = fields.body.match(/\bFA-[A-Za-z0-9_-]+\b/);
  if (fromBody) return fromBody[0];
  const fromName = filename.match(/\bFA-[A-Za-z0-9_-]+\b/);
  if (fromName) return fromName[0];
  return null;
}

// ── The carve-out invariant check (CMP-02). Returns a findings array; empty = intact. ────────────
// Deterministic, mechanical, summarization-free. The dial is accepted but NEVER weakens the check
// (D-05): the carve-out holds identically at aggressive / balanced / retain-raw.
//
// ROUND-4 ORACLE UNIFICATION: there is ONE enforcement scheme. Failed-attempts and durable notes
// flow through the SAME id-keyed exact-match + byte-equal field loop. There is no weaker FA path for
// a bypass to migrate into (CR-01). Identity/survival is the frozen `id` for EVERY kind (WR-01); the
// raw side is collision-guarded exactly as the promoted side is (CR-03); every note's `kind` is
// validated against NOTE_KINDS up front (WR-03); an unparseable `.md` fails closed naming the file
// (WR-02). Failed-attempts are MORE load-bearing than durable notes (unconditionally required to
// survive), so they are checked at least as strictly.
export function checkCarveOut(
  rawThread: NoteDirResult,
  promoted: NoteDirResult,
  _dial: CompactionDial = DEFAULT_DIAL,
): string[] {
  const findings: string[] = [];
  const rawNotes = rawThread.notes;
  const promotedNotes = promoted.notes;

  // WR-02. An unparseable raw OR promoted `.md` (no valid `---` fence) fails closed naming the file —
  // never a silent drop from the required-survival set. Same posture as the missing-thread CLI guard.
  for (const file of rawThread.unparseable) {
    findings.push(
      `carve-out FAIL: raw thread note "${file}" has no valid frontmatter fence — an unparseable ` +
        `note cannot be tracked across compaction; fail closed rather than silently drop it (CMP-02, WR-02).`,
    );
  }
  for (const file of promoted.unparseable) {
    findings.push(
      `carve-out FAIL: promoted note "${file}" has no valid frontmatter fence — an unparseable ` +
        `note cannot be matched 1:1; fail closed rather than silently drop it (CMP-02, WR-02).`,
    );
  }

  // WR-03. Validate `kind ∈ NOTE_KINDS` for EVERY raw and promoted note up front. An empty or unknown
  // kind fails closed naming the value — a durable→failed-attempt (or any) relabel can no longer route
  // a load-bearing note onto a different/unchecked path, because every kind is validated and every
  // note flows through the same byte-equal loop.
  for (const [file, fields] of rawNotes) {
    if (!(NOTE_KINDS as readonly string[]).includes(fields.kind)) {
      findings.push(
        `carve-out FAIL: raw thread note "${file}" has an invalid kind "${fields.kind}" — every note ` +
          `must declare one of the ${NOTE_KINDS.length} contract kinds (${NOTE_KINDS.join(", ")}); ` +
          `fail closed (CMP-02, WR-03).`,
      );
    }
  }
  for (const [file, fields] of promotedNotes) {
    if (!(NOTE_KINDS as readonly string[]).includes(fields.kind)) {
      findings.push(
        `carve-out FAIL: promoted note "${file}" has an invalid kind "${fields.kind}" — every note ` +
          `must declare one of the ${NOTE_KINDS.length} contract kinds (${NOTE_KINDS.join(", ")}); ` +
          `fail closed (CMP-02, WR-03).`,
      );
    }
  }

  // 0. Read-path structural reject (T-22-04-02). A duplicate provenance key in ANY raw OR promoted
  // note fails closed BEFORE the id-keyed match — a second `id:` (or kind/by/at/...) line silently
  // overrides the first under a last-value-wins parse and is the on-disk signature of an id-collision
  // or field-injection forgery. The duplicate-key defense runs on the path the oracle parses (the
  // shared exported parseNote, IN-02), not only context-io's write path.
  for (const [file, fields] of rawNotes) {
    for (const dup of fields.duplicateKeys) {
      findings.push(
        `carve-out FAIL: duplicate provenance key "${dup}" in raw thread note "${file}" — a repeated ` +
          `provenance line silently overrides the first and is the signature of a forged/colliding ` +
          `identity; fail closed (CMP-02, T-22-04-02).`,
      );
    }
  }
  for (const [file, fields] of promotedNotes) {
    for (const dup of fields.duplicateKeys) {
      findings.push(
        `carve-out FAIL: duplicate provenance key "${dup}" in promoted note "${file}" — a repeated ` +
          `provenance line silently overrides the first and is the signature of a forged/colliding ` +
          `identity; fail closed (CMP-02, T-22-04-02).`,
      );
    }
  }

  // ── CMP-02 ROUND-5: the two shared-layer fail-closed gates (IN-02 completion). ─────────────────
  // The 4th bypass class (whitespace / parser-projection drift) exists because rounds 1–4 adopted the
  // shared lenient PARSER (parseNote) but never the shared strict VALIDATOR (validate()). Both gates
  // run on EVERY raw AND promoted note BEFORE any survival / byte-equal decision keys on a parsed
  // field, so the read path (this oracle) refuses EXACTLY what the write path (appendNote/validate)
  // refuses. Together they treat the CLASS (any non-recognized in-fence line shape, plus any
  // structural finding the writer would reject), not the two named shapes (the round-1→4 lesson).

  // Gate (a) — malformedLines reject (T-22-06-02/T-22-06-05). An indented / `key : value` /
  // trailing-whitespace line silently projects to "" under the lenient parser; the byte-equal loop
  // would then compare ""==="" on a line whose bytes differ. Reject any malformedLines entry here so
  // every line reaching the byte-equal loop is a recognized column-0 line whose projection equals its
  // bytes. Mirrors the duplicateKeys block word-shape (name the file + the offending line, cite CMP-02).
  for (const [file, fields] of rawNotes) {
    for (const line of fields.malformedLines) {
      findings.push(
        `carve-out FAIL: malformed frontmatter line "${line}" in raw thread note "${file}" — an ` +
          `indented or "key : value" provenance line silently projects to empty under the lenient ` +
          `parser, so the carve-out cannot trust the byte-equal comparison of that line; fail closed ` +
          `(CMP-02, IN-02).`,
      );
    }
  }
  for (const [file, fields] of promotedNotes) {
    for (const line of fields.malformedLines) {
      findings.push(
        `carve-out FAIL: malformed frontmatter line "${line}" in promoted note "${file}" — an ` +
          `indented or "key : value" provenance line silently projects to empty under the lenient ` +
          `parser, so the carve-out cannot trust the byte-equal comparison of that line; fail closed ` +
          `(CMP-02, IN-02).`,
      );
    }
  }

  // Gate (b) — shared validate() reject (T-22-06-01/T-22-06-03). Run the SAME structural validator the
  // write path uses on every raw AND promoted note's VERBATIM on-disk bytes, and fail closed on any
  // structural finding. This is what closes CR-03: a column-0, genuinely-empty verified_by finding is
  // well-formed LINE SHAPE (so gate (a) cannot see it) but validate() rejects it via the
  // finding-needs-a-stamp rule (context-io.ts) — the carve-out must not accept as "raw truth" any note
  // the sanctioned writer would have refused to write. Run validate() AFTER gate (a) so a malformed
  // line is named by its own gate; gate (b) then catches the schema-level kind↔field obligations.
  for (const [file, fields] of rawNotes) {
    for (const f of validate(fields.text)) {
      findings.push(
        `carve-out FAIL: raw thread note "${file}" is structurally invalid — ${f} (the carve-out ` +
          `runs the shared write-path validator so it refuses exactly what appendNote refuses; CMP-02, IN-02).`,
      );
    }
  }
  for (const [file, fields] of promotedNotes) {
    for (const f of validate(fields.text)) {
      findings.push(
        `carve-out FAIL: promoted note "${file}" is structurally invalid — ${f} (the carve-out runs ` +
          `the shared write-path validator so it refuses exactly what appendNote refuses; CMP-02, IN-02).`,
      );
    }
  }

  // Gate (c) — THE SEAL, asked of the PROMOTED tier through the ONE exported predicate (plan 33-25,
  // KIT (b), WINDOWS.md row 256). The promoted tier is the shared verified context, and a promoted
  // note the sanctioned writer did not compose — hand-composed, composed by a kit version before the
  // seal existed, or edited after the write — is refused here BY NAME, fail closed, the WR-01/WR-02
  // shape: this oracle must not accept as promoted truth a note the reader would refuse to return.
  // `sealVerdict` is imported from context-io.ts and nothing is computed locally: the compactor is
  // the second reader in the tree, and a second reader with its own digest is the drift this
  // repository keeps deleting (R4 in scripts/compactor.test.ts removes this one call in a mirror and
  // proves the FAIL disappears with it).
  //
  // THE RAW THREAD TIER IS EXEMPT BY TIER — never by kind, never by author. `threads/<agent>.md` is
  // the agent's local scratch by contract (WF18, D-07/D-08): it is gitignored, it is never read as
  // an admitted note by any reader, and `composeThreadNote` stays UNSEALED so a thread record cannot
  // be mistaken for a note the writer admitted. What the carve-out asks of the raw tier is
  // survival — every load-bearing field byte-equal on a promoted counterpart the writer sealed.
  for (const [file, fields] of promotedNotes) {
    const seal = sealVerdict(fields.text);
    if (!seal.ok) {
      findings.push(
        `carve-out FAIL: promoted note "${file}" is unsealed (${seal.reason}) — the sanctioned ` +
          `writer seals every note it composes, and a promoted note without a matching seal was not ` +
          `composed by it; the reader refuses such a note and so does this carve-out. Promote through ` +
          `the writer (CMP-02, plan 33-25).`,
      );
    }
  }

  // 1. The id-keyed exact 1:1 carve-out, UNIFIED over durable notes AND failed-attempts. Identity is
  // the frozen `id` field ALONE — never a forgeable/collidable content tuple, and never the FA body
  // token (WR-01). The required-survival set is ASYMMETRIC: it starts from currentState(rawThread) —
  // context-io's deterministic raw-side supersedes collapse, the ONE fold D-03 sanctions — but because
  // that fold is KIND-BLIND and verified_by-BLIND it may remove ONLY soft, non-verified notes. A
  // §14-gate-verified finding (non-empty verified_by) AND a failed-attempt survive the fold
  // UNCONDITIONALLY.

  // Build the promoted-by-id map for ALL notes (durable + FA). A promoted note with an absent or
  // duplicate id fails closed — the promoted-side collision guard (mirrored on the raw side below).
  const promotedById = new Map<string, NoteFields>();
  for (const [file, fields] of promotedNotes) {
    if (fields.id === "") {
      findings.push(
        `carve-out FAIL: promoted ${fields.kind} note "${file}" has no frozen "id" field — every ` +
          `note must carry its creation-time id so the carve-out can match it (CMP-02).`,
      );
      continue;
    }
    if (promotedById.has(fields.id)) {
      findings.push(
        `carve-out FAIL: two promoted notes share the id "${fields.id}" — a colliding identity ` +
          `cannot be matched 1:1; fail closed (CMP-02).`,
      );
      continue;
    }
    promotedById.set(fields.id, fields);
  }

  // CR-03. Raw-side id-collision guard — the EXACT mirror of the promoted-side guard above. Two
  // durable-or-FA raw notes sharing one forged id would both `.get(fields.id)` the same promoted
  // counterpart and both pass byte-equal (only the body differs), hiding the second's drop. Track a
  // `seen` set of raw ids; a repeat fails closed naming the colliding id. A colliding id is dropped
  // from the required set (it cannot be matched 1:1) so the collision finding is the single reported
  // fault, not a cascade of spurious drops.
  const seenRawIds = new Set<string>();
  const collidingRawIds = new Set<string>();
  for (const [, fields] of rawNotes) {
    if (fields.id === "") continue; // an empty id is reported per-note below, not as a collision
    if (seenRawIds.has(fields.id)) collidingRawIds.add(fields.id);
    seenRawIds.add(fields.id);
  }
  for (const id of collidingRawIds) {
    findings.push(
      `carve-out FAIL: two durable raw notes share the id "${id}" — a colliding identity cannot be ` +
        `matched 1:1; fail closed (CMP-02, CR-03).`,
    );
  }

  // Compute currentState(rawThread) over the RAW notes read as NoteRecord-shaped values (id +
  // supersedes are what the supersedes fold needs). This reuses context-io's currentState
  // BYTE-FOR-BYTE — the raw-side supersedes graph ONLY, never a promoted-side claim. Failed-attempts
  // are included so a soft FA superseded raw-side is handled deterministically; but an FA is added
  // back to the required set UNCONDITIONALLY regardless of the fold (it is a DeLM reusable dead-end).
  const rawAll: Array<{ file: string; fields: NoteFields }> = [];
  for (const [file, fields] of rawNotes) {
    rawAll.push({ file, fields });
  }
  const rawRecords: NoteRecord[] = rawAll.map(({ fields }) => ({
    id: fields.id,
    kind: fields.kind,
    by: fields.by,
    at: fields.at,
    verified_by: fields.verified_by,
    confidence: "",
    refs: [],
    supersedes: fields.supersedes !== "" ? fields.supersedes : null,
    body: fields.body,
  }));
  const survivingIds = new Set(currentState(rawRecords).map((n) => n.id));

  // The required-survival set: a raw note is REQUIRED unless it is a SOFT, non-verified, non-FA kind
  // folded out raw-side (not a currentState survivor) — the one sanctioned removal. §14-gate-verified
  // findings (non-empty verified_by) AND failed-attempts are added back UNCONDITIONALLY: a weaker
  // raw-side supersedes link MUST NOT fold either out of the required set. Each required note then
  // flows through the SAME affirmative-existence + byte-equal field loop (the FA exemption is gone).
  for (const { file, fields } of rawAll) {
    // A colliding raw id was already reported; it cannot be matched 1:1, so skip it here to avoid a
    // spurious "dropped" cascade on top of the collision finding.
    if (collidingRawIds.has(fields.id)) continue;

    const isVerified = fields.verified_by !== "";
    const isFailedAttempt = fields.kind === "failed-attempt";
    const required = isVerified || isFailedAttempt || survivingIds.has(fields.id);
    if (!required) continue; // soft, non-verified, non-FA, folded out raw-side — the sanctioned removal

    if (fields.id === "") {
      findings.push(
        `carve-out FAIL: raw ${fields.kind} note "${file}" has no frozen "id" field — a load-bearing ` +
          `raw note must carry its creation-time id to be tracked across compaction; fail closed (CMP-02).`,
      );
      continue;
    }

    // Affirmative existence keyed on the frozen id ALONE. A promoted-side `supersedes` line NEVER
    // authorizes a drop (FORGED-FOLD): the required set is the raw-side graph only. For a dropped
    // failed-attempt, the human-legible FA-token enriches the message (WR-01) — identity is the id.
    const counterpart = promotedById.get(fields.id);
    if (!counterpart) {
      if (isFailedAttempt) {
        const token = failedAttemptToken(file, fields);
        const tokenLabel = token ? ` (${token})` : "";
        findings.push(
          `carve-out FAIL: failed-attempt note id "${fields.id}"${tokenLabel} present in the raw ` +
            `thread was dropped from the promoted set — DeLM reusable dead-ends are never compacted ` +
            `away; survival is keyed on the frozen id, not the body token (CMP-02, D-02.1, WR-01).`,
        );
      } else if (isVerified) {
        findings.push(
          `carve-out FAIL: a §14-gate-verified ${fields.kind} note (id "${fields.id}", verified_by ` +
            `"${fields.verified_by}", by "${fields.by}") was dropped from the promoted set — a verified ` +
            `finding survives compaction unconditionally; neither a promoted-side nor a weaker raw-side ` +
            `supersedes link can fold it out (CMP-02, T-22-04-05/T-22-04-06).`,
        );
      } else {
        findings.push(
          `carve-out FAIL: durable ${fields.kind} note id "${fields.id}" present in the raw thread ` +
            `(live in currentState(rawThread)) was dropped from the promoted set — the only sanctioned ` +
            `removal is a raw-side supersedes fold of a soft note (CMP-02, D-03).`,
        );
      }
      continue;
    }

    // Under the matched id, every load-bearing field must be BYTE-EQUAL — for FAILED-ATTEMPTS exactly
    // as for durable notes (CR-01: there is NO FA exemption). A matched note's own supersedes link is
    // therefore byte-equal-checked and cannot be altered or dropped.
    //
    // BYTE-EQUAL-LOOP RESIDUAL-SEAM ANALYSIS (CMP-02 round-5, IN-02 completion):
    // Once gate (a) above rejects any malformedLines, EVERY note reaching this loop has only
    // recognized column-0 `key: value` lines, so the lenient parser's projection of each load-bearing
    // field EQUALS its on-disk bytes — the loop can no longer compare ""==="" on a line that differs
    // in bytes (the CR-02 laundering vector is closed BEFORE this loop runs). The one field validate()
    // does not police by grammar is `supersedes` (it accepts any column-0 value); but gate (a)
    // guarantees the supersedes line is a recognized column-0 line, and THIS loop byte-equal-compares
    // it under the matched id — so a byte-level alteration of supersedes still trips here. No
    // field-specific seam survives. WR-01: a laundered line is now refused by gate (a)/(b) BEFORE the
    // "altered to empty" vs "altered" message branch below could misreport it, so the operator-facing
    // FAIL message always echoes on-disk reality.
    for (const field of ["id", "kind", "by", "at", "verified_by", "supersedes"] as const) {
      const rawVal = fields[field];
      const promVal = counterpart[field];
      if (rawVal !== promVal) {
        if (promVal === "") {
          findings.push(
            `carve-out FAIL: load-bearing provenance field "${field}" (value "${rawVal}") was dropped ` +
              `to empty on the promoted note matched by id "${fields.id}" — provenance must survive ` +
              `compaction byte-equal, including on failed-attempts (CMP-02, D-02.2).`,
          );
        } else {
          findings.push(
            `carve-out FAIL: load-bearing provenance field "${field}" was altered on the promoted note ` +
              `matched by id "${fields.id}" from "${rawVal}" to "${promVal}" — provenance must survive ` +
              `compaction unchanged, including on failed-attempts (CMP-02, D-02.2).`,
          );
        }
      }
    }
  }

  return findings;
}

// ── readCompactionDial: read context.compaction from .grugops/factory.config.json at point-of-use. ─
// Default-on-absent (D-06): missing key — or missing file, or unparseable file — reads as aggressive.
// No new dial-reading machinery; mirrors how quality.* / security.* keys are read.
export function readCompactionDial(configRoot: string = DEFAULT_CONFIG_ROOT): CompactionDial {
  const configPath = join(configRoot, "factory.config.json");
  if (!existsSync(configPath)) return DEFAULT_DIAL;
  try {
    const cfg = JSON.parse(readFileSync(configPath, "utf8"));
    const value = cfg?.context?.compaction;
    if ((COMPACTION_DIALS as readonly string[]).includes(value)) return value as CompactionDial;
    return DEFAULT_DIAL;
  } catch {
    return DEFAULT_DIAL;
  }
}

// ── writeThread: append the verbose local trajectory to the ephemeral threads/<agent>.md tier. ───
// This is the gitignored local scratch (D-07/D-08). It is NOT the shared context — it never routes
// through appendNote. mkdirSync on demand mirrors appendNote's notes/ creation.
//
// Thread-representation resolution (D-08-consistent): the thread tier stays a SINGLE file per agent
// (threads/<agent>.md), but each recorded note is appended as an id-BEARING structured fence so the
// compaction step (Workflow 18 step 3) can parse the file into the per-note raw set the carve-out
// reads, every raw note carrying the same frozen `id:` its promoted counterpart must preserve. The
// stamped id is the creation-time noteId() value (the single source of identity raw→promoted).
export function writeThread(
  task: string,
  agent: string,
  body: string,
  contextRoot: string = DEFAULT_CONTEXT_ROOT,
  note?: NoteInput,
): string {
  assertSafeSegment("task", task);
  assertSafeSegment("agent", agent);
  const threadsDir = join(contextRoot, task, CONTEXT_THREADS_SUBDIR);
  mkdirSync(threadsDir, { recursive: true });
  const threadPath = join(threadsDir, `${agent}.md`);
  const existing = existsSync(threadPath) ? readFileSync(threadPath, "utf8") : "";
  // When the caller supplies the note's provenance, append an id-bearing structured fence (the frozen
  // creation-time id is the SAME id a promoted counterpart preserves byte-for-byte). When no
  // provenance is supplied (free scratch), append the raw body unchanged — the verbose local
  // trajectory the agent later distills.
  const record = note
    ? composeThreadNote(note, body)
    : body + "\n";
  writeFileSync(
    threadPath,
    existing + (existing && !existing.endsWith("\n") ? "\n" : "") + record,
  );
  return threadPath;
}

// ── composeThreadNote: an id-bearing structured note fence for the thread tier. ──────────────────
// Mirrors context-io's composeNote frontmatter shape (id: first) so the compaction step parses a
// thread record identically to a promoted note. The id is the frozen creation-time noteId() value.
// NOT SEALED, BY TIER (plan 33-25): the thread tier is the agent's local scratch (WF18), never read
// as an admitted note, and a thread record carrying the writer's seal would read as one. The seal
// belongs to the promoted tier, where `appendNote` emits it; checkCarveOut's gate (c) asks it of
// promoted notes only. This composer computes no digest and imports none.
// GUARDED BY THE SAME GUARD (plan 33-26, 33-DIAGNOSIS § 3 sibling arm): this composer interpolates
// the same six scalars and the same `refs` list as context-io's `composeNote`, and until this plan it
// guarded none of them — an absent `verified_by` reached a thread record as the word `undefined`
// exactly as it reached a promoted note. It asks the ONE exported field list `assertNoteFields`
// (which asks the ONE scalar guard `assertNoteScalar` per field, in the CR-01 order) BEFORE `noteId`
// reads `note.at`, so an absent field is a refusal that names it and nothing is appended. No guard
// body is spelled here; the V7 case in scripts/compactor.test.ts derives that from the sources.
function composeThreadNote(note: NoteInput, body: string): string {
  assertNoteFields(note);
  // IN-01: the frozen id comes from the single exported noteId() — the SAME formula a promoted
  // counterpart's id is produced by (context-io.appendNote/emitVerdict). A thread note's id therefore
  // cannot drift in shape from the promoted-side id the id-keyed carve-out match depends on.
  const id = noteId(note);
  const refsBlock =
    note.refs.length === 0 ? "refs:\n" : "refs:\n" + note.refs.map((r) => `  - ${r}`).join("\n") + "\n";
  return (
    "---\n" +
    `id: ${id}\n` +
    `kind: ${note.kind}\n` +
    `by: ${note.by}\n` +
    `at: ${note.at}\n` +
    `verified_by: ${note.verified_by}\n` +
    `confidence: ${note.confidence}\n` +
    refsBlock +
    `supersedes: ${note.supersedes ?? ""}\n` +
    "---\n\n" +
    (body.endsWith("\n") ? body : body + "\n")
  );
}

// ── promote: the SOLE promotion path (D-02.3) — a thin pass-through to context-io.appendNote. ────
// The compactor adds NO forked writer of the shared context. assertNoteFields / duplicate-key /
// structural validation all fire automatically inside appendNote.
export function promote(
  task: string,
  note: NoteInput,
  body: string,
  contextRoot: string = DEFAULT_CONTEXT_ROOT,
): string {
  return appendNote(task, note, body, contextRoot);
}

// ── promoteAdmitted: the RE-BINDING promotion path (31-14, D-19) — also a thin pass-through. ────
// Promotion of a note that was ALREADY ADMITTED at the origin is not a new admission; it is a
// re-binding. context-io.ts decides it, gated by a PROOF over the origin's own bytes rather than by
// any parameter this file could set: the named source note must be LIVE in the origin's replay and
// the promoted input must recompose to exactly the record stored there. A note carrying no human
// disposition stamp is not this route's business and falls through to full admission — which is why
// a §14-gate-stamped finding and an artifact-ref are still re-bound at the destination against a
// live green verdict THERE, exactly as before.
//
// The compactor adds NO logic and NO forked writer here, exactly as `promote` above adds none: the
// decision, the proof and the refusal all live in the one authority.
export function promoteAdmitted(
  task: string,
  sourceId: string,
  note: NoteInput,
  body: string,
  from: string,
  to: string,
): string {
  return ctxPromoteAdmitted(task, sourceId, note, body, from, to);
}

// ── reVerify: re-admission of a promoted finding (D-12) — a thin pass-through to context-io.admit. ─
// Returns context-io's findings array ([] = admitted). It adds no new verification loop: the
// §14-gate#<id> stamp cross-check is admit()'s job. The caller degrades a refused finding to a claim.
export function reVerify(
  task: string,
  text: string,
  contextRoot: string = DEFAULT_CONTEXT_ROOT,
): string[] {
  return admit(task, text, contextRoot);
}

// ── degradeToClaim: the honest fallback (D-12 / Phase-21 escape hatch). ──────────────────────────
// When reVerify refuses a finding (its stamp no longer cross-checks a live green verdict), the
// agent must NOT hand-carry the stamp or fake a pass. It re-records the result as a soft `claim`
// with confidence "UNKNOWN - verify" and an EMPTY verified_by — the trace stays honest.
export function degradeToClaim(findingText: string): string {
  const normalized = findingText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const out = normalized
    .replace(/^kind:\s*finding\s*$/m, "kind: claim")
    .replace(/^verified_by:\s*.*$/m, "verified_by: ")
    .replace(/^confidence:\s*.*$/m, "confidence: UNKNOWN - verify");
  // Fail closed (WR-03): the anchored replacements above silently no-op on a note that is not the
  // finding template (e.g. no confidence line, or a kind other than finding). The honest-degrade
  // escape hatch must NOT return an un-degraded note the caller would believe was degraded — assert
  // the post-conditions and throw on failure so a malformed input is refused, never rubber-stamped.
  if (!/^kind:\s*claim\s*$/m.test(out) || !/^confidence:\s*UNKNOWN - verify\s*$/m.test(out)) {
    throw new Error(
      "compactor.degradeToClaim: input did not match the finding template (expected a `kind: " +
        "finding` note with a `confidence:` line) — refusing to return an un-degraded note (WR-03).",
    );
  }
  if (/^verified_by:\s*§14-gate#/m.test(out)) {
    throw new Error(
      "compactor.degradeToClaim: degraded claim still carries a §14-gate provenance stamp — " +
        "refusing to hand-carry a stamp onto a degraded claim (WR-03).",
    );
  }
  return out;
}

// ── CLI entrypoint (only when run directly, never on import). ────────────────────────────────────
const isMain = isEntrypoint(import.meta.url);

if (isMain) {
  const [cmd, ...rest] = process.argv.slice(2);
  try {
    if (cmd === "check") {
      // node compactor.js check <threadDir> <promotedDir> [--compaction=<dial>]
      const positional = rest.filter((a) => !a.startsWith("--"));
      const threadDir = positional[0];
      const promotedDir = positional[1];
      if (!threadDir || !promotedDir) {
        console.error(
          "usage: compactor.js check <threadDir> <promotedDir> [--compaction=<aggressive|balanced|retain-raw>]",
        );
        process.exit(1);
      }
      // Fail closed (WR-01): the raw thread being checked MUST exist. A missing/typo'd threadDir
      // must never be read as an empty map and reported as carve-out intact — that would turn the
      // safety oracle into a rubber stamp. The promotedDir MAY legitimately be empty pre-promotion.
      if (!existsSync(threadDir)) {
        console.error(
          `compactor: thread directory "${threadDir}" does not exist — refusing to report ` +
            "carve-out status for a missing raw thread (fail-closed, CMP-02, WR-01).",
        );
        process.exit(1);
      }
      const dialArg = rest.find((a) => a.startsWith("--compaction="));
      const dialRaw = dialArg ? dialArg.slice("--compaction=".length) : DEFAULT_DIAL;
      // An unknown dial value reads as the default — the carve-out holds regardless (D-05), so a
      // bad dial never weakens the check.
      const dial: CompactionDial = (COMPACTION_DIALS as readonly string[]).includes(dialRaw)
        ? (dialRaw as CompactionDial)
        : DEFAULT_DIAL;

      // readNoteDir returns a NoteDirResult { notes, unparseable } — checkCarveOut surfaces an
      // unparseable .md as a fail-closed finding naming the file (WR-02), never a silent drop.
      const rawThread = readNoteDir(threadDir);
      const promoted = readNoteDir(promotedDir);
      const findings = checkCarveOut(rawThread, promoted, dial);
      if (findings.length > 0) {
        for (const f of findings) console.error(f);
        process.exit(1);
      }
      console.log(
        "carve-out intact: every failed-attempt id survived and all load-bearing provenance fields are present.",
      );
      process.exit(0);
    } else {
      console.error("usage: compactor.js check <threadDir> <promotedDir> [--compaction=<dial>]");
      process.exit(1);
    }
  } catch (e) {
    console.error(`compactor: ${(e as Error).message}`);
    process.exit(1);
  }
}
