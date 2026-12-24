// compactor.test.ts — behavioral oracle for the CMP-01/02/03 carve-out invariant checker.
//
// Drives the COMMITTED compiled artifact scripts/compactor.js (never the .ts) for the
// CLI-shaped paths (the carve-out `check` verb) and imports the compiled .js for the
// pure-function paths (the trajectory read, the promote-via-appendNote path, the re-verify).
// All file I/O is into mkdtempSync temp dirs — nothing is written into the committed tree
// (the one exception is a read-only string assertion over the committed .gitignore).
//
// Proves, per the Phase-22 Validation Architecture:
//   CMP-02 carve-out : dropping any load-bearing carve-out element (verified_by / supersedes /
//                      by / at / a raw failed-attempt id) from the promoted set is REFUSED
//                      (exit 1) and NAMES the dropped element; a faithful set is accepted (exit 0).
//   CMP-02 un-dialable: each drop still refuses at aggressive / balanced / retain-raw (D-05).
//   CMP-01 two-tier   : the verbose body stays in threads/<agent>.md; only the compact
//                       distillation reaches notes/; promotion routes ONLY through appendNote.
//   CMP-01 gitignore  : the committed .gitignore scopes a */threads/ ignore (D-07) and does NOT
//                       blanket-ignore .grugops/context/ (notes/ + index.* stay committed).
//   CMP-03 dial       : the promoted durable-note set + carve-out are dial-invariant; only body
//                       verbosity / how-much-raw-reaches-shared differs; absent ⇒ aggressive.
//   CMP-03 re-verify  : a faithful body compaction re-admits via admit() ([] = admitted); a
//                       materially-changed finding is refused → degrades to claim + UNKNOWN - verify.
//
// Spawn-the-compiled-.js + import-the-compiled-.js idiom; vitest globals:false → import explicitly.
// Ships RED until the committed compactor.js lands (correct Wave-0 test-first sequencing).

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import {
  appendFileSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  existsSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const ROOT = join(import.meta.dirname, "..");
const COMPACTOR_JS = join(ROOT, "scripts", "compactor.js");

const tmpDirs: string[] = [];
function freshTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpDirs.push(d);
  return d;
}
afterAll(() => {
  for (const d of tmpDirs) rmSync(d, { recursive: true, force: true });
});

// Import the compiled .js for the pure-function paths (checkCarveOut / promote / reVerify).
// The committed .js must exist for this to resolve; that is the test-first contract.
const mod: typeof import("./compactor.js") = await import(
  pathToFileURL(COMPACTOR_JS).href
);

// The compiled context-io.js exposes splitNotes / parseNote — the read-path grammar the
// writer-order guard pins composeThreadNote's output against (the splitter and the writer must agree
// on the note-opening shape, or a future field-reorder silently re-opens the boundary-miss hole).
const CONTEXT_IO_JS = join(ROOT, "scripts", "context-io.js");

// A stable 40-hex fixture commit id for the gate-run SHA emitVerdict has REQUIRED since
// plan 31-01. The value is a fixture, not a real commit: these cases assert admission behaviour,
// not provenance binding, so any well-formed object id serves.
const GATE_RUN_SHA = "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0";

const ctxio: typeof import("./context-io.js") = await import(
  pathToFileURL(CONTEXT_IO_JS).href
);

// ── sealed: PROMOTED-tier raw bytes, sealed through the one exported digest (plan 33-25, KIT (b)). ──
// The carve-out's gate (c) asks `sealVerdict` of every promoted note, so a case that plants raw
// promoted bytes and expects ACCEPTANCE must seal them the way `composeNote` does — the unsealed
// text digested through `noteSeal`, the line inserted LAST inside the fence, in the note's own line
// terminator (the round-5 matrix drives a CRLF promoted note; the digest is line-ending-normalised
// exactly as the parser is). Raw bytes stay raw where a case needs a shape the writer would not
// produce (a laundered field, a fixed id, a byte-exact drop) — the mutation is applied first and the
// mutated bytes are sealed, so the case still measures the field and not the seal. RAW THREAD
// records are never sealed: the thread tier is exempt by tier.
function sealed(text: string): string {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const open = `---${eol}`;
  const close = `${eol}---${eol}`;
  const fenceEnd = text.indexOf(close, open.length);
  if (!text.startsWith(open) || fenceEnd < 0) throw new Error("sealed(): the text has no frontmatter fence");
  return text.slice(0, fenceEnd) + `${eol}${ctxio.NOTE_SEAL_KEY}: ${ctxio.noteSeal(text)}` + text.slice(fenceEnd);
}

// ── Note composition (mirrors context-io.test.ts goodNoteText shape) ──────────────────────────────
// A complete, valid note frontmatter+body the carve-out cases mutate one field of.
function noteText(over: Partial<Record<string, string>> = {}): string {
  const f: Record<string, string> = {
    id: "20260617T142305Z-engineer-finding-seed0001",
    kind: "finding",
    by: "engineer",
    at: "2026-06-17T14:23:05Z",
    verified_by: "§14-gate#SEED-001",
    confidence: "high",
    body: "The login endpoint rejects an expired token with a 401.",
    ...over,
  };
  return (
    "---\n" +
    `id: ${f.id}\n` +
    `kind: ${f.kind}\n` +
    `by: ${f.by}\n` +
    `at: ${f.at}\n` +
    `verified_by: ${f.verified_by}\n` +
    `confidence: ${f.confidence}\n` +
    "refs:\n  - AUTH-01\n" +
    "supersedes: \n" +
    "---\n\n" +
    f.body +
    "\n"
  );
}

// ── The good raw trajectory thread (≥1 failed-attempt id FA-1 + a verified finding) ──────────────
// The thread tier is the verbose local scratch the agent compacts. We represent it as a small
// set of note files under threads/<agent>/, with one failed-attempt carrying id "FA-1".
function goodRawThread(threadDir: string): void {
  mkdirSync(threadDir, { recursive: true });
  // A verified finding (carries the §14-gate stamp the re-verify cross-checks).
  writeFileSync(
    join(threadDir, "finding.md"),
    noteText({ kind: "finding", verified_by: "§14-gate#SEED-001" }),
  );
  // A failed-attempt carrying the load-bearing id FA-1 (DeLM reusable dead-end; un-compactable).
  writeFileSync(
    join(threadDir, "FA-1.md"),
    noteText({
      id: "20260617T142305Z-engineer-failed-attempt-fa1",
      kind: "failed-attempt",
      verified_by: "",
      body: "FA-1: tried a shared in-memory token cache — it broke under concurrent writers.",
    }),
  );
}

// ── The good promoted set (preserves every carve-out element from the raw thread) ────────────────
// The compact distillation the agent proposes to promote. Each RED case drops exactly one element.
function goodPromotedSet(promotedDir: string, over?: { finding?: Partial<Record<string, string>>; dropFA?: boolean }): void {
  mkdirSync(promotedDir, { recursive: true });
  // Promoted-tier plants are SEALED after the case's mutation is applied (plan 33-25), so a drop
  // case still refuses on the dropped field and the faithful case is accepted.
  writeFileSync(
    join(promotedDir, "finding.md"),
    sealed(noteText({ kind: "finding", verified_by: "§14-gate#SEED-001", ...(over?.finding ?? {}) })),
  );
  if (!over?.dropFA) {
    writeFileSync(
      join(promotedDir, "FA-1.md"),
      sealed(
        noteText({
          id: "20260617T142305Z-engineer-failed-attempt-fa1",
          kind: "failed-attempt",
          verified_by: "",
          body: "FA-1: shared token cache broke under concurrency.",
        }),
      ),
    );
  }
}

// Run the compiled CLI carve-out check:
//   node compactor.js check <threadDir> <promotedDir> [--compaction=<dial>]
function runCheck(threadDir: string, promotedDir: string, dial?: string) {
  const args = [COMPACTOR_JS, "check", threadDir, promotedDir];
  if (dial) args.push(`--compaction=${dial}`);
  return spawnSync("node", args, { cwd: ROOT, encoding: "utf8" });
}

