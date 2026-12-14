// check-public-docs-vocabulary.ts — Phase 28 AUDIT-02 drift guard (D-09).
//
// Asserts that the USER-VISIBLE public documents carry ZERO retired grugops vocabulary. Phase 24
// deleted the seventeen static handoff templates and the shared verified context replaced the
// relay; the prose describing that relay survived in the documents a reader actually meets first —
// the GitHub front page, the substrate, the worked examples, and the start-here guide the installer
// copies into every host repo.
//
//   node scripts/check-public-docs-vocabulary.js
// Exit 0 = every public document is free of retired vocabulary; exit 1 = at least one FAIL.
//
// Strictly READ-ONLY. Node stdlib ONLY — node:fs + node:path. Zero npm dependencies.
//
// Findings are written to stdout in CLEAR PROFESSIONAL VOICE (CLAUDE.md hard rule — this is a
// quality/trace surface, never caveman voice).
//
// ---------------------------------------------------------------------------------------------
// THREE FACTS A LATER EDITOR NEEDS.
//
// 1. THIS IS THE THIRD CONSUMER OF scripts/dead-vocabulary.ts, NOT A FOURTH LIST. check-kit-refs
//    Assertion 2 takes the PATH form over the shipped kit; guard_adapter_body in
//    check-foundation-guards.ts takes the PROSE forms over the adapter bodies; this gate takes BOTH
//    over the public documents. Three genuinely different predicates over three different inputs,
//    ONE list (Phase 27 / D-24). This module declares NO retired-vocabulary literal of its own, and
//    it must never start: a second list is how the one list goes stale.
//
// 2. AGENTS.md IS DELIBERATELY DOUBLE-COVERED, AND THE OVERLAP IS STATED RATHER THAN ACCIDENTAL.
//    check-kit-refs's SCAN already greps AGENTS.md for the PATH form. This gate scans it again —
//    for the PROSE forms, which check-kit-refs never checks anywhere. The path-form overlap is the
//    price of deriving root membership from readdirSync instead of hand-listing four names, and it
//    is cheap: two gates agreeing on zero hits costs one extra read and removes a remembering step.
//    What this gate does NOT do is widen check-kit-refs's SCAN: ADDING THIS GATE IN PHASE 27 LEFT
//    THAT SET UNTOUCHED, and the Phase 27 D-08 "shipped kit + adapters + AGENTS.md, NEVER a
//    repo-wide grep" contract holds.
//
//    THE SENTENCE ABOVE IS SCOPED TO THIS GATE'S OWN CHANGE, DELIBERATELY AND AFTER A RULING. It
//    used to end with a bare present-tense assertion that SCAN itself had not changed — a STANDING
//    claim about that set rather than a statement about what Phase 27 did here. The superseded
//    wording is DESCRIBED rather than reproduced, so a grep for it over this tree returns nothing;
//    quoting a falsified claim beside its correction is how the false form survives its own fix.
//    Plan 29.1-17 then widened SCAN by one member (`agent-factory/config`, for the D6
//    disposition), and the standing reading became
//    false the day it landed. That executor disclosed the clause, declined to edit a file outside
//    its plan's declared scope, and asked for a ruling; round-3 verification listed it as gap 5 and
//    as its third human item, and `.planning/WINDOWS.md` row 79 logged it open. THE RULING, from the
//    user's orchestrator: it is in scope and it is corrected here. Only the falsified half moved —
//    the D-08 contract half is left alone because it is still true, since the widening added a
//    shipped-kit directory rather than a repo-wide grep.
//
//    A RECORD THAT NAMES ANOTHER MODULE'S CONSTANT MUST SAY WHICH TENSE IT IS IN. That is the
//    general lesson and the reason this correction is written out rather than applied silently: a
//    standing claim about a set this module does not own is green in the world where it is true and
//    green in the world where it is false, because nothing reads a comment.
//
// 3. THE D-24 RED TRANSCRIPT — this guard was watched FAILING against the real tree before a single
//    word of drift was fixed, because a guard that passes the moment it appears has never been
//    watched fail. Measured 2026-08-11 on the tree at HEAD, `node scripts/check-public-docs-vocabulary.js`:
//
//      retired literal                          hits  files named
//      ---------------------------------------  ----  -------------------------------------------
//      "agent-factory/handoffs/"  (path)          14  examples/01-greenfield-bootstrap.md 3,
//                                                     examples/02-brownfield-bootstrap.md 2,
//                                                     examples/03-ticket-to-pr.md 2,
//                                                     examples/04-sprint-cycle.md 5,
//                                                     examples/05-release-run.md 2
//      "handoff packet"           (prose)          4  README.md 1, CLAUDE.md 2,
//                                                     agent-factory/README.md 1
//      "the handoff is the only memory" (prose)    0  —
//      ---------------------------------------  ----  -------------------------------------------
//      TOTAL                                      18  across 8 of the 10 scanned documents
//
//      exit code 1 — 19 CHECK(S) FAILED (18 per-hit findings + 1 summary finding)
//
//    Plan 28-05 lands the rewrites that turn this green. A red build on this gate before that lands
//    is the ACCEPTANCE EVIDENCE for D-24, not a regression.
// ---------------------------------------------------------------------------------------------

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { isEntrypoint } from "./is-entry.js";
import { join, sep } from "node:path";
// Phase 33 / CAP-02, D-15: the ONE published-path normalizer. Every corpus member this module
// publishes passes through it once, at the point the member is formed (`corpusMember` below).
import { toPosixWith } from "./posix-path.js";
// Phase 27 (SPAWN-05 / D-24), extended by Phase 28 (AUDIT-02 / D-09): the retired-vocabulary
// literals are single-source. Both arrays are taken whole; neither is filtered, sliced, or
// re-declared here.
import {
  RETIRED_PATH_FORMS,
  RETIRED_PROSE_FORMS,
} from "./dead-vocabulary.js";
// The walk's WORK bound is taken from the ONE place this repository declares it rather than
// restated as a second 10000. kit-model's own comment records why a per-path cycle answer cannot
// bound a walk; the same argument applies to any directory a contributor can add files to.
import {
  MAX_WALK_ENTRIES,
  // (Plan 30-10, round 4, R6-6) The tree's ONE markdown-imitation predicate. F4's case axis and
  // R3-4's alias axis are one question; asking it here rather than restating half of it is what
  // stops a third corpus learning a third half.
  isCanonicalMarkdownName,
  imitatesMarkdownName,
} from "./kit-model.js";
// The generated guarantees page's path, taken from the module that DECLARES it. A second literal
// here would be two spellings of one path, and a rename would move only one of them — the exact
// set-literal drift this repository has already paid for twice. See the `guarantees` part below.
import { OUT as GUARANTEES_DOC } from "./generate-guarantees.js";
// (Plan 43-02, D-11, D-21, D-27) The shipped user docs, declared once in the installer's own
// source module. The `docs` part below reads it; this module writes no list of docs pages. This is
// a scripts/ -> install/kit-source.js edge; install/ imports nothing from scripts/.
import { SHIPPED_DOCS_ROOTS, shippedDocs } from "../install/kit-source.js";

