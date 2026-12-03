// model-tiers.ts — the per-role model alias resolver (MODEL-01…MODEL-05, Phase 29.1).
//
// THIS MODULE IS THE SINGLE ANSWER TO "WHICH MODEL ALIAS DOES ROLE X GET". Every consumer that
// needs one — the adapter generator, the installer's doctor, the assignment guard — asks here and
// nowhere else, so no two of them can disagree about a role's tier.
//
// WHY IT IS A SIBLING OF kit-model.ts RATHER THAN A SECTION INSIDE IT. kit-model is the kit-SET
// authority: which roles exist, which workflows exist, how many of each. The tier table this module
// grows carries a REQUIRED per-role rationale — argued prose about why a role earns a stronger or a
// cheaper model — and that prose has no business inside the module every guard, validator and
// generator in the repository imports for its set derivations. The dependency runs one way: this
// module asks kit-model for the pinned cardinality, and kit-model does not know this module exists.
//
// THE D-11 CONSUMER SPLIT, which is why the return type is a discriminated result and not a map.
// MODEL-04 ("full model ids are refused") and MODEL-05 ("fail-closed to `inherit`, never to a pinned
// tier") describe DIFFERENT INPUTS, not a contradiction:
//
//   - ABSENT value        → `inherit`. That is the zero-config contract, not an error.
//   - PRESENT but ILLEGAL → a REFUSAL. The generator turns that refusal into exit 1 naming the role,
//                           the offending value and the legal set, and writes NOTHING — its existing
//                           all-or-nothing posture (T-27-32), not a new behaviour.
//   - Every OTHER consumer of a resolved model — the doctor, any runtime reader — degrades to
//                           `inherit`, and NEVER to a pinned tier. Silently upgrading a user to a
//                           model their account may not carry is a worse failure than reading the
//                           session default.
//
// Returning a result rather than throwing is what lets one reader serve all three: the generator
// branches on `ok:false` and dies; a degrading consumer branches on it and substitutes `inherit`.
// A throw would force every degrading consumer to write a catch, and a catch is where a refusal
// quietly becomes a default nobody chose.
//
// COUPLING RISK, RESOLVED BY PLAN 30-03 (D-13). Phase 30 collapsed the two governance readers in
// scripts/context-io.ts into ONE discriminated-result reader, `readGovernanceConfig`, and deleted the
// fail-open value reader outright. This module was deliberately written in that same shape so that it
// would not become a second authority while that plan was running.
//
// THIS MODULE IS A DELIBERATE NON-GOVERNANCE CONFIG READER, AND IT IS NOT THE ONLY ONE. It reads the
// `models` block out of a factory config; it reads NO governance dial, imports nothing from
// `readGovernanceConfig`, wraps it and extends it not at all. D-13 keeps it out of Phase 30's scope:
// the model dial was closed in phases 29.1 and 29.2, and folding this reader into the governance one
// would reopen it. FOLDING IT IN IS A RECORDED BACKLOG ITEM, NOT AN OVERSIGHT — see D-13 in
// .planning/phases/30-per-checkpoint-autonomy-matrix/30-CONTEXT.md and its deferred-items entry.
//
// D-13's own wording calls this module "the one deliberate non-governance reader". Measured against
// the tree, that is one short: scripts/compactor.ts reads `context.compaction` from the same file,
// and audit-model.ts, check-imperative-lexicon.ts and validate-agent-factory.ts each read the shipped
// kit config for their own purposes. The claim that holds — and the one AUTO-06's prohibition is
// about — is narrower: exactly ONE site reads the GOVERNANCE dials, and it is scripts/context-io.ts.
// DO NOT TRUST THIS COMMENT AS THE ROSTER. The authority for how many places resolve a factory config
// is the DERIVED, pinned scan in scripts/context-io.test.ts ("30-03 D-13 — the derived, pinned set of
// config-resolving sites"), which annotates every member and goes red in both directions when the set
// moves. A comment is prose and rots; that test is measured every run.
//
// NO MEASUREMENT IS TAKEN HERE AND NO COST CLAIM IS MADE (MODEL-07 / D-14). Assigning a role a
// cheaper model is not evidence that anything was saved, and this module states no saving, implies
// none, and records no benchmark. scripts/measure-cost.ts holds the repository's standing
// `UNKNOWN - verify` on the usage schema and is untouched by this phase.
//
// UNKNOWN - verify: THE ALIAS VOCABULARY ITSELF (assumption A1, recorded confidence LOW).
// Claude Code's `model:` frontmatter accepts the bare aliases `opus` / `sonnet` / `haiku` in a
// sub-agent adapter, with the same meaning as in the CLI. THE ONLY SOURCE FOR THIS IS CLAUDE.md:83
// (`sonnet | opus | haiku | full model id | inherit (the default)`), which is this repository's own
// recorded research; it was NOT re-verified against vendor documentation during phase 29.1's
// research, and no other source is named here.
//
// WHAT IS AT RISK, AND WHAT IS NOT. If the platform rejects a bare alias, every adapter emitted under
// the `tiered` preset fails to load; the remedy is a one-line change to MODEL_ALIASES below plus a
// regeneration. The ZERO-CONFIG path is unaffected in every case, because it emits `inherit`, which
// is the documented default under the same source.
//
// RATIFIED 2026-08-19 by Olger Oeselg (plan 29.1-02 Task 1, option `ratify-as-specified`). The
// `models` config key shape and the closed preset-name set ship as D-05 and D-07 wrote them, and A1
// ships as this recorded note rather than as an unstated fact. The ratifying session cross-checked
// the vocabulary and agreed with CLAUDE.md:83 — that agreement is a SESSION-LEVEL CROSS-CHECK, NOT a
// fetched vendor-documentation citation, and it does not upgrade this note or add a source to it.
//
// SCOPE, AS OF PHASE 29.2. The module is complete: the closed alias vocabulary, the closed preset
// vocabulary, the shipped `tiered` table with a rationale required by the type, the two-location
// config read with every illegal input refused by name, and the sparse-override contract. What is
// NOT here, deliberately: the exact live-tree cardinality, which is adjudicated in
// `guard_model_assignment` (plan 29.1-04) and by nothing in this file.
//
// WHERE THE RESOLVED ANSWER GOES. This module resolves the block. scripts/generate-role-adapters.ts
// is the one emitter of the `model:` line from that resolution. install/install.ts renders a target
// repository's adapters by spawning that generator against THAT repository's own configuration file,
// so installing a repository from the checkout delivers that repository's `models` block into the
// adapters its session loads. Delivery happens at install time and only there: a block edited
// afterwards reaches the repository on the next install run against it from the checkout, and the
// installer's `--check` mode names every adapter an edit has not reached yet. The 29.1 increment
// disclosed this delivery path as absent; that disclosure described 29.1 and is not true of the
// tree as it stands.
//
// DELIBERATELY NOT IMPORTED: `listRoles`. The role-set authority is still the only source of stems,
// but this module never derives them itself — `resolveModels` and `readModelsConfig` both TAKE the
// stems their caller already derived (the generator derives them through `listRoles`, and
// scripts/model-tiers.test.ts derives its corpus the same way). What this module takes from
// kit-model is the pinned CARDINALITY. There is no private readdir here or anywhere downstream of
// here. `noUnusedLocals` is on in tsconfig.json, so importing a symbol this module does not call
// would not compile in any case.
//
// WHAT TOUCHES THE FILESYSTEM AND WHAT DOES NOT. `resolveModels` is PURE — it opens no file, reads
// no environment variable and joins no path, which is what lets the generator and the doctor share
// it. `readModelsConfig` is the module's ONLY I/O, and it opens exactly two paths, both built from
// the repo root its caller handed it. Zero npm dependencies either way.
//
// WHERE MODEL-04 IS ENFORCED, STATED HERE BECAUSE THE OBVIOUS GUESS IS WRONG. It is enforced in
// `readModelsConfig` below, by exact string equality against the four `MODEL_ALIASES` constants, and
// it is NOT enforced by the canonical admission reader. `scripts/canonical-frontmatter.ts` already
// carries `model` in `CANONICAL_SCHEMA`, and a full model id such as `claude-3-5-sonnet-20241022` is
// a perfectly legal PLAIN SCALAR under `PLAIN_SCALAR_ALPHABET` — `admit()` would accept it without
// complaint, because admission decides what is a canonical YAML shape and not what is a legal model.
// A reader who assumes the admission layer closes MODEL-04 would find the hole only in production.
//
// THE ASVS V12 CONTROL, ALSO STATED RATHER THAN IMPLIED. A `roles` key is a user-authored string. It
// is compared against the caller's DERIVED stem set BEFORE it is used anywhere, and it is NEVER
// joined onto a path, passed to a filesystem call, or used to build one. An unknown key is a refusal
// naming the key and the valid set (D-06), so a key shaped like a traversal never reaches a syscall
// to be defended against.
//
// THE TIE-BREAKING RULE, WHICH IS A CONTRACT AND NOT AN INSERTION ORDER. `preset` resolves first and
// produces a BASE assignment for every stem; `roles` is a SPARSE override applied on top of it. When
// a stem appears in both, THE OVERRIDE WINS — deliberately, because a user who names a role
// explicitly means that name more than they mean the preset they also selected. This is stated here
// so that the precedence is a property of the design rather than of which loop happened to run last.
//
// NO SECOND GOVERNANCE READER. `readModelsConfig` IMITATES the candidate order and the shape
// discipline of `readGovernanceConfig` in scripts/context-io.ts; it does not import it, does not wrap
// it and does not extend it. It also deliberately does NOT copy that reader's verdict on a PRESENT
// value: `readGovernanceConfig` returns a present value VERBATIM without validating it, which is
// correct for a governance dial whose consumer decides, and fatal here — a verbatim unvalidated value
// is exactly the full model id MODEL-04 exists to refuse.
//
// (Updated by plan 30-03. This paragraph previously described `readGovernanceConfig` as recording an
// explicit fail-OPEN contract. That was true of the VALUE reader which held this name until 30-03 and
// is now false: the surviving reader is the discriminated one, and it fails CLOSED — an existing but
// unparseable config reads `source: "unreadable"`, which every consumer treats as block-or-stricter.
// What is unchanged, and what this module still declines to copy, is returning a present value
// verbatim.)
//
// Findings are written in CLEAR PROFESSIONAL VOICE. A model tier is a money topic, and CLAUDE.md's
// voice discipline makes clear voice mandatory for money, security and compliance — never caveman.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  LENS_ADAPTER_COUNT,
  LEVELED_ROLE_COUNT,
  ROLE_COUNT,
  type AgentAdapterSpec,
} from "./kit-model.js";

// ── The closed alias vocabulary ───────────────────────────────────────────────────────────────
//
// The TUPLE is the declaration and the UNION is derived from it, rather than both being typed out.
// Two hand-written copies of one closed set is this repository's named second systemic failure class
// — a literal that rots while the suite stays green — and here it would rot in the more dangerous
// direction: a union member absent from the tuple is an alias the type system accepts and the
// membership check refuses, which reads as a bug in the caller.
//
// FOUR MEMBERS, AND MEMBERSHIP IS EXACT STRING EQUALITY AGAINST THESE FOUR CONSTANTS — never a
// regular expression. A closed four-member allow-list is what makes a YAML-significant byte
// unreachable in the emitted frontmatter: the emitted value can only ever be one of these strings,
// so a colon, a quote, a newline or a leading dash cannot arrive there at all. A pattern match would
// instead admit whatever the pattern happened not to exclude, which is a property nobody can state.
//
// Full model ids are NOT members, deliberately (MODEL-04): an id like a dated model string is the
// hand-maintained stale literal this milestone exists to eliminate, and an alias degrades gracefully
// for a user whose account does not carry the stronger tier.
export const MODEL_ALIASES = ["inherit", "opus", "sonnet", "haiku"] as const;

/** The closed set of legal model aliases, derived from the tuple above so the two cannot disagree. */
export type ModelAlias = (typeof MODEL_ALIASES)[number];

/**
 * Alias membership, decided by EXACT STRING EQUALITY against the four constants.
 *
 * Takes `unknown` rather than `string` on purpose: a `models` block is user-authored JSON, so the
 * value arriving here may be a number, a null or an object, and each must be refused rather than
 * coerced. There is no regular expression in this function and there must never be one — see the
 * argument above the tuple.
 */
export function isModelAlias(value: unknown): value is ModelAlias {
  if (typeof value !== "string") return false;
  return MODEL_ALIASES.some((alias) => alias === value);
}

/**
 * One row of the shipped preset table (populated in plan 29.1-02).
 *
 * `rationale` IS REQUIRED BY THE TYPE, and that is D-10's whole mechanism rather than a convention.
 * MODEL-03 requires every role to hold a position with a reason, and MODEL-07 requires the reasoning
 * behind a tier split to be disputable by a later reader. A row written without a rationale must not
 * COMPILE — a comment would drift away from the assignment it explains, and a separate prose document
 * would drift out of the repository entirely. One required field serves both requirements, and the
 * rationale cannot come apart from the assignment because they are the same object.
 */
export interface RoleTier {
  readonly stem: string;
  readonly alias: ModelAlias;
  readonly rationale: string;
  /**
   * Why the effort `tiered` preset gives this role the reasoning-effort level it gives (plan 34-03,
   * D-04). REQUIRED BY THE TYPE for the same D-10 reason (29.1) `rationale` is: a row written
   * without its effort reason does not compile, and the reason cannot drift away from the row it
   * explains. The level itself is not stored here — it is computed from `alias` (`opus` gives
   * `high`, anything else `medium`) — so this field argues the effort assignment's QUALITY case and
   * nothing else: no digit, and no cost, price, token, saving, limit or speed claim (MODEL-07).
   */
  readonly effortRationale: string;
}

/**
 * The resolver's answer: a resolved map, or a refusal that names what was wrong.
 *
 * A discriminated result rather than a map-or-throw, for the D-11 reason argued in the module
 * header — one reader serves the generator (which dies on a refusal) and every degrading consumer
 * (which substitutes `inherit`), and neither has to write a catch.
 */
export type ModelResolution =
  | { readonly ok: true; readonly value: ReadonlyMap<string, ModelAlias> }
  | { readonly ok: false; readonly reason: string };

// ── PRESET_NAMES — the closed preset vocabulary (D-07, D-08) ──────────────────────────────────
//
// THE SET IS CLOSED AND EXACTLY ONE PRESET SHIPS BESIDE THE DEFAULT. `none` is the zero-config
// position — every role `inherit` — and `tiered` is the one shipped opinion. Any other value is a
// refusal naming the value and this set (D-07). Adding a second preset later is therefore a VISIBLE
// SOURCE CHANGE that an author makes here, with a rationale table beside it, rather than a
// config-side surprise a user discovers by typing a name that happens to resolve.
//
// WHY THE NAME IS `tiered` AND NOT `cost` (D-08). `"preset": "cost"` is itself a cost claim, and
// MODEL-07 forbids shipping an unmeasured one. No measurement is taken in this phase, so the name
// states the MECHANISM — roles sit at different tiers — and asserts nothing about spend.
//
// The TUPLE is the declaration and the union is derived from it, for the same reason MODEL_ALIASES
// is written that way: two hand-written copies of one closed set is the drift class this repository
// names as its second systemic failure mode.
export const PRESET_NAMES = ["none", "tiered"] as const;

/** The closed set of legal preset names, derived from the tuple so the two cannot disagree. */
export type PresetName = (typeof PRESET_NAMES)[number];

/**
 * Preset-name membership, decided by EXACT STRING EQUALITY against the two constants.
 *
 * Takes `unknown` for the same reason `isModelAlias` does: the value may arrive from user-authored
 * JSON as a number, a null or an object, and each must be refused rather than coerced. No regular
 * expression decides this, here or anywhere downstream.
 */
export function isPresetName(value: unknown): value is PresetName {
  if (typeof value !== "string") return false;
  return PRESET_NAMES.some((name) => name === value);
}

// ── MODELS_KEYS — the `models` BLOCK'S OWN closed key set (plan 29.1-08, finding WR-01) ────────
//
// THE THIRD CLOSED VOCABULARY OF THIS MODULE, declared beside the other two on purpose. MODEL_ALIASES
// closes what a role may be assigned, PRESET_NAMES closes what a preset may be called, and this
// closes what the `models` block may CONTAIN. All three are decided by exact string equality against
// a tuple, never by a pattern and never by a denylist of near-miss spellings.
//
// WHY IT EXISTS. D-06 closes the key set of `models.roles` — an unknown role stem is refused naming
// the key and the valid set, because "a silently ignored override is a tier the user believes they
// set and did not". The block CONTAINING that map was open: `readModelsBlock` read `models.preset`
// and `models.roles` and enumerated nothing, so every other key was discarded in silence. The
// principle was enforced one level down and not for the level above it.
//
// THE SHAPE THAT MADE IT LOAD-BEARING is not the typo. It is `{"preset":"tiered","role":{…}}`, where
// a legal preset sits beside a near-miss overrides key: the preset APPLIES and the overrides
// silently do not. The user gets a PARTIALLY wrong tier map, a green run and no message of any kind
// — which is verbatim what this module's own `unassigned` refusal calls a tier the user believes
// they set and did not.
//
// WHAT THIS TUPLE BUYS, AND WHAT IT DOES NOT (plan 29.1-15, finding R2-WR-06). It closes PRESENCE:
// a key outside it is refused by name against the tuple, and a third legal key can only arrive by
// editing this line, which moves the MESSAGE — the refusal quotes these constants. It does NOT close
// CONSUMPTION. Adding a member here adds no reader, so `{"models":{"tiers":{…}}}` under a widened
// tuple would be admitted, ignored, and reported as the zero-config answer with no message: verbatim
// the WR-01 defect this constant exists to close, one level up. The weaker claim is the true one and
// is the one stated here.
//
// CONSUMPTION IS CLOSED BY A CASE, NAMED SO A READER CAN FIND IT rather than infer it: see
// scripts/model-tiers.test.ts, "every member of MODELS_KEYS is CONSUMED by the reader, not merely
// permitted". It drives each member through `readModelsConfig` alone and requires the answer to
// move, with the probe table's coverage of this tuple asserted in BOTH directions before the loop
// that spends it — a member added here with no probe fails that assertion rather than passing over
// its own omission.
//
// WHY THE TUPLE GREW TO THREE MEMBERS (plan 34-01, D-02). `effort` is the reasoning-effort sub-block:
// `models.effort` carries its own closed key set (EFFORT_KEYS below) and is read by the same reader,
// `readModelsBlock`, through its module-private `readEffortBlock`. The member was added together with
// its reader and with its probe in the consumption case named above — an `effort`-only block must
// move the reader's answer — so the presence/consumption split argued in this paragraph holds for the
// new member as it does for the first two. That probe is what catches the one shape this widening
// made reachable: a block carrying `effort` and no `roles`, which an early return on the absent
// `roles` key would have answered as zero-config with no message (34-RESEARCH.md, Pitfall 1).
//
// WHY IT GREW TO FOUR MEMBERS (plan 47-06, HOST-03, D-22). `hosts` maps the aliases this dial
// resolves to model strings on each host other than Claude Code. This module only admits the key
// and carries its raw value to the caller (`ModelsConfig.hostsRaw`); its grammar is
// `parseModelsHosts` in scripts/host-subagents.ts, because the host ids come from
// install/host-tools.js and this module is in the adapter generator's import closure, which
// install.ts GENERATOR_TWINS mirrors by a hand-kept list. The consumption probe covers it: a
// `hosts`-only block moves the reader's answer through `hostsRaw`.
export const MODELS_KEYS = ["preset", "roles", "effort", "hosts"] as const;

/** The closed set of legal `models` block keys, derived from the tuple so the two cannot disagree. */
export type ModelsKey = (typeof MODELS_KEYS)[number];

