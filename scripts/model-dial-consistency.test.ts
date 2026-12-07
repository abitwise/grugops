// model-dial-consistency.test.ts — the cross-surface oracle for the model dial's PROSE (MODEL-02,
// MODEL-06, Phase 29.1, D-13).
//
// WHAT THIS ORACLE IS FOR, AND WHY IT ASSERTS A POINTER RATHER THAN PROSE. Three documents in this
// repository have something to say about per-role model assignment: the packaging template that the
// adapter generator is built from, the config field reference a user reads while configuring the
// dial, and CLAUDE.md's "What NOT to Use" row against a hand-written `model:` in a role wrapper.
// Three surfaces each carrying their OWN statement of the same scope is the failure D-13 exists to
// prevent — they can every one be true individually and still disagree with each other, and nothing
// mechanical notices. So the scope statement has ONE authority, and the other surfaces POINT AT IT.
// This oracle holds that shape from both sides: the sentence is asserted PRESENT in exactly one file
// and ABSENT from the file that points at it, and the pointer is asserted as a literal path. It does
// NOT assert the wording of the pointing document's own prose, because asserting the prose is how a
// second authority is born.
//
// WHAT IT DOES NOT DUPLICATE. `scripts/check-foundation-guards.test.ts` already holds the two config
// JSONs byte-identical to each other, and `guard_model_assignment` already reads the committed
// adapter bytes. This oracle asserts neither. It asserts the D-04 consequence — that NEITHER JSON
// carries a `models` key — and states in the case itself that the byte-identity case is why a key in
// one would require it in the other.
//
// UNKNOWN - verify — THE RESIDUAL, WITH ITS DIRECTION STATED. Every comparison in this file is an
// exact code-point substring match over utf8-decoded text. No Unicode normalization is applied and
// no case folding is applied, so a homoglyph, a non-breaking hyphen, or an NFC/NFD variant of the
// scope sentence would not match any literal here. The direction that matters is bounded by the
// two-sided shape rather than by the matcher: the sentence is asserted PRESENT in exactly one file
// AND ABSENT from one other, so a normalization-variant restatement fails the PRESENCE direction
// (the authority no longer carries the sentence this file pins) rather than silently satisfying the
// absence direction. A variant planted into the pointing file alone is NOT caught, and that is the
// residual, disclosed here rather than implied by silence.
//
// Drives the COMMITTED documents on disk (no .ts build). Vitest globals:false → import explicitly.

import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import {
  EFFORT_KEYS,
  EFFORT_LEVELS,
  EFFORT_PRESET_NAMES,
  LEVELS,
  MODEL_ALIASES,
  MODELS_CONFIG_CANDIDATE_RELS,
  MODELS_KEYS,
  PRESET_NAMES,
} from "./model-tiers.js";
import { listPackagingTemplates } from "./kit-model.js";
import { REGISTRY_PATH } from "./audit-model.js";
import { HOST_TOOLS, HOST_TOOL_COUNT } from "../install/host-tools.js";

const ROOT = join(import.meta.dirname, "..");

// ── The surface roster, keyed by the ROLE each surface plays in D-13's shape. ──────────────────
// Keyed rather than listed so each surface is named by the JOB it does, and so a case that wants
// "the authority" asks for it by role rather than by position.
const SURFACE_ROLES = {
  authority: "agent-factory/packaging/subagent.frontmatter.md",
  pointer: "agent-factory/config/factory.config.md",
  hostGuidance: "CLAUDE.md",
} as const;

// ── THE RUN-TIME DERIVATION THE ROSTER IS CHECKED AGAINST (finding IN/WR — the two-sided pin) ───
//
// WHAT WAS WRONG BEFORE, STATED PLAINLY BECAUSE IT IS THIS REPOSITORY'S NAMED SECOND SYSTEMIC
// FAILURE CLASS. `SURFACE_COUNT` used to be the literal `3`, typed twelve lines under a
// three-entry object, and the "derived" surface list was derived FROM THAT OBJECT. Both sides of
// the two-sided pin were therefore supplied by one hand-written list, edited together by
// construction: deleting a surface and moving the literal in the same commit left every case
// green, and the vacuity floor could not fire because the denominator moved with the numerator.
// A pin whose two sides move together certifies nothing, and plan 05's claim that this oracle
// derives its surface list was true only of a derivation from itself.
//
// WHAT REPLACES IT. The roster is now cross-checked against a set DERIVED AT RUN TIME by scanning
// the documents this repository ships for a marker, with the expected count taken from that
// derivation instead of from a literal. The roster object stays — a case still needs to ask for
// "the authority" by role — but it no longer supplies its own denominator.
//
// THE MARKER, AND THE MEASUREMENT THAT CHOSE IT (recorded before the design was fixed). A document
// that speaks about the model dial names the RESOLVER BY PATH. Measured over the corpus below:
//   "model dial"             → 2 hits; missed CLAUDE.md, whose row names the mechanism instead
//   "`models` block"         → 2 hits; missed CLAUDE.md for the same reason
//   "scripts/model-tiers.ts" → 3 hits, set-equal to the roster with no residual either way
// The third was chosen on that measurement, not on taste. Measured again over a broader corpus of
// 78 shipped markdown files, it still returns exactly those three.
const DIAL_SURFACE_MARKER = "scripts/model-tiers.ts";

/**
 * Every `.md` file under `dir`, repo-relative and POSIX-spelled, recursively. Dot-directories are
 * skipped: `.planning/` is planning material rather than shipped prose, and `.git/` is not text.
 */
function markdownUnder(dir: string): string[] {
  const out: string[] = [];
  const walk = (at: string): void => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const abs = join(at, entry.name);
      if (entry.isDirectory()) walk(abs);
      else if (entry.name.endsWith(".md")) out.push(relative(ROOT, abs).split(sep).join("/"));
    }
  };
  walk(dir);
  return out.sort();
}

/**
 * THE CANDIDATE CORPUS — every markdown document this repository SHIPS as prose.
 *
 * Three families, each derived rather than listed: the kit's own documents, the published `docs/`
 * tree, and the repo-root entry files a host CLI reads. `.planning/` is deliberately outside it —
 * those are planning artefacts, not documents a user of the kit is handed — and that exclusion is
 * a disclosed residual below rather than a silent one.
 */
function dialCandidateCorpus(): string[] {
  const rootLevel = readdirSync(ROOT, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".md"))
    .map((e) => e.name)
    .sort();
  return [
    ...markdownUnder(join(ROOT, "agent-factory")),
    ...markdownUnder(join(ROOT, "docs")),
    ...rootLevel,
  ].sort();
}

/**
 * THE CORPUS'S OWN PREMISE, asserted against an authority that did not produce it.
 *
 * A vacuity floor catches an EMPTY denominator and never a SILENTLY SHORT one. If the walk above
 * lost a directory — a swallowed readdir, a filter typo, a rename — the derived surface set would
 * quietly shrink and the roster comparison would still be a comparison, just over less. So the
 * corpus is checked for containment of a set the KIT AUTHORITY produces independently: every
 * packaging template `listPackagingTemplates` reports must appear in the walk. That lister has its
 * own non-empty floor and its own directory, and it shares no code with the walk.
 *
 * Returns the packaging templates the walk MISSED — empty when the premise holds.
 */
function corpusPremiseGaps(corpus: readonly string[]): string[] {
  const expected = listPackagingTemplates(ROOT).map((f) => `agent-factory/packaging/${f}`);
  return expected.filter((rel) => !corpus.includes(rel));
}

/**
 * The corpus members that carry the marker, PARTITIONED into prose surfaces and claim registers.
 *
 * THE REGISTER ARM EXISTS BECAUSE ONE MEASURED HIT IS NOT A PROSE SURFACE, and it is subtracted by
 * IDENTITY AGAINST THE AUDIT AUTHORITY'S OWN CONSTANT rather than by a path typed here.
 * `REGISTRY_PATH` is `scripts/audit-model.ts`'s declaration of this repository's claim register:
 * a document whose rows QUOTE claims made elsewhere, held byte-for-byte by `check-audit-register`
 * and `check-banned-claims`. A register that quotes a claim is not a surface that makes one, and
 * counting it as a fourth D-13 prose surface would be circular.
 *
 * THIS IS A PARTITION, NOT A FILTER, and the distinction is the whole point. Exactly one file — the
 * one another authority names as the register — can land in the register arm. Every OTHER document
 * that starts naming the resolver lands in the prose arm and turns the roster comparison red, which
 * is the direction the old hand-typed count structurally could not fail on.
 */
function derivedDialSurfaces(): { prose: string[]; registers: string[] } {
  const corpus = dialCandidateCorpus();
  const gaps = corpusPremiseGaps(corpus);
  if (gaps.length > 0) {
    throw new Error(
      "model-dial oracle: CORPUS PREMISE VIOLATED — the markdown walk did not reach " +
        `${String(gaps.length)} packaging template(s) the kit authority ships: ${gaps.join(", ")}. ` +
        "Refusing to derive a surface set from a corpus that is silently short: a shortened corpus " +
        "makes the roster comparison pass over less rather than fail, which is the failure this " +
        "premise exists to make loud. Remedy: fix the walk, or move it in the same commit that " +
        "moves what the kit ships.",
    );
  }
  const hits = corpus.filter((rel) => readFileSync(join(ROOT, rel), "utf8").includes(DIAL_SURFACE_MARKER));
  return {
    prose: hits.filter((rel) => rel !== REGISTRY_PATH),
    registers: hits.filter((rel) => rel === REGISTRY_PATH),
  };
}

/**
 * THE VACUITY FLOOR'S EXPECTED NUMBER — DERIVED, never typed.
 *
 * This is the number the roster is adjudicated against, and it comes from the run-time scan rather
 * than from the object the scan is compared to. That is the entire repair: deleting a roster entry
 * can no longer be made green by moving a literal, because there is no literal to move.
 *
 * WHAT IS DERIVED AND WHAT IS NAMED, so no part of this is left to be inferred:
 *   - DERIVED — that there are exactly this many dial-discussing prose surfaces, and which files
 *     they are. Both come from the scan.
 *   - NAMED — which ROLE each of those files plays in D-13's shape (authority / pointer /
 *     host-guidance). No scan can decide that; it is a design fact and it stays in SURFACE_ROLES.
 *
 * DISCLOSED RESIDUALS, with their directions:
 *   R-a  `.planning/**` is outside the corpus. A planning document that restates the dial's rules
 *        is not caught here. Direction: planning artefacts are not shipped to a user, so a
 *        disagreement there misleads this project rather than its users — and phase verification
 *        reads those documents directly.
 *   R-b  Only `.md` files are scanned. Dial prose living in a JSON, or fenced inside a `.ts`, is
 *        invisible to this derivation. Direction: it would go UNDETECTED, not falsely detected.
 *   R-c  The marker is the resolver's path. A document discussing the dial WITHOUT naming that
 *        path is not caught — measured above: `"model dial"` alone missed CLAUDE.md. Direction:
 *        again undetected rather than falsely detected, so this floor is a lower bound on the
 *        surfaces in play, never an over-count.
 */
const SURFACE_COUNT = derivedDialSurfaces().prose.length;

/**
 * The number of sites in the config field reference that DECLARE a closed set. Two per set today —
 * the `## Fields` row and the `### models sub-fields` table row — and the oracle checks EVERY site
 * rather than the first, so two declarations in one document cannot drift apart either.
 *
 * PROMOTE TRIGGER: a third declaration site moves this number in the commit that writes it.
 */
const CLOSED_SET_DECLARATION_SITES = 2;

/** The marker that opens each declaration of the model PRESET closed set. */
const MODEL_PRESET_SET_MARKER = "preset allowed set:";
/** The marker that opens each declaration of the model ALIAS closed set. */
const MODEL_ALIAS_SET_MARKER = "alias allowed set:";

/**
 * The markers that open the two EFFORT closed sets (plan 34-07, EFFORT-05, RESEARCH Pitfall 7).
 *
 * CHOSEN SO THAT NO MARKER IS A SUBSTRING OF ANOTHER. `declaredSets` locates a site with
 * `indexOf(marker)`, so an effort line spelled "effort preset allowed set:" would CONTAIN the model
 * preset marker and be counted as a third model-preset site — red on the pin if the counts move,
 * and silently mis-attributed if they happen not to (the two preset sets have equal members, so a
 * membership check could not tell). The pairwise non-substring property is asserted below over the
 * declared list of all four markers, with the list's length asserted, rather than argued here.
 */
const EFFORT_PRESET_SET_MARKER = "allowed effort presets:";
const EFFORT_LEVEL_SET_MARKER = "allowed effort levels:";

/**
 * Each effort set is declared at exactly ONE site: the `models.effort` sub-fields table. The
 * `## Fields` row points at that table rather than restating the sets (D-07, one authority).
 *
 * PROMOTE TRIGGER: a second declaration site moves this number in the commit that writes it.
 */
const EFFORT_SET_DECLARATION_SITES = 1;

/** Every closed-set marker the config field reference uses, model and effort together. */
const ALL_SET_MARKERS = [
  MODEL_PRESET_SET_MARKER,
  MODEL_ALIAS_SET_MARKER,
  EFFORT_PRESET_SET_MARKER,
  EFFORT_LEVEL_SET_MARKER,
] as const;
const ALL_SET_MARKER_COUNT = 4;

/** The heading of the effort sub-fields section in the config field reference. */
const EFFORT_SECTION_HEADING = "### `models.effort` sub-fields";

/**
 * The effort sub-fields section of the config field reference: from its heading to the next
 * third-level heading. Throws by name when either bound is missing, because an empty or unbounded
 * section satisfies every absence assertion written about it.
 */
function effortSection(text: string): string {
  const at = text.indexOf(EFFORT_SECTION_HEADING);
  if (at === -1) {
    throw new Error(
      `model-dial oracle: the config field reference does not carry the heading "${EFFORT_SECTION_HEADING}" — refusing to read a section that is not there`,
    );
  }
  const rest = text.slice(at + EFFORT_SECTION_HEADING.length);
  const next = rest.indexOf("\n### ");
  if (next === -1) {
    throw new Error(
      `model-dial oracle: the section "${EFFORT_SECTION_HEADING}" has no following third-level heading, so it would run to end of file`,
    );
  }
  return rest.slice(0, next);
}