// CHECK_ROOT override is load-bearing: the Vitest harness builds a hermetic mirror and points
// CHECK_ROOT at it, then spawns this committed .js against the mirror. When unset, resolve every
// path against the script-relative repo root (cwd does not matter).
const ROOT = process.env.CHECK_ROOT
  ? process.env.CHECK_ROOT
  : join(import.meta.dirname, "..");

const abs = (rel: string): string => join(ROOT, rel);
const readText = (rel: string): string => readFileSync(abs(rel), "utf8");

let FAILS = 0;
const pass = (m: string): void => {
  process.stdout.write(`  PASS  ${m}\n`);
};
const fail = (m: string): void => {
  process.stdout.write(`  FAIL  ${m}\n`);
  FAILS += 1;
};

// Exported accessor so a later aggregator can fold this gate's verdict without reaching for a
// shared global (the check-uat-oracles precedent).
export const publicDocsVocabularyFails = (): number => FAILS;

const MARKDOWN_EXT = ".md";
const EXAMPLES_DIR = "examples";

/**
 * ═════════════════════════════════════════════════════════════════════════════════════════════
 * THE EXTENSION IS A CANONICAL FORM, AND WHAT IMITATES IT IS REFUSED (plan 30-10 round 2, F4).
 *
 * Every corpus part filtered membership with `endsWith(MARKDOWN_EXT)`, which is case-SENSITIVE. A
 * root `PUBLIC.MD` is therefore not a member — and `PUBLIC_DOCS_SCAN_COUNT` is a two-sided pin over
 * the DERIVED count, so a document the derivation never admits does not move it. Measured on the
 * live worktree: a root `PUBLIC.MD` carrying live banned claims left BOTH language gates at exit 0
 * while the identical bytes in `README.md` are red. That is the recorded CHANGELOG.md defect's shape
 * — a public document outside the scan carrying live disproven claims — reached through the
 * extension test instead of through the exemption.
 *
 * ADMITTING `.MD` WOULD HAVE BEEN THE WRONG REPAIR. It grows the scan set, moves the pin, and
 * silently re-answers a different question than the one the pin was written about. So the canonical
 * extension stays the lower-case one and NOTHING new is admitted; an entry whose case-folded
 * extension is the canonical one while its bytes are not is pushed into the derivation-refusal
 * channel this module already owns, where `runAll()` reports it and exits non-zero.
 *
 * THE PREDICATE'S SCOPE IS ONE EXTENSION, CASE-FOLDED, AND NOTHING ELSE. A `.markdown`, a `.mdx` or
 * a `.txt` is a different file type, not an imitation of this one — refusing those would be the
 * widening this posture exists to avoid, and each has a case saying so.
 * ═════════════════════════════════════════════════════════════════════════════════════════════
 */
// (Plan 30-10, round 4, finding R6-6) THE PREDICATE MOVED TO THE ONE PLACE THAT OWNS IT.
// F4 folded the CASE axis here; R3-4 declared the ALIAS axis in scripts/kit-model.ts and taught it
// to the workflow corpus only. A root `PUBLIC.markdown` carrying live disproven claims was therefore
// neither a member, nor an imitation, nor a derivation refusal, nor counted by the two-sided scan
// pin — outside BOTH language gates, with the corpus size unchanged at 11. Both axes are one
// question and now have one answer, asked here rather than restated.
const isCanonicalMarkdown = isCanonicalMarkdownName;
const imitatesMarkdown = imitatesMarkdownName;

/** Record every imitation in `entries` as a named derivation refusal, and return the entries. */
function refuseMarkdownImitations(part: string, entries: readonly string[]): readonly string[] {
  for (const name of entries) {
    if (!imitatesMarkdown(name)) continue;
    DERIVATION_REFUSALS.push(
      `${part}: "${name}" spells markdown without being the canonical lower-case "${MARKDOWN_EXT}" ` +
        `extension, so it ` +
        `is a public document that no part derives and no cardinality pin can miss — the derived ` +
        `count never counted it. Rename it to the canonical lower-case "${MARKDOWN_EXT}" extension, ` +
        `or move it out of the public corpus`,
    );
  }
  return entries;
}
const KIT_README = "agent-factory/README.md";