// ── EFFORT_LEVELS — the closed reasoning-effort vocabulary (plan 34-01, D-03) ─────────────────
//
// `inherit` plus the five levels Claude Code's sub-agent frontmatter accepts for `effort` — `low`,
// `medium`, `high`, `xhigh`, `max` (code.claude.com/docs/en/sub-agents, cited in 34-RESEARCH.md § A).
// `inherit` is this kit's own word for "write no `effort:` line", which is the documented default
// ("inherits from session"); it is never emitted (D-06).
//
// THE SAME RULES AS MODEL_ALIASES, FOR THE SAME REASONS. The tuple is the declaration and the union is
// derived from it; membership is EXACT STRING EQUALITY against these six constants and never a
// pattern, so the emitted value can only be one of six lowercase words and no YAML-significant byte
// can reach the frontmatter (T-34-01). No case folding and no trimming: `MAX` and ` max` are not
// members.
//
// NO MODEL-TO-EFFORT CAPABILITY TABLE (D-08). Which levels a given model supports is Claude Code's
// fact, not this kit's; a table here would rot the way a full model id would (MODEL-04). Every
// model/effort pair is written as configured, `haiku` with `max` included.
export const EFFORT_LEVELS = ["inherit", "low", "medium", "high", "xhigh", "max"] as const;

/** The closed set of legal effort levels, derived from the tuple so the two cannot disagree. */
export type EffortLevel = (typeof EFFORT_LEVELS)[number];

/**
 * Effort-level membership, decided by EXACT STRING EQUALITY against the six constants.
 *
 * Takes `unknown` for the reason `isModelAlias` does: the value arrives from user-authored JSON and
 * may be a number, a null or an object, each of which is refused rather than coerced.
 */
export function isEffortLevel(value: unknown): value is EffortLevel {
  if (typeof value !== "string") return false;
  return EFFORT_LEVELS.some((level) => level === value);
}

// ── EFFORT_PRESET_NAMES — the closed effort-preset vocabulary (plan 34-01, D-04, D-05) ────────
//
// ITS OWN TUPLE, NEVER AN ALIAS OF PRESET_NAMES. The two sets have equal members today, and that is
// a coincidence rather than a rule: a third MODEL preset added to PRESET_NAMES must not silently
// become a legal EFFORT preset. Declaring the two separately makes each a visible source change at its
// own site.
//
// `none` resolves every role to `inherit` (no `effort:` line). `tiered` resolves `high` for the
// judgment roles and `medium` for the execution roles, where the split is COMPUTED from the TIERED
// table's alias column inside `resolveEfforts` — a row whose model alias is `opus` is a judgment role
// — and never typed out as a second stem list (D-04). The model preset `tiered` does not change any
// role's effort (D-05); effort is chosen only through `models.effort`.
export const EFFORT_PRESET_NAMES = ["none", "tiered"] as const;

/** The closed set of legal effort-preset names, derived from the tuple. */
export type EffortPresetName = (typeof EFFORT_PRESET_NAMES)[number];

/** Effort-preset membership, decided by EXACT STRING EQUALITY against the two constants. */
export function isEffortPresetName(value: unknown): value is EffortPresetName {
  if (typeof value !== "string") return false;
  return EFFORT_PRESET_NAMES.some((name) => name === value);
}

// ── EFFORT_KEYS — the `models.effort` sub-block's own closed key set (plan 34-01, D-02) ───────
//
// The sub-block mirrors the `models` block it sits in: a `preset` and a sparse `roles` override map,
// where a `roles` entry beats the preset for that role. Like MODELS_KEYS, this tuple closes PRESENCE
// only; CONSUMPTION is closed by scripts/model-tiers.test.ts, "every member of EFFORT_KEYS is
// CONSUMED by the reader", which drives each member alone and requires the answer to move, with the
// probe table compared to this tuple in both directions before the loop.
export const EFFORT_KEYS = ["preset", "roles"] as const;

/** The closed set of legal `models.effort` keys, derived from the tuple. */
export type EffortKey = (typeof EFFORT_KEYS)[number];

// ── MODELS_CONFIG_CANDIDATE_RELS — the two configuration LOCATIONS, declared once (WR-05) ───────
//
// THE FOURTH CLOSED VOCABULARY OF THIS MODULE, declared beside the other three for the same reason.
// MODEL_ALIASES closes what a role may be assigned, PRESET_NAMES what a preset may be called,
// MODELS_KEYS what the `models` block may contain, and this closes WHERE the block may be written.
//
// WHY IT IS A CONSTANT RATHER THAN AN INLINE ARRAY IN `readModelsConfig`. Finding WR-05 of the
// 29.1 gap-closure round reported that the shipped documentation named ONE of these two locations
// and the resolver read both. Two spellings of one fact — one in prose, one inline in a loop —
// are this repository's named second systemic failure class, and the drift was already live. The
// list is declared here so `scripts/model-dial-consistency.test.ts` can assert that EVERY member
// appears in BOTH shipped documents, which makes the prose and the code unable to name different
// files without an oracle going red.
//
// REPO-RELATIVE, POSIX-SPELLED. `readModelsConfig` splits each member on "/" and joins the segments
// against the repository root its caller handed it, so the constant stays a literal a `grep` and a
// markdown document can both carry verbatim while the path built from it is still platform-correct.
//
// THE ORDER IS THE PRECEDENCE, AND THE PRECEDENCE IS WHOLE-FILE. The reader tries these in the
// order written and returns on the FIRST one that EXISTS — regardless of whether that file carries
// a `models` key. This matches `readGovernanceConfig` in scripts/context-io.ts, which uses the same
// two locations in the same order; the two readers agree deliberately, and this is a convention
// rather than an oversight.
//
// THE CONSEQUENCE, STATED HERE BECAUSE IT IS NOT OBVIOUS FROM THE LOOP. A file present at the
// FIRST location and carrying NO `models` key SHADOWS a `models` block at the second: the first
// file wins whole, `models` is undefined in it, and the reader returns the zero-config answer
// naming that first file as its source. Under D-04 the shipped seed IS exactly such a file, so
// this is the standard installed shape rather than a contrived one. The behaviour is deliberate
// and unchanged; what WR-05 found missing was any shipped document SAYING it. That statement now
// lives in agent-factory/config/factory.config.md's `### models sub-fields` section, which is its
// single authority — this comment records the mechanism, not a second rule.
export const MODELS_CONFIG_CANDIDATE_RELS = [
  ".grugops/factory.config.json",
  "agent-factory/config/factory.config.json",
] as const;

// ── The RESOLVED-PRESET LINE — ONE grammar, asked in both directions (plan 29.1-03) ────────────
//
// WHY THIS LIVES HERE RATHER THAN AS A LITERAL IN THE GENERATOR. The adapter generator PRINTS the
// preset its run resolved, and scripts/adapters-freshness.ts READS that line back out of the
// mirrored child's stdout and refuses anything but `none`. Those are two consumers of one grammar.
// Written as a literal at each site they would be a hand-maintained pair — this repository's named
// second systemic failure class — and the rot direction is silent in the worst possible way: the
// gate stops finding the line, and an implementation that read a missing line as agreement would go
// green on exactly the configuration drift the line exists to catch. So the emitter and the reader
// are declared together, and neither site spells the marker.
//
// WHY THE PIN EXISTS AT ALL (RESEARCH.md Pitfall 3, option (c)). The freshness gate satisfies D-04
// today by ABSENCE: its mirror copies agent-factory/roles and agent-factory/packaging and no
// configuration directory, so a config-reading generator inside it resolves nothing. Absence is not
// a pin. The day a configuration directory joins that twin list — a plausible edit, since the
// comment above the list already justifies mirroring a directory the generator does not open — the
// gate becomes config-dependent and D-04 evaporates while everything stays green. Printing the
// resolution makes it an observable property OF THE RUN rather than of what was not copied.
//
// THREE GRAMMARS LIVE IN THIS BLOCK, NOT ONE (plan 29.1-07, findings CR-01, WR-03, WR-04):
//
//   1. the RESOLVED-PRESET line   — what preset the generator's run resolved (one of two INPUTS);
//   2. the RESOLVED-ASSIGNMENT line — what the resolution actually PRODUCED (the OUTPUT);
//   3. the MIRRORED-RESOLVED-PRESET line — the freshness gate's own verdict, a DIFFERENT grammar
//      from (1) because it is a different speaker making a different claim.
//
// EVERY READER IN THIS BLOCK IS ANCHORED AT POSITION 0 (finding WR-03). The first reader here asked
// `indexOf`, so any line that MENTIONED the phrase satisfied it. Three shapes were reproduced
// against the committed .js: `WARN could not read resolved model preset: none` read back as
// `["none"]`, `echo "resolved model preset: tiered" >> log` read back as `["tiered\" >> log"]`, and
// a `# TODO:` comment mentioning it read back as `["none"]`. A gate whose "the line is present"
// branch can be satisfied by a warning ABOUT A FAILED READ is a gate that reads a diagnostic as
// consent. So each reader `trimEnd()`s the candidate line and requires the owning prefix at byte 0,
// and each EMITTER owns its full prefix end to end — no call site may prepend anything, because a
// prefixed line is a line the matching reader refuses.
//
// WHY GRAMMAR (3) EXISTS AT ALL (finding WR-04). scripts/adapters-freshness.ts used to hand-spell
// its own verdict marker, in the same file that argues this grammar must never be hand-spelled —
// and it was load-bearing rather than cosmetic, because that gate's oracle parses the gate's own
// stdout, so the success cases were reading a hand-written literal instead of anything the
// generator emits. Declaring the gate's line here with its own reader beside it means the marker
// has ONE owner per grammar and neither consumer spells it.
//
// WHY THE MEMBER COUNT TRAVELS INSIDE GRAMMAR (2). A vacuity floor catches an EMPTY resolution and
// never a silently SHORT one — the same discipline `tieredCorpusRefusals` records for the row count
// it derives independently of the loop that consumes it. So the announcement carries how many roles
// the resolution covered, and its consumer cross-checks that number against a count IT derived
// itself. An announcement that only agreed with itself would prove nothing about shortness.

/**
 * The stable, greppable marker a resolved-preset line carries.
 *
 * OWNS THE GENERATOR'S NAME. The prefix begins with the emitting script's own name so the marker
 * cannot be satisfied by a line the generator did not write, and so the emitter — not its caller —
 * owns every byte before the value. Deliberately NOT itself a legal preset name, so a reader can
 * never mistake the marker for the value it introduces.
 */
export const RESOLVED_PRESET_PREFIX = "generate-role-adapters: resolved model preset: ";

/**
 * The line a run emits to declare which preset it resolved. The EMITTING half of the grammar.
 *
 * Takes a `PresetName` rather than a string, so the only thing that can be announced is a member of
 * the closed set — an announcement is never how an unvalidated value reaches an observer.
 */
export function resolvedPresetLine(preset: PresetName): string {
  return `${RESOLVED_PRESET_PREFIX}${preset}`;
}

/**
 * Every preset named on a resolved-preset line in an output stream. The READING half.
 *
 * RETURNS A LIST, INCLUDING THE EMPTY ONE, AND NEVER A DEFAULT. Two properties are load-bearing:
 *
 *   • AN ABSENT LINE COMES BACK EMPTY. A reader that answered `"none"` for a stream carrying no line
 *     at all would let a caller read SILENCE AS CONSENT, which is precisely the failure the pin
 *     exists to prevent. The empty list forces the caller to write an explicit absent branch.
 *   • AN AMBIGUOUS STREAM STAYS AMBIGUOUS. Every matching line is reported rather than the first, so
 *     a caller can fail closed on "two runs disagreed" instead of silently believing one of them.
 *
 *   • AN INCIDENTAL MENTION IS NOT AN ANNOUNCEMENT. The prefix is required at BYTE 0 of the trimmed
 *     line, so a warning, a shell echo, a comment or an indented log line that merely contains the
 *     phrase comes back empty (finding WR-03).
 *
 * TRAILING WHITESPACE — INCLUDING A WINDOWS CHILD'S CARRIAGE RETURN — IS TRIMMED OFF THE LINE
 * BEFORE THE PREFIX TEST, AND THEREFORE OFF THE TAIL OF THE CAPTURED VALUE. The carriage return is
 * why the trim exists at all: `none` and `none\r` are different strings, and the difference would be
 * an equality failure with an invisible cause on the one platform this kit cannot test
 * interactively. The line is trimmed BEFORE the value is sliced out of it, so the same trim reaches
 * the value's tail. Measured: `resolvedPresetsIn(RESOLVED_PRESET_PREFIX + "none   ")` is `["none"]`.
 *
 * LEADING AND INTERNAL SPACING IS PRESERVED, so a value carrying either stays visible as wrong
 * rather than being normalised into shape. Measured: `RESOLVED_PRESET_PREFIX + " none"` reads back
 * as `[" none"]`, and `RESOLVED_PRESET_PREFIX + "no ne"` as `["no ne"]`.
 *
 * THIS DOCSTRING PREVIOUSLY CLAIMED THE TAIL WAS PRESERVED TOO (finding R3-IN-04), which the
 * mechanism never did. The CLAIM was corrected rather than the mechanism: the trim is load-bearing
 * for the carriage return, and the values this grammar carries are members of a closed set, so the
 * practical effect of the tail trim is benign. What is not benign is a published claim wider than
 * its mechanism — this module's own named defect — so both halves above are now decided by cases
 * rather than left as prose a reader has to trust.
 */
export function resolvedPresetsIn(output: string): string[] {
  return anchoredValuesIn(output, RESOLVED_PRESET_PREFIX);
}

/**
 * The one anchored line reader every grammar in this block is built from.
 *
 * Declared once rather than written three times for the reason the block header states: a
 * hand-copied predicate is this repository's named second systemic failure class, and an anchor
 * that rotted in one of three copies would fail silently in exactly the direction the anchor exists
 * to close.
 */
function anchoredValuesIn(output: string, prefix: string): string[] {
  const found: string[] = [];
  for (const line of output.split("\n")) {
    const trimmed = line.trimEnd();
    if (!trimmed.startsWith(prefix)) continue;
    found.push(trimmed.slice(prefix.length));
  }
  return found;
}

// ── The MIRRORED-RESOLVED-PRESET LINE — the freshness gate's own verdict (finding WR-04) ──────────

/**
 * The marker scripts/adapters-freshness.ts's success verdict carries.
 *
 * A SECOND GRAMMAR RATHER THAN A REUSE OF THE FIRST, because it is a different speaker making a
 * different claim: the generator says "this is what I resolved", the gate says "this is what the
 * run I mirrored resolved". Conflating them is what let a hand-written literal in the gate stand in
 * for the generator's announcement while the gate's own oracle reported it as a round trip.
 */
export const MIRRORED_RESOLVED_PRESET_PREFIX = "Mirrored generator resolved model preset: ";

/**
 * The freshness gate's verdict line. The EMITTING half.
 *
 * NO TRAILING PUNCTUATION, deliberately: the line is parsed by the reader below, and a full stop
 * would become part of the parsed value and turn `none` into `none.`. Measured, not assumed — that
 * is exactly how the first draft of this line failed its own case.
 */
export function mirroredResolvedPresetLine(preset: PresetName): string {
  return `${MIRRORED_RESOLVED_PRESET_PREFIX}${preset}`;
}

/** Every preset named on a mirrored-verdict line. The READING half, anchored the same way. */
export function mirroredResolvedPresetsIn(output: string): string[] {
  return anchoredValuesIn(output, MIRRORED_RESOLVED_PRESET_PREFIX);
}

// ── The RESOLVED-ASSIGNMENT LINE — the resolution's OUTPUT, not one of its inputs (CR-01) ─────────
//
// `resolveModels` takes TWO inputs — a preset AND a sparse override map — and the preset line
// describes only the first. A run carrying `{"models":{"roles":{...}}}` and no `preset` key
// therefore announced the zero-config answer while emitting adapters that were not the zero-config
// output, and every gate in the repository stayed green. This grammar closes that by announcing
// what the resolution PRODUCED.

/**
 * What a run's MODEL resolution produced, stated per adapter and summarised (plan 34-19, D-24).
 *
 * `roles` is the member count — see the block header on why it travels with the announcement.
 * `overrides` is how many members were set by an override rather than by the preset. `aliases` is
 * the SORTED DISTINCT set of aliases the run actually emitted, so a consumer asserting the
 * zero-config shape can require exactly `["inherit"]` rather than trusting a preset name.
 *
 * `byAdapter` is the resolution ITSELF, one entry per written adapter, keyed by the ADAPTER NAME the
 * role is written as (the rendered file's name without `.md`), never by role stem: the installer sees
 * only rendered file names, and the rule that turns a stem into an adapter name lives in the
 * generator. It is what makes a per-member check possible. A generator that writes ONE adapter at an
 * alias other than its resolution, while the distinct set stays the same, cannot be seen by any
 * check of `roles` and `aliases`; it disagrees with `byAdapter`. `roles` and `aliases` stay because
 * existing consumers read them, and the one validator below proves they AGREE with `byAdapter` (the
 * map's size is `roles`, its distinct values are `aliases`), so neither carries an independent claim.
 */
export interface ResolvedAssignment {
  readonly roles: number;
  readonly overrides: number;
  readonly aliases: readonly string[];
  readonly byAdapter: Readonly<Record<string, ModelAlias>>;
}

/** The reader's verdict for ONE anchored assignment line. A refusal quotes what it could not read. */
export type ResolvedAssignmentResult =
  | { readonly ok: true; readonly value: ResolvedAssignment }
  | { readonly ok: false; readonly reason: string };

/** The marker a resolved-assignment line carries. Owns the generator's name, like its sibling. */
export const RESOLVED_ASSIGNMENT_PREFIX = "generate-role-adapters: resolved model assignment: ";

/**
 * The line a run emits to declare what its MODEL resolution produced. The EMITTING half.
 *
 * The payload is COMPACT JSON rather than prose, so no regular expression decides this — the same
 * posture the alias and preset vocabularies already take. `JSON.parse` on the reading side either
 * yields a structure or throws, and a structure of the wrong shape is refused BY NAME rather than
 * pattern-matched into one.
 *
 * Takes the per-adapter map itself (adapter name to the alias that adapter is written with) rather
 * than numbers, so the member count, the alias set and `byAdapter` are all DERIVED from the object the
 * generator is about to write bytes from, not restated beside it. The serialisation is the one shared
 * grammar `assignmentLine` owns for both dials.
 */
export function resolvedAssignmentLine(
  byAdapter: ReadonlyMap<string, ModelAlias>,
  overrideCount: number,
): string {
  return assignmentLine(RESOLVED_ASSIGNMENT_PREFIX, MODEL_ASSIGNMENT_DIAL, byAdapter, overrideCount);
}

/**
 * One discriminated result per anchored assignment line. The READING half.
 *
 * A MALFORMED PAYLOAD IS A NAMED REFUSAL, NEVER A DROPPED LINE. Dropping it would collapse into the
 * absent case, and the absent case's consumer says "the run announced nothing" — a different fact
 * with a different remedy. The list-of-results shape keeps the ambiguity of a stream carrying two
 * announcements visible at the call site, exactly as `resolvedPresetsIn` does.
 *
 * Validated by `readAssignmentPayload`, the ONE validator both dials share (plan 34-19).
 */
export function resolvedAssignmentsIn(output: string): ResolvedAssignmentResult[] {
  return anchoredValuesIn(output, RESOLVED_ASSIGNMENT_PREFIX).map((payload) => {
    const read = readAssignmentPayload(MODEL_ASSIGNMENT_DIAL, payload);
    if (!read.ok) return read;
    const { roles, overrides, list, byAdapter } = read.value;
    return { ok: true, value: { roles, overrides, aliases: list, byAdapter } };
  });
}

// ── The EFFORT announcement grammars — the same three-grammar shape, for the effort dial (34-03) ──
//
// WHY THE EFFORT RESOLUTION IS ANNOUNCED AT ALL (D-06, RESEARCH Pitfall 3). `resolveEfforts` is a
// second resolution the generator performs, with its own two inputs — `models.effort.preset` and
// `models.effort.roles` — and its output reaches the adapters as `effort:` lines. A freshness gate
// that reads only the MODEL announcements is half-blind in exactly the way finding CR-01 recorded
// for the model dial's `roles` half: a mirrored run under `{"models":{"effort":{"preset":"tiered"}}}`
// truthfully announces the zero-config MODEL resolution while emitting adapters that are not the
// zero-config output. So the effort resolution gets the same three grammars the model resolution
// has, declared here beside them and built on the same anchored reader:
//
//   1. the RESOLVED-EFFORT-PRESET line     — the effort preset the run was handed (an INPUT);
//   2. the RESOLVED-EFFORT-ASSIGNMENT line — what the effort resolution PRODUCED (the OUTPUT);
//   3. the MIRRORED-RESOLVED-EFFORT-PRESET line — the freshness gate's own verdict about (1).
//
// SEPARATE LINES, ONE PAYLOAD GRAMMAR (plan 34-19, D-24). The effort assignment is announced on its
// own line, so a reader of one dial never has to pick the other dial's fields out of a shared
// object. The PAYLOAD on the two assignment lines is one grammar, though: `{roles, overrides, <list>,
// byAdapter}`, where the list key (`aliases` or `levels`) and the legal value set are the only
// per-dial differences. It is emitted by `assignmentLine` and validated by `readAssignmentPayload`,
// both declared once below for both dials. Until plan 34-19 each dial had its own reader and the
// effort one was stricter (it named a missing key and refused a repeated level; the model one did
// neither), which is the asymmetry RC-1 names.
//
// NO PREFIX HERE IS A PREFIX OF ANOTHER, model or effort. Each reader requires its prefix at byte 0
// of the trimmed line, so a prefix that was itself a prefix of a sibling's would let one grammar read
// the other's line. The word `effort` sits directly after `resolved ` in every effort prefix, where
// the model prefixes carry `model`, so neither family can start the other.
// scripts/adapters-freshness.test.ts collects every exported `*_PREFIX` constant of this module and
// asserts the property over all of them, with the count of prefixes it compared.

