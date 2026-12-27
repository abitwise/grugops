// kit-model.ts — the single authority for "which roles, workflows and ADAPTERS exist" (KIT-01 /
// KIT-02, Phase 27).
//
// Every guard, validator and generator that needs the kit's role or workflow set asks THIS module.
// Before Phase 27 the same set was hand-listed in at least four places (the guard's ROLE_FILES, the
// validator's ROLES/WORKFLOWS arrays, the guard harness's GUARD_INPUTS, the generator's own inline
// readdir). Hand-maintained sets rot silently while the suite stays green — that is the founding
// defect this milestone exists to delete. One derivation, many consumers: add role #18 and every
// consumer sees it in the same run.
//
// The derivation rules are lifted VERBATIM from scripts/generate-catalog.ts (the prior art that was
// already correct): roles are `.md` entries that do NOT start with `_` (so `_role-switch-protocol.md`
// is excluded — that exclusion is what makes the count 17 and not 18); workflows are entries matching
// the two-digit-prefix pattern `NN-*.md`. Both results are `.sort()`ed before return so two runs over
// the same tree yield identical arrays and every derived consumer's output ordering is stable
// regardless of readdirSync order.
//
// RETURN SHAPE (pinned here, relied on by every consumer): filenames WITH the `.md` extension, e.g.
// `orchestrator.md`. This matches generate-catalog.ts and the guards that build repo-relative paths
// from the result. A consumer that wants the bare stem strips the extension at its own call site.
//
// KIT ROOT IS AN EXPLICIT PARAMETER (D-22). This module reads NO environment variable. The tree
// already carries three root conventions (CHECK_ROOT, VALIDATE_ROOT, VALIDATE_KIT_ROOT); a fourth
// read from inside a derivation module would make this file a new ROOT AUTHORITY rather than a
// derived one. Callers pass their already-resolved root; the parameter defaults to the script-
// relative repo root for the common in-repo case.
//
// THE ADAPTER HALF (KIT-02, plan 27-10). The role set got an authority in this file; the ADAPTER set
// did not, and five files each answered "what is an adapter" with their own directory read. Four of
// those reads were NON-RECURSIVE. That is not a style difference, it is a hole:
//
//   Claude Code discovers `.claude/agents/` RECURSIVELY and takes agent identity ONLY from
//   frontmatter (code.claude.com/docs/en/sub-agents). A file at `.claude/agents/<subdir>/<x>.md` is
//   therefore LOADED BY THE PLATFORM while a non-recursive derivation cannot see it — so it sits
//   outside the spawn-grant guard, the adapter-body guard, the byte-ceiling guard and the
//   referential-integrity oracle simultaneously.
//
// That bypass was reproduced (27-REVIEW.md § CR-01): a second live coordinator with its own
// enumerated grant, planted one directory deeper, left the whole suite printing ALL CHECKS PASSED.
// RECURSION IS THEREFORE THE RULE HERE, not a consumer's option: this module returns everything the
// platform would load, and a consumer that wants only the top-level entries FILTERS AT ITS OWN CALL
// SITE rather than re-deriving the set. Re-deriving is what produced two disagreeing answers to one
// filesystem fact in the first place.
//
// ADAPTER RETURN SHAPE (pinned, relied on by every consumer): paths RELATIVE to the adapter
// directory, WITH the `.md` extension, joined with a literal FORWARD SLASH on every platform (never
// the platform path separator), and sorted by the full relative path. The forward slash is what makes
// the returned values — and every guard message derived from them — byte-identical on Windows and on
// Unix. Sorting by the full relative path is what gives nested and top-level entries one specified,
// stable order; two calls over the same tree are deeply equal.
//
// SHAPE RULES: an agent adapter is any `.md` file found beneath the agents directory at ANY depth. A
// skill adapter is any file NAMED `SKILL.md` found beneath the skills directory at ANY depth — the
// rule is the FILE NAME, not the directory depth, so a skill nested one level deeper is still a skill
// and is still seen.
//
// SKILL_ADAPTER_COUNT LIVES HERE; AN AGENT-ADAPTER COUNT DELIBERATELY DOES NOT, AND A LATER PHASE
// MUST NOT ADD ONE. The KIT-03 referential-integrity oracle already pins the agent number by
// comparing the adapter set against the role corpus and the coordinator's grant closure; a constant
// asserting the same fact would be a SECOND authority for it, and the whole point of this module is
// that a fact has one. The skill half is the opposite case: a skill adapter has NO role to compare
// against, so the oracle is structurally blind to a deleted skill and a count is the only deletion
// signal. A count is also not the drift class this milestone deletes — the drift class is a LIST OF
// NAMES that consumers read as truth while it rots; a count is a number that can only ever fail
// closed.
//
// THE PLUGIN-FORM HALF (KIT-02, plan 27-34, closing CR-03). grugops ships TWO distribution forms of
// the same skills: the standalone `.claude/skills/grugops-<n>/SKILL.md` tree and the PLUGIN-form
// `skills/<n>/SKILL.md` tree at the repository root, which is what Claude Code loads for every
// `/plugin install` user (the manifest declares no component-path override and the marketplace entry
// sources the repository root, so default discovery applies). The plugin tree sat in NO derivation
// and NO scan set at all, while guard_wr05's pass line asserted "no non-coordinator holds the spawn
// grant" over a set that structurally could not see it — a membership set narrower than the fact it
// claims to describe, which is this milestone's founding defect. Reproduced end to end: a grant
// planted on `skills/plan/SKILL.md` printed ALL CHECKS PASSED at exit 0.
//
// The plugin half uses the SAME shape rule and the SAME walk as the standalone skill half — one
// mechanism, never a second one written to look almost the same.
//
// Path-traversal posture (ASVS V12, mirrors generate-catalog.ts): `agent-factory/roles`,
// `agent-factory/workflows`, `.claude/agents`, `.claude/skills` and `skills` are FIXED literal
// subpaths joined onto the supplied root. None is ever taken from argv, env, or file content.
//
// FAIL-CLOSED POSTURE — tier 1 of D-21: this module THROWS. It throws naming the directory when the
// directory cannot be read, and it throws naming the directory when the filtered result is length
// zero. A library that quietly returns [] is precisely what lets every downstream guard pass
// vacuously over an empty scan set, so the library refuses rather than reports. Tier 2 — the exact
// two-sided count check — lives in a GUARD (guard_kit_counts), because there continuing is safe and
// CI going red is the right signal. This module NEVER calls process.exit: it is imported, not run.
//
// Node stdlib ONLY — node:fs + node:path — plus the in-repo frontmatter authority
// (./frontmatter.js, which itself imports nothing). Zero npm dependencies.
//
// Clear professional voice throughout (CLAUDE.md hard rule — this is a build-safety surface).

import {
  readdirSync,
  readFileSync,
  statSync,
  realpathSync,
  existsSync,
} from "node:fs";
import { join } from "node:path";

// The one frontmatter authority (plan 39-01). listAgentAdapterSpecs reads each role's `levels` key
// through it rather than through a local line parser: a third frontmatter grammar is pinned red by
// the D-50 IN-05 case in scripts/frontmatter.test.ts. frontmatter.ts imports nothing, so this edge
// cannot close a cycle.
import { parseFrontmatter } from "./frontmatter.js";

// The exact expected cardinality of each derived set. Enforcement is two-sided (D-20): 18 roles is a
// failure and 20 roles is a failure. Bumping either number is a DELIBERATE act that obliges the
// author to walk every derived consumer first — that walk is the whole point of the constant.
// MOVED 17 -> 18 ON 2026-10-29 BY PLAN 39-05 (TIER-01, TIER-06): the entrant is
// agent-factory/roles/tech-lead.md. guard_kit_counts printed "derived 18 role files, expected exactly
// 17" before this number moved, and every consumer it names was walked first (ROLE_CEILINGS row,
// TIERED row, register row, generated adapter and grant).
// MOVED 18 -> 19 ON 2026-10-29 BY PLAN 39-06 (TIER-05, TIER-06): the entrant is
// agent-factory/roles/designer.md. guard_kit_counts printed "derived 19 role files, expected exactly
// 18" before this number moved, and every consumer it names was walked first (ROLE_CEILINGS row,
// TIERED row, register row, generated adapter and grant).
// WORKFLOW_COUNT MOVED 19 -> 20 ON 2026-11-25 BY PLAN 44-07 (UP-02 to UP-05): the entrant is
// agent-factory/workflows/20-upstream-sources.md (Workflow 20, `upstream sources`), registered with the
// contract agent-factory/contracts/upstream.md. guard_kit_counts printed "derived 20 workflow files, expected
// exactly 19" before this number moved, and every consumer it names was walked first (catalog row 20,
// register row, safety-surface exclusions, lexicon and banned-claim counts, the kit mirror).
// MOVED 19 -> 20 ON 2026-12-03 BY PLAN 47-14 (D-27, CON-01): the entrant is agent-factory/roles/consultant.md.
// guard_kit_counts printed "derived 20 role files, expected exactly 19" before this number moved, and
// every consumer it names was walked first (ROLE_CEILINGS row from plan 47-13, TIERED rows, register
// row, POST_BASELINE_ROLES row, the six generated consultant adapters and the coordinator grant).
// WORKFLOW_COUNT MOVED 20 -> 21 ON 2026-12-03 BY PLAN 47-14 (D-27, CON-01): the entrant is
// agent-factory/workflows/19-consult.md (Workflow 19, `consult`). guard_kit_counts printed "derived 21
// workflow files, expected exactly 20" before this number moved, and every consumer it names was walked
// first (catalog, register row, safety-surface exclusions, lexicon and banned-claim counts, the kit
// mirror, the workflow stop-bullet count).
// WORKFLOW_COUNT MOVED 21 -> 22 ON 2026-12-27 BY PLAN 51-08 (D-24, BRANCH-04): the entrant is
// agent-factory/workflows/21-integration-branch.md (Workflow 21, `integration branch`). guard_kit_counts
// printed "derived 22 workflow files, expected exactly 21" and the same for the display names before this
// number moved, and every consumer it names was walked first (catalog, register row, safety-surface
// exclusions, lexicon and banned-claim counts, the kit mirror, the workflow stop-bullet count). No role
// entered, so ROLE_COUNT stays 20.
export const ROLE_COUNT = 20;
export const WORKFLOW_COUNT = 22;

// ── THE RULE THAT DECIDES THE WORKFLOW CORPUS (round 6, IN-01 — plan 29-54) ────────────────────
//
// This is the rule that decides which files in agent-factory/workflows are part of the corpus: a
// two-digit prefix, a hyphen, at least one more character, and a `.md` suffix. It is RANGE-FREE on
// purpose — no upper number is expressed anywhere, because a range would be a second declaration of
// a set this expression already decides, and only the second copy can rot. It sits beside
// WORKFLOW_COUNT so a reader meets the corpus's two constraints together: this decides WHICH files
// are members, and WORKFLOW_COUNT pins HOW MANY there are.
//
// IT LIVES HERE BECAUSE THREE CONSUMERS ASK IT, AND A RULE ASKED BY THREE CONSUMERS MUST BE DECLARED
// BY NONE OF THEM. Until this plan the expression was TYPED OUT THREE TIMES — in listWorkflows
// below, in scripts/generate-catalog.ts's directory read, and in scripts/generate-catalog.test.ts's
// corpus-cardinality case. The generator is top-level script code that writes a file the moment it is
// imported and exports nothing, so its copy could not be imported and the other two could only be
// retyped. Three hand-maintained copies of one rule is this repository's named second systemic
// failure class — a literal that rots while the suite stays green — and the third copy was sitting
// INSIDE the case plan 29-46 added as the remedy for the first two. Widening one copy and leaving
// the others is a silent disagreement that stays green for as long as the file set happens not to
// change.
//
// A PREDICATE RATHER THAN AN EXPORTED REGEX, deliberately. A shared mutable RegExp object is a
// shared object; a function that answers one question can only be asked. The name states the
// decision, so a call site reads as the question it is asking rather than as a pattern match whose
// intent the reader has to reconstruct.
export function isNumberedWorkflowFile(filename: string): boolean {
  return /^\d{2}-.+\.md$/.test(filename);
}