// ---------------------------------------------------------------------------
// THE EXEMPTION, BY NAME, WITH ITS REASON AND ITS BOUND RECORDED.
//
// CHANGELOG.md is exempt. It is a Keep a Changelog 1.1.0 historical record, and the retired
// vocabulary inside it describes WHAT THE PROJECT USED TO SHIP — which is precisely what a
// changelog is for. Rewriting a changelog entry to describe an architecture that did not exist when
// that version shipped would be falsifying the record, not fixing drift.
//
// THE BOUND: the exemption forgoes THE RETIRED-VOCABULARY CHECK for this ONE named file, and that
// is the whole of what it does. It does not exempt any other root document. It does not exempt
// CHANGELOG.md from `check-banned-claims.ts`, which consumes `publicDocsCorpus()` — the
// PRE-exemption derivation below — and therefore DOES scan this file for conformance, token-economy
// and comprehension-benefit claims. Any future consumer must call the function whose NAME matches
// the question it is asking: `publicDocsCorpus()` for "which documents are public",
// `publicDocsScan()` for "which public documents does the retired-vocabulary check apply to".
//
// THIS PARAGRAPH ASSERTED THE OPPOSITE UNTIL ROUND 6, AND THE RECORD IS KEPT BECAUSE A CORRECTED
// PARAGRAPH WITH NO RECORD OF ITS CORRECTION TEACHES NOTHING. It read "it does not exempt
// CHANGELOG.md from any other gate" while `check-banned-claims.ts` imported `publicDocsScan()` and
// inherited this very subtraction — so the sentence was falsified by the import graph the day it
// was written. It was live-false with two occurrences: `CHANGELOG.md:30` carried `token economy`
// and `:68` carried `token-economy`, both members of that gate's `token-economy` group, both
// unscanned. A planted conformance claim in CHANGELOG.md exited 0 with the file never named, while
// the identical bytes in README.md exited 1 and were named twice.
//
// AND THE DISCRIMINATION IS HELD BY ASSERTIONS RATHER THAN BY THIS PARAGRAPH, which is the lesson
// the correction cost. A case in scripts/check-public-docs-vocabulary.test.ts plants the SAME string
// in CHANGELOG.md and in a second root document inside one mirror and asserts the vocabulary gate
// names the second and not the first; a second case there pins the corpus/scan relationship
// two-sided, so neither derivation can silently collapse into the other; and a case in
// scripts/check-banned-claims.test.ts plants a banned literal in CHANGELOG.md and asserts THAT gate
// names it at file:line:column. Prose cannot be false in a way a build notices. These can.
//
// THE FORBIDDEN ALTERNATIVE, NAMED SO IT IS NOT REDISCOVERED AS A GOOD IDEA: loosening the grep so
// this one file passes — matching only outside fenced blocks, only above some line number, only on
// whole words — would delete the check for every OTHER public document to accommodate one. If a
// second document ever earns an exemption, the answer is to widen THIS ARRAY with its reason,
// never to weaken the assertion.
//
// docs/initial/ and docs/design/ are exempt STRUCTURALLY, by never being members of the derived
// set: the derivation reaches root markdown files, examples/, one named kit document and one named
// GENERATED document, and nothing else under docs/. They carry the retired relay prose as
// design-history record for the same reason CHANGELOG.md does, and they are recorded here so their
// absence reads as a decision rather than as an oversight.
//
// THE ONE NAMED DOCUMENT UNDER docs/ IS `docs/GUARANTEES.md` (plan 30-07), and it is a member
// rather than an exemption. It is a PUBLIC document — the page stating which safety claims still
// hold on this repository — and it is GENERATED, so retired vocabulary reaching it would mean the
// generator is writing it. A brand-new public document born outside this gate is the shape of the
// CHANGELOG.md finding this header records one paragraph up; the deferral IS the defect, so the
// membership lands in the same plan that creates the document.
// ---------------------------------------------------------------------------
export const PUBLIC_DOCS_EXEMPT: readonly string[] = ["CHANGELOG.md"];

// Refusals raised while DERIVING the scan set (an unreadable root, a walk that blew its budget).
// They are collected rather than thrown because this is a GATE and not a library: kit-model throws
// on the same conditions because a truncated member set silently passes every downstream consumer,
// while a gate's own floor is to REPORT — the throw-versus-report split documented at
// scripts/kit-model.ts around the walk bound and its install/kit-source.ts twin.
const DERIVATION_REFUSALS: string[] = [];

// Recursively enumerate every file under a scan entry (a dir → walk; a file → itself). Directory
// entries are `.sort()`ed so two runs over the same tree are byte-identical. Missing entries are
// silently skipped (mirroring `grep -rn` on an absent path printing nothing); a part that derives
// nothing is caught by the per-part vacuity floor below, not here.
//
// The budget is ONE mutable tally threaded through the whole walk. It counts entries EXAMINED,
// before deciding whether to descend or collect, so the bound limits WORK directly and is
// independent of the tree's shape. Returning the members collected so far would be a silent
// truncation, and a truncated scan set passes every guard exactly the way a vacuous one does — so
// the walk reports a named refusal instead.
/**
 * THE ONE PLACE A CORPUS MEMBER IS FORMED (Phase 33 / CAP-02, D-15).
 *
 * Every member the directory walk accumulates is what `publicDocsCorpus()` and `publicDocsScan()`
 * publish: the banned-claims gate keys its dedupe `Set` and its overlap on it, the flip gate
 * compares it against a manifest's forward-slash listing, the audit register uses it as a vouching
 * set, and this gate's own PASS/FAIL lines print it. The walk composes LOCATIONS with `join`, which
 * spells with the HOST separator, so before this function existed the `examples` part published
 * `examples\03-ticket-to-pr.md` on Windows while every consumer compared against
 * `examples/03-ticket-to-pr.md` from `git ls-files` or a hand-listed manifest: the five examples
 * read as an uncovered remainder, as five intruders and as a 2019-vs-2024 equality miss in
 * `check-banned-claims.test.ts`, and as `derived but not listed … listed but not derived` in all
 * seven converse and control cases of `check-flip-manifest.test.ts` (CI run 35499800942,
 * windows-latest — ten reds, one boundary). Plan 33-03 normalized the dedupe KEY that gate forms
 * from the member; the member itself is formed here, and here is where it is spelled.
 *
 * THE FIX IS AT MEMBER FORMATION, AND DELIBERATELY NOT AT ANY COMPARISON. Normalizing in a consumer
 * would leave this module publishing two spellings of one document and every other consumer
 * reading whichever it happened to compare; normalizing in a test would leave the published form
 * host-specific (D-15's own rejected alternative). One member, formed once, published everywhere.
 *
 * The recursion's `join(rel, entry)` stays host-spelled: it is a location the walk OPENS, not a
 * spelling it publishes (the partition `scripts/posix-path.ts` records in its header).
 *
 * The separator is a PARAMETER defaulting to the host's so the Windows member formation can be
 * exercised — and mutation-proven — on a POSIX host (`scripts/check-public-docs-vocabulary.test.ts`,
 * the 33-14 cases); production passes nothing.
 */
export function corpusMember(rel: string, separator: string = sep): string {
  return toPosixWith(rel, separator);
}

function walkFiles(
  rel: string,
  budget: { examined: number },
  acc: string[],
): string | null {
  const a = abs(rel);
  if (!existsSync(a)) return null;
  const st = statSync(a);
  if (st.isDirectory()) {
    for (const entry of readdirSync(a).sort()) {
      budget.examined += 1;
      if (budget.examined > MAX_WALK_ENTRIES) {
        return (
          `the walk of ${rel} examined more than MAX_WALK_ENTRIES=${MAX_WALK_ENTRIES} directory ` +
          `entries, reaching ${join(rel, entry)} — refusing to continue and refusing to report a ` +
          `verdict over the members collected so far, because a truncated scan set passes every ` +
          `guard exactly the way a vacuous one does`
        );
      }
      const refusal = walkFiles(join(rel, entry), budget, acc);
      if (refusal !== null) return refusal;
    }
  } else if (st.isFile()) {
    // The member is formed as it is published — the one site (D-15).
    acc.push(corpusMember(rel));
  }
  return null;
}