/** The CLAUDE.md row this phase amends, pinned by the text of its FIRST column. */
const CLAUDE_ROW_KEY = "**`model:` other than `inherit` in role wrappers without reason**";

/**
 * The D-13 scope sentence, verbatim. It lives on ONE physical line in the authority document so this
 * literal needs no wrap handling; a hard wrap introduced there is a RED on the presence direction,
 * which is the correct outcome — the sentence is quoted by an oracle and its shape is load-bearing.
 *
 * THE SENTENCE CHANGED IN THE 29.1 GAP-CLOSURE ROUND (WR-06), AND THE REASON IS WHY THIS ORACLE NOW
 * ASSERTS MORE THAN PRESENCE. The previous wording asserted a capability absolute about four
 * third-party products with no source behind it. Gap-closure research refuted its premise —
 * `.planning/phases/29.1-per-role-model-assignment/29.1-RESEARCH.md` §"Host-CLI per-agent model
 * support", where the superseded sentence is recorded verbatim, this repository annotating rather
 * than rewriting; all four of those CLIs document a per-agent `model` field. The CONCLUSION — that
 * the dial does not reach them — survived, but for a different reason, one that is a fact about THIS
 * repository and is provable here: grugops generates per-agent adapters at `.claude/agents/` alone.
 * The retired wording is deliberately NOT quoted anywhere in this module. An oracle that pins a
 * sentence propagates it, and the round that had to delete this one found that the pin was the
 * mechanism by which an unsourced claim reached every other surface. So the cases below assert the
 * ATTRIBUTION instead: every host CLI the sentence NAMES must carry a citation line beside it.
 *
 * WHAT THAT STILL DOES NOT CATCH, stated rather than implied: a SECOND sentence contradicting this
 * one, added elsewhere in the authority, leaves every case here green. The presence direction pins
 * one sentence, not the absence of a competing one. The compensating control is the negative grep
 * recorded in `.planning/phases/29.1-per-role-model-assignment/29.1-10-SUMMARY.md`, run over the
 * whole shipped tree at plan close, and phase verification re-runs it.
 *
 * THE SENTENCE CHANGED AGAIN ON 2026-10-18 (quick task 261018-hs8 fix pass, review WR-01). That task made install write
 * one launch agent (an agent definition) for OpenCode, GitHub Copilot CLI and Antigravity CLI, so the stated reason,
 * that the kit wrote no agent definition at all for those hosts, became false while the conclusion (neither dial
 * reaches them) still held. The reason now says what is true: no per-role agent definition is emitted, and the one
 * launch agent carries no `model` or effort field. As above, the superseded wording is not quoted here; it is
 * recorded verbatim in the task's SUMMARY
 * (`.planning/quick/261018-hs8-launch-agent-adapters-for-opencode-copil/261018-hs8-SUMMARY.md`, "Fix pass (D-06)").
 * The unknown clause below changed in the same edit, for the same reason.
 *
 * THE SENTENCE CHANGED AGAIN ON 2026-12-03 (plan 47-06, HOST-03, D-22, D-33). `models.hosts` gives the model dial a
 * way to reach each other host's role sub-agent adapters, so "the dials reach Claude Code only" stopped being true of
 * the model dial. The new sentence says the dial reaches the Claude Code adapters directly and every other host only
 * through the user's own map, and keeps the per-agent clause that names the hosts which accept a `model` field. The
 * effort dial's Claude-Code-only scope moved to its own sentence in the same paragraph.
 */
const SCOPE_SENTENCE =
  "The model dial reaches the Claude Code adapters directly, and it reaches each other host's role sub-agent " +
  "adapters only through `models.hosts.<host>`, which maps the aliases the dial resolves (`opus`, `sonnet`, " +
  "`haiku`) to model strings the user chooses: although Codex CLI, OpenCode and GitHub Copilot CLI each accept a " +
  "per-agent `model` field in their own agent-definition formats, grugops ships no other vendor's model name.";

/**
 * THE PI CLAUSE (plan 34-07, D-12), verbatim, on the same physical line as the scope sentence.
 *
 * Pi is deliberately NOT in the scope sentence's per-agent clause: core Pi ships no sub-agents, and the per-agent
 * `model` field comes from the `pi-subagents` package (plan 47-06 rewrote the clause to say so). So Pi gets its own
 * clause, whose subject is the host it names. The host is read off the clause's grammar by `namedNoSubAgentHost()`
 * below, never off the registry, so a Pi clause naming a host the registry does not carry is a red rather than a
 * silent agreement.
 */
const PI_CLAUSE =
  "Pi ships no sub-agents in its core; the `pi-subagents` package adds them, with a per-agent `model` field, and " +
  "grugops does not configure Pi's own thinking level.";

/** The predicate that follows the host name at the start of the no-sub-agents clause. */
const NO_SUB_AGENTS_PREDICATE = " ships no sub-agents";

/**
 * THE UNKNOWN CLAUSE (plan 34.1-04, D-12; rewritten by plan 47-06, D-26), verbatim, on the same physical line as the
 * scope sentence and the Pi clause.
 *
 * Antigravity CLI is in neither the per-agent clause nor the Pi clause, because its `model` field takes only three
 * values. It gets a clause of its own whose subject is the host it names, read off the clause's grammar by
 * `namedUnknownClauseHost()` below, never off the registry. The clause also carries the one run-time unknown: whether
 * each host honours the field at run time stays `UNKNOWN - verify` until a named human runs it live (D-26).
 */
const UNKNOWN_CLAUSE =
  "Antigravity CLI accepts a per-agent `model` field only as `inherit`, `flash` or `pro`, so its map takes only " +
  "those values, and whether each host honours the field at run time is `UNKNOWN - verify` until a named human " +
  "runs it live.";

/** The words that open the unknown clause, before the host name (none: the host opens it), and the predicate after it. */
const UNKNOWN_CLAUSE_OPEN = "";
const UNKNOWN_CLAUSE_PREDICATE = " accepts a per-agent `model` field only as";

/**
 * THE EFFORT SENTENCE (plan 47-06, D-33), verbatim, on the same physical line as the scope sentence: the effort dial
 * still reaches Claude Code only.
 */
const EFFORT_SCOPE_SENTENCE =
  "The effort dial reaches Claude Code only: no reasoning-effort or thinking field is written on another host in " +
  "this release.";

/** The heading that opens the authority's scope section — the left bound of every section-scoped read. */
const SCOPE_SECTION_HEADING = "## Host-CLI scope of the model and effort dials";

/** The line that opens the citation block, and the left bound of the citation-line extraction. */
const CITATION_BLOCK_HEADING = "References for each host CLI named above";

/** The retrieval dates the citation block heading states, one per retrieval round. */
const CITATION_RETRIEVAL_DATES = [
  "Codex CLI, Antigravity CLI and OpenCode retrieved 2026-12-02",
  "GitHub Copilot CLI and Pi retrieved 2026-12-03",
] as const;

/**
 * The assumption-A1 block's OWN anchor.
 *
 * REPAIRED IN THE SAME EDIT THAT ADDED RESIDUALS R1-R3. The A1 case used to locate its block with
 * `indexOf("UNKNOWN - verify")` — the FIRST marker in the file — which was sound only while the
 * authority carried exactly one. That premise is now false: it carries four. A case that anchors on
 * "the first of a kind" silently re-targets the moment a second one lands above it, and the failure
 * is not visible in a green run. It anchors on its own block instead.
 */
const A1_ANCHOR = "the alias vocabulary (assumption A1, recorded confidence low)";

/**
 * The disclosed residuals in the authority, each pinned by its OWN anchor rather than by position.
 *
 * PROMOTE TRIGGER: a fourth residual is added to this array in the same commit that writes it into
 * the document, and moves UNKNOWN_VERIFY_MARKER_COUNT with it.
 */
const RESIDUAL_ANCHORS = [
  "R1, the vendor findings are point-in-time reads",
  "R2, Copilot CLI's `model` property at run time",
  "R3, whether grugops should emit for the other host CLIs",
] as const;

/**
 * THE SPAWN-PATH CLAUSE (plan 47-07, D-26), verbatim, in "The other host CLIs" bullet of the authority: every other
 * host now gets a generated role sub-agent set. Plan 47-20 (review IN-01) rewrote it: a named human ran the spawn path
 * live on 2026-12-03, it passed on Codex, OpenCode, Copilot and Pi (each named with its registry sub-agent live note, held by
 * install/host-entry-docs.test.ts LIVE-4), and the Antigravity path alone stayed `UNKNOWN - verify` because its run
 * failed. Plan 47-33 rewrote it again after the third Antigravity run passed: the clause now gives that run's
 * registry note, so it carries no marker, and the count below drops by one through the occurrences() term.
 */
const SPAWN_PATH_CLAUSE =
  "and Pi (verified live on 2026-12-03 on Pi 1.8.0). The\n  Antigravity path failed on 2026-12-03 and 2026-12-06, then passed a third run (verified live on\n  2026-12-07 on Antigravity CLI 1.5.25).";

/**
 * Every `UNKNOWN - verify` marker in the authority document, pinned as a NUMBER.
 *
 * Four until plan 47-07: assumption A1, plus residuals R1, R2 and R3; the unknown clause and (plan 47-07) the
 * spawn-path clause each add their own. This number exists so a fifth marker
 * cannot arrive silently — the previous shape of the A1 case measured "whichever marker comes
 * first", so a new one landing above A1 would have changed what an existing case measured without
 * changing any assertion. Now the count moves in the commit that adds the marker, and the reader of
 * that diff is told a residual was disclosed.
 *
 * PROMOTE TRIGGER: a new `UNKNOWN - verify` in agent-factory/packaging/subagent.frontmatter.md.
 */
const UNKNOWN_VERIFY_MARKER_COUNT =
  1 +
  RESIDUAL_ANCHORS.length +
  occurrences(UNKNOWN_CLAUSE, "UNKNOWN - verify") +
  occurrences(SPAWN_PATH_CLAUSE, "UNKNOWN - verify");

/**
 * The host CLIs the scope paragraph names OTHER THAN Claude Code, DERIVED FROM THE DOCUMENT'S OWN
 * GRAMMAR and compared against the host registry, never hand-listed (plan 34-07, D-11, D-12).
 *
 * Two clauses name hosts: the scope sentence's per-agent clause ("although <hosts> each accept a
 * per-agent ...") and the Pi clause ("<host> ships no sub-agents"). Their union is what the
 * paragraph makes a claim about, and it must equal the registry's hosts that dispatch roles
 * sequentially (every host that is not Claude Code), in both directions. The count is asserted
 * against HOST_TOOL_COUNT minus the spawn rows, so a host added to the registry without a clause,
 * or a clause naming a host the registry does not carry, both go red.
 */