// The exact expected number of SKILL adapters. It sits beside the other two cardinalities because it
// is the same kind of fact; see the module header for why the skill half earns a count and the agent
// half deliberately does not.
export const SKILL_ADAPTER_COUNT = 7;
// The exact expected number of PLUGIN-FORM skill adapters (plan 27-34). It earns a count for exactly
// the reason the standalone skill count does — see the module header's argument at SKILL_ADAPTER_COUNT
// above and the paragraph it points at: the plugin tree has NO role corpus for the KIT-03 oracle to
// cross-check it against, so the oracle is structurally blind to a deleted plugin skill and a count is
// its ONLY deletion signal. It is if anything the weaker of the two surfaces: the standalone tree at
// least has a freshness gate over its siblings, and the plugin tree has nothing.
//
// AND THIS IS A COUNT, NOT A LIST OF NAMES, so it is not the drift class this milestone deletes. The
// drift class is an enumeration consumers read as truth while it rots; a number can only ever fail
// closed. The membership itself is DERIVED by listPluginSkillAdapters() below — never written down.
export const PLUGIN_SKILL_ADAPTER_COUNT = 7;

// The exact expected cardinality of the SPAWN-GRANT SCAN COMPOSITION below: 19 agent adapters +
// 7 standalone skill adapters + 7 plugin-form skill adapters + 2 packaging templates.
//
// THIS PIN IS MANDATORY, NOT NICE TO HAVE, AND THE REASON IS SPECIFIC (D-19 / D-20, plan 27-33).
// The composition exists so that check-foundation-guards.ts's spawn-grant scan and the false-red
// control in scripts/frontmatter.test.ts cannot answer "what is scanned" differently. But once both
// read THE SAME OBJECT, set equality between them compares an object with itself and can never fail —
// so it is documentation of intent, never a check, and it must never be presented as one. A COUNT is
// then the only thing that can catch a part dropped during the relocation.
//
// What the pin exists to catch, concretely: a one-line slip losing the standalone skills from the
// composition would leave the false-red control passing over a SUBSET, that tautological set equality
// still passing, the gate exiting 0, the packaging-template count unchanged and the whole suite green
// — while seven shipped skill adapters silently left the spawn-grant scan. That is CR-03's own shape
// arriving through the move that closes CR-03, and it is the third recurrence of this shape in one
// phase. Derive the set, assert the count.
//
// THE COUNT ALONE IS NOT ENOUGH, WHICH IS WHY guardKitCounts ALSO ASSERTS PER-PART MEMBERSHIP. Three
// integer comparisons pass while a decoy under `.claude/agents` displaces a real adapter; a swap
// between parts nets out to the right total. The per-part assertion is SET equality against each
// lister, never a count.
//
// RAISED 26 -> 33 BY PLAN 27-34, in the same edit that folded the PLUGIN-FORM skill tree in. Raising
// the constant is the deliberate act D-20 requires: it obliges the author to walk every consumer
// before the number moves, which is the whole point of the number. The per-part membership assertion
// was extended to ALL FOUR parts in the same edit — asserting membership of only the part being ADDED
// says nothing about the parts already there, so a widening that silently SWAPPED one part for another
// would keep the total at 33 and pass. That gap is CR-03's own shape and it has now appeared three
// times in this phase; the four-part assertion is what closes it.
//
// MOVED 33 -> 34 ON 2026-10-29 BY PLAN 39-05 (TIER-06): the agent part moved 17 -> 18 with the
// generated grugops-tech-lead adapter. guard_kit_counts printed "derived 34 members, expected exactly
// 33 (derived breakdown: agent 18 + skill 7 + plugin-skill 7 + packaging 2)" before this number moved.
//
// MOVED 34 -> 35 ON 2026-10-29 BY PLAN 39-06 (TIER-06): the agent part moved 18 -> 19 with the
// generated grugops-designer adapter. guard_kit_counts printed "derived 35 members, expected exactly
// 34 (derived breakdown: agent 19 + skill 7 + plugin-skill 7 + packaging 2)" before this number moved.
//
// MOVED 35 -> 37 ON 2026-10-29 BY PLAN 39-07 (TIER-02, D-13): the agent part moved 19 -> 21, because
// software-engineer.md now yields three level adapters in place of its one base adapter.
//
// MOVED 37 -> 43 ON 2026-12-03 BY PLAN 47-14 (D-27, D-08): the agent part moved 21 -> 27 with the six
// generated consultant adapters (grugops-consultant and its customer, finance, regulator, risk and
// dynamic lens adapters). guard_kit_counts printed "the spawn-grant scan composition derived 43 members,
// expected exactly 37 (derived breakdown: agent 27 + skill 7 + plugin-skill 7 + packaging 2)" before this
// number moved.
export const SPAWN_GRANT_SCAN_COUNT = 43;

// MAX_WALK_ENTRIES — the recursive walk's WORK bound (D-35, closing WR-01).
//
// A SECOND MECHANISM, DELIBERATELY SEPARATE FROM THE CYCLE ANSWER. The `ancestors` stack in
// walkFilesRelative answers exactly one question — "is this directory already on THIS recursion
// path?" — and answers it correctly. It answers NOTHING about cost. A symlink DAG contains NO
// cycle and still yields exponentially many distinct relative paths: measured here on darwin /
// node v24, 15 directories each holding two forward links to their successor produced 32,767
// members in 12.2 seconds, doubling with every directory added. The ancestor stack is right at
// every step of that walk; it is simply not the mechanism that bounds it.
//
// WHY THAT MATTERS MORE ON THIS SIDE. This walk runs inside scripts/check-foundation-guards.js in
// CI. A walk that does not terminate promptly HANGS THE GATE RATHER THAN FAILING IT, and a hung
// gate is not a red gate — it is a gate with no verdict at all. So the bound exists to convert an
// unbounded cost into a loud, named refusal.
//
// EXCEEDING IT THROWS, MATCHING THIS MODULE'S FLOOR. D-21 tier 1: this module throws rather than
// reports, because a vacuous or truncated scan set here passes every downstream guard. Silently
// returning the members collected so far would be exactly that truncation. The twin in
// install/kit-source.ts carries the same constant at the same value and refuses through ITS
// documented floor, which is to report.
export const MAX_WALK_ENTRIES = 10000;

// Default kit root = this script's parent (scripts/ -> repo root). Callers with an already-resolved
// root pass it explicitly (D-22) rather than letting this module re-resolve.
const DEFAULT_KIT_ROOT = join(import.meta.dirname, "..");

// Fixed literal subpaths — never argv/env/content-derived (ASVS V12).
//
// ROLES_SUBPATH and WORKFLOWS_SUBPATH are EXPORTED (Phase 29 / plan 29-04). The listers return bare
// filenames, so every consumer that needs a repo-relative path has to join one of these on — and
// audit-prepass.ts had already answered that by re-declaring both literals locally, which is the
// set-literal drift class one level down: two spellings of one path, either free to move. Exporting
// the existing declaration is strictly fewer literals than letting a third copy appear; the two
// local copies in audit-prepass.ts were deleted in the same commit.
export const ROLES_SUBPATH = "agent-factory/roles";
export const WORKFLOWS_SUBPATH = "agent-factory/workflows";
const AGENTS_SUBPATH = ".claude/agents";
const SKILLS_SUBPATH = ".claude/skills";
const PACKAGING_SUBPATH = "agent-factory/packaging";
// The PLUGIN-form skill tree at the repository root (plan 27-34). Distinct from SKILLS_SUBPATH above
// and never a prefix of it, so partitioning the composition on either literal is unambiguous.
const PLUGIN_SKILLS_SUBPATH = "skills";
// The markdown extension, and it is now REACHED by every rule that states it.
//
// (27-50, IN-01 — 27-REVIEW-GAPS-8 § IN-01, round 9 — D-56 item 5) WHAT THE COMMENT HERE USED TO
// CLAIM, AND WHY THE CORRECTION IS THE FINDING. It read "Named once because two rules below turn on
// it", naming "is this a frontmatter-bearing adapter surface" and "does the exempt directory carry
// an adapter". The constant was referenced at exactly ONE site, and the literal `".md"` was spelled
// at two OTHERS — `listRoles` and `listAgentAdapters`. The anti-drift device had drifted from
// itself, in the file whose thesis is that a fact has one statement. That is a small instance of
// this repository's second systemic failure class, and it is small only by accident.
//
// THE THREE RULES THAT TURN ON IT, ENUMERATED SO THE CLAIM IS CHECKABLE RATHER THAN REMEMBERED:
//
//   • `listRoles`            — "is this directory entry a role file"
//   • `listAgentAdapters`    — "is this walked entry a frontmatter-bearing agent adapter"
//   • the exempt-directory probe — "does the exempt directory carry an adapter"
//
// AND THE CLAIM IS ASSERTED, NOT NARRATED. `scripts/kit-model.test.ts` DERIVES the occurrence count
// of the exact literal in this module's comment-filtered source and asserts it is EXACTLY ONE — the
// declaration on the line below. Two-sided, so it fails both when a new spelling appears and when
// this declaration is renamed away. A comment claiming a property never ships here without the
// assertion that makes it true.
//
// DELIBERATELY NOT WIDENED TO EVERY `.md` SUBSTRING IN THE FILE. `"SKILL.md"`, `".frontmatter.md"`
// and `".template.md"` are DIFFERENT facts — a file NAME and two template suffixes — and
// isNumberedWorkflowFile above states the workflow shape in one expression. Collapsing those into this
// constant would be one statement of four facts, which is the mirror image of the defect above.
const MARKDOWN_EXT = ".md";

// ---------------------------------------------------------------------------
// THE TWO SHARED ADAPTER-BODY BLOCKS (plan 27-64, D-64 Part B) — ONE STATEMENT, TWO GENERATORS
// ---------------------------------------------------------------------------
//
// WHY THEY LIVE HERE AND NOT IN A GENERATOR. Both constants used to be private to
// scripts/generate-role-adapters.ts. That file is TOP-LEVEL SCRIPT CODE — it writes seventeen files
// the moment it is imported — so a second generator cannot import from it, and the only way to reuse
// its text would be to RETYPE it. Retyping ten lines of shell and a 400-byte blockquote into a second
// generator is precisely this repository's second systemic failure class (a hand-maintained literal
// that rots while the suite stays green), and this phase exists because that class has already been
// paid for twice. So the two blocks move to the kit authority — the module whose whole thesis is that
// a kit fact has exactly one statement — and BOTH generators import them.
//
// THE MOVE IS PROVABLY BEHAVIOR-PRESERVING, not asserted to be. `npm run freshness:adapters`
// regenerates all seventeen agent adapters into a temp mirror and compares them BYTE for BYTE against
// the committed ones; it was run immediately after this move and exited 0. A refactor of generated
// output that is not byte-checked is a claim, not a change.
//
// NEITHER IS A POLICY. They are the literal bytes two generated artifacts must contain, and the
// guards that reason ABOUT them (check-kit-refs Assertion 3's resolver-slot derivation,
// check-foundation-guards' invariant-marker sites) deliberately keep their own independent spellings
// of the marker substrings they key on — a guard that imported the thing it judges would be checking
// a constant against itself.