/** The marker a resolved-effort-preset line carries. Owns the generator's name, like its siblings. */
export const RESOLVED_EFFORT_PRESET_PREFIX = "generate-role-adapters: resolved effort preset: ";

/**
 * The line a run emits to declare which EFFORT preset it resolved. The EMITTING half.
 *
 * Takes an `EffortPresetName`, so only a member of the closed effort preset set can be announced.
 */
export function resolvedEffortPresetLine(preset: EffortPresetName): string {
  return `${RESOLVED_EFFORT_PRESET_PREFIX}${preset}`;
}

/**
 * Every effort preset named on a resolved-effort-preset line. The READING half.
 *
 * Same contract as `resolvedPresetsIn`: anchored at byte 0, an absent line comes back as the EMPTY
 * list and never as a default, and every matching line is reported so an ambiguous stream stays
 * ambiguous at the call site.
 */
export function resolvedEffortPresetsIn(output: string): string[] {
  return anchoredValuesIn(output, RESOLVED_EFFORT_PRESET_PREFIX);
}

/**
 * The marker scripts/adapters-freshness.ts's effort verdict carries. A different speaker from the
 * generator, so a different grammar, for the reason recorded on `MIRRORED_RESOLVED_PRESET_PREFIX`.
 */
export const MIRRORED_RESOLVED_EFFORT_PRESET_PREFIX = "Mirrored generator resolved effort preset: ";

/** The freshness gate's effort verdict line. No trailing punctuation: the line is parsed. */
export function mirroredResolvedEffortPresetLine(preset: EffortPresetName): string {
  return `${MIRRORED_RESOLVED_EFFORT_PRESET_PREFIX}${preset}`;
}

/** Every effort preset named on a mirrored effort verdict line. Anchored the same way. */
export function mirroredResolvedEffortPresetsIn(output: string): string[] {
  return anchoredValuesIn(output, MIRRORED_RESOLVED_EFFORT_PRESET_PREFIX);
}

/**
 * What a run's EFFORT resolution produced, stated per adapter and summarised (plan 34-19, D-24): the
 * member count, how many members an override set, the SORTED DISTINCT levels the run emitted
 * (including `inherit`, which emits no `effort:` line but is still a resolved value), and
 * `byAdapter`, the level each written adapter was resolved to, keyed by ADAPTER NAME for the reason
 * `ResolvedAssignment` gives. A consumer asserting the zero-config shape requires exactly
 * `["inherit"]`, 0 overrides and every `byAdapter` value `inherit`, rather than trusting the preset
 * name. `byAdapter` is what lets a consumer see ONE adapter whose `effort:` line was dropped or
 * changed while the level set stayed the same, which no check of `roles` and `levels` can see.
 */
export interface ResolvedEffortAssignment {
  readonly roles: number;
  readonly overrides: number;
  readonly levels: readonly EffortLevel[];
  readonly byAdapter: Readonly<Record<string, EffortLevel>>;
}

/** The reader's verdict for ONE anchored effort assignment line. */
export type ResolvedEffortAssignmentResult =
  | { readonly ok: true; readonly value: ResolvedEffortAssignment }
  | { readonly ok: false; readonly reason: string };

/** The marker a resolved-effort-assignment line carries. */
export const RESOLVED_EFFORT_ASSIGNMENT_PREFIX =
  "generate-role-adapters: resolved effort assignment: ";

/**
 * The line a run emits to declare what its EFFORT resolution produced. The EMITTING half.
 *
 * Takes the per-adapter map (adapter name to the level that adapter is rendered with), so the member
 * count, the level set and `byAdapter` are derived from that object rather than restated beside it.
 */
export function resolvedEffortAssignmentLine(
  byAdapter: ReadonlyMap<string, EffortLevel>,
  overrideCount: number,
): string {
  return assignmentLine(RESOLVED_EFFORT_ASSIGNMENT_PREFIX, EFFORT_ASSIGNMENT_DIAL, byAdapter, overrideCount);
}

/**
 * One discriminated result per anchored effort assignment line. The READING half. A malformed
 * payload is a NAMED refusal and never a dropped line, for the reason `resolvedAssignmentsIn` gives.
 * Validated by the same `readAssignmentPayload` the model reader uses (plan 34-19).
 */
export function resolvedEffortAssignmentsIn(output: string): ResolvedEffortAssignmentResult[] {
  return anchoredValuesIn(output, RESOLVED_EFFORT_ASSIGNMENT_PREFIX).map((payload) => {
    const read = readAssignmentPayload(EFFORT_ASSIGNMENT_DIAL, payload);
    if (!read.ok) return read;
    const { roles, overrides, list, byAdapter } = read.value;
    return { ok: true, value: { roles, overrides, levels: list, byAdapter } };
  });
}

// ── ONE ASSIGNMENT PAYLOAD GRAMMAR FOR BOTH DIALS (plan 34-19, D-24, RC-1, IN-07) ───────────────
//
// A dial is described by data, not by a second copy of the code: the name the refusal uses, the
// key its distinct list travels under, the noun for one member, and the closed set with its
// membership predicate. Everything else (the key set, the order of the checks, the refusal wording)
// is the same for both dials, so a rule added here applies to both, and a rule that applies to only
// one dial has to be written as a difference in this descriptor, where it is visible.

/** How one dial's assignment payload differs from the other's. Nothing else may differ. */
interface AssignmentDial<V extends string> {
  /** The dial's name as it appears in a refusal: `the resolved <dial> assignment payload`. */
  readonly dial: "model" | "effort";
  /** The key the sorted distinct value list travels under. */
  readonly listKey: "aliases" | "levels";
  /** One member of the list, in the refusal's words. */
  readonly member: "alias" | "level";
  /** The closed set, quoted back by a membership refusal. */
  readonly legal: readonly V[];
  /** The module's existing closed-set predicate for the dial. ONE AUTHORITY for membership. */
  readonly isMember: (value: unknown) => value is V;
}

const MODEL_ASSIGNMENT_DIAL: AssignmentDial<ModelAlias> = {
  dial: "model",
  listKey: "aliases",
  member: "alias",
  legal: MODEL_ALIASES,
  isMember: isModelAlias,
};

const EFFORT_ASSIGNMENT_DIAL: AssignmentDial<EffortLevel> = {
  dial: "effort",
  listKey: "levels",
  member: "level",
  legal: EFFORT_LEVELS,
  isMember: isEffortLevel,
};

/** The closed key set of a dial's payload, in the order the emitter writes them. */
function assignmentKeys(dial: AssignmentDial<string>): readonly string[] {
  return ["roles", "overrides", dial.listKey, "byAdapter"];
}

/**
 * The one serialiser both assignment lines use. `roles`, the sorted distinct list and `byAdapter`
 * (keys sorted, so the line does not depend on the map's insertion order) are all derived from the
 * one per-adapter map. `Object.fromEntries` builds the record, so an adapter name that happens to be
 * `__proto__` becomes an own key rather than a prototype assignment.
 */
function assignmentLine<V extends string>(
  prefix: string,
  dial: AssignmentDial<V>,
  byAdapter: ReadonlyMap<string, V>,
  overrideCount: number,
): string {
  const names = [...byAdapter.keys()].sort();
  const payload = {
    roles: byAdapter.size,
    overrides: overrideCount,
    [dial.listKey]: [...new Set(byAdapter.values())].sort(),
    byAdapter: Object.fromEntries(names.map((name) => [name, byAdapter.get(name)])),
  };
  return `${prefix}${JSON.stringify(payload)}`;
}

/** A validated payload, in the dial-neutral shape the two exported readers rename from. */
type AssignmentPayloadResult<V extends string> =
  | {
      readonly ok: true;
      readonly value: {
        readonly roles: number;
        readonly overrides: number;
        readonly list: readonly V[];
        readonly byAdapter: Readonly<Record<string, V>>;
      };
    }
  | { readonly ok: false; readonly reason: string };

/**
 * Validate one announced assignment payload for either dial, refusing anything outside the declared
 * shape BY NAME. The checks run in this order, and the first that fails is the refusal:
 *
 *   1. the payload is a JSON object;
 *   2. it carries no key outside the dial's closed key set;
 *   3. it is missing none of them (each missing key is named);
 *   4. `roles` and `overrides` are non-negative integers;
 *   5. the list is an array of DISTINCT legal members (the emitter writes a distinct set, so a repeat
 *      was not written by it);
 *   6. `byAdapter` is a non-null, non-array object whose keys are non-empty strings and whose values
 *      are legal members;
 *   7. `byAdapter` has exactly `roles` entries;
 *   8. the distinct values of `byAdapter` are exactly the list (compared as sorted sets).
 *
 * Rules 7 and 8 are the AGREEMENT rules: they make `roles` and the list consequences of `byAdapter`,
 * so a consumer that checks the summary fields and a consumer that checks the map cannot be told two
 * different stories by one line.
 */
function readAssignmentPayload<V extends string>(
  dial: AssignmentDial<V>,
  payload: string,
): AssignmentPayloadResult<V> {
  const { listKey, member } = dial;
  const refuse = (what: string): AssignmentPayloadResult<V> => ({
    ok: false,
    reason:
      `model-tiers: the resolved ${dial.dial} assignment payload ${quoteValue(payload)} ${what}. The ` +
      'declared shape is {"roles":<non-negative integer>,"overrides":<non-negative integer>,' +
      `"${listKey}":[<distinct ${member}>,...],"byAdapter":{<adapter name>:<${member}>,...}}, where ` +
      `"byAdapter" has exactly "roles" entries and its distinct values are exactly the "${listKey}" ` +
      "list. A payload that cannot be read is REFUSED BY NAME rather than dropped: a dropped line " +
      "collapses into the absent case, and a consumer's absent branch reports a run that announced " +
      "nothing, which is a different fact with a different remedy.",
  });
  const notLegal = (value: string): string =>
    `${quoteValue(value)}, which is not a legal ${dial.dial} ${member} — the legal set is exactly: ` +
    dial.legal.map((v) => `"${v}"`).join(", ");

  // 1. A JSON object.
  let parsed: unknown;
  try {
    parsed = JSON.parse(payload);
  } catch {
    return refuse("is not parseable JSON");
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return refuse(`is ${describeShape(parsed)} rather than a JSON object`);
  }
  const object = parsed as Record<string, unknown>;
  const keys = assignmentKeys(dial);

  // 2. No unexpected key.
  const unknownKeys = Object.keys(object)
    .filter((k) => !keys.includes(k))
    .sort();
  if (unknownKeys.length > 0) {
    return refuse(`carries the unexpected key(s) ${unknownKeys.map((k) => `"${k}"`).join(", ")}`);
  }

  // 3. No missing key, each named.
  const missingKeys = keys.filter((k) => !Object.prototype.hasOwnProperty.call(object, k));
  if (missingKeys.length > 0) {
    return refuse(`is missing the key(s) ${missingKeys.map((k) => `"${k}"`).join(", ")}`);
  }

  // 4. Both counts non-negative integers.
  for (const key of ["roles", "overrides"] as const) {
    const value = object[key];
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
      return refuse(`sets "${key}" to ${quoteValue(value)} rather than a non-negative integer`);
    }
  }
  const roles = object.roles as number;

  // 5. The list: an array of distinct legal members. Membership is decided by the dial's own
  // closed-set predicate (`isModelAlias`, `isEffortLevel`), never by a second test written here.
  const list = object[listKey];
  if (!Array.isArray(list)) {
    return refuse(`sets "${listKey}" to ${describeShape(list)} rather than an array`);
  }
  const listed = new Set<string>();
  for (const value of list) {
    if (typeof value !== "string") {
      return refuse(`lists the non-string ${member} ${quoteValue(value)}`);
    }
    if (!dial.isMember(value)) {
      return refuse(`lists ${notLegal(value)}`);
    }
    if (listed.has(value)) {
      return refuse(`lists the ${member} ${quoteValue(value)} more than once`);
    }
    listed.add(value);
  }

  // 6. `byAdapter`: an object of legal members keyed by non-empty adapter names.
  const map = object.byAdapter;
  if (map === null || typeof map !== "object" || Array.isArray(map)) {
    return refuse(`sets "byAdapter" to ${describeShape(map)} rather than an object`);
  }
  const entries = Object.entries(map as Record<string, unknown>);
  for (const [name, value] of entries) {
    if (name === "") {
      return refuse(`sets "byAdapter" with an empty adapter name`);
    }
    if (typeof value !== "string") {
      return refuse(`sets "byAdapter" entry ${quoteValue(name)} to the non-string ${quoteValue(value)}`);
    }
    if (!dial.isMember(value)) {
      return refuse(`sets "byAdapter" entry ${quoteValue(name)} to ${notLegal(value)}`);
    }
  }

  // 7. Agreement: one entry per role.
  if (entries.length !== roles) {
    return refuse(
      `carries ${entries.length} "byAdapter" entr${entries.length === 1 ? "y" : "ies"} while "roles" ` +
        `is ${roles}; the map must have exactly one entry per role`,
    );
  }

  // 8. Agreement: the map's distinct values are the list.
  const mapValues = [...new Set(entries.map(([, value]) => value as string))].sort();
  const listValues = [...listed].sort();
  if (mapValues.length !== listValues.length || mapValues.some((v, i) => v !== listValues[i])) {
    return refuse(
      `lists ${quoteValue(listValues)} under "${listKey}" while the distinct "byAdapter" values are ` +
        `${quoteValue(mapValues)}; the two must be the same set`,
    );
  }

  return {
    ok: true,
    value: {
      roles,
      overrides: object.overrides as number,
      list: list as V[],
      byAdapter: Object.fromEntries(entries) as Record<string, V>,
    },
  };
}