// grep -rn over a scan set for a fixed substring: return `path:lineno:line` hits (1-based).
function grepSubstring(scan: readonly string[], needle: string): string[] {
  const hits: string[] = [];
  for (const file of scan) {
    const lines = readText(file).split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes(needle)) hits.push(`${file}:${i + 1}:${lines[i]}`);
    }
  }
  return hits;
}

// The same grep, case-INSENSITIVE on BOTH sides. A re-capitalised retired phrase is the same
// retired phrase. The reported line is the ORIGINAL, so the hit is quotable.
//
// THE NEEDLE IS LOWERCASED HERE, NOT ASSUMED LOWERCASE UPSTREAM (28-REVIEW WR-06). This function
// lowercased the SUBJECT and compared it against the needle as given, which is only correct while
// every member of RETIRED_PROSE_FORMS happens to be lowercase. That invariant is documented in a
// comment in dead-vocabulary.ts and was enforced nowhere: adding `"Handoff Packet"` to that array
// would have made this gate match ZERO lines, forever, silently — a live consumer of a single-source
// list whose enforcement quietly becomes a no-op. The `expect(RETIRED_PROSE_FORMS).toEqual([…])`
// freeze in the test file is a guard on the DATA, and the data freeze is exactly what an editor
// updates when adding a literal.
//
// The sibling consumer audit-prepass.ts builds its regex with the `i` flag and never had this
// hazard, so the two consumers of one list disagreed about case. They no longer do: the invariant is
// enforced at the point of use rather than assumed upstream.
//
// EXPORTED so the case invariant is asserted on the CONSUMER rather than only on the data. A test
// that could only drive this through RETIRED_PROSE_FORMS would have to mutate the frozen list to
// exercise the hazard, which is the one thing the D-10 control exists to prevent.
export function grepSubstringInsensitive(
  scan: readonly string[],
  needle: string,
): string[] {
  const lowered = needle.toLowerCase();
  const hits: string[] = [];
  for (const file of scan) {
    const lines = readText(file).split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(lowered)) {
        hits.push(`${file}:${i + 1}:${lines[i]}`);
      }
    }
  }
  return hits;
}

// ---------------------------------------------------------------------------
// THE DERIVED SCAN SET — four parts, each self-deriving, none hand-listed.
//
// A hand-listed file array here would be the set-literal drift defect landing INSIDE the phase
// auditing for set-literal drift. The derivation fails CLOSED: a new public document carrying
// retired vocabulary enters this scan by EXISTING, not by someone remembering to add it.
// ---------------------------------------------------------------------------

// Part `root`: every markdown file directly in the repository root. UNFILTERED — the
// PUBLIC_DOCS_EXEMPT subtraction used to be the last step of this function and is now applied at
// exactly one place further down, where the two questions are separated (round 6 / CR-01).
function rootMarkdown(): string[] {
  let entries: string[];
  try {
    entries = readdirSync(ROOT);
  } catch {
    DERIVATION_REFUSALS.push(
      `cannot read the repository root ${ROOT} — refusing to report a verdict over a root part ` +
        `derived from an unreadable directory`,
    );
    return [];
  }
  return refuseMarkdownImitations("root", entries)
    .filter(isCanonicalMarkdown)
    .filter((f) => {
      try {
        return statSync(join(ROOT, f)).isFile();
      } catch {
        // A vanished/unstattable entry between the readdir and the stat is a race, not a member.
        return false;
      }
    })
    .sort();
}

// Part `examples`: the worked examples, taken as a DIRECTORY entry so membership self-derives
// through walkFiles() with no import and no name written down. A sixth example enters by existing.
// It is the corpus's ONE walked part — the only part whose members are composed from directory
// entries rather than read as bare names or named literals — so it is the only part that ever
// carried the host separator, and `corpusMember` inside the walk is where that is spelled away.
function examplesMarkdown(): string[] {
  const acc: string[] = [];
  const refusal = walkFiles(EXAMPLES_DIR, { examined: 0 }, acc);
  if (refusal !== null) DERIVATION_REFUSALS.push(refusal);
  return refuseMarkdownImitations(EXAMPLES_DIR, acc).filter(isCanonicalMarkdown);
}

// Part `kitReadme`: one named literal. agent-factory/README.md is the start-here guide
// install/install.ts copies into every host repo, and it is deliberately absent from
// check-kit-refs's SCAN. It is a single file rather than a set, so it stays a literal.
//
// IT IS STILL DERIVED AGAINST THE DISK (28-REVIEW WR-01). The part used to be the bare literal
// `[KIT_README]`, and grepSubstring calls readText() unguarded — so deleting agent-factory/README.md
// made this gate die with an unhandled ENOENT and a full Node stack trace instead of reporting a
// verdict. That is against the throw-versus-report split this module's own header records
// ("kit-model throws… while a gate's own floor is to REPORT"), and check-audit-register.test.ts:371
// asserts a sibling gate never emits a `node:internal` frame.
//
// It also closes a second hole. The per-part vacuity floor below can STRUCTURALLY never fire for a
// literal part — a one-element array is always length 1 — so the crash was the only way this gate
// could notice the file was gone. Returning [] on an absent file makes that floor reachable for this
// part for the first time, and the named refusal names the file.
function kitReadmeMembers(): string[] {
  if (!existsSync(abs(KIT_README))) {
    DERIVATION_REFUSALS.push(
      `${KIT_README} is a NAMED member of the public-docs scan set and does not exist at ` +
        `${abs(KIT_README)} — refusing to report a verdict over a part whose one member could not ` +
        `be read. A missing document is not a clean one`,
    );
    return [];
  }
  return [KIT_README];
}