function namedPerAgentClauseHosts(): string[] {
  const open = "although ";
  const close = " each accept a per-agent";
  const from = SCOPE_SENTENCE.indexOf(open);
  const to = SCOPE_SENTENCE.indexOf(close);
  if (from === -1 || to === -1 || to <= from) {
    throw new Error(
      "model-dial oracle: PREMISE VIOLATED — the scope sentence no longer carries the clause that " +
        "ENUMERATES the host CLIs with a per-agent `model` field, so the set the citation block must " +
        "cover cannot be derived from it. Refusing to fall back to a hand-list. Remedy: keep the " +
        "enumerating clause, or move this derivation in the same commit that changes the sentence's shape.",
    );
  }
  return SCOPE_SENTENCE.slice(from + open.length, to)
    .split(/,\s*|\s+and\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function namedNoSubAgentHost(): string {
  const at = PI_CLAUSE.indexOf(NO_SUB_AGENTS_PREDICATE);
  if (at <= 0) {
    throw new Error(
      `model-dial oracle: PREMISE VIOLATED — the Pi clause does not open with "<host>${NO_SUB_AGENTS_PREDICATE}", so the host it names cannot be read off it`,
    );
  }
  return PI_CLAUSE.slice(0, at).trim();
}

function namedUnknownClauseHost(): string {
  const at = UNKNOWN_CLAUSE.indexOf(UNKNOWN_CLAUSE_PREDICATE);
  if (!UNKNOWN_CLAUSE.startsWith(UNKNOWN_CLAUSE_OPEN) || at <= UNKNOWN_CLAUSE_OPEN.length) {
    throw new Error(
      `model-dial oracle: PREMISE VIOLATED — the unknown clause does not read "${UNKNOWN_CLAUSE_OPEN}<host>${UNKNOWN_CLAUSE_PREDICATE}", ` +
        "so the host it names cannot be read off it. Refusing to fall back to a hand-list.",
    );
  }
  return UNKNOWN_CLAUSE.slice(UNKNOWN_CLAUSE_OPEN.length, at).trim();
}

/** The union of the hosts the scope paragraph names, in document order. */
function namedOtherHostClis(): string[] {
  return [...namedPerAgentClauseHosts(), namedNoSubAgentHost(), namedUnknownClauseHost()];
}

/** The registry's hosts that do not spawn sub-agents: every host the scope paragraph must name. */
function registryOtherHostNames(): string[] {
  return HOST_TOOLS.filter((h) => h.dispatch === "sequential").map((h) => h.name);
}

/** The registry's spawn rows: the hosts the dials DO reach. */
const SPAWN_HOST_COUNT = HOST_TOOLS.filter((h) => h.dispatch === "spawn").length;

const surfaces = Object.entries(SURFACE_ROLES).map(([role, rel]) => ({
  role,
  rel,
  abs: join(ROOT, rel),
}));

/**
 * THE PREMISE, ADJUDICATED AT MODULE LOAD — before any describe body opens a file.
 *
 * Written this way after the vacuity mutation was actually run: with the roster shortened to two,
 * the FIRST eager read inside a describe body threw "no surface registered under the role ...", the
 * file failed to COLLECT, and the cardinality case that exists to catch precisely that never
 * executed. A floor that a mutation reaches only after the harness has already died is a floor
 * nobody has tested. So the premise is asserted here, at load, and it names itself when it breaks.
 */
function assertRosterPremise(): void {
  const roles = Object.keys(SURFACE_ROLES);
  if (roles.length !== SURFACE_COUNT || surfaces.length !== SURFACE_COUNT) {
    // NAMES THE SURFACES, not only the counts. A count tells the reader that something moved; the
    // two difference lists tell them WHICH file, and in WHICH direction — a roster entry the scan
    // did not find, or a document the scan found that the roster does not carry.
    const derived = derivedDialSurfaces().prose;
    const rostered = Object.values(SURFACE_ROLES) as readonly string[];
    const missingFromRoster = derived.filter((rel) => !rostered.includes(rel));
    const missingFromDerivation = rostered.filter((rel) => !derived.includes(rel));
    throw new Error(
      `model-dial oracle: PREMISE VIOLATED — the surface roster names ${String(roles.length)} ` +
        `surface(s) [${roles.join(", ")}] and produced ${String(surfaces.length)} derived entr(ies), ` +
        `but the RUN-TIME SCAN found ${String(SURFACE_COUNT)} dial-discussing prose surface(s): ` +
        `[${derived.join(", ")}]. Derived but NOT in the roster: ` +
        `[${missingFromRoster.join(", ") || "none"}]. In the roster but NOT derived: ` +
        `[${missingFromDerivation.join(", ") || "none"}]. Refusing to report agreement across a ` +
        "roster of the wrong size — a SHORT roster agrees over a subset and an EMPTY one agrees " +
        "over nothing, and both of those are green runs. THE EXPECTED NUMBER IS NO LONGER A " +
        "LITERAL: it comes from the scan, so this cannot be silenced by moving a constant. Remedy: " +
        "restore the missing surface, or add the new one to SURFACE_ROLES under the role it plays " +
        "in D-13's shape.",
    );
  }
}
assertRosterPremise();

/** Occurrences of `needle` in `hay`, by exact code-point substring. Split-based, so it cannot regex. */
function occurrences(hay: string, needle: string): number {
  return hay.split(needle).length - 1;
}

/** Read a surface by its role name, refusing rather than returning "" for a surface that is absent. */
function readSurface(role: keyof typeof SURFACE_ROLES): string {
  const entry = surfaces.find((s) => s.role === role);
  if (entry === undefined) throw new Error(`model-dial oracle: no surface registered under the role "${role}"`);
  if (!existsSync(entry.abs)) throw new Error(`model-dial oracle: surface "${role}" is missing at ${entry.rel}`);
  return readFileSync(entry.abs, "utf8");
}

/**
 * The authority's scope section: from its heading to the NEXT top-level heading, or to end of file.
 *
 * BOUNDED ON THE RIGHT ON PURPOSE. The section is the LAST one in the document today, so the bound
 * lands on end-of-file either way — which is exactly why the bound is written now rather than when
 * it first matters. A section reader that searches to EOF is not reading a section; it adopts every
 * later block that happens to be appended after it, and the day someone appends one, assertions
 * written about THIS section start passing on someone else's text.
 */
function scopeSection(): string {
  const authority = readSurface("authority");
  const at = authority.indexOf(SCOPE_SECTION_HEADING);
  if (at === -1) {
    throw new Error(
      `model-dial oracle: the authority ${SURFACE_ROLES.authority} does not carry the section ` +
        `heading "${SCOPE_SECTION_HEADING}" — refusing to read a section that is not there`,
    );
  }
  const rest = authority.slice(at + SCOPE_SECTION_HEADING.length);
  const next = rest.indexOf("\n## ");
  return next === -1 ? rest : rest.slice(0, next);
}

/**
 * The citation lines beneath the citation block's heading — the run of non-blank lines that follows
 * it, stopping at the first blank line. Derived rather than counted from a literal, so a citation
 * dropped from the document shortens this array instead of leaving a stale number standing.
 */
function citationLines(): string[] {
  const section = scopeSection();
  const at = section.indexOf(CITATION_BLOCK_HEADING);
  if (at === -1) {
    throw new Error(
      "model-dial oracle: the scope section does not carry the citation block heading " +
        `"${CITATION_BLOCK_HEADING}" — the sentence makes claims about four third-party products ` +
        "and this repository's hard rule is that such a claim ships with a named source",
    );
  }
  const out: string[] = [];
  for (const line of section.slice(at).split("\n").slice(1)) {
    if (line.trim().length === 0) break;
    out.push(line);
  }
  return out;
}

/**
 * Every closed set DECLARED in `text` under `marker`, one array per declaration site.
 *
 * The grammar is uniform at every site: the marker, then a run of backticked members, terminated by
 * the first `.`, `;`, `|` or line break. The terminator set includes `|` because two of the sites sit
 * inside a markdown table cell, where the sentence's own full stop is not the only boundary.
 */
function declaredSets(text: string, marker: string): string[][] {
  const found: string[][] = [];
  let from = 0;
  for (;;) {
    const at = text.indexOf(marker, from);
    if (at === -1) break;
    const rest = text.slice(at + marker.length);
    let end = rest.length;
    for (const stop of [".", ";", "|", "\n"]) {
      const i = rest.indexOf(stop);
      if (i !== -1 && i < end) end = i;
    }
    const clause = rest.slice(0, end);
    found.push([...clause.matchAll(/`([^`]+)`/g)].map((m) => m[1]));
    from = at + marker.length;
  }
  return found;
}

// ── THE CROSS-DOCUMENT SECTION CITATION, AND THE ONE FORM BOTH SIDES ARE COMPARED IN ────────────
//
// WHAT WAS WRONG, MEASURED RATHER THAN QUOTED (round-3 gap 4). The packaging authority's `model`
// bullet defers the whole-file precedence rule to a NAMED SECTION of the config field reference —
// "that section is the single authority for the rule and the only place this kit states it". It is
// the only pointer to that rule the kit ships. Nothing asserted the section was there. Measured this
// session on the tree as plan 29.1-19 left it: renaming `### `models` sub-fields` in
// `agent-factory/config/factory.config.md` to `### `models` field sub-keys` left this file at
// **34 passed (34)**. The round-3 verifier measured the same silence at 33 passed on the pre-19
// tree. A pointer to a fact that is not there is the defect class this module's own prose names.
//
// THE MEASUREMENT THAT CHOSE THE DESIGN, TAKEN BEFORE THE PREDICATE WAS WRITTEN. The two spellings
// are NOT byte-equal on a correct tree:
//   citation, `subagent.frontmatter.md` line 206 : `### models sub-fields`   (field name BARE)
//   heading,  `factory.config.md`      line 121 : ### `models` sub-fields    (field name in BACKTICKS)
// The heading carries the inline code delimiters the citing sentence omits. A byte-equality
// predicate would therefore be RED on a tree where nothing is wrong. So the comparison runs through
// a DECLARED CANONICAL FORM — `citableForm` below — applied by one function to BOTH sides. Two
// independent normalisations, one per side, would be the second grammar this repository has ratified
// against: define what a value may BE, once, and compare against that.

/** The marker a third-level heading opens with, shared by the heading reader and the citation's own text. */
const SECTION_HEADING_MARKER = "### ";

/** The opening delimiter of a section citation: an inline code span whose content is a `### ` heading. */
const SECTION_CITATION_OPEN = "`" + SECTION_HEADING_MARKER;

/** The delimiter that closes an inline code span. */
const SECTION_CITATION_CLOSE = "`";

/**
 * THE CITABLE FORM OF A HEADING — one declared canonical form, and the only normalisation in this
 * file. Both a heading line and a citation of that heading go through THIS function; neither side
 * has a normalisation of its own.
 *
 * THIS IS A DECLARED FORM, NOT A PARSER. It strips inline code delimiters and normalises trailing
 * whitespace, and it does nothing else — no case folding, no Unicode normalisation, no punctuation
 * classes. A form that tried to be a markdown parser would be a second grammar competing with the
 * one the documents are written in, and a second grammar in this file is the failure mode this
 * repository has repeatedly paid for. If a future citation cannot be brought under this form, the
 * remedy is to change the citation's SPELLING, not to widen the form.
 *
 * ITS RISK IS COLLISION, AND THAT RISK IS ASSERTED, NOT ARGUED. Any normalisation can map two
 * distinct headings onto one form, which would land a citation on the WRONG section while reporting
 * a match. The injectivity floor below asserts the cited surface's citable forms are as many as its
 * headings, so a collision is a named finding rather than a silent mislanding.
 */
function citableForm(line: string): string {
  return line.replace(/`/g, "").trimEnd();
}

/** The third-level headings `text` carries, as whole lines — the citable surface of a document. */
function sectionHeadingsIn(text: string): string[] {
  return text.split("\n").filter((line) => line.startsWith(SECTION_HEADING_MARKER));
}

/**
 * Every cross-document section name `text` CITES, bounded at both ends.
 *
 * BOUNDED THE WAY `scopeSection()` ABOVE IS BOUNDED, and for the same recorded reason: a reader that
 * runs to end of file when its close is missing is not reading a citation, it adopts the remainder of
 * the document and then reports whatever that remainder happens to contain. An unclosed span THROWS
 * BY NAME here rather than returning a citation nobody wrote.
 */
function sectionCitationsIn(text: string): string[] {
  const out: string[] = [];
  let from = 0;
  for (;;) {
    const at = text.indexOf(SECTION_CITATION_OPEN, from);
    if (at === -1) break;
    const contentAt = at + SECTION_CITATION_CLOSE.length;
    const close = text.indexOf(SECTION_CITATION_CLOSE, contentAt);
    if (close === -1) {
      throw new Error(
        "model-dial oracle: UNCLOSED SECTION CITATION — an inline code span opening " +
          `${JSON.stringify(SECTION_CITATION_OPEN)} at offset ${String(at)} is never closed by ` +
          `${JSON.stringify(SECTION_CITATION_CLOSE)}. Refusing to read to end of file: an unbounded ` +
          "citation adopts the rest of the document and then matches, or fails to match, on text " +
          "nobody wrote as a citation. Remedy: close the span.",
      );
    }
    out.push(text.slice(contentAt, close));
    from = close + SECTION_CITATION_CLOSE.length;
  }
  return out;
}

/**
 * The number of cross-document section citations the packaging authority carries — ONE today, the
 * deferral of the whole-file precedence rule to the config field reference.
 *
 * PINNED TWO-SIDED so a SECOND citation must be argued rather than absorbed. A set that grows
 * silently is this repository's named second systemic failure class; the remedy it has ratified is
 * to derive the set and assert its cardinality, which is what the case below does.
 *
 * PROMOTE TRIGGER: a second citation moves this number in the commit that writes it.
 */
const AUTHORITY_SECTION_CITATIONS = 1;

/**
 * The citations in `authorityText` whose citable form is NOT a citable heading form of
 * `citedSurfaceText` — empty when every citation lands.
 *
 * ONE PREDICATE, USED BY BOTH THE LIVE CASE AND THE SYNTHETIC ONE, so the synthetic proof is a proof
 * about the predicate the live tree is judged by rather than about a second copy of it.
 */
function unlandedCitations(authorityText: string, citedSurfaceText: string): string[] {
  const forms = new Set(sectionHeadingsIn(citedSurfaceText).map(citableForm));
  return sectionCitationsIn(authorityText).filter((cited) => !forms.has(citableForm(cited)));
}

/** The failure text a citation that did not land prints: the citation, then the headings that DO exist. */
function unlandedCitationReport(unlanded: readonly string[], citedSurfaceText: string): string {
  return (
    `${String(unlanded.length)} section citation(s) do not land: [${unlanded.join(" | ")}]. ` +
    `The cited surface carries these headings: [${sectionHeadingsIn(citedSurfaceText).join(" | ")}]. ` +
    "A pointer to a section that is not there sends every reader of the kit's only statement of the " +
    "precedence rule nowhere. Remedy: restore the heading, or move the citation in the same commit " +
    "that renames it."
  );
}

describe("model dial — the surface roster is adjudicated BEFORE any content assertion (MODEL-06)", () => {
  it("derives EXACTLY the scanned number of surfaces, pinned two-sided — the vacuity floor", () => {
    // TWO ASSERTIONS, AND THEY ARE NOT A DUPLICATE PAIR — recorded because finding IN-03 was about
    // exactly this line. `Object.keys(SURFACE_ROLES)` reads the ROSTER OBJECT; `surfaces` reads the
    // ARRAY BUILT FROM IT by the `Object.entries(...).map` above. Those are two different
    // derivations, and a mutation to either one alone must break this case, so both are stated.
    //
    // THE TWO BOUNDS ASSERTIONS THAT USED TO SIT HERE ARE GONE (IN-03). A lower-bound and an
    // upper-bound assertion on the same number were STRICTLY IMPLIED by the `toHaveLength`
    // immediately above them: they could not fail on any input that assertion accepted, so they
    // added no discrimination and cost a reader four assertions to find two facts. Their matcher
    // names are deliberately not spelled here, so a grep for a surviving bounds assertion in this
    // file returns zero rather than returning this comment.
    //
    // AND SURFACE_COUNT IS NO LONGER A LITERAL. It is the length of the run-time scan, so this
    // floor now compares the hand roster against something that is not the hand roster.
    expect(Object.keys(SURFACE_ROLES)).toHaveLength(SURFACE_COUNT);
    expect(surfaces).toHaveLength(SURFACE_COUNT);
  });

  it("the surface roster equals the set derived from the kit authority at run time", () => {
    // BOTH DIRECTIONS, REPORTED SEPARATELY, because they are two different mistakes with two
    // different remedies. A roster entry the scan did not find means a surface stopped discussing
    // the dial (or was renamed); a scanned file the roster does not carry means a fourth document
    // started discussing the resolver without joining D-13's shape. The second is the direction the
    // pre-fix hand-typed count structurally could not fail on.
    const { prose, registers } = derivedDialSurfaces();
    const rostered = [...(Object.values(SURFACE_ROLES) as readonly string[])].sort();

    // The floor first: a scan that found nothing would make both difference lists empty and this
    // case would agree over nothing. The corpus premise is asserted for the same reason one level
    // down — a SHORT corpus is invisible in a green run.
    expect(prose.length, "the run-time scan must find at least one dial surface").toBeGreaterThan(0);
    expect(corpusPremiseGaps(dialCandidateCorpus()), "the corpus must cover what the kit ships").toEqual(
      [],
    );

    expect(prose.filter((rel) => !rostered.includes(rel)), "derived but NOT in the roster").toEqual([]);
    expect(rostered.filter((rel) => !prose.includes(rel)), "in the roster but NOT derived").toEqual([]);

    // The register arm is asserted too, so the partition cannot quietly grow into a filter: only
    // the file the audit authority itself names may sit outside the prose set.
    expect(registers.filter((rel) => rel !== REGISTRY_PATH)).toEqual([]);
  });

  it("every derived surface exists on disk, naming any that does not", () => {
    const missing = surfaces.filter((s) => !existsSync(s.abs)).map((s) => `${s.role} → ${s.rel}`);
    expect(missing).toEqual([]);
  });

  it("every derived surface carries bytes — an empty surface agrees with everything", () => {
    const empty = surfaces.filter((s) => readFileSync(s.abs, "utf8").trim().length === 0).map((s) => s.rel);
    expect(empty).toEqual([]);
  });
});

describe("model dial — one authority for the Claude-Code-only scope statement (D-13, MODEL-06)", () => {
  it("the scope sentence is PRESENT in the packaging authority, exactly once", () => {
    expect(occurrences(readSurface("authority"), SCOPE_SENTENCE)).toBe(1);
  });

  it("the Pi clause is PRESENT in the scope section, exactly once, on the scope sentence's line, and ABSENT from the config field reference (D-12)", () => {
    expect(occurrences(readSurface("authority"), PI_CLAUSE)).toBe(1);
    expect(occurrences(scopeSection(), PI_CLAUSE)).toBe(1);
    const line = scopeSection().split("\n").find((l) => l.includes(SCOPE_SENTENCE)) ?? "";
    expect(line, "the Pi clause must sit in the same paragraph as the scope sentence").toContain(PI_CLAUSE);
    expect(occurrences(readSurface("pointer"), PI_CLAUSE)).toBe(0);
  });

  it("the hosts the scope paragraph names equal the registry's non-spawn hosts, in both directions (D-11, D-12)", () => {
    const named = namedOtherHostClis();
    const registry = registryOtherHostNames();
    // The count is derived from the registry's own pin, not typed here.
    expect(SPAWN_HOST_COUNT, "PREMISE: the registry must carry at least one spawn host (Claude Code)").toBeGreaterThan(0);
    expect(registry).toHaveLength(HOST_TOOL_COUNT - SPAWN_HOST_COUNT);
    expect(named).toHaveLength(HOST_TOOL_COUNT - SPAWN_HOST_COUNT);
    expect(new Set(named).size, "a host named twice is a duplicate, not coverage").toBe(named.length);
    expect(named.filter((h) => !registry.includes(h)), "named in the scope paragraph but not a non-spawn registry host").toEqual([]);
    expect(registry.filter((h) => !named.includes(h)), "a non-spawn registry host the scope paragraph does not name").toEqual([]);
  });

  it("the per-agent clause does not name the no-sub-agents host — Pi has no per-agent `model` field", () => {
    expect(namedPerAgentClauseHosts()).not.toContain(namedNoSubAgentHost());
  });

  it("the unknown clause is PRESENT in the scope section, exactly once, on the scope sentence's line, carries one `UNKNOWN - verify`, and is ABSENT from the config field reference (plan 34.1-04, D-12)", () => {
    expect(occurrences(readSurface("authority"), UNKNOWN_CLAUSE)).toBe(1);
    expect(occurrences(scopeSection(), UNKNOWN_CLAUSE)).toBe(1);
    const line = scopeSection().split("\n").find((l) => l.includes(SCOPE_SENTENCE)) ?? "";
    expect(line, "the unknown clause must sit in the same paragraph as the scope sentence").toContain(UNKNOWN_CLAUSE);
    expect(occurrences(UNKNOWN_CLAUSE, "UNKNOWN - verify")).toBe(1);
    expect(occurrences(readSurface("pointer"), UNKNOWN_CLAUSE)).toBe(0);
  });

  it("the effort sentence is PRESENT in the scope section, exactly once, on the scope sentence's line, and ABSENT from the config field reference (plan 47-06, D-33)", () => {
    expect(occurrences(readSurface("authority"), EFFORT_SCOPE_SENTENCE)).toBe(1);
    const line = scopeSection().split("\n").find((l) => l.includes(SCOPE_SENTENCE)) ?? "";
    expect(line, "the effort sentence must sit in the same paragraph as the scope sentence").toContain(EFFORT_SCOPE_SENTENCE);
    expect(occurrences(readSurface("pointer"), EFFORT_SCOPE_SENTENCE)).toBe(0);
  });

  it("the unknown-clause host is named by neither the per-agent clause nor the Pi clause", () => {
    const host = namedUnknownClauseHost();
    expect(namedPerAgentClauseHosts()).not.toContain(host);
    expect(namedNoSubAgentHost()).not.toBe(host);
  });

  it("the scope sentence is ABSENT from the config field reference — the no-restatement direction", () => {
    // The pointing document is not permitted its own copy of the claim. This is the direction that
    // makes "one authority" mechanical rather than aspirational.
    expect(occurrences(readSurface("pointer"), SCOPE_SENTENCE)).toBe(0);
  });

  it("the config field reference POINTS AT the authority by literal path", () => {
    expect(readSurface("pointer")).toContain(SURFACE_ROLES.authority);
  });

  it("the authority names its own section, so the pointer's reader lands somewhere", () => {
    expect(readSurface("authority")).toContain(SCOPE_SECTION_HEADING);
    expect(readSurface("pointer")).toContain(SCOPE_SECTION_HEADING.slice("## ".length));
  });

  // (Plan 29.1-20, round-3 gap 4) THE OTHER DIRECTION OF THE SAME OBLIGATION. The case above asserts
  // the POINTING document's reader lands: the pointer names a section the authority carries. This
  // one asserts the AUTHORITY'S reader lands: the authority cites a section of the config field
  // reference, and until now nothing said that section existed. Measured: renaming it left this file
  // green at 34 passed. These are two different pointers in two different directions and neither
  // case duplicates the other.
  it("every section this authority cites by name exists as a heading in the surface it cites", () => {
    const authority = readSurface("authority");
    const citedSurface = readSurface("pointer");

    // THE CITED SURFACE IS DERIVED FROM THE CITING SENTENCE, NOT ASSUMED. The region that carries the
    // citation must NAME the document being cited, by the basename of the roster's `pointer` entry
    // rather than by a path typed here. If the authority ever cites a DIFFERENT document, this line
    // reds instead of the oracle silently going on checking the wrong file.
    const citingRegion = modelBulletRegion();
    const citedBasename = SURFACE_ROLES.pointer.slice(SURFACE_ROLES.pointer.lastIndexOf("/") + 1);
    expect(
      citingRegion,
      `the region carrying the section citation must NAME the document it cites (${citedBasename}), so this oracle reads the surface the sentence actually points at`,
    ).toContain(citedBasename);

    // THE CITATION SET, DERIVED AND PINNED TWO-SIDED. A second cross-document section citation is a
    // red that must be argued, not a member absorbed into a growing hand-list.
    const citations = sectionCitationsIn(authority);
    expect(citations.length, "PREMISE: the authority must carry at least one section citation — an empty citation set lands vacuously").toBeGreaterThan(0);
    expect(
      citations.length,
      `the authority carries ${String(citations.length)} cross-document section citation(s) [${citations.join(" | ")}] and AUTHORITY_SECTION_CITATIONS pins ${String(AUTHORITY_SECTION_CITATIONS)}`,
    ).toBe(AUTHORITY_SECTION_CITATIONS);
    // …and every one of them sits inside the region that names the cited document, so the derivation
    // above is not naming one document while a citation elsewhere points at another.
    expect(
      sectionCitationsIn(citingRegion),
      "every section citation the authority carries must sit in the region that names the cited document",
    ).toEqual(citations);

    // MEMBERSHIP, THROUGH THE ONE CANONICAL FORM. Both sides go through `citableForm`; neither has a
    // normalisation of its own.
    const unlanded = unlandedCitations(authority, citedSurface);
    expect(unlanded, unlandedCitationReport(unlanded, citedSurface)).toEqual([]);
  });

  // (Plan 29.1-20) THE COLLISION FLOOR, ASSERTED BEFORE THE FORM IS TRUSTED. A canonical form that
  // merged two distinct headings would land a citation on the WRONG section while reporting a match,
  // and a green run would say nothing about which section the reader was sent to.
  it("the citable form cannot merge two distinct sections of the cited surface", () => {
    const citedSurface = readSurface("pointer");
    const headings = sectionHeadingsIn(citedSurface);
    expect(
      headings.length,
      "PREMISE: the cited surface must carry third-level headings — an empty heading set makes the injectivity floor vacuous",
    ).toBeGreaterThan(0);
    const forms = new Set(headings.map(citableForm));
    expect(
      forms.size,
      `the citable form merged two headings: ${String(headings.length)} heading(s) produced only ${String(forms.size)} distinct citable form(s). A merged form lands a citation on a section its author did not name. Headings: [${headings.join(" | ")}]`,
    ).toBe(headings.length);
    // No form is blank — a form that emptied its input would collide with every other empty one and
    // would make every membership test below trivially true.
    expect([...forms].filter((f) => f.trim().length === 0)).toEqual([]);
  });

  // (Plan 29.1-20) THE PIN PROVEN ON DOCUMENTS THE READER HAS NEVER SEEN. This case never opens the
  // tree: it is the whole proof on its own, and it stays true in a repository where both shipped
  // documents have been rewritten.
  it("a citation naming a heading the cited surface does not carry is RED — proven on synthetic documents", () => {
    const synthSurface = ["# A surface", "", "### `alpha` sub-fields", "", "### `beta` sub-fields", ""].join("\n");
    const synthAuthorityLands = "…is stated in the `### alpha sub-fields` section of that document.";
    const synthAuthorityOrphan = "…is stated in the `### gamma sub-fields` section of that document.";

    // THE DISCRIMINATION, BOTH DIRECTIONS ON THE SAME PREDICATE. A citation whose heading exists
    // lands; one whose heading does not is reported by name. Without the first assertion the second
    // would also pass for a predicate that called everything unlanded.
    expect(
      unlandedCitations(synthAuthorityLands, synthSurface),
      "a citation whose heading EXISTS must land — this arm is what stops the predicate from calling everything unlanded",
    ).toEqual([]);
    expect(unlandedCitations(synthAuthorityOrphan, synthSurface)).toEqual(["### gamma sub-fields"]);

    // …and the report a red prints names the citation AND lists what the surface does carry, so the
    // failure is actionable without opening either document.
    const report = unlandedCitationReport(
      unlandedCitations(synthAuthorityOrphan, synthSurface),
      synthSurface,
    );
    expect(report).toContain("### gamma sub-fields");
    expect(report).toContain("### `alpha` sub-fields");

    // THE CANONICAL FORM IS LOAD-BEARING, not decoration: the delimiter difference this plan measured
    // on the live tree is reproduced here, and the citation still lands.
    expect(
      unlandedCitations("`### alpha sub-fields`", "### `alpha` sub-fields"),
      "a citation and a heading differing ONLY in the inline code delimiters must match — this is the measured live shape",
    ).toEqual([]);

    // THE CITATION READER'S BOUND, PROVEN BY ITS NAMED THROW. An unclosed span must refuse rather
    // than run to end of file.
    expect(() => sectionCitationsIn("…the `### unclosed sub-fields section of that document.")).toThrow(
      /UNCLOSED SECTION CITATION/,
    );

    // THE CARDINALITY PIN IS LOAD-BEARING TOO: a second citation moves the derived number away from
    // AUTHORITY_SECTION_CITATIONS, which is what makes the two-sided assertion above red.
    expect(
      sectionCitationsIn("`### alpha sub-fields` and also `### beta sub-fields`").length,
      "CONTROL: a text carrying two citations must derive two — otherwise the two-sided pin above could not see a second citation arriving",
    ).toBe(AUTHORITY_SECTION_CITATIONS + 1);
  });

  it("the authority carries assumption A1 as an explicit `UNKNOWN - verify` naming CLAUDE.md", () => {
    const authority = readSurface("authority");
    expect(authority).toContain("UNKNOWN - verify");
    // ANCHORED ON A1's OWN BLOCK, not on the first marker in the file. The file carries four markers
    // now; "the first one" stopped being a description of A1 the moment residual R1 was written, and
    // a case that keeps measuring "the first one" measures a different block without saying so.
    expect(occurrences(authority, A1_ANCHOR)).toBe(1);
    const at = authority.indexOf(A1_ANCHOR);
    // The source has to travel WITH the marker, not merely exist somewhere else in the file.
    // The cited line number is read from the block and checked against CLAUDE.md itself, so a line moved by an edit
    // above it (plan 34.1-04 deleted a stack row and moved it from 84 to 83) is red here, not a stale citation.
    const cited = /`CLAUDE\.md` line (\d+)/.exec(authority.slice(at, at + 600));
    expect(cited, "A1's block names a CLAUDE.md line").not.toBeNull();
    const line = readSurface("hostGuidance").split("\n")[Number(cited![1]) - 1] ?? "";
    expect(line, `CLAUDE.md line ${cited![1]} is the \`model\` field row the aliases are sourced from`).toContain("**`model`**");
    for (const alias of MODEL_ALIASES) expect(line, `CLAUDE.md line ${cited![1]} does not carry ${alias}`).toContain(`\`${alias}\``);
  });

  it("the authority's spawn-path clause is present exactly once and carries no marker since plan 47-33 (plan 47-07, D-26)", () => {
    expect(occurrences(readSurface("authority"), SPAWN_PATH_CLAUSE)).toBe(1);
    expect(occurrences(SPAWN_PATH_CLAUSE, "UNKNOWN - verify")).toBe(0);
  });

  it("the authority's `UNKNOWN - verify` markers are pinned at the disclosed count", () => {
    // A NUMBER, so a fifth marker moves this line in the commit that writes it rather than silently
    // changing what a positional case measures. Two-sided: a marker DELETED is as red as one added.
    expect(occurrences(readSurface("authority"), "UNKNOWN - verify")).toBe(UNKNOWN_VERIFY_MARKER_COUNT);
    expect(UNKNOWN_VERIFY_MARKER_COUNT).toBeGreaterThan(RESIDUAL_ANCHORS.length);
  });

  it("each disclosed residual is present by its OWN anchor, exactly once, and sits AFTER A1", () => {
    const authority = readSurface("authority");
    const a1At = authority.indexOf(A1_ANCHOR);
    expect(a1At).toBeGreaterThan(-1);
    expect(RESIDUAL_ANCHORS).toHaveLength(3);
    const wrong = RESIDUAL_ANCHORS.filter(
      (a) => occurrences(authority, a) !== 1 || authority.indexOf(a) < a1At,
    );
    // Position is asserted because the ordering is load-bearing rather than aesthetic: A1 is the
    // block the CLAUDE.md-source case measures, and it is measured by anchor precisely so that this
    // ordering is a documented convention rather than a hidden dependency.
    expect(wrong).toEqual([]);
  });

  it("every host CLI the sentence NAMES carries a citation line — attribution, not bare assertion", () => {
    const named = namedOtherHostClis();
    // The vacuity floor first: an EMPTY derived set would make the coverage check below pass over
    // nothing, which is the failure mode that green runs never show. The number is the registry's.
    expect(named).toHaveLength(HOST_TOOL_COUNT - SPAWN_HOST_COUNT);
    const block = citationLines().join("\n");
    const uncited = named.filter((cli) => !block.includes(cli));
    expect(uncited).toEqual([]);
  });

  it("the citation block carries one dated, URL-bearing line per named CLI", () => {
    const lines = citationLines();
    expect(lines).toHaveLength(namedOtherHostClis().length);
    // A citation without a source is a citation in shape only. Each line must name a host.
    // A URL-bearing line names a host domain and a path: `<label>.<label>.../`. The top-level label is not a typed set
    // (plan 34.1-04 added `antigravity.google/`, whose top-level label a hand-typed list did not carry).
    const sourceless = lines.filter((l) => !/\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}\/[a-z0-9]/.test(l));
    expect(sourceless).toEqual([]);
    const heading = scopeSection().split("\n").find((l) => l.startsWith(CITATION_BLOCK_HEADING)) ?? "";
    const undated = CITATION_RETRIEVAL_DATES.filter((d) => !heading.includes(d));
    expect(undated).toEqual([]);
  });

});

describe("model dial — CLAUDE.md's row names this mechanism as its documented reason (MODEL-06)", () => {
  const amendedRows = (): string[] =>
    readSurface("hostGuidance").split("\n").filter((line) => line.includes(CLAUDE_ROW_KEY));

  it("the amended row exists exactly once", () => {
    expect(amendedRows()).toHaveLength(1);
  });

  it("the row keeps its three-column shape", () => {
    const cells = amendedRows()[0].split("|");
    // A leading and a trailing empty cell bracket a three-column markdown row.
    expect(cells).toHaveLength(5);
  });

  it("the row's REMEDY column names the dial and its resolver — the reason, not a reversal", () => {
    const remedy = amendedRows()[0].split("|")[3];
    expect(remedy).toContain("`models` dial");
    expect(remedy).toContain("scripts/model-tiers.ts");
    // The row is amended, never reversed: the session-inheriting value is still the stated default.
    expect(remedy).toContain("`model: inherit` (the documented default)");
  });
});

describe("model dial — no dial key ships in the kit or the seed config (D-04)", () => {
  // Both JSONs are held BYTE-IDENTICAL to each other by a live case in
  // scripts/check-foundation-guards.test.ts, so a `models` block written into one would require the
  // same block in the other. That case is a second, independent gate on this property; this one
  // states the property itself, which byte-identity alone does not (two identical files could both
  // carry the key).
  const jsonSurfaces = [
    "agent-factory/config/factory.config.json",
    "agent-factory/seed/.grugops/factory.config.json",
  ];

  it("derives both JSON surfaces and refuses a short list", () => {
    expect(jsonSurfaces).toHaveLength(2);
    expect(jsonSurfaces.filter((rel) => existsSync(join(ROOT, rel)))).toHaveLength(2);
  });

  it("neither the kit config nor the seed config carries a `models` key", () => {
    const carrying = jsonSurfaces.filter((rel) => {
      const parsed = JSON.parse(readFileSync(join(ROOT, rel), "utf8")) as Record<string, unknown>;
      return Object.prototype.hasOwnProperty.call(parsed, "models");
    });
    expect(carrying).toEqual([]);
  });

  it("documented-but-unshipped is the LEGAL combination, and is asserted as such", () => {
    // The field reference documents the dial by name while neither JSON carries it. That pairing is
    // not drift: D-04 keeps grugops's own repo on a zero-config resolution so its 17 committed
    // adapters stay `model: inherit`, while the documentation still has to tell a user the dial
    // exists. Asserting the pair together is what stops a later reader "fixing" one half.
    expect(readSurface("pointer")).toContain("`models`");
    const carrying = jsonSurfaces.filter((rel) =>
      Object.prototype.hasOwnProperty.call(
        JSON.parse(readFileSync(join(ROOT, rel), "utf8")) as Record<string, unknown>,
        "models",
      ),
    );
    expect(carrying).toEqual([]);
  });
});

describe("model dial — the documented closed sets equal the module's own, in BOTH directions", () => {
  const sites = (marker: string): string[][] => declaredSets(readSurface("pointer"), marker);
  const presetSites = sites(MODEL_PRESET_SET_MARKER);
  const aliasSites = sites(MODEL_ALIAS_SET_MARKER);

  it("both closed sets are declared at the pinned number of sites, two-sided", () => {
    expect(presetSites).toHaveLength(CLOSED_SET_DECLARATION_SITES);
    expect(aliasSites).toHaveLength(CLOSED_SET_DECLARATION_SITES);
    expect(presetSites.length).toBeGreaterThan(0);
    expect(aliasSites.length).toBeGreaterThan(0);
  });

  it("every DOCUMENTED preset name is a legal one — a documented-but-illegal name is red", () => {
    const legal = new Set<string>(PRESET_NAMES);
    const illegal = presetSites.flatMap((site, i) =>
      site.filter((n) => !legal.has(n)).map((n) => `site ${i}: "${n}"`),
    );
    expect(illegal).toEqual([]);
  });

  it("every LEGAL preset name is documented at every site — an undocumented legal name is red", () => {
    const undocumented = presetSites.flatMap((site, i) =>
      PRESET_NAMES.filter((n) => !site.includes(n)).map((n) => `site ${i}: "${n}"`),
    );
    expect(undocumented).toEqual([]);
  });

  it("every DOCUMENTED alias is a legal one — a documented-but-illegal alias is red", () => {
    const legal = new Set<string>(MODEL_ALIASES);
    const illegal = aliasSites.flatMap((site, i) =>
      site.filter((a) => !legal.has(a)).map((a) => `site ${i}: "${a}"`),
    );
    expect(illegal).toEqual([]);
  });

  it("every LEGAL alias is documented at every site — an undocumented legal alias is red", () => {
    const undocumented = aliasSites.flatMap((site, i) =>
      MODEL_ALIASES.filter((a) => !site.includes(a)).map((a) => `site ${i}: "${a}"`),
    );
    expect(undocumented).toEqual([]);
  });

  it("the extraction is not vacuous — every declaration site yielded members", () => {
    // A parser that silently yielded [] at every site would make BOTH directions above pass, because
    // an empty documented set has no illegal member and an empty legal set has nothing undocumented.
    // Only the second direction actually catches that today; this case says so out loud.
    expect(presetSites.every((s) => s.length > 0)).toBe(true);
    expect(aliasSites.every((s) => s.length > 0)).toBe(true);
  });
});

describe("effort dial — the documented effort sets equal the module's own, in BOTH directions (EFFORT-05)", () => {
  const pointer = (): string => readSurface("pointer");
  const presetSites = (): string[][] => declaredSets(pointer(), EFFORT_PRESET_SET_MARKER);
  const levelSites = (): string[][] => declaredSets(pointer(), EFFORT_LEVEL_SET_MARKER);

  it("no closed-set marker is a substring of another — the four markers are pairwise distinct as substrings", () => {
    expect(ALL_SET_MARKERS).toHaveLength(ALL_SET_MARKER_COUNT);
    const collisions: string[] = [];
    for (const a of ALL_SET_MARKERS) {
      for (const b of ALL_SET_MARKERS) {
        if (a !== b && a.includes(b)) collisions.push(`"${a}" contains "${b}"`);
      }
    }
    expect(collisions).toEqual([]);
    expect(new Set(ALL_SET_MARKERS).size).toBe(ALL_SET_MARKER_COUNT);
  });

  it("each effort set is declared at exactly one site, inside the effort sub-fields section", () => {
    expect(presetSites()).toHaveLength(EFFORT_SET_DECLARATION_SITES);
    expect(levelSites()).toHaveLength(EFFORT_SET_DECLARATION_SITES);
    const section = effortSection(pointer());
    expect(occurrences(section, EFFORT_PRESET_SET_MARKER)).toBe(EFFORT_SET_DECLARATION_SITES);
    expect(occurrences(section, EFFORT_LEVEL_SET_MARKER)).toBe(EFFORT_SET_DECLARATION_SITES);
    // Not vacuous: every site yielded members.
    expect([...presetSites(), ...levelSites()].every((site) => site.length > 0)).toBe(true);
  });

  it("the documented effort presets equal EFFORT_PRESET_NAMES in both directions", () => {
    const legal = new Set<string>(EFFORT_PRESET_NAMES);
    const illegal = presetSites().flatMap((site, i) =>
      site.filter((n) => !legal.has(n)).map((n) => `site ${i}: "${n}"`),
    );
    const undocumented = presetSites().flatMap((site, i) =>
      EFFORT_PRESET_NAMES.filter((n) => !site.includes(n)).map((n) => `site ${i}: "${n}"`),
    );
    expect(illegal).toEqual([]);
    expect(undocumented).toEqual([]);
  });

  it("the documented effort levels equal EFFORT_LEVELS in both directions", () => {
    const legal = new Set<string>(EFFORT_LEVELS);
    const illegal = levelSites().flatMap((site, i) =>
      site.filter((n) => !legal.has(n)).map((n) => `site ${i}: "${n}"`),
    );
    const undocumented = levelSites().flatMap((site, i) =>
      EFFORT_LEVELS.filter((n) => !site.includes(n)).map((n) => `site ${i}: "${n}"`),
    );
    expect(illegal).toEqual([]);
    expect(undocumented).toEqual([]);
  });

  it("the effort section carries no model-set marker, so no effort line is counted as a model site", () => {
    // The model pins (CLOSED_SET_DECLARATION_SITES) are asserted unchanged by the case above this
    // block; this one states WHY they could not have absorbed an effort line: the effort section
    // carries neither model marker at all.
    const section = effortSection(pointer());
    expect(occurrences(section, MODEL_PRESET_SET_MARKER)).toBe(0);
    expect(occurrences(section, MODEL_ALIAS_SET_MARKER)).toBe(0);
    expect(declaredSets(pointer(), MODEL_PRESET_SET_MARKER)).toHaveLength(CLOSED_SET_DECLARATION_SITES);
    expect(declaredSets(pointer(), MODEL_ALIAS_SET_MARKER)).toHaveLength(CLOSED_SET_DECLARATION_SITES);
  });
});

// ── WHAT CLAUDE CODE DOES WITH THE EFFORT FIELD, STATED IN THE DIAL AUTHORITY (EFFORT-01, D-08) ──
//
// The config field reference is the one place a user configuring `models.effort` is told what Claude
// Code does with the emitted line: the cited field definition (D-01), the fallback for a level the
// model lacks (D-08), what overrides and caps it, the release that stopped it being ignored, and the
// two facts that are still unknown. These cases assert PRESENCE of each cited token and of each
// residual by its own anchor; they do not pin the prose around them, which would make this file a
// second authority over the wording.

/** The cited tokens the effort section must carry, each the handle of one stated behaviour. */
const EFFORT_SECTION_REQUIRED_TOKENS = [
  "code.claude.com/docs/en/sub-agents",
  "code.claude.com/docs/en/model-config",
  "CLAUDE_CODE_EFFORT_LEVEL",
  "maxEffortLevel",
  "2.1.267",
] as const;

/**
 * The effort residuals in the dial authority, each found by its OWN anchor. They live in the config
 * field reference, not in the packaging authority, so UNKNOWN_VERIFY_MARKER_COUNT (which pins the
 * packaging authority's markers) does not move (RESEARCH Pitfall 8).
 */
// (Plan 39-07, D-2, D-22) The first residual's paragraph was replaced by the D-2 record, which keeps the
// no-effort model case as `UNKNOWN - verify` for Haiku 4.5 (and Sonnet 4.5) on the cloud providers; its
// anchor moved with it.
const EFFORT_RESIDUAL_ANCHORS = ["The junior level and its Claude Code floor", "the standalone version floor"] as const;

/** The packaging authority's bullet for the emitted field. */
const EFFORT_BULLET_MARKER = "- **`effort`**";

/** The link host this repository no longer uses (it 301-redirects to code.claude.com). */
const RETIRED_DOCS_HOST = "docs.claude.com";

describe("effort dial — the authority states what Claude Code does with the field, with sources (EFFORT-01)", () => {
  it("the effort section carries every cited token", () => {
    const section = effortSection(readSurface("pointer"));
    expect(EFFORT_SECTION_REQUIRED_TOKENS).toHaveLength(5);
    const missing = EFFORT_SECTION_REQUIRED_TOKENS.filter((t) => occurrences(section, t) === 0);
    expect(missing).toEqual([]);
  });

  it("each effort residual is present by its own anchor, once, inside the effort section, on a line carrying `UNKNOWN - verify`", () => {
    const pointer = readSurface("pointer");
    const section = effortSection(pointer);
    expect(EFFORT_RESIDUAL_ANCHORS).toHaveLength(2);
    const wrong = EFFORT_RESIDUAL_ANCHORS.filter((anchor) => {
      if (occurrences(pointer, anchor) !== 1 || occurrences(section, anchor) !== 1) return true;
      const line = section.split("\n").find((l) => l.includes(anchor)) ?? "";
      return !line.includes("UNKNOWN - verify");
    });
    expect(wrong).toEqual([]);
  });

  it("neither dial document links the retired docs host", () => {
    expect(occurrences(readSurface("pointer"), RETIRED_DOCS_HOST)).toBe(0);
    expect(occurrences(readSurface("authority"), RETIRED_DOCS_HOST)).toBe(0);
  });

  it("the packaging authority documents the emitted `effort` field in exactly one bullet", () => {
    expect(occurrences(readSurface("authority"), EFFORT_BULLET_MARKER)).toBe(1);
  });

  it("the effort level set is declared in the dial authority and in no other shipped document (D-07)", () => {
    // The corpus is the one this file already derives for the dial surfaces, with its own premise
    // check; it is not a second hand-list.
    const corpus = dialCandidateCorpus();
    expect(corpusPremiseGaps(corpus)).toEqual([]);
    expect(corpus).toContain(SURFACE_ROLES.pointer);
    for (const marker of [EFFORT_LEVEL_SET_MARKER, EFFORT_PRESET_SET_MARKER]) {
      const carrying = corpus.filter((rel) => readFileSync(join(ROOT, rel), "utf8").includes(marker));
      expect(carrying, `documents declaring "${marker}"`).toEqual([SURFACE_ROLES.pointer]);
    }
  });
});

// ── The configuration LOCATIONS, and where their precedence rule is allowed to live (WR-05) ────
//
// THE PLAN'S ORIGINAL SHAPE WAS UNACHIEVABLE, AND THE REASON IS ITSELF AN INVARIANT. Plan 29.1-11
// required BOTH shipped documents to name BOTH configuration locations by path. Attempting it
// turned `scripts/check-kit-refs.js` RED: Assertion 1 (D-08.1, SHOME-03/SC5) holds ZERO
// `agent-factory/config/` references across the kit scan set — which includes this authority's own
// directory — because the shared-install rewrite moved per-repository state to `.grugops/` and no
// kit document may point a reader at a path inside the kit to edit. That gate is twenty-two phases
// older than this dial.
//
// CORRECTED 2026-08-20 (finding R2-WR-05, plan 29.1-17). Three sentences that stood here are now
// false and are replaced rather than left to be believed. They said the gate admitted no exemption
// of any kind, that the config field reference lived outside the gate's scan set, and that the
// obligation was therefore split by AUDIENCE. What is true today:
//
//   - THE CONFIGURATION DIRECTORY IS INSIDE THE SCAN SET. `agent-factory/config` joined
//     `check-kit-refs`'s `SCAN` in round 3. Its earlier absence was an omission, not an audience
//     judgment: `install/install.ts:1065` recursively copies the WHOLE `agent-factory/` tree,
//     `config/` included, to every installed user, so the field reference is shipped kit prose by
//     the same measure the packaging authority is.
//   - THE GATE CARRIES ONE ARGUED, DERIVED, COUNT-ASSERTED EXEMPTION. A mention inside that
//     directory naming an existing sibling is exempt; the exemption is exactly two hits in one
//     file, asserted two-sided in the gate and published in its pass line. Everything else in that
//     directory fails as it always has.
//   - THE OBLIGATION IS NO LONGER SPLIT BY AUDIENCE. Both documents are under one scan, and the
//     obligation is discharged by their two ROLES: the field reference names both locations and
//     holds the precedence rule; the packaging authority names the location a user configures,
//     states that there are exactly as many locations as the resolver declares, and points at the
//     rule's home. That second half is unchanged and is still the shape D-13 asks for.
//
// The kit-internal path is absent from the packaging authority BY DESIGN, and that absence is
// asserted POSITIVELY below rather than left as an omission — so a later editor who "helpfully"
// adds the path is told by this oracle as well as by the gate. That assertion is unaffected by the
// correction above: the exemption is scoped to the configuration directory, and the packaging
// authority is not in it.
//
// WHAT THIS CONSTANT PINS, RENAMED TO SAY SO (finding R2-WR-04). It was named for the RULE, and the
// name claimed more than the mechanism delivers: what it holds is one WORDING of the precedence rule
// — the rule's own sentence fragment as the config field reference spells it today — not the rule.
// D-13's shape says exactly one document holds a rule while the other points at it, and asserting
// this wording in both directions is what keeps a well-meaning edit from growing a second authority
// IN THAT WORDING. A paraphrase is a different question, answered below by
// `RETIRED_PRECEDENCE_PHRASINGS` for the exact regrowth this round deleted and by the
// derived-spelling case for the identification, and disclosed as a residual for everything else.
const PRECEDENCE_RULE_WORDING = "The first of those two files that EXISTS wins WHOLE";

// ── The phrasings plan 29.1-16 DELETED from the authority, pinned absent ────────────────────────
//
// Finding R2-WR-04 reported that the authority's `model` bullet stated the precedence rule twice in
// weaker words — once as an ordinal over the two locations, once as an absence condition on the
// first — inside the same paragraph that asserted it did not restate the rule. Both clauses were
// deleted and the self-assessing sentence with them.
//
// WHAT PINNING THEM BUYS, AND WHAT IT DOES NOT. It makes the EXACT reported regrowth loud: an editor
// restoring either clause verbatim, or reverting the bullet, is told by name. It is a list of
// WORDINGS, not a decision procedure over the rule — a fresh paraphrase carrying the same meaning in
// new words is not in this list and is not caught by it. That is the disclosed residual, stated with
// its direction on the wording case below.
//
// Each fragment is chosen to sit inside ONE source line of the authority as it was written, because
// every comparison in this file is an exact substring match over the raw file and a fragment that
// spanned the document's line wrap would be absent for the wrong reason.
const RETIRED_PRECEDENCE_PHRASINGS = [
  "first of TWO configuration",
  "only when that file is absent entirely",
] as const;

/** The `model` bullet's own marker — the literal the region reader locates the bullet by. */
const MODEL_BULLET_MARKER = "- **`model`**";

/**
 * The right-bound needle the region reader stops at — the start of the NEXT top-level bullet.
 *
 * HOISTED OUT OF THE READER (plan 29.1-20) so the synthetic input below is BUILT FROM THE SAME BYTES
 * THE BOUND SEARCHES FOR. A hand-typed `- ` in the test input and a hand-typed `"\n- "` in the reader
 * are two spellings of one fact, and the day one of them moves the synthetic case goes quietly
 * vacuous — the appended bullet stops being a bullet the reader can see, and the assertion that the
 * region excludes it starts passing for the wrong reason.
 */
const MODEL_BULLET_RIGHT_BOUND = "\n- ";

/** The distinctive phrase the synthetic appended bullet carries — the needle the bound must exclude. */
const APPENDED_BULLET_PHRASE = "a bullet appended after the model bullet by the synthetic-input case";

/**
 * The synthetic top-level bullet appended after everything the authority carries, so the region
 * reader's right bound can be exercised on TEXT APPENDED AFTER THE REGION — the exact threat its own
 * docstring names and the one thing the committed document cannot supply.
 *
 * Its bullet marker is derived from `MODEL_BULLET_RIGHT_BOUND` rather than typed, so the input and
 * the predicate measuring it cannot drift apart.
 */
const APPENDED_BULLET = `${MODEL_BULLET_RIGHT_BOUND.slice(1)}**appended** — ${APPENDED_BULLET_PHRASE}.`;

/**
 * The `model` bullet, bounded at BOTH ends: from its own marker to the NEXT top-level bullet marker,
 * falling back to the next heading when no further bullet exists.
 *
 * THE RIGHT BOUND IS WRITTEN NOW RATHER THAN WHEN IT FIRST MATTERS, for the reason `scopeSection()`
 * above already records against its own right bound: a reader that runs to the end of the document
 * is not reading a bullet, it adopts every later bullet, and assertions written about THIS bullet
 * then start passing — or failing — on someone else's text. The `model` bullet is followed today by
 * `- **`effort`**` (plan 34-07; `- **Body**` before it), so the bound lands on a real bullet; the heading fallback exists so a future
 * reordering degrades to a bounded section rather than to the whole file.
 *
 * BOTH BOUNDS ARE ASSERTED FOUND BEFORE ANY CONTENT IS RETURNED, and a missing bound THROWS by name
 * rather than yielding "" — an empty region satisfies every absence assertion in this file, which is
 * the vacuous green this reader exists to refuse.
 *
 * THE ARGUMENT IS OPTIONAL AND THE DEFAULT IS WHAT PRODUCTION READS. (Plan 29.1-20, R3-WR-01) Every
 * case in this file that asks about the SHIPPED bullet calls this with no argument and gets the live
 * authority, exactly as before — no call site moved. The argument exists so the RIGHT BOUND can be
 * exercised on text the reader has never seen, without a second reader being written to do it. A
 * second reader would be a second implementation of the bound, and the case proving one of them
 * would say nothing about the other.
 */
function modelBulletRegion(text?: string): string {
  const authority = text ?? readSurface("authority");
  const at = authority.indexOf(MODEL_BULLET_MARKER);
  if (at === -1) {
    throw new Error(
      `model-dial oracle: the authority ${SURFACE_ROLES.authority} does not carry the bullet marker ` +
        `"${MODEL_BULLET_MARKER}" — refusing to read a bullet that is not there, because an empty ` +
        "region satisfies every absence assertion written about it",
    );
  }
  const rest = authority.slice(at + MODEL_BULLET_MARKER.length);
  const nextBullet = rest.indexOf(MODEL_BULLET_RIGHT_BOUND);
  const nextHeading = rest.indexOf("\n## ");
  const ends = [nextBullet, nextHeading].filter((i) => i !== -1);
  if (ends.length === 0) {
    throw new Error(
      `model-dial oracle: the bullet "${MODEL_BULLET_MARKER}" in ${SURFACE_ROLES.authority} has no ` +
        "RIGHT bound — neither a following top-level bullet nor a following heading was found, so " +
        "the region would run to end of file and adopt whatever is appended there",
    );
  }
  return rest.slice(0, Math.min(...ends));
}

/**
 * Every spelling of the SECOND configuration location derived from the resolver's own constant,
 * partitioned by whether the spelling actually IDENTIFIES that location.
 *
 * WHY A PARTITION AND NOT A FLAT LIST — MEASURED, NOT ASSUMED. Plan 29.1-16 called for the full
 * relative path, the directory prefix and the basename, all three asserted absent from the bullet.
 * Measured against the constant as it stands, the basename `factory.config.json` is a substring of
 * the FIRST candidate `.grugops/factory.config.json` too, so it identifies neither location:
 * asserting it absent would forbid the bullet from naming the location a user configures, which the
 * case below asserts it MUST name, and the two halves would contradict each other. A spelling shared
 * with another candidate is therefore classified AMBIGUOUS and excluded from the absence assertion —
 * excluded by a derivation over the constant, with the exclusion COUNTED and asserted, rather than by
 * a hand edit that a later rename would not move.
 */
function secondLocationSpellings(): { all: string[]; identifying: string[]; ambiguous: string[] } {
  const second = MODELS_CONFIG_CANDIDATE_RELS[1];
  const cut = second.lastIndexOf("/");
  const all = [second, second.slice(0, cut + 1), second.slice(cut + 1)];
  const others = MODELS_CONFIG_CANDIDATE_RELS.filter((rel) => rel !== second);
  const ambiguous = all.filter((sp) => others.some((rel) => rel.includes(sp)));
  const identifying = all.filter((sp) => !ambiguous.includes(sp));
  return { all, identifying, ambiguous };
}

/** The path prefix D-08.1 forbids in kit prose, taken from the resolver's own kit-internal member. */
const KIT_INTERNAL_CONFIG_DIR = "agent-factory/config/";

describe("model dial — the configuration locations are documented, and the rule has ONE home (WR-05)", () => {
  it("every declared configuration location appears in the config field reference", () => {
    // DERIVED FROM THE RESOLVER'S OWN CONSTANT, never hand-listed here. The module builds its
    // candidate list from exactly this tuple, so a third location added to the code without being
    // documented turns this case red, and a location dropped from the reference does the same.
    // That is WR-05's actual content: the code read two locations and the shipped prose named one.
    expect(MODELS_CONFIG_CANDIDATE_RELS.length).toBeGreaterThan(0);
    const pointer = readSurface("pointer");
    const undocumented = MODELS_CONFIG_CANDIDATE_RELS.filter((rel) => occurrences(pointer, rel) < 1);
    expect(undocumented).toEqual([]);
  });

  it("the packaging authority names the location a user configures, and states the location COUNT", () => {
    // The FIRST candidate is the one a user owns, so it is the one shipped kit prose may name. The
    // COUNT is asserted as a word rather than the second path, so a third candidate appearing in
    // the resolver still moves this document — the drift WR-05 reported is closed on both surfaces,
    // by a path on one and by a cardinality on the other.
    const authority = readSurface("authority");
    expect(occurrences(authority, MODELS_CONFIG_CANDIDATE_RELS[0])).toBeGreaterThan(0);
    const asWord: Record<number, string> = { 2: "TWO", 3: "THREE", 4: "FOUR" };
    const word = asWord[MODELS_CONFIG_CANDIDATE_RELS.length];
    expect(word, "PREMISE: the declared location count must have a word this case can look for").toBeDefined();
    // REPAIRED IN LOCKSTEP WITH PLAN 29.1-16's EDIT (finding R2-WR-04). The phrase used to be
    // `first of ${word} configuration` — an ORDINAL, which was itself a statement of the precedence
    // rule and was deleted from the authority for that reason. What survives is the CARDINALITY
    // alone, still derived from `MODELS_CONFIG_CANDIDATE_RELS.length` through the table above, so a
    // third location added to the resolver still moves this document.
    expect(occurrences(authority, `${String(word)} configuration locations`)).toBe(1);
  });

  it("the packaging authority spells NO kit-internal config path — D-08.1, asserted here too", () => {
    // A POSITIVE assertion of a deliberate absence. `check-kit-refs` already holds this for the whole
    // kit scan set; stating it here as well means the reason it is absent travels with the dial's own
    // oracle, so the next reader of THIS file learns why the second path is missing instead of
    // reading the omission as an oversight and closing it.
    expect(occurrences(readSurface("authority"), KIT_INTERNAL_CONFIG_DIR)).toBe(0);
    // …and the member it refers to really is the kit-internal one, so this case cannot go stale by
    // the resolver renaming its second candidate.
    expect(MODELS_CONFIG_CANDIDATE_RELS[1].startsWith(KIT_INTERNAL_CONFIG_DIR)).toBe(true);
  });

  it("EXACTLY ONE document states the precedence rule IN THIS WORDING — the config reference, not the authority", () => {
    // Two-sided, as D-13's shape always is here: present in the document that owns the rule, and
    // ABSENT from the one that points at it.
    expect(occurrences(readSurface("pointer"), PRECEDENCE_RULE_WORDING)).toBe(1);
    expect(occurrences(readSurface("authority"), PRECEDENCE_RULE_WORDING)).toBe(0);

    // ── THE RESIDUAL, WITH ITS DIRECTION STATED (finding R2-WR-04) ────────────────────────────
    //
    // This case is named for a WORDING now, because a wording is what it decides. Its title used to
    // read "states the whole-file precedence rule" while the mechanism compared one exact literal,
    // and the gap between those two sentences IS the finding: a paraphrase of the rule planted into
    // the authority clears this assertion completely.
    //
    // WHAT IS COVERED BESIDE IT. `RETIRED_PRECEDENCE_PHRASINGS` catches the exact regrowth this
    // round deleted. The derived-spelling case below catches any restatement that IDENTIFIES the
    // second configuration location by a path spelling the resolver declares. Between them the two
    // known regrowth routes are closed.
    //
    // WHAT REMAINS OPEN, AND WHICH WAY IT FAILS. A FRESH paraphrase — new words, no retired
    // fragment, the second location described rather than spelled, e.g. "a default that ships with
    // the kit is consulted when the repository has no configuration file" — is caught by nothing in
    // this file. The direction is FAIL-OPEN: such a sentence ships unreported, and this oracle stays
    // green while the authority carries a second statement of the rule.
    //
    // WHY IT IS DISCLOSED RATHER THAN CLOSED. Deciding "no sentence anywhere in this document
    // restates this rule" is a totality over an OPEN SET of free prose, and that is not a decidable
    // predicate in this repository. D-59 settled the shape — a totality claim is held as CONTENT
    // with a disclosed backstop rather than asserted as a mechanism — and D-16 applies the same
    // ruling to MODEL-07's prohibition one requirement over. The backstop is the one D-59 names:
    // human reading at phase close. Widening this matcher once more would be another heuristic, not
    // a proof.
  });

  it("the model bullet is bounded at both ends and is not the rest of the document", () => {
    // THE PREMISE OF EVERY REGION ASSERTION BELOW, ASSERTED BEFORE ANY OF THEM READS THE REGION.
    // A region reader that silently ran to end of file would make the absence assertions below look
    // stronger and be weaker; a reader that silently returned "" would make them vacuous. Neither
    // failure is visible in a green run, so the bounds are asserted here by name.
    const region = modelBulletRegion();
    const authority = readSurface("authority");
    expect(region.length, "PREMISE: the bullet region must not be empty").toBeGreaterThan(0);
    expect(
      region.length,
      "PREMISE: the bullet region must be a PROPER part of the document, not the rest of it",
    ).toBeLessThan(authority.length);
    // THE TWO CONTAINMENT ASSERTIONS THAT STOOD HERE ARE DELETED. (Plan 29.1-19, R3-WR-01) They read
    // `occurrences(region, "\n- ")` and `occurrences(region, "\n## ")` must both be 0, and both are
    // guaranteed by the reader's own construction: it returns `rest.slice(0, Math.min(...ends))`,
    // which cuts immediately before the first of either. No input could print their failure messages,
    // so they claimed the bound was tested while testing nothing. The bound's EFFECT is proven by the
    // case below, against the unbounded read of the same document.

    // …and it really is the `model` bullet: the field it documents is named in it.
    expect(region).toContain("the value the factory's model dial resolved for that role");
  });

  // (Plan 29.1-19, R3-WR-01) THE BOUND'S EFFECT, WITH A CONTROL THAT FAILS ON EVERY RUN WITHOUT IT.
  //
  // Unlike the ubuntu-block reader this round also repaired, this bound IS exercised by the committed
  // document — measured this session: the following bullet sits 1127 bytes past the marker, the
  // bounded region is 1127 bytes and the unbounded remainder is 7382. So no synthetic input is
  // needed; what was missing was an assertion that could see the difference. The control below reads
  // the SAME bytes with the bound removed and asserts the two results DIFFER, so a tree in which the
  // reader is reverted to an unbounded slice reds here on every run rather than only in the session
  // where someone thinks to try it.
  it("the model bullet region STOPS at the following bullet, measured against the unbounded read", () => {
    const authority = readSurface("authority");
    const at = authority.indexOf(MODEL_BULLET_MARKER);
    expect(
      at,
      `PREMISE: the authority ${SURFACE_ROLES.authority} must carry the bullet marker "${MODEL_BULLET_MARKER}"`,
    ).toBeGreaterThan(-1);

    // THE UNBOUNDED READ — the same slice base with the right bound removed. A deliberate negative
    // control, not a second reader; nothing outside this case may call it.
    const unboundedRegion = authority.slice(at + MODEL_BULLET_MARKER.length);

    // PREMISE: a following bullet exists, so the bound is exercised at all. Without one the reader
    // would fall through to the heading, and a case written about the bullet boundary would be
    // proving something else.
    const nextBulletAt = unboundedRegion.indexOf("\n- ");
    expect(
      nextBulletAt,
      "PREMISE: a top-level bullet must follow the `model` bullet in the authority — without one this case is not measuring the boundary it names",
    ).toBeGreaterThan(-1);

    // The following bullet's own first line, derived from the document rather than typed here, so a
    // rename of that bullet moves this case instead of silently emptying it.
    const followingBulletLine = unboundedRegion
      .slice(nextBulletAt + 1)
      .split("\n")[0];
    expect(
      followingBulletLine.length,
      "PREMISE: the following bullet's first line must be non-empty — an empty needle is contained by every string and would make both assertions below vacuous",
    ).toBeGreaterThan(0);

    const region = modelBulletRegion();

    // THE BOUND'S EFFECT.
    expect(
      region,
      `the bounded region must stop before the following bullet — it must not contain that bullet's own first line, or assertions written about the \`model\` bullet are being made about ${JSON.stringify(followingBulletLine.slice(0, 40))}`,
    ).not.toContain(followingBulletLine);

    // CONTROL — the same bytes, read without the bound.
    expect(
      unboundedRegion,
      "CONTROL: the UNBOUNDED read must contain the following bullet's first line, or this control is not exercising the difference it exists to measure",
    ).toContain(followingBulletLine);
    expect(
      region === unboundedRegion,
      `CONTROL: the bounded and the unbounded read of the same authority must DIFFER. They came back byte-identical (${region.length} bytes), which means the reader is not bounding anything.`,
    ).toBe(false);
  });

  // (Plan 29.1-20, R3-WR-01) THE SAME BOUND, ON TEXT THE READER HAS NEVER SEEN.
  //
  // WHY A SECOND CASE RATHER THAN A WIDER FIRST ONE. The case above measures the bound against the
  // COMMITTED document, whose `model` bullet happens to be followed by the `effort` bullet. That is a fact
  // about today's document, not about the reader: reorder the document so the `model` bullet is last
  // and the case above starts measuring the heading fallback instead, silently. The threat the
  // reader's own docstring names is TEXT APPENDED AFTER THE REGION, and the committed tree cannot
  // supply that. So the case below assembles it in memory — the live authority plus one extra
  // top-level bullet appended after everything — and asks the reader, through its optional argument,
  // to read text it has never seen. `agent-factory/` is byte-unchanged by this case.
  it("the model bullet's right bound stops at a following bullet, proven on a synthetic authority", () => {
    const authority = readSurface("authority");

    // THE INPUT IS TRUNCATED AT THE REGION'S OWN END BEFORE THE BULLET IS APPENDED, and that is what
    // gives this case discrimination the live case above does not have. Measured: with the input
    // built by appending to the WHOLE document, dropping the reader's bullet arm left this case
    // GREEN — the heading arm still supplied a bound and the appended bullet was never the thing
    // being stopped at. Truncating first removes every other candidate bound, so the appended bullet
    // is the ONLY one, and the bullet arm becomes load-bearing here. The truncation uses the reader
    // itself rather than a second bound implementation; the premises below assert the result.
    const liveMarkerAt = authority.indexOf(MODEL_BULLET_MARKER);
    expect(liveMarkerAt, "PREMISE: the live authority must carry the model bullet's marker").toBeGreaterThan(-1);
    const truncated = authority.slice(
      0,
      liveMarkerAt + MODEL_BULLET_MARKER.length + modelBulletRegion().length,
    );
    const withAppendedBullet = `${truncated}\n${APPENDED_BULLET}\n`;

    // THE SYNTHETIC INPUT'S OWN PREMISES, ASSERTED BEFORE ANYTHING IS READ FROM IT. An input that did
    // not actually carry the appended bullet, or carried it BEFORE the marker, would make every
    // assertion below pass for a reason that has nothing to do with the bound.
    const markerAt = withAppendedBullet.indexOf(MODEL_BULLET_MARKER);
    const appendedAt = withAppendedBullet.indexOf(APPENDED_BULLET_PHRASE);
    expect(markerAt, "PREMISE: the synthetic authority must carry the model bullet's marker").toBeGreaterThan(-1);
    expect(appendedAt, "PREMISE: the synthetic authority must carry the appended bullet's phrase").toBeGreaterThan(-1);
    expect(
      appendedAt,
      "PREMISE: the appended bullet must FOLLOW the model bullet's marker — an appended bullet sitting before it is not the text this case exists to measure",
    ).toBeGreaterThan(markerAt);

    const afterMarker = withAppendedBullet.slice(markerAt + MODEL_BULLET_MARKER.length);
    expect(
      occurrences(afterMarker, MODEL_BULLET_RIGHT_BOUND),
      "PREMISE: the appended bullet must be the ONLY top-level bullet following the marker — a second one would mean the reader could be stopping somewhere else and this case would not know",
    ).toBe(1);
    expect(
      occurrences(afterMarker, "\n## "),
      "PREMISE: no heading may follow the marker in this input — with one present the heading arm could supply the bound and the BULLET arm would not be under test",
    ).toBe(0);

    // THE BOUND'S EFFECT, on text the reader has never seen.
    const bounded = modelBulletRegion(withAppendedBullet);
    expect(
      bounded,
      `the bounded region must stop before the appended bullet — it must not contain ${JSON.stringify(APPENDED_BULLET_PHRASE)}, or the reader is adopting text appended after the region it names`,
    ).not.toContain(APPENDED_BULLET_PHRASE);

    // CONTROL — the IDENTICAL bytes read without the bound: `afterMarker`, the same slice base the
    // reader uses, with no right bound applied. A deliberate negative control and not a second
    // reader; nothing outside this case may treat it as one. It is what makes this proof RED on every
    // run in a tree where the bound has been removed, rather than only in the session where someone
    // thinks to remove it.
    const unbounded = afterMarker;
    expect(
      unbounded,
      "CONTROL: the UNBOUNDED read of the same bytes must contain the appended bullet's phrase, or this control is not exercising the difference it exists to measure",
    ).toContain(APPENDED_BULLET_PHRASE);
    expect(
      bounded === unbounded,
      `CONTROL: the bounded and the unbounded read of the same synthetic authority must DIFFER. They came back byte-identical (${String(bounded.length)} bytes), which means the reader is not bounding anything.`,
    ).toBe(false);
  });

  it("the retired precedence phrasings do not return to the authority", () => {
    // WHAT THIS BUYS: the EXACT regrowth finding R2-WR-04 reported — either deleted clause restored
    // verbatim, or the bullet reverted wholesale — is loud, and named. WHAT IT DOES NOT BUY: it is a
    // list of wordings, not a decision procedure over the rule. See the residual disclosed on the
    // wording case above for the class it cannot reach and the direction that class fails in.
    const authority = readSurface("authority");
    expect(RETIRED_PRECEDENCE_PHRASINGS.length, "PREMISE: the retired list must not be empty")
      .toBeGreaterThan(0);
    const returned = RETIRED_PRECEDENCE_PHRASINGS.filter((frag) => occurrences(authority, frag) > 0);
    expect(returned).toEqual([]);
  });

  it("the model bullet identifies the second configuration location in NO derived spelling", () => {
    // THE HALF A LITERAL CANNOT COVER. The two literal pins above compare fixed strings; this one
    // asks a question DERIVED from the resolver's own constant — does the bullet identify the second
    // configuration location at all? — so renaming that candidate moves this assertion with it
    // rather than leaving a stale literal standing.
    const { all, identifying, ambiguous } = secondLocationSpellings();

    // CARDINALITIES ASSERTED, so a fourth spelling cannot be added without moving this line, and so
    // the AMBIGUITY structure measured in the helper cannot change silently. Measured against
    // MODELS_CONFIG_CANDIDATE_RELS as it stands: three spellings derived, ONE of them ambiguous —
    // the basename `factory.config.json`, which is also a substring of the first candidate and so
    // identifies neither location — and two of them identifying.
    expect(all.length).toBe(3);
    expect(ambiguous.length).toBe(1);
    expect(identifying.length).toBe(2);
    // No member is blank — a derivation that produced empty strings would make every `occurrences`
    // call below meaningless rather than red.
    expect(all.filter((sp) => sp.length === 0)).toEqual([]);

    const region = modelBulletRegion();
    const named = identifying.filter((sp) => occurrences(region, sp) > 0);
    expect(named).toEqual([]);

    // …and the case is not passing over a bullet that names NO location at all, which would be a
    // different defect wearing the same green: the FIRST candidate — the one a user configures — is
    // present exactly where the shape sentence needs it.
    expect(occurrences(region, MODELS_CONFIG_CANDIDATE_RELS[0])).toBeGreaterThan(0);

    // OVERLAP WITH THE D-08.1 CASE, STATED RATHER THAN LEFT FOR A READER TO REDISCOVER. Both
    // identifying spellings begin with `agent-factory/config/`, which the D-08.1 case above already
    // asserts absent from the WHOLE authority, so on today's constant this case overlaps that one
    // almost entirely. Its independent content is the DERIVATION and the BOUND: D-08.1's case
    // compares a hand-written prefix over the whole file, this one compares whatever the resolver
    // declares, inside the bullet. A second candidate moved out from under that prefix would leave
    // D-08.1's case answering about a path nobody reads any more; this case would still be asking
    // about the real one.
  });
});

// ── THE REMEDY THE CONFIG REFERENCE MUST NAME (D-07 / D-15, phase 29.2) ───────────────────────
//
// The installer entry point a reader re-runs to deliver a `models` edit into an installed repository,
// and the flag that points that run at the repository. Spelled here because there is nothing in the
// tree to derive them from — they are a command line, not an exported symbol — and the PREMISE in
// the case below checks the entry point names a file this repository really ships, so a rename
// cannot leave this case asserting that the reference names a command nobody can run.
const INSTALL_ENTRYPOINT_REL = "install/install.js";
const INSTALL_TARGET_FLAG = "--target";

// The 29.1 disclosure that phase 29.2 refuted, held as WORDINGS the way the retired precedence
// phrasings above are held. Each fragment sits inside ONE source line of the reference as it was
// written, because every comparison in this file is an exact substring match over the raw file.
//
// THE FIRST FRAGMENT IS NARROWED, AND HERE IS WHAT THE NARROWING COSTS (plan 29.2-05, IN-02). It
// used to be the bare `"Disclosed limitation"`. That is not a 29.1 wording — it is a HEADING STYLE,
// and an honest future disclosure about a different dial in this same reference would legitimately
// reuse it and be refused by a case that exists to refuse a refuted sentence. A guard that forbids
// true prose is worse than the drift it was aimed at, because the only route back to green is to
// stop writing the disclosure. `"Disclosed limitation — an installed repository"` identifies the
// 29.1 SENTENCE instead of the style any disclosure would share.
//
// WHAT IT DOES NOT BUY, AND WHAT IT DOES NOT CHANGE. The block below already discloses that this is
// a list of WORDINGS rather than a decision procedure, so a fresh paraphrase of the retired sentence
// is not in the list and is not caught. That residual is UNCHANGED by this narrowing and must not be
// described as if it had been closed: narrowing a fragment makes the guard refuse less, never more.
const RETIRED_INSTALLED_TARGET_DISCLOSURES = [
  "Disclosed limitation — an installed repository",
  "closed by Phase 29.2",
  "does not change the adapters that repository's session loads",
] as const;

describe("model dial — the delivery path is stated where a configuring reader meets it", () => {
  it("the config field reference names the install re-run as the way a models edit reaches an installed repository", () => {
    const pointer = readSurface("pointer");

    // RE-AIMED IN PHASE 29.2, IN THE SAME COMMIT AS THE PROSE IT ASKS ABOUT. This block used to
    // assert that the reference DISCLOSED the 29.1 limitation — a `models` block was inert for an
    // installed target — and named the phase that would close it. Phase 29.2 closed it, so that
    // disclosure became a refuted sentence, and a case asserting its presence would hold shipped kit
    // prose to a claim that is no longer true.
    //
    // The WORDING is still deliberately not pinned — that would make this file a second authority
    // over the note's prose. What is pinned is that the reference names the REMEDY a reader has to
    // run: the installer entry point, and the flag that points it at their own repository.
    expect(
      existsSync(join(ROOT, INSTALL_ENTRYPOINT_REL)),
      `PREMISE: ${INSTALL_ENTRYPOINT_REL} must be a file this repository ships, or this case is asserting that the reference names a command nobody can run`,
    ).toBe(true);
    expect(pointer).toContain(INSTALL_ENTRYPOINT_REL);
    expect(pointer).toContain(INSTALL_TARGET_FLAG);
  });

  it("the retired 29.1 disclosure has not survived in the reference", () => {
    // Same idiom as the retired-precedence-phrasings case above, applied to the sentence D-15
    // rewrote: an editor who restores the refuted wording verbatim is told by name. WHAT IT DOES NOT
    // BUY, stated rather than left to be rediscovered: it is a list of WORDINGS and not a decision
    // procedure over the claim, so a fresh paraphrase of the same refuted sentence is not in this
    // list and is not caught by it.
    const pointer = readSurface("pointer");
    expect(
      RETIRED_INSTALLED_TARGET_DISCLOSURES.length,
      "PREMISE: the retired list must not be empty",
    ).toBeGreaterThan(0);
    const returned = RETIRED_INSTALLED_TARGET_DISCLOSURES.filter(
      (frag) => occurrences(pointer, frag) > 0,
    );
    expect(returned).toEqual([]);
  });
});

// ── G-39-6: the Refusals and closed-set paragraphs name the module's own key tuples ─────────────
//
// MODELS_KEYS gained `effort` in Phase 34 and the `models.effort` block closes its own EFFORT_KEYS,
// but the `models` Refusals sentence still read "not `preset` or `roles`" and the closed-set
// paragraph still counted two closed key sets. Every expectation below is derived from the imported
// tuples, so a member added to either tuple without its doc turns this block red by name.

/** The heading of the `models` sub-fields section in the config field reference. */
const MODELS_SECTION_HEADING = "### `models` sub-fields";

/** The opening sentence the closed-set paragraph carried on HEAD before G-39-6, up to its colon. */
const RETIRED_CLOSED_SET_OPENING = "Two key sets are closed";

/** The text between `start` and the next `end` after it; throws by name when either is missing. */
function between(text: string, start: string, end: string, what: string): string {
  const i = text.indexOf(start);
  if (i < 0) throw new Error(`G-39-6 oracle: ${what}: start marker not found: ${JSON.stringify(start)}`);
  const from = i + start.length;
  const j = text.indexOf(end, from);
  if (j < 0) throw new Error(`G-39-6 oracle: ${what}: end marker not found: ${JSON.stringify(end)}`);
  return text.slice(from, j);
}

/** The one line of `text` that starts with `label`; throws by name unless exactly one does. */
function lineStartingWith(text: string, label: string, what: string): string {
  const lines = text.split("\n").filter((l) => l.startsWith(label));
  if (lines.length !== 1) {
    throw new Error(`G-39-6 oracle: ${what}: expected one line starting ${JSON.stringify(label)}, found ${lines.length}`);
  }
  return lines[0];
}

/** Every backticked word in `text`, in order. */
function backticked(text: string): string[] {
  return [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}

/** Two-way check of a clause's backticked words against a tuple; returns named problems. */
function clauseMismatch(clause: string, tuple: readonly string[], paragraph: string): string[] {
  const words = backticked(clause);
  const legal = new Set<string>(tuple);
  const missing = tuple.filter((k) => !words.includes(k)).map((k) => `"${k}" missing from ${paragraph}`);
  const extra = words.filter((w) => !legal.has(w)).map((w) => `"${w}" in ${paragraph} is not a legal key`);
  return [...missing, ...extra];
}

describe("model dial — the Refusals and closed-set paragraphs name the module's own key tuples (G-39-6)", () => {
  const pointer = (): string => readSurface("pointer");

  it("G-39-6 (a): the `models` Refusals unknown-key clause names exactly MODELS_KEYS", () => {
    const section = between(pointer(), MODELS_SECTION_HEADING, EFFORT_SECTION_HEADING, "`models` sub-fields section");
    const line = lineStartingWith(section, "**Refusals.**", "`models` Refusals paragraph");
    const clause = between(line, "a key inside the `models` block that is not ", ", a `preset`", "`models` unknown-key clause");
    expect(MODELS_KEYS.length, "PREMISE: MODELS_KEYS must not be empty").toBeGreaterThan(0);
    expect(clauseMismatch(clause, MODELS_KEYS, "the `models` Refusals unknown-key clause")).toEqual([]);
  });

  it("G-39-6 (b): the `models.effort` Refusals unknown-key clause names exactly EFFORT_KEYS (the control)", () => {
    const section = effortSection(pointer());
    const line = lineStartingWith(section, "**Refusals.**", "`models.effort` Refusals paragraph");
    const clause = between(line, "a key inside `models.effort` that is not ", ", an effort preset", "`models.effort` unknown-key clause");
    expect(EFFORT_KEYS.length, "PREMISE: EFFORT_KEYS must not be empty").toBeGreaterThan(0);
    expect(clauseMismatch(clause, EFFORT_KEYS, "the `models.effort` Refusals unknown-key clause")).toEqual([]);
  });

  it("G-39-6 (c): the closed-set paragraph names every closed key set and every member of both tuples", () => {
    const line = lineStartingWith(pointer(), "**What is closed, and what is not.**", "closed-set paragraph");
    const words = backticked(line);
    const missing = [
      ...["models.roles", "models.effort", "models.effort.roles", "models.hosts"]
        .filter((set) => !words.includes(set))
        .map((set) => `closed key set "${set}" missing from the closed-set paragraph`),
      ...[...new Set<string>([...MODELS_KEYS, ...EFFORT_KEYS])]
        .filter((k) => !words.includes(k))
        .map((k) => `key "${k}" missing from the closed-set paragraph`),
    ];
    expect(missing).toEqual([]);
    expect(
      line.includes(RETIRED_CLOSED_SET_OPENING),
      `the closed-set paragraph still opens with the retired sentence "${RETIRED_CLOSED_SET_OPENING}"`,
    ).toBe(false);
  });
});

// ── WR-02 (G-39-5): every level-pin statement in factory.config.md equals the LEVELS rows ───────────
//
// D-14 was amended by the human on 2026-10-30: the level efforts moved, and LEVELS, the Engineer
// levels paragraph and the absent-block parenthetical moved with them, but the `models` row of the
// field table kept the pre-2026-10-30 pins. Nothing read that row. Every expectation below is built
// from the imported LEVELS rows, two-sided for the row, so a re-decision of LEVELS that leaves any of
// the three statements behind turns this block red by name.

/** `a`, `a and b`, `a, b and c`: the list shape the config reference writes. */
function joinWithAnd(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** Every backticked-word slash backticked-word pair in `text`, as `alias/effort`, in order. */
function backtickedPairs(text: string): string[] {
  return [...text.matchAll(/`([^`]+)`\/`([^`]+)`/g)].map((m) => `${m[1]}/${m[2]}`);
}

describe("model dial — every level-pin statement in factory.config.md equals the LEVELS rows (WR-02, G-39-5)", () => {
  const pointer = (): string => readSurface("pointer");

  it("WR-02 (a): the `models` field-table row names exactly the LEVELS pins", () => {
    expect(LEVELS.length, "PREMISE: LEVELS must not be empty").toBeGreaterThan(0);
    const row = lineStartingWith(pointer(), "| `models` |", "`models` field-table row");
    const missing = LEVELS.filter((r) => !row.includes(`${r.level} \`${r.alias}\`/\`${r.effort}\``)).map(
      (r) => `missing pin "${r.level} \`${r.alias}\`/\`${r.effort}\`" in the \`models\` field-table row`,
    );
    const legal = new Set(LEVELS.map((r) => `${r.alias}/${r.effort}`));
    const pairs = backtickedPairs(row);
    const stale = pairs.filter((p) => !legal.has(p)).map((p) => `stale pair "${p}" in the \`models\` field-table row is not a LEVELS pin`);
    // One line per report, so a red run names every stale or missing pin in a single message.
    expect([...missing, ...stale].join("; ")).toBe("");
    expect(pairs.length, "the `models` field-table row carries one alias/effort pair per LEVELS row").toBe(LEVELS.length);
  });

  it("WR-02 (b): the Engineer levels paragraph names each LEVELS row (control)", () => {
    const line = lineStartingWith(pointer(), "**Engineer levels.**", "Engineer levels paragraph");
    const missing = LEVELS.filter((r) => !line.includes(`${r.level} \`${r.alias}\` at effort \`${r.effort}\``)).map(
      (r) => `missing "${r.level} \`${r.alias}\` at effort \`${r.effort}\`" in the Engineer levels paragraph`,
    );
    expect(missing.join("; ")).toBe("");
  });

  it("WR-02 (c): the Absent-means-inherit parenthetical names the LEVELS efforts in table order (control)", () => {
    const line = lineStartingWith(pointer(), "**Absent means inherit, except the levels.**", "Absent-means-inherit paragraph");
    const efforts = joinWithAnd(LEVELS.map((r) => `\`${r.effort}\``));
    const levels = joinWithAnd(LEVELS.map((r) => r.level));
    const expected = `(${efforts} for ${levels})`;
    expect(line.includes(expected), `the Absent-means-inherit paragraph lacks ${JSON.stringify(expected)}`).toBe(true);
  });
});