// The kit-vs-state invariant blockquote. Byte-identical in all 17 agent adapters and all 14 SKILL.md
// files (7 plugin-form sources + 7 standalone twins) — verified by exact line equality across all
// seven skill sources when this constant moved.
//
// THE STATE CLAUSE AND THE FALLBACK SENTENCE (plan 36-10, D-03 as amended by D-14). The sentence
// after "= STATE in this repo." is LEGACY_FALLBACK_CLAUSE from install/state-layout.ts, copied byte
// for byte. It stays a COPY inside this literal rather than an import: kit-model.js is copied by hand
// into the adapters, catalog and skill-twins freshness mirrors, and an import of
// ../install/state-layout.js would leave each mirrored generator unable to start (36-RESEARCH
// Pitfall 8). A test (plan 36-11) holds every carrier's copy equal to the constant.
export const INVARIANT =
  "> **Kit vs state invariant:** `agent-factory/…` = read-only KIT (from the kit root, never written); `memory-bank/` (planning state in `memory-bank/plans/`) and `.grugops/` = STATE in this repo. If `memory-bank/plans/board.md` is absent and `plans/board.md` exists, use `plans/` and say once: run `install --migrate`. If both exist, use `memory-bank/plans/` and say once that `plans/` is stale. Roles pull shared context and publish typed notes per Workflow 16 — referenced, never restated. If the kit dir is absent, STOP — do not hunt. (Full rule: AGENTS.md § Kit vs state.)";

// The resolver block (D-06) — byte-identical in all 17 agent adapters and in the ONE standalone skill
// twin that carries it (.claude/skills/grugops/SKILL.md).
//
// Line 1 is the installer's materialization slot (install/install.ts MAT_SLOT): the installer writes
// the absolute kit path ABOVE it, so every adapter has a target to inject into. Carrying this line is
// also what makes a file a legal site for the kit-root environment variable under check-kit-refs
// Assertion 3 — the predicate is two-sided, so the slot and the variable travel together or the gate
// fails red.
export const RESOLVER: readonly string[] = [
  "Resolve the kit root (this adapter is the sole resolver):",
  "",
  "```sh",
  "# 1. (installed) the absolute kit path the installer wrote above this line.",
  "# 2. if absent, self-heal:",
  'KIT="${GRUGOPS_HOME:-$HOME/.grugops}/agent-factory"',
  '# 3. if "$KIT" still does not exist: STOP. Print:',
  '#    "grugops kit not found at $KIT. Run node install/install.js (or node install/install.js --check) to install the kit."',
  "#    Do NOT hunt the repo for agent-factory/… .",
  "```",
];

// ---------------------------------------------------------------------------
// THE PLUGIN-MANIFEST COMPONENT SCHEMA (plan 27-37, D-46) — DERIVED, COUNTED TWO-SIDED, PARTITIONED
// ---------------------------------------------------------------------------
//
// WHAT THIS REPLACES, AND WHY IT IS A REPLACEMENT RATHER THAN AN EXTENSION. Until this plan the
// plugin-root component probe iterated a hand-written two-element literal — `["agents", "commands"]`
// — carrying NO derivation and NO cardinality pin, fifteen lines below ROLE_COUNT, WORKFLOW_COUNT,
// SKILL_ADAPTER_COUNT, PLUGIN_SKILL_ADAPTER_COUNT and SPAWN_GRANT_SCAN_COUNT, every one of which is
// derived and pinned two-sided. It was this module's own diagnosed set-literal drift recurring ONE
// LEVEL INSIDE the fix meant to delete the pattern's third instance, and it shipped underneath a
// comment in check-foundation-guards.ts claiming to close the CLASS rather than the instance.
//
// REPRODUCED BEFORE THE REPLACEMENT, on hermetic `git archive HEAD` mirrors, with one identical plant
// (`name: rogue` / `allowed-tools: Read, Agent(grugops-orchestrator)`) written to `<dir>/rogue.md`:
//
//     commands/rogue.md      exit 1   `1 CHECK(S) FAILED`   the planted stem named 1 time
//     outputStyles/rogue.md  exit 0   `ALL CHECKS PASSED`   the planted stem named 0 times
//     hooks/rogue.md         exit 0   `ALL CHECKS PASSED`   the planted stem named 0 times
//
// Two of the three surfaces the platform loads for every `/plugin install` user were outside every
// scan set in this repository, and the gate said so by saying nothing.
//
// THE SOURCE OF THE SET IS A DOCUMENT THIS REPOSITORY MAINTAINS: CLAUDE.md's "Format Schemas §1
// `.claude-plugin/plugin.json` (manifest)" section, whose component-path field enumeration reads
// `agents`, `commands`, `skills`, `hooks`, `mcpServers`, `lspServers`, `outputStyles`,
// `experimental.themes`, `experimental.monitors`, `userConfig`, `dependencies`.
//
// ELEVEN FIELDS, NINE COMPONENT DIRECTORIES — AND THE DELTA IS NAMED HERE RATHER THAN SILENTLY
// TRIMMED, because "nine of an eleven-item list" written down without its rule is precisely the shape
// this block exists to delete. `userConfig` declares a configuration SCHEMA and `dependencies`
// declares a dependency LIST; neither names a directory of loadable component files, so neither has a
// plugin-root surface to probe. Every remaining field does.
//
// WHY THE PROBE APPLIES AT ALL. `.claude-plugin/plugin.json` declares no component-path OVERRIDE (it
// carries `name`, `version`, `description`, `author`, `homepage`, `repository`, `license`, `keywords`
// and an INLINE `mcpServers` server map — a server declaration, not a path string), and
// `.claude-plugin/marketplace.json`'s single plugin entry sources `"./"`, the repository root. So
// Claude Code's DEFAULT discovery applies to every component directory, at the repository root.
//
// RECORDED RESIDUAL, NOT CLAIMED AWAY (`UNKNOWN - verify`): this schema is derived from a document
// THIS repository maintains, and a document can lag a platform. A tenth component directory added
// platform-side would be outside this schema, and PLUGIN_MANIFEST_COMPONENT_COUNT cannot detect it —
// the count fires only when THIS repository's own list changes. That is a genuine residual of the
// shape, and it is written down rather than papered over.
export interface PluginManifestComponentEntry {
  /** The manifest key, spelled exactly as CLAUDE.md's component-path field enumeration spells it. */
  readonly manifestKey: string;
  /**
   * The directory path(s) at plugin root that key would be discovered under. Every one is a FIXED
   * LITERAL joined onto the supplied root — never argv, env or file-content derived (ASVS V12).
   */
  readonly probeDirs: readonly string[];
}

export const PLUGIN_MANIFEST_COMPONENT_SCHEMA: readonly PluginManifestComponentEntry[] =
  [
    { manifestKey: "agents", probeDirs: ["agents"] },
    { manifestKey: "commands", probeDirs: ["commands"] },
    { manifestKey: "skills", probeDirs: [PLUGIN_SKILLS_SUBPATH] },
    { manifestKey: "hooks", probeDirs: ["hooks"] },
    { manifestKey: "mcpServers", probeDirs: ["mcpServers"] },
    { manifestKey: "lspServers", probeDirs: ["lspServers"] },
    { manifestKey: "outputStyles", probeDirs: ["outputStyles"] },
    // `UNKNOWN - verify`: the platform's default-discovery DIRECTORY NAME for the two `experimental.`
    // keys is not documented in this repository. BOTH spellings are probed — the flattened `themes/`
    // and the nested `experimental/themes/` — because probing an absent directory costs nothing while
    // missing a loaded one is the exact defect class this block closes. Probing both is the cheap
    // answer to a genuine unknown; guessing one would be the expensive one.
    {
      manifestKey: "experimental.themes",
      probeDirs: ["themes", "experimental/themes"],
    },
    {
      manifestKey: "experimental.monitors",
      probeDirs: ["monitors", "experimental/monitors"],
    },
  ];

// The schema's exact cardinality, enforced TWO-SIDED in guard_kit_counts exactly as ROLE_COUNT,
// WORKFLOW_COUNT, SKILL_ADAPTER_COUNT, PLUGIN_SKILL_ADAPTER_COUNT and SPAWN_GRANT_SCAN_COUNT are:
// eight entries is a failure and ten entries is a failure, only nine passes. Bumping the number is a
// DELIBERATE act that obliges the author to walk every consumer first — the bucket partition, the
// forbidden-set computation, the probe, the exemption bound and the gate's disposition line — and
// that walk is the whole point of the constant.
export const PLUGIN_MANIFEST_COMPONENT_COUNT = 9;

// THE COVERED-ELSEWHERE BUCKET — a STATED RULE HOLDING ITS COVERER, never an omission from a list.
//
// `skills` is not forbidden and it is not exempt: it is already derived, already counted and already
// folded into the spawn-grant scan by the function this entry HOLDS. Recording that as a rule with
// its coverer is what makes the exclusion readable as deliberate. Left as an absence from a literal —
// which is how it was expressed until plan 27-37 — it is indistinguishable from an oversight and it
// can silently widen the day a second directory quietly stops being listed.
//
// THE COVERER IS THE FUNCTION, NOT ITS NAME (plan 27-42, D-50, closing IN-04).
//
// Until this plan `coverer` was `readonly coverer: string` holding the literal
// `"listPluginSkillAdapters"`, and NOTHING anywhere resolved that string to an exported function.
// guardKitCounts' PASS line interpolated it verbatim, so the gate printed *"1 covered-elsewhere
// (skills by listPluginSkillAdapters)"* — a coverage relationship whose named coverer it never
// checked existed. Rename the export and the string keeps printing. Reproduced on a hermetic mirror
// of the committed build with the lister renamed everywhere and only the string left behind: the gate
// exited 0, printed ALL CHECKS PASSED, and printed the coverage clause naming a function that existed
// nowhere in that build.
//
// A NAME AND THE THING IT NAMES DRIFT THE MOMENT EITHER IS EDITED ALONE, which is this repository's
// diagnosed second systemic failure class — the same class the derived role set, the derived adapter
// set and the derived component schema each exist to delete. Object identity cannot drift, and a
// printed label DERIVED from the resolution cannot disagree with it.
//
// THE STRING FIELD IS DELETED RATHER THAN KEPT BESIDE THE REFERENCE "for the output line". Two
// statements of which function covers the surface is precisely the two-independent-facts shape this
// finding reports, preserved under a new spelling. The gate reads the printed name off the RESOLVED
// part, so there is one fact and one place it comes from.
export type SpawnGrantScanLister = (kitRoot?: string) => string[];

export interface PluginComponentCoveredElsewhere {
  readonly manifestKey: string;
  /**
   * THE EXPORTED LISTER ITSELF. guardKitCounts resolves it against SPAWN_GRANT_SCAN_PARTS by OBJECT
   * IDENTITY (`p.list === coverer`) — never by name equality, because two distinct functions can
   * share a printed label while one function referenced twice is one fact. A coverer that resolves
   * to no part is a named gate failure.
   */
  readonly coverer: SpawnGrantScanLister;
  readonly reason: string;
}

export const PLUGIN_COMPONENT_COVERED_ELSEWHERE: readonly PluginComponentCoveredElsewhere[] =
  [
    {
      manifestKey: "skills",
      coverer: listPluginSkillAdapters,
      reason:
        "the plugin-form skill tree is derived by listPluginSkillAdapters(), pinned two-sided by " +
        "PLUGIN_SKILL_ADAPTER_COUNT and folded into spawnGrantScan(), so every file the platform " +
        "loads from it is already inside the spawn-grant scan that guard_wr05 walks",
    },
  ];

// The covered-elsewhere bucket's exact cardinality, enforced TWO-SIDED in guard_kit_counts exactly as
// ROLE_COUNT, WORKFLOW_COUNT, SKILL_ADAPTER_COUNT, PLUGIN_SKILL_ADAPTER_COUNT, SPAWN_GRANT_SCAN_COUNT
// and PLUGIN_MANIFEST_COMPONENT_COUNT are: zero entries is a failure and two entries is a failure,
// only one passes.
//
// WHY IT MOVED FROM VITEST INTO THE GATE (plan 27-42, D-50). This cardinality was pinned only in
// scripts/kit-model.test.ts while all six sibling counts were pinned in the GUARD. A count that fires
// in CI but not in the gate does not fire on the surface that stops a release, and every entry in this
// bucket EXCLUDES a plugin-root component key from the forbidden set — the set whose members the
// platform would load unprobed. Measured on a hermetic mirror of the committed build before this
// change: adding a second covered-elsewhere entry left the gate at exit 0 printing ALL CHECKS PASSED.
//
// Bumping this number is a DELIBERATE act that obliges the author to walk every consumer first: the
// bucket partition, the forbidden-set computation, the coverer resolution in guard_kit_counts and
// guard_wr05's plugin-root component probe.
export const PLUGIN_COMPONENT_COVERED_ELSEWHERE_COUNT = 1;