// Part `guarantees`: one named member, and the name is IMPORTED rather than written (plan 30-07).
//
// `docs/GUARANTEES.md` is the D-17 generated page joining the claim registry's `kind: safety` rows
// to the live checkpoint matrix. It is public, it ships, and its whole subject is safety claims —
// which makes it the single document in this tree where retired vocabulary would do the most
// damage and the one most obviously born outside a scan set.
//
// THE PATH IS THE GENERATOR'S OWN DECLARATION, imported as `GUARANTEES_DOC`. This module writes no
// second literal of it, so a rename moves the scan member and the render together or not at all.
//
// DERIVED AGAINST THE DISK, for `kitReadmeMembers()`'s two recorded reasons and no others: the
// per-part vacuity floor can never fire for a literal part, so returning [] on an absent file is
// the only way this gate notices the page is gone; and `grepSubstring` calls `readText()`
// unguarded, so an absent file would otherwise kill the gate with a node:internal stack trace
// instead of a verdict.
function guaranteesMembers(): string[] {
  if (!existsSync(abs(GUARANTEES_DOC))) {
    DERIVATION_REFUSALS.push(
      `${GUARANTEES_DOC} is a NAMED member of the public-docs scan set and does not exist at ` +
        `${abs(GUARANTEES_DOC)} — refusing to report a verdict over a part whose one member could ` +
        `not be read. A missing document is not a clean one`,
    );
    return [];
  }
  return [GUARANTEES_DOC];
}

// Part `skills`: the public third-party skills page, one named member (plan 42-07, D-11).
//
// `docs/skills.md` tells a reader that grugops recommends no third-party skill, that any skill they
// install is theirs to vet, and where each host looks for skills. It is public and it ships, and
// D-11 orders it to join BOTH claim gates in a commit before the commit that writes it, so the
// page is never readable outside a scan set.
//
// THE PATH IS DECLARED ONCE, HERE, AND EXPORTED. No generator owns this page, so this module is the
// declaration; check-banned-claims.ts imports `SKILLS_DOC` for its own named `skills` part rather
// than writing a second literal, exactly as both gates import `GUARANTEES_DOC`.
//
// DERIVED AGAINST THE DISK, for `kitReadmeMembers()`'s two recorded reasons and no others: the
// per-part vacuity floor can never fire for a literal part, so returning [] on an absent file is
// the only way this gate notices the page is gone; and `grepSubstring` calls `readText()`
// unguarded, so an absent file would otherwise kill the gate with a node:internal stack trace
// instead of a verdict.
export const SKILLS_DOC = "docs/skills.md";

function skillsDocMembers(): string[] {
  if (!existsSync(abs(SKILLS_DOC))) {
    DERIVATION_REFUSALS.push(
      `${SKILLS_DOC} is a NAMED member of the public-docs scan set and does not exist at ` +
        `${abs(SKILLS_DOC)} — refusing to report a verdict over a part whose one member could ` +
        `not be read. A missing document is not a clean one`,
    );
    return [];
  }
  return [SKILLS_DOC];
}

// Part `docs`: the shipped user docs under docs/ (plan 43-02, D-11, D-21, D-27).
//
// Members are `shippedDocs(ROOT)` restricted to `docs/`, minus `docs/GUARANTEES.md` and
// `docs/skills.md`, which stay their own singleton parts above (each keeps its named-member
// refusal). examples/ is left to the `examples` part, so no page is counted twice. The rule lives in
// install/kit-source.ts, so a page written under docs/ outside the checkout-only paths is inside this
// corpus, and so inside both claim gates, the moment it exists: STORY-04's "inside the checked file
// set before it is written".
//
// Two named refusals, both pushed into DERIVATION_REFUSALS so every importer sees them: the
// derivation returned null (a source root could not be read, or the walk hit its bound), and the
// derivation found no shipped page under docs/ at all. Either way the part is empty and the
// per-part vacuity floor also fires.
function docsMembers(): string[] {
  const shipped = shippedDocs(ROOT);
  if (shipped === null) {
    DERIVATION_REFUSALS.push(
      `the "docs" part could not be derived: install/kit-source.ts shippedDocs() returned null for ` +
        `${ROOT} (one of the source roots ${SHIPPED_DOCS_ROOTS.join(", ")} could not be read, or ` +
        `the walk exceeded its entry bound) — refusing to report a verdict over a part whose ` +
        `members could not be listed`,
    );
    return [];
  }
  const members = shipped.filter(
    (p) => p.startsWith("docs/") && p !== GUARANTEES_DOC && p !== SKILLS_DOC,
  );
  if (members.length === 0) {
    DERIVATION_REFUSALS.push(
      `the "docs" part derived no shipped docs page: install/kit-source.ts shippedDocs() found no ` +
        `.md file under docs/ outside the checkout-only paths, ${GUARANTEES_DOC} and ${SKILLS_DOC} — ` +
        `refusing to report a verdict over an empty part. A missing document is not a clean one`,
    );
  }
  return members;
}

// ---------------------------------------------------------------------------
// ONE DERIVATION, TWO QUESTIONS, AND THE SUBTRACTION AT EXACTLY ONE PLACE (round 6 / CR-01).
//
// THIS IS THE ONLY HAND-AUTHORED PARTS ARRAY IN THIS MODULE. It is the CORPUS's parts: every
// derived public document, BEFORE any per-gate exemption. The scan's parts below are a derived
// VIEW of this array and never a second one, because two parts arrays over one corpus is how two
// scan sets come to disagree about what a public document is.
//
// WHY TWO QUESTIONS EXIST AT ALL, STATED HERE BECAUSE A CONSUMER TAKING THE WRONG ONE IS A SHIPPED
// DEFECT AND NOT A HYPOTHETICAL. Until round 6 this module exported ONE function, `publicDocsScan`,
// and it answered "which public documents does the RETIRED-VOCABULARY check apply to" while its
// name read as "which documents are public". `check-banned-claims.ts` imported it wanting the
// second question — with an explicit and correct argument that re-deriving root markdown there
// would be a second membership rule over one corpus — and silently inherited a subtraction argued
// for a different predicate. CHANGELOG.md therefore sat outside the banned-claim scan set with two
// live `token-economy` occurrences in it, while the identical bytes in README.md went red. A
// consumer must now NAME which question it is asking, and the two names differ.
// ---------------------------------------------------------------------------
export const PUBLIC_DOCS_CORPUS_PARTS: readonly {
  name: "root" | "examples" | "kitReadme" | "guarantees" | "skills" | "docs";
  members: readonly string[];
}[] = [
  { name: "root", members: rootMarkdown() },
  { name: "examples", members: examplesMarkdown() },
  { name: "kitReadme", members: kitReadmeMembers() },
  { name: "guarantees", members: guaranteesMembers() },
  { name: "skills", members: skillsDocMembers() },
  { name: "docs", members: docsMembers() },
];