// ── TIERED — the one shipped preset, one row per role, each row carrying its reason ───────────
//
// D-09 assigns `opus` to four roles and `sonnet` to the other thirteen; plan 39-05 (D-03) adds the
// Tech Lead as a fifth `opus` row, because its level choice is judgment no later gate re-asks; plan
// 39-06 adds the Designer as a sixth (RESEARCH Assumption A7), because its one design direction is
// inherited by every UI ticket and no later gate re-asks it. NO ROLE
// IS ASSIGNED `haiku`, and that is the load-bearing shape decision rather than an oversight: every role
// in this kit either writes into the shared verified context or produces an artifact a human signs
// off on, and the behavior gate catches CORRECTNESS, not JUDGMENT. A thin-model ticket, test plan or UAT pack
// degrades PAST the one mechanism that would have caught it rather than into it. `haiku` stays a
// legal alias a user may set per role; the shipped preset simply does not reach for it. D-2 amends
// this rule for one adapter only, the engineer's junior level, which is not a TIERED row: see the
// D-2 AMENDMENT RECORD above the LEVELS table below.
//
// The literal MODEL-03 reading — `opus` on three, `haiku` on three, `sonnet` on eleven — was
// considered and rejected in D-09: it exercises all three aliases but puts the thinnest tier exactly
// where quality degradation is least visible.
//
// EVERY ROW CARRIES A RATIONALE BECAUSE THE TYPE REQUIRES ONE (D-10). The reason is not a comment
// beside the assignment and not a prose document elsewhere in the tree; it is the same object, so it
// cannot drift away from what it explains, and a row written without one does not compile.
//
// THE ONE DELIBERATELY ARGUABLE ROW IS `incident-responder`, and D-09 records it as such: an
// incident is where time pressure and blast radius coincide, the role was considered for the
// stronger tier, and it was left on `sonnet` because it is procedural and hands to a named human.
// Its rationale says so in its own words rather than by citing D-09, because a decision identifier
// carries a digit and no rationale may carry one — see the paragraph immediately below.
//
// NO ROW ARGUES SPEND (D-14 / MODEL-07). Each rationale argues QUALITY: what a thinner model would
// degrade past rather than into, and — for the strong roles — the specific harm D-09 (and, for the Tech Lead, D-03;
// for the Designer, RESEARCH Assumption A7) records.
// No rationale asserts a saving, names a price, or contains a digit; scripts/model-tiers.test.ts
// asserts the digit half of that mechanically, so a percentage cannot be introduced without a red.
//
// EVERY ROW ALSO CARRIES AN `effortRationale` (plan 34-03, D-04). The effort `tiered` preset does
// not store a level per row: it computes one from the row's alias, `high` for the `opus`
// judgment roles and `medium` for every other role, so the two presets cannot disagree about which
// roles are judgment roles. The effort reason argues the same quality case the model reason does,
// one level down: deeper reasoning where a decision is made that no later gate re-asks (decomposition
// and routing, architecture trade-offs, security and non-functional analysis, compliance judgment),
// moderate reasoning where the work is bounded and the gates and tests check it. It makes no claim
// about what a level costs or how quickly it answers. One documented fact bears on reading it: the
// session default effort already differs between models (code.claude.com/docs/en/model-config), so
// a `medium` row leaves behavior unchanged on some session models and lowers it on others; the rows
// state the quality argument only and claim no effect. tieredTableRefusals refuses an empty or
// digit-carrying effortRationale, and scripts/model-tiers.test.ts also refuses the cost and speed
// vocabulary in it.
export const TIERED: readonly RoleTier[] = [
  {
    stem: "agents-md-scribe",
    alias: "sonnet",
    rationale:
      "Writes the AGENTS.md substrate every host CLI reads. The work is transcription against a " +
      "stated shape rather than open judgment, and a malformed substrate is refused by the structure " +
      "validator before any agent loads it.",
    effortRationale:
      "Transcribes a stated shape into the substrate file every host reads. Moderate reasoning " +
      "depth suits work whose correctness the structure validator checks, and deeper deliberation " +
      "adds little to a transcription.",
  },
  {
    stem: "architect-design",
    alias: "opus",
    rationale:
      "Architectural boundaries are expensive to reverse. A boundary drawn in the wrong place is " +
      "caught by no behavior gate — the code that honours it passes every test — and the mistake is " +
      "paid for by every later change that has to route around it.",
    effortRationale:
      "Architecture trade-offs are decided once and inherited by every later change, and no test " +
      "reports a boundary drawn in the wrong place. Deeper reasoning lets the role weigh the " +
      "alternatives before it commits to one, which is where this decision is made or lost.",
  },
  {
    stem: "ba-pm",
    alias: "sonnet",
    rationale:
      "Turns a request into scoped epics against a stated template. The judgment is bounded by the " +
      "requirement trail, which a human reads and signs, so a weaker reading surfaces at that review " +
      "rather than silently downstream.",
    effortRationale:
      "Scopes epics against a stated template, and a human reads and signs the result. Moderate " +
      "reasoning depth suits judgment that the template bounds and a reviewer checks.",
  },
  {
    stem: "brownfield-mapper",
    alias: "sonnet",
    rationale:
      "Surveys an existing repository and records what it finds. The output is observation against " +
      "the tree, and a wrong observation is contradicted by the tree itself the moment a later role " +
      "reads it.",
    effortRationale:
      "Records what an existing tree contains, and the tree itself contradicts a wrong observation " +
      "as soon as a later role reads it. Moderate reasoning depth suits work that is observed " +
      "rather than decided.",
  },
  {
    stem: "compliance-officer",
    alias: "opus",
    rationale:
      "A misclassified regulated-data field is real-world harm rather than rework. No gate in this " +
      "kit decides whether a field is regulated, so this classification is the only thing standing " +
      "between the user and a disclosure nobody authorised.",
    effortRationale:
      "Classifying regulated data is a judgment no gate in this kit repeats. Deeper reasoning gives " +
      "the role room to work through the rule, the field and the edge case before it answers, " +
      "because a wrong answer here reaches the user rather than a reviewer.",
  },
  // (Plan 47-14, 2026-12-03, D-27, CON-08) The consultant base adapter and its five lens adapters, one
  // row each, because each lens adapter is preset-governed under its own adapter stem (plan 47-02). All
  // six run on `inherit` at zero config; these rows answer only under the `tiered` preset. The tier
  // choice is the planner's discretion: one row to change if the human prefers another alias.
  {
    stem: "consultant",
    alias: "sonnet",
    rationale:
      "Routes a consult to its lenses and writes the synthesis. Routing and synthesis only summarize " +
      "and route what the lenses argued from their sources, so the middle tier suffices, and the " +
      "requesting role still reads the synthesis before it acts on it.",
    effortRationale:
      "Routes a consult and summarizes what the lenses argued, without deciding the question itself. " +
      "Moderate reasoning depth suits work that restates sourced positions for the role that asked.",
  },
  {
    stem: "consultant-customer",
    alias: "sonnet",
    rationale:
      "Argues one stated position, the customer's, from the sources the consult names. The position " +
      "is bounded by those sources, and the synthesis and the requesting role weigh it against the " +
      "other lenses before anything changes.",
    effortRationale:
      "Argues one stated position from named sources, and other lenses and the requesting role weigh " +
      "it. Moderate reasoning depth suits a bounded argument that later readers check.",
  },
  {
    stem: "consultant-dynamic",
    alias: "sonnet",
    rationale:
      "Argues one stated position, the one the consult names for it, from the sources the consult " +
      "names. The position is bounded by those sources, and the synthesis and the requesting role " +
      "weigh it against the other lenses before anything changes.",
    effortRationale:
      "Argues one named position from named sources, and other lenses and the requesting role weigh " +
      "it. Moderate reasoning depth suits a bounded argument that later readers check.",
  },
  {
    stem: "consultant-finance",
    alias: "sonnet",
    rationale:
      "Argues one stated position, the financial one, from the sources the consult names. The " +
      "position is bounded by those sources, and the synthesis and the requesting role weigh it " +
      "against the other lenses before anything changes.",
    effortRationale:
      "Argues one stated position from named sources, and other lenses and the requesting role weigh " +
      "it. Moderate reasoning depth suits a bounded argument that later readers check.",
  },
  {
    stem: "consultant-regulator",
    alias: "opus",
    rationale:
      "Names the legal and regulatory duties a proposal touches. A missed legal duty is real-world " +
      "harm that is hard to reverse, and no gate in this kit asks whether a duty applies, so nothing " +
      "downstream asks the question this lens failed to ask.",
    effortRationale:
      "Whether a duty applies is a judgment no gate in this kit repeats. Deeper reasoning gives the " +
      "lens room to work through the rule, the facts and the exception before it answers.",
  },
  {
    stem: "consultant-risk",
    alias: "opus",
    rationale:
      "Names what could go wrong with a proposal and how badly. A missed critical risk is real-world " +
      "harm that is hard to reverse, and the behavior gate catches a broken test and never an absent " +
      "risk, so nothing downstream asks the question this lens failed to ask.",
    effortRationale:
      "Finding the risk nobody named is a judgment no later gate repeats. Deeper reasoning helps the " +
      "lens follow a failure path to its end instead of stopping at the first plausible answer.",
  },
  {
    // (Plan 39-06, RESEARCH Assumption A7) The Designer runs on `inherit` at zero config like every
    // judgment role (D-27); this row only answers for it under the `tiered` preset. One row to change
    // if `sonnet` is preferred.
    stem: "designer",
    alias: "opus",
    rationale:
      "Sets the one design direction, the token system and the accessibility bar that every UI ticket " +
      "builds on. A direction set badly is built faithfully by every later ticket, each of which passes " +
      "its own gate, and no later gate asks again whether the direction was right.",
    effortRationale:
      "The design direction is decided once per product and inherited by every UI ticket, and no later " +
      "gate re-asks it. Deeper reasoning lets the role weigh the product context and the accessibility " +
      "bar before it commits to a direction.",
  },
  {
    stem: "factory-coach",
    alias: "sonnet",
    rationale:
      "Explains the kit to the person using it. A weaker explanation is corrected by that person in " +
      "the same conversation, which is the shortest correction loop any role in this kit has.",
    effortRationale:
      "Explains the kit to the person in the conversation, who corrects a weak explanation on the " +
      "spot. Moderate reasoning depth suits the role with the shortest correction loop in the kit.",
  },
  {
    stem: "frontend-ui",
    alias: "sonnet",
    rationale:
      "Implements interface work behind the same behavior gate as every other engineering role, and " +
      "its output is judged visually by a human before it merges — two independent catches on a " +
      "surface where a defect is immediately apparent.",
    effortRationale:
      "Implements interface work that the behavior gate tests and a human inspects visually before " +
      "it merges. Moderate reasoning depth suits bounded implementation that two independent checks " +
      "review.",
  },
  {
    stem: "greenfield-mapper",
    alias: "sonnet",
    rationale:
      "Scaffolds a new repository from a stated stack. The shape is prescribed by the kit rather " +
      "than invented, and the structure validator refuses a scaffold that does not match it.",
    effortRationale:
      "Scaffolds a repository from a prescribed stack, and the structure validator refuses a " +
      "scaffold that does not match it. Moderate reasoning depth suits a shape the kit prescribes " +
      "rather than one the role invents.",
  },
  {
    stem: "incident-responder",
    alias: "sonnet",
    rationale:
      "Procedural: it follows a stated runbook and hands to a named human, so the judgment that " +
      "decides an incident is the human's rather than the model's. THIS IS THE DELIBERATELY ARGUABLE " +
      "ASSIGNMENT — an incident is where time pressure and blast radius coincide, this role " +
      "was considered for the stronger tier, and it was left here. A later reader who disputes the " +
      "call has the reasoning in front of them, which is exactly what this field exists for.",
    effortRationale:
      "Follows a stated runbook and hands the deciding judgment to a named human. Moderate " +
      "reasoning depth suits procedural work. Like its model assignment this is the arguable row: " +
      "an incident is where the stakes are highest, and a team that wants deeper reasoning here can " +
      "set it for this role alone.",
  },
  {
    stem: "installer",
    alias: "sonnet",
    rationale:
      "Runs an install that is idempotent, additive and reversible by construction, with a dry-run " +
      "and a doctor that inspect it. A mistake is visible before it is applied rather than after.",
    effortRationale:
      "Runs an install that is idempotent, additive and reversible, with a dry-run that shows each " +
      "change before it is applied. Moderate reasoning depth suits work whose mistakes are visible " +
      "before they land.",
  },
  {
    stem: "orchestrator",
    alias: "opus",
    rationale:
      "Decomposition quality determines every downstream task. A subtask framed wrongly is executed " +
      "faithfully by every role after it, and nothing downstream asks whether the decomposition " +
      "itself was right — so this is the one place a weaker reading propagates instead of being " +
      "caught.",
    effortRationale:
      "Decomposition and routing decide what every other role is asked to do. Deeper reasoning " +
      "helps the role test a decomposition against the request before it enqueues the work, because " +
      "a subtask framed wrongly is carried out faithfully downstream and nothing later questions " +
      "the framing.",
  },
  {
    stem: "qe-e2e",
    alias: "sonnet",
    rationale:
      "Writes tests against acceptance criteria a human already signed. The criteria bound the " +
      "judgment, and a test that fails to discriminate is caught by the red-first discipline the " +
      "gate already enforces.",
    effortRationale:
      "Writes tests against acceptance criteria a human already signed, under the red-first " +
      "discipline the gate enforces. Moderate reasoning depth suits judgment that the criteria " +
      "bound and the gate checks.",
  },
  {
    stem: "release-manager",
    alias: "sonnet",
    rationale:
      "Assembles a changelog and a release from artifacts that already exist. The human holds the " +
      "merge and the deploy mechanically, so this role proposes and never decides.",
    effortRationale:
      "Assembles a changelog and a release from artifacts that already exist, and the human holds " +
      "the merge and the deploy. Moderate reasoning depth suits a role that proposes and never " +
      "decides.",
  },
  {
    stem: "security-nfr",
    alias: "opus",
    rationale:
      "A missed vulnerability is real-world harm rather than rework. The behavior gate catches a " +
      "broken test and never an absent threat, so nothing downstream asks the question this role " +
      "failed to ask.",
    effortRationale:
      "Security and non-functional analysis asks what could go wrong, and the behavior gate never " +
      "asks it back. Deeper reasoning helps the role follow an attack path or a failure mode to its " +
      "end instead of stopping at the first plausible answer.",
  },
  {
    stem: "system-analyst",
    alias: "sonnet",
    rationale:
      "Turns an epic into a ready ticket against a stated checklist, and that ticket is read by a " +
      "human before any implementation starts — a review step sitting between this role and any " +
      "code it influences.",
    effortRationale:
      "Turns an epic into a ready ticket against a stated checklist, and a human reads the ticket " +
      "before any implementation starts. Moderate reasoning depth suits judgment that the checklist " +
      "bounds and a review checks.",
  },
  {
    // (Plan 39-05, D-03) The Tech Lead runs on `inherit` at zero config like every judgment role; this
    // row only answers for it under the `tiered` preset.
    stem: "tech-lead",
    alias: "opus",
    rationale:
      "Chooses the engineer level and writes the dev plan that every engineer dispatch builds from. " +
      "A level chosen too low or a plan framed wrongly is carried out faithfully by the engineer, and " +
      "no later gate asks again whether the choice was right.",
    effortRationale:
      "The level choice and the dev plan decide what every engineer dispatch builds, and no later " +
      "gate re-asks the choice. Deeper reasoning lets the role weigh each factor against the facts " +
      "it records before it commits to a level.",
  },
  {
    stem: "uat-planner",
    alias: "sonnet",
    rationale:
      "Assembles the acceptance scenarios a human then runs by hand. A thin scenario is felt by the " +
      "person executing it rather than accepted silently, which is the strongest form of review any " +
      "artifact in this kit receives.",
    effortRationale:
      "Assembles acceptance scenarios a human then runs by hand, so a thin scenario is felt by that " +
      "person. Moderate reasoning depth suits work that receives the most direct review of any " +
      "artifact in the kit.",
  },
];

// The tier table's exact cardinality, pinned beside the table it describes.
//
// DERIVED, NOT TYPED (plan 39-01): ROLE_COUNT minus LEVELED_ROLE_COUNT, the number of PRESET-GOVERNED
// roles — the roles that declare no `levels`. A level adapter never reads a preset (D-16): its model
// and effort come from the LEVELS table and from explicit `models.roles` / `models.effort.roles`
// entries only. A TIERED row for a leveled role would therefore be read by no adapter and would be a
// second answer to one fact, so the table covers the preset-governed stems and nothing else, and
// tieredCorpusRefusals compares it against presetGovernedStems(specs). Dropping a leveled role's row
// is then a derivation change rather than a hand edit of this number.
//
// PLUS LENS_ADAPTER_COUNT (plan 47-02, D-08). A role that declares `lenses` keeps its base adapter
// (counted in ROLE_COUNT) and adds one lens adapter per lens. Each lens adapter is preset-governed
// under its OWN adapter stem (`<role>-<lens>`), so each needs its own TIERED row, or six consultant
// adapters would share one tier and a panel could not put its lenses on different models (CON-08).
// LENS_ADAPTER_COUNT is 0 until plan 47-14 registers the consultant, so this evaluates to 18 until
// then and the TIERED table is unchanged by plan 47-02 (D-27).
// MOVED 18 -> 24 ON 2026-12-03 BY PLAN 47-14 (D-27, CON-08), through its inputs: ROLE_COUNT 19 -> 20 and
// LENS_ADAPTER_COUNT 0 -> 5. guard_model_assignment printed "the TIERED preset table holds 18 row(s)
// against the 24 role stem(s) derived from the role-set authority" and named the six consultant stems,
// so the table gained the six consultant rows above.
//
// PROMOTE TRIGGERS: A NEW ROLE FILE ARRIVING under agent-factory/roles/, or A ROLE STARTING OR
// STOPPING TO DECLARE `levels` (which moves LEVELED_ROLE_COUNT), or A ROLE STARTING OR STOPPING TO
// DECLARE `lenses` (which moves LENS_ADAPTER_COUNT). Each obliges the author to add or
// remove the TIERED row in the same change — the whole point of MODEL-03 is that a preset-governed
// role cannot arrive unassigned.
//
// EVERY CONSUMER AN EDITOR MUST WALK BEFORE CHANGING IT: `listRoles` and `listAgentAdapterSpecs`
// (scripts/kit-model.ts — the role-set and adapter-set authorities this number mirrors),
// `resolveModels` below (which reads TIERED under the `tiered` preset), `guard_model_assignment`
// (plan 29.1-04 — where a wrong number stops a release), and the adapter generator's resolution call
// (scripts/generate-role-adapters.ts, which hands this resolver the stems it derived).
//
// WHERE THE EXACT CARDINALITY IS ADJUDICATED, and why it is not adjudicated here. THIS LIBRARY
// THROWS ONLY ON THE VACUOUS SET. `guard_model_assignment` owns the two-sided count over the LIVE
// tree, exactly as `guard_kit_counts` owns it for the kit sets, because this resolver sits on the
// adapter generator's hot path and that generator runs over hermetic MIRRORS holding a SUBSET of the
// role corpus — a corpus-cardinality equality on this path refuses valid runs. The same argument, in
// full, is recorded on `tieredCorpusRefusals` below, together with the reason a consumer holding only
// two counts should still derive the sets. What this library enforces instead is the strictly
// STRONGER per-stem check: every stem handed to the resolver has a row, and an unassigned stem is
// NAMED rather than reported as a number that disagrees.
export const MODEL_TIERS_COUNT = ROLE_COUNT - LEVELED_ROLE_COUNT + LENS_ADAPTER_COUNT;

// The ONE vacuity sentence, declared once and returned by both table predicates below. An empty
// table and a SHORT table are different facts and must not share a sentence; an empty table and an
// empty table must not have two.
const TIERED_VACUITY_REFUSAL =
  "model-tiers: the TIERED preset table is EMPTY — refusing to resolve a preset from a table with " +
  "no entries. A coverage comparison against an empty table passes without comparing anything, " +
  "which is the vacuous pass this floor exists to make impossible.";

/**
 * The tier table's OWN integrity, decidable WITHOUT knowing which roles exist on the tree.
 *
 * These are properties of the table alone — vacuity, a repeated stem, a blank reason — so they are
 * correct on a hermetic mirror as well as on the live tree, and `resolveModels` runs them on every
 * `tiered` resolution. Each finding is its OWN sentence rather than a clause of a merged one, so
 * three different mutations give three readable answers instead of one paragraph.
 *
 * Takes the table as a parameter defaulting to the shipped one, so an oracle can drive an
 * adversarial table without mutating module state and without typing a stem out.
 */
export function tieredTableRefusals(table: readonly RoleTier[] = TIERED): string[] {
  if (table.length === 0) return [TIERED_VACUITY_REFUSAL];

  const findings: string[] = [];

  // A repeated stem, reported by NAME and by COUNT rather than resolved last-wins. Counted over the
  // whole table first, then reported in SORTED stem order, so which duplicate is named is a property
  // of the table rather than of its authoring order.
  const occurrences = new Map<string, number>();
  for (const row of table) occurrences.set(row.stem, (occurrences.get(row.stem) ?? 0) + 1);
  for (const stem of [...occurrences.keys()].sort()) {
    const count = occurrences.get(stem) ?? 0;
    if (count > 1) {
      findings.push(
        `model-tiers: the stem "${stem}" appears ${String(count)} times in the TIERED preset ` +
          "table — refusing a duplicated entry rather than letting the last occurrence win, because " +
          "the losing entry's assignment and its argument would both vanish with no error anywhere. " +
          "Remedy: delete the duplicate; do NOT rely on the surviving one being the intended one.",
      );
    }
  }

  // A blank reason, which D-10 makes a defect rather than a style note.
  for (const row of [...table].sort((a, b) => a.stem.localeCompare(b.stem))) {
    if (row.rationale.trim().length === 0) {
      findings.push(
        `model-tiers: the TIERED entry for "${row.stem}" carries an EMPTY rationale — D-10 makes the ` +
          "rationale a REQUIRED field precisely so a later reader can dispute the tier, and an " +
          "assignment nobody argued for is an assignment nobody can challenge. Remedy: write the " +
          "quality argument for this role's tier; do NOT delete the field.",
      );
    }
  }

  // A blank or digit-carrying EFFORT reason (plan 34-03, D-04, MODEL-07). Checked with `typeof`
  // first, because this predicate also runs on hand-built tables at run time, where the type that
  // makes the field required does not exist: a row missing the field is the EMPTY finding, never a
  // TypeError.
  for (const row of [...table].sort((a, b) => a.stem.localeCompare(b.stem))) {
    const effortReason: unknown = row.effortRationale;
    if (typeof effortReason !== "string" || effortReason.trim().length === 0) {
      findings.push(
        `model-tiers: the TIERED entry for "${row.stem}" carries an EMPTY effortRationale — D-04 ` +
          "requires every row to argue the reasoning-effort level the `tiered` effort preset gives " +
          "it, for the same reason D-10 requires the model rationale. Remedy: write the quality " +
          "argument for this role's effort level; do NOT delete the field.",
      );
    } else if (/[0-9]/.test(effortReason)) {
      findings.push(
        `model-tiers: the TIERED entry for "${row.stem}" carries an effortRationale that contains a ` +
          "DIGIT — MODEL-07 refuses any number in a rationale, because a number is what a cost or " +
          "savings claim needs and such a claim must be measured or marked `UNKNOWN - verify`. " +
          "Remedy: state the quality argument without a number.",
      );
    }
  }

  return findings;
}

/**
 * The tier table's relationship to a role corpus, asked BY A CONSUMER THAT IS JUDGING THAT CORPUS.
 * Returns every finding, or an empty array when the table and the corpus agree.
 *
 * THIS IS THE BOTH-DIRECTIONS SET EQUALITY, and both directions are separate findings on purpose. A
 * count identity passes while one stem is claimed by the table and missing from the corpus and
 * another is claimed by the corpus and missing from the table — the exact defect shape recorded in
 * scripts/check-foundation-guards.ts's set-membership-over-count-identity rule. A misspelled stem
 * moves NEITHER number, so a count-only check reads green on it.
 *
 * THE ROW COUNT IS DERIVED INDEPENDENTLY of the membership loops that follow, so a SILENTLY SHORT
 * table is caught as well as an EMPTY one: the length is read off the table itself rather than off
 * the loop that consumes it.
 *
 * WHY `resolveModels` DOES NOT CALL THIS. This predicate compares the table against A WHOLE CORPUS,
 * and the resolver runs over hermetic mirrors holding a subset of it — see MODEL_TIERS_COUNT's block
 * above. The resolver sits on the adapter generator's hot path and that generator RUNS OVER HERMETIC
 * MIRRORS holding a SUBSET of the role corpus — its own committed suite mirrors six roles, and
 * scripts/adapters-freshness.ts and the foundation-guard harnesses mirror whatever tree they are
 * judging. Measured when plan 29.1-01 first put a cardinality equality inside the resolver: a
 * six-role mirror was refused and 22 committed cases went red. A smaller set is CORRECT there, not
 * broken. The consumers that genuinely mean "is this the whole live corpus" ask this out loud.
 *
 * WHEN A CONSUMER WOULD GENUINELY WANT A CARDINALITY ANSWER, and why it should still call this
 * (plan 29.1-15, finding R2-IN-02). A consumer holding ONLY two counts — the derived stem total and
 * the kit authority's `ROLE_COUNT` — can compare them and report that two numbers disagree. That is
 * the WEAKER question, and it is weaker in the way this module refuses everywhere else: a misspelled
 * stem moves neither number, so the count-only form reads green on the exact defect a set comparison
 * NAMES. A consumer that can compare sets should compare sets; a consumer that cannot should derive
 * the sets rather than settle for the counts.
 *
 * A WEAKER UNCONSUMED TWIN OF THAT ARGUMENT EXISTED AND WAS DELETED. The count-only comparison used
 * to be its own exported predicate — ~30 lines of production code beside this one. It was found to
 * have NO production caller for a second consecutive review round, its only consumer being its own
 * oracle, and it was DELETED rather than given a caller, because "delete the second authority rather
 * than teach it a case" is this repository's own rule and a second authority for a predicate that
 * already has a stronger one is how the weaker copy comes to fire where the stronger correctly does
 * not. Nothing was lost: D-05's requirement is that role #18 cannot arrive unassigned, and
 * `resolveModels` assigns a value to EVERY stem it is handed on any tree, live or mirrored, while
 * the binding check under `tiered` is the strictly stronger "every stem has a row". The deleted
 * symbol is NOT NAMED anywhere in this tree on purpose: a shipped comment naming a symbol that does
 * not exist sends a reader to a fact that is not there, which is the defect class this change is
 * closing. Its name is recorded in the planning artefacts for 29.1-15 and in the git history.
 *
 * ITS PRODUCTION CONSUMER, NAMED (plan 29.1-09, finding IN-01). `guard_model_assignment` in
 * scripts/check-foundation-guards.ts calls this on EVERY run and appends every finding to its
 * verdict. Until that plan this function had NO caller outside its own oracle, while the accepted
 * rationale for moving the D5 cardinality floor out of `resolveModels` was that the floor now lived
 * HERE — so the floor was reachable from the suite and from nothing a build runs. The guard calls it
 * UNCONDITIONALLY rather than on the tiered path, because this repository's own tree resolves the
 * zero-config preset and a tiered-only call would never execute in continuous integration. Do not
 * narrow that call to the tiered path; the reasoning is recorded at the call site.
 *
 * THE CORPUS IT JUDGES IS THE PRESET-GOVERNED STEM LIST (plan 39-01). `stems` is
 * `presetGovernedStems(specs)` — the adapter stems of every spec with no level (plan 47-02: a lens
 * adapter is governed under its own adapter stem) — because a level adapter
 * never reads a preset (D-16), so a TIERED row for a leveled role would be a second answer to one
 * fact. Since plan 39-02 the guard's call site passes `presetGovernedStems(listAgentAdapterSpecs())`
 * (through the guard's derived adapter specs), so a leveled role is never judged by this corpus.
 */