// THE EXEMPT BUCKET — BY NAME, WITH ITS REASON AND ITS BOUND RECORDED IN SOURCE.
//
// The shape is copied from check-foundation-guards.ts's DISTRIBUTION_PAIR_EXEMPT rather than invented
// as a second exemption idiom: this repository already records exactly one legitimate divergence by
// name, with its reason and with a bound that keeps the exempted surface inside the spawn-grant scan.
//
// WHY `hooks/` IS BOUNDED RATHER THAN FORBIDDEN. It EXISTS on the live tree today and holds the
// `PreToolUse` MCP admission gate and its fail-closed wrapper — the mechanical half of the admission
// floor (the Bash command guard it used to hold beside them was retired by 33.1 D-17). Relocating a
// mechanical safety surface in order to satisfy a guard rule would be the guard bending the product,
// which is the wrong direction for a guard to bend anything.
//
// THE EXEMPTION IS ITS TWO BOUNDS. Without them it is a hole with a comment. They are asserted live in
// guard_wr05, on MEASURED numbers the gate prints, and they are deliberately overlapping rather than
// disjoint: the coverage bound is the one that survives if the shape bound is ever legitimately
// relaxed, and the shape bound is the one that fails closed today.
//
// ACCEPTED DEBT, NAMED (plan 27-37's assumption-delta record): this bucket is a BY-NAME list sitting
// beside a derived schema, not itself derived from it — because no rule in the manifest schema
// distinguishes a legitimately-shipped component directory from a rogue one. What would force a later
// promote to a derived predicate: a SECOND directory needing exemption (two hand-listed members is a
// list, and this repository's own record says a hand-maintained list rots), or `hooks/` legitimately
// gaining a markdown adapter, at which point "zero markdown adapters" stops being the bound that fails
// closed.
export interface PluginComponentExemption {
  readonly manifestKey: string;
  readonly reason: string;
  readonly bound: string;
}

export const PLUGIN_COMPONENT_EXEMPT: readonly PluginComponentExemption[] = [
  {
    manifestKey: "hooks",
    reason:
      "hooks/ exists on the live tree and holds the PreToolUse MCP admission gate and its fail-closed " +
      "wrapper; that gate is the mechanical admission floor, so relocating it to satisfy a guard rule " +
      "would be the guard bending the product",
    bound:
      "every markdown (frontmatter-bearing) member of hooks/ must be inside SPAWN_GRANT_SCAN, AND " +
      "hooks/ must carry ZERO markdown adapters — the first is vacuous today (0 markdown members, a " +
      "measured number the gate prints rather than a coverage claim), the second is what fails " +
      "closed the moment a markdown adapter appears there",
  },
];

// The exempt bucket's exact cardinality, enforced TWO-SIDED in guard_kit_counts exactly as its six
// siblings are: zero entries is a failure and two entries is a failure, only one passes.
//
// THIS CONSTANT AND THE PROMOTE TRIGGER RECORDED ABOVE ARE ONE DECISION (plan 27-42, D-50). The block
// comment on PLUGIN_COMPONENT_EXEMPT records that a SECOND directory needing exemption is what forces
// a promote from this by-name list to a derived predicate — and until this plan that trigger fired
// only in scripts/kit-model.test.ts, so it fired in CI and not on the surface that stops a release.
// Measured on a hermetic mirror of the committed build before this change: adding a second exemption
// left the gate at exit 0 printing ALL CHECKS PASSED with `2 exempt by name (outputStyles, hooks)`.
// The zero direction is the other half — an emptied bucket printed `0 exempt by name ()` from a
// PASSING guard_kit_counts, which is the vacuous pass D-21 names.
//
// Bumping this number is a DELIBERATE act that obliges the author to walk every consumer first: the
// bucket partition, the forbidden-set computation, pluginExemptComponentEntries()' schema-membership
// throw, and guard_wr05's exemption bounds (every markdown member inside the spawn-grant scan, and
// zero markdown adapters) — and, per the trigger above, to decide whether a hand-listed bucket is
// still the right shape at all.
export const PLUGIN_COMPONENT_EXEMPT_COUNT = 1;

// THE FORBIDDEN SET — COMPUTED as schema minus covered minus exempt, and NEVER written down a second
// time. A reviewer reading this file finds exactly ONE enumeration of component keys, which is what
// makes the partition a derivation rather than a list with a comment beside it.
export function pluginForbiddenComponentKeys(): string[] {
  const claimed = new Set<string>([
    ...PLUGIN_COMPONENT_COVERED_ELSEWHERE.map((c) => c.manifestKey),
    ...PLUGIN_COMPONENT_EXEMPT.map((e) => e.manifestKey),
  ]);
  return PLUGIN_MANIFEST_COMPONENT_SCHEMA.map((e) => e.manifestKey).filter(
    (k) => !claimed.has(k),
  );
}

// THE PARTITION CHECK, AS A PURE FUNCTION OF FOUR KEY-LISTS (plan 27-42, D-50, closing IN-03).
//
// WHY IT IS A FUNCTION RATHER THAN INLINE IN THE GUARD. The guard's partition floor has three arms —
// a schema key claimed by NOBODY, a key claimed by MORE THAN ONE bucket, and a claimed key OUTSIDE
// the schema. Two of them are falsifiable from the live code and do fail closed. The first is not:
// `pluginForbiddenComponentKeys()` above computes `schema \ (covered U exempt)`, so the union of the
// three claims IS the schema by construction and the unclaimed arm is provably empty for every
// possible input to today's code. The guard's own comment already discloses that, correctly, and
// that disclosure stays.
//
// What was missing is that the arm the disclosure defends could not be EXERCISED AT ALL, so nobody
// knew whether it would fire when the later hand-edit it exists for arrives. A future-proofing arm
// nobody can test is a promise, not a floor — and this repository's standing rule is that a comment
// claiming a property never ships without the assertion that makes it true. Lifting the predicate out
// of the guard is what lets a case hand it a claim set with a hole and watch the arm fire, without
// making that state reachable in production.
//
// THIS CHANGES WHERE THE PREDICATE LIVES AND NEVER WHAT IT DECIDES. The body is the guard's former
// inline computation moved verbatim, including the ORDER each arm reports in (the schema's order for
// the first two, the FIRST-OCCURRENCE claim order for the third — see that arm's own comment for the
// de-duplication plan 27-46 added to it), because the guard's failure message interpolates
// these arrays and a reader depends on that wording. It is proven behaviour-preserving rather than
// asserted: the gate's `kit counts:` PASS line is byte-identical before and after, and a permanent
// control in scripts/check-foundation-guards.test.ts re-runs the gate against a scratch build whose
// call to this function is replaced by an INDEPENDENT restatement of the same predicate and compares
// the two lines byte for byte.
//
// PURE BY CONSTRUCTION, WHICH IS THE WHOLE CONTRACT. It reads no filesystem, holds no module-level
// state and calls no derivation — it is a function of its arguments, because that is exactly what
// lets a case reach an arm production cannot.
export interface PluginComponentClaimPartition {
  /** Schema keys no bucket claimed. Unreachable from today's code; see the block comment above. */
  readonly unclaimed: string[];
  /**
   * Keys more than one bucket claimed — schema keys FIRST, in the schema's order, then the
   * non-schema ones in FIRST-OCCURRENCE claim order. (Plan 27-50, IN-02 / D-56 item 6: this arm
   * used to be filtered over the schema alone and could therefore never name a FOREIGN key claimed
   * twice — see the arm's comment below.)
   */
  readonly doubleClaimed: string[];
  /**
   * Claimed keys the schema does not carry, each reported AT MOST ONCE, in FIRST-OCCURRENCE order
   * across the concatenated claim lists. (Plan 27-46, D-53 — see the arm's comment below.)
   */
  readonly foreign: string[];
}

export function partitionPluginComponentClaims(
  schemaKeys: readonly string[],
  forbiddenKeys: readonly string[],
  coveredKeys: readonly string[],
  exemptKeys: readonly string[],
): PluginComponentClaimPartition {
  const claimedKeys = [...forbiddenKeys, ...coveredKeys, ...exemptKeys];

  // THE TWO ARMS SHARE ONE DE-DUPLICATION DISCIPLINE (plan 27-46, D-53, closing IN-04).
  //
  // The double-claimed arm below de-duplicates IMPLICITLY: it filters over a domain in which each
  // key appears once, so each key it names is named once however many buckets claimed it. This arm
  // filters over `claimedKeys` and therefore INHERITED their multiplicity — a key claimed by two
  // buckets AND absent from the schema was interpolated into guard_kit_counts' failure message
  // twice. The arm's consumer is a human reading that message, where a key printed twice reads as
  // two findings. Both arms now answer the membership question the same way.
  //
  // THE MULTIPLICITY IS DROPPED, NOT PRESERVED IN A SECOND FIELD. Reporting the key once AND how
  // many buckets claimed it is two statements of one fact — the two-independent-facts shape round 8
  // deleted twice, and the sibling arm answers membership without it.
  //
  // `claimedKeys.indexOf(k) === i` keeps the FIRST occurrence, so the order is STATED IN THE
  // EXPRESSION rather than inherited from an iteration order that happens to be insertion-ordered
  // today. A de-duplication whose order is an implementation detail makes the guard's message
  // non-reproducible across two runs over one tree — a new defect traded for a cosmetic one — and
  // every derivation in this module either sorts or preserves a stated order for exactly this
  // reason.
  //
  // THIS CHANGES A FAILURE MESSAGE AND NEVER A VERDICT. The arm is non-empty only for inputs
  // today's computed forbidden set cannot produce; the gate's `kit counts:` PASS line is
  // byte-identical before and after on the live tree.
  const foreign = claimedKeys.filter(
    (k, i) => !schemaKeys.includes(k) && claimedKeys.indexOf(k) === i,
  );

  // (27-50, IN-02 — 27-REVIEW-GAPS-8 § IN-02, round 9 — D-56 item 6) THE DOUBLE-CLAIM ARM'S DOMAIN
  // IS THE UNION OF THE SCHEMA AND THE CLAIMS, BECAUSE FILTERED OVER THE SCHEMA ALONE IT COULD NOT
  // EXPRESS THE THING IT IS FOR.
  //
  // WHAT WAS WRONG, AND IT WAS OPENED BY THE FIX ABOVE. `doubleClaimed` filtered over `schemaKeys`,
  // so it could only ever name a SCHEMA key claimed twice. Before 27-46 the foreign arm's inherited
  // multiplicity was the ONLY visible trace of a non-schema key claimed by two buckets; the
  // de-duplication removed that trace and nothing replaced it, so the multiplicity became
  // UNREPORTABLE rather than reported once. The comment above said "both arms now answer the
  // membership question the same way" — true of de-duplication, and false of the DOMAIN, which is
  // the half that decides what each arm can express at all.
  //
  // WHY THAT MATTERS TO THE ONE CONSUMER. This arm's reader is a human looking at
  // guard_kit_counts' failure message with two buckets to fix. Told only that a key is "claimed but
  // outside the schema", they fix one bucket and the other keeps its claim. Both facts are true of
  // the same key at once, and each arm answers a different question about it, so it belongs in both.
  //
  // THE ORDER IS STATED, NOT INHERITED. Schema keys first, in the SCHEMA's order — the order the
  // guard's message is read in, and the order this arm has always reported — then the non-schema
  // ones in the foreign arm's own FIRST-OCCURRENCE order. The domain is built from `foreign`, which
  // is already de-duplicated and disjoint from `schemaKeys` by construction, so the widening cannot
  // introduce a duplicate and cannot double-report the schema key it already handled. Two runs over
  // one tree stay byte-identical.
  //
  // NOT A SECOND MEMBERSHIP RULE. `claimedTwice` is stated once and applied to one domain; the arm
  // did not gain a second predicate, it gained the rest of its subject.
  const claimedTwice = (k: string): boolean =>
    claimedKeys.filter((c) => c === k).length > 1;

  return {
    unclaimed: schemaKeys.filter((k) => !claimedKeys.includes(k)),
    doubleClaimed: [...schemaKeys, ...foreign].filter(claimedTwice),
    foreign,
  };
}