/**
 * QUESTION ONE: **which documents are public?**
 *
 * Every derived public document, in part order, with NO per-gate exemption applied. This is what a
 * consumer wants when its own predicate has nothing to do with retired vocabulary — a conformance
 * claim, a token-economy claim or a comprehension-benefit claim is just as wrong in a changelog as
 * anywhere else, and the reason CHANGELOG.md is exempt from the vocabulary check ("its retired
 * vocabulary describes what the project used to ship") has no bearing on any of them.
 *
 * `check-banned-claims.ts` consumes THIS function, for that reason.
 *
 * A CONSUMER OF THE OTHER ACCESSOR ALREADY EXISTS, AND SAYING SO IS THE POINT (plan 30-10, finding
 * B-8). This paragraph used to describe taking `publicDocsScan()` as something "a future consumer"
 * might do. `scripts/check-audit-register.ts` does it today: it uses the set as a VOUCHING set —
 * a registry-arm file must be a member or the gate reports it — so a SMALLER set produces MORE
 * findings and the exemption's narrowing fails CLOSED there. That direction makes it correct rather
 * than defective; what was defective was a sentence inviting a reader to believe nobody takes the
 * narrowed set, in a module whose whole reason for having two accessors is that somebody might.
 *
 * The split is now DERIVED and pinned two-sided in scripts/check-public-docs-vocabulary.test.ts,
 * with each consumer's narrowing direction written down. A new consumer of either accessor is red
 * until somebody records which question it asks and which way its narrowing fails.
 */
export function publicDocsCorpus(): string[] {
  return PUBLIC_DOCS_CORPUS_PARTS.flatMap((p) => [...p.members]);
}

/**
 * QUESTION THREE: **did anything refuse while deriving that corpus?**
 *
 * A REFUSAL REPORTED ONLY BY THE MODULE THAT RAISED IT IS NOT A REFUSAL FOR ANY IMPORTER (round 6,
 * WR-05). `PUBLIC_DOCS_CORPUS_PARTS` is evaluated at IMPORT time, so by the time a consumer calls
 * `publicDocsCorpus()` the three push sites above have already run and any refusal has landed in an
 * array that consumer cannot see. `check-banned-claims.ts` consumed the corpus and dropped this
 * channel on the floor: its verdict stayed fail-closed, but it reported a cardinality complaint
 * whose remedy text sends the author to walk every part's derivation, without ever mentioning that
 * a derivation had refused.
 *
 * WHAT THIS CHANNEL ENUMERATES, AND WHAT BOUNDS IT. The set is *the refusals the public-docs corpus
 * derivation raised in this process*. It is derived by the eight `DERIVATION_REFUSALS.push` sites
 * above — an unreadable repository root, a walk that exceeded its entry budget, a missing
 * `agent-factory/README.md`, (plan 30-07) a missing `docs/GUARANTEES.md`, (plan 30-10, round 2,
 * finding F4) an entry that imitates the canonical markdown extension, (plan 42-07) a missing
 * `docs/skills.md`, and (plan 43-02) the `docs` part's two refusals: a shipped-docs derivation that
 * returned null, and one that found no shipped page under docs/. **Nothing pins its
 * count, and nothing should:** a refusal count is an
 * EVENT count, not a set cardinality, so there is no correct number for it to be compared against
 * and a vacuity floor over it would fail on every healthy run. This is stated plainly rather than
 * left for a reader to infer that a missing pin is an oversight.
 *
 * A SIXTH DERIVED PART (plan 29-53) MUST WIRE ITS OWN CHANNEL THE SAME WAY. A new part that pushes
 * into a private array nobody exports repeats this defect exactly.
 *
 * Exported as the ONE accessor for this array. `runAll()` below reads it through this function too,
 * so the array has exactly one reader and a future third consumer cannot quietly acquire a second.
 */
export function publicDocsDerivationRefusals(): readonly string[] {
  return DERIVATION_REFUSALS;
}

// The SCAN's parts: the SAME parts as the corpus, each minus PUBLIC_DOCS_EXEMPT.
//
// THE SUBTRACTION LIVES HERE, AND NOWHERE ELSE. It is applied per part rather than to the
// concatenation because this gate's PASS line and its two-sided pin both report a per-part
// breakdown, and a subtraction applied only to the concatenation would print a breakdown whose sum
// disagreed with the total standing next to it.
export const PUBLIC_DOCS_SCAN_PARTS: readonly {
  name: "root" | "examples" | "kitReadme" | "guarantees" | "skills" | "docs";
  members: readonly string[];
}[] = PUBLIC_DOCS_CORPUS_PARTS.map((p) => ({
  name: p.name,
  members: p.members.filter((m) => !PUBLIC_DOCS_EXEMPT.includes(m)),
}));

/**
 * QUESTION TWO: **which public documents does the RETIRED-VOCABULARY check apply to?**
 *
 * The corpus minus PUBLIC_DOCS_EXEMPT — this gate's own scan set, and only this gate's. Exported so
 * a consumer partitions this set by the SAME parts it was built from rather than restating a
 * directory literal.
 */
export function publicDocsScan(): string[] {
  return PUBLIC_DOCS_SCAN_PARTS.flatMap((p) => [...p.members]);
}