export function tieredCorpusRefusals(
  stems: readonly string[],
  table: readonly RoleTier[] = TIERED,
): string[] {
  if (table.length === 0) return [TIERED_VACUITY_REFUSAL];

  const findings: string[] = [];

  const rowCount = table.length;
  const stemCount = stems.length;
  if (rowCount !== stemCount) {
    findings.push(
      `model-tiers: the TIERED preset table holds ${String(rowCount)} row(s) against the ` +
        `${String(stemCount)} role stem(s) derived from the role-set authority. The pin is ` +
        "TWO-SIDED: a table shorter than the corpus leaves roles unassigned, and a table longer " +
        "than it assigns a tier to something that is not a role. Remedy: reconcile the table with " +
        "agent-factory/roles/ and walk every consumer named on MODEL_TIERS_COUNT.",
    );
  }

  const tableStems = new Set(table.map((r) => r.stem));
  const corpusStems = new Set(stems);

  for (const stem of [...tableStems].sort()) {
    if (!corpusStems.has(stem)) {
      findings.push(
        `model-tiers: the TIERED preset table assigns a tier to "${stem}", which is NOT one of the ` +
          "role stems derived from the role-set authority — direction TABLE → CORPUS. Legal stems " +
          "are whatever listRoles() returns on this tree; a stem here that is not one of them is a " +
          "typo or a role that was renamed or deleted without the table following it.",
      );
    }
  }

  for (const stem of [...corpusStems].sort()) {
    if (!tableStems.has(stem)) {
      findings.push(
        `model-tiers: the role stem "${stem}" has NO entry in the TIERED preset table — direction ` +
          "CORPUS → TABLE. MODEL-03 exists so that a newly arrived role cannot be silently " +
          "unassigned; add an entry for this stem with the quality argument for its tier.",
      );
    }
  }

  return findings;
}

// ── THE D-2 AMENDMENT RECORD (Phase 39, plans 39-01 and 39-07) ─────────────────────────────────
//
// D-2 amends the D-09 rule above ("no role is assigned `haiku`") for the engineer's junior level
// only. The junior level adapter, grugops-software-engineer-junior, pins `haiku` at effort `xhigh`
// at zero config (D-3, D-14; D-2's effort, first `medium`, was amended by the human on 2026-10-30).
// It takes only tasks whose plan already fixes what to write, and never security, migration,
// concurrency or test-integrity work: the complexity rubric's F3 rule makes
// junior impossible for those, and software-engineer.md's `## Levels` section tells a junior that
// meets one to stop BLOCKED (D-31). No TIERED row assigns `haiku`, and no preset changes a level
// (D-16).
//
// The Claude Code version floor. code.claude.com/docs/en/model-config (read 2026-10-29) says to use
// Claude Code v2.1.293 or later with Haiku 5.5, the model the `haiku` alias resolves to on the
// Anthropic API. The same page says the alias resolves to Haiku 4.5 on Claude Platform on AWS, Amazon
// Bedrock, Google Cloud's Agent Platform and Microsoft Foundry, and Haiku 4.5 is not in its list of
// models that support an effort level. What Claude Code does with the junior adapter's
// `effort: xhigh` line there is `UNKNOWN - verify`. The floor is documented only, here and in
// agent-factory/config/factory.config.md: no `claude --version` probe is added (D-22; the doctor
// work is Phase 42).
//
// ── LEVELS — the engineer level pins, one row per level, each row carrying its reason ─────────
//
// D-14, as amended by the human on 2026-10-30 (Phase 39 UAT, G-39-5): junior `haiku` at effort
// `xhigh`, mid `sonnet` at `high`, senior `opus` at `medium`.
//
// These efforts are not what the effort `tiered` rule gives the same models (`high` for `opus`,
// `medium` for every other alias). The divergence is deliberate, and because no preset changes a
// level (D-16) nothing reconciles the two.
//
// A role that declares `levels` (scripts/kit-model.ts, listAgentAdapterSpecs) is expanded into one
// adapter per level, and each level adapter resolves its model and effort from THIS table, never from
// a preset (D-16): an explicit `models.preset: "none"` and `"tiered"` both leave the pins in place,
// and only a `models.roles` / `models.effort.roles` entry moves a level (D-15). Recorded assumption A1:
// D-16 names `none`; `tiered` is read the same way because the levels exist to differ.
//
// D-2 bounds the thinnest level: junior takes only work whose plan already fixes what to write and
// that carries no risk tag, and never security, migration, concurrency or test-integrity work. That
// is the one place this kit reaches for `haiku`, and the bound is why: the behavior gate checks all of
// such work, so a thinner model degrades INTO the gate rather than past it — the argument TIERED's
// header makes for refusing `haiku` everywhere else, applied to the one shape where it holds.
//
// EVERY ROW ARGUES QUALITY ONLY (MODEL-07), like TIERED: no digit, and no cost, price, token, saving,
// limit or speed claim. levelTableRefusals refuses an empty or digit-carrying reason, and
// scripts/model-tiers.test.ts runs the cost and speed vocabulary refusal over this table too.

/** One row of the level table. Both reasons are REQUIRED by the type, for the D-10 reason TIERED's are. */
export interface LevelTier {
  readonly level: string;
  readonly alias: ModelAlias;
  readonly effort: EffortLevel;
  readonly rationale: string;
  readonly effortRationale: string;
}

export const LEVELS: readonly LevelTier[] = [
  {
    level: "junior",
    alias: "haiku",
    effort: "xhigh",
    rationale:
      "Takes only work whose plan already fixes what to write and that carries no risk tag, so the " +
      "behavior gate checks all of it. A thinner model degrades into that gate rather than past it, " +
      "and security, migration, concurrency and test-integrity work never reaches this level.",
    effortRationale:
      "The plan already states what to write, so this level's reasoning goes into following that " +
      "plan exactly. Extended reasoning lets a thinner model check each edit against the plan and " +
      "the tests before the behavior gate sees the result.",
  },
  {
    level: "mid",
    alias: "sonnet",
    rationale:
      "Takes work that follows a known pattern in the codebase but leaves the approach open. The " +
      "pattern bounds the choices and the correctness gate and review check the result, so the " +
      "middle tier carries enough judgment to pick an approach while the pattern catches a poor pick.",
    effort: "high",
    effortRationale:
      "The approach is left open inside a known pattern, so choosing it is this level's own " +
      "judgment. High effort goes into weighing the pattern's options before writing, because a " +
      "poor pick can still pass the tests.",
  },
  {
    level: "senior",
    alias: "opus",
    effort: "medium",
    rationale:
      "Takes cross-module, risk-bearing or novel work, where a judgment error passes the correctness " +
      "gate: the tests check what was built, not whether it was the right thing to build across a " +
      "module boundary. That is the harm the strongest tier exists to prevent.",
    effortRationale:
      "The judgment that cross-module, risk-bearing or novel work needs comes from the strongest " +
      "model, so this level relies on the model tier for its depth rather than on the effort " +
      "setting. A moderate setting suits a model that already reasons well across a module boundary.",
  },
];

// The level table's exact cardinality, pinned by scripts/model-tiers.test.ts only; no guard reads it,
// and guard_kit_counts compares the declared level tokens with the LEVELS rows directly.
export const LEVEL_COUNT = 3;

/**
 * The level table's OWN integrity, modeled on tieredTableRefusals: an empty table, a repeated level,
 * an alias outside MODEL_ALIASES, an effort outside EFFORT_LEVELS, and an empty or digit-carrying
 * rationale or effortRationale (MODEL-07). Each finding is its own sentence naming the level.
 *
 * Takes the table as a parameter defaulting to the shipped one, so an oracle can drive an
 * adversarial table without mutating module state. Fields are checked with `typeof` first because
 * this also runs on hand-built tables at run time, where the type that makes them required is gone.
 * resolveAdapterAssignments calls it before any level adapter resolves, so a broken table is a
 * refusal rather than a pin.
 */
export function levelTableRefusals(table: readonly LevelTier[] = LEVELS): string[] {
  if (table.length === 0) {
    return [
      "model-tiers: the LEVELS table is EMPTY — refusing to resolve a level adapter from a table " +
        "with no entries, because every declared level would then be refused for the wrong reason.",
    ];
  }

  const findings: string[] = [];

  const occurrences = new Map<string, number>();
  for (const row of table) occurrences.set(row.level, (occurrences.get(row.level) ?? 0) + 1);
  for (const level of [...occurrences.keys()].sort()) {
    const count = occurrences.get(level) ?? 0;
    if (count > 1) {
      findings.push(
        `model-tiers: the level ${quoteValue(level)} appears ${String(count)} times in the LEVELS ` +
          "table — refusing a duplicated entry rather than letting the last occurrence win, because " +
          "the losing entry's pin and its argument would both vanish with no error anywhere. Remedy: " +
          "delete the duplicate.",
      );
    }
  }

  const sorted = [...table].sort((a, b) => (a.level < b.level ? -1 : a.level > b.level ? 1 : 0));
  for (const row of sorted) {
    if (!isModelAlias(row.alias)) {
      findings.push(
        `model-tiers: the LEVELS entry for ${quoteValue(row.level)} assigns ${quoteValue(row.alias)}, ` +
          `which is not a legal model alias. The legal set is exactly: ` +
          `${MODEL_ALIASES.map((a) => `"${a}"`).join(", ")}.`,
      );
    }
    if (!isEffortLevel(row.effort)) {
      findings.push(
        `model-tiers: the LEVELS entry for ${quoteValue(row.level)} assigns the effort ` +
          `${quoteValue(row.effort)}, which is not a legal effort level. The legal set is exactly: ` +
          `${EFFORT_LEVELS.map((l) => `"${l}"`).join(", ")}.`,
      );
    }
    for (const [field, value] of [
      ["rationale", row.rationale as unknown],
      ["effortRationale", row.effortRationale as unknown],
    ] as const) {
      if (typeof value !== "string" || value.trim().length === 0) {
        findings.push(
          `model-tiers: the LEVELS entry for ${quoteValue(row.level)} carries an EMPTY ${field} — ` +
            "every level pin must argue its model and its effort so a later reader can dispute it. " +
            "Remedy: write the quality argument; do NOT delete the field.",
        );
      } else if (/[0-9]/.test(value)) {
        findings.push(
          `model-tiers: the LEVELS entry for ${quoteValue(row.level)} carries a ${field} that ` +
            "contains a DIGIT — MODEL-07 refuses any number in a rationale, because a number is what " +
            "a cost or savings claim needs and such a claim must be measured or marked " +
            "`UNKNOWN - verify`. Remedy: state the quality argument without a number.",
        );
      }
    }
  }

  return findings;
}

/** What a caller may ask of the resolver beyond the stems themselves. */
export interface ResolveModelsOptions {
  /**
   * The ALREADY-RESOLVED preset name. The resolver validates it by exact equality anyway — a JS
   * caller can hand over anything — but it does not read configuration to obtain it. Absent means
   * `none`, which is the zero-config contract.
   *
   * THAT CLAIM IS NOW TRUE OF THE CODE AND IS EXERCISED BY A CASE (finding WR-02). It was false when
   * written: Floor 0 coalesced before it validated, so `null` reached the zero-config answer instead
   * of the refusal. The claim was FIXED rather than DELETED because the tooling layer ships as
   * committed `.js` with no type checking on hosts, which is this claim's own stated purpose — the
   * declared type above is advisory at run time, and the module header names the installer doctor
   * and any future runtime reader as consumers. A floor that holds only under `tsc` is not a floor.
   * The oracle asserts the claim directly rather than leaving it as prose; see model-tiers.test.ts,
   * "resolveModels REFUSES a null preset by name instead of coercing it".
   */
  readonly preset?: PresetName;

  /**
   * The ALREADY-VALIDATED sparse per-role overrides, keyed by role stem. Applied ON TOP of the
   * preset's base assignment, and the OVERRIDE WINS — see the tie-breaking contract in the module
   * header. `readModelsConfig` is what produces a validated map; the resolver keeps a last-line
   * alias floor anyway, because this value is written straight into emitted frontmatter.
   *
   * THE LAST-LINE ALIAS FLOOR IS NOW REACHED FOR EVERY VALUE THIS ARGUMENT CAN CARRY (finding
   * R2-WR-01). It was not when written: the override loop read `options?.overrides ?? []`, a
   * coalesce BEFORE any shape check, so a `null` map was silently discarded into the zero-config
   * answer and a plain object threw an uncaught `TypeError` out of a module whose header argues
   * that returning a result rather than throwing is what lets one reader serve the generator, the
   * installer doctor and any future runtime reader. The claim above was FIXED rather than DELETED
   * for the reason plan 29.1-08 recorded for `preset` and which applies here verbatim: the tooling
   * layer ships as committed `.js` with no type checking on hosts, so the declared type above is
   * advisory at run time, and a floor that holds only under `tsc` is not a floor. Floor 0b is where
   * the shape is now decided; the oracle asserts it directly rather than leaving it as prose — see
   * model-tiers.test.ts, "resolveModels REFUSES a null overrides map by name instead of silently
   * discarding it" and "resolveModels REFUSES a plain-object overrides map by name instead of
   * throwing".
   *
   * AN ENTRY WHOSE KEY NAMES A STEM OUTSIDE THE RESOLVED SET IS REFUSED BY NAME (plan 29.1-21,
   * reversing D-06's skip). This paragraph is added rather than replacing the ones above it,
   * because the contract those paragraphs describe is still the contract for the MAP and only the
   * per-ENTRY disposition moved. Until plan 29.1-21 such an entry was silently dropped; it is now a
   * refusal naming the stem and the covered set, on the same grounds Floor 0b refuses a discarded
   * MAP — a dropped entry is a tier the caller believes they set and did not. A public export whose
   * documented contract changed must not keep carrying the documentation of the contract it had.
   * The behaviour is pinned by model-tiers.test.ts, "resolveModels REFUSES an override naming a
   * stem this resolution does not cover", with its green control beside it; the stem is rendered
   * through the same quoting authority as the alias, so a key of any shape is described rather than
   * thrown on.
   */
  readonly overrides?: ReadonlyMap<string, ModelAlias>;
}

/**
 * Resolve a model alias for every role stem the caller derived.
 *
 * PURE. It opens no file, reads no environment variable and joins no path. The stems come in as an
 * argument, so the caller's derivation (through the kit authority) stays the one place the role set
 * is decided.
 *
 * THE FLOORS RUN BEFORE THE MAP IS BUILT, and each states a DIFFERENT fact:
 *   0.  ILLEGAL PRESET   — a name outside the closed set, refused naming the value and the legal set.
 *   0b. OVERRIDES SHAPE  — a present-but-non-Map overrides argument, refused naming the shape found.
 *   1.  EMPTY            — a resolution over nobody is the vacuous pass, not a small clean run.
 *   2.  DUPLICATE        — a repeated stem would otherwise be silently resolved last-wins.
 *   3.  Under `tiered` only: the table's own integrity, and then the per-stem coverage check.
 *
 * THE `tiered` COVERAGE CHECK IS THE STRICTLY STRONGER FORM OF MODEL-03'S GUARANTEE. Rather than
 * comparing two numbers, it asks whether EVERY stem handed to this resolver has an entry, and NAMES
 * the ones that do not. That is correct on a hermetic mirror carrying a subset of the corpus, where
 * a cardinality equality is not — and it tells the reader WHICH role arrived unassigned instead of
 * telling them that two numbers disagreed.
 *
 * THE ROLE_COUNT RELATIONSHIP IS DELIBERATELY NOT CHECKED HERE — see `tieredCorpusRefusals` above
 * for where it went and why, and `guard_model_assignment` in scripts/check-foundation-guards.ts for
 * the consumer that adjudicates it over the LIVE tree.
 */