// The forbidden keys' probe directories, flattened and sorted. Sorted so two gate runs over one tree
// produce byte-identical dispositions; more directories than keys, because the two `experimental.`
// keys each carry both candidate spellings of an `UNKNOWN - verify` directory name.
export function pluginForbiddenComponentSubpaths(): string[] {
  const keys = new Set(pluginForbiddenComponentKeys());
  return PLUGIN_MANIFEST_COMPONENT_SCHEMA.filter((e) =>
    keys.has(e.manifestKey),
  )
    .flatMap((e) => [...e.probeDirs])
    .sort();
}

// The schema entries the exemption names. Throws when an exemption names a key the schema does not
// carry: an exemption for a surface outside the schema is an exemption for nothing, and silently
// returning an empty list would make the bound vacuous in exactly the way the bound exists to
// prevent. (guard_kit_counts' partition floor names the same condition from the other side.)
function pluginExemptComponentEntries(): {
  entry: PluginManifestComponentEntry;
  exemption: PluginComponentExemption;
}[] {
  return PLUGIN_COMPONENT_EXEMPT.map((exemption) => {
    const entry = PLUGIN_MANIFEST_COMPONENT_SCHEMA.find(
      (e) => e.manifestKey === exemption.manifestKey,
    );
    if (entry === undefined) {
      throw new Error(
        `kit-model: the plugin component exemption names \`${exemption.manifestKey}\`, which is not ` +
          `in PLUGIN_MANIFEST_COMPONENT_SCHEMA — an exemption for a surface outside the schema ` +
          `bounds nothing, and returning an empty list would make the exemption's own bound vacuous`,
      );
    }
    return { entry, exemption };
  });
}

// Read a directory, rethrowing as a NAMED error. The raw ENOENT/EACCES message does not identify
// which kit directory failed once two call sites share this helper.
function readDirOrThrow(dir: string): string[] {
  try {
    return readdirSync(dir);
  } catch {
    throw new Error(`kit-model: cannot read kit directory ${dir}`);
  }
}

// Refuse a zero-length filtered set (D-21 tier 1). Returning [] here would let every downstream
// scan-set consumer report PASS over nothing.
function refuseEmpty(files: string[], dir: string, kind: string): string[] {
  if (files.length === 0) {
    throw new Error(
      `kit-model: no ${kind} files found in ${dir} — refusing to return an empty set (a vacuous scan set passes every guard)`,
    );
  }
  return files;
}

// The role corpus: `.md`, not `_`-prefixed, sorted. 17 files today.
export function listRoles(kitRoot: string = DEFAULT_KIT_ROOT): string[] {
  const dir = join(kitRoot, ROLES_SUBPATH);
  const files = readDirOrThrow(dir)
    .filter((f) => f.endsWith(MARKDOWN_EXT) && !f.startsWith("_"))
    .sort();
  return refuseEmpty(files, dir, "role");
}

// The workflow corpus: the members isNumberedWorkflowFile admits, sorted. The membership rule is
// declared once, above beside WORKFLOW_COUNT, and this lister asks it rather than restating it.
export function listWorkflows(kitRoot: string = DEFAULT_KIT_ROOT): string[] {
  const dir = join(kitRoot, WORKFLOWS_SUBPATH);
  const files = readDirOrThrow(dir)
    .filter(isNumberedWorkflowFile)
    .sort();
  return refuseEmpty(files, dir, "workflow");
}

/**
 * EVERY markdown entry in the workflows directory, admitted or not — the raw membership question.
 *
 * ---------------------------------------------------------------------------------------------
 * WHY THE UNFILTERED READ IS PUBLISHED (plan 30-10, round 2, finding F6 = reviewer R2-4).
 *
 * `listWorkflows` applies `isNumberedWorkflowFile` as a SILENT filter. A markdown file in that
 * directory which the rule does not admit — `hotfix-emergency.md` — is outside the walked set,
 * outside `WORKFLOW_COUNT`, and outside every denominator derived from either. Measured: such a file
 * carrying a canonically tagged stop bullet left the checkpoint derivation, the shipped validator,
 * the foundation guards and the whole suite green, with the declared stop governed by nothing.
 *
 * A consumer cannot ask "is anything in this directory being dropped" without either this function
 * or a second `readdirSync` of its own — and a second directory walk beside the lister is the
 * two-traversals-that-can-disagree shape this module exists to prevent. So the lister's own module
 * answers it, through the SAME `readDirOrThrow`, and `scripts/checkpoints.test.ts` asserts the
 * admitted set is a subset of this one.
 *
 * THE EXTENSION TEST IS CASE-INSENSITIVE HERE AND EXACT IN THE LISTER, DELIBERATELY. This function
 * exists to find what the corpus rule is dropping, so a `.MD` entry must be visible TO IT even
 * though the corpus would never admit it — a case-sensitive raw read would hide exactly the file a
 * consumer wants refused. Acceptance is unchanged: `listWorkflows` still admits only the canonical
 * lower-case numbered form.
 * ---------------------------------------------------------------------------------------------
 */
/**
 * EVERY entry in the ROLES directory that the corpus rule does not admit — the other half of the
 * membership question (plan 30-10, round 4, reviewer 5 observation 4).
 *
 * ---------------------------------------------------------------------------------------------
 * F6 and R3-4 built the raw-membership refusal for the WORKFLOWS corpus and never built it for the
 * ROLES one. `listRoles` filters `.md && !startsWith("_")` with no companion, so
 * `agent-factory/roles/rogue.markdown`, `agent-factory/roles/_rogue.md` and
 * `agent-factory/roles/rogue.mdwn` each place a full role document — `## Hard limits` and all — into
 * the kit where the validator, the foundation guards and the frozen-set derivation all report
 * `ALL CHECKS PASSED` / `17/17` and nothing scans it.
 *
 * The same inversion the workflow corpus took: the read returns every entry, the consumer refuses
 * anything the corpus rule drops, and the exemptions are NAMED with reasons and pinned two-sided.
 * ---------------------------------------------------------------------------------------------
 */
export const ROLE_DIR_EXEMPT: readonly { readonly name: string; readonly why: string }[] = [
  {
    name: ".gitkeep",
    why: "git's own empty-directory placeholder; not a document and present in this repository today",
  },
  {
    name: "_role-switch-protocol.md",
    why:
      "the D-02 role-switch protocol. `listRoles` excludes `_`-prefixed files by long-standing " +
      "convention because it is a protocol document rather than a role, and it is separately " +
      "watched: check-audit-register records it as the one uncounted `safety_surface: yes` row",
  },
];

/** The exempt names alone. Derived, never listed a second time. */
export const ROLE_DIR_EXEMPT_NAMES: readonly string[] = ROLE_DIR_EXEMPT.map((e) => e.name);

/** Every entry in the roles directory except the named exemptions. */
export function listRoleDirEntries(kitRoot: string = DEFAULT_KIT_ROOT): string[] {
  const dir = join(kitRoot, ROLES_SUBPATH);
  return readDirOrThrow(dir)
    .filter((f) => !ROLE_DIR_EXEMPT_NAMES.includes(f))
    .sort();
}

/**
 * THE ONE IMITATION PREDICATE FOR THE TREE (plan 30-10, round 4, findings R5-3 and R6-6).
 *
 * ---------------------------------------------------------------------------------------------
 * A filename SPELLS MARKDOWN NON-CANONICALLY when it is not the canonical lower-case `.md` and it
 * either case-folds to it (F4's axis) or carries a published markdown alias extension (R3-4's axis).
 *
 * WHY IT LIVES HERE AND WHY IT IS ONE FUNCTION. F4 taught the public-docs corpus the CASE axis;
 * R3-4 taught the workflow corpus the ALIAS axis; neither corpus learned the other's, so a root
 * `PUBLIC.markdown` carrying live disproven claims was outside BOTH language gates with the corpus
 * size unchanged and no refusal — R3-3's "a refusal added at one of N anchors" shape, applied to F4.
 * One predicate, asked by every corpus that needs it, is the only form in which that cannot recur.
 *
 * THE ALIAS LIST'S PROVENANCE IS EXTERNAL, WHICH IS THE MOST THAT CAN BE SAID FOR IT. These are the
 * extensions GitHub Linguist classifies as Markdown. That does not make the list complete forever —
 * reviewer 5 defeated the previous three-member list on its first probe — so where a corpus CAN
 * invert the test it does (`WORKFLOW_DIR_EXEMPT` and `listWorkflowDirEntries` above), and this
 * predicate is used only where inversion is impossible: an open directory, like a repository root,
 * whose legitimate non-markdown contents cannot be enumerated. The residual is recorded rather than
 * claimed closed.
 * ---------------------------------------------------------------------------------------------
 */
export const MARKDOWN_ALIAS_EXTENSIONS: readonly string[] = [
  ".markdown",
  ".mdown",
  ".mdwn",
  ".mkd",
  ".mkdn",
  ".mkdown",
  ".mdx",
  ".livemd",
  ".workbook",
  ".ronn",
];

/** Is this filename the canonical markdown spelling — lower-case `.md`? */
export function isCanonicalMarkdownName(name: string): boolean {
  return name.endsWith(MARKDOWN_EXT);
}

/** Does this filename spell markdown WITHOUT being the canonical spelling? */
export function imitatesMarkdownName(name: string): boolean {
  if (isCanonicalMarkdownName(name)) return false;
  const lower = name.toLowerCase();
  return lower.endsWith(MARKDOWN_EXT) || MARKDOWN_ALIAS_EXTENSIONS.some((e) => lower.endsWith(e));
}

export function listWorkflowDirEntries(kitRoot: string = DEFAULT_KIT_ROOT): string[] {
  const dir = join(kitRoot, WORKFLOWS_SUBPATH);
  return readDirOrThrow(dir)
    .filter((f) => !WORKFLOW_DIR_EXEMPT_NAMES.includes(f))
    .sort();
}

/**
 * Entries the workflows directory may legitimately carry that are not workflows.
 *
 * ---------------------------------------------------------------------------------------------
 * ASSERTED EMPTY, AND THAT IS THE WHOLE BOUND (plan 30-10, round 4, finding R5-3).
 *
 * The raw read used to filter on a hand-declared markdown-alias set, and reviewer 5 defeated it on
 * the first probe: `.mdwn`, `.mkdn`, `.mkdown`, `.mdx`, `.livemd`, `.workbook` and `.ronn` are all
 * GitHub-Linguist markdown extensions and none was in the list. R3-4's own stated bound — "a
 * two-sided pin on its exact members" — pins what is IN the set and proves nothing about what a
 * markdown document is.
 *
 * SO THE TEST IS INVERTED RATHER THAN THE LIST LENGTHENED. The workflows directory's only legitimate
 * contents are canonically named numbered workflows, so the read admits EVERY entry and the consumer
 * refuses anything the corpus rule does not admit. There is no extension question left to get wrong.
 *
 * This array is the freedom that swap creates, and it is a smaller one: its members are NAMED
 * ENTRIES rather than a CLASS that must stay complete, `scripts/checkpoints.test.ts` pins it
 * two-sided, and it is asserted EMPTY on the live tree — so a first member is a deliberate,
 * reviewable act rather than a category quietly widening.
 * ---------------------------------------------------------------------------------------------
 */
export const WORKFLOW_DIR_EXEMPT: readonly { readonly name: string; readonly why: string }[] = [
  {
    name: ".gitkeep",
    why:
      "git's own empty-directory placeholder. It is not a document, it carries no prose, and it is " +
      "present in this repository today — the inversion found it on its first run, which is the " +
      "exemption list earning its existence rather than being written speculatively",
  },
];