// The pinned cardinality OF THE SCAN: the root markdown files (the corpus's, minus the CHANGELOG.md
// exemption), the examples, the kit README, the generated guarantees page, the skills page and the
// shipped docs pages (the `docs` part). The number is the constant below, not this comment; the dated
// "MOVED x -> y" paragraphs record how it got there.
//
// MOVED 10 -> 11 IN PLAN 30-07, AND THE ENTRANT IS NAMED RATHER THAN LEFT AS ARITHMETIC:
// `docs/GUARANTEES.md`. Read off this gate's own refusal on the intermediate build rather than
// computed by hand, which is this repository's rule for a moved pin:
//
//   FAIL  the public-docs scan set derived 11 document(s), expected exactly 10
//         (root 4, examples 5, kitReadme 1, guarantees 1)
//
// That run reported ZERO retired-vocabulary hits, which is the admission test: the entrant costs
// zero reds on correct text.
//
// MOVED 11 -> 12 ON 2026-11-16 IN PLAN 42-07, AND THE ENTRANT IS NAMED: `docs/skills.md`, the
// public third-party skills page (D-11). Read off this gate's own refusal on an intermediate build
// with a placeholder page on disk, verbatim:
//
//   FAIL  the public-docs scan set derived 12 document(s), expected exactly 11
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1)
//
// The pin moved in the commit that joined the page to this gate, BEFORE the page was written, so
// that commit's run refuses with the `skills` part's named-member message and this count reads 11.
// The run over the written page is the admission test: zero retired-vocabulary hits.
//
// MOVED 12 -> 14 ON 2026-11-17 IN PLAN 43-02, AND THE ENTRANTS ARE NAMED: `docs/faq.md` and
// `docs/catalog/README.md`. They are the two pages the new `docs` part derives from
// install/kit-source.ts shippedDocs() (docs/ minus the checkout-only paths, docs/GUARANTEES.md and
// docs/skills.md), so every shipped docs page is now inside this gate by rule (D-11, D-21). Read off
// this gate's own refusal with the part added and the pin not yet moved, verbatim:
//
//   FAIL  the public-docs scan set derived 14 document(s), expected exactly 12
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 2)
//
// That run reported zero retired-vocabulary hits, so the entrants cost zero reds on correct text.
//
// MOVED 14 -> 33 ON 2026-11-18 IN PLAN 43-04, AND THE ENTRANTS AND THE EXIT ARE NAMED. Twenty pages
// enter: docs/reference/README.md (the generated reference index) and the nineteen generated role
// pages docs/reference/agents/<role-stem>.md, one per kit-model listRoles() member (D-13, D-16).
// One page exits: docs/catalog/README.md, retired and deleted in the same plan (D-16a). All of them
// move through the `docs` part only, by the plan 43-02 rule (D-21), so the part goes 2 -> 21 and the
// scan 14 -> 33. Read off this gate's own refusal with the pages written and the pin not yet moved,
// verbatim:
//
//   FAIL  the public-docs scan set derived 33 document(s), expected exactly 14
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 21)
//
// MOVED 33 -> 40 ON 2026-11-18 IN PLAN 43-05, AND THE ENTRANTS ARE NAMED. Seven pages enter: the
// generated skill pages docs/reference/skills/<op>.md for gate, grugops, map, plan, release, ticket
// and uat, one per kit-model listPluginSkillAdapters() member (D-15, D-16). They move through the
// `docs` part only, by the plan 43-02 rule (D-21), so the part goes 21 -> 28 and the scan 33 -> 40.
// Read off this gate's own refusal with the pages written and the pin not yet moved, verbatim:
//
//   FAIL  the public-docs scan set derived 40 document(s), expected exactly 33
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 28)
//
// MOVED 40 -> 41 ON 2026-11-18 IN PLAN 43-09, AND THE ENTRANT IS NAMED. One hand-written page
// enters: docs/how-it-works.md, the mechanics page that now carries the moved § How work flows and
// its claim C-28-033 (D-08, D-28). It moves through the `docs` part only, by the plan 43-02 rule
// (D-21), so the part goes 28 -> 29 and the scan 40 -> 41. Read off this gate's own refusal with the
// page written and the pin not yet moved, verbatim:
//
//   FAIL  the public-docs scan set derived 41 document(s), expected exactly 40
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 29)
//
// MOVED 41 -> 42 ON 2026-11-18 IN PLAN 43-09, AND THE ENTRANT IS NAMED. One hand-written page
// enters: docs/concepts.md, the core-concept page (D-08). It moves through the `docs` part only, by
// the plan 43-02 rule (D-21), so the part goes 29 -> 30 and the scan 41 -> 42. Read off this gate's
// own refusal with the page written and the pin not yet moved, verbatim:
//
//   FAIL  the public-docs scan set derived 42 document(s), expected exactly 41
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 30)
//
// MOVED 42 -> 43 ON 2026-11-18 IN PLAN 43-10, AND THE ENTRANT IS NAMED. One hand-written page
// enters: docs/usage.md, the usage page that now carries the start table moved from README.md (D-01,
// D-09). It moves through the `docs` part only, by the plan 43-02 rule (D-21), so the part goes
// 30 -> 31 and the scan 42 -> 43. Read off this gate's own refusal with the page written and the pin
// not yet moved, verbatim:
//
//   FAIL  the public-docs scan set derived 43 document(s), expected exactly 42
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 31)
//
// MOVED 43 -> 44 ON 2026-11-18 IN PLAN 43-11, AND THE ENTRANT IS NAMED. One hand-written page
// enters: docs/README.md, the docs index (D-07). It moves through the `docs` part only, by the plan
// 43-02 rule (D-21), so the part goes 31 -> 32 and the scan 43 -> 44. Read off this gate's own
// refusal with the page written and the pin not yet moved, verbatim:
//
//   FAIL  the public-docs scan set derived 44 document(s), expected exactly 43
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 32)
//
// THE CORPUS CARRIES NO SECOND PIN, AND THAT IS ARITHMETIC RATHER THAN AN OVERSIGHT. The corpus and
// the scan differ by exactly PUBLIC_DOCS_EXEMPT, which is a frozen one-member array: a corpus that
// grew by a NON-exempt document grows the scan and trips this pin, and a corpus that grew by an
// exempt one is impossible without editing that array, which its own D-10-style freeze case refuses.
// The corpus is additionally pinned from the other side by BANNED_CLAIM_SCAN_COUNT, which is
// two-sided over a union this corpus is half of. A third pin would be a number to maintain, not a
// question nobody is asking.
//
// MOVED 44 -> 45 ON 2026-12-03 BY PLAN 47-14 (D-27), AND THE ENTRANT IS NAMED. One generated page enters:
// docs/reference/agents/consultant.md, the catalog page of the 20th role, written by
// `npm run generate:catalog`. It moves through the `docs` part only (32 -> 33). Read off this gate's own
// refusal with the page generated and the pin not yet moved, verbatim:
//
//   FAIL  the public-docs scan set derived 45 document(s), expected exactly 44
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 33)
//
// MOVED 45 -> 46 ON 2026-12-14 BY PLAN 48-01 (D-04), AND THE ENTRANT IS NAMED. One hand-written page enters:
// docs/upstream-sources.md, the public page for upstream sources, the pin check, reads at the pin, build requests and
// the pin move (DOC-02). It moves through the `docs` part only (33 -> 34). Read off this gate's own refusal with the
// page written and the pin not yet moved, verbatim (run on a clean `git archive HEAD` export with the task's edits
// copied in, so the main tree's untracked files were not in the scan set):
//
//   FAIL  the public-docs scan set derived 46 document(s), expected exactly 45
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 34)
//
// MOVED 46 -> 47 ON 2026-12-14 BY PLAN 48-02 (D-04), AND THE ENTRANT IS NAMED. One hand-written page enters:
// docs/consultant.md, the public page for single and panel consults, lenses and the human route (DOC-02). It moves
// through the `docs` part only (34 -> 35). Read off this gate's own refusal with the page written and the pin not yet
// moved, verbatim (run on a clean `git archive HEAD` export with the task's edits copied in, so the main tree's
// untracked files were not in the scan set):
//
//   FAIL  the public-docs scan set derived 47 document(s), expected exactly 46
//         (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 35)
export const PUBLIC_DOCS_SCAN_COUNT = 47;