export function resolveModels(
  stems: readonly string[],
  options?: ResolveModelsOptions,
): ModelResolution {
  // ── Floor 0: the preset name, by EXACT EQUALITY against the closed set. ─────────────────────
  //
  // VALIDATED BEFORE IT IS DEFAULTED, and ONLY a strictly `undefined` preset takes the default
  // (finding WR-02). Written as `options?.preset ?? "none"` the coalesce ran first, so `null` — and
  // any other nullish value an untyped caller can hand over — was silently converted into the
  // zero-config answer and never reached this refusal at all.
  //
  // ABSENT AND NULL ARE DIFFERENT STATEMENTS, and the distinction is the whole reason for the split.
  // An ABSENT preset is the zero-config contract: the caller asked for the lean default and gets it.
  // A NULL preset is a caller who typed something that cannot mean anything, and answering it with
  // the lean default leaves them holding the same map they would have had for a correct request,
  // with nothing anywhere telling them their value was discarded. `readModelsConfig`'s Pitfall 2
  // paragraph, one function below, argues exactly this for a degenerate `models` block — '"off" and
  // "I typed something that cannot mean anything" are different statements' — and the two places
  // must agree, because they are the same claim about two doors into the same resolver.
  //
  // THE REJECTED VALUE IS RENDERED BY `quoteValue` AND NOWHERE ELSE (finding R3-WR-02). This site
  // used to spell `JSON.stringify` itself, which threw on the two shapes it could not serialise —
  // so the value that reached this refusal was the value that stopped the refusal being returned.
  // One authority, and it is total; see its docstring for the four reproduced pre-fix throws.
  const rawPreset: unknown = options?.preset;
  const preset: unknown = rawPreset === undefined ? "none" : rawPreset;
  if (!isPresetName(preset)) {
    return {
      ok: false,
      reason:
        `model-tiers: ${quoteValue(preset)} is not a legal preset name. The legal set is ` +
        `exactly: ${PRESET_NAMES.map((n) => `"${n}"`).join(", ")}. Remedy: use one of those two ` +
        "names; adding a third preset is a source change in scripts/model-tiers.ts, not a value a " +
        "configuration file can invent.",
    };
  }

  // ── Floor 0b: the overrides argument's SHAPE, by the same rule Floor 0 applies to the preset. ─
  //
  // (FINDING R2-WR-01) THE SAME COERCION, IN THE SAME FUNCTION, LEFT OPEN ON THE OTHER ARGUMENT.
  // Plan 29.1-08 closed `preset` and left `overrides` reading `options?.overrides ?? []` at the
  // application floor below. Reproduced against the committed `.js` before this arm was written:
  //
  //   resolveModels(['a','b'], {preset:'none', overrides: null})
  //     => {"ok":true,"value":[["a","inherit"],["b","inherit"]]}   <- silently discarded
  //   resolveModels(['a','b'], {preset:'none', overrides: {a:'opus'}})
  //     => TypeError: object is not iterable (cannot read property Symbol(Symbol.iterator))
  //
  // The first outcome is exactly the fact Floor 0 exists to distinguish. The second is a THROW out
  // of a module whose header argues that returning a result rather than throwing is what lets one
  // reader serve the generator, the installer doctor and any future runtime reader — a plain object
  // being the natural shape for a caller that read `models.roles` out of JSON without building a
  // Map, so the crashing case is the likely one rather than the exotic one.
  //
  // ABSENT AND PRESENT-BUT-WRONG ARE DIFFERENT STATEMENTS, the same argument Floor 0 makes. ONLY a
  // strictly `undefined` value takes the zero-config default here; every other value is refused by
  // name. Plan 29.1-08's recorded reason for fixing the code rather than deleting the docstring is
  // quoted rather than re-derived: the tooling layer ships as committed `.js` with no type checking
  // on hosts, so "the declared type above is advisory at run time … A floor that holds only under
  // `tsc` is not a floor."
  //
  // ORDER MEASURED, NOT CHOSEN, AND THE WEAKER TRUE CLAIM REPORTED. This arm was run both BEFORE and
  // AFTER Floor 0 and the whole oracle was executed under each: NO existing case moved under either
  // order — every case carrying a bad preset hands over no overrides and every case carrying
  // overrides hands over a legal preset, so the two floors are disjoint over the suite as it stands.
  // The measured result is therefore that placement is unobservable to the current cases, and the
  // order below is chosen for the ONE input that can tell them apart: a caller with BOTH a bad
  // preset and a bad overrides value receives the PRESET finding, because the preset decides which
  // base map is built and an overrides map is applied on top of that base — reporting the topping
  // before the base would name the second mistake first. This is recorded rather than asserted as a
  // guarantee: it is a statement about which of two refusals is returned, not about either floor's
  // reach, and this plan exists partly because a validator published a guarantee wider than its
  // mechanism.
  //
  // THE VALIDATED LOCAL IS WHAT THE APPLICATION FLOOR ITERATES, so there is ONE place the value is
  // decided rather than a check here and a coalesce there.
  const rawOverrides: unknown = options?.overrides;
  const overrides: ReadonlyMap<string, ModelAlias> | null =
    rawOverrides === undefined
      ? new Map<string, ModelAlias>()
      : rawOverrides instanceof Map
        ? (rawOverrides as ReadonlyMap<string, ModelAlias>)
        : null;
  if (overrides === null) {
    return {
      ok: false,
      reason:
        `model-tiers: the overrides argument is ${describeShape(rawOverrides)} rather than a Map ` +
        "of role stem to alias. An ABSENT overrides map is the zero-config contract; a value that " +
        "is present but not a Map is a caller whose overrides would be silently discarded, which " +
        "is a tier the caller believes they set and did not. Remedy: hand over a Map — " +
        "`readModelsConfig` is what produces a validated one — or omit the argument entirely.",
    };
  }

  // ── Floor 1: the vacuity floor. ─────────────────────────────────────────────────────────────
  if (stems.length === 0) {
    return {
      ok: false,
      reason:
        "model-tiers: the stem set is EMPTY — refusing to resolve a model for nobody. " +
        '"The set was empty, therefore every member is assigned" is the vacuous pass this floor ' +
        "exists to make impossible: a resolution over nothing reports a clean assignment and " +
        "carries no information about the roles it was supposed to cover.",
    };
  }

  // ── Floor 2: a duplicated stem, reported by NAME and by COUNT rather than resolved last-wins. ─
  // Counted over the whole set first, then reported in SORTED stem order, so which duplicate is
  // named is a property of the set rather than of the caller's argument order.
  const occurrences = new Map<string, number>();
  for (const stem of stems) occurrences.set(stem, (occurrences.get(stem) ?? 0) + 1);
  for (const stem of [...occurrences.keys()].sort()) {
    const count = occurrences.get(stem) ?? 0;
    if (count > 1) {
      return {
        ok: false,
        reason:
          `model-tiers: the stem "${stem}" appears ${String(count)} times in the stem set — ` +
          "refusing a duplicated stem rather than letting the last occurrence win, because the " +
          "losing occurrence's assignment would vanish with no error anywhere.",
      };
    }
  }

  // ── The resolution. ─────────────────────────────────────────────────────────────────────────
  // SORTED BEFORE INSERTION so the map's own iteration order is a property of this expression
  // rather than of the caller's argument order. The generator writes bytes from this map, and an
  // ordering that followed the argument would be an ordering nothing in the emit path controls.
  const sorted = [...stems].sort();
  const value = new Map<string, ModelAlias>();

  if (preset === "tiered") {
    // ── Floor 3a: the table's own integrity, before a single stem is looked up in it. ─────────
    const tableRefusals = tieredTableRefusals();
    if (tableRefusals.length > 0) {
      // Joined with a newline rather than merged into one sentence: each refusal keeps its own
      // wording, so a reader sees how many distinct defects the table has rather than one blur.
      return { ok: false, reason: tableRefusals.join("\n") };
    }

    // ── Floor 3b: per-stem coverage, in ONE loop that both builds the map and collects the
    // stems it could not build. Two passes would be two authorities for one predicate. ─────────
    const byStem = new Map<string, ModelAlias>(TIERED.map((row) => [row.stem, row.alias]));
    const unassigned: string[] = [];
    for (const stem of sorted) {
      const alias = byStem.get(stem);
      if (alias === undefined) {
        unassigned.push(stem);
        continue;
      }
      value.set(stem, alias);
    }
    if (unassigned.length > 0) {
      return {
        ok: false,
        reason:
          `model-tiers: the "tiered" preset assigns nothing to ${String(unassigned.length)} of the ` +
          `${String(sorted.length)} stem(s) handed to this resolver: ` +
          `${unassigned.map((s) => `"${s}"`).join(", ")}. MODEL-03 exists so that a role cannot ` +
          "arrive unassigned; add an entry to TIERED for each stem named here, with the quality " +
          "argument for its tier. Remedy: do NOT fall back to `inherit` for the remainder — a " +
          "partial preset is a tier the user believes they set and did not.",
      };
    }
  } else {
    // The zero-config answer and the `none` preset's answer, which are the same answer by design —
    // built through the ONE helper the degrading consumers also use, so "what does `inherit`
    // everywhere look like" has a single implementation in this module rather than three.
    for (const [stem, alias] of inheritForEveryStem(sorted)) value.set(stem, alias);
  }

  // ── Floor 4 and the OVERRIDE application, in that order. ────────────────────────────────────
  //
  // The override wins over the preset — the tie-breaking contract stated in the module header. It is
  // applied by OVERWRITING an existing key, which leaves the map's insertion order untouched, so the
  // determinism the sort buys is not spent here.
  //
  // AN OVERRIDE FOR A STEM THIS RESOLUTION DOES NOT COVER IS REFUSED BY NAME. It used to be SKIPPED
  // — a silent `continue` — on the mirror argument: that a caller resolving a six-role mirror
  // legitimately holds overrides for roles outside it, and that "is this key a real role" belongs to
  // `readModelsConfig` alone (D-06). THAT ARGUMENT WAS REVERSED IN PLAN 29.1-21, ON TWO
  // MEASUREMENTS RATHER THAN ON A SECOND OPINION:
  //
  //   1. NOTHING DEPENDS ON THE DISCARD. The skip was replaced with a refusal and the whole suite
  //      run: 55 files, 2381 passed, 2 skipped, exit 0 — plus `check-foundation-guards`,
  //      `generate:adapters` and `freshness:adapters` all exit 0 with the adapter bytes unchanged.
  //      No case anywhere in this repository hands this loop a stem the resolution does not cover.
  //   2. NO CALLER CAN LEGITIMATELY HOLD ONE. Both production call sites —
  //      scripts/generate-role-adapters.ts:305 and scripts/check-foundation-guards.ts:2107 — pass
  //      the SAME `stems` to `readModelsConfig` and to this function, and `readModelsConfig` already
  //      refuses a `models.roles` key outside the stems it was handed, by name. The only way to
  //      arrive here with an uncovered stem is to read the configuration against a WIDER corpus than
  //      you resolve, which is a caller asking two different questions with two different sets.
  //
  // AND THE SKIP CONTRADICTED THIS MODULE'S OWN STANDING SENTENCE. Floor 0b's refusal reads "a value
  // that is present but not a Map is a caller whose overrides would be silently discarded, which is
  // a tier the caller believes they set and did not", and `readModelsConfig`'s unknown-key refusal
  // says the same thing in the same words. A resolver that refuses a whole discarded MAP and then
  // silently discards an individual ENTRY gives two answers to one question. The two doors into this
  // resolver now give one, which is what D-06's "one authority" was always for.
  //
  // ITERATES THE LOCAL FLOOR 0b VALIDATED, never `options?.overrides ?? []` again (R2-WR-01). The
  // coalesce this replaces was the whole defect: it made this loop the place a missing value was
  // decided, so a value that could not mean anything reached the same empty iteration an absent one
  // does, and a non-iterable one reached a throw instead of a refusal.
  //
  // THIS REFUSAL ALSO RENDERS THROUGH `quoteValue` (finding R3-WR-02). It carried the SECOND
  // spelling of that operation — `String(JSON.stringify(alias))` — and the second spelling is
  // deleted rather than made total beside the first, because a module whose header forbids a second
  // implementation of one predicate does not keep two.
  //
  // ONE AUTHORITY OVER ONE OPERATION, ON THE KEY AXIS AS WELL AS THE VALUE AXIS (round-4 BLOCKER 2).
  // Both sentences below used to route their ALIAS through `quoteValue` and interpolate their STEM
  // raw inside hand-written quotation marks. Two positions in ONE sentence disagreeing about who
  // quotes is precisely the shape the round-4 verifier named: the guarded position proves nothing
  // about the sentence, because the un-guarded one beside it kills the same message. A Map key can
  // be any value at all — the type above is advisory at run time, which is this module's own
  // standing reason for every floor it has — so a Symbol key, or a key whose string conversion
  // throws, killed the refusal that existed to reject it. Both positions in both sentences now come
  // from the one function, and the literal quotation marks are gone because the authority supplies
  // them for a string.
  //
  // MEASURED ACROSS THREE COMMITTED BUILDS BEFORE THE CHANGE, not inherited from the report that
  // found it. A Symbol key with a LEGAL alias and a throwing-conversion key with a legal alias both
  // returned `{ok:true}` at `e9907f5` and both THREW at `ad033f0` — the reversal of the silent skip
  // above routed keys that never reached a template before into one that could not render them. A
  // Symbol key with an ILLEGAL alias threw at BOTH, because the alias sentence's raw stem position
  // predates the reversal; that third input is why this is a fix at two sites and not one.
  //
  // EVERY LEGAL KEY'S WORDING IS UNMOVED, and that is a property of the authority rather than a
  // hope: `quoteValue` renders through `JSON.stringify` and returns `String(...)` of the result, so
  // an ordinary stem still arrives carrying its own quotation marks and nothing else in either
  // sentence moves. Only the shapes that THREW change behaviour, and they change from a throw to a
  // description. Proven by diffing pre-change against post-change reasons rather than by reading
  // them; see model-tiers.test.ts, "a Symbol key is REFUSED and NAMED rather than crashing the
  // sentence that rejects it" and the byte-identity regression control beside it.
  for (const [stem, alias] of overrides) {
    if (!isModelAlias(alias)) {
      return {
        ok: false,
        reason:
          `model-tiers: the override for role ${quoteValue(stem)} is ${quoteValue(alias)}, which ` +
          `is not a legal model alias. The legal set is exactly: ` +
          `${MODEL_ALIASES.map((a) => `"${a}"`).join(", ")}. This floor exists because the resolved ` +
          "value is written straight into emitted frontmatter, and the closed allow-list is the only " +
          "thing keeping a YAML-significant byte out of it.",
      };
    }
    if (!value.has(stem)) {
      return {
        ok: false,
        reason:
          `model-tiers: the override names the role stem ${quoteValue(stem)}, which is not one of ` +
          `the ${String(sorted.length)} stem(s) this resolution covers: ` +
          `${sorted.map((s) => quoteValue(s)).join(", ")}. An override this resolver drops is a tier the ` +
          "caller believes they set and did not, which is the same fact Floor 0b refuses a discarded " +
          "overrides MAP for — so a discarded ENTRY is refused on the same grounds. Remedy: correct " +
          "the stem, or resolve against the corpus the overrides were read for; `readModelsConfig` " +
          "refuses an unknown role key by name against the stems it is handed (D-06).",
      };
    }
    value.set(stem, alias);
  }

  return { ok: true, value };
}

/**
 * `inherit` for every stem — THE DEGRADING POLICY, in one implementation the degrading consumers share.
 *
 * D-11 splits by consumer: the GENERATOR turns a refusal into exit 1 writing nothing, and EVERY OTHER
 * consumer — the installer's `--check` doctor, any future runtime reader — degrades to `inherit` and
 * NEVER to a pinned tier. This is that degradation, exported so the two do not each write their own.
 *
 * WHY `inherit` AND NOT THE PRESET'S GUESS. Silently upgrading a user to a model their account may
 * not carry is a worse failure than reading the session default: the first fails at load time on a
 * value nobody chose, the second is the documented default behaviour.
 *
 * Sorted for the same reason `resolveModels` sorts — an ordering a caller's argument controls is an
 * ordering nothing in an emit path controls.
 */
export function inheritForEveryStem(stems: readonly string[]): ReadonlyMap<string, ModelAlias> {
  const value = new Map<string, ModelAlias>();
  for (const stem of [...stems].sort()) value.set(stem, "inherit");
  return value;
}

// ── resolveEfforts — the effort twin of resolveModels (plan 34-01, D-02, D-04, D-06) ───────────
//
// The same discriminated answer and the same floors, in the same order, as `resolveModels` above,
// because the two are the same question asked of two vocabularies and a floor that held for one and
// not the other would be the "one rule, two answers" shape this module refuses. Each floor's full
// argument is written once, on `resolveModels`; the comments below name only what is specific to
// effort.

/** Options for `resolveEfforts`: the effort preset and its sparse per-role overrides. */
export interface ResolveEffortsOptions {
  /** The effort preset. ONLY a strictly `undefined` value takes the default `none` (WR-02 lesson). */
  readonly preset?: EffortPresetName;
  /** Per-role overrides, which win over the preset. Must be a Map when present (R2-WR-01 lesson). */
  readonly overrides?: ReadonlyMap<string, EffortLevel>;
}

/** The effort resolver's answer: a resolved map, or a refusal that names what was wrong. */
export type EffortResolution =
  | { readonly ok: true; readonly value: ReadonlyMap<string, EffortLevel> }
  | { readonly ok: false; readonly reason: string };

/**
 * Resolve a reasoning-effort level for every role stem the caller derived.
 *
 * PURE, like `resolveModels`: no file, no environment variable, no path. The floors, in order:
 *   0.  ILLEGAL PRESET   — validated before it is defaulted; only `undefined` becomes `none`.
 *   0b. OVERRIDES SHAPE  — a present-but-non-Map overrides argument is refused naming its shape.
 *   1.  EMPTY            — a resolution over nobody is refused.
 *   2.  DUPLICATE        — a repeated stem is refused by name rather than resolved last-wins.
 *   3.  Under `tiered` only: the TIERED table's own integrity, then per-stem coverage — a stem with
 *       no TIERED row is refused by name and never defaulted to `inherit`.
 *   4.  Overrides: each value must be a legal level and each key a covered stem; an override
 *       replaces the preset's value for that stem (the same tie-break the model alias has, D-02).
 *
 * THE `tiered` SPLIT IS COMPUTED, NOT LISTED (D-04). For each stem, the TIERED row's MODEL alias
 * decides the effort: `opus` (a judgment role) gives `high`, anything else (an execution role) gives
 * `medium`. There is no second stem table for effort, so the two presets cannot disagree about which
 * roles are judgment roles. The model preset itself never reaches this function (D-05): the caller
 * hands over `models.effort.preset`, which is independent of `models.preset`.
 */
export function resolveEfforts(
  stems: readonly string[],
  options?: ResolveEffortsOptions,
): EffortResolution {
  // ── Floor 0: the effort preset, validated BEFORE it is defaulted. ───────────────────────────
  const rawPreset: unknown = options?.preset;
  const preset: unknown = rawPreset === undefined ? "none" : rawPreset;
  if (!isEffortPresetName(preset)) {
    return {
      ok: false,
      reason:
        `model-tiers: ${quoteValue(preset)} is not a legal effort preset name. The legal set is ` +
        `exactly: ${EFFORT_PRESET_NAMES.map((n) => `"${n}"`).join(", ")}. Remedy: use one of those ` +
        "names; adding another effort preset is a source change in scripts/model-tiers.ts, not a " +
        "value a configuration file can invent.",
    };
  }

  // ── Floor 0b: the overrides argument's shape. ───────────────────────────────────────────────
  const rawOverrides: unknown = options?.overrides;
  const overrides: ReadonlyMap<string, EffortLevel> | null =
    rawOverrides === undefined
      ? new Map<string, EffortLevel>()
      : rawOverrides instanceof Map
        ? (rawOverrides as ReadonlyMap<string, EffortLevel>)
        : null;
  if (overrides === null) {
    return {
      ok: false,
      reason:
        `model-tiers: the effort overrides argument is ${describeShape(rawOverrides)} rather than ` +
        "a Map of role stem to effort level. An ABSENT overrides map is the zero-config contract; a " +
        "value that is present but not a Map would be silently discarded, which is a setting the " +
        "caller believes they made and did not. Remedy: hand over a Map — `readModelsConfig` is " +
        "what produces a validated one — or omit the argument entirely.",
    };
  }

  // ── Floor 1: the vacuity floor. ─────────────────────────────────────────────────────────────
  if (stems.length === 0) {
    return {
      ok: false,
      reason:
        "model-tiers: the stem set is EMPTY — refusing to resolve an effort level for nobody. A " +
        "resolution over nothing reports a clean assignment and carries no information about the " +
        "roles it was supposed to cover.",
    };
  }

  // ── Floor 2: a duplicated stem, by name and count, in sorted order. ─────────────────────────
  const occurrences = new Map<string, number>();
  for (const stem of stems) occurrences.set(stem, (occurrences.get(stem) ?? 0) + 1);
  for (const stem of [...occurrences.keys()].sort()) {
    const count = occurrences.get(stem) ?? 0;
    if (count > 1) {
      return {
        ok: false,
        reason:
          `model-tiers: the stem ${quoteValue(stem)} appears ${String(count)} times in the stem ` +
          "set handed to the effort resolver — refusing a duplicated stem rather than letting the " +
          "last occurrence win, because the losing occurrence's level would vanish with no error.",
      };
    }
  }

  // ── The resolution, sorted before insertion (the same determinism argument as resolveModels).
  const sorted = [...stems].sort();
  const value = new Map<string, EffortLevel>();

  if (preset === "tiered") {
    // ── Floor 3a: the TIERED table's own integrity — the split is read off it. ────────────────
    const tableRefusals = tieredTableRefusals();
    if (tableRefusals.length > 0) return { ok: false, reason: tableRefusals.join("\n") };

    // ── Floor 3b: per-stem coverage, computing the split from TIERED's alias column (D-04). ───
    const aliasByStem = new Map<string, ModelAlias>(TIERED.map((row) => [row.stem, row.alias]));
    const unassigned: string[] = [];
    for (const stem of sorted) {
      const alias = aliasByStem.get(stem);
      if (alias === undefined) {
        unassigned.push(stem);
        continue;
      }
      value.set(stem, alias === "opus" ? "high" : "medium");
    }
    if (unassigned.length > 0) {
      return {
        ok: false,
        reason:
          `model-tiers: the "tiered" effort preset has no TIERED row for ${String(unassigned.length)} ` +
          `of the ${String(sorted.length)} stem(s) handed to the effort resolver: ` +
          `${unassigned.map((s) => quoteValue(s)).join(", ")}. The effort split is computed from ` +
          "each role's TIERED row, so a role with no row has no effort level. Remedy: add a TIERED " +
          "row for each stem named here. A partial preset is not filled in with `inherit`, because " +
          "that would be a setting the user believes they made and did not.",
      };
    }
  } else {
    for (const [stem, level] of inheritEffortForEveryStem(sorted)) value.set(stem, level);
  }

  // ── Floor 4 and the override application: the override wins over the preset (D-02). ────────
  for (const [stem, level] of overrides) {
    if (!isEffortLevel(level)) {
      return {
        ok: false,
        reason:
          `model-tiers: the effort override for role ${quoteValue(stem)} is ${quoteValue(level)}, ` +
          `which is not a legal effort level. The legal set is exactly: ` +
          `${EFFORT_LEVELS.map((l) => `"${l}"`).join(", ")}. This floor exists because the resolved ` +
          "value is written straight into emitted frontmatter, and the closed allow-list is the only " +
          "thing keeping a YAML-significant byte out of it.",
      };
    }
    if (!value.has(stem)) {
      return {
        ok: false,
        reason:
          `model-tiers: the effort override names the role stem ${quoteValue(stem)}, which is not ` +
          `one of the ${String(sorted.length)} stem(s) this resolution covers: ` +
          `${sorted.map((s) => quoteValue(s)).join(", ")}. An override this resolver dropped would be ` +
          "a setting the caller believes they made and did not. Remedy: correct the stem, or resolve " +
          "against the corpus the overrides were read for.",
      };
    }
    value.set(stem, level);
  }

  return { ok: true, value };
}