/** The exempt names alone, for the membership test. Derived, never listed a second time. */
export const WORKFLOW_DIR_EXEMPT_NAMES: readonly string[] = WORKFLOW_DIR_EXEMPT.map((e) => e.name);

// ---------------------------------------------------------------------------
// THE DISPLAY-NAME DERIVATIONS (Phase 29 / D-40, correcting D-13 additively).
//
// D-13 specifies deriving the project's Technical Names from `listRoles()` and `listWorkflows()`.
// Those return FILENAMES — `ba-pm.md`, `qe-e2e.md` — and the Technical Names actually used in the
// governed prose are DISPLAY names: `BA/PM`, `QE/E2E`, `Architect/Design`. Deriving from the
// filenames would produce a Technical Names set that matches NOTHING in the corpus, so the
// consumer would report a clean run over a set it could never hit.
//
// The correction stays inside D-13's spirit — derived, never listed — by reading the display name
// off the heading line each file already carries, and pinning the cardinality two-sided in
// guard_kit_counts. It is NOT a second corpus derivation: each lister below enumerates its members
// through the EXISTING lister rather than re-walking the directory, because deriving membership
// twice is exactly how two derivations come to disagree about what a role is.
//
// The vacuity refusal is therefore INHERITED rather than restated: an empty or unreadable roles
// directory throws out of `listRoles()` with its existing wording, before a single file is read.
// ---------------------------------------------------------------------------

// The heading prefixes the display names are read from. Declared once, beside their two consumers.
const ROLE_HEADING_PREFIX = "# Role: ";
const WORKFLOW_HEADING_PREFIX = "# Workflow: ";

// Read one display name off a kit file's heading line. THROWS naming the file when the heading is
// absent or carries an empty name — never yields a short array, because a short array IS the
// vacuous set the D-21 tier-1 refusal exists to prevent, arriving one element at a time.
function readDisplayName(
  path: string,
  prefix: string,
  kind: string,
): string {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    throw new Error(`kit-model: cannot read ${kind} file ${path}`);
  }
  for (const line of text.split("\n")) {
    if (line.startsWith(prefix)) {
      const name = line.slice(prefix.length).trim();
      if (name !== "") return name;
    }
  }
  throw new Error(
    `kit-model: ${path} carries no non-empty \`${prefix}\` heading — a ${kind} display name cannot ` +
      `be invented, and skipping the file would return a silently SHORT set that every downstream ` +
      `consumer would read as complete. Add the heading to the file`,
  );
}

// The role DISPLAY names, one per in-set role file's `# Role: ` heading, in listRoles() order.
// 17 today.
export function listRoleDisplayNames(
  kitRoot: string = DEFAULT_KIT_ROOT,
): string[] {
  return listRoles(kitRoot).map((f) =>
    readDisplayName(join(kitRoot, ROLES_SUBPATH, f), ROLE_HEADING_PREFIX, "role"),
  );
}

// The workflow DISPLAY names, one per in-set workflow file's `# Workflow: ` heading, in
// listWorkflows() order. 19 today.
//
// RECORDED FOR THE REWRITE PLANS, NOT FIXED HERE — a one-term-per-concept defect this derivation
// surfaces the moment it runs. Three of the nineteen display names are lowercase (`context
// compaction`, `context read/write`, `task claim + schedule`) while the other sixteen are
// sentence-case. That is WP-09 drift on the kit's own Technical Names, and the fix belongs in plans
// 29-08 through 29-10, which rewrite the workflow bodies: the heading IS that text, and moving it
// here would edit kit prose from inside a derivation library. Named so the rewrite plans meet it.
export function listWorkflowDisplayNames(
  kitRoot: string = DEFAULT_KIT_ROOT,
): string[] {
  return listWorkflows(kitRoot).map((f) =>
    readDisplayName(
      join(kitRoot, WORKFLOWS_SUBPATH, f),
      WORKFLOW_HEADING_PREFIX,
      "workflow",
    ),
  );
}

// ---------------------------------------------------------------------------
// The adapter half (KIT-02). See the recursion policy in the module header — it is the contract,
// not an implementation detail.
// ---------------------------------------------------------------------------

// Every FILE beneath `dir`, at any depth, as a path relative to `dir`. Segments are joined with a
// literal `/` rather than the platform separator so the returned values are byte-identical on
// Windows and on Unix, and every guard message built from them is too.
//
// The recursion shape is lifted from scripts/check-kit-refs.ts's walk() — the one derivation in the
// tree that was already correct — including its use of statSync (which FOLLOWS symlinks, matching
// how the platform would resolve a symlinked adapter). Each directory level goes through the shared
// named-error helper, so an unreadable SUBdirectory throws naming that subdirectory rather than the
// root it was reached from.
//
// CYCLE TERMINATION IS THIS WALK'S CONTRACT, NOT AN ACCIDENT OF THE HOST (D-29, closing the 27-22
// deferral). The walk follows symlinks deliberately, which is what makes a cycle reachable, and it
// previously carried no cycle answer at all. Measured on darwin / node v24 before the fix, with one
// `loop -> ..` link planted under a ONE-adapter fixture: listAgentAdapters() returned THIRTY-TWO
// aliased members and terminated only because the operating system's symlink-resolution limit made
// statSync throw ELOOP; with two such links it threw `RangeError: Maximum call stack size exceeded`.
// Both are wrong sets from a walk that does not know where it has been, neither is a clean refusal,
// and the MANNER of termination belonged to the host rather than to this module.
//
// THE GUARD IS FOR BOUNDING RECURSION, NOT FOR NARROWING THE SET. `ancestors` holds the real paths
// of the directories on the CURRENT recursion path and nothing else. A directory revisited under a
// DIFFERENT path yields DIFFERENT relative paths, and every one of them is a distinct member this
// module is contracted to report — the invariant the "differing ONLY by nesting are DISTINCT
// members" case pins. Only a repeat on the SAME path is a cycle. A visited set carried across
// sibling branches, or across the whole walk, would silently delete a legitimate member; that is
// precisely the defect CR-03 reproduced in this walk's twin.
//
// ONE PREDICATE, TWO SITES, NO IMPORT. install/kit-source.ts's srcNestedAdapterFiles() answers the
// same question — "have I already walked this real path?" — and now answers it with the same
// ancestor stack. CR-03 is what happens when one predicate is answered in two places: the two gave
// two DIFFERENT wrong answers, a dropped member there and an unbounded recursion here. The two
// sites deliberately do NOT share an import: D-18 and D-28 keep the installer decoupled from the
// scripts/ layout, so the equality is bought by CASES — the same way the `source derivation`
// conformance case in install/install.test.ts buys the other half of that decoupling.
//
// A directory whose realpath cannot be resolved carries NO cycle key and falls through to
// readDirOrThrow, which throws naming that directory. The guard must never convert an unreadable
// directory into a silent [] — that is this module's fail-closed posture (D-21 tier 1), and a cycle
// guard is not licensed to weaken it.
//
// THE CYCLE ARM THROWS, NAMING THE PATH (D-36, closing WR-04). THIS AMENDS D-29's HALF OF THIS
// MODULE. D-29 required TERMINATION and got it — but termination that says nothing is this module's
// own fail-closed posture inverted. Everywhere else here, a directory this walk cannot fully
// account for throws naming that directory: readDirOrThrow does it for an unreadable directory,
// refuseEmpty does it for a vacuous result, and the MAX_WALK_ENTRIES bound above does it for an
// unbounded one. A cycle was the single remaining arm that quietly returned a SHORTER member set,
// and a short scan set passes every downstream guard exactly the way a vacuous one does. So it
// throws too, carrying the relative path it declined to descend into.
//
// THE TWIN DIVERGES BY DESIGN, NOT BY DRIFT. install/kit-source.ts's srcNestedAdapterFiles()
// answers the same cycle predicate and REPORTS the same relative path instead of throwing, because
// its documented floor is report-not-throw (a user-facing installer must finish its other classes).
// Same predicate, same named path, two different floors — that difference is the contract, so an
// equality test between the two sites asserts "both name the same relative path and neither is
// silent", never member-set equality, which is unavailable once one side throws.
//
// SCOPED HONESTLY: both sites decline the same set, so this is not an asymmetry like CR-03 and
// install/uninstall stay symmetric. It is closed as an honesty fix. Whether the platform loads the
// paths reachable only through such a cycle is `UNKNOWN - verify` and the fix does not rest on it.
//
// THE WORK BOUND IS THREADED, NOT RE-DERIVED PER LEVEL (D-35). `budget` is ONE mutable tally shared
// by the whole walk, in deliberate contrast to `ancestors`, which is per path by contract. The two
// answer different questions and are kept in different variables with different lifetimes; the old
// global-visited-set defect is what happens when one mechanism is asked to answer both.
//
// NOT exported: this is the mechanism, not the contract. Consumers ask listAgentAdapters().
interface WalkBudget {
  examined: number;
}

function walkFilesRelative(dir: string): string[] {
  return walkLevel(dir, "", [], { examined: 0 });
}

function walkLevel(
  dir: string,
  base: string,
  ancestors: readonly string[],
  budget: WalkBudget,
): string[] {
  const out: string[] = [];
  const here = join(dir, base);
  let real: string | null;
  try {
    real = realpathSync(here);
  } catch {
    real = null;
  }
  if (real !== null && ancestors.includes(real)) {
    // Cycle on THIS path — stop descending, and REFUSE BY NAME (D-36). `base` is never "" here:
    // the root call starts with no ancestors, so the first repeat is always at least one level in.
    throw new Error(
      `kit-model: symlink cycle at ${base} while walking ${dir} — this directory already appears ` +
        `on its own recursion path, so descending would not terminate. Refusing to return a member ` +
        `set that silently omits everything below it: a short scan set passes every downstream ` +
        `guard exactly the way a vacuous one does.`,
    );
  }
  const nextAncestors = real === null ? ancestors : [...ancestors, real];
  for (const name of readDirOrThrow(here)) {
    // Count the entry BEFORE deciding whether to descend into it or collect it, so the bound limits
    // WORK directly and is independent of the tree's shape. Exact integer comparison at the named
    // constant: the 10000th entry examined is still under the bound and the 10001st trips it, so
    // the threshold cannot be crossed by an off-by-one or by a rounding of any kind.
    budget.examined += 1;
    if (budget.examined > MAX_WALK_ENTRIES) {
      throw new Error(
        `kit-model: the walk of ${dir} examined more than MAX_WALK_ENTRIES=${MAX_WALK_ENTRIES} ` +
          `directory entries, reaching ${here} — refusing to continue. A symlink DAG with no cycle ` +
          `at all can still expand into exponentially many distinct relative paths, so the ` +
          `per-path cycle answer cannot bound this walk and a separate work bound does. Returning ` +
          `the members collected so far would be a silent truncation, and a truncated scan set ` +
          `passes every downstream guard.`,
      );
    }
    const rel = base === "" ? name : `${base}/${name}`;
    const full = join(dir, base, name);
    let isDir: boolean;
    try {
      isDir = statSync(full).isDirectory();
    } catch {
      // A vanished/unstattable entry between the readdir and the stat is a race, not a member.
      // Skipping it here cannot hide a real adapter: the next run's readdir either sees it or it
      // genuinely is not there. The vacuity refusal below still covers "the whole set came back
      // empty".
      continue;
    }
    if (isDir) out.push(...walkLevel(dir, rel, nextAncestors, budget));
    else out.push(rel);
  }
  return out;
}

// The agent-adapter corpus: every `.md` file beneath `.claude/agents` AT ANY DEPTH, as forward-slash
// relative paths, sorted by the full relative path. 17 files today, all top-level.
//
// Recursive ON PURPOSE (module header): Claude Code loads nested agent files, so a derivation that
// could not see them would leave every one of them outside every guard. A consumer that wants only
// the top-level entries filters `!rel.includes("/")` at its own call site — it does NOT re-derive.
export function listAgentAdapters(kitRoot: string = DEFAULT_KIT_ROOT): string[] {
  const dir = join(kitRoot, AGENTS_SUBPATH);
  const files = walkFilesRelative(dir)
    .filter((rel) => rel.endsWith(MARKDOWN_EXT))
    .sort();
  return refuseEmpty(files, dir, "agent adapter");
}