// ---------------------------------------------------------------------------
// The check.
// ---------------------------------------------------------------------------
function runAll(): void {
  process.stdout.write(
    "\n[check_public_docs_vocabulary] public documents carry no retired grugops vocabulary (AUDIT-02 / D-09)\n",
  );

  // Read through the ACCESSOR, not through the array. One authority, two consumers — this runner
  // and `check-banned-claims.ts` — so the private array has exactly one reader and the two gates
  // cannot come to disagree about what the channel holds.
  for (const refusal of publicDocsDerivationRefusals()) {
    fail(`public-docs scan derivation refused: ${refusal}`);
  }

  // VACUITY FLOOR, WRITTEN OVER THE DERIVED QUANTITY PER PART — never over the concatenated total.
  // The `kitReadme` part is a named literal and always contributes exactly one member, so a floor
  // over the total could NEVER be reached: root and examples could both empty out and the total
  // would still be 1. A floor written over the wrong quantity is worse than no floor, because the
  // phase counts it as present while it can never run (the correction recorded in
  // check-foundation-guards.ts's adapter-body floor).
  for (const part of PUBLIC_DOCS_SCAN_PARTS) {
    if (part.members.length === 0) {
      fail(
        `the "${part.name}" part of the public-docs scan set derived ZERO members — refusing to ` +
          `report a verdict over a part that contributes nothing, because a vacuous scan set ` +
          `passes every guard. This floor is per-part on purpose: the kitReadme part always ` +
          `contributes one named literal, so a floor over the concatenated total could never be ` +
          `reached`,
      );
    }
  }

  const scan = publicDocsScan();

  // TWO-SIDED PIN. The derived membership must equal PUBLIC_DOCS_SCAN_COUNT exactly — a set that
  // silently SHRANK reports a clean pass over the documents it stopped reading, and a set that
  // silently GREW is a scan nobody reviewed. The message names both numbers and what the author
  // must walk before moving the pin.
  if (scan.length !== PUBLIC_DOCS_SCAN_COUNT) {
    fail(
      `the public-docs scan set derived ${scan.length} document(s), expected exactly ` +
        `${PUBLIC_DOCS_SCAN_COUNT} (${PUBLIC_DOCS_SCAN_PARTS.map((p) => `${p.name} ${p.members.length}`).join(", ")}) ` +
        `— walk every part's derivation and the PUBLIC_DOCS_EXEMPT reasons BEFORE updating ` +
        `PUBLIC_DOCS_SCAN_COUNT in scripts/check-public-docs-vocabulary.ts. A new public document ` +
        `is supposed to enter this scan by existing; moving the pin is how you acknowledge that it ` +
        `did, not how you make the failure go away`,
    );
  }

  // The greps. Every literal comes from scripts/dead-vocabulary.ts; nothing here is declared local.
  // Counts are re-derived at run time and summed, so the total the gate reports is arithmetic over
  // what it actually read rather than a constant.
  let totalHits = 0;
  const filesWithHits = new Set<string>();

  const report = (
    literal: string,
    kind: "path" | "prose",
    hits: string[],
  ): void => {
    totalHits += hits.length;
    for (const hit of hits) {
      filesWithHits.add(hit.slice(0, hit.indexOf(":")));
      fail(
        `retired ${kind} form "${literal}" survives in a public document — ${hit}\n` +
          `        Remedy: the seventeen static handoff templates were deleted in Phase 24 and the ` +
          `shared verified context replaced the relay. This text describes an architecture that ` +
          `does not ship. Re-narrate the passage onto the shared-verified-context flow; do not ` +
          `swap the path`,
      );
    }
  };

  for (const literal of RETIRED_PATH_FORMS) {
    report(literal, "path", grepSubstring(scan, literal));
  }
  for (const literal of RETIRED_PROSE_FORMS) {
    report(literal, "prose", grepSubstringInsensitive(scan, literal));
  }

  if (totalHits > 0) {
    fail(
      `AUDIT-02 drift total: ${totalHits} hit(s) across ${filesWithHits.size} of the ${scan.length} ` +
        `public document(s) scanned, from ${RETIRED_PATH_FORMS.length} retired path form(s) and ` +
        `${RETIRED_PROSE_FORMS.length} retired prose form(s) read from scripts/dead-vocabulary.ts`,
    );
  }

  if (FAILS === 0) {
    // A PASS line must never state a check that was not performed: every number below is read from
    // the run that just happened, and the exemption is reported inline with its reason so a reader
    // meets it here rather than inferring it from a file's absence.
    pass(
      `AUDIT-02: ${scan.length} public document(s) carry zero retired vocabulary — ` +
        `${PUBLIC_DOCS_SCAN_PARTS.map((p) => `${p.name} ${p.members.length}`).join(", ")}; ` +
        `${PUBLIC_DOCS_EXEMPT.length} exempted by name (${PUBLIC_DOCS_EXEMPT.join(", ")} — Keep a ` +
        `Changelog historical record; its retired vocabulary describes what the project used to ` +
        `ship, which is what a changelog is for); ${RETIRED_PATH_FORMS.length} retired path form(s) ` +
        `and ${RETIRED_PROSE_FORMS.length} retired prose form(s) checked, both read whole from ` +
        `scripts/dead-vocabulary.ts`,
    );
  }

  process.stdout.write("\n== Result ==\n");
  if (FAILS === 0) {
    process.stdout.write("ALL CHECKS PASSED\n");
    process.exit(0);
  } else {
    process.stdout.write(`${FAILS} CHECK(S) FAILED\n`);
    process.exit(1);
  }
}

// Entry check: true only when this module was launched directly (not imported). process.argv[1] is
// the launched script path; compare it to this module's own file URL via pathToFileURL — a
// hand-built `file://${argv[1]}` URL does NOT match on Windows, which would make a direct
// `node scripts/check-public-docs-vocabulary.js` run ZERO checks and exit 0, a fabricated green.
// The guard is also what lets the test file IMPORT this module for its exported pins without the
// import running the check and calling process.exit inside the vitest worker.
const isEntry = isEntrypoint(import.meta.url);

if (isEntry) {
  runAll();
}