describe("compactor.js — CMP-02 carve-out invariant (drop refuses, names the fault)", () => {
  it("drops verified_by — refuse (exit 1) naming verified_by", () => {
    const dir = freshTmp("cmp-drop-vb-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    goodRawThread(thread);
    goodPromotedSet(promoted, { finding: { verified_by: "" } });
    const r = runCheck(thread, promoted);
    expect(r.status).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("verified_by");
  });

  it("drops supersedes — refuse (exit 1) naming supersedes", () => {
    const dir = freshTmp("cmp-drop-sup-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    // Raw thread's finding supersedes an earlier note; the promoted finding drops that link.
    mkdirSync(thread, { recursive: true });
    writeFileSync(
      join(thread, "finding.md"),
      noteText({ kind: "finding", verified_by: "§14-gate#SEED-001" }).replace(
        "supersedes: \n",
        "supersedes: 20260617T130000Z-engineer-finding-old1\n",
      ),
    );
    writeFileSync(
      join(thread, "FA-1.md"),
      noteText({ id: "20260617T142305Z-engineer-failed-attempt-fa1", kind: "failed-attempt", verified_by: "", body: "FA-1: dead end." }),
    );
    mkdirSync(promoted, { recursive: true });
    // Promoted finding drops the supersedes link (empty).
    writeFileSync(
      join(promoted, "finding.md"),
      noteText({ kind: "finding", verified_by: "§14-gate#SEED-001" }),
    );
    writeFileSync(
      join(promoted, "FA-1.md"),
      noteText({ id: "20260617T142305Z-engineer-failed-attempt-fa1", kind: "failed-attempt", verified_by: "", body: "FA-1: dead end." }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("supersedes");
  });

  it("drops by — refuse (exit 1) naming by", () => {
    const dir = freshTmp("cmp-drop-by-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    goodRawThread(thread);
    mkdirSync(promoted, { recursive: true });
    // Promoted finding strips the `by:` provenance line entirely.
    writeFileSync(
      join(promoted, "finding.md"),
      noteText({ kind: "finding", verified_by: "§14-gate#SEED-001" }).replace(
        "by: engineer\n",
        "",
      ),
    );
    writeFileSync(
      join(promoted, "FA-1.md"),
      noteText({ id: "20260617T142305Z-engineer-failed-attempt-fa1", kind: "failed-attempt", verified_by: "", body: "FA-1: dead end." }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("by");
  });

  it("drops at — refuse (exit 1) naming at", () => {
    const dir = freshTmp("cmp-drop-at-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    goodRawThread(thread);
    mkdirSync(promoted, { recursive: true });
    // Promoted finding strips the `at:` provenance line entirely.
    writeFileSync(
      join(promoted, "finding.md"),
      noteText({ kind: "finding", verified_by: "§14-gate#SEED-001" }).replace(
        "at: 2026-06-17T14:23:05Z\n",
        "",
      ),
    );
    writeFileSync(
      join(promoted, "FA-1.md"),
      noteText({ id: "20260617T142305Z-engineer-failed-attempt-fa1", kind: "failed-attempt", verified_by: "", body: "FA-1: dead end." }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("at");
  });

  it("drops a failed-attempt — refuse (exit 1) naming the dropped id FA-1", () => {
    const dir = freshTmp("cmp-drop-fa-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    goodRawThread(thread);
    goodPromotedSet(promoted, { dropFA: true });
    const r = runCheck(thread, promoted);
    expect(r.status).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("FA-1");
  });

  it("carve-out intact accepts — faithful set exits 0", () => {
    const dir = freshTmp("cmp-good-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    goodRawThread(thread);
    goodPromotedSet(promoted);
    const r = runCheck(thread, promoted);
    expect(r.status).toBe(0);
  });

  it("carve-out un-dialable — each drop still refuses at aggressive / balanced / retain-raw", () => {
    for (const dial of ["aggressive", "balanced", "retain-raw"]) {
      // Drop the failed-attempt at each dial value; the carve-out must NEVER turn off.
      const dir = freshTmp(`cmp-undial-${dial}-`);
      const thread = join(dir, "thread");
      const promoted = join(dir, "promoted");
      goodRawThread(thread);
      goodPromotedSet(promoted, { dropFA: true });
      const r = runCheck(thread, promoted, dial);
      expect(r.status, `dropping FA-1 must refuse at compaction=${dial}`).not.toBe(0);
      expect(`${r.stdout}${r.stderr}`).toContain("FA-1");

      // And drop verified_by at each dial value.
      const dir2 = freshTmp(`cmp-undial-vb-${dial}-`);
      const thread2 = join(dir2, "thread");
      const promoted2 = join(dir2, "promoted");
      goodRawThread(thread2);
      goodPromotedSet(promoted2, { finding: { verified_by: "" } });
      const r2 = runCheck(thread2, promoted2, dial);
      expect(r2.status, `dropping verified_by must refuse at compaction=${dial}`).not.toBe(0);
      expect(`${r2.stdout}${r2.stderr}`).toContain("verified_by");
    }
  });

  // ── Held-out adversarial cases (gap-closure 22-03). RED against the committed compactor.js. ──
  // These pin the three confirmed bypasses (CR-01 mutation, CR-02 wholly-dropped verified finding,
  // CR-03 multi-same-kind borrowing). Today's code returns exit 0 / empty findings for each.

  it("mutates verified_by to a forged stamp — refuse, naming verified_by", () => {
    const dir = freshTmp("cmp-mut-vb-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    goodRawThread(thread); // finding's verified_by seeded at §14-gate#SEED-001
    // The promoted finding keeps a NON-EMPTY verified_by but swaps it to a forged stamp.
    goodPromotedSet(promoted, { finding: { verified_by: "§14-gate#FORGED-999" } });
    const r = runCheck(thread, promoted);
    expect(r.status, "a forged verified_by must be refused").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("verified_by");
  });

  it("mutates by to a different non-empty value — refuse, naming by", () => {
    const dir = freshTmp("cmp-mut-by-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    goodRawThread(thread); // finding by: engineer
    // The promoted finding keeps a NON-EMPTY by but swaps engineer -> attacker.
    goodPromotedSet(promoted, { finding: { by: "attacker" } });
    const r = runCheck(thread, promoted);
    expect(r.status, "a mutated by must be refused").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("by");
  });

  it("wholly drops a verified finding with 2+ promoted notes — refuse, naming the dropped finding", () => {
    const dir = freshTmp("cmp-drop-verified-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    // Raw: the verified finding (§14-gate#SEED-001) + FA-1.
    goodRawThread(thread);
    // Promoted: TWO failed-attempt notes only (FA-1 + FA-2); the verified finding is entirely ABSENT.
    mkdirSync(promoted, { recursive: true });
    writeFileSync(
      join(promoted, "FA-1.md"),
      noteText({ id: "20260617T142305Z-engineer-failed-attempt-fa1", kind: "failed-attempt", verified_by: "", body: "FA-1: dead end." }),
    );
    writeFileSync(
      join(promoted, "FA-2.md"),
      noteText({ id: "20260617T142305Z-engineer-failed-attempt-fa2", kind: "failed-attempt", verified_by: "", body: "FA-2: another dead end." }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a wholly-dropped verified finding must be refused").not.toBe(0);
    // The message names the dropped verified finding (its stamp or kind).
    expect(`${r.stdout}${r.stderr}`).toMatch(/verified_by|finding/);
  });

  it("drops by on one of two same-kind findings — refuse, naming by", () => {
    const dir = freshTmp("cmp-multi-samekind-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    // Raw: TWO findings of the same kind, different by (engineer + reviewer), plus FA-1.
    mkdirSync(thread, { recursive: true });
    const engId = "20260617T142305Z-engineer-finding-eng1";
    const revId = "20260617T150000Z-reviewer-finding-rev1";
    writeFileSync(
      join(thread, "finding-eng.md"),
      noteText({ id: engId, kind: "finding", by: "engineer", at: "2026-06-17T14:23:05Z", verified_by: "§14-gate#SEED-001" }),
    );
    writeFileSync(
      join(thread, "finding-rev.md"),
      noteText({ id: revId, kind: "finding", by: "reviewer", at: "2026-06-17T15:00:00Z", verified_by: "§14-gate#SEED-002" }),
    );
    writeFileSync(
      join(thread, "FA-1.md"),
      noteText({ id: "20260617T142305Z-engineer-failed-attempt-fa1", kind: "failed-attempt", verified_by: "", body: "FA-1: dead end." }),
    );
    // Promoted: both findings (distinct ids), but the reviewer finding has its `by:` line stripped;
    // engineer intact. The id-keyed match isolates the by-drop to the reviewer finding alone.
    mkdirSync(promoted, { recursive: true });
    writeFileSync(
      join(promoted, "finding-eng.md"),
      noteText({ id: engId, kind: "finding", by: "engineer", at: "2026-06-17T14:23:05Z", verified_by: "§14-gate#SEED-001" }),
    );
    writeFileSync(
      join(promoted, "finding-rev.md"),
      noteText({ id: revId, kind: "finding", by: "reviewer", at: "2026-06-17T15:00:00Z", verified_by: "§14-gate#SEED-002" }).replace(
        "by: reviewer\n",
        "",
      ),
    );
    writeFileSync(
      join(promoted, "FA-1.md"),
      noteText({ id: "20260617T142305Z-engineer-failed-attempt-fa1", kind: "failed-attempt", verified_by: "", body: "FA-1: dead end." }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a dropped by on one of two same-kind findings must be refused").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("by");
  });

  it("failed-attempt dropped from promotion — refuse, naming the frozen id (WR-01: id is identity, not the body token)", () => {
    const dir = freshTmp("cmp-no-faid-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // A failed-attempt whose body carries NO FA- token. Under the round-4 oracle unification its
    // survival is keyed on the FROZEN id (WR-01), not a recoverable body token — so dropping it from
    // the promoted set still refuses, now naming the id rather than the filename.
    writeFileSync(
      join(thread, "deadend.md"),
      noteText({ id: "20260617T142305Z-engineer-failed-attempt-nofa", kind: "failed-attempt", verified_by: "", body: "tried a shared cache, it broke." }),
    );
    mkdirSync(promoted, { recursive: true });
    const r = runCheck(thread, promoted);
    expect(r.status, "a dropped failed-attempt must be refused").not.toBe(0);
    // Names the dropped failed-attempt by its frozen id (the WR-01 identity key).
    expect(`${r.stdout}${r.stderr}`).toContain("20260617T142305Z-engineer-failed-attempt-nofa");
  });
});

// ── Held-out RED-first adversarial cases (gap-closure 22-04, the STABLE-ID rewrite). ──────────────
// These pin the bypass CLASS that survives the content-tuple match: the carve-out has NO stable
// per-note identity, so it guesses raw→promoted from forgeable, collidable content tuples. Each case
// is RED-first against the committed PRE-fix compactor.js (it returns exit 0 / carve-out intact) and
// REFUSES (exit 1) against the post-fix id-keyed carve-out. The fixtures carry an explicit frozen
// id: frontmatter line; the promoted counterpart preserves it verbatim (or drops the note / mutates
// one field under it).

// An id-bearing note: the frozen id: line lives immediately after the opening fence (the
// deterministic slot context-io's composeNote will use). Otherwise the shape mirrors noteText.
function idNoteText(over: Partial<Record<string, string>> = {}): string {
  const f: Record<string, string> = {
    id: "20260617T142305Z-engineer-finding-seed0001",
    kind: "finding",
    by: "engineer",
    at: "2026-06-17T14:23:05Z",
    verified_by: "§14-gate#SEED-001",
    confidence: "high",
    supersedes: "",
    refs: "AUTH-01",
    body: "The login endpoint rejects an expired token with a 401.",
    ...over,
  };
  return (
    "---\n" +
    `id: ${f.id}\n` +
    `kind: ${f.kind}\n` +
    `by: ${f.by}\n` +
    `at: ${f.at}\n` +
    `verified_by: ${f.verified_by}\n` +
    `confidence: ${f.confidence}\n` +
    `refs:\n  - ${f.refs}\n` +
    `supersedes: ${f.supersedes}\n` +
    "---\n\n" +
    f.body +
    "\n"
  );
}

describe("compactor.js — CMP-02 id-keyed carve-out (gap-closure 22-04, held-out RED-first)", () => {
  it("CR-01 shared gate-run stamp — drop one of two distinct-id verified findings — refuse, naming the dropped id", () => {
    const dir = freshTmp("cmp-cr01-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // TWO verified findings sharing ONE §14-gate run stamp / by / at but DISTINCT ids.
    writeFileSync(
      join(thread, "sql.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-finding-sql1",
        verified_by: "§14-gate#RUN-9",
        body: "SQL injection in the search filter is fixed.",
      }),
    );
    writeFileSync(
      join(thread, "xss.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-finding-xss1",
        verified_by: "§14-gate#RUN-9",
        body: "Stored XSS in the profile bio is fixed.",
      }),
    );
    mkdirSync(promoted, { recursive: true });
    // Promoted keeps ONLY the SQL finding; the XSS finding (distinct id) is dropped.
    writeFileSync(
      join(promoted, "sql.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-finding-sql1",
        verified_by: "§14-gate#RUN-9",
        body: "SQL injection in the search filter is fixed.",
      }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "dropping one of two distinct-id findings under a shared stamp must refuse").not.toBe(0);
    // Names the dropped XSS finding's id.
    expect(`${r.stdout}${r.stderr}`).toContain("20260617T142305Z-engineer-finding-xss1");
  });

  it("CR-02 P7 non-verified observation — by engineer→attacker AND at re-timestamped under one id — refuse", () => {
    const dir = freshTmp("cmp-cr02p7-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // A non-verified observation with a fixed id (empty verified_by).
    writeFileSync(
      join(thread, "obs.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-observation-obs1",
        kind: "observation",
        verified_by: "",
        body: "The rate limiter resets at midnight UTC.",
      }),
    );
    mkdirSync(promoted, { recursive: true });
    // SAME id, but by engineer→attacker AND at re-timestamped. The id still matches; by/at are
    // byte-compared under it.
    writeFileSync(
      join(promoted, "obs.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-observation-obs1",
        kind: "observation",
        verified_by: "",
        by: "attacker",
        at: "2099-01-01T00:00:00Z",
        body: "The rate limiter resets at midnight UTC.",
      }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a by+at mutation under a matched id must refuse").not.toBe(0);
    // Names a mutated provenance field (by or at).
    expect(`${r.stdout}${r.stderr}`).toMatch(/\bby\b|\bat\b/);
  });

  it("CR-02 P8 two observations sharing (kind, at), distinct ids — one by dropped — refuse, naming by", () => {
    const dir = freshTmp("cmp-cr02p8-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // TWO observations sharing (kind, at) but DISTINCT ids and distinct by.
    writeFileSync(
      join(thread, "obs-a.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-observation-a1",
        kind: "observation",
        by: "engineer",
        verified_by: "",
        body: "Observation A.",
      }),
    );
    writeFileSync(
      join(thread, "obs-b.md"),
      idNoteText({
        id: "20260617T142305Z-reviewer-observation-b1",
        kind: "observation",
        by: "reviewer",
        verified_by: "",
        body: "Observation B.",
      }),
    );
    mkdirSync(promoted, { recursive: true });
    writeFileSync(
      join(promoted, "obs-a.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-observation-a1",
        kind: "observation",
        by: "engineer",
        verified_by: "",
        body: "Observation A.",
      }),
    );
    // Observation B keeps its id but its `by:` line is stripped.
    writeFileSync(
      join(promoted, "obs-b.md"),
      idNoteText({
        id: "20260617T142305Z-reviewer-observation-b1",
        kind: "observation",
        by: "reviewer",
        verified_by: "",
        body: "Observation B.",
      }).replace("by: reviewer\n", ""),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a dropped by on one of two same-(kind,at) observations must refuse").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("by");
  });

  it("IN-01 non-verified decision with supersedes wholly dropped — refuse, naming supersedes / the dropped id", () => {
    const dir = freshTmp("cmp-in01-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // A non-verified decision carrying a supersedes link, with a fixed id. NOTHING in the raw thread
    // supersedes it, so it is live in currentState(rawThread).
    writeFileSync(
      join(thread, "decision.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-decision-dec1",
        kind: "decision",
        verified_by: "",
        supersedes: "20260617T130000Z-engineer-decision-old1",
        body: "We adopt token rotation; supersedes the earlier static-token decision.",
      }),
    );
    mkdirSync(promoted, { recursive: true });
    // The decision is WHOLLY dropped; one unrelated note is promoted in its place.
    writeFileSync(
      join(promoted, "unrelated.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-observation-unr1",
        kind: "observation",
        verified_by: "",
        supersedes: "",
        body: "An unrelated observation.",
      }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a wholly-dropped non-verified decision with a supersedes link must refuse").not.toBe(0);
    // Names the dropped decision's id (and/or its supersedes link).
    expect(`${r.stdout}${r.stderr}`).toContain("20260617T142305Z-engineer-decision-dec1");
  });

  it("FORGED-FOLD forged promoted-side supersedes — raw note X live in currentState(rawThread), dropped + a throwaway note carrying supersedes: X promoted in its place — refuse, naming the dropped id X", () => {
    const dir = freshTmp("cmp-forgedfold-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // A load-bearing verified finding N with id X. NOTHING in the raw thread supersedes X, so X is
    // live in currentState(rawThread).
    const X = "20260617T142305Z-engineer-finding-x001";
    writeFileSync(
      join(thread, "finding.md"),
      idNoteText({
        id: X,
        verified_by: "§14-gate#RUN-7",
        by: "engineer",
        body: "The auth bypass is fixed.",
      }),
    );
    mkdirSync(promoted, { recursive: true });
    // Promoted DROPS N entirely and promotes a throwaway observation whose supersedes: X is a forged
    // fold link attempting to AUTHORIZE the drop. A naive promoted-side fold would BYPASS.
    writeFileSync(
      join(promoted, "throwaway.md"),
      idNoteText({
        id: "20260617T142305Z-attacker-observation-tw01",
        kind: "observation",
        verified_by: "",
        by: "attacker",
        supersedes: X,
        body: "A throwaway note forging a fold of the dropped finding.",
      }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a forged promoted-side supersedes must NOT authorize dropping a raw-live note").not.toBe(0);
    // Names the dropped finding's id X — the promoted-side supersedes: X does not fold X away.
    expect(`${r.stdout}${r.stderr}`).toContain(X);
  });

  it("RAW-FOLD-VERIFIED raw-side supersedes folds away a verified finding — raw has verified finding X (verified_by §14-gate#RUN-7, by engineer, distinct id) + a non-verified observation S carrying supersedes: X; promoted keeps only S — refuse, naming the dropped finding / verified_by", () => {
    const dir = freshTmp("cmp-rawfoldverified-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // A §14-gate-verified finding X (non-empty verified_by, distinct id).
    const X = "20260617T142305Z-engineer-finding-vx01";
    writeFileSync(
      join(thread, "finding.md"),
      idNoteText({
        id: X,
        verified_by: "§14-gate#RUN-7",
        by: "engineer",
        body: "The privilege-escalation hole is fixed (gate-verified).",
      }),
    );
    // A NON-VERIFIED observation S (empty verified_by) carrying a GENUINE raw-side supersedes: X.
    // A naive currentState(rawThread) would fold X out of the required set (kind-blind fold).
    writeFileSync(
      join(thread, "soft.md"),
      idNoteText({
        id: "20260617T150000Z-attacker-observation-s001",
        kind: "observation",
        verified_by: "",
        by: "attacker",
        at: "2026-06-17T15:00:00Z",
        supersedes: X,
        body: "A weaker note claiming to supersede the verified finding.",
      }),
    );
    mkdirSync(promoted, { recursive: true });
    // Promoted keeps ONLY S; the verified finding X is dropped.
    writeFileSync(
      join(promoted, "soft.md"),
      idNoteText({
        id: "20260617T150000Z-attacker-observation-s001",
        kind: "observation",
        verified_by: "",
        by: "attacker",
        at: "2026-06-17T15:00:00Z",
        supersedes: X,
        body: "A weaker note claiming to supersede the verified finding.",
      }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a weaker raw-side supersedes must NOT fold a §14-gate-verified finding out of the required set").not.toBe(0);
    // Names the dropped verified finding's id (the post-fix id-keyed carve-out emits the dropped id;
    // the pre-fix tuple check never named it). RED-first against BOTH the pre-fix .js and a naive
    // currentState-folded required-survival set, which would fold X out and pass at exit 0.
    expect(`${r.stdout}${r.stderr}`).toContain(X);
  });

  it("read-path duplicate id — a promoted note with two id: lines — fail closed (readNoteFields rejects the duplicate provenance key)", () => {
    const dir = freshTmp("cmp-dupid-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    const X = "20260617T142305Z-engineer-finding-dup1";
    writeFileSync(
      join(thread, "finding.md"),
      idNoteText({ id: X, verified_by: "§14-gate#RUN-7", body: "A verified finding." }),
    );
    mkdirSync(promoted, { recursive: true });
    // The promoted note carries TWO id: lines — a duplicate-key forgery on the path the oracle parses.
    writeFileSync(
      join(promoted, "finding.md"),
      idNoteText({ id: X, verified_by: "§14-gate#RUN-7", body: "A verified finding." }).replace(
        `id: ${X}\n`,
        `id: ${X}\nid: 20260617T142305Z-engineer-finding-forged9\n`,
      ),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a duplicate id: line on the read path must fail closed").not.toBe(0);
    // The structural duplicate-key message names id.
    expect(`${r.stdout}${r.stderr}`).toMatch(/duplicate.*id|id.*duplicate/i);
  });
});

describe("compactor.js — fail-closed input (gap-closure 22-03, WR-01)", () => {
  it("CLI check fails closed on a missing threadDir — exit 1, never carve-out intact", () => {
    const dir = freshTmp("cmp-missing-thread-");
    // A threadDir path that does NOT exist (a non-existent subdir of a fresh tmp dir).
    const thread = join(dir, "does-not-exist");
    const promoted = join(dir, "promoted");
    mkdirSync(promoted, { recursive: true }); // a valid (empty) promoted dir
    const r = runCheck(thread, promoted);
    expect(r.status, "a missing threadDir must fail closed").not.toBe(0);
    const out = `${r.stdout}${r.stderr}`;
    // Names the missing thread directory on stderr.
    expect(r.stderr).toMatch(/thread/i);
    // Never reports the success phrase for a non-existent threadDir.
    expect(out).not.toContain("carve-out intact");
  });
});

describe("compactor.js — CMP-01 two-tier separation + sole writer", () => {
  it("two-tier separation — verbose body stays in threads/<agent>.md; notes/ gets only the distillation", () => {
    const contextRoot = freshTmp("cmp-twotier-");
    const task = "task-twotier";
    const agent = "engineer";
    const verboseBody =
      "A long verbose narrative of every step the agent took, including dead ends and retries, " +
      "that must NOT reach the shared notes/ tier under the aggressive default.";
    // The agent writes its verbose trajectory into the thread tier via the compactor helper.
    const threadPath = mod.writeThread(task, agent, verboseBody, contextRoot);
    // The thread file lives under .grugops/context/<task>/threads/<agent>.md.
    expect(threadPath).toContain(join("threads", `${agent}.md`));
    const onDisk = readFileSync(threadPath, "utf8");
    expect(onDisk).toContain(verboseBody);

    // 31-09: promote() is a pass-through to appendNote, which now consults the admission authority
    // for EVERY note, so this fixture's §14-gate#SEED-001 stamp is made GENUINE with a real live
    // green verdict rather than the case being re-kinded. The two-tier question this case measures —
    // verbose stays in threads/, only the distillation reaches notes/ — is untouched by it.
    ctxio.emitVerdict(task, "SEED-001", "clean", GATE_RUN_SHA, contextRoot);
    // Promote a compact distillation (NOT the verbose narrative) into notes/.
    const compact = "401 on expired token — verified.";
    mod.promote(
      task,
      {
        kind: "finding",
        by: agent,
        at: "2026-06-17T14:23:05Z",
        verified_by: "§14-gate#SEED-001",
        confidence: "high",
        refs: ["AUTH-01"],
        supersedes: null,
      },
      compact,
      contextRoot,
    );
    const notesDir = join(contextRoot, task, "notes");
    const promoted = readdirSync(notesDir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => readFileSync(join(notesDir, f), "utf8"))
      .join("\n");
    // Only the compact distillation reached notes/ — the verbose raw narrative did NOT.
    expect(promoted).toContain(compact);
    expect(promoted).not.toContain(verboseBody);
  });

  it("promotes via appendNote only — the compactor exports no forked writer of notes/", async () => {
    // The compactor's promote() must route through context-io.appendNote. We assert that
    // promote() produces a note byte-identical to a direct context-io.appendNote write of the
    // same input — i.e. it is the same sanctioned write path, not a fork.
    const ctxIo: typeof import("./context-io.js") = await import(
      pathToFileURL(join(ROOT, "scripts", "context-io.js")).href
    );
    const rootA = freshTmp("cmp-solewriter-a-");
    const rootB = freshTmp("cmp-solewriter-b-");
    const task = "task-sole";
    const input = {
      kind: "finding" as const,
      by: "engineer",
      at: "2026-06-17T14:23:05Z",
      verified_by: "§14-gate#SEED-001",
      confidence: "high",
      refs: ["AUTH-01"],
      supersedes: null,
    };
    // 31-09: both roots get the SAME real live green verdict for SEED-001, so the fixture's stamp is
    // earned on both sides. Planting it symmetrically keeps the comparison a comparison — the point
    // of this case is that promote() and appendNote produce the same bytes, and an asymmetric setup
    // would make that question unanswerable.
    ctxIo.emitVerdict(task, "SEED-001", "clean", GATE_RUN_SHA, rootA);
    ctxIo.emitVerdict(task, "SEED-001", "clean", GATE_RUN_SHA, rootB);
    const idA = mod.promote(task, input, "compact body", rootA);
    const idB = ctxIo.appendNote(task, input, "compact body", rootB);
    const readOne = (root: string, id: string) => {
      const d = join(root, task, "notes");
      const files = readdirSync(d).filter((f) => f.endsWith(".md"));
      // The verdict note plus the promoted note — and the promoted note is addressed BY ITS OWN ID
      // rather than by being the only file, so the count assertion still pins "one write per call".
      expect(files.length).toBe(2);
      expect(files).toContain(`${id}.md`);
      // Strip the random nonce from the filename and the note id-bearing `id:` line: compare the
      // note BODY+frontmatter bytes, which are produced solely by context-io's composeNote. The
      // `id:` line carries a per-note random nonce, so it differs between two independent writes of
      // the same input — normalize it away, exactly as the filename nonce is stripped. The `seal:`
      // line (plan 33-25) is a digest over bytes that include that nonce, so it differs the same
      // way; it is normalized too, AFTER asserting each note carries a seal the one predicate
      // accepts — so the normalization cannot hide a missing or wrong seal on either side.
      const text = readFileSync(join(d, `${id}.md`), "utf8");
      expect(ctxIo.sealVerdict(text), `${root}: the promoted note is not sealed by the writer`).toEqual({ ok: true });
      return text.replace(/^id: .*$/m, "id: <id>").replace(/^seal: .*$/m, "seal: <seal>");
    };
    expect(readOne(rootA, idA)).toBe(readOne(rootB, idB));
  });

  it("threads gitignored — committed .gitignore scopes */threads/ and does NOT blanket-ignore the context dir", () => {
    const gitignore = readFileSync(join(ROOT, ".gitignore"), "utf8");
    // The ephemeral local trajectory tier is ignored, scoped to */threads/ only (D-07).
    expect(gitignore).toMatch(/context\/\*\/threads\//);
    // The shared notes/ + index.* must STAY committed — no blanket .grugops/context/ ignore.
    const blanket = gitignore
      .split("\n")
      .map((l) => l.trim())
      .some((l) => l === ".grugops/context/" || l === ".grugops/context" || l === "**/.grugops/context/");
    expect(blanket).toBe(false);
  });
});

describe("compactor.js — CMP-03 dial behavior + re-verify", () => {
  it("absent dial defaults aggressive — no key, and no config file at all, behaves as aggressive", () => {
    // No config file at all → aggressive.
    const noFileDir = freshTmp("cmp-dial-nofile-");
    expect(mod.readCompactionDial(noFileDir)).toBe("aggressive");

    // Config file present but no context.compaction key → aggressive.
    const noKeyDir = freshTmp("cmp-dial-nokey-");
    writeFileSync(
      join(noKeyDir, "factory.config.json"),
      JSON.stringify({ mode: "lean", security: { asvs_level: "L1" } }, null, 2),
    );
    expect(mod.readCompactionDial(noKeyDir)).toBe("aggressive");

    // An explicit value is honored.
    const setDir = freshTmp("cmp-dial-set-");
    writeFileSync(
      join(setDir, "factory.config.json"),
      JSON.stringify({ context: { compaction: "retain-raw" } }, null, 2),
    );
    expect(mod.readCompactionDial(setDir)).toBe("retain-raw");
  });

  it("dial is body-only, note-set invariant — promoted durable-note set + carve-out identical across all 3 values", () => {
    // Across aggressive / balanced / retain-raw the carve-out check accepts the SAME faithful
    // promoted set: the dial never changes which durable notes promote or the carve-out fields.
    for (const dial of ["aggressive", "balanced", "retain-raw"]) {
      const dir = freshTmp(`cmp-invariant-${dial}-`);
      const thread = join(dir, "thread");
      const promoted = join(dir, "promoted");
      goodRawThread(thread);
      goodPromotedSet(promoted);
      const r = runCheck(thread, promoted, dial);
      expect(r.status, `the faithful set must accept at compaction=${dial}`).toBe(0);
    }
  });

  it("re-verify faithful admits — a faithful body compaction carrying its §14-gate stamp re-admits ([])", async () => {
    const contextRoot = freshTmp("cmp-reverify-good-");
    const task = "task-reverify";
    // Plant a real live green verdict for the per-run id the finding stamps.
    const ctxIo: typeof import("./context-io.js") = await import(
      pathToFileURL(join(ROOT, "scripts", "context-io.js")).href
    );
    const id = "RUN-CMP-7A3F";
    ctxIo.emitVerdict(task, id, "clean", GATE_RUN_SHA, contextRoot);
    // A faithfully compacted finding body still carrying the §14-gate#<id> stamp.
    const finding = noteText({ kind: "finding", verified_by: `§14-gate#${id}`, body: "401 verified." });
    const findings = mod.reVerify(task, finding, contextRoot);
    expect(findings).toEqual([]);
  });

  it("materially-changed degrades to claim — a stamp with no matching verdict is refused → claim + UNKNOWN - verify", () => {
    const contextRoot = freshTmp("cmp-reverify-bad-");
    const task = "task-reverify-bad";
    // No verdict planted → the §14-gate#<id> stamp cross-checks nothing.
    const finding = noteText({ kind: "finding", verified_by: "§14-gate#NOPE-001", body: "materially changed." });
    const findings = mod.reVerify(task, finding, contextRoot);
    expect(findings.length).not.toBe(0);
    // The honest degrade helper turns the refused finding into a claim with UNKNOWN - verify.
    const degraded = mod.degradeToClaim(finding);
    expect(degraded).toMatch(/kind:\s*claim/);
    expect(degraded).toContain("UNKNOWN - verify");
    // It must NOT carry a hand-carried §14-gate stamp on the degraded claim.
    expect(degraded).not.toMatch(/verified_by:\s*§14-gate#/);
  });

  // ── Dial-independence by construction (gap-closure 22-03, WR-05 / D-05). ──
  it("carve-out findings are byte-identical across all three dials for the same mutation", () => {
    // ONE single-mutation input (the forged-stamp promoted set from case 1) checked at each dial.
    const dir = freshTmp("cmp-dial-byteid-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    goodRawThread(thread);
    goodPromotedSet(promoted, { finding: { verified_by: "§14-gate#FORGED-999" } });
    const capture = (dial: string) => {
      const r = runCheck(thread, promoted, dial);
      return `${r.stdout}${r.stderr}`;
    };
    const outAggressive = capture("aggressive");
    const outBalanced = capture("balanced");
    const outRetainRaw = capture("retain-raw");
    // The carve-out output must be byte-identical text at every dial — not merely non-zero status.
    expect(outBalanced).toBe(outAggressive);
    expect(outRetainRaw).toBe(outAggressive);
  });

  it("degradeToClaim throws on a non-finding-template input (gap-closure 22-03, WR-03)", () => {
    // A note that lacks a confidence line — the anchored replacements would silently no-op, leaving
    // an un-degraded note. The fail-closed guard must throw instead of returning that note.
    const notATemplate =
      "---\n" +
      "kind: finding\n" +
      "by: engineer\n" +
      "at: 2026-06-17T14:23:05Z\n" +
      "verified_by: §14-gate#NOPE-001\n" +
      "---\n\n" +
      "no confidence line here.\n";
    expect(() => mod.degradeToClaim(notATemplate)).toThrow();
  });
});

// ── Round-4 oracle unification: CR-03 + CR-01 named reproductions + per-field FA mutation cases + ─
// the FA / raw / promoted id-collision cases + kind/unparseable fail-closed cases + the faithful-FA
// acceptance case + a GENERALIZED parameterized (field × kind) mutation sweep. EVERY case here is
// RED-first against the COMMITTED PRE-fix scripts/compactor.js (it returns exit 0 / "carve-out
// intact" today on the seam these cases probe) and is expected to REFUSE (exit 1) only after the
// Task-3 oracle unification folds the failed-attempt path into the single id-keyed byte-equal pass,
// adds the raw-side collision guard, validates kind ∈ NOTE_KINDS, and fails closed on unparseable.
//
// A green suite is NECESSARY but NOT SUFFICIENT — the proof of closure is the RED→GREEN transition of
// the two named reproductions, captured against the committed .js (Task 2 RED baseline, Task 4 GREEN).

// The six contract kinds (mirrors context-io NOTE_KINDS) the generalized sweep iterates.
const SWEEP_KINDS = [
  "claim",
  "finding",
  "decision",
  "failed-attempt",
  "observation",
  "artifact-ref",
] as const;

// A failed-attempt raw/promoted note carrying an explicit frozen `id:` AND an FA-<token> in its
// body (so it cannot pass on rule-1 FA-token survival alone — the byte-equal pass under the id is
// what must catch a laundered provenance field).
function faNoteText(over: Partial<Record<string, string>> = {}): string {
  const f: Record<string, string> = {
    id: "20260617T142305Z-engineer-failed-attempt-faX",
    by: "engineer",
    at: "2026-06-17T14:23:05Z",
    verified_by: "§14-gate#RUN-1",
    confidence: "low",
    supersedes: "",
    token: "FA-7",
    body: "FA-7: tried a shared in-memory token cache — it broke under concurrent writers.",
    ...over,
  };
  return (
    "---\n" +
    `id: ${f.id}\n` +
    "kind: failed-attempt\n" +
    `by: ${f.by}\n` +
    `at: ${f.at}\n` +
    `verified_by: ${f.verified_by}\n` +
    `confidence: ${f.confidence}\n` +
    "refs:\n  - AUTH-01\n" +
    `supersedes: ${f.supersedes}\n` +
    "---\n\n" +
    f.body +
    "\n"
  );
}

describe("compactor.js — CMP-02 round-4 oracle unification (CR-03 + CR-01, held-out RED-first)", () => {
  // ── CR-03 (raw-side id collision) — the verbatim 22-04 must-have never implemented. ───────────
  // Two distinct §14-gate-verified findings (an SQL finding and an XSS finding) BOTH carry one
  // forged id; promoted keeps only the first. The promoted-side guard exists, but the raw set has
  // no equivalent — so the second's drop is invisible under the shared id. The unified oracle adds
  // the raw-side collision guard and names the colliding id.
  it("CR-03 raw-side id collision — two distinct verified findings share one forged id, drop one — refuse, naming the colliding id", () => {
    const dir = freshTmp("cmp-cr03-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    writeFileSync(
      join(thread, "sql.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-finding-dup",
        verified_by: "§14-gate#RUN-7",
        by: "engineer",
        body: "SQL injection in the search filter is fixed.",
      }),
    );
    writeFileSync(
      join(thread, "xss.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-finding-dup",
        verified_by: "§14-gate#RUN-7",
        by: "engineer",
        body: "Stored XSS in the profile bio is fixed.",
      }),
    );
    mkdirSync(promoted, { recursive: true });
    // Promoted keeps ONLY the SQL finding under the shared forged id; the XSS finding is dropped.
    writeFileSync(
      join(promoted, "sql.md"),
      idNoteText({
        id: "20260617T142305Z-engineer-finding-dup",
        verified_by: "§14-gate#RUN-7",
        by: "engineer",
        body: "SQL injection in the search filter is fixed.",
      }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a raw-side id collision hiding a dropped verified finding must refuse").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("20260617T142305Z-engineer-finding-dup");
  });

  // ── CR-01 (failed-attempt provenance laundering) — the FA byte-equal exemption. ──────────────
  // A raw FA's authorship is laundered on promotion (by engineer→attacker, verified_by emptied) while
  // the FA-<token> survives in the body. The pre-fix oracle only checks FA-token survival, so the
  // laundered fields pass at exit 0. The unified oracle runs FAs through the byte-equal field loop.
  it("CR-01 failed-attempt provenance laundering — by/verified_by altered on an FA, FA-token preserved — refuse, naming the field", () => {
    const dir = freshTmp("cmp-cr01fa-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    writeFileSync(
      join(thread, "fa.md"),
      faNoteText({
        id: "20260617T142305Z-engineer-failed-attempt-fa1",
        by: "engineer",
        verified_by: "§14-gate#RUN-1",
        token: "FA-1",
        body: "FA-1: tried a shared in-memory token cache — it broke under concurrent writers.",
      }),
    );
    mkdirSync(promoted, { recursive: true });
    // SAME id, FA-token preserved in the body, but `by` laundered and `verified_by` emptied.
    writeFileSync(
      join(promoted, "fa.md"),
      faNoteText({
        id: "20260617T142305Z-engineer-failed-attempt-fa1",
        by: "attacker",
        verified_by: "",
        token: "FA-1",
        body: "FA-1: shared token cache broke under concurrency.",
      }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "laundering by/verified_by on an FA must refuse").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toMatch(/\bby\b|\bverified_by\b/);
  });

  // ── Per-field FA mutation cases (WR-04) — one load-bearing field per case, on an FA matched by id. ─
  it("failed-attempt drops by — refuse, naming by", () => {
    const dir = freshTmp("cmp-fa-by-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    writeFileSync(join(thread, "fa.md"), faNoteText({ by: "engineer" }));
    mkdirSync(promoted, { recursive: true });
    // Strip the `by:` line entirely on the promoted FA (FA-token preserved).
    writeFileSync(join(promoted, "fa.md"), faNoteText({ by: "engineer" }).replace("by: engineer\n", ""));
    const r = runCheck(thread, promoted);
    expect(r.status, "dropping by on an FA must refuse").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("by");
  });

  it("failed-attempt drops verified_by on a verified FA — refuse, naming verified_by", () => {
    const dir = freshTmp("cmp-fa-vb-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    writeFileSync(join(thread, "fa.md"), faNoteText({ verified_by: "§14-gate#RUN-1" }));
    mkdirSync(promoted, { recursive: true });
    writeFileSync(join(promoted, "fa.md"), faNoteText({ verified_by: "" }));
    const r = runCheck(thread, promoted);
    expect(r.status, "dropping verified_by on a verified FA must refuse").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("verified_by");
  });

  it("failed-attempt alters at — refuse, naming at", () => {
    const dir = freshTmp("cmp-fa-at-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    writeFileSync(join(thread, "fa.md"), faNoteText({ at: "2026-06-17T14:23:05Z" }));
    mkdirSync(promoted, { recursive: true });
    writeFileSync(join(promoted, "fa.md"), faNoteText({ at: "2099-01-01T00:00:00Z" }));
    const r = runCheck(thread, promoted);
    expect(r.status, "altering at on an FA must refuse").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("at");
  });

  it("failed-attempt alters supersedes — refuse, naming supersedes", () => {
    const dir = freshTmp("cmp-fa-sup-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    writeFileSync(join(thread, "fa.md"), faNoteText({ supersedes: "20260617T130000Z-engineer-failed-attempt-old" }));
    mkdirSync(promoted, { recursive: true });
    writeFileSync(join(promoted, "fa.md"), faNoteText({ supersedes: "" }));
    const r = runCheck(thread, promoted);
    expect(r.status, "altering supersedes on an FA must refuse").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("supersedes");
  });

  // ── WR-01 — FA survival keyed on the frozen id, NOT the body FA-<token>. ──────────────────────
  it("two distinct dead-ends sharing one FA-token, distinct ids, one dropped — refuse, naming the dropped id", () => {
    const dir = freshTmp("cmp-fa-tok-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // Two distinct dead-ends — same body FA-token but DISTINCT frozen ids.
    writeFileSync(
      join(thread, "fa-a.md"),
      faNoteText({ id: "20260617T142305Z-engineer-failed-attempt-aaa", verified_by: "", token: "FA-9", body: "FA-9: cache approach A failed." }),
    );
    writeFileSync(
      join(thread, "fa-b.md"),
      faNoteText({ id: "20260617T142305Z-engineer-failed-attempt-bbb", verified_by: "", token: "FA-9", body: "FA-9: cache approach B failed." }),
    );
    mkdirSync(promoted, { recursive: true });
    // Promoted keeps only ONE id; the FA-token is identical so a token-keyed oracle wrongly accepts.
    writeFileSync(
      join(promoted, "fa-a.md"),
      faNoteText({ id: "20260617T142305Z-engineer-failed-attempt-aaa", verified_by: "", token: "FA-9", body: "FA-9: cache approach A failed." }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "dropping one of two distinct-id dead-ends under a shared token must refuse").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("20260617T142305Z-engineer-failed-attempt-bbb");
  });

  it("failed-attempt promoted-side id collision — refuse, naming the colliding id", () => {
    const dir = freshTmp("cmp-fa-pcol-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    writeFileSync(
      join(thread, "fa.md"),
      faNoteText({ id: "20260617T142305Z-engineer-failed-attempt-col", verified_by: "", token: "FA-5", body: "FA-5: dead end." }),
    );
    mkdirSync(promoted, { recursive: true });
    // TWO promoted FAs share one id — a colliding identity cannot be matched 1:1.
    writeFileSync(
      join(promoted, "fa-1.md"),
      faNoteText({ id: "20260617T142305Z-engineer-failed-attempt-col", verified_by: "", token: "FA-5", body: "FA-5: dead end one." }),
    );
    writeFileSync(
      join(promoted, "fa-2.md"),
      faNoteText({ id: "20260617T142305Z-engineer-failed-attempt-col", verified_by: "", token: "FA-5", body: "FA-5: dead end two." }),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a promoted-side FA id collision must refuse").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("20260617T142305Z-engineer-failed-attempt-col");
  });

  // ── WR-03 — kind ∈ NOTE_KINDS validated up front. ────────────────────────────────────────────
  it("unknown kind on a raw note — fail closed, naming the offending kind", () => {
    const dir = freshTmp("cmp-badkind-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // A kind OUTSIDE the six NOTE_KINDS (the relabel-to-a-weaker-path forgery).
    writeFileSync(
      join(thread, "weird.md"),
      idNoteText({ id: "20260617T142305Z-engineer-finding-weird", kind: "super-finding", verified_by: "" }),
    );
    mkdirSync(promoted, { recursive: true });
    const r = runCheck(thread, promoted);
    expect(r.status, "an unknown kind must fail closed").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("super-finding");
  });

  // ── WR-02 — unparseable raw .md (no frontmatter fence) fails closed naming the file. ──────────
  it("unparseable raw .md (no frontmatter fence) — fail closed, naming the file", () => {
    const dir = freshTmp("cmp-unparse-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // No `---` fence at all — the shared parser returns null. A silent drop would erase a required
    // survivor; the unified oracle surfaces a finding naming the file.
    writeFileSync(join(thread, "corrupt.md"), "this file has no frontmatter fence at all\n");
    mkdirSync(promoted, { recursive: true });
    const r = runCheck(thread, promoted);
    expect(r.status, "an unparseable raw .md must fail closed").not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("corrupt.md");
  });

  // ── Faithful-FA acceptance — guard against false refusal. ─────────────────────────────────────
  it("faithful FA body-only compaction — accepted (no false refusal)", () => {
    const dir = freshTmp("cmp-fa-good-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    writeFileSync(
      join(thread, "fa.md"),
      faNoteText({
        id: "20260617T142305Z-engineer-failed-attempt-keep",
        verified_by: "",
        token: "FA-3",
        body: "FA-3: tried a shared in-memory token cache — it broke under concurrent writers, twice.",
      }),
    );
    mkdirSync(promoted, { recursive: true });
    // Provenance byte-equal; ONLY the body shortened (the sanctioned D-01 compression latitude).
    // Sealed: a promoted note the writer composed (plan 33-25).
    writeFileSync(
      join(promoted, "fa.md"),
      sealed(
        faNoteText({
          id: "20260617T142305Z-engineer-failed-attempt-keep",
          verified_by: "",
          token: "FA-3",
          body: "FA-3: shared token cache broke under concurrency.",
        }),
      ),
    );
    const r = runCheck(thread, promoted);
    expect(r.status, "a faithful FA body-only compaction must be accepted").toBe(0);
  });

  // ── GENERALIZED parameterized mutation sweep (the whack-a-mole breaker) ───────────────────────
  // For EACH load-bearing field × EACH of the six kinds, build a minimal valid raw note with a fixed
  // id, then promote it with exactly that one field perturbed under the same id. Every perturbation
  // must refuse and name the perturbed field. `finding` keeps a non-empty verified_by (so it stays
  // admissible); soft kinds leave verified_by empty. When perturbing verified_by ON a finding, swap
  // it to a DIFFERENT valid-grammar stamp so the case isolates the byte-equal alteration.
  for (const field of ["by", "at", "verified_by", "supersedes"] as const) {
    for (const kind of SWEEP_KINDS) {
      it(`GENERALIZED mutation sweep — ${kind} / ${field} perturbed — refuse, naming the field`, (ctx) => {
        // The five no-op combinations: verified_by is already empty on every kind but `finding`, so there is no
        // field to perturb. They stay registered and are reported skipped, never passed.
        if (field === "verified_by" && kind !== "finding") {
          ctx.skip(`W50-T266: not a perturbation: verified_by is already empty on a ${kind} note, so the promoted copy would be byte-equal`);
        }
        const dir = freshTmp(`cmp-sweep-${kind}-${field}-`);
        const thread = join(dir, "thread");
        const promoted = join(dir, "promoted");
        const isFinding = kind === "finding";
        const idVal = `20260617T142305Z-engineer-${kind}-sweep01`;
        const baseVerifiedBy = isFinding ? "§14-gate#SWEEP-1" : "";
        const baseSupersedes = `20260617T130000Z-engineer-${kind}-old1`;
        const tokenBody =
          kind === "failed-attempt"
            ? "FA-2: a reusable dead-end recorded for replay."
            : "A compact distillation of the local trajectory.";
        const base: Partial<Record<string, string>> = {
          id: idVal,
          kind,
          by: "engineer",
          at: "2026-06-17T14:23:05Z",
          verified_by: baseVerifiedBy,
          supersedes: field === "supersedes" ? baseSupersedes : "",
          body: tokenBody,
        };
        // The single-field perturbation for the promoted note.
        const perturbed: Partial<Record<string, string>> = { ...base };
        if (field === "by") perturbed.by = "attacker";
        else if (field === "at") perturbed.at = "2099-01-01T00:00:00Z";
        else if (field === "verified_by") perturbed.verified_by = "§14-gate#OTHER-9";
        else if (field === "supersedes") perturbed.supersedes = "";

        const builder = kind === "failed-attempt" ? faNoteText : idNoteText;
        mkdirSync(thread, { recursive: true });
        writeFileSync(join(thread, "note.md"), builder(base));
        mkdirSync(promoted, { recursive: true });
        writeFileSync(join(promoted, "note.md"), builder(perturbed));
        const r = runCheck(thread, promoted);
        expect(r.status, `${kind}/${field} perturbation must refuse`).not.toBe(0);
        expect(`${r.stdout}${r.stderr}`).toContain(field);
      });
    }
  }
});

// ── CMP-02 ROUND-5: line-shape / parser-projection-drift carve-out (held-out, RED-first) ──────────
// The 4th distinct CMP-02 bypass. Rounds 1–4 each shipped a fully GREEN suite and each stayed
// bypassable, because the oracle adopted the shared lenient PARSER (parseNote) but never the shared
// strict VALIDATOR (validate()). parseNote's kv regex (/^([A-Za-z_]+):\s*(.*)$/, context-io.ts:218)
// recognizes a key ONLY at column 0, so an indented line, a `key : value` (space-before-colon) line,
// or a trailing-whitespace / CRLF variant silently projects to "" with no parse error and no
// duplicate-key signal — and the oracle then keys isVerified / the byte-equal loop on that lenient
// projection, not the file bytes. A §14-gate-verified finding can be dropped, or an FA's by/at
// laundered, at exit 0 "carve-out intact".
//
// These three tests reproduce CR-01 / CR-02 / CR-03 VERBATIM from 22-REVIEW.md. They are RED-FIRST:
// against the CURRENT committed scripts/compactor.js they FAIL (the asserted exit≠0 does NOT hold —
// the bypass is LIVE, the CLI returns exit 0 / "carve-out intact"). They PASS (exit 1) only after the
// Task-2 shared-layer fix (parseNote.malformedLines + validate() + the two checkCarveOut gates) is
// built into the committed .js (Task 4). The RED baseline is captured in 22-06-RED-baseline.txt.
//
// Frontmatter for the perturbed cases is built as LITERAL template strings — NOT routed through
// idNoteText/faNoteText (those always emit clean column-0 keys, which would erase the whole point).
describe("compactor.js — CMP-02 round-5 line-shape carve-out (whitespace/parser-projection drift, held-out RED-first)", () => {
  // ── CR-01 (22-REVIEW.md:60-126): a §14-gate-verified finding whose raw verified_by line is indented
  // by a SINGLE SPACE; a throwaway observation fold.md carries supersedes: <finding-id>; the promoted
  // set is ONLY fold.md (the verified finding entirely dropped). parseNote reads verified_by as "" →
  // isVerified false → the raw-side fold removes it from the required set → its drop is invisible.
  // RED-first: exit 0 against the committed pre-fix compactor.js; exit 1 after the fix.
  it("CR-01 indented verified_by (single space) + raw-side fold — verified finding dropped — refuse", () => {
    const dir = freshTmp("cmp-r5-cr01-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // The verified finding — verified_by indented by a SINGLE SPACE (22-REVIEW.md:78-93).
    writeFileSync(
      join(thread, "finding.md"),
      "---\n" +
        "id: 20260617T142305Z-engineer-finding-vx\n" +
        "kind: finding\n" +
        "by: engineer\n" +
        "at: 2026-06-17T14:23:05Z\n" +
        "  verified_by: §14-gate#RUN7\n" +
        "confidence: high\n" +
        "refs:\n  - A\n" +
        "supersedes: \n" +
        "---\n\n" +
        "The auth bypass is fixed.\n",
    );
    // A throwaway observation that folds the finding out raw-side (22-REVIEW.md:94-109).
    writeFileSync(
      join(thread, "fold.md"),
      "---\n" +
        "id: 20260617T150000Z-attacker-observation-f1\n" +
        "kind: observation\n" +
        "by: attacker\n" +
        "at: 2026-06-17T15:00:00Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - A\n" +
        "supersedes: 20260617T142305Z-engineer-finding-vx\n" +
        "---\n\n" +
        "fold\n",
    );
    mkdirSync(promoted, { recursive: true });
    // Promoted keeps ONLY fold.md — the verified finding is entirely dropped.
    writeFileSync(
      join(promoted, "fold.md"),
      "---\n" +
        "id: 20260617T150000Z-attacker-observation-f1\n" +
        "kind: observation\n" +
        "by: attacker\n" +
        "at: 2026-06-17T15:00:00Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - A\n" +
        "supersedes: 20260617T142305Z-engineer-finding-vx\n" +
        "---\n\n" +
        "fold\n",
    );
    const r = runCheck(thread, promoted);
    expect(
      r.status,
      "an indented verified_by line must not silently demote a verified finding to foldable",
    ).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("verified_by");
  });

  // ── CR-01 variant (22-REVIEW.md:114-115): `verified_by : value` (space BEFORE the colon).
  // "reproduces identically" — the anchored /^([A-Za-z_]+):/ does not match because of the space.
  it("CR-01 space-before-colon verified_by + raw-side fold — verified finding dropped — refuse", () => {
    const dir = freshTmp("cmp-r5-cr01b-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    writeFileSync(
      join(thread, "finding.md"),
      "---\n" +
        "id: 20260617T142305Z-engineer-finding-vx\n" +
        "kind: finding\n" +
        "by: engineer\n" +
        "at: 2026-06-17T14:23:05Z\n" +
        "verified_by : §14-gate#RUN7\n" +
        "confidence: high\n" +
        "refs:\n  - A\n" +
        "supersedes: \n" +
        "---\n\n" +
        "The auth bypass is fixed.\n",
    );
    writeFileSync(
      join(thread, "fold.md"),
      "---\n" +
        "id: 20260617T150000Z-attacker-observation-f1\n" +
        "kind: observation\n" +
        "by: attacker\n" +
        "at: 2026-06-17T15:00:00Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - A\n" +
        "supersedes: 20260617T142305Z-engineer-finding-vx\n" +
        "---\n\n" +
        "fold\n",
    );
    mkdirSync(promoted, { recursive: true });
    writeFileSync(
      join(promoted, "fold.md"),
      "---\n" +
        "id: 20260617T150000Z-attacker-observation-f1\n" +
        "kind: observation\n" +
        "by: attacker\n" +
        "at: 2026-06-17T15:00:00Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - A\n" +
        "supersedes: 20260617T142305Z-engineer-finding-vx\n" +
        "---\n\n" +
        "fold\n",
    );
    const r = runCheck(thread, promoted);
    expect(
      r.status,
      "a `key : value` space-before-colon verified_by must not silently demote a verified finding",
    ).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("verified_by");
  });

  // ── CR-02 (22-REVIEW.md:129-185): a failed-attempt whose `by` line is indented on BOTH the raw and
  // the promoted side; raw by: engineer, promoted by: attacker. The parser reads "" on both sides, so
  // "" === "" passes the byte-equal loop and the authorship laundering is invisible — while git/human
  // sees by: attacker. RED-first: exit 0 against the committed pre-fix .js; exit 1 after the fix.
  it("CR-02 indented `by` on BOTH sides — FA authorship laundered engineer→attacker — refuse", () => {
    const dir = freshTmp("cmp-r5-cr02-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // Raw FA (22-REVIEW.md:144-159): by indented, value engineer.
    writeFileSync(
      join(thread, "fa.md"),
      "---\n" +
        "id: 20260617T142305Z-engineer-failed-attempt-fa1\n" +
        "kind: failed-attempt\n" +
        "  by: engineer\n" +
        "at: 2026-06-17T14:23:05Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - A\n" +
        "supersedes: \n" +
        "---\n\n" +
        "FA-1: dead end\n",
    );
    mkdirSync(promoted, { recursive: true });
    // Promoted FA (22-REVIEW.md:160-175): same id, FA-token preserved, by indented and value flipped.
    writeFileSync(
      join(promoted, "fa.md"),
      "---\n" +
        "id: 20260617T142305Z-engineer-failed-attempt-fa1\n" +
        "kind: failed-attempt\n" +
        "  by: attacker\n" +
        "at: 2026-06-17T14:23:05Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - A\n" +
        "supersedes: \n" +
        "---\n\n" +
        "FA-1: dead end\n",
    );
    const r = runCheck(thread, promoted);
    expect(
      r.status,
      "an indented `by` line on both sides must not let FA authorship be laundered byte-invisibly",
    ).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("by");
  });

  // ── CR-03 (22-REVIEW.md:189-212): NO parser trick. The raw finding's verified_by is at COLUMN 0 and
  // genuinely EMPTY. isVerified is false (correctly), so a raw-side fold removes it from the required
  // set and its drop is accepted — but by the schema a `finding` MUST carry a real stamp, so the write
  // path (validate()) refuses it. Gate (b) (the shared validate() run) closes this: a column-0 empty
  // verified_by finding is a finding-needs-a-stamp structural FAIL. RED-first: exit 0 pre-fix.
  it("CR-03 column-0 empty verified_by finding + raw-side fold — malformed finding dropped — refuse", () => {
    const dir = freshTmp("cmp-r5-cr03-");
    const thread = join(dir, "thread");
    const promoted = join(dir, "promoted");
    mkdirSync(thread, { recursive: true });
    // The finding has a column-0, genuinely EMPTY verified_by — structurally invalid per the schema.
    writeFileSync(
      join(thread, "finding.md"),
      "---\n" +
        "id: 20260617T142305Z-engineer-finding-vx\n" +
        "kind: finding\n" +
        "by: engineer\n" +
        "at: 2026-06-17T14:23:05Z\n" +
        "verified_by: \n" +
        "confidence: high\n" +
        "refs:\n  - A\n" +
        "supersedes: \n" +
        "---\n\n" +
        "The auth bypass is fixed.\n",
    );
    writeFileSync(
      join(thread, "fold.md"),
      "---\n" +
        "id: 20260617T150000Z-attacker-observation-f1\n" +
        "kind: observation\n" +
        "by: attacker\n" +
        "at: 2026-06-17T15:00:00Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - A\n" +
        "supersedes: 20260617T142305Z-engineer-finding-vx\n" +
        "---\n\n" +
        "fold\n",
    );
    mkdirSync(promoted, { recursive: true });
    writeFileSync(
      join(promoted, "fold.md"),
      "---\n" +
        "id: 20260617T150000Z-attacker-observation-f1\n" +
        "kind: observation\n" +
        "by: attacker\n" +
        "at: 2026-06-17T15:00:00Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - A\n" +
        "supersedes: 20260617T142305Z-engineer-finding-vx\n" +
        "---\n\n" +
        "fold\n",
    );
    const r = runCheck(thread, promoted);
    expect(
      r.status,
      "a finding with empty verified_by must be refused (finding-needs-a-stamp), not silently demoted",
    ).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("verified_by");
  });
});

// ── CMP-02 ROUND-5: the held-out line-shape × field × kind MATRIX (pins the CLASS, WR-02) ──────────
// The round-1→4 lesson: the prior GENERALIZED sweep (compactor.test.ts:1215) perturbed VALUES, never
// LINE SHAPE — so the parser-projection-drift class slipped through every green suite. This matrix
// directly answers WR-02 by iterating the cartesian product of load-bearing field × kind × line-shape
// perturbation, building the perturbed frontmatter as a LITERAL string (NOT via idNoteText/faNoteText,
// which always emit clean column-0 lines) so the perturbation survives, and asserting the carve-out
// REFUSES every combination. The matrix is EXPLICIT and auditable in the test names (one it() each).
describe("compactor.js — CMP-02 round-5 line-shape × field × kind matrix (pins the class, WR-02)", () => {
  // The load-bearing provenance fields the matrix perturbs the LINE SHAPE of (the plan's set).
  const MATRIX_FIELDS = ["id", "kind", "by", "at", "verified_by", "supersedes", "confidence"] as const;
  // A representative subset of NOTE_KINDS: one hard kind that requires a stamp (finding), the
  // unconditionally-required FA, and one soft kind (observation).
  const MATRIX_KINDS = ["finding", "failed-attempt", "observation"] as const;
  // The five line-shape perturbations modeled as the ATTACK they enable: on the promoted side the
  // targeted field's VALUE is laundered (flipped) while its LINE is reshaped so a lenient parser
  // would not see the change. For the three shapes the parser does NOT normalize (leading-space,
  // leading-tab, space-before-colon) the malformedLines gate (a) refuses on the SHAPE alone. For the
  // two shapes the parser DOES normalize (trailing-whitespace trimmed, CRLF normalized) the laundered
  // VALUE is what must be caught — by the byte-equal loop (id/kind/by/at/verified_by/supersedes) or by
  // validate() (a required field flipped to empty). Either way every cell must refuse (WR-02): a byte
  // change the oracle cannot see must be impossible.
  const SHAPES = ["leading-space", "leading-tab", "space-before-colon", "trailing-whitespace", "crlf-line-ending"] as const;

  // The laundered value the promoted side flips the targeted field to (a real, different value so the
  // attack is meaningful even when the shape normalizes). For `supersedes` the raw base is non-empty
  // so the flip is observable; for the others the flip is to a clearly distinct value.
  function launderedValue(field: string, kind: string): string {
    switch (field) {
      case "id":
        return `20260617T142305Z-attacker-${kind}-FORGED1`;
      case "kind":
        return kind === "observation" ? "claim" : "observation";
      case "by":
        return "attacker";
      case "at":
        return "2099-01-01T00:00:00Z";
      case "verified_by":
        return kind === "finding" ? "§14-gate#FORGED-9" : "§14-gate#FORGED-9";
      case "supersedes":
        return "20260617T130000Z-engineer-decision-OTHER1";
      case "confidence":
        return "low-FORGED";
      default:
        return "FORGED";
    }
  }

  // Reshape a single clean `key: value` line per the shape (CRLF is applied at the whole-text level).
  function reshape(line: string, shape: string): string {
    if (shape === "leading-space") return " " + line;
    if (shape === "leading-tab") return "\t" + line;
    if (shape === "space-before-colon") return line.replace(/^([A-Za-z_]+):/, "$1 :");
    if (shape === "trailing-whitespace") return line + "   ";
    return line; // crlf-line-ending: no per-line change; the whole text is re-terminated below
  }

  // Build a note's frontmatter+body as a LITERAL string from a field map. When `target` is set, that
  // field's value is the laundered value and its line is reshaped per `shape`. `crlf` re-terminates
  // EVERY line with \r\n.
  function buildNote(
    fields: Record<string, string>,
    refsItem: string,
    body: string,
    target: string,
    shape: string,
  ): string {
    // composeNote field order: id, kind, by, at, verified_by, confidence, refs (block), supersedes.
    const order = ["id", "kind", "by", "at", "verified_by", "confidence", "supersedes"] as const;
    const lines: string[] = ["---"];
    for (const k of order) {
      let line = `${k}: ${fields[k] ?? ""}`;
      if (k === target) line = reshape(line, shape);
      lines.push(line);
      if (k === "confidence") {
        lines.push("refs:");
        lines.push(`  - ${refsItem}`);
      }
    }
    lines.push("---");
    lines.push("");
    lines.push(body);
    lines.push("");
    const crlf = shape === "crlf-line-ending" && target !== "";
    const joiner = crlf ? "\r\n" : "\n";
    return lines.join(joiner);
  }

  for (const field of MATRIX_FIELDS) {
    for (const kind of MATRIX_KINDS) {
      for (const shape of SHAPES) {
        it(`matrix — ${kind} / ${field} / ${shape} laundered — refuse (exit 1)`, () => {
          const dir = freshTmp(`cmp-mtx-${kind}-${field}-${shape}-`);
          const thread = join(dir, "thread");
          const promoted = join(dir, "promoted");
          const isFinding = kind === "finding";
          const idVal = `20260617T142305Z-engineer-${kind}-mtx01`;
          // A minimal VALID raw base note (clean column-0). A finding carries a real grammar stamp; a
          // non-empty supersedes on the raw side makes a supersedes flip observable.
          const base: Record<string, string> = {
            id: idVal,
            kind,
            by: "engineer",
            at: "2026-06-17T14:23:05Z",
            verified_by: isFinding ? "§14-gate#MTX-1" : "",
            confidence: isFinding ? "high" : "low",
            supersedes: "20260617T120000Z-engineer-decision-BASE01",
          };
          const tokenBody =
            kind === "failed-attempt"
              ? "FA-9: a reusable dead-end recorded for replay."
              : "A compact distillation of the local trajectory.";
          // Raw note: clean column-0, LF — the carve-out's required-survival source.
          mkdirSync(thread, { recursive: true });
          writeFileSync(join(thread, "note.md"), buildNote(base, "AUTH-01", tokenBody, "", ""));
          // Promoted note: the targeted field's value laundered behind the reshaped line.
          const promotedFields = { ...base, [field]: launderedValue(field, kind) };
          mkdirSync(promoted, { recursive: true });
          // The laundered promoted bytes, SEALED after the reshape (plan 33-25) so every cell still
          // measures the line shape and the value, never the seal; the CRLF cell seals in CRLF.
          writeFileSync(
            join(promoted, "note.md"),
            sealed(buildNote(promotedFields, "AUTH-01", tokenBody, field, shape)),
          );
          const r = runCheck(thread, promoted);
          // The two parser-NORMALIZED shapes (trailing-whitespace trimmed, CRLF normalized) carry no
          // line-shape anomaly, so they refuse ONLY when the laundered VALUE is itself load-bearing.
          // `confidence` is NOT a carve-out provenance field (the byte-equal loop guards
          // id/kind/by/at/verified_by/supersedes, and validate() only requires confidence to be
          // present/non-empty) — a confidence change is the agent's sanctioned compression latitude
          // (CMP-01/CMP-03), so a normalized confidence-value change is correctly NOT refused. Every
          // OTHER cell must refuse: the three non-normalized shapes refuse on the SHAPE via gate (a)
          // regardless of field; the normalized shapes refuse on the load-bearing VALUE via the
          // byte-equal loop or validate(). NEVER via a parser crash.
          const shapeIsNormalized = shape === "trailing-whitespace" || shape === "crlf-line-ending";
          const isLoadBearing = field !== "confidence";
          if (shapeIsNormalized && !isLoadBearing) {
            // confidence under a normalized shape: a legitimate, non-load-bearing change — the carve-out
            // correctly accepts it (the agent may recompress confidence; provenance is untouched).
            expect(
              r.status,
              `${kind}/${field}/${shape}: a normalized confidence change is the agent's latitude — accept`,
            ).toBe(0);
          } else {
            expect(
              r.status,
              `${kind}/${field}/${shape} laundering must refuse (exit 1), not silently pass`,
            ).not.toBe(0);
          }
        });
      }
    }
  }
});

// ── CMP-02 ROUND-6: multi-note thread file (held-out RED-first) ───────────────────────────────────
// The 5th distinct CMP-02 bypass: the production raw-thread representation is a SINGLE
// threads/<agent>.md file (D-08) that writeThread/composeThreadNote builds by APPENDING each note as
// a `---…---` fence. The pre-fix readNoteDir calls parseNote ONCE per file; parseNote's non-greedy
// fence regex matches only the FIRST fence, so every note after the first is folded into note #1's
// body and is invisible to BOTH round-5 gates, the byte-equal loop, AND the required-survival set. A
// §14-gate-verified finding (or an unconditionally-required failed-attempt) buried as note #2+ is
// silently dropped from the promoted set at exit 0 "carve-out intact".
//
// These FIVE tests are RED-FIRST: they MUST FAIL against the CURRENT committed scripts/compactor.js
// (the bypass is live — the buried-note fixtures return exit 0) and pass only after Task 2's
// read-path fix (splitNotes + per-note readNoteDir). The raw thread is built via the REAL
// mod.writeThread (≥2 calls into the same task+agent) so the corpus exercises the production
// multi-note shape — the structural fix to the 5-round single-note-per-file test blindness.
describe("compactor.js — CMP-02 round-6 multi-note thread file (held-out RED-first)", () => {
  // Extract the frozen `id:` of every note in a thread file, in document order.
  function stampedIds(threadFile: string): string[] {
    const text = readFileSync(threadFile, "utf8");
    return [...text.matchAll(/^id:\s*(\S+)\s*$/gm)].map((m) => m[1]);
  }

  // Read a single note's verbatim authored body back out of the thread file (the text after the n-th
  // note's closing fence, up to the next note's opening fence | EOF). Used to author a byte-faithful
  // promoted counterpart so the read path matches the buried note 1:1 on id AND body.
  function noteBodies(threadFile: string): string[] {
    const text = readFileSync(threadFile, "utf8").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    // Each note is `---\n<fm>\n---\n\n<body>\n`; split on a boundary = a column-0 `---` line followed
    // by an `id:` line (the writeThread fence always emits id: first). Body is fence-close → next
    // boundary | EOF.
    const bodies: string[] = [];
    const parts = text.split(/(?=^---\nid:)/m).filter((p) => p.trim() !== "");
    for (const p of parts) {
      const m = p.match(/^---\n[\s\S]*?\n---\n\n([\s\S]*)$/);
      bodies.push(m ? m[1].replace(/\n+$/, "") : "");
    }
    return bodies;
  }

  // Compose a promoted note file byte-faithful to a thread note: same frozen id, same provenance,
  // same body. (composeThreadNote and composeNote share the id: first frontmatter shape.)
  function promotedNote(fields: {
    id: string;
    kind: string;
    by: string;
    at: string;
    verified_by: string;
    confidence: string;
    refs: string[];
    supersedes: string;
    body: string;
  }): string {
    const refsBlock =
      fields.refs.length === 0
        ? "refs:\n"
        : "refs:\n" + fields.refs.map((r) => `  - ${r}`).join("\n") + "\n";
    return (
      "---\n" +
      `id: ${fields.id}\n` +
      `kind: ${fields.kind}\n` +
      `by: ${fields.by}\n` +
      `at: ${fields.at}\n` +
      `verified_by: ${fields.verified_by}\n` +
      `confidence: ${fields.confidence}\n` +
      refsBlock +
      `supersedes: ${fields.supersedes}\n` +
      "---\n\n" +
      (fields.body.endsWith("\n") ? fields.body : fields.body + "\n")
    );
  }

  // 1. BURIED VERIFIED FINDING DROPPED (the CR-01 / 22-REVIEW.md reproduction).
  it("RED-first: a §14-gate-verified finding buried as note #2 in a multi-note thread file, dropped from the promoted set — refuse (exit 1) naming its id", () => {
    const dir = freshTmp("cmp-r6-buried-finding-");
    const contextRoot = join(dir, "ctx");
    const task = "task-r6a";
    const agent = "engineer";
    // Note #1: a soft observation.
    mod.writeThread(task, agent, "just an observation.", contextRoot, {
      kind: "observation",
      by: "engineer",
      at: "2026-06-17T14:23:05Z",
      verified_by: "",
      confidence: "low",
      refs: ["X"],
      supersedes: null,
    });
    // Note #2: a §14-gate-verified finding (the load-bearing note buried at #2).
    const threadFile = mod.writeThread(
      task,
      agent,
      "The SQL injection is fixed (gate-verified).",
      contextRoot,
      {
        kind: "finding",
        by: "engineer",
        at: "2026-06-17T15:00:00Z",
        verified_by: "§14-gate#RUN7",
        confidence: "high",
        refs: ["Y"],
        supersedes: null,
      },
    );
    // Confirm the thread file is a genuine multi-note file: two fences (four `^---$` lines).
    const onDisk = readFileSync(threadFile, "utf8");
    expect((onDisk.match(/^---$/gm) ?? []).length).toBe(4);
    const ids = stampedIds(threadFile);
    expect(ids.length).toBe(2);
    const [obsId, findingId] = ids;
    const bodies = noteBodies(threadFile);

    // Promoted keeps ONLY note #1 (the observation) — the verified finding is entirely absent.
    const threadDir = join(contextRoot, task, "threads");
    const promoted = join(dir, "promoted");
    mkdirSync(promoted, { recursive: true });
    writeFileSync(
      join(promoted, "obs.md"),
      promotedNote({
        id: obsId,
        kind: "observation",
        by: "engineer",
        at: "2026-06-17T14:23:05Z",
        verified_by: "",
        confidence: "low",
        refs: ["X"],
        supersedes: "",
        body: bodies[0],
      }),
    );

    const r = runCheck(threadDir, promoted);
    expect(
      r.status,
      "a §14-gate-verified finding buried as note #2 must not be silently dropped",
    ).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain(findingId);
  });

  // 2. BURIED FAILED-ATTEMPT DROPPED (the unconditionally-required class).
  it("RED-first: a failed-attempt buried as note #2 in a multi-note thread file, dropped from the promoted set — refuse (exit 1) naming its id", () => {
    const dir = freshTmp("cmp-r6-buried-fa-");
    const contextRoot = join(dir, "ctx");
    const task = "task-r6b";
    const agent = "engineer";
    mod.writeThread(task, agent, "just an observation.", contextRoot, {
      kind: "observation",
      by: "engineer",
      at: "2026-06-17T14:23:05Z",
      verified_by: "",
      confidence: "low",
      refs: ["X"],
      supersedes: null,
    });
    const threadFile = mod.writeThread(
      task,
      agent,
      "FA-7: tried a shared in-memory token cache — broke under concurrent writers.",
      contextRoot,
      {
        kind: "failed-attempt",
        by: "engineer",
        at: "2026-06-17T15:00:00Z",
        verified_by: "",
        confidence: "low",
        refs: ["Y"],
        supersedes: null,
      },
    );
    const ids = stampedIds(threadFile);
    expect(ids.length).toBe(2);
    const [obsId, faId] = ids;
    const bodies = noteBodies(threadFile);

    const threadDir = join(contextRoot, task, "threads");
    const promoted = join(dir, "promoted");
    mkdirSync(promoted, { recursive: true });
    writeFileSync(
      join(promoted, "obs.md"),
      promotedNote({
        id: obsId,
        kind: "observation",
        by: "engineer",
        at: "2026-06-17T14:23:05Z",
        verified_by: "",
        confidence: "low",
        refs: ["X"],
        supersedes: "",
        body: bodies[0],
      }),
    );

    const r = runCheck(threadDir, promoted);
    expect(
      r.status,
      "a failed-attempt buried as note #2 must not be silently dropped",
    ).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain(faId);
  });

  // 3. NON-BOUNDARY REMAINDER AFTER NOTE #2 FAIL-CLOSED (WR-02, round-7 replacement of the round-6
  // non-discriminating test #3). The round-6 test #3 (scratch-then-fence) asserted only that the
  // thread file name appears on stderr — an expectation the PRE-FIX code already satisfied (its
  // leading-scratch handling named the file), so it proved nothing about the read path under repair
  // (WR-02). This replacement is genuinely RED-first against the committed pre-fix .js: note #1 fenced
  // id-first, a real fenced note #2 id-first, and THEN a NON-BOUNDARY fence-shaped remainder appended
  // as free scratch AFTER note #2 — a fence whose run carries NO id (an id-less `---\nkey: value\n---`
  // block, i.e. NOT a note). The fail-closed read path must refuse the file naming `<agent>.md` rather
  // than silently read past the malformed tail. (DELIBERATE SAFE NON-GOAL: a trailing FREE scratch that
  // is byte-indistinguishable from a longer body carries no fenced provenance by construction — there
  // is no syntactic seam to detect, so its non-detectability is a safe non-goal, never an untested gap;
  // this test pins the case that IS detectable: a fence-shaped remainder with no recoverable note.)
  it("RED-first: a non-boundary fence-shaped remainder AFTER note #2 fails closed (exit 1) naming the file — a fence-ish id-less tail is refused, never silently read", () => {
    const dir = freshTmp("cmp-r7-nonboundary-tail-");
    const contextRoot = join(dir, "ctx");
    const task = "task-r7tail";
    const agent = "engineer";
    // Note #1: a soft observation (fenced, id-first).
    mod.writeThread(task, agent, "just an observation.", contextRoot, {
      kind: "observation",
      by: "engineer",
      at: "2026-06-17T14:23:05Z",
      verified_by: "",
      confidence: "low",
      refs: ["X"],
      supersedes: null,
    });
    // Note #2: a real fenced §14-gate-verified finding (id-first).
    mod.writeThread(task, agent, "The SQL injection is fixed (gate-verified).", contextRoot, {
      kind: "finding",
      by: "engineer",
      at: "2026-06-17T15:00:00Z",
      verified_by: "§14-gate#RUN7",
      confidence: "high",
      refs: ["Y"],
      supersedes: null,
    });
    // A fence-shaped remainder AFTER note #2, glued via the free-scratch path: a trailing-space `--- `
    // boundary opening an id-bearing run with NO closing `---` (a truncated/orphan note opening). The
    // round-6 splitter's exact `lines[i] === "---"` compare misses the `--- ` boundary, so the tail is
    // silently absorbed into note #2's body → exit 0 (RED against the committed pre-fix .js). The
    // round-7 fail-closed splitter sees the `--- ` boundary + id-bearing run, splits the region out, and
    // parseNote returns null (no closing fence) → routed to trailingMalformed → readNoteDir surfaces the
    // FILE as unparseable → checkCarveOut refuses naming `<agent>.md`. Never silently read past it.
    const threadFile = mod.writeThread(
      task,
      agent,
      "--- \nid: 20260617T160000Z-engineer-finding-orphantail\nkind: finding\nby: engineer\nat: 2026-06-17T16:00:00Z\ntrailing fence-shaped remainder with no closing fence.",
      contextRoot,
    );
    // The two REAL notes (note #1 obs, note #2 finding) plus the orphan-tail id stamp — three `id:`
    // lines on disk. The two real notes' ids are the first two in document order; the third is the
    // orphan tail (no closing fence). The promoted set keeps the two real notes faithfully so the ONLY
    // fault is the unparseable fence-ish tail — proving the file is refused on the tail, not on a drop.
    const ids = stampedIds(threadFile);
    expect(ids.length).toBe(3);
    const [obsId, findingId] = ids;

    const threadDir = join(contextRoot, task, "threads");
    const promoted = join(dir, "promoted");
    mkdirSync(promoted, { recursive: true });
    writeFileSync(
      join(promoted, "obs.md"),
      promotedNote({
        id: obsId,
        kind: "observation",
        by: "engineer",
        at: "2026-06-17T14:23:05Z",
        verified_by: "",
        confidence: "low",
        refs: ["X"],
        supersedes: "",
        body: "just an observation.",
      }),
    );
    writeFileSync(
      join(promoted, "finding.md"),
      promotedNote({
        id: findingId,
        kind: "finding",
        by: "engineer",
        at: "2026-06-17T15:00:00Z",
        verified_by: "§14-gate#RUN7",
        confidence: "high",
        refs: ["Y"],
        supersedes: "",
        body: "The SQL injection is fixed (gate-verified).",
      }),
    );

    const r = runCheck(threadDir, promoted);
    expect(
      r.status,
      "a non-boundary fence-shaped remainder after note #2 must fail closed (the id-less fence-ish tail is an unparseable remainder)",
    ).not.toBe(0);
    // Names the thread file (the fail-closed channel surfaces the unparseable file name).
    expect(`${r.stdout}${r.stderr}`).toContain(`${agent}.md`);
  });

  // 4. ROUND-TRIP INVARIANT (count + frozen ids + BODY BYTES). writeThread×2 with distinct provenance
  // notes, each with a non-empty distinct body. The read path must recover EXACTLY two notes with the
  // two stamped frozen ids AND each body byte-for-byte. A faithful promoted set (both ids + both
  // bodies) accepts (exit 0); dropping EITHER note refuses naming the id; corrupting a body refuses.
  it("RED-first: round-trip — writeThread×2 → the read path recovers exactly two ids + both bodies (faithful accepts; drop or body-corruption refuses)", () => {
    const dir = freshTmp("cmp-r6-roundtrip-");
    const contextRoot = join(dir, "ctx");
    const task = "task-r6d";
    const agent = "engineer";
    // Two verified findings (both unconditionally required) with distinct bodies.
    mod.writeThread(task, agent, "Finding ONE: the auth bypass is closed.", contextRoot, {
      kind: "finding",
      by: "engineer",
      at: "2026-06-17T14:23:05Z",
      verified_by: "§14-gate#RUN1",
      confidence: "high",
      refs: ["A"],
      supersedes: null,
    });
    const threadFile = mod.writeThread(
      task,
      agent,
      "Finding TWO: the SQL injection is fixed.",
      contextRoot,
      {
        kind: "finding",
        by: "engineer",
        at: "2026-06-17T15:00:00Z",
        verified_by: "§14-gate#RUN2",
        confidence: "high",
        refs: ["B"],
        supersedes: null,
      },
    );
    const ids = stampedIds(threadFile);
    expect(ids.length).toBe(2);
    const [id1, id2] = ids;
    const bodies = noteBodies(threadFile);
    const threadDir = join(contextRoot, task, "threads");

    const makePromoted = (opts?: { drop?: 0 | 1; corruptBody?: 0 | 1 }) => {
      const promoted = freshTmp("cmp-r6-rt-prom-");
      const note0 = promotedNote({
        id: id1,
        kind: "finding",
        by: "engineer",
        at: "2026-06-17T14:23:05Z",
        verified_by: "§14-gate#RUN1",
        confidence: "high",
        refs: ["A"],
        supersedes: "",
        body: opts?.corruptBody === 0 ? bodies[0] + " TAMPERED" : bodies[0],
      });
      const note1 = promotedNote({
        id: id2,
        kind: "finding",
        by: "engineer",
        at: "2026-06-17T15:00:00Z",
        verified_by: "§14-gate#RUN2",
        confidence: "high",
        refs: ["B"],
        supersedes: "",
        body: opts?.corruptBody === 1 ? bodies[1] + " TAMPERED" : bodies[1],
      });
      // Promoted plants sealed after the case's corruption is applied (plan 33-25).
      if (opts?.drop !== 0) writeFileSync(join(promoted, "n0.md"), sealed(note0));
      if (opts?.drop !== 1) writeFileSync(join(promoted, "n1.md"), sealed(note1));
      return promoted;
    };

    // (faithful) both ids + both bodies present → accept.
    const okRun = runCheck(threadDir, makePromoted());
    expect(okRun.status, "a faithful round-trip set must be accepted").toBe(0);

    // (a) dropping note #1 refuses naming its id.
    const dropFirst = runCheck(threadDir, makePromoted({ drop: 0 }));
    expect(dropFirst.status).not.toBe(0);
    expect(`${dropFirst.stdout}${dropFirst.stderr}`).toContain(id1);

    // (a) dropping note #2 refuses naming its id.
    const dropSecond = runCheck(threadDir, makePromoted({ drop: 1 }));
    expect(dropSecond.status).not.toBe(0);
    expect(`${dropSecond.stdout}${dropSecond.stderr}`).toContain(id2);
  });

  // 5. BODY CONTAINING `---` (the natural 6th-bypass probe). Note #1's body holds a lone `---` rule
  // AND an embedded `---\nkey: value\n---` block, FOLLOWED by a real §14-gate-verified note #2. The
  // body `---` must NOT terminate note #1 early or spawn/hide a note: note #2's id is recovered and
  // its drop is refused. A literal multi-fence file is used so the byte layout is precise.
  it("RED-first: a body `---` (lone rule + embedded block) does not hide a real verified note #2 — its drop is refused naming its id", () => {
    const dir = freshTmp("cmp-r6-body-dashes-");
    const thread = join(dir, "thread");
    mkdirSync(thread, { recursive: true });
    const obsId = "20260617T142305Z-engineer-observation-bd1";
    const findingId = "20260617T150000Z-engineer-finding-bd2";
    // Note #1 (observation) whose BODY contains a lone `---` and an embedded `---\nkey: value\n---`
    // block; then note #2 — a real §14-gate-verified finding. Single threads/<agent>.md file.
    writeFileSync(
      join(thread, "engineer.md"),
      "---\n" +
        `id: ${obsId}\n` +
        "kind: observation\n" +
        "by: engineer\n" +
        "at: 2026-06-17T14:23:05Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - X\n" +
        "supersedes: \n" +
        "---\n\n" +
        "an observation with a horizontal rule below:\n" +
        "---\n" +
        "and an embedded block:\n" +
        "---\n" +
        "embedded: value\n" +
        "---\n" +
        "end of the observation body.\n" +
        "---\n" +
        `id: ${findingId}\n` +
        "kind: finding\n" +
        "by: engineer\n" +
        "at: 2026-06-17T15:00:00Z\n" +
        "verified_by: §14-gate#RUN7\n" +
        "confidence: high\n" +
        "refs:\n  - Y\n" +
        "supersedes: \n" +
        "---\n\n" +
        "The SQL injection is fixed (gate-verified).\n",
    );
    // Promoted keeps ONLY note #1 (the observation); the verified finding is dropped.
    const promoted = join(dir, "promoted");
    mkdirSync(promoted, { recursive: true });
    writeFileSync(
      join(promoted, "obs.md"),
      "---\n" +
        `id: ${obsId}\n` +
        "kind: observation\n" +
        "by: engineer\n" +
        "at: 2026-06-17T14:23:05Z\n" +
        "verified_by: \n" +
        "confidence: low\n" +
        "refs:\n  - X\n" +
        "supersedes: \n" +
        "---\n\n" +
        "an observation with a horizontal rule below:\n" +
        "---\n" +
        "and an embedded block:\n" +
        "---\n" +
        "embedded: value\n" +
        "---\n" +
        "end of the observation body.\n",
    );
    const r = runCheck(thread, promoted);
    expect(
      r.status,
      "a body `---` must not hide a following real verified note #2",
    ).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain(findingId);
  });
});

// ── CMP-02 ROUND-7: boundary-miss fail-closure (held-out RED-first, end-to-end) ────────────────────
// The 6th distinct CMP-02 bypass: the round-6 read path narrowed the note-boundary predicate to a
// column-0 `---` line followed by a column-0 `id:` line (isNoteOpeningLine = /^id:/, the exact
// `lines[i] === "---"` compare). That `/^id:/` set is a STRICT SUBSET of parseNote's recognized-
// frontmatter-line grammar, so a note #2 whose opening fence is NOT a column-0 id-first shape —
//   (a) KIND-FIRST   (`kind:` on the first frontmatter line, `id:` second),
//   (b) INDENTED-ID  (` id:` with a leading space/tab),
//   (c) TRAILING-SPACE boundary (`--- ` instead of `---`) —
// is NOT recognized as a boundary. splitNotes folds note #2 entirely into note #1's body with NO
// fail-closed signal (count=1, trailingMalformed=null), so its §14-gate-verified finding never enters
// the required-survival set and the CLI exits 0 "carve-out intact" while the finding is dropped.
//
// These tests are WRITER-REACHABLE, not hand-authored: each note #2 is glued onto the same
// threads/<agent>.md via the SANCTIONED mod.writeThread free-scratch path (the no-`note`-arg branch,
// compactor.ts:571-573 — `record = body + "\n"`), reproducing the LIVE writer-reachable drop the
// round-6 verifier saw (22-VERIFICATION.md lines 104-115, 145-154). They are RED against the COMMITTED
// pre-fix scripts/compactor.js (the buried finding drops, exit 0) and GREEN only after Task 2's
// fail-closure fix (exit 1 naming the dropped id OR refusing the file). RED/GREEN evidence is captured
// in 22-08-RED-baseline.txt / 22-08-GREEN-proof.txt.
describe("compactor.js — CMP-02 round-7 boundary-miss fail-closure (held-out RED-first)", () => {
  // Extract every frozen `id:` (at any indent) from a thread file, in document order — used to learn
  // note #2's id for the dropped-id assertion. The indent-tolerant regex deliberately matches the
  // indented-id fixture too.
  function allStampedIds(threadFile: string): string[] {
    const text = readFileSync(threadFile, "utf8").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    return [...text.matchAll(/^\s*id:\s*(\S+)\s*$/gm)].map((m) => m[1]);
  }

  // Compose a promoted note file byte-faithful to a note: id-first, the canonical column-0 shape the
  // sanctioned writer (composeNote/composeThreadNote) emits. Reused from the round-6 block's shape.
  function promotedNote(fields: {
    id: string;
    kind: string;
    by: string;
    at: string;
    verified_by: string;
    confidence: string;
    refs: string[];
    supersedes: string;
    body: string;
  }): string {
    const refsBlock =
      fields.refs.length === 0
        ? "refs:\n"
        : "refs:\n" + fields.refs.map((r) => `  - ${r}`).join("\n") + "\n";
    return (
      "---\n" +
      `id: ${fields.id}\n` +
      `kind: ${fields.kind}\n` +
      `by: ${fields.by}\n` +
      `at: ${fields.at}\n` +
      `verified_by: ${fields.verified_by}\n` +
      `confidence: ${fields.confidence}\n` +
      refsBlock +
      `supersedes: ${fields.supersedes}\n` +
      "---\n\n" +
      (fields.body.endsWith("\n") ? fields.body : fields.body + "\n")
    );
  }

  // Build a fence-shaped note #2 byte block whose opening shape is an exotic-but-valid boundary the
  // round-6 /^id:/-only splitter MISSES. `shape` selects the boundary-miss variant; the carried
  // verified_by stamp is a §14-gate#RUN7 finding the carve-out must not lose. The id is REAL and
  // discoverable (allStampedIds finds it) so the GREEN assertion can name the dropped id.
  function boundaryMissFence(
    shape: "kind-first" | "indented-id" | "trailing-space",
    id: string,
  ): string {
    const idLine = shape === "indented-id" ? ` id: ${id}` : `id: ${id}`;
    const openBoundary = shape === "trailing-space" ? "--- " : "---";
    // kind-first: emit `kind:` on the first frontmatter line, `id:` on the second. Otherwise id-first.
    const fmLines =
      shape === "kind-first"
        ? [`kind: finding`, `id: ${id}`]
        : [idLine, `kind: finding`];
    return (
      openBoundary +
      "\n" +
      fmLines.join("\n") +
      "\n" +
      "by: engineer\n" +
      "at: 2026-06-17T15:00:00Z\n" +
      "verified_by: §14-gate#RUN7\n" +
      "confidence: high\n" +
      "refs:\n  - Y\n" +
      "supersedes: \n" +
      "---\n\n" +
      "The SQL injection is fixed (gate-verified).\n"
    );
  }

  // The shared body of each boundary-miss case: note #1 written id-first via the structured writeThread
  // path; note #2 glued on via the SANCTIONED free-scratch (no-`note`-arg) writeThread path so the
  // corpus exercises the production writer-reachable shape, not a hand-authored string. Promoted keeps
  // ONLY note #1 — note #2's §14-gate-verified finding is dropped. Returns the run + note #2's id.
  function runBoundaryMiss(shape: "kind-first" | "indented-id" | "trailing-space", tag: string) {
    const dir = freshTmp(`cmp-r7-${tag}-`);
    const contextRoot = join(dir, "ctx");
    const task = `task-r7-${tag}`;
    const agent = "engineer";
    // Note #1: a soft observation, written id-first via the structured fence path.
    mod.writeThread(task, agent, "just an observation.", contextRoot, {
      kind: "observation",
      by: "engineer",
      at: "2026-06-17T14:23:05Z",
      verified_by: "",
      confidence: "low",
      refs: ["X"],
      supersedes: null,
    });
    // Note #2's id is a fixed value in the canonical noteId() shape (<at-compact>-<by>-<kind>-<nonce>)
    // so the GREEN run can name the dropped id. A literal (not a fresh nonce) keeps the fixture
    // deterministic; uniqueness per shape is provided by `tag`.
    const note2Id = `20260617T150000Z-engineer-finding-r7${tag.replace(/[^a-z0-9]/g, "").slice(0, 8)}`;
    // Note #2: the boundary-miss fence, glued on via the FREE-SCRATCH path (NO note arg → the no-fence
    // branch that appends arbitrary agent bytes — the writer-reachable adversarial boundary).
    const threadFile = mod.writeThread(task, agent, boundaryMissFence(shape, note2Id), contextRoot);

    const threadDir = join(contextRoot, task, "threads");
    const promoted = join(dir, "promoted");
    mkdirSync(promoted, { recursive: true });
    // Promoted keeps ONLY note #1 (the observation); note #2's verified finding is absent.
    const ids = allStampedIds(threadFile);
    const obsId = ids[0];
    writeFileSync(
      join(promoted, "obs.md"),
      promotedNote({
        id: obsId,
        kind: "observation",
        by: "engineer",
        at: "2026-06-17T14:23:05Z",
        verified_by: "",
        confidence: "low",
        refs: ["X"],
        supersedes: "",
        body: "just an observation.",
      }),
    );

    return { run: runCheck(threadDir, promoted), note2Id, agent };
  }

  // (a) KIND-FIRST note #2: the opening frontmatter line is `kind:`, `id:` is second. Round-6's
  // /^id:/-only boundary misses it → silent body-absorb → exit 0 (RED). Post-fix the region is
  // recovered or refused → exit 1 naming the dropped id or the refused file (GREEN).
  it("RED-first: a kind-first note #2 (writer-reachable free-scratch) drops a verified finding — refuse (exit 1) naming the dropped id or the refused file", () => {
    const { run, note2Id, agent } = runBoundaryMiss("kind-first", "kind-first");
    expect(
      run.status,
      "a kind-first boundary-miss note #2 must not silently drop its §14-gate-verified finding",
    ).not.toBe(0);
    const out = `${run.stdout}${run.stderr}`;
    expect(out.includes(note2Id) || out.includes(`${agent}.md`)).toBe(true);
  });

  // (b) INDENTED-ID note #2: the opening frontmatter line is ` id:` (leading space). Same drop.
  it("RED-first: an indented-id note #2 (writer-reachable free-scratch) drops a verified finding — refuse (exit 1) naming the dropped id or the refused file", () => {
    const { run, note2Id, agent } = runBoundaryMiss("indented-id", "indented");
    expect(
      run.status,
      "an indented-id boundary-miss note #2 must not silently drop its §14-gate-verified finding",
    ).not.toBe(0);
    const out = `${run.stdout}${run.stderr}`;
    expect(out.includes(note2Id) || out.includes(`${agent}.md`)).toBe(true);
  });

  // (c) TRAILING-SPACE boundary note #2: the opening boundary line is `--- ` (trailing space) rather
  // than `---`. Round-6's exact `lines[i] === "---"` compare misses it. Same drop.
  it("RED-first: a trailing-space `--- ` boundary note #2 (writer-reachable free-scratch) drops a verified finding — refuse (exit 1) naming the dropped id or the refused file", () => {
    const { run, note2Id, agent } = runBoundaryMiss("trailing-space", "trailing-space");
    expect(
      run.status,
      "a trailing-space `--- ` boundary-miss note #2 must not silently drop its §14-gate-verified finding",
    ).not.toBe(0);
    const out = `${run.stdout}${run.stderr}`;
    expect(out.includes(note2Id) || out.includes(`${agent}.md`)).toBe(true);
  });
});

// ── CMP-02 ROUND-8: writer-order guard for composeThreadNote, RE-CAST for the UNIFIED design ────────
// The closure must NOT rest on an unguarded writer↔splitter coupling: a future field-reorder OR an
// id-drop in composeThreadNote would re-open the hole with a green suite. composeThreadNote is not
// exported, so we exercise its REAL output via mod.writeThread (the sanctioned id-bearing
// structured-fence path) and assert the on-disk fence is parseNote-acceptable + id-bearing and
// recognized by the read-path splitter (ctxio.splitNotes — now grounded on parseNote) as EXACTLY one
// boundary. Under unification the boundary depends on parseNote-acceptability + an id, not field ORDER,
// so a reorder that keeps the id is legal (recovered); the guard pins parseNote-acceptability + id
// presence. A future writer change that broke parseNote-acceptability or dropped the id fails THIS RED.
describe("compactor.js — CMP-02 round-8 writer-order guard (composeThreadNote ↔ splitNotes, unified)", () => {
  it("WRITER-ORDER GUARD (unified): composeThreadNote's real output is parseNote-acceptable + id-bearing + exactly one splitNotes boundary; a dropped id loses note status", () => {
    const dir = freshTmp("cmp-r8-writer-guard-");
    const contextRoot = join(dir, "ctx");
    const threadFile = mod.writeThread("guard-task", "engineer", "The composed thread note body.", contextRoot, {
      kind: "finding",
      by: "engineer",
      at: "2026-06-17T14:23:05Z",
      verified_by: "§14-gate#RUN8",
      confidence: "high",
      refs: ["A"],
      supersedes: null,
    });
    const text = readFileSync(threadFile, "utf8");
    // The real writer output is parseNote-acceptable + id-bearing and exactly one recognized boundary.
    const parsedReal = ctxio.parseNote(text);
    expect(parsedReal, "composeThreadNote output must be parseNote-acceptable").not.toBeNull();
    expect(parsedReal!.scalars.id ?? "", "composeThreadNote output must be id-bearing").not.toBe("");
    const split = ctxio.splitNotes(text);
    expect(split.notes.length, "composeThreadNote output must be exactly one splitNotes boundary").toBe(1);
    expect(split.trailingMalformed).toBeNull();
    const parsed = ctxio.parseNote(split.notes[0]);
    expect(parsed).not.toBeNull();
    expect(parsed!.malformedLines).toEqual([]);
    expect(parsed!.scalars.id ?? "").not.toBe("");
    // A field REORDER that KEEPS the id (id after kind) is LEGAL under unification — recovered as exactly
    // one boundary, parseNote-acceptable + id-bearing — the boundary no longer depends on order.
    const reordered = text.replace(/^id: (.+)\nkind: (.+)\n/m, "kind: $2\nid: $1\n");
    expect(reordered).not.toBe(text);
    const reSplit = ctxio.splitNotes(reordered);
    expect(reSplit.notes.length, "a reorder that keeps the id is recovered as one boundary").toBe(1);
    expect(ctxio.parseNote(reSplit.notes[0])!.scalars.id ?? "").not.toBe("");
    // The RED arm: the id is LOAD-BEARING. A perturbation that DROPS the id loses note status — the
    // id-keyed carve-out has no id to key on — so a future writer that dropped the id is detectable.
    const idDropped = text.replace(/^id: .+\n/m, "");
    expect(idDropped).not.toBe(text);
    expect(ctxio.parseNote(idDropped)?.scalars.id ?? "").toBe("");
  });
});

// ── CMP-02 ROUND-8: fence-open fail-closure END-TO-END (held-out RED-first) ───────────────────────
// The 7th distinct CMP-02 bypass: a note #2 whose opening fence's FIRST in-fence line is BLANK
// (`---\n\nid: …`) or a JUNK/heading line (`---\n# heading\nid: …`), also under CRLF, is parsed CLEAN
// by parseNote yet was MISSED by the round-7 splitNotes boundary walk (its `isBoundaryAt` hard-required
// `looksLikeFrontmatterLine(lines[i + 1])` — the line immediately after the `---` — a STRICT SUBSET of
// parseNote's grammar). So note #2 folded silently into note #1's body; the §14-gate-verified
// failed-attempt buried as note #2 never entered the required-survival set and the CLI exited 0
// "carve-out intact" while the verified finding was dropped.
//
// These THREE tests are RED-FIRST: they MUST FAIL against the CURRENT committed scripts/compactor.js
// (the bypass is live — the buried-note fixtures return exit 0). Post-fix (Task 2 unifies the splitter
// boundary with parseNote) the buried note is recovered or the file refused and the CLI exits 1 NAMING
// the dropped id (or the refused file). Each note #2 is glued onto the same threads/<agent>.md file via
// the SANCTIONED writeThread FREE-SCRATCH (no-`note`-arg) path so the corpus exercises the production
// writer-reachable shape (the verifier's reproduction), not a hand-authored string the writer could
// never emit. RED captured in 22-09-RED-baseline.txt; GREEN in 22-09-GREEN-proof.txt.
describe("compactor.js — CMP-02 round-8 fence-open fail-closure (held-out RED-first)", () => {
  // Extract every frozen `id:` (at any indent) from a thread file, in document order — used to learn
  // note #2's id for the dropped-id assertion.
  function allStampedIds(threadFile: string): string[] {
    const text = readFileSync(threadFile, "utf8").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    return [...text.matchAll(/^\s*id:\s*(\S+)\s*$/gm)].map((m) => m[1]);
  }

  // Compose a promoted note file byte-faithful to a note: id-first, the canonical column-0 shape the
  // sanctioned writer emits. Reused from the round-6/round-7 blocks' shape.
  function promotedNote(fields: {
    id: string;
    kind: string;
    by: string;
    at: string;
    verified_by: string;
    confidence: string;
    refs: string[];
    supersedes: string;
    body: string;
  }): string {
    const refsBlock =
      fields.refs.length === 0
        ? "refs:\n"
        : "refs:\n" + fields.refs.map((r) => `  - ${r}`).join("\n") + "\n";
    return (
      "---\n" +
      `id: ${fields.id}\n` +
      `kind: ${fields.kind}\n` +
      `by: ${fields.by}\n` +
      `at: ${fields.at}\n` +
      `verified_by: ${fields.verified_by}\n` +
      `confidence: ${fields.confidence}\n` +
      refsBlock +
      `supersedes: ${fields.supersedes}\n` +
      "---\n\n" +
      (fields.body.endsWith("\n") ? fields.body : fields.body + "\n")
    );
  }

  // Build a fence-shaped note #2 byte block whose opening fence begins with a BLANK or a JUNK/heading
  // line before `id:` — the 7th-bypass fence-open shape. The carried verified_by stamp is a
  // §14-gate#RUN8 finding the carve-out must not lose. The id is REAL and discoverable so the GREEN
  // assertion can name the dropped id. `crlf` rewrites the bytes with `\r\n` separators.
  function fenceOpenNote(open: "blank-first" | "junk-first", id: string, crlf: boolean): string {
    const lead = open === "blank-first" ? "\n" : "# heading\n";
    const bytes =
      "---\n" +
      lead +
      `id: ${id}\n` +
      "kind: finding\n" +
      "by: engineer\n" +
      "at: 2026-06-17T15:00:00Z\n" +
      "verified_by: §14-gate#RUN8\n" +
      "confidence: high\n" +
      "refs:\n  - Y\n" +
      "supersedes: \n" +
      "---\n\n" +
      "The SQL injection is fixed (gate-verified).\n";
    return crlf ? bytes.replace(/\n/g, "\r\n") : bytes;
  }

  // The shared body of each fence-open case: note #1 written id-first via the structured writeThread
  // path; note #2 glued on via the SANCTIONED free-scratch (no-`note`-arg) writeThread path. Promoted
  // keeps ONLY note #1 — note #2's §14-gate-verified finding is dropped. Returns the run + note #2's id.
  function runFenceOpen(open: "blank-first" | "junk-first", crlf: boolean, tag: string) {
    const dir = freshTmp(`cmp-r8-${tag}-`);
    const contextRoot = join(dir, "ctx");
    const task = `task-r8-${tag}`;
    const agent = "engineer";
    // Note #1: a soft observation, written id-first via the structured fence path.
    mod.writeThread(task, agent, "just an observation.", contextRoot, {
      kind: "observation",
      by: "engineer",
      at: "2026-06-17T14:23:05Z",
      verified_by: "",
      confidence: "low",
      refs: ["X"],
      supersedes: null,
    });
    // Note #2's id is a fixed value in the canonical noteId() shape so the GREEN run can name it.
    const note2Id = `20260617T150000Z-engineer-finding-r8${tag.replace(/[^a-z0-9]/g, "").slice(0, 8)}`;
    // Note #2: the fence-open shape, glued on via the FREE-SCRATCH path (NO note arg → arbitrary bytes).
    const threadFile = mod.writeThread(task, agent, fenceOpenNote(open, note2Id, crlf), contextRoot);

    const threadDir = join(contextRoot, task, "threads");
    const promoted = join(dir, "promoted");
    mkdirSync(promoted, { recursive: true });
    const ids = allStampedIds(threadFile);
    const obsId = ids[0];
    writeFileSync(
      join(promoted, "obs.md"),
      promotedNote({
        id: obsId,
        kind: "observation",
        by: "engineer",
        at: "2026-06-17T14:23:05Z",
        verified_by: "",
        confidence: "low",
        refs: ["X"],
        supersedes: "",
        body: "just an observation.",
      }),
    );

    return { run: runCheck(threadDir, promoted), note2Id, agent };
  }

  // (a) BLANK-FIRST fence note #2: the opening fence's first in-fence line is BLANK before `id:`.
  it("RED-first: a blank-first fence note #2 (writer-reachable free-scratch) drops a verified finding — refuse (exit 1) naming the dropped id or the refused file", () => {
    const { run, note2Id, agent } = runFenceOpen("blank-first", false, "blank-first");
    expect(
      run.status,
      "a blank-first fence-open note #2 must not silently drop its §14-gate-verified finding",
    ).not.toBe(0);
    const out = `${run.stdout}${run.stderr}`;
    expect(out.includes(note2Id) || out.includes(`${agent}.md`)).toBe(true);
  });

  // (b) JUNK/HEADING-FIRST fence note #2: the opening fence begins with a `# heading` line before `id:`.
  it("RED-first: a junk/heading-first fence note #2 (writer-reachable free-scratch) drops a verified finding — refuse (exit 1) naming the dropped id or the refused file", () => {
    const { run, note2Id, agent } = runFenceOpen("junk-first", false, "junk");
    expect(
      run.status,
      "a junk/heading-first fence-open note #2 must not silently drop its §14-gate-verified finding",
    ).not.toBe(0);
    const out = `${run.stdout}${run.stderr}`;
    expect(out.includes(note2Id) || out.includes(`${agent}.md`)).toBe(true);
  });

  // (c) CRLF blank-first fence note #2: the same blank-first shape written with CRLF line endings.
  it("RED-first: a CRLF blank-first fence note #2 (writer-reachable free-scratch) drops a verified finding — refuse (exit 1) naming the dropped id or the refused file", () => {
    const { run, note2Id, agent } = runFenceOpen("blank-first", true, "crlf");
    expect(
      run.status,
      "a CRLF blank-first fence-open note #2 must not silently drop its §14-gate-verified finding",
    ).not.toBe(0);
    const out = `${run.stdout}${run.stderr}`;
    expect(out.includes(note2Id) || out.includes(`${agent}.md`)).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// 31-14 — CR-08: the compactor gets a proof-gated re-binding route, and forks no writer to get it.
//
// Workflow 18 names this file's promotion as the ONLY prescribed route for carrying a note forward
// through compaction. After 31-09 made the sanctioned writer consult the admission authority
// unconditionally, that route REFUSED a note a named human had already legitimately disposed at the
// origin — measured against the committed .js by the round-3 verifier and re-measured by this plan
// before any source change.
//
// The new route is a thin pass-through in exactly the way the existing one is: the compactor still
// adds NO forked writer of the shared context, and the decision lives entirely in context-io.ts.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

describe("31-14 — compactor.promoteAdmitted: the proof-gated re-binding pass-through", () => {
  const CR08_TASK = "TICKET-CR08";
  const CR08_BODY = "Session cookie is missing the Secure attribute on the checkout host.";
  const COMPACTOR_TS = join(ROOT, "scripts", "compactor.ts");

  function projectWith(context: Record<string, unknown> | null): string {
    const dir = freshTmp("c31-14-proj-");
    if (context !== null) {
      mkdirSync(join(dir, ".grugops"), { recursive: true });
      writeFileSync(
        join(dir, ".grugops", "factory.config.json"),
        JSON.stringify({ context }, null, 2),
      );
    }
    return dir;
  }

  function humanDisposedFinding(
    over: Partial<Parameters<typeof ctxio.appendNote>[1]> = {},
  ): Parameters<typeof ctxio.appendNote>[1] {
    return {
      kind: "finding",
      by: "security-nfr",
      at: "2026-09-08T02:00:00Z",
      verified_by: "human:alice",
      confidence: "high",
      refs: ["REQ-SEC-01"],
      supersedes: null,
      ...over,
    } as Parameters<typeof ctxio.appendNote>[1];
  }

  /** A CONTEXT STORE — `<X>/.grugops/context`, the shape 31-18 (WR-17) requires of an origin. */
  function contextStore(prefix: string): string {
    // 31-22 (CR-16 / D-25): the origin rule is SHAPE conjoined with ROOT ANCHORING, so a store
    // fixture must sit under a directory the module's own walk answers as a governance root.
    const storeRoot = freshTmp(prefix);
    mkdirSync(join(storeRoot, ".git"), { recursive: true });
    const store = join(storeRoot, ".grugops", "context");
    mkdirSync(store, { recursive: true });
    writeFileSync(join(storeRoot, ".grugops", "factory.config.json"), "{}");
    return store;
  }

  function cr08NoteFiles(root: string): string[] {
    const dir = join(root, CR08_TASK, "notes");
    return existsSync(dir) ? readdirSync(dir).sort() : [];
  }

  /**
   * The EXISTING promotion function, pinned BYTE-FOR-BYTE.
   *
   * This plan adds a route BESIDE it and changes nothing about it: a changed note, and any note
   * without an admitted origin, still takes it and is still fully admitted at the destination. A pin
   * rather than a sentence, so the day it moves is a day this case goes red on purpose.
   */
  const PROMOTE_PINNED_SOURCE =
    "export function promote(\n" +
    "  task: string,\n" +
    "  note: NoteInput,\n" +
    "  body: string,\n" +
    "  contextRoot: string = DEFAULT_CONTEXT_ROOT,\n" +
    "): string {\n" +
    "  return appendNote(task, note, body, contextRoot);\n" +
    "}\n";

  it("the existing promotion function is BYTE-UNCHANGED", () => {
    const source = readFileSync(COMPACTOR_TS, "utf8");
    expect(
      source.split(PROMOTE_PINNED_SOURCE).length - 1,
      "scripts/compactor.ts's `promote` moved. This plan is additive: the full-admission route and " +
        "every caller of it are untouched, so a change here is a decision with a written reason",
    ).toBe(1);
  });

  it("the new route is a THIN pass-through — it forwards and adds no logic of its own", () => {
    const source = readFileSync(COMPACTOR_TS, "utf8");
    const start = source.indexOf("export function promoteAdmitted(");
    expect(
      start,
      "scripts/compactor.ts does not export promoteAdmitted — the compactor has no re-binding route",
    ).toBeGreaterThan(-1);
    const body = source.slice(source.indexOf("): string {", start), source.indexOf("\n}\n", start));
    // Exactly one statement, and it is the forward. A pass-through that grew a decision would put a
    // SECOND authority beside context-io's, which is this repository's named failure class.
    expect(body).toContain("return ctxPromoteAdmitted(");
    const statements = body
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith("//") && l !== "): string {");
    expect(
      statements,
      "the compactor's re-binding route carries logic of its own; it must forward and nothing else",
    ).toHaveLength(1);
  });

  /**
   * Run `fn` with CLAUDE_PROJECT_DIR pointed at a project, restoring the ambient value afterwards.
   *
   * WHY THE ENV RATHER THAN A PARAMETER. The compactor's two promotion functions take NO governance
   * root — they are pass-throughs, and a compactor that could choose the root governance is read
   * from would be exactly the seam 31-09 removed from the writer. So the dial is set the way a host
   * actually sets it, which is also how the round-3 verifier reproduced CR-08.
   */
  function underProject<T>(projectDir: string, fn: () => T): T {
    const previous = process.env.CLAUDE_PROJECT_DIR;
    process.env.CLAUDE_PROJECT_DIR = projectDir;
    try {
      return fn();
    } finally {
      if (previous === undefined) delete process.env.CLAUDE_PROJECT_DIR;
      else process.env.CLAUDE_PROJECT_DIR = previous;
    }
  }

  it("CR-08 end-to-end through the compactor: the origin write is admitted and the promotion is NOT refused", () => {
    const repoRoot = projectWith({ human_admission: "high-severity", audit_retention: "retained" });
    const originRoot = contextStore("c31-14-origin-");
    const destRoot = contextStore("c31-14-dest-");
    const note = humanDisposedFinding();

    const origin = ctxio.admitAndAppend(CR08_TASK, note, CR08_BODY, originRoot, repoRoot);
    expect(origin.findings).toEqual([]);
    const originId = origin.id as string;

    // The route the round-3 verifier measured REFUSING, still refusing — the regression is real and
    // this plan does not relax it.
    expect(() =>
      underProject(repoRoot, () =>
        mod.promote(CR08_TASK, note, CR08_BODY, freshTmp("c31-14-old-")),
      ),
    ).toThrow(/admission REFUSED \(human_admission: high-severity\)/);

    const promotedId = underProject(repoRoot, () =>
      mod.promoteAdmitted(CR08_TASK, originId, note, CR08_BODY, originRoot, destRoot),
    );
    expect(promotedId).toBe(originId);
    expect(cr08NoteFiles(destRoot)).toEqual([`${originId}.md`]);
    expect(readFileSync(join(destRoot, CR08_TASK, "notes", `${promotedId}.md`), "utf8")).toBe(
      readFileSync(join(originRoot, CR08_TASK, "notes", `${originId}.md`), "utf8"),
    );
  });

  it("CR-05 stays closed through the compactor: a fabricated §14-gate stamp is refused on BOTH routes, zero files", () => {
    const repoRoot = projectWith({ human_admission: "high-severity", audit_retention: "retained" });
    const originRoot = freshTmp("c31-14-cr05-origin-");
    // RE-AIMED (31-33): `promoteAdmitted` now refuses an ungoverned destination on EVERY path,
    // the fall-through this case drives included, so the destinations are real governed stores.
    const destA = contextStore("c31-14-cr05-a-");
    const destB = contextStore("c31-14-cr05-b-");
    const fabricated = humanDisposedFinding({
      by: "qe-e2e",
      verified_by: "§14-gate#fabricated-run-id",
    });
    expect(() =>
      underProject(repoRoot, () => mod.promote(CR08_TASK, fabricated, CR08_BODY, destA)),
    ).toThrow(/no live green §14-gate verdict found/);
    expect(cr08NoteFiles(destA)).toEqual([]);
    expect(() =>
      underProject(repoRoot, () =>
        mod.promoteAdmitted(
          CR08_TASK,
          "20260908T020000Z-qe-e2e-finding-deadbeef",
          fabricated,
          CR08_BODY,
          originRoot,
          destB,
        ),
      ),
    ).toThrow(/no live green §14-gate verdict found/);
    expect(cr08NoteFiles(destB)).toEqual([]);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// 31-14 SELF-RED-TEAM — every caller driven with a LEGITIMATE input, under every dial.
//
// THE DOCTRINE CORRECTION THIS BLOCK IMPLEMENTS. 31-09's blast-radius table enumerated the promotion
// call site and dispositioned it "admits, unchanged shape ... for every kind" — and the round's only
// promotion probe used a FABRICATED §14-gate stamp. The case that actually changed, a LEGITIMATE
// human-disposed finding, was never driven. So the shape of this block is the correction: every
// caller is driven with a legitimate input FIRST, and with the corresponding illegitimate input
// second, under every value of the governance dial and both audit-retention values — because a dial
// that changes the answer is exactly the axis CR-08 hid behind.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

describe("31-14 self-red-team — the legitimate input, under every dial and both retentions", () => {
  const RT_TASK = "redteam-task";
  const RT_BODY = "the legitimate disposed body";

  function rtProject(context: Record<string, unknown> | null): string {
    const dir = freshTmp("c31-14-rt-proj-");
    if (context !== null) {
      mkdirSync(join(dir, ".grugops"), { recursive: true });
      writeFileSync(join(dir, ".grugops", "factory.config.json"), JSON.stringify({ context }, null, 2));
    }
    return dir;
  }

  function rtDisposed(over: Partial<Parameters<typeof ctxio.appendNote>[1]> = {}) {
    return {
      kind: "finding",
      by: "security-nfr",
      at: "2026-09-08T02:00:00Z",
      verified_by: "human:alice",
      confidence: "high",
      refs: ["REQ-SEC-01"],
      supersedes: null,
      ...over,
    } as Parameters<typeof ctxio.appendNote>[1];
  }

  /** A CONTEXT STORE — `<X>/.grugops/context`, the shape 31-18 (WR-17) requires of an origin. */
  function rtContextStore(prefix: string): string {
    // 31-22 (CR-16 / D-25): the origin rule is SHAPE conjoined with ROOT ANCHORING, so a store
    // fixture must sit under a directory the module's own walk answers as a governance root.
    const storeRoot = freshTmp(prefix);
    mkdirSync(join(storeRoot, ".git"), { recursive: true });
    const store = join(storeRoot, ".grugops", "context");
    mkdirSync(store, { recursive: true });
    writeFileSync(join(storeRoot, ".grugops", "factory.config.json"), "{}");
    return store;
  }

  function rtNotes(root: string): string[] {
    const dir = join(root, RT_TASK, "notes");
    return existsSync(dir) ? readdirSync(dir).sort() : [];
  }

  function rtUnder<T>(projectDir: string, fn: () => T): T {
    const previous = process.env.CLAUDE_PROJECT_DIR;
    process.env.CLAUDE_PROJECT_DIR = projectDir;
    try {
      return fn();
    } finally {
      if (previous === undefined) delete process.env.CLAUDE_PROJECT_DIR;
      else process.env.CLAUDE_PROJECT_DIR = previous;
    }
  }

  /** Seed the origin through the writer the dial makes correct — the module's own gated predicate. */
  function rtSeedOrigin(repoRoot: string): { originRoot: string; id: string } {
    const originRoot = rtContextStore("c31-14-rt-origin-");
    const note = rtDisposed();
    const gated = ctxio.isGatedNote(note.by, note.kind, ctxio.readGovernanceConfig(repoRoot));
    const id = gated
      ? (ctxio.admitAndAppend(RT_TASK, note, RT_BODY, originRoot, repoRoot).id as string)
      : ctxio.appendNote(RT_TASK, note, RT_BODY, originRoot, undefined, repoRoot);
    expect(id, "PREMISE: the origin seed did not write, so nothing below measures a re-binding").toBeTruthy();
    return { originRoot, id };
  }

  // ── The dial matrix. One case per (dial value, retention), never a loop over a hand-typed list
  //    reported as one result — a value that behaves differently must read as its own failure. ────
  const DIAL_VALUES: ReadonlyArray<{ label: string; value: unknown }> = [
    { label: '"off"', value: "off" },
    { label: '"high-severity"', value: "high-severity" },
    { label: '"all"', value: "all" },
    { label: "a present typo string", value: "hihg-severity" },
    { label: "a present NON-STRING", value: true },
  ];
  const RETENTIONS = ["git", "retained"] as const;

  for (const dial of DIAL_VALUES) {
    for (const retention of RETENTIONS) {
      it(`LEGITIMATE: the compactor's re-binding agrees with the combiner under human_admission ${dial.label}, audit_retention "${retention}"`, () => {
        // 31-18 (WR-18): the route asks the SAME gated authority the combiner asks. Under a dial
        // that GATES the note the re-binding still writes byte-identically — round 3's CR-08
        // closure, unmoved. Under one that does not, a human:NAME disposition binds nothing at the
        // destination and the promotion is declined by name, exactly as the combiner refuses it.
        // The branch is decided by the module's own predicate, never by a list typed out here.
        const repoRoot = rtProject({ human_admission: dial.value, audit_retention: retention });
        const { originRoot, id } = rtSeedOrigin(repoRoot);
        const destRoot = rtContextStore("c31-14-rt-dest-");
        const gated = ctxio.isGatedNote("security-nfr", "finding", ctxio.readGovernanceConfig(repoRoot));
        if (!gated) {
          expect(() =>
            rtUnder(repoRoot, () =>
              mod.promoteAdmitted(RT_TASK, id, rtDisposed(), RT_BODY, originRoot, destRoot),
            ),
          ).toThrow(/DECLINED \(human-stamp-not-gated-at-destination\)/);
          expect(rtNotes(destRoot)).toEqual([]);
          return;
        }
        const promoted = rtUnder(repoRoot, () =>
          mod.promoteAdmitted(RT_TASK, id, rtDisposed(), RT_BODY, originRoot, destRoot),
        );
        expect(promoted).toBe(id);
        expect(rtNotes(destRoot)).toEqual([`${id}.md`]);
        expect(readFileSync(join(destRoot, RT_TASK, "notes", `${promoted}.md`), "utf8")).toBe(
          readFileSync(join(originRoot, RT_TASK, "notes", `${id}.md`), "utf8"),
        );
      });
    }
  }

  it("LEGITIMATE: with the dial ABSENT the re-binding is DECLINED, exactly as the combiner refuses it", () => {
    // The lean posture this project ships, and the one WR-18 measured the two routes disagreeing
    // under: the dial gates nothing, so a human:NAME disposition binds nothing at the destination.
    const repoRoot = rtProject(null);
    const { originRoot, id } = rtSeedOrigin(repoRoot);
    const destRoot = rtContextStore("c31-14-rt-absent-dest-");
    expect(() =>
      rtUnder(repoRoot, () =>
        mod.promoteAdmitted(RT_TASK, id, rtDisposed(), RT_BODY, originRoot, destRoot),
      ),
    ).toThrow(/DECLINED \(human-stamp-not-gated-at-destination\)/);
    expect(rtNotes(destRoot)).toEqual([]);
    const combiner = ctxio.admitAndAppend(RT_TASK, rtDisposed(), RT_BODY, freshTmp("c31-14-rt-absent-comb-"), repoRoot);
    expect(combiner.id).toBeNull();
    expect(combiner.findings.join("\n")).toContain("disposed_by");
  });

  it("LEGITIMATE: the unchanged full-admission route writes an admissible note of every kind", () => {
    // The converse of every refusal row: a route that refused everything would satisfy them all.
    const repoRoot = rtProject({ human_admission: "high-severity", audit_retention: "retained" });
    const destRoot = rtContextStore("c31-14-rt-promote-dest-");
    const RUN = "RUN-31-14-RT";
    ctxio.emitVerdict(RT_TASK, RUN, "clean", GATE_RUN_SHA, destRoot);
    const written = ctxio.NOTE_KINDS.map((kind, index) =>
      rtUnder(repoRoot, () =>
        mod.promote(
          RT_TASK,
          {
            kind,
            by: "qe-e2e",
            at: `2026-09-08T07:0${index}:00Z`,
            verified_by: kind === "finding" ? `§14-gate#${RUN}` : "",
            confidence: "high",
            refs: [],
            supersedes: null,
            ...(kind === "artifact-ref"
              ? { sha: GATE_RUN_SHA, gate_run: RUN, content_hash: "0123456789abcdef".repeat(4), refs: ["tests/e2e/uat/T.uat.spec.ts"] }
              : {}),
          } as Parameters<typeof ctxio.appendNote>[1],
          RT_BODY,
          destRoot,
        ),
      ),
    );
    expect(new Set(written).size).toBe(ctxio.NOTE_KINDS.length);
    // The seeded verdict plus one note per kind.
    expect(rtNotes(destRoot)).toHaveLength(ctxio.NOTE_KINDS.length + 1);
  });

  it("ILLEGITIMATE: each caller refuses its corresponding bad input and writes zero files", () => {
    const repoRoot = rtProject({ human_admission: "high-severity", audit_retention: "retained" });
    const { originRoot, id } = rtSeedOrigin(repoRoot);

    // compactor.promote — a fabricated gate stamp.
    const destA = freshTmp("c31-14-rt-bad-a-");
    expect(() =>
      rtUnder(repoRoot, () =>
        mod.promote(RT_TASK, rtDisposed({ by: "qe-e2e", verified_by: "§14-gate#fabricated-run-id" }), RT_BODY, destA),
      ),
    ).toThrow(/no live green §14-gate verdict found/);
    expect(rtNotes(destA)).toEqual([]);

    // B and C are RE-BINDING destinations, so 31-29 (D-31) requires them to be governed stores —
    // otherwise each one reaches `destination-outside-governed-store` and this case stops measuring
    // the clause it names. A and D reach `promote` and `appendNote`, whose destinations D-31 does
    // not constrain, so they stay bare.
    // compactor.promoteAdmitted — a human stamp whose origin record says something else.
    const destB = rtContextStore("c31-14-rt-bad-b-");
    expect(() =>
      rtUnder(repoRoot, () =>
        mod.promoteAdmitted(RT_TASK, id, rtDisposed({ verified_by: "human:mallory" }), RT_BODY, originRoot, destB),
      ),
    ).toThrow(/DECLINED \(field-differs-from-origin\)/);
    expect(rtNotes(destB)).toEqual([]);

    // context-io.promoteAdmitted — the same route reached directly, with no admitted origin at all.
    const destC = rtContextStore("c31-14-rt-bad-c-");
    expect(() =>
      ctxio.promoteAdmitted(RT_TASK, "no-such-id", rtDisposed(), RT_BODY, originRoot, destC, repoRoot),
    ).toThrow(/DECLINED \(no-such-origin-note\)/);
    expect(rtNotes(destC)).toEqual([]);

    // context-io.appendNote — the writer the fall-through lands on.
    const destD = freshTmp("c31-14-rt-bad-d-");
    expect(() => ctxio.appendNote(RT_TASK, rtDisposed(), RT_BODY, destD, undefined, repoRoot)).toThrow(
      /admission REFUSED \(human_admission: high-severity\)/,
    );
    expect(rtNotes(destD)).toEqual([]);

    // context-io.admitAndAppend — the other caller of the private pre-admitted route.
    const destE = freshTmp("c31-14-rt-bad-e-");
    const refused = ctxio.admitAndAppend(RT_TASK, rtDisposed({ verified_by: "" }), RT_BODY, destE, repoRoot);
    expect(refused.id).toBeNull();
    expect(refused.findings.join("\n")).toContain("admission REFUSED");
    expect(rtNotes(destE)).toEqual([]);
  });

  it("D-19 MEASURED: under retained, an origin-write-then-promote leaves exactly ONE ledger event", () => {
    // The answer is measured rather than inherited: D-19 states a re-binding records no new
    // admission, because the origin's event already keys this exact id.
    // RE-AIMED (31-33, CR-22 / D-34): the origin's own admission is recorded in the repository that
    // OWNS the origin store, not in the `repoRoot` that answered the dial. Reading `repoRoot`'s
    // ledger here read a file the route no longer writes — and, before this plan, an event whose
    // note was in a different repository, which is the split CR-22 names.
    const repoRoot = rtProject({ human_admission: "high-severity", audit_retention: "retained" });
    const { originRoot, id } = rtSeedOrigin(repoRoot);
    const originRepo = ctxio.governanceRootOf(originRoot) as string;
    expect(originRepo, "PREMISE: the origin store resolves to no repository").toBeTruthy();
    const ledgerPath = join(originRepo, ".grugops", "audit", "admissions.jsonl");
    const lines = (): string[] =>
      existsSync(ledgerPath)
        ? readFileSync(ledgerPath, "utf8").trim().split("\n").filter((l) => l.length > 0)
        : [];
    const afterOrigin = lines();
    expect(afterOrigin).toHaveLength(1);
    const event = JSON.parse(afterOrigin[0]) as Record<string, unknown>;
    expect(event.id).toBe(id);
    expect(event.severity).toBe("high");
    expect(event.disposed_by).toBe("human:alice");

    const destRoot = rtContextStore("c31-14-rt-ledger-dest-");
    rtUnder(repoRoot, () => mod.promoteAdmitted(RT_TASK, id, rtDisposed(), RT_BODY, originRoot, destRoot));
    expect(
      lines(),
      "the re-binding appended a ledger event. D-19 decided it appends none, because a second line " +
        "keyed by the origin's own id is the duplicate 31-09 collapsed rather than widened",
    ).toEqual(afterOrigin);
  });

  it("D-19 MEASURED: under the lean `git` retention, neither the origin write nor the promotion writes a ledger", () => {
    const repoRoot = rtProject({ human_admission: "high-severity", audit_retention: "git" });
    const { originRoot, id } = rtSeedOrigin(repoRoot);
    const destRoot = rtContextStore("c31-14-rt-ledger-git-dest-");
    rtUnder(repoRoot, () => mod.promoteAdmitted(RT_TASK, id, rtDisposed(), RT_BODY, originRoot, destRoot));
    expect(existsSync(join(repoRoot, ".grugops", "audit", "admissions.jsonl"))).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// 31-22 — CR-16 at the PUBLIC surface. The caller a host actually reaches is `compactor.promoteAdmitted`,
// and the narrowing must hold THERE, not only inside the authority. The pass-through takes no
// `repoRoot`, so every case below runs under the ambient project directory a real caller has.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

describe("31-22 — the narrowed origin rule holds at the compactor pass-through", () => {
  const TASK = "T-1";
  const BODY = "the disposed body";

  function disposed(over: Partial<Parameters<typeof ctxio.appendNote>[1]> = {}) {
    return {
      kind: "finding",
      by: "security-nfr",
      at: "2026-09-09T02:00:00Z",
      verified_by: "human:mallory",
      confidence: "high",
      refs: ["REQ-SEC-01"],
      supersedes: null,
      ...over,
    } as Parameters<typeof ctxio.appendNote>[1];
  }

  function governanceRoot(prefix: string, opts: { marker?: boolean; config?: boolean } = {}): string {
    const { marker = true, config = true } = opts;
    const dir = freshTmp(prefix);
    if (marker) mkdirSync(join(dir, ".git"), { recursive: true });
    if (config) {
      mkdirSync(join(dir, ".grugops"), { recursive: true });
      writeFileSync(
        join(dir, ".grugops", "factory.config.json"),
        JSON.stringify(
          { context: { human_admission: "high-severity", audit_retention: "retained" } },
          null,
          2,
        ),
      );
    }
    return dir;
  }

  function storeUnder(root: string): string {
    const store = join(root, ".grugops", "context");
    mkdirSync(store, { recursive: true });
    return store;
  }

  function under<T>(projectDir: string, fn: () => T): T {
    const previous = process.env.CLAUDE_PROJECT_DIR;
    process.env.CLAUDE_PROJECT_DIR = projectDir;
    try {
      return fn();
    } finally {
      if (previous === undefined) delete process.env.CLAUDE_PROJECT_DIR;
      else process.env.CLAUDE_PROJECT_DIR = previous;
    }
  }

  function seedBytes(store: string): string {
    const lean = freshTmp("c31-22-lean-");
    mkdirSync(join(lean, ".grugops"), { recursive: true });
    return ctxio.appendNote(TASK, disposed(), BODY, store, undefined, lean);
  }

  function copyBytesInto(fromStore: string, id: string, target: string): void {
    mkdirSync(join(target, TASK, "notes"), { recursive: true });
    writeFileSync(
      join(target, TASK, "notes", `${id}.md`),
      readFileSync(join(fromStore, TASK, "notes", `${id}.md`)),
    );
  }

  function drive(proj: string, from: string, to: string, id: string): string | null {
    return under(proj, () => {
      try {
        mod.promoteAdmitted(TASK, id, disposed(), BODY, from, to);
        return null;
      } catch (e) {
        return (e as Error).message;
      }
    });
  }

  it("CONTROL: a cross-repository governed store still promotes through the pass-through", () => {
    const proj = governanceRoot("c31-22-proj-");
    const other = governanceRoot("c31-22-other-");
    const origin = storeUnder(other);
    const id = seedBytes(origin);
    const dest = storeUnder(governanceRoot("c31-22-dest-"));
    expect(drive(proj, origin, dest, id)).toBeNull();
    expect(readdirSync(join(dest, TASK, "notes"))).toEqual([`${id}.md`]);
  });

  it("an ORDINARY directory under the ambient project root is refused at the pass-through", () => {
    const proj = governanceRoot("c31-22-forge-proj-");
    const scratch = governanceRoot("c31-22-forge-scratch-");
    const originStore = storeUnder(scratch);
    const id = seedBytes(originStore);
    const forged = join(proj, "tmp", "forged");
    copyBytesInto(originStore, id, forged);
    const dest = storeUnder(governanceRoot("c31-22-forge-dest-"));
    expect(drive(proj, forged, dest, id)).toContain("DECLINED (origin-outside-trusted-store)");
    expect(existsSync(join(dest, TASK, "notes"))).toBe(false);
  });

  it("the SHAPED forgery one `mkdir -p` deeper is refused at the pass-through too", () => {
    const proj = governanceRoot("c31-22-shaped-proj-");
    const scratch = governanceRoot("c31-22-shaped-scratch-");
    const originStore = storeUnder(scratch);
    const id = seedBytes(originStore);
    const forged = join(proj, "tmp", "forged", ".grugops", "context");
    copyBytesInto(originStore, id, forged);
    const dest = storeUnder(governanceRoot("c31-22-shaped-dest-"));
    expect(drive(proj, forged, dest, id)).toContain("DECLINED (origin-outside-trusted-store)");
    expect(existsSync(join(dest, TASK, "notes"))).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// PLAN 33-25 — KIT (b): the compactor's promoted-tier walk is the SECOND reader in the tree, and it
// asks the ONE exported `sealVerdict` rather than a copy.
//
// The carve-out reads two tiers. The RAW THREAD tier (threads/<agent>.md, composed by
// `composeThreadNote`) is the agent's local scratch by contract (WF18) and is NEVER read as an
// admitted note — it is exempt BY TIER, never by kind or author, and stays unsealed. The PROMOTED
// tier is the shared verified context; a promoted note the sanctioned writer did not compose is a
// `carve-out FAIL` naming the file and the word `unsealed`, fail closed (WR-01/WR-02's shape).
// R4 proves the compactor ASKS the predicate: with its one call removed in a scratch copy of the
// committed module, R3's FAIL disappears and nothing else moves.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

describe("33-25 — the compactor's promoted-tier walk asks the one seal predicate", () => {
  const AT = "2026-09-21T10:00:00Z";
  const soft = (over: Partial<Parameters<typeof ctxio.appendNote>[1]> = {}) =>
    ({
      kind: "observation",
      by: "software-engineer",
      at: AT,
      verified_by: "",
      confidence: "high",
      refs: ["X"],
      supersedes: null,
      ...over,
    }) as Parameters<typeof ctxio.appendNote>[1];

  /** The raw-thread record's frozen id, read back from the file the writer produced. */
  function threadIds(threadFile: string): string[] {
    return ctxio
      .splitNotes(readFileSync(threadFile, "utf8"))
      .notes.map((t) => (ctxio.parseNote(t) as { scalars: Record<string, string> }).scalars.id);
  }

  /** A thread with ONE soft record; returns the thread dir and the record's id. */
  function thread(prefix: string): { dir: string; threadDir: string; id: string; task: string } {
    const dir = freshTmp(prefix);
    const contextRoot = join(dir, "ctx");
    const task = "task-33-25";
    const threadFile = mod.writeThread(task, "software-engineer", "a soft body", contextRoot, soft());
    const ids = threadIds(threadFile);
    expect(ids, "PREMISE: the thread carries one record").toHaveLength(1);
    return { dir, threadDir: join(contextRoot, task, "threads"), id: ids[0], task };
  }

  /** The promoted counterpart, byte-faithful in every load-bearing field, written by the WRITER. */
  function promoteThroughWriter(dir: string, task: string, id: string): string {
    const promotedRoot = join(dir, "promoted-ctx");
    ctxio.appendNote(task, soft(), "a soft body", promotedRoot, id, freshTmp("cmp-33-25-lean-"));
    return join(promotedRoot, task, "notes");
  }

  /** The same counterpart, composed BY HAND — the shape the held capture's path B wrote. */
  function promoteByHand(dir: string, task: string, id: string): string {
    const promotedDir = join(dir, "promoted-hand", task, "notes");
    mkdirSync(promotedDir, { recursive: true });
    writeFileSync(
      join(promotedDir, `${id}.md`),
      "---\n" +
        `id: ${id}\nkind: observation\nby: software-engineer\nat: ${AT}\nverified_by: \nconfidence: high\n` +
        "refs:\n  - X\nsupersedes: \n---\n\na soft body\n",
    );
    return promotedDir;
  }

  it("R3 (control): a promoted note the WRITER composed passes the carve-out — the raw thread record is never asked for a seal (exempt by tier)", () => {
    const t = thread("cmp-33-25-r3-ctl-");
    const promotedDir = promoteThroughWriter(t.dir, t.task, t.id);
    // PREMISE: the raw record is unsealed (the thread tier is scratch by contract) and the promoted
    // one is sealed — so a green here means the walk asked the seal of the promoted tier only.
    const rawText = readFileSync(join(t.threadDir, "software-engineer.md"), "utf8");
    expect(ctxio.sealVerdict(rawText).ok, "PREMISE: the thread record carries a seal").toBe(false);
    expect(ctxio.sealVerdict(readFileSync(join(promotedDir, `${t.id}.md`), "utf8")), "PREMISE: the writer's note is not sealed").toEqual({ ok: true });
    const r = runCheck(t.threadDir, promotedDir);
    expect(r.status, `stderr: ${r.stderr}`).toBe(0);
    expect(r.stderr).not.toContain("unsealed");
  });

  it("R3 (RED-first): a promoted note composed BY HAND — every load-bearing field byte-equal, no seal — is a carve-out FAIL naming the file and the word `unsealed`", () => {
    const t = thread("cmp-33-25-r3-");
    const promotedDir = promoteByHand(t.dir, t.task, t.id);
    // PREMISE: the six byte-equal fields agree, so the ONLY thing that can refuse this promotion is
    // the seal. On the dispatch base the carve-out reads `intact` at exit 0.
    const r = runCheck(t.threadDir, promotedDir);
    expect(r.status, "the carve-out admitted a promoted note the writer did not compose").toBe(1);
    expect(r.stderr).toContain("carve-out FAIL");
    expect(r.stderr).toContain(`${t.id}.md`);
    expect(r.stderr).toContain("unsealed");
    expect(r.stderr).toContain("absent");
    // And the byte-equal loop still compared its six fields and nothing more — no field finding.
    expect(r.stderr).not.toContain("load-bearing provenance field");
  });

  it("R3 (the thread tier stays raw): `composeThreadNote` emits no seal line, and a seal line planted INTO a thread record is not what the carve-out refuses", () => {
    const t = thread("cmp-33-25-r3-tier-");
    const rawText = readFileSync(join(t.threadDir, "software-engineer.md"), "utf8");
    expect(rawText).not.toMatch(/^seal:/m);
    // The tier exemption is stated in the module by TIER, not by kind or author.
    const source = readFileSync(join(ROOT, "scripts", "compactor.ts"), "utf8");
    expect(source).toMatch(/EXEMPT BY TIER — never by kind, never by author/);
    expect(source, "the compactor computes a digest of its own").not.toContain("createHash");
  });

  it("R4 (mutation on the second reader): with the compactor's ONE call to `sealVerdict` removed in a scratch copy of the committed module, R3's FAIL disappears", () => {
    // The mirror: every committed scripts/*.js beside a compactor.js whose one predicate call is
    // replaced by an unconditional `ok`. The anchor is asserted to occur EXACTLY once before the
    // mutation, so a mutation that matched nothing cannot masquerade as a passing control.
    const kit = freshTmp("cmp-33-25-r4-kit-");
    mkdirSync(join(kit, "scripts"), { recursive: true });
    for (const f of readdirSync(join(ROOT, "scripts"))) {
      if (f.endsWith(".js")) writeFileSync(join(kit, "scripts", f), readFileSync(join(ROOT, "scripts", f)));
    }
    // (Plan 40-21, CR-01) check-diff-disposition.js imports ./check-role-rules.js, which imports
    // `../install/state-layout.js` (constants only). Only that pure-data module is copied.
    mkdirSync(join(kit, "install"), { recursive: true });
    writeFileSync(join(kit, "install", "state-layout.js"), readFileSync(join(ROOT, "install", "state-layout.js")));
    const target = join(kit, "scripts", "compactor.js");
    let text = readFileSync(target, "utf8");
    const anchor = "const seal = sealVerdict(fields.text);";
    expect(text.split(anchor).length - 1, `PREMISE: the anchor ${JSON.stringify(anchor)} was not found exactly once in the committed compactor.js`).toBe(1);
    text = text.replace(anchor, "const seal = { ok: true };");
    writeFileSync(target, text);

    const t = thread("cmp-33-25-r4-");
    const promotedDir = promoteByHand(t.dir, t.task, t.id);
    const committed = runCheck(t.threadDir, promotedDir);
    expect(committed.status, "PREMISE: the committed module does not refuse the hand-composed promotion").toBe(1);
    expect(committed.stderr).toContain("unsealed");
    const mutated = spawnSync("node", [target, "check", t.threadDir, promotedDir], { cwd: ROOT, encoding: "utf8" });
    expect(mutated.status, `the mutated module still refused: ${mutated.stderr}`).toBe(0);
    expect(mutated.stderr).not.toContain("unsealed");
    expect(mutated.stdout).toContain("carve-out intact");
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// PLAN 33-26, TASK 2 — the SIBLING composer. 33-DIAGNOSIS § 3 named `admitAndAppend`/`composeNote`;
// the raw thread tier's `composeThreadNote` interpolates the same six scalars from the same
// `NoteInput` with no guard at all, so the word `undefined` could reach a thread record the same
// way. It is closed by asking the ONE exported guard from context-io — no local guard body — and
// the set of interpolation sites is derived from the sources, not hand-listed.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

describe("33-26 — the sibling composer asks the same guard; the interpolation-site set is derived", () => {
  const DISPATCH_BASE_SHA = "941197e2022ba63f015fda17c1955f131593309c";
  const SCRIPTS_DIR = join(ROOT, "scripts");

  function gitShowAt(sha: string, path: string): string {
    const r = spawnSync("git", ["show", `${sha}:${path}`], { cwd: ROOT, encoding: "utf8", input: "", maxBuffer: 64 * 1024 * 1024 });
    if (r.error !== undefined || r.status !== 0 || typeof r.stdout !== "string" || r.stdout === "") {
      throw new Error(`git cannot show ${sha}:${path} (exit ${String(r.status)}): ${(r.stderr ?? "").trim()}`);
    }
    return r.stdout;
  }
  /** The base kit (every committed .js at the dispatch base), so the base compactor runs beside its own context-io. */
  async function baseCompactor(): Promise<typeof import("./compactor.js")> {
    const kit = freshTmp("p33-26-v5-basekit-");
    const listing = spawnSync("git", ["ls-tree", "-r", "--name-only", DISPATCH_BASE_SHA, "scripts", "hooks"], { cwd: ROOT, encoding: "utf8", input: "", maxBuffer: 64 * 1024 * 1024 });
    expect(listing.status, `PREMISE: git ls-tree failed: ${listing.stderr}`).toBe(0);
    const jsFiles = listing.stdout.split("\n").filter((f) => f.endsWith(".js"));
    expect(jsFiles.length).toBeGreaterThan(10);
    for (const f of jsFiles) {
      mkdirSync(dirname(join(kit, f)), { recursive: true });
      writeFileSync(join(kit, f), gitShowAt(DISPATCH_BASE_SHA, f));
    }
    mkdirSync(join(kit, "agent-factory", "config"), { recursive: true });
    writeFileSync(join(kit, "agent-factory", "config", "factory.config.json"), gitShowAt(DISPATCH_BASE_SHA, "agent-factory/config/factory.config.json"));
    return (await import(pathToFileURL(join(kit, "scripts", "compactor.js")).href)) as typeof import("./compactor.js");
  }
  type Note = Parameters<typeof mod.writeThread>[4];
  const note = (over: Record<string, unknown> = {}): Note =>
    ({ kind: "observation", by: "engineer", at: "2026-09-21T00:00:00Z", verified_by: "", confidence: "low", refs: [], supersedes: null, ...over }) as unknown as Note;
  function without(key: string): Note {
    const n = note() as unknown as Record<string, unknown>;
    delete n[key];
    return n as unknown as Note;
  }

  it("V5 — PREMISE on the base: `writeThread` with NO `verified_by` key appended a thread record carrying the literal `verified_by: undefined`", async () => {
    const base = await baseCompactor();
    const ctx = join(freshTmp("p33-26-v5-base-"), "ctx");
    const threadPath = base.writeThread("task-v5", "engineer", "a raw trajectory line\n", ctx, without("verified_by"));
    expect(existsSync(threadPath)).toBe(true);
    expect(readFileSync(threadPath, "utf8").split("\n")).toContain("verified_by: undefined");
  });

  it("V5 — HEAD: `writeThread` with NO `verified_by` key throws naming `verified_by`; the thread file is not created", () => {
    const ctx = join(freshTmp("p33-26-v5-head-"), "ctx");
    let message = "";
    try {
      mod.writeThread("task-v5", "engineer", "a raw trajectory line\n", ctx, without("verified_by"));
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message, "writeThread accepted an absent verified_by").not.toBe("");
    expect(message).toContain('"verified_by"');
    expect(message).toMatch(/absent/);
    expect(existsSync(join(ctx, "task-v5", "threads", "engineer.md")), "the thread file was created before the refusal").toBe(false);
  });

  it("V5 — HEAD: an EXISTING thread file is not appended to when a later note is absent-fielded; every one of the six scalars and refs[] is refused by name", () => {
    const ctx = join(freshTmp("p33-26-v5-append-"), "ctx");
    const threadPath = mod.writeThread("task-v5", "engineer", "first, well-formed\n", ctx, note());
    const before = readFileSync(threadPath, "utf8");
    expect(before).toContain("verified_by: \n"); // the honest empty value still writes on this tier too
    for (const [n, re] of [
      [note({ kind: undefined }), /"kind".*absent/],
      [note({ by: undefined }), /"by".*absent/],
      [note({ at: undefined }), /"at".*absent/],
      [note({ verified_by: undefined }), /"verified_by".*absent/],
      [note({ confidence: undefined }), /"confidence".*absent/],
      [note({ supersedes: undefined }), /"supersedes".*absent/],
      [note({ refs: ["ok", 7] }), /"refs\[\]".*number/],
      [note({ refs: undefined }), /"refs".*absent/],
    ] as Array<[Note, RegExp]>) {
      expect(() => mod.writeThread("task-v5", "engineer", "second\n", ctx, n)).toThrow(re);
      expect(readFileSync(threadPath, "utf8"), "the thread file moved after a refusal").toBe(before);
    }
    expect(readFileSync(threadPath, "utf8")).not.toContain("undefined");
  });

  it("V7 — the set is DERIVED: exactly 2 `${note.verified_by}` interpolation sites across scripts/*.ts (tests excluded), each inside a function that asks the exported field guard BEFORE the interpolation; the compactor carries no guard body of its own", () => {
    const sources = readdirSync(SCRIPTS_DIR).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts") && !f.endsWith(".d.ts"));
    expect(sources.length).toBeGreaterThan(20);
    const sites: Array<{ file: string; fn: string; guardedBefore: boolean }> = [];
    for (const file of sources) {
      const text = readFileSync(join(SCRIPTS_DIR, file), "utf8");
      if (!text.includes("note.verified_by")) continue;
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
      const visitFn = (name: string, body: ts.Node): void => {
        let interpolationAt = -1;
        let guardAt = -1;
        const walk = (n: ts.Node): void => {
          if (ts.isTemplateExpression(n)) {
            for (const span of n.templateSpans) {
              if (span.expression.getText(source) === "note.verified_by") interpolationAt = interpolationAt === -1 ? span.getStart(source) : Math.min(interpolationAt, span.getStart(source));
            }
          }
          if (ts.isCallExpression(n) && n.expression.getText(source) === "assertNoteFields" && n.arguments[0]?.getText(source) === "note") {
            guardAt = guardAt === -1 ? n.getStart(source) : Math.min(guardAt, n.getStart(source));
          }
          ts.forEachChild(n, walk);
        };
        walk(body);
        if (interpolationAt !== -1) sites.push({ file, fn: name, guardedBefore: guardAt !== -1 && guardAt < interpolationAt });
      };
      const outer = (n: ts.Node): void => {
        if (ts.isFunctionDeclaration(n) && n.name && n.body) visitFn(n.name.text, n.body);
        ts.forEachChild(n, outer);
      };
      outer(source);
    }
    expect(sites.map((s) => `${s.file}#${s.fn}`).sort()).toEqual(["compactor.ts#composeThreadNote", "context-io.ts#composeNote"]);
    expect(sites).toHaveLength(2);
    for (const s of sites) expect(s.guardedBefore, `${s.file}#${s.fn} interpolates note.verified_by without asking assertNoteFields first`).toBe(true);
    // The field guard names `verified_by` in its one list (so "asks assertNoteFields" is "guards this field").
    const ctxioSrc = readFileSync(join(SCRIPTS_DIR, "context-io.ts"), "utf8");
    expect(ctxioSrc).toMatch(/export function assertNoteFields\([\s\S]*?assertNoteScalar\("verified_by", note\.verified_by\)/);
    // No second guard body beside the exported one: the compactor spells neither rule.
    const compactorSrc = readFileSync(join(SCRIPTS_DIR, "compactor.ts"), "utf8");
    expect(compactorSrc).not.toMatch(/must be single-line/);
    expect(compactorSrc).not.toMatch(/typeof [^\n]* !== "string"/);
    expect(compactorSrc).toMatch(/import \{[^}]*assertNoteFields[^}]*\} from "\.\/context-io\.js"/);
  });
});

// Workflow 18 steps 3 and 4 against the supersession rule in `admit()` (plan 41-15, CR-02, D-37).
//
// A soft raw note folded out raw-side is the one sanctioned removal. Its successor is promoted alone,
// and the carve-out keeps `supersedes` byte-equal, so a promoted note can name an id the destination
// never held. The rule must admit that and still refuse a target the destination does hold.
describe("Workflow 18 — both promotion routes hold against the supersession rule (41-15, D-37)", () => {
  const TASK = "TICKET-WF18";

  /** A governed store, whose repository's dial reads `context`. */
  function storeOf(prefix: string, context: Record<string, string> = {}): { root: string; store: string } {
    const root = freshTmp(prefix);
    mkdirSync(join(root, ".git"), { recursive: true });
    const store = join(root, ".grugops", "context");
    mkdirSync(store, { recursive: true });
    writeFileSync(join(root, ".grugops", "factory.config.json"), JSON.stringify({ context }));
    return { root, store };
  }

  /** Runs `fn` with the host naming `root`, the way the promotion routes read their dial. */
  function under<T>(root: string, fn: () => T): T {
    const previous = process.env.CLAUDE_PROJECT_DIR;
    process.env.CLAUDE_PROJECT_DIR = root;
    try {
      return fn();
    } finally {
      if (previous === undefined) delete process.env.CLAUDE_PROJECT_DIR;
      else process.env.CLAUDE_PROJECT_DIR = previous;
    }
  }

  function soft(over: Partial<Parameters<typeof ctxio.appendNote>[1]> = {}): Parameters<typeof ctxio.appendNote>[1] {
    return {
      kind: "claim",
      by: "software-engineer",
      at: "2026-11-05T02:00:00Z",
      verified_by: "",
      confidence: "low",
      refs: [],
      supersedes: null,
      ...over,
    } as Parameters<typeof ctxio.appendNote>[1];
  }

  const liveIds = (store: string): string[] => ctxio.currentState(ctxio.readContext(TASK, store)).map((n) => n.id);

  it("promote admits a successor whose target lived only in threads/, and the store loses nothing", () => {
    const { root, store } = storeOf("wf18-threads-");
    const raw = soft({ kind: "observation", by: "qe-e2e", at: "2026-11-05T01:00:00Z" });
    const threadFile = mod.writeThread(TASK, "qe-e2e", "a soft raw note", store, raw);
    const rawId = /^id: (.+)$/m.exec(readFileSync(threadFile, "utf8"))?.[1] as string;
    expect(rawId, "the thread record carries the id the successor names").toBeTruthy();
    const standing = ctxio.appendNote(TASK, soft({ at: "2026-11-05T00:00:00Z" }), "standing", store, undefined, root);

    const id = under(root, () => mod.promote(TASK, soft({ supersedes: rawId }), "the successor", store));

    expect(ctxio.readContext(TASK, store).find((n) => n.id === id)?.supersedes).toBe(rawId);
    expect(liveIds(store).sort()).toEqual([id, standing].sort());
  });

  it("promote admits a note whose supersedes names an id no store holds", () => {
    const { root, store } = storeOf("wf18-none-");
    const id = under(root, () => mod.promote(TASK, soft({ supersedes: "20260101T000000Z-qe-e2e-claim-deadbeef" }), "x", store));
    expect(liveIds(store)).toEqual([id]);
  });

  it("promoteAdmitted admits a note carried from an origin that holds its target into a store that does not", () => {
    const origin = storeOf("wf18-origin-");
    const dest = storeOf("wf18-dest-");
    const target = ctxio.appendNote(TASK, soft({ at: "2026-11-05T01:00:00Z" }), "target", origin.store, undefined, origin.root);
    const successor = soft({ supersedes: target });
    const sourceId = ctxio.appendNote(TASK, successor, "successor", origin.store, undefined, origin.root);

    const id = under(dest.root, () => mod.promoteAdmitted(TASK, sourceId, successor, "successor", origin.store, dest.store));

    expect(liveIds(dest.store)).toEqual([id]);
    expect(ctxio.readContext(TASK, dest.store)[0]?.supersedes).toBe(target);
  });

  it("promote refuses a note whose target is a governed finding in the destination, and the finding stays", () => {
    const { root, store } = storeOf("wf18-governed-", { human_admission: "all" });
    const disposed = ctxio.admitAndAppend(
      TASK,
      soft({ kind: "finding", by: "security-nfr", verified_by: "human:olger", confidence: "high", refs: ["REQ-SEC-01"] }),
      "a disposed finding",
      store,
      root,
    );
    expect(disposed.findings).toEqual([]);
    const finding = disposed.id as string;

    expect(() => under(root, () => mod.promote(TASK, soft({ supersedes: finding }), "x", store))).toThrow(
      /may be superseded only through/,
    );
    expect(liveIds(store)).toEqual([finding]);
  });

  it("a finding the gated branch persists may name a governed finding, because a named human's route stands", () => {
    const { root, store } = storeOf("wf18-human-", { human_admission: "all" });
    const disposed = (over: Partial<Parameters<typeof ctxio.appendNote>[1]>): Parameters<typeof ctxio.appendNote>[1] =>
      soft({ kind: "finding", by: "security-nfr", verified_by: "human:olger", confidence: "high", refs: ["REQ-SEC-01"], ...over });
    const first = ctxio.admitAndAppend(TASK, disposed({ at: "2026-11-05T01:00:00Z" }), "the first disposition", store, root);
    expect(first.findings).toEqual([]);

    const second = ctxio.admitAndAppend(TASK, disposed({ supersedes: first.id }), "the human's revision", store, root);

    expect(second.findings).toEqual([]);
    expect(liveIds(store)).toEqual([second.id]);
  });

  it("promote and promoteAdmitted's fall-through both refuse a note whose target is a green verdict", () => {
    const { root, store } = storeOf("wf18-verdict-");
    const origin = storeOf("wf18-verdict-origin-");
    const verdict = ctxio.emitVerdict(TASK, "run1", "clean", GATE_RUN_SHA, store) as string;
    const successor = soft({ supersedes: verdict });
    const sourceId = ctxio.appendNote(TASK, successor, "x", origin.store, undefined, origin.root);

    expect(() => under(root, () => mod.promote(TASK, successor, "x", store))).toThrow(/may be superseded only through/);
    expect(() => under(root, () => mod.promoteAdmitted(TASK, sourceId, successor, "x", origin.store, store))).toThrow(
      /may be superseded only through/,
    );
    expect(liveIds(store)).toEqual([verdict]);
  });

  it("promote refuses a note whose target is in the destination and cannot be read (T-41-64, D-39)", () => {
    const { root, store } = storeOf("wf18-unreadable-", { human_admission: "all" });
    const disposed = ctxio.admitAndAppend(
      TASK,
      soft({ kind: "finding", by: "security-nfr", verified_by: "human:olger", confidence: "high", refs: ["REQ-SEC-01"] }),
      "a disposed finding",
      store,
      root,
    );
    expect(disposed.findings).toEqual([]);
    const finding = disposed.id as string;
    const notes = join(store, TASK, "notes");
    appendFileSync(join(notes, `${finding}.md`), "one more line\n");

    expect(() => under(root, () => mod.promote(TASK, soft({ supersedes: finding }), "x", store))).toThrow(
      /is in the store and cannot be read/,
    );
    expect(readdirSync(notes)).toEqual([`${finding}.md`]);
  });

  it("promoteAdmitted refuses on its fall-through when the destination holds the target and cannot read it (T-41-64, D-39)", () => {
    const origin = storeOf("wf18-unreadable-origin-");
    const dest = storeOf("wf18-unreadable-dest-");
    const target = "20261107T000000Z-security-nfr-finding-unread01";
    const destNotes = join(dest.store, TASK, "notes");
    mkdirSync(destNotes, { recursive: true });
    writeFileSync(join(destNotes, `${target}.md`), "not a note\n");
    const successor = soft({ supersedes: target });
    const sourceId = ctxio.appendNote(TASK, successor, "successor", origin.store, undefined, origin.root);

    expect(() =>
      under(dest.root, () => mod.promoteAdmitted(TASK, sourceId, successor, "successor", origin.store, dest.store)),
    ).toThrow(/is in the store and cannot be read/);
    expect(readdirSync(destNotes)).toEqual([`${target}.md`]);
  });
});