// ---------------------------------------------------------------------------
// AGENT ADAPTER IDENTITY — one derivation, read by every consumer (plan 39-01, TIER-02, D-13)
// ---------------------------------------------------------------------------
//
// WHAT THIS ANSWERS. Which agent adapters the role corpus implies, and for each one its name, its
// adapter stem, the role stem it groups under, the role file it comes from, its level and its lens.
// A role that declares neither `levels` nor `lenses` implies ONE adapter, `grugops-<stem>`, with level
// and lens null. A role whose frontmatter carries `levels: junior mid senior` implies one adapter PER
// LEVEL, `grugops-<stem>-<level>`, and NO base adapter (D-13: the level adapters replace it). A role
// whose frontmatter carries `lenses: customer risk` implies its base adapter `grugops-<stem>` PLUS one
// adapter per lens, `grugops-<stem>-<lens>` (plan 47-02, D-08, D-09: the base adapter is kept, because
// it routes the question and writes the panel synthesis). A role may declare one of the two keys,
// never both.
//
// WHY IT IS DERIVED FROM THE ROLE FILES AND NOT FROM `.claude/agents`. The adapter tree is generated
// output; the role corpus is the source. listAgentAdapters above answers "which adapter files exist
// on disk"; this answers "which adapter files SHOULD exist". The KIT-03 oracle compares the two, so
// they must be two independent derivations, never one reading the other.
//
// WHAT THIS MODULE DOES NOT VALIDATE. Whether a level token names a row of the LEVELS table lives in
// scripts/model-tiers.ts, because model-tiers imports this module (ROLE_COUNT) and the reverse edge
// would be a cycle. Here a token is held only to the SHAPE that keeps it safe as a file name and as a
// YAML value: lower-case kebab.
//
// FAIL CLOSED (D-21 tier 1, this module's floor). Every malformed declaration THROWS naming the role
// file: an unreadable frontmatter, `levels` or `lenses` present more than once, an empty value, a
// repeated token, a token outside lower-case kebab, a role declaring both keys, and an expanded name
// that equals — after lower-casing — a name another role already produced (both files are named). Names are compared by exact string equality
// and collisions case-folded, so two roles cannot claim one adapter file on a case-insensitive
// filesystem (TIER-06).

// The one declaration of the agent adapter namespace. Plan 39-02 deletes the two private copies in
// scripts/generate-role-adapters.ts and scripts/check-foundation-guards.ts.
export const AGENT_ADAPTER_PREFIX = "grugops-";

// The role frontmatter key that expands one role into level adapters.
const LEVELS_KEY = "levels";

// The role frontmatter key that adds one lens adapter per token beside the base adapter (plan 47-02).
const LENSES_KEY = "lenses";

// One adapter the role corpus implies. `adapterStem` is `name` without the prefix; for a role with no
// levels, and for the base adapter of a role with lenses, it equals `roleStem`. `roleFile` is the bare
// role filename, as listRoles returns it. At most one of `level` and `lens` is non-null.
export interface AgentAdapterSpec {
  readonly name: string;
  readonly adapterStem: string;
  readonly roleStem: string;
  readonly roleFile: string;
  readonly level: string | null;
  // The lens this adapter answers as, or null for every adapter that is not a lens adapter, including
  // the base adapter of a role that declares lenses (plan 47-02, D-08).
  readonly lens: string | null;
}

// The exact number of roles that declare `levels`. Two-sided like ROLE_COUNT: it moves only by a
// deliberate edit that walks every consumer of the adapter derivation first.
//
// MOVED 0 -> 1 ON 2026-10-29 BY PLAN 39-07 (TIER-02, TIER-06): software-engineer.md declares
// `levels: junior mid senior`, so it yields grugops-software-engineer-junior, -mid and -senior and no
// base adapter (D-13). guard_kit_counts checks this number against the derived declarations.
export const LEVELED_ROLE_COUNT = 1;

// The exact number of roles that declare `lenses`, and the exact number of lens adapters they yield.
// Two-sided like LEVELED_ROLE_COUNT, and moved only by a deliberate edit that walks every consumer.
//
// Plan 47-02, 2026-12-03, D-08: no role declares `lenses` yet; plan 47-14 moves these to 1 and 5 when
// consultant.md registers. guard_kit_counts checks both, and LENS_ADAPTER_COUNT against the lens slot
// count, so model-tiers needs no import of consult-model and the generator's import closure does not
// grow. MODEL_TIERS_COUNT (scripts/model-tiers.ts) adds LENS_ADAPTER_COUNT, because each lens adapter
// is preset-governed under its own adapter stem.
//
// MOVED 0 -> 1 (LENS_ROLE_COUNT) and 0 -> 5 (LENS_ADAPTER_COUNT) ON 2026-12-03 BY PLAN 47-14 (D-27, D-08):
// consultant.md declares `lenses: customer finance regulator risk dynamic`. guard_kit_counts printed
// "derived 1 role file(s) declaring `lenses` [consultant.md], expected exactly LENS_ROLE_COUNT of 0" and
// "derived 5 lens adapter(s), expected exactly LENS_ADAPTER_COUNT of 0" before these numbers moved; the
// six TIERED rows and MODEL_TIERS_COUNT were walked first.
export const LENS_ROLE_COUNT = 1;
export const LENS_ADAPTER_COUNT = 5;

// One or more groups of a-z and 0-9 joined by single hyphens. Nothing else can reach an adapter name,
// so no path separator, quote, colon or upper-case byte can arrive in a file name or a YAML value.
function isLowerKebab(token: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(token);
}

// The parsed frontmatter of one role file, or a throw naming the file. Read once per role, so the
// `levels` and `lenses` readers below see the same map.
function roleFrontmatter(path: string, text: string): ReadonlyMap<string, readonly string[]> {
  const parsed = parseFrontmatter(text);
  if (!parsed.ok) {
    throw new Error(`kit-model: cannot read the frontmatter of role file ${path}: ${parsed.reason}`);
  }
  return parsed.value;
}

// The declared tokens of one expanding key (`levels` or `lenses`): null when the key is absent,
// otherwise the validated tokens in declaration order. `noun` is the singular word a refusal uses
// ("level", "lens") and `plural` its plural. Every refusal names the file and gives a remedy.
function declaredTokens(
  path: string,
  fm: ReadonlyMap<string, readonly string[]>,
  key: string,
  noun: string,
  plural: string,
): string[] | null {
  const occurrences = fm.get(key);
  if (occurrences === undefined) return null;
  if (occurrences.length !== 1) {
    throw new Error(
      `kit-model: role file ${path} declares \`${key}\` ${String(occurrences.length)} times — ` +
        "refusing to pick one, because the discarded declaration's adapters would vanish with no error. " +
        `Remedy: keep exactly one \`${key}\` line.`,
    );
  }
  const tokens = occurrences[0].split(/\s+/).filter((t) => t.length > 0);
  if (tokens.length === 0) {
    throw new Error(
      `kit-model: role file ${path} declares \`${key}\` with an EMPTY value — refusing, because ` +
        `a role with no ${plural} and a role with zero ${plural} are different statements and only the ` +
        `first one has a meaning. Remedy: list the ${plural}, or remove the key.`,
    );
  }
  const seen = new Set<string>();
  for (const token of tokens) {
    if (!isLowerKebab(token)) {
      throw new Error(
        `kit-model: role file ${path} declares the ${noun} ${JSON.stringify(token)}, which is not ` +
          "lower-case kebab (one or more groups of a-z and 0-9 joined by single hyphens). A " +
          `${noun} becomes part of an adapter file name and a YAML value, so its shape is closed. ` +
          `Remedy: correct the ${noun}.`,
      );
    }
    if (seen.has(token)) {
      throw new Error(
        `kit-model: role file ${path} declares the ${noun} ${JSON.stringify(token)} more than once — ` +
          `refusing a repeated ${noun} rather than collapsing it. Remedy: list each ${noun} once.`,
      );
    }
    seen.add(token);
  }
  return tokens;
}

// The declared levels of one role: null when the key is absent, otherwise the validated tokens.
function declaredLevels(path: string, fm: ReadonlyMap<string, readonly string[]>): string[] | null {
  return declaredTokens(path, fm, LEVELS_KEY, "level", "levels");
}

// The declared lenses of one role: null when the key is absent, otherwise the validated tokens in
// declaration order (plan 47-02). Whether a token names a lens slot is checked by guard_kit_counts
// against CONSULT_LENS_SLOTS, for the same cycle reason the LEVELS rows are checked outside this module.
function declaredLenses(path: string, fm: ReadonlyMap<string, readonly string[]>): string[] | null {
  return declaredTokens(path, fm, LENSES_KEY, "lens", "lenses");
}

// Byte order, never locale order, so the sorted list is identical on every host.
function byName(a: AgentAdapterSpec, b: AgentAdapterSpec): number {
  return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
}

// Every agent adapter the role corpus implies, sorted by name. See the section header above.
export function listAgentAdapterSpecs(kitRoot: string = DEFAULT_KIT_ROOT): AgentAdapterSpec[] {
  const dir = join(kitRoot, ROLES_SUBPATH);
  const specs: AgentAdapterSpec[] = [];
  // Lower-cased adapter name -> the role file that produced it, for the case-folded collision check.
  const claimedBy = new Map<string, string>();
  for (const roleFile of listRoles(kitRoot)) {
    const path = join(dir, roleFile);
    let text: string;
    try {
      text = readFileSync(path, "utf8");
    } catch {
      throw new Error(`kit-model: cannot read role file ${path}`);
    }
    const roleStem = roleFile.slice(0, -MARKDOWN_EXT.length);
    const fm = roleFrontmatter(path, text);
    const levels = declaredLevels(path, fm);
    const lenses = declaredLenses(path, fm);
    if (levels !== null && lenses !== null) {
      throw new Error(
        `kit-model: role file ${path} declares both \`${LEVELS_KEY}\` and \`${LENSES_KEY}\` — refusing, ` +
          "because level adapters replace the base adapter (D-13) while lens adapters keep it (D-09), " +
          "and no rule says which adapters the two together would mean. Remedy: keep one of the two keys.",
      );
    }
    // One entry per adapter: the levels with no base, or the base followed by the lenses, or the base
    // alone. Each entry is [level, lens]; at most one is non-null.
    const variants: [string | null, string | null][] =
      levels !== null
        ? levels.map((level): [string | null, string | null] => [level, null])
        : [[null, null], ...(lenses ?? []).map((lens): [string | null, string | null] => [null, lens])];
    for (const [level, lens] of variants) {
      const suffix = level ?? lens;
      const adapterStem = suffix === null ? roleStem : `${roleStem}-${suffix}`;
      const name = `${AGENT_ADAPTER_PREFIX}${adapterStem}`;
      const folded = name.toLowerCase();
      const other = claimedBy.get(folded);
      if (other !== undefined) {
        throw new Error(
          `kit-model: the adapter name "${name}" from role file ${path} collides with an adapter name ` +
            `from role file ${join(dir, other)} (compared after lower-casing, because a ` +
            "case-insensitive filesystem holds one file for both). Remedy: rename a level, a lens or a role.",
        );
      }
      claimedBy.set(folded, roleFile);
      specs.push({ name, adapterStem, roleStem, roleFile, level, lens });
    }
  }
  return specs.sort(byName);
}

// The adapter names alone, sorted. On a tree where no role declares levels this equals
// listAgentAdapters() with the markdown extension removed.
export function listAgentAdapterNames(kitRoot: string = DEFAULT_KIT_ROOT): string[] {
  return listAgentAdapterSpecs(kitRoot).map((s) => s.name);
}