/**
 * `inherit` for every stem — the ONE implementation of the zero-config effort map (plan 34-01).
 *
 * `inherit` emits no `effort:` line (D-06), so this map is what keeps a zero-config repository's
 * adapters byte-identical. Sorted for the same reason `inheritForEveryStem` sorts.
 */
export function inheritEffortForEveryStem(
  stems: readonly string[],
): ReadonlyMap<string, EffortLevel> {
  const value = new Map<string, EffortLevel>();
  for (const stem of [...stems].sort()) value.set(stem, "inherit");
  return value;
}

// ── readModelsConfig — the two-location `models` read (D-05, D-06, D-07, D-11) ────────────────
//
// The two locations and their ORDER are declared ONCE, in MODELS_CONFIG_CANDIDATE_RELS above —
// the repo-dropped location first, then the in-kit one — and neither is spelled again anywhere in
// this module. That order is the same one `readGovernanceConfig` uses in scripts/context-io.ts:
// imitated rather than imported, and see the module header on why this must not become a third
// config reader and must not copy that reader's fail-open verdict.

/** The shape a valid `models` block resolves to. `source` is the file it came from, or null. */
export interface ModelsConfig {
  readonly preset: PresetName;
  readonly overrides: ReadonlyMap<string, ModelAlias>;
  /**
   * The `models.effort` sub-block (plan 34-01, D-02): its preset and its sparse per-role overrides,
   * both already validated against the closed tuples. An absent sub-block is preset `none` with an
   * empty map, which `resolveEfforts` turns into `inherit` for every role and the generator into no
   * `effort:` line at all (D-06).
   */
  readonly effort: EffortConfig;
  /**
   * The raw value of `models.hosts` (plan 47-06, D-22), carried WITHOUT judgement and absent when the
   * block has no `hosts` key. Its one grammar is `parseModelsHosts` in scripts/host-subagents.ts, not
   * this module: the host ids come from the host registry, and importing them here would grow the
   * adapter generator's import closure, which install.ts GENERATOR_TWINS mirrors by a hand-kept list.
   */
  readonly hostsRaw?: unknown;
  readonly source: string | null;
}

/** The validated `models.effort` sub-block: an effort preset and its sparse per-role overrides. */
export interface EffortConfig {
  readonly preset: EffortPresetName;
  readonly overrides: ReadonlyMap<string, EffortLevel>;
}

/** The reader's verdict. A refusal carries a reason and NO value — the caller decides the policy. */
export type ModelsConfigResult =
  | { readonly ok: true; readonly value: ModelsConfig }
  | { readonly ok: false; readonly reason: string };

/**
 * The zero-config answer, named once so the four arms that reach it cannot drift apart. It carries
 * the zero-config EFFORT too (preset `none`, no overrides), so "nothing is configured" has one
 * implementation for both dials rather than one per dial (plan 34-01).
 */
function zeroConfigModels(source: string | null): ModelsConfigResult {
  return {
    ok: true,
    value: { preset: "none", overrides: new Map(), effort: zeroConfigEffort(), source },
  };
}

/** The zero-config effort sub-block: preset `none`, no overrides. One implementation, two callers. */
function zeroConfigEffort(): EffortConfig {
  return { preset: "none", overrides: new Map<string, EffortLevel>() };
}

// ── PER-ADAPTER RESOLUTION (plan 39-01, TIER-02, TIER-06; D-14, D-15, D-16) ────────────────────
//
// The answer every consumer reads once a role can declare levels: a model and an effort for EVERY
// agent adapter, keyed by adapter stem. A non-level adapter resolves exactly as before, through
// resolveModels and resolveEfforts over the preset-governed stems. A level adapter resolves through
// one chain and no preset:
//
//   models.roles["<role>-<level>"]  else  models.roles["<role>"]  else  the LEVELS row's alias
//
// and the same chain through models.effort.roles for effort (D-15, D-16).
//
// A lens adapter (plan 47-02, D-08) is NOT a level adapter: it reads the preset like any non-level
// adapter, under its own adapter stem `<role>-<lens>`, so it resolves through resolveModels and
// resolveEfforts with the base adapter and every ordinary role.

/**
 * Unique adapter stems of the specs that declare no level, sorted: the stems a preset governs. For
 * an ordinary role the adapter stem equals the role stem; for a lens adapter it is `<role>-<lens>`
 * (plan 47-02), so each lens carries its own tier rather than collapsing onto its role's.
 */
export function presetGovernedStems(specs: readonly AgentAdapterSpec[]): string[] {
  return [...new Set(specs.filter((s) => s.level === null).map((s) => s.adapterStem))].sort();
}

/**
 * The legal `models.roles` / `models.effort.roles` key set (D-15): every role stem plus the adapter
 * stem of every level spec and every lens spec, unique, sorted. Derived from the specs, so it is
 * never typed by hand; this is the stem list a caller hands to readModelsConfig.
 *
 * PRECEDENCE FOR A ROLE WITH LENSES (plan 47-02, D-08, D-09, CON-08). `models.roles["<role>"]`
 * governs ONLY the base adapter, and never cascades to the lens adapters: the base adapter writes
 * the panel synthesis (D-09), and a synthesis tier must not silently become every lens's tier. Each
 * lens is set by its own key, `models.roles["<role>-<lens>"]`. This differs on purpose from a level
 * adapter, which has no base adapter and falls back to its role's key (D-16).
 */
export function configKeyStems(specs: readonly AgentAdapterSpec[]): string[] {
  const keys = new Set<string>();
  for (const s of specs) {
    keys.add(s.roleStem);
    if (s.level !== null || s.lens !== null) keys.add(s.adapterStem);
  }
  return [...keys].sort();
}

/** A model and an effort for every adapter, keyed by adapter stem and sorted. */
export interface AdapterAssignments {
  readonly models: ReadonlyMap<string, ModelAlias>;
  readonly efforts: ReadonlyMap<string, EffortLevel>;
}

/** The per-adapter resolver's answer: the assignments, or a refusal naming what was wrong. */
export type AdapterAssignmentResolution =
  | { readonly ok: true; readonly value: AdapterAssignments }
  | { readonly ok: false; readonly reason: string };

// Split one overrides map into the entries a preset-governed stem owns and the rest.
function splitOverrides<V>(
  overrides: ReadonlyMap<string, V>,
  governed: ReadonlySet<string>,
): { governed: Map<string, V>; rest: Map<string, V> } {
  const out = { governed: new Map<string, V>(), rest: new Map<string, V>() };
  for (const [key, value] of overrides) (governed.has(key) ? out.governed : out.rest).set(key, value);
  return out;
}