// The skill-adapter corpus: every file NAMED `SKILL.md` beneath `.claude/skills` AT ANY DEPTH, as
// forward-slash relative paths, sorted by the full relative path. 7 files today, each one level down
// (`<skill-name>/SKILL.md`).
//
// The shape rule is the FILE NAME, not the depth: `a/SKILL.md` and `a/b/SKILL.md` are both skills.
// A directory holding no SKILL.md contributes nothing, so a stray non-skill directory cannot join the
// set. Same recursive walk as the agent half — one mechanism, never a second one written to look
// almost the same.
export function listSkillAdapters(kitRoot: string = DEFAULT_KIT_ROOT): string[] {
  const dir = join(kitRoot, SKILLS_SUBPATH);
  const files = walkFilesRelative(dir)
    .filter((rel) => rel.split("/").pop() === "SKILL.md")
    .sort();
  return refuseEmpty(files, dir, "skill adapter");
}

// The PLUGIN-FORM skill corpus: every file NAMED `SKILL.md` beneath the repository-root `skills`
// directory AT ANY DEPTH, as forward-slash relative paths, sorted by the full relative path. 7 files
// today, each one level down (`<skill-name>/SKILL.md`).
//
// SAME SHAPE RULE, SAME WALK, SAME FLOOR as listSkillAdapters() above — deliberately, because these
// are two distribution forms of one artifact and answering "what is a skill entry point" twice with
// two almost-identical rules is the drift class this module deletes. What differs is only WHICH
// directory is asked.
//
// WHY THIS SURFACE MATTERS (module header, the plugin-form half): this tree is what the platform
// loads for every `/plugin install` user, and until plan 27-34 it was in no derivation and no scan set
// anywhere in the repository. A rogue spawn grant planted here was live on a real user's machine while
// the whole gate printed ALL CHECKS PASSED.
export function listPluginSkillAdapters(
  kitRoot: string = DEFAULT_KIT_ROOT,
): string[] {
  const dir = join(kitRoot, PLUGIN_SKILLS_SUBPATH);
  const files = walkFilesRelative(dir)
    .filter((rel) => rel.split("/").pop() === "SKILL.md")
    .sort();
  return refuseEmpty(files, dir, "plugin skill adapter");
}

// THE PLUGIN-DEFAULT COMPONENT PROBE (plan 27-34, rewritten by plan 27-37 / D-46) — an
// ABSENCE-OR-COVERAGE floor, not a corpus.
//
// WHAT CHANGED AND WHAT DID NOT. Only the SET it iterates changed: it now walks the COMPUTED
// forbidden subpaths (schema minus covered-elsewhere minus exempt) rather than the deleted
// two-element literal. Every posture below is preserved deliberately and none of it is an accident.
//
// DELIBERATELY NOT refuseEmpty AND DELIBERATELY NOT A THROW. Every other lister here refuses an empty
// result because an empty MEMBERSHIP set passes every guard vacuously. This is the opposite kind of
// question: absence is the EXPECTED and correct state for all seven forbidden surfaces on the live
// tree, and the consumer's finding is about files that exist, not about files that do not. Reporting
// `present: false` is the answer, never a failure. An unreadable directory still throws, through
// readDirOrThrow inside the shared walk — absence is the one answer the floor accepts and an
// unreadable directory is not evidence of it.
//
// Returns every file it finds, not only `.md`: the question is "would the platform load something we
// do not scan", and narrowing the probe by extension would let the next author drop a granted file
// under a name the filter cannot see.
export function listPluginDefaultComponentFiles(
  kitRoot: string = DEFAULT_KIT_ROOT,
): { subpath: string; present: boolean; files: string[] }[] {
  return pluginForbiddenComponentSubpaths().map((subpath) =>
    probeComponentDir(kitRoot, subpath),
  );
}

// The one directory probe both surfaces share. Kept in one place so the forbidden floor and the
// exemption bound cannot answer "what is in this directory" two different ways.
function probeComponentDir(
  kitRoot: string,
  subpath: string,
): { subpath: string; present: boolean; files: string[] } {
  const dir = join(kitRoot, subpath);
  if (!existsSync(dir)) return { subpath, present: false, files: [] };
  return {
    subpath,
    present: true,
    files: walkFilesRelative(dir)
      .map((rel) => `${subpath}/${rel}`)
      .sort(),
  };
}

// THE EXEMPT-DIRECTORY PROBE (plan 27-37, D-46 point 3) — what makes the exemption a BOUND rather
// than a hole with a comment.
//
// Returns the exempt directory's files AND, separately, the MARKDOWN subset, so the guard can assert
// both bounds on MEASURED numbers and print them — including when they are zero — rather than
// asserting coverage before the test that could falsify it.
//
// "FRONTMATTER-BEARING" IS SPELLED AS "ENDS IN `.md`", ON PURPOSE. Every adapter surface this
// repository ships is a markdown document carrying a YAML frontmatter block, and markdown is the only
// extension the platform loads as an adapter — so the markdown subset IS the frontmatter-bearing
// subset. Deciding it by extension keeps this module free of a SECOND frontmatter grammar; the one
// authority on what a frontmatter block is lives in scripts/frontmatter.ts (D-44), and a probe that
// re-answered that question here would be the two-answers-to-one-fact shape this phase has collapsed
// four times already.
//
// Same non-throwing, absence-is-an-answer posture as the forbidden probe above; same shared walk, so
// an unreadable exempt directory still throws naming the directory.
export function listPluginExemptComponentFiles(
  kitRoot: string = DEFAULT_KIT_ROOT,
): {
  manifestKey: string;
  subpath: string;
  present: boolean;
  files: string[];
  markdownFiles: string[];
  reason: string;
  bound: string;
}[] {
  return pluginExemptComponentEntries().flatMap(({ entry, exemption }) =>
    entry.probeDirs.map((subpath) => {
      const probe = probeComponentDir(kitRoot, subpath);
      return {
        manifestKey: entry.manifestKey,
        subpath: probe.subpath,
        present: probe.present,
        files: probe.files,
        markdownFiles: probe.files.filter((f) => f.endsWith(MARKDOWN_EXT)),
        reason: exemption.reason,
        bound: exemption.bound,
      };
    }),
  );
}

// ---------------------------------------------------------------------------
// The packaging templates, and THE ONE SPAWN-GRANT SCAN COMPOSITION (plan 27-33)
// ---------------------------------------------------------------------------

// The packaging-template corpus: the entries of the FLAT packaging directory whose name ends in one
// of the two adapter-FRONTMATTER template suffixes, sorted. 2 files today.
//
// THE SHAPE RULE TRAVELLED HERE VERBATIM from check-foundation-guards.ts, including what it excludes
// and why. `agent-factory/packaging/adapters.md` is PROSE ABOUT adapters, not an adapter surface, and
// is OUT of the scan (D-09) — excluded BY THE SHAPE RULE rather than by omission from a hand list, so
// it cannot silently drift back in.
//
// FLAT, NOT RECURSIVE, and that is deliberate rather than an oversight: this is a flat literal
// directory of templates, not an adapter directory the platform discovers recursively. Packaging
// templates are also NOT derived from the adapter authority — that directory's shape rule admits only
// adapter-frontmatter templates and deriving it from the adapter walk would be a category error.
//
// FAIL-CLOSED like every other lister here (D-21 tier 1): it throws naming the directory when the
// directory cannot be read, and throws naming the directory when the filtered result is empty. A
// caller that must survive the throw wraps it — see check-foundation-guards.ts's `derive()`, which
// records the message and continues with an empty list that the count floor then NAMES.
export function listPackagingTemplates(
  kitRoot: string = DEFAULT_KIT_ROOT,
): string[] {
  const dir = join(kitRoot, PACKAGING_SUBPATH);
  const files = readDirOrThrow(dir)
    .filter((f) => f.endsWith(".frontmatter.md") || f.endsWith(".template.md"))
    .sort();
  return refuseEmpty(files, dir, "packaging template");
}

// THE ONE COMPOSITION ANSWERING "WHAT DOES THE SPAWN-GRANT SCAN COVER" (plan 27-33, closing CR-03).
//
// Agent adapters, standalone skill adapters, PLUGIN-FORM skill adapters and packaging templates, each
// prefixed back to its REPO-RELATIVE shape (the form every consuming guard message is built from) and
// sorted.
//
// THE PLUGIN PART WAS FOLDED IN HERE, NOT IN THE GUARD (plan 27-34, closing CR-03). Splicing it into a
// composition local to check-foundation-guards.ts would have left the false-red control in
// scripts/frontmatter.test.ts vouching for a strict SUBSET of what the guard scans — the exact hole
// plan 27-33 closed by moving the composition here in the first place. One composition, widened once,
// and both consumers widen with it in the same run.
//
// WHY THIS EXISTS. check-foundation-guards.ts held this composition locally, and the false-red control
// that vouches for it would otherwise have had to restate it — a hand-listed directory set one
// indirection down. That is one predicate answered in two places, the exact class D-28, D-37 and D-40
// each collapsed once already inside this phase and the class CR-03 itself belongs to. A control
// restating the scan can prove safety over a set the guard no longer scans. So there is ONE
// composition and two consumers, and the guard keeps no composition of its own — a weaker duplicate
// that still votes is worse than none.
//
// AND BECAUSE BOTH CONSUMERS NOW READ ONE OBJECT, SET EQUALITY BETWEEN THEM IS A TAUTOLOGY. It
// compares an object with itself and can never fail. What actually protects this composition from a
// part silently dropped during the relocation is SPAWN_GRANT_SCAN_COUNT above, enforced two-sided,
// plus PER-PART SET equality against each lister in guardKitCounts. See the constant for the full
// argument.
export function spawnGrantScan(kitRoot: string = DEFAULT_KIT_ROOT): string[] {
  return [
    ...listAgentAdapters(kitRoot).map((rel) => `${AGENTS_SUBPATH}/${rel}`),
    ...listSkillAdapters(kitRoot).map((rel) => `${SKILLS_SUBPATH}/${rel}`),
    ...listPluginSkillAdapters(kitRoot).map(
      (rel) => `${PLUGIN_SKILLS_SUBPATH}/${rel}`,
    ),
    ...listPackagingTemplates(kitRoot).map((f) => `${PACKAGING_SUBPATH}/${f}`),
  ].sort();
}

// The repo-relative directory prefixes the composition's FOUR parts live under. Exported so a
// consumer asserting PER-PART membership partitions the composition by the SAME literals the
// composition was built from, rather than restating them — the set-literal drift this module deletes.
//
// The consumer must assert EVERY part, not only the one it just added: a claim about the new part says
// nothing about the parts already there, and a widening that swapped one part for another would hold
// the total at SPAWN_GRANT_SCAN_COUNT and pass. Iterating this array is what makes "all four" the
// default and forgetting a part impossible.
// `list` carries the SpawnGrantScanLister type declared beside the covered-elsewhere bucket, so the
// lister signature is stated ONCE and the covered-elsewhere resolution (`p.list === coverer`) is an
// identity comparison the type system already agrees is well-formed.
export const SPAWN_GRANT_SCAN_PARTS: readonly {
  name: "agent" | "skill" | "plugin-skill" | "packaging";
  prefix: string;
  list: SpawnGrantScanLister;
}[] = [
  { name: "agent", prefix: `${AGENTS_SUBPATH}/`, list: listAgentAdapters },
  { name: "skill", prefix: `${SKILLS_SUBPATH}/`, list: listSkillAdapters },
  {
    name: "plugin-skill",
    prefix: `${PLUGIN_SKILLS_SUBPATH}/`,
    list: listPluginSkillAdapters,
  },
  {
    name: "packaging",
    prefix: `${PACKAGING_SUBPATH}/`,
    list: listPackagingTemplates,
  },
];

// The prefix of one named part, for a consumer that must partition the composition rather than
// restate a directory literal. Throws on an unknown name so a typo cannot silently return undefined
// and partition the composition into nothing.
export function spawnGrantScanPrefix(
  name: (typeof SPAWN_GRANT_SCAN_PARTS)[number]["name"],
): string {
  const part = SPAWN_GRANT_SCAN_PARTS.find((p) => p.name === name);
  if (part === undefined) {
    throw new Error(`kit-model: no spawn-grant scan part named ${name}`);
  }
  return part.prefix;
}