// A Map with its keys in byte order, so no caller's argument order reaches an emit path.
function sortedMap<V>(entries: Iterable<readonly [string, V]>): Map<string, V> {
  return new Map([...entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

/**
 * Resolve a model alias and an effort level for every adapter spec.
 *
 * PURE: no file, no environment variable, no path. Refuses, naming what was wrong: an empty spec set,
 * a repeated adapter stem, an override key outside configKeyStems(specs), an illegal override value
 * for a level adapter, a level with no LEVELS row (naming the level, the role file and the legal
 * levels), every refusal resolveModels or resolveEfforts gives over the preset-governed stems, and
 * every levelTableRefusals finding over `table`. The table is checked on every call, before any level
 * adapter resolves, so a broken table is a refusal rather than a pin. `table` defaults to the shipped
 * LEVELS and exists so an oracle can hand over an adversarial one.
 */
export function resolveAdapterAssignments(
  specs: readonly AgentAdapterSpec[],
  config: ModelsConfig,
  table: readonly LevelTier[] = LEVELS,
): AdapterAssignmentResolution {
  if (specs.length === 0) {
    return {
      ok: false,
      reason:
        "model-tiers: the adapter spec set is EMPTY — refusing to resolve a model for no adapter. A " +
        "resolution over nothing reports a clean assignment and carries no information about the " +
        "adapters it was supposed to cover.",
    };
  }

  const seen = new Set<string>();
  for (const s of specs) {
    if (seen.has(s.adapterStem)) {
      return {
        ok: false,
        reason:
          `model-tiers: the adapter stem ${quoteValue(s.adapterStem)} appears more than once in the ` +
          "spec set — refusing a duplicated adapter rather than letting the last occurrence win.",
      };
    }
    seen.add(s.adapterStem);
  }

  if (!isPresetName(config.preset)) {
    return {
      ok: false,
      reason:
        `model-tiers: ${quoteValue(config.preset)} is not a legal preset name. The legal set is ` +
        `exactly: ${PRESET_NAMES.map((n) => `"${n}"`).join(", ")}.`,
    };
  }
  if (!isEffortPresetName(config.effort.preset)) {
    return {
      ok: false,
      reason:
        `model-tiers: ${quoteValue(config.effort.preset)} is not a legal effort preset name. The ` +
        `legal set is exactly: ${EFFORT_PRESET_NAMES.map((n) => `"${n}"`).join(", ")}.`,
    };
  }

  const legalKeys = configKeyStems(specs);
  const legalKeySet = new Set(legalKeys);
  for (const [dial, overrides] of [
    ["models.roles", config.overrides],
    ["models.effort.roles", config.effort.overrides],
  ] as const) {
    for (const key of [...overrides.keys()].sort()) {
      if (legalKeySet.has(key)) continue;
      return {
        ok: false,
        reason:
          `model-tiers: \`${dial}\` names ${quoteValue(key)}, which is not a role stem, a level ` +
          `adapter stem or a lens adapter stem of this corpus. The legal set is exactly: ` +
          `${legalKeys.map((k) => quoteValue(k)).join(", ")}. An override this resolver drops is a ` +
          "setting the caller believes they made and did not, so it is refused rather than skipped.",
      };
    }
  }

  const governedList = presetGovernedStems(specs);
  const governed = new Set(governedList);
  const modelSplit = splitOverrides(config.overrides, governed);
  const effortSplit = splitOverrides(config.effort.overrides, governed);

  const models = new Map<string, ModelAlias>();
  const efforts = new Map<string, EffortLevel>();

  if (governedList.length > 0) {
    const m = resolveModels(governedList, { preset: config.preset, overrides: modelSplit.governed });
    if (!m.ok) return m;
    const e = resolveEfforts(governedList, {
      preset: config.effort.preset,
      overrides: effortSplit.governed,
    });
    if (!e.ok) return e;
    for (const [stem, alias] of m.value) models.set(stem, alias);
    for (const [stem, level] of e.value) efforts.set(stem, level);
  }

  const tableRefusals = levelTableRefusals(table);
  if (tableRefusals.length > 0) return { ok: false, reason: tableRefusals.join("\n") };

  const rowByLevel = new Map(table.map((row) => [row.level, row]));
  for (const s of specs) {
    if (s.level === null) continue;
    const row = rowByLevel.get(s.level);
    if (row === undefined) {
      return {
        ok: false,
        reason:
          `model-tiers: role file ${quoteValue(s.roleFile)} declares the level ${quoteValue(s.level)}, ` +
          "which has no row in the LEVELS table. The legal levels are exactly: " +
          `${table.map((r) => quoteValue(r.level)).join(", ")}. Remedy: correct the level; a new ` +
          "level is a source change in scripts/model-tiers.ts with its own rationale, not a value a " +
          "role file can invent.",
      };
    }
    const alias = modelSplit.rest.get(s.adapterStem) ?? modelSplit.rest.get(s.roleStem) ?? row.alias;
    if (!isModelAlias(alias)) {
      return {
        ok: false,
        reason:
          `model-tiers: the override for level adapter ${quoteValue(s.adapterStem)} is ` +
          `${quoteValue(alias)}, which is not a legal model alias. The legal set is exactly: ` +
          `${MODEL_ALIASES.map((a) => `"${a}"`).join(", ")}.`,
      };
    }
    const effort =
      effortSplit.rest.get(s.adapterStem) ?? effortSplit.rest.get(s.roleStem) ?? row.effort;
    if (!isEffortLevel(effort)) {
      return {
        ok: false,
        reason:
          `model-tiers: the effort override for level adapter ${quoteValue(s.adapterStem)} is ` +
          `${quoteValue(effort)}, which is not a legal effort level. The legal set is exactly: ` +
          `${EFFORT_LEVELS.map((l) => `"${l}"`).join(", ")}.`,
      };
    }
    models.set(s.adapterStem, alias);
    efforts.set(s.adapterStem, effort);
  }

  return { ok: true, value: { models: sortedMap(models), efforts: sortedMap(efforts) } };
}

/**
 * The zero-config per-adapter answer: resolveAdapterAssignments over the zero-config ModelsConfig
 * (preset none, no overrides, zero-config effort, source null). Every non-level adapter is
 * `inherit`/`inherit` and every level adapter carries its LEVELS pin. One implementation: this calls
 * the resolver rather than restating it, and throws only if that call refuses.
 */
export function zeroConfigAssignments(specs: readonly AgentAdapterSpec[]): AdapterAssignments {
  const zero = zeroConfigModels(null);
  if (!zero.ok) throw new Error(`model-tiers: the zero-config answer refused: ${zero.reason}`);
  const r = resolveAdapterAssignments(specs, zero.value);
  if (!r.ok) throw new Error(`model-tiers: the zero-config adapter assignment refused: ${r.reason}`);
  return r.value;
}

/**
 * A JSON value's shape, in words, so a refusal can name what it found rather than what it wanted.
 *
 * THE ARTICLE AGREES WITH THE WORD IT PRECEDES. `typeof` yields two vowel-initial results —
 * `"object"` and `"undefined"` — and the fixed `a` this replaces rendered them as "a object" and
 * "a undefined". Both were reachable before this change (an `aliases` key set to an object or left
 * out reaches this helper through `readAssignmentPayload`) and finding R2-WR-01's new Floor 0b makes
 * the object case the LIKELY one: a plain object is the natural shape for a caller that read
 * `models.roles` out of JSON without building a Map. A refusal is a safety surface and the only
 * channel telling a caller their value was rejected, so it is written in correct English. Decided by
 * a first-character lookup rather than a pattern, like every other decision in this module.
 */
function describeShape(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "an array";
  const shape = typeof value;
  return `${"aeiou".includes(shape[0]) ? "an" : "a"} ${shape}`;
}

/**
 * A value quoted back to the user exactly as they typed it, including a non-JSON-serialisable one.
 *
 * THE ONE AUTHORITY FOR QUOTING A VALUE INTO A REFUSAL, AND IT IS TOTAL (finding R3-WR-02). Until
 * this guard was written the docstring line above was FALSE: `JSON.stringify` throws on a circular
 * object and on a BigInt, so a non-serialisable value was the one shape this function could not
 * quote. Worse, two other sites spelled the same operation themselves — Floor 0's preset refusal and
 * the override-alias refusal below — which is a second implementation of one predicate in a module
 * whose header argues against exactly that. Both now ask here, and this is the only place the
 * operation is written.
 *
 * REPRODUCED AGAINST THE COMMITTED .js AT 2f6098c BEFORE THIS GUARD EXISTED. Four shapes, four
 * throws out of a refusal path whose module header promises a returned result:
 *
 *   resolveModels(stems, {preset: circular})                   -> TypeError: Converting circular structure to JSON
 *   resolveModels(stems, {preset: 1n})                         -> TypeError: Do not know how to serialize a BigInt
 *   resolveModels(stems, {overrides: Map(stem -> circular)})   -> TypeError: Converting circular structure to JSON
 *   resolveModels(stems, {overrides: Map(stem -> 1n)})         -> TypeError: Do not know how to serialize a BigInt
 *
 * The value that reached the refusal was the value that prevented the refusal from being RETURNED.
 *
 * WHY IT DESCRIBES RATHER THAN DIES, AND WHY THE REFUSAL IS NOT SHORTENED INSTEAD. A value JSON
 * cannot render is still a value the user handed over, and the refusal is the ONLY channel telling
 * them it was rejected; a generic message would leave them holding a rejection with no way to tell
 * which of their values caused it. So the fallback is built from `describeShape` — this module's
 * existing English-correct shape describer — rather than from a third rendering invented here, and
 * it is wrapped in angle brackets so a reader can tell a DESCRIPTION from a rendered value at a
 * glance. The catch is deliberately unconditional: it is not only `TypeError` that can arrive here,
 * because a getter that throws inside the object under serialisation surfaces its own error.
 *
 * `String(...)` IS LOAD-BEARING AND PREDATES THIS CHANGE. `JSON.stringify` RETURNS `undefined` —
 * not a string, and without throwing — for `undefined`, a function and a symbol, so the conversion
 * is what keeps a non-string out of the template literals that consume this. A serialisable value
 * therefore renders byte-identically before and after this change.
 *
 * THE RENDER IS ASSIGNED TO A LOCAL RATHER THAN RETURNED FROM INSIDE THE `try`, so the composed
 * spelling `String(JSON.stringify(` — the one the deleted second site used — exists NOWHERE in this
 * module. That makes a scan for it a real predicate rather than one this function would satisfy
 * itself, and keeps the `try` around the single expression that can actually throw.
 */
function quoteValue(value: unknown): string {
  let rendered: string | undefined;
  try {
    rendered = JSON.stringify(value);
  } catch {
    return `<${describeShape(value)} that cannot be serialised>`;
  }
  return String(rendered);
}

/** The effort sub-block reader's verdict. A refusal carries a reason and NO value. */
type EffortConfigResult =
  | { readonly ok: true; readonly value: EffortConfig }
  | { readonly ok: false; readonly reason: string };

/**
 * Read and validate the `models.effort` sub-block (plan 34-01, D-02, D-03).
 *
 * MODULE-PRIVATE, AND CALLED FROM ONE PLACE: `readModelsBlock`, after its own key-set check and
 * independent of whether `models.roles` is present. There is no second config grammar for effort
 * (D-07): the file, its two locations, their whole-file precedence and the `models` block's own
 * refusals are all decided before this function is reached.
 *
 * THE ORDER MIRRORS THE `models` BLOCK EXACTLY, and each step is its own refusal:
 *   1. `undefined`                     → preset `none`, empty map (the zero-config effort).
 *   2. null, an array, any non-object  → refused naming the shape. Degenerate is not absent.
 *   3. every key outside EFFORT_KEYS   → named together, sorted, in ONE refusal, BEFORE any value of
 *                                        the block is read, so a legal sibling never applies while a
 *                                        near-miss key beside it is dropped.
 *   4. `preset`                        → exact equality against EFFORT_PRESET_NAMES.
 *   5. `roles`                         → absent is legal; a degenerate value is refused by shape;
 *                                        every key is compared against the derived stems BEFORE any
 *                                        value is read (a config-derived string is never joined
 *                                        onto a path, ASVS V12); every value by exact equality
 *                                        against EFFORT_LEVELS.
 *
 * Every rejected value is quoted through `quoteValue` and every shape described through
 * `describeShape` — the module's single authorities for both — and never through a second rendering.
 */
function readEffortBlock(
  rawEffort: unknown,
  path: string,
  stems: readonly string[],
): EffortConfigResult {
  // 1. Absent: the zero-config effort.
  if (rawEffort === undefined) return { ok: true, value: zeroConfigEffort() };

  // 2. Present but degenerate. `"effort": null` and `"effort": "tiered"` are not "no effort".
  if (rawEffort === null || typeof rawEffort !== "object" || Array.isArray(rawEffort)) {
    return {
      ok: false,
      reason:
        `model-tiers: the \`models.effort\` key in ${path} is ${describeShape(rawEffort)} rather ` +
        "than a JSON object. A present-but-degenerate `models.effort` is refused rather than read " +
        "as an absent one, because a value that cannot mean anything must not resolve to the same " +
        "answer as a block that was never written. Remedy: write it as an object with the keys " +
        `${EFFORT_KEYS.map((key) => `"${key}"`).join(", ")}, write \`"effort": {}\` for the ` +
        "zero-config answer, or remove the key entirely.",
    };
  }
  const effort = rawEffort as Record<string, unknown>;

  // 3. The sub-block's own key set, decided before any of its values is read.
  const unknownKeys = Object.keys(effort)
    .filter((key) => !EFFORT_KEYS.some((legal) => legal === key))
    .sort();
  if (unknownKeys.length > 0) {
    // The clause agrees in number with the list it follows, as the `models` key refusal's does.
    const notAKey = unknownKeys.length === 1 ? "which is not a key" : "none of which is a key";
    return {
      ok: false,
      reason:
        `model-tiers: ${path} sets ` +
        `${unknownKeys.map((key) => `\`models.effort.${key}\``).join(", ")}, ${notAKey} of the ` +
        `\`models.effort\` block. The legal set is exactly: ` +
        `${EFFORT_KEYS.map((key) => `"${key}"`).join(", ")}. Membership is EXACT STRING EQUALITY ` +
        "against those constants, so a case-varied spelling is an unknown key rather than a match. " +
        "Remedy: correct the key. It is refused before any legal key beside it is read, because an " +
        "effort preset applying while its overrides are dropped is a partially wrong effort map " +
        "delivered by a successful run.",
    };
  }

  // 4. `preset`, by exact equality against the closed effort-preset set.
  let preset: EffortPresetName = "none";
  const rawPreset = effort.preset;
  if (rawPreset !== undefined) {
    if (!isEffortPresetName(rawPreset)) {
      return {
        ok: false,
        reason:
          `model-tiers: ${path} sets \`models.effort.preset\` to ${quoteValue(rawPreset)}, which is ` +
          `not a legal effort preset name. The legal set is exactly: ` +
          `${EFFORT_PRESET_NAMES.map((n) => `"${n}"`).join(", ")}. Remedy: use one of those names. ` +
          "Adding another effort preset is a source change in scripts/model-tiers.ts, not a value a " +
          "configuration file can invent.",
      };
    }
    preset = rawPreset;
  }

  // 5. `roles`, a sparse per-role override map. Absent is legal: the preset's answer stands.
  const overrides = new Map<string, EffortLevel>();
  const rawRoles = effort.roles;
  if (rawRoles !== undefined) {
    if (rawRoles === null || typeof rawRoles !== "object" || Array.isArray(rawRoles)) {
      return {
        ok: false,
        reason:
          `model-tiers: the \`models.effort.roles\` key in ${path} is ${describeShape(rawRoles)} ` +
          "rather than a JSON object of role-stem-to-effort-level pairs. Remedy: write it as an " +
          "object, or remove it entirely — an absent `roles` key is legal and means the effort " +
          "preset's answer stands unmodified.",
      };
    }
    const rolesObject = rawRoles as Record<string, unknown>;
    const validStems = new Set(stems);

    // Every KEY first, all of them, before any value is read or any key is used.
    const unknownStems = Object.keys(rolesObject)
      .filter((key) => !validStems.has(key))
      .sort();
    if (unknownStems.length > 0) {
      return {
        ok: false,
        reason:
          `model-tiers: ${path} sets \`models.effort.roles\` for ` +
          `${unknownStems.map((key) => quoteValue(key)).join(", ")}, which ` +
          `${unknownStems.length === 1 ? "is" : "are"} NOT among the role stems derived from the ` +
          "role-set authority. The valid set on this tree is: " +
          `${[...stems].sort().join(", ")}. Remedy: correct the key. A silently ignored effort ` +
          "override is a setting the user believes they made and did not, so an unknown key is " +
          "refused rather than skipped.",
      };
    }

    // Then every VALUE, by exact equality against the six constants.
    for (const key of Object.keys(rolesObject).sort()) {
      const value = rolesObject[key];
      if (!isEffortLevel(value)) {
        return {
          ok: false,
          reason:
            `model-tiers: ${path} assigns role ${quoteValue(key)} the effort level ` +
            `${quoteValue(value)}, which is not a legal effort level. The legal set is exactly: ` +
            `${EFFORT_LEVELS.map((l) => `"${l}"`).join(", ")}. Membership is EXACT STRING ` +
            "EQUALITY against those six constants and never a pattern, which is what keeps a " +
            "YAML-significant byte out of the emitted frontmatter. Remedy: use one of those levels; " +
            '`"inherit"` writes no `effort:` line and leaves the session\'s effort in force.',
        };
      }
      overrides.set(key, value);
    }
  }

  return { ok: true, value: { preset, overrides } };
}

/**
 * Read and validate a `models` block that has already been established to be a JSON object.
 *
 * Split out so the FILE-shaped refusals (absent, unparseable, not an object, no `models` key) and the
 * BLOCK-shaped refusals (illegal preset, unknown role key, illegal alias) are two readable halves
 * rather than one function with seven early returns at two levels of nesting.
 */
function readModelsBlock(
  models: Record<string, unknown>,
  path: string,
  stems: readonly string[],
): ModelsConfigResult {
  // ── The BLOCK'S OWN KEY SET, adjudicated BEFORE a single value is read (WR-01, extending D-06). ─
  //
  // WHAT PRESENCE CLOSES, AND WHAT PLACEMENT DECIDES — measured by mutation, not assumed.
  //
  // PRESENCE closes the partial application. Against the pre-fix committed .js,
  // `{"preset":"tiered","role":{"orchestrator":"opus"}}` resolved `tiered` with zero overrides and
  // no message: the preset applied and the overrides silently did not. Deleting this check was
  // observed to turn that case and four others RED.
  //
  // PLACEMENT decides WHICH FINDING the user is handed, and nothing more. Moving this check below
  // the preset read was ALSO measured, and the partial-application case stayed GREEN — a refusal
  // short-circuits the function either way, so reading a legal preset into a local applies nothing.
  // The one case that moved was the ordering case: `{"presets":"tiered","preset":"bogus"}` reported
  // the illegal preset VALUE instead of the unknown KEY, sending the author to fix `"bogus"` inside
  // a key that has to be deleted regardless, and only then telling them about the key. The block's
  // SHAPE is adjudicated before any of its values because the shape is the more basic fact, not
  // because a later placement would let half a block through. Stating the weaker true claim here is
  // the point: this plan exists to close a validator that published a guarantee wider than its
  // mechanism, and repeating that habit in the fix would be the same defect wearing a patch.
  //
  // EVERY offending key is reported, sorted, in ONE refusal: a user with two typos should be told
  // about two typos rather than sent round the loop once per mistake, and the sort makes which key
  // is named first a property of the set rather than of JSON key order.
  const unknownKeys = Object.keys(models)
    .filter((key) => !MODELS_KEYS.some((legal) => legal === key))
    .sort();
  if (unknownKeys.length > 0) {
    // The clause agrees in number with the list it follows. A refusal is a safety surface and the
    // only channel telling a user their configuration did not do what they meant; "which is not a
    // key" after a two-item list reads as though one of the two were legal.
    const notAKey = unknownKeys.length === 1 ? "which is not a key" : "none of which is a key";
    return {
      ok: false,
      reason:
        `model-tiers: ${path} sets ` +
        `${unknownKeys.map((key) => `\`models.${key}\``).join(", ")}, ${notAKey} of the ` +
        `\`models\` block. The legal set is exactly: ` +
        `${MODELS_KEYS.map((key) => `"${key}"`).join(", ")}. Membership is EXACT STRING EQUALITY ` +
        "against those constants, so a case-varied spelling is an unknown key rather than a match. " +
        "Remedy: correct the key. A silently ignored key is a tier the user believes they set and " +
        "did not (D-06), so it is refused rather than skipped — and it is refused BEFORE any legal " +
        "key beside it is read, because a preset applying while its overrides are dropped is a " +
        "partially wrong tier map delivered by a green run.",
    };
  }

  // ── WHAT THIS CLOSES, AND WHAT IT DOES NOT — the disclosed residual (WR-01, T-29.1-17). ────────
  //
  // CLOSED: the `models` block's key set, immediately above, and the `models.roles` key set below.
  // Both are decided against an allow-list by exact string equality, and both name every offending
  // member.
  //
  // NOT CLOSED: the configuration FILE's own top-level key set. That file legitimately carries the
  // other dials this repository documents — `governance`, `quality`, `queue`, `context`, `bdd`,
  // `wip_limits` and more — and each is read by a different consumer. A near-miss key at FILE level,
  // `{"model":{"preset":"tiered"}}` singular being the reproduced example, therefore reaches outcome
  // 4 of `readModelsConfig` and yields the zero-config answer with no message.
  //
  // THE DIRECTION OF THAT RESIDUAL, stated rather than left to be inferred from silence: the user
  // gets the lean default — every role `inherit` — and cannot distinguish it from a dial that did
  // nothing. That is the same conflation this module refuses everywhere else, and it is ACCEPTED
  // here rather than fixed.
  //
  // WHY CLOSING IT IS NOT ATTEMPTED: enumerating the file's legal top-level keys would require a
  // registry of every reader that consumes that file, and no such registry exists in this tree.
  // Building one from a hand-written list would be this repository's named second systemic failure
  // class — a set literal that rots while the suite stays green — installed at the exact surface
  // whose whole purpose is refusing silently dropped configuration. The residual is pinned by a case
  // whose title states it is a residual, and stated in agent-factory/config/factory.config.md, so no
  // shipped sentence publishes a guarantee wider than the mechanism behind it.

  // ── `preset`, by EXACT EQUALITY against the closed set (D-07). ───────────────────────────────
  let preset: PresetName = "none";
  const rawPreset = models.preset;
  if (rawPreset !== undefined) {
    if (!isPresetName(rawPreset)) {
      return {
        ok: false,
        reason:
          `model-tiers: ${path} sets \`models.preset\` to ${quoteValue(rawPreset)}, which is not a ` +
          `legal preset name. The legal set is exactly: ` +
          `${PRESET_NAMES.map((n) => `"${n}"`).join(", ")}. Remedy: use one of those names. Adding ` +
          "a third preset is a source change in scripts/model-tiers.ts with a rationale table " +
          "beside it, not a value a configuration file can invent.",
      };
    }
    preset = rawPreset;
  }

  // ── `roles`, a SPARSE override map. ─────────────────────────────────────────────────────────
  //
  // NO EARLY RETURN ON AN ABSENT `roles` KEY (plan 34-01, 34-RESEARCH.md Pitfall 1). This branch
  // used to return the moment `models.roles` was absent, which was harmless while `preset` and
  // `roles` were the only keys: everything had been read by then. With `effort` in MODELS_KEYS the
  // same return would answer `{"models":{"effort":{…}}}` with the zero-config effort and no message
  // — a dial the user believes they set and did not. An absent `roles` now leaves the override map
  // empty and FALLS THROUGH, and the function has one success return, at its end, after every member
  // of MODELS_KEYS has been read. The consumption probe in scripts/model-tiers.test.ts is what goes
  // red if a later edit puts an early return back.
  const overrides = new Map<string, ModelAlias>();
  const rawRoles = models.roles;
  if (rawRoles !== undefined) {
    if (rawRoles === null || typeof rawRoles !== "object" || Array.isArray(rawRoles)) {
      return {
        ok: false,
        reason:
          `model-tiers: the \`models.roles\` key in ${path} is ${describeShape(rawRoles)} rather than ` +
          "a JSON object of role-stem-to-alias pairs. Remedy: write it as an object, or remove it " +
          "entirely — an absent `roles` key is legal and means the preset's answer stands unmodified.",
      };
    }

    const rolesObject = rawRoles as Record<string, unknown>;
    const validStems = new Set(stems);
    const validStemList = [...stems].sort().join(", ");

    // EVERY KEY IS VALIDATED BEFORE ANY VALUE IS READ, and before any key is used anywhere. This is
    // the ASVS V12 control recorded in the module header: a config-derived string is compared
    // against a derived set and never joined onto a path.
    for (const key of Object.keys(rolesObject).sort()) {
      if (validStems.has(key)) continue;
      return {
        ok: false,
        reason:
          `model-tiers: ${path} sets \`models.roles\` for "${key}", which is NOT one of the role ` +
          `stems derived from the role-set authority. The valid set on this tree is: ` +
          `${validStemList}. Remedy: correct the key. A silently ignored override is a tier the user ` +
          "believes they set and did not (D-06), so an unknown key is refused rather than skipped.",
      };
    }

    for (const key of Object.keys(rolesObject).sort()) {
      const value = rolesObject[key];
      if (!isModelAlias(value)) {
        return {
          ok: false,
          reason:
            `model-tiers: ${path} assigns role "${key}" the value ${quoteValue(value)}, which is not ` +
            `a legal model alias. The legal set is exactly: ` +
            `${MODEL_ALIASES.map((a) => `"${a}"`).join(", ")}. Membership is EXACT STRING EQUALITY ` +
            "against those four constants and never a pattern, which is what keeps a YAML-significant " +
            "byte out of the emitted frontmatter. A full model id is refused deliberately (MODEL-04): " +
            "it is the hand-maintained stale literal this milestone exists to eliminate, and an alias " +
            "degrades gracefully for a user whose account does not carry the stronger tier.",
        };
      }
      overrides.set(key, value);
    }
  }

  // ── `effort`, the reasoning-effort sub-block (plan 34-01, D-02, D-03). ─────────────────────────
  //
  // Read by the module-private `readEffortBlock` below, called HERE and independent of whether
  // `roles` or `preset` was present, so an effort-only block is consumed. A refusal from it is this
  // function's refusal: it carries a reason and no value, exactly like every refusal above.
  const effort = readEffortBlock(models.effort, path, stems);
  if (!effort.ok) return effort;

  // ── `hosts`, carried raw (plan 47-06, D-22). ─────────────────────────────────────────────────
  //
  // Not judged here: `parseModelsHosts` in scripts/host-subagents.ts is its one grammar (see
  // ModelsConfig.hostsRaw for why it does not live in this module). The key is set only when the
  // block carries it, so a block without `hosts` returns the same value shape as before.
  const hosts = models.hosts !== undefined ? { hostsRaw: models.hosts } : {};

  return { ok: true, value: { preset, overrides, effort: effort.value, ...hosts, source: path } };
}

/**
 * Resolve the `models` block from the two standard config locations, or state why it cannot be.
 *
 * FOUR DISTINCT OUTCOMES ON THE FILE ITSELF, each with its own branch and its own sentence:
 *   1. GENUINELY ABSENT at both locations                     → ok, the zero-config answer.
 *   2. PRESENT but UNPARSEABLE                                → refusal naming the file AND the error.
 *   3. PRESENT and parsed but NOT a JSON object               → refusal naming the file.
 *   4. PRESENT, an object, carrying NO `models` key           → ok, the zero-config answer.
 *
 * AND ONE MORE ON THE SUB-OBJECT, which Pitfall 2 exists to keep separate from (1): a `models` value
 * that is PRESENT but degenerate — null, an array, a string, a number — is a refusal naming the file
 * and the shape found. It is NOT folded into the absent case. Folding it there is the failure this
 * distinction prevents: a user who wrote `"models": null` meaning "off" would silently get the lean
 * default, which is the same answer they would get for a typo'd key name, and neither would tell
 * them anything. An EMPTY `models` object, by contrast, IS the zero-config answer, and legitimately.
 *
 * The stems are taken as an argument for the same reason `resolveModels` takes them — the caller's
 * derivation through the kit authority stays the one place the role set is decided.
 *
 * DISCLOSED RESIDUAL, NOT FIXED (D-18, phase 34). The read below is `existsSync` followed by
 * `readFileSync` on a path inside the user's repository, with no check that the path is a regular
 * file. A FIFO planted at `.grugops/factory.config.json` therefore makes `readFileSync` block, and
 * the adapter generator (and every other caller) hangs instead of refusing. That is defect class
 * DC-3, "unbounded read of a user-controlled path", in the 33.1 gap-planning brief. It is not fixed
 * in Phase 34 because the bounded regular-file read this tree already has is `readUserFile` in
 * install/user-file.ts, and a bounded reader written here in scripts/ would be a second
 * implementation of that one rule. The residual is disclosed in the phase artifacts and filed as a
 * backlog item by plan 34-10; until then the read itself is deliberately left unchanged.
 */
export function readModelsConfig(
  repoRoot: string,
  stems: readonly string[],
): ModelsConfigResult {
  // The vacuity floor, before any file is opened. Validating a role key against an EMPTY valid set
  // refuses every key for the wrong reason; validating it against no set at all accepts every key.
  // Both are the vacuous pass, and neither tells the reader that the corpus derivation is what broke.
  if (stems.length === 0) {
    return {
      ok: false,
      reason:
        "model-tiers: the derived stem set handed to readModelsConfig is EMPTY — refusing to " +
        "validate role overrides against nobody. A key checked against an empty valid set is " +
        "refused for the wrong reason and a key checked against no set at all is accepted for no " +
        "reason; either way the answer is a vacuous one that hides a broken corpus derivation.",
    };
  }

  // Built from the ONE declaration of these two locations rather than spelled inline. See
  // MODELS_CONFIG_CANDIDATE_RELS above for why: the inline array this replaces was the second
  // spelling of a fact the shipped documentation spelled differently, which is finding WR-05.
  const candidates = MODELS_CONFIG_CANDIDATE_RELS.map((rel) => join(repoRoot, ...rel.split("/")));

  for (const path of candidates) {
    // Outcome 1, per candidate: this location holds nothing, so try the next one. The genuinely
    // absent answer is returned after the loop, once BOTH locations have been found empty.
    if (!existsSync(path)) continue;

    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(path, "utf8")) as unknown;
    } catch (error) {
      // Outcome 2. The parse error travels with the refusal: "could not be read" tells the user
      // nothing they can act on, and the message JSON.parse produces names the offending position.
      return {
        ok: false,
        reason:
          `model-tiers: ${path} is present but could not be parsed as JSON — ` +
          `${error instanceof Error ? error.message : String(error)}. Remedy: fix the file. A ` +
          "present-but-unreadable configuration is NOT treated as an absent one, because a user who " +
          "edited that file meant something by it.",
      };
    }

    // Outcome 3.
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        reason:
          `model-tiers: ${path} parses, but the configuration file as a whole is ` +
          `${describeShape(parsed)} rather than a JSON object. This is a distinct fact from a ` +
          "degenerate `models` sub-object — the whole file is the wrong shape, so no key in it can " +
          "be read. Remedy: make the file a JSON object.",
      };
    }

    const models = (parsed as { models?: unknown }).models;

    // Outcome 4. A valid configuration with models simply unconfigured — the zero-config contract,
    // and indistinguishable from outcome 1 by design.
    if (models === undefined) return zeroConfigModels(path);

    // Pitfall 2: PRESENT but degenerate. Refused by name, never folded into the absent case.
    if (models === null || typeof models !== "object" || Array.isArray(models)) {
      return {
        ok: false,
        reason:
          `model-tiers: the \`models\` key in ${path} is ${describeShape(models)} rather than a ` +
          "JSON object. A present-but-degenerate `models` is refused rather than read as an absent " +
          'one: "off" and "I typed something that cannot mean anything" are different statements, ' +
          "and collapsing them leaves the user with the lean default and no indication why. " +
          'Remedy: write `"models": {}` for the zero-config answer, or remove the key entirely.',
      };
    }

    // An EMPTY object reaches readModelsBlock and comes back as the zero-config answer with no
    // special case, because an empty block genuinely has nothing illegal in it.
    return readModelsBlock(models as Record<string, unknown>, path, stems);
  }

  // Outcome 1: no configuration file at either standard location. Zero-config runs lean.
  return zeroConfigModels(null);
}
