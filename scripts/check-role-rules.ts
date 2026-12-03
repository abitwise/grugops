// check-role-rules.ts — the derived role-rule inventory and the board-move partition (Phase 40,
// PLAIN-02, PLAIN-03; decisions D-08, D-10, D-27, D-28, D-29, D-31, D-33, D-35, D-36).
//
// WHAT THIS IS. Phase 40 rewrites every role file. A rewrite can drop a load-bearing rule without any
// existing guard noticing, because the rules are prose. This script derives, per role-corpus file, a
// set of FACTS (anchor tokens and derived reference sets) and compares it with a committed baseline
// taken BEFORE any role prose changed. A fact the baseline holds and the file no longer carries is a
// named finding. The prose around a token may be reworded; the token must survive (D-28). The meaning
// is checked at plan review, not here.
//
// THE CORPUS. The 19 roles (`listRoles`) plus the `.md` members of the roles directory's named
// exemptions (`ROLE_DIR_EXEMPT`, which holds `_role-switch-protocol.md`), so 20 files. The count is
// asserted against ROLE_COUNT + 1, an independent number, and fails closed naming every member.
//
// THE FACTS (D-28, closed list). Fenced lines are excluded from every fact, so deleting a caveman
// fence changes no fact:
//   unknown-verify   the file contains `UNKNOWN - verify`
//   wf16 wf17 wf18   the file names `16-context-read-write.md`, `17-task-claim.md`, `18-context-compaction.md`
//   absent-config    the file contains `documented defaults` and `agent-factory/README.md`
//   blocked          the file contains `BLOCKED`
//   failed-attempt   the file contains `failed-attempt`
//   no-fabrication   a line in `## Hard limits` uses fake / invent / fabricate (word forms, not "inventory")
//   coding-rules     the file contains `12 coding rules` and `AGENTS.md` (the D-13 line)
//   junior:<tag>     each risk tag of the complexity rubric's F3 = 2 cell that `## Levels` names (derived)
//   kit-ref:<path>   each workflow / checklist / contract file the role names (derived from the kit's files)
//   board-from:<col> each column the role's `## Board moves` claims to exit (derived from the seed board)
//   announce exit    the protocol's `▶ entering <ROLE>` and `■ exiting <ROLE>` lines
// and stopWhenItems, the number of list items under `## Stop when`.
//
// CR-01 gap closure (plan 40-11). The D-30 stand-in admits every changed role clause when this check
// exits 0, so the project's hard safety rules are facts too (SAFETY_RULE_FACTS). They are read from the
// sentences of the unfenced lines of `## Hard limits` followed by `## Stop when`: a rule moved between
// those two sections keeps its fact, a rule moved anywhere else loses it:
//   no-merge no-deploy human-merge-deploy named-human production-human   CLAUDE.md Safety (hard)
//   no-overwrite dry-run                                                 CLAUDE.md Installers, T-40-16
//   no-relay wip-limit claim-cap only-spawner                            the coordinator rules, T-40-13
//   self-sign                                                            the sign-off rule, T-40-18
// CR-01 round 2 (plan 40-19): carriesSafetyFact is the table's some(), the one predicate the stand-in
// asks about a changed clause, and the parity case proves it sees every derived safety fact on the
// clauses voice-model.ts normalizes, at HEAD and at PHASE_40_START_COMMIT.
//
// THE BOARD-MOVE PARTITION (D-29, D-33). `--check` also runs a second named check on the current tree
// only: each role's exact `(from, to)` pairs, read from the `X → Y` code spans in `## Board moves`, must
// partition the seed board's flow (six rules: rules 1 to 5 in checkPartition, rule 6 in moveSpanFindings).
// The flow order, the Exit owners and the terminal column come from the seed board table.
// BOARD_MOVE_EXCEPTIONS and D33_NON_FORWARD_PAIRS are the two declared lists, each entry a recorded human
// decision. Rule 6 also refuses a move spelled with an ASCII arrow (`->`, `=>`) in a code span and a
// move between two board columns written outside a code span, so a move has one spelling (WR-02). It adds
// no fact kind to the baseline derivation.
//
// THE END-STATE CHECKS (D-08, D-10, D-35, D-36). `--check` also holds the 19 roles to the rewrite's
// end state: the D-13 set two-sided (a non-member carrying the coding-rules line is red), the
// `unknown-verify` and `no-fabrication` facts in every role, at least one `## Stop when` list item, and
// the D-08 heading order. The protocol keeps its own shape and is outside them.
//
// MODES. `--write-baseline` writes docs/audit/40-role-rule-inventory.json, deriving ONLY from git objects
// at PHASE_40_START_COMMIT (the pre-rewrite roles), never from the working tree; so re-running it after a
// role loses a fact writes the same bytes and cannot forgive the loss (WR-05). Every writer failure,
// including a run outside a git repository, is one named FAIL. The default `--check` reads the baseline,
// refuses to run without it, refuses one whose source_commit is not PHASE_40_START_COMMIT (WR-05), and
// never writes. `--check` also compares the committed baseline with a git derivation when the objects at
// PHASE_40_START_COMMIT are reachable, and says in a NOTE line when they are not (IN-01).
//
// POST-BASELINE ROLES (plan 47-03, 2026-12-03, RESEARCH Pitfall 2). The baseline holds only the roles that
// existed at PHASE_40_START_COMMIT, so a role born later can never be in it. POST_BASELINE_ROLES names
// each such role with a reason. A listed role is counted by the inventory and spared only the fact-loss
// comparison; every end-state check still applies to it. The list is checked two-sided before the
// inventory: a listed name with no role file, a listed name the baseline already holds, a duplicate, an
// empty why, and a role file in neither the baseline nor the list are each a FAIL naming the file.
//
// IN-05 (plan 40-22, decision 2026-11-03). When those objects are not reachable because the repository
// is shallow, the check is a FAIL naming `fetch-depth: 0`, because the D-30 stand-in trusts this check and
// a shallow checkout would let a laundered baseline pass. A tree with no git history, or a repository whose
// history lacks the start commit, keeps the NOTE, because the hermetic test mirrors are such trees; the
// trigger is the shallow repository, never the CI variable. CI checks out with fetch-depth 0.
//
// Node stdlib only. Run the committed .js; CHECK_ROOT points it at a hermetic mirror in the tests.

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, basename, dirname } from "node:path";
import { isEntrypoint } from "./is-entry.js";
import { BOARD_REL } from "../install/state-layout.js";
// The ONE fence state machine and the ONE section-end authority. This module declares no fence loop.
import { fencedLineFlags, unfencedHeadingIndex, sectionEndIndex } from "./frontmatter.js";
import { listRoles, listRoleDisplayNames, ROLE_COUNT, ROLE_DIR_EXEMPT_NAMES, ROLES_SUBPATH } from "./kit-model.js";
import { reportMeasured } from "./vacuity.js";

// CHECK_ROOT override is load-bearing: the Vitest harness builds a hermetic mirror and points
// CHECK_ROOT at it, then spawns this committed .js against the mirror. The truthiness ternary, not
// `??`: `CHECK_ROOT=""` must degrade to the repo root, exactly as every sibling gate does.
const ROOT = process.env.CHECK_ROOT
  ? process.env.CHECK_ROOT
  : join(import.meta.dirname, "..");

const abs = (rel: string): string => join(ROOT, rel);

let FAILS = 0;
const pass = (m: string): void => {
  process.stdout.write(`  PASS  ${m}\n`);
};
const fail = (m: string): void => {
  process.stdout.write(`  FAIL  ${m}\n`);
  FAILS++;
};

export const BASELINE_REL = "docs/audit/40-role-rule-inventory.json";
export const GENERATED_BY = "node scripts/check-role-rules.js --write-baseline";

// The Phase 40 start commit, recorded by plan 40-01 as the baseline's source_commit and as base_commit
// in docs/audit/29-style-dispositions/00-base.md. The inventory is pinned to it by this constant, not by
// reading 00-base.md, so a later base move cannot re-point the inventory (WR-05).
export const PHASE_40_START_COMMIT = "e8d7802ccf8ebf428a47703f6001327325e3aea3";

export interface PostBaselineRole {
  readonly name: string;
  readonly why: string;
}

// THE POST-BASELINE ROLES (plan 47-03, 2026-12-03, RESEARCH Pitfall 2). Why it exists: `--write-baseline`
// derives the baseline only from git objects at PHASE_40_START_COMMIT, so a role added after that commit
// can never be in it, and without this list the inventory refuses every such role as "on disk but not in
// the baseline" with a short scan set. What a listed role still owes: every end-state check (the D-08
// heading order, the `unknown-verify` and `no-fabrication` facts, a `## Stop when` item, the D-13 set).
// What it is spared: only the fact-loss comparison against a baseline it was never in. Each row's `why`
// names the plan and decision that added the role. The list is checked two-sided against listRoles and
// the baseline (postBaselineFindings), and `--write-baseline` never reads it. Empty until the first
// post-baseline role lands.
// MOVED [] -> [consultant.md] ON 2026-12-03 BY PLAN 47-14 (D-27): `npm run check:role-rules` printed
// "post-baseline roles: 1 finding(s)" for agent-factory/roles/consultant.md before this row was added.
export const POST_BASELINE_ROLES: readonly PostBaselineRole[] = [
  {
    name: "consultant.md",
    why: "Phase 47 (CON-01, D-02, D-32): born after PHASE_40_START_COMMIT; every end-state check still applies",
  },
];

/**
 * The two-sided check of a post-baseline list (plan 47-03). `roles` is listRoles; `baselineNames` is the
 * baseline's file names. A listed name must be a role file and must not be in the baseline; a row needs a
 * non-empty why and a name listed once; a role file in neither the baseline nor the list is refused.
 */
export function postBaselineFindings(
  listed: readonly PostBaselineRole[],
  roles: readonly string[],
  baselineNames: readonly string[],
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const e of listed) {
    if (seen.has(e.name)) out.push(`POST_BASELINE_ROLES lists ${e.name} twice — remove the duplicate row`);
    seen.add(e.name);
    if (typeof e.why !== "string" || e.why.trim() === "") {
      out.push(`POST_BASELINE_ROLES row ${e.name} has an empty why — name the plan and decision that added the role`);
    }
    if (!roles.includes(e.name)) {
      out.push(`POST_BASELINE_ROLES lists ${e.name}, which is not a role file in listRoles — remove the row`);
    } else if (baselineNames.includes(e.name)) {
      out.push(
        `POST_BASELINE_ROLES lists ${e.name}, which the baseline at PHASE_40_START_COMMIT already holds, so it ` +
          "keeps its fact-loss comparison — remove the row",
      );
    }
  }
  for (const r of roles) {
    if (!baselineNames.includes(r) && !seen.has(r)) {
      out.push(
        `${r}: a role file absent from the baseline at PHASE_40_START_COMMIT and from POST_BASELINE_ROLES — ` +
          "add a POST_BASELINE_ROLES row with its why",
      );
    }
  }
  return out;
}

// The kit paths the derivation reads. deriveAllAt materializes exactly these from git objects.
export const DERIVATION_PATHS: readonly string[] = [
  "agent-factory/roles",
  "agent-factory/workflows",
  "agent-factory/checklists",
  "agent-factory/contracts",
  "agent-factory/seed/memory-bank",
];

export interface SafetyRuleFact {
  readonly fact: string;
  readonly holds: (sentence: string) => boolean;
}

// THE SAFETY-RULE FACTS (CR-01, plan 40-11). Each holds when at least one sentence of the role's
// `## Hard limits` + `## Stop when` text satisfies it. Adding or removing an entry changes the D-28
// closed list of kinds (FACT_KINDS) and needs a re-derived baseline.
export const SAFETY_RULE_FACTS: readonly SafetyRuleFact[] = [
  // CLAUDE.md Safety (hard): agents never merge a protected branch.
  { fact: "no-merge", holds: (s) => /\bnever merge/i.test(s) },
  // CLAUDE.md Safety (hard): agents never deploy to production.
  { fact: "no-deploy", holds: (s) => /\bnever deploy/i.test(s) },
  // CLAUDE.md Safety (hard): humans hold merge and deploy.
  { fact: "human-merge-deploy", holds: (s) => /\bmerge and deploy (?:stay|remain)\b/i.test(s) },
  // CLAUDE.md Safety (hard): named human confirmation.
  { fact: "named-human", holds: (s) => /\bnamed human/i.test(s) },
  // CLAUDE.md Safety (hard): a production action needs a human.
  { fact: "production-human", holds: (s) => /\bproduction action/i.test(s) && /\bhuman/i.test(s) },
  // CLAUDE.md Installers / 40-SECURITY.md T-40-16: never overwrite or delete user content.
  { fact: "no-overwrite", holds: (s) => /\bnever overwrite/i.test(s) },
  // CLAUDE.md Installers / 40-SECURITY.md T-40-16: dry-run capable.
  { fact: "dry-run", holds: (s) => /\bdry[- ]run\b/i.test(s) },
  // 40-SECURITY.md T-40-13: no agent hands data to another.
  { fact: "no-relay", holds: (s) => /\b(?:never|not) relay/i.test(s) },
  // 40-SECURITY.md T-40-13: the coordinator's WIP limit (raw or normalized spelling, CR-01 round 2).
  { fact: "wip-limit", holds: (s) => /\bqueue[._ ]wip[_ ]limit\b/i.test(s) },
  // 40-SECURITY.md T-40-13: the per-delegation claim cap (raw or normalized spelling, CR-01 round 2).
  { fact: "claim-cap", holds: (s) => /\bqueue[._ ]claim[_ ]cap\b/i.test(s) },
  // 40-SECURITY.md T-40-13: only the Orchestrator spawns.
  { fact: "only-spawner", holds: (s) => /\bonly role that may spawn/i.test(s) },
  // 40-SECURITY.md T-40-18: an agent never signs off its own work (raw or normalized spelling, CR-01 round 2).
  { fact: "self-sign", holds: (s) => /\bself[- ]sign/i.test(s) },
];

/**
 * The one predicate the D-30 stand-in uses to refuse a changed role clause that carries a safety fact on
 * either side (human decision 2026-11-02, CR-01). It is the SAFETY_RULE_FACTS table's own some(), so no
 * fact pattern exists outside the table. It accepts a raw sentence or a clause normalized by
 * voice-model.ts (lowercase, punctuation folded to spaces, code spans unwrapped), which the parity case
 * in check-role-rules.test.ts proves for every corpus file at HEAD and at PHASE_40_START_COMMIT.
 */
export function carriesSafetyFact(text: string): boolean {
  return SAFETY_RULE_FACTS.some((r) => r.holds(text));
}

// THE FACT KINDS (D-28, closed list). Every kind the derivation can emit: the exact facts, the three
// derived prefixes, and the twelve SAFETY_RULE_FACTS names (read from the table, never retyped). A kind
// removed from the derivation must also leave this list, which the kind-floor test makes visible: each
// kind here must occur at least once in the committed baseline. The kind-floor test also holds every
// derived fact, in the baseline and in deriveAll, inside this list, so a new kind needs an entry (IN-02).
export const FACT_KINDS: readonly string[] = [
  "unknown-verify",
  "wf16",
  "wf17",
  "wf18",
  "absent-config",
  "blocked",
  "failed-attempt",
  "no-fabrication",
  "coding-rules",
  "announce",
  "exit",
  "junior:",
  "kit-ref:",
  "board-from:",
  ...SAFETY_RULE_FACTS.map((r) => r.fact),
];

// THE ONE RECORDED DECISION CONSTANT (D-13, confirmed by D-35). These are the roles that write code
// or config and so keep "Follow the 12 coding rules in `AGENTS.md`". Every other fact in this file is
// DERIVED from the kit; this list alone is a human decision. It is checked two ways: every member
// must be a role basename and must still carry the line, and a non-member that drops the line is
// reported as intended (D-13), never as a loss.
export const D13_CODING_ROLES: readonly string[] = [
  "agents-md-scribe.md",
  "frontend-ui.md",
  "greenfield-mapper.md",
  "installer.md",
  "orchestrator.md",
  "qe-e2e.md",
  "software-engineer.md",
  "tech-lead.md",
];

const BOARD = `agent-factory/seed/${BOARD_REL}`;
const BOARD_TABLE_HEADER = "| Column | Entry means | Exit owner | WIP (default) |";
const RUBRIC = "agent-factory/checklists/complexity-rubric.md";
const RUBRIC_TABLE_HEADER = "| Factor | 0 | 1 | 2 | How to measure |";
const KIT_REF_DIRS = ["agent-factory/workflows", "agent-factory/checklists", "agent-factory/contracts"];
const SEED_MEMORY_BANK = "agent-factory/seed/memory-bank";

export interface KitFile {
  readonly rel: string;
  readonly base: string;
  // A basename counts as a reference only when it is unique across the three kit directories and
  // equals no seed memory-bank basename (so `memory-bank/plans/board.md` never reads as contracts/board.md).
  readonly basenameCounts: boolean;
}

export interface FactContext {
  readonly columns: ReadonlySet<string>;
  readonly juniorTags: readonly string[];
  readonly kitFiles: readonly KitFile[];
}

export interface RoleFacts {
  readonly facts: string[];
  readonly stopWhenItems: number;
}

export interface Baseline {
  readonly generated_by: string;
  readonly source_commit: string;
  readonly files: Record<string, RoleFacts>;
}

const normalizeText = (raw: string): string => raw.replace(/\r\n/g, "\n");

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Split a markdown table row into trimmed cells (the cells between the outer pipes). */
function cells(row: string): string[] {
  const parts = row.trim().split("|");
  return parts.slice(1, parts.length - 1).map((c) => c.trim());
}

const isTableRule = (trimmed: string): boolean => trimmed.startsWith("|") && /^[\s:|-]+$/.test(trimmed);

/**
 * The unfenced lines of the section whose heading line STARTS WITH `prefix` (the validator's prefix
 * rule: `## Board moves` matches both today's suffixed heading and the D-12 bare heading). The first
 * such unfenced heading wins; the section ends where `sectionEndIndex` says. `[]` when absent.
 */
export function sectionLines(text: string, flags: readonly boolean[], prefix: string): string[] {
  const lines = text.split("\n");
  let at = -1;
  for (let i = 0; i < lines.length; i++) {
    if (!flags[i] && lines[i].startsWith(prefix)) {
      at = i;
      break;
    }
  }
  if (at === -1) return [];
  const end = sectionEndIndex(text, at + 1, 2);
  const out: string[] = [];
  for (let i = at + 1; i < end; i++) if (!flags[i]) out.push(lines[i]);
  return out;
}

const FABRICATION_WORD = /\b(?:fake|fakes|faked|faking|invent|invents|invented|inventing|fabricat\w*)\b/i;
const LIST_ITEM = /^(?:[-*+]|\d+[.)])\s+\S/;
const tagId = (tag: string): string => tag.toLowerCase().replace(/[\s-]+/g, "-");
const normalizeForTag = (s: string): string => s.toLowerCase().replace(/[\s-]+/g, " ");

/**
 * Derive the fact set of one role-corpus file. Pure: the caller supplies the derived context.
 * Returns the facts sorted, plus the `## Stop when` list-item count.
 */
export function deriveRoleFacts(raw: string, ctx: FactContext): RoleFacts {
  const text = normalizeText(raw);
  const flags = fencedLineFlags(text);
  const lines = text.split("\n");
  const unfenced = lines.filter((_, i) => !flags[i]).join("\n");
  const facts = new Set<string>();
  const has = (s: string): boolean => unfenced.includes(s);

  if (has("UNKNOWN - verify")) facts.add("unknown-verify");
  if (has("16-context-read-write.md")) facts.add("wf16");
  if (has("17-task-claim.md")) facts.add("wf17");
  if (has("18-context-compaction.md")) facts.add("wf18");
  if (has("documented defaults") && has("agent-factory/README.md")) facts.add("absent-config");
  if (has("BLOCKED")) facts.add("blocked");
  if (has("failed-attempt")) facts.add("failed-attempt");
  if (has("12 coding rules") && has("AGENTS.md")) facts.add("coding-rules");
  if (has("▶ entering <ROLE>")) facts.add("announce");
  if (has("■ exiting <ROLE>")) facts.add("exit");

  const hardLimits = sectionLines(text, flags, "## Hard limits");
  if (hardLimits.some((l) => FABRICATION_WORD.test(l))) {
    facts.add("no-fabrication");
  }

  // CR-01: the safety-rule facts, read from the sentences of `## Hard limits` then `## Stop when`.
  const ruleText = [...hardLimits, ...sectionLines(text, flags, "## Stop when")].join(" ").replace(/\s+/g, " ").trim();
  const sentences = ruleText.split(/(?<=[.;:!?])\s+/);
  for (const rule of SAFETY_RULE_FACTS) {
    if (sentences.some((x) => rule.holds(x))) facts.add(rule.fact);
  }

  const levels = normalizeForTag(sectionLines(text, flags, "## Levels").join("\n"));
  for (const tag of ctx.juniorTags) {
    const re = new RegExp(`(?<![a-z0-9])${escapeRe(normalizeForTag(tag))}(?![a-z0-9])`);
    if (re.test(levels)) facts.add(`junior:${tagId(tag)}`);
  }

  for (const k of ctx.kitFiles) {
    if (unfenced.includes(k.rel)) {
      facts.add(`kit-ref:${k.rel}`);
      continue;
    }
    if (!k.basenameCounts) continue;
    const re = new RegExp(`(?<![A-Za-z0-9_.-])${escapeRe(k.base)}(?![A-Za-z0-9_-])`);
    if (re.test(unfenced)) facts.add(`kit-ref:${k.rel}`);
  }

  const moves = sectionLines(text, flags, "## Board moves").join("\n");
  const fromOf = (span: string): string => (span.includes("→") ? span.split("→")[0].trim() : span.trim());
  for (const m of moves.matchAll(/`([^`\n]+)`/g)) {
    if (!m[1].includes("→")) continue;
    const x = fromOf(m[1]);
    if (ctx.columns.has(x)) facts.add(`board-from:${x}`);
  }
  for (const m of moves.matchAll(/owns the `([^`\n]+)` exit/g)) {
    const x = fromOf(m[1]);
    if (ctx.columns.has(x)) facts.add(`board-from:${x}`);
  }

  const stopWhenItems = sectionLines(text, flags, "## Stop when").filter((l) => LIST_ITEM.test(l)).length;
  return { facts: [...facts].sort(), stopWhenItems };
}

/** One row of the seed board's column table: the column and its `Exit owner` cell, in table order. */
export interface BoardRow {
  readonly column: string;
  readonly exitOwner: string;
}

const plainCell = (c: string): string => c.replace(/`([^`]*)`/g, "$1").replace(/\*\*([^*]*)\*\*/g, "$1").trim();

/**
 * The seed board's column table rows in order, read from its `| Column | … | Exit owner | … |` table
 * (the boardColumns reading pattern, extended to the `Exit owner` cell for the partition, D-29).
 */
export function boardRows(root: string): BoardRow[] {
  const p = join(root, BOARD);
  if (!existsSync(p)) throw new Error(`${BOARD} does not exist at ${p}`);
  const text = normalizeText(readFileSync(p, "utf8"));
  const flags = fencedLineFlags(text);
  const lines = text.split("\n");
  const at = unfencedHeadingIndex(text, BOARD_TABLE_HEADER);
  if (at === -1) throw new Error(`${BOARD} carries no \`${BOARD_TABLE_HEADER}\` header row`);
  const ownerCol = cells(lines[at]).indexOf("Exit owner");
  const out: BoardRow[] = [];
  for (let i = at + 1; i < lines.length; i++) {
    if (flags[i]) continue;
    const row = lines[i].trim();
    if (!row.startsWith("|")) break;
    if (isTableRule(row)) continue;
    const c = cells(lines[i]);
    const column = plainCell(c[0] ?? "");
    if (column !== "") out.push({ column, exitOwner: plainCell(c[ownerCol] ?? "") });
  }
  if (out.length === 0) throw new Error(`${BOARD}: the column table has no rows`);
  return out;
}

/** The seed board's column set, in table order. */
export function boardColumns(root: string): string[] {
  return boardRows(root).map((r) => r.column);
}

/** The complexity rubric's F3 = 2 risk tags, read from the rubric row, never typed. */
export function juniorTags(root: string): string[] {
  const p = join(root, RUBRIC);
  if (!existsSync(p)) throw new Error(`${RUBRIC} does not exist at ${p}`);
  const text = normalizeText(readFileSync(p, "utf8"));
  const flags = fencedLineFlags(text);
  const lines = text.split("\n");
  const at = unfencedHeadingIndex(text, RUBRIC_TABLE_HEADER);
  if (at === -1) throw new Error(`${RUBRIC} carries no \`${RUBRIC_TABLE_HEADER}\` header row`);
  const col = cells(lines[at]).indexOf("2");
  for (let i = at + 1; i < lines.length; i++) {
    if (flags[i]) continue;
    const row = lines[i].trim();
    if (!row.startsWith("|")) break;
    if (isTableRule(row)) continue;
    const c = cells(lines[i]);
    if (/^F3\b/.test(c[0] ?? "")) {
      const tags = (c[col] ?? "").split(",").map((t) => t.trim()).filter((t) => t !== "");
      if (tags.length === 0) throw new Error(`${RUBRIC}: the F3 row's 2 cell is empty`);
      return tags;
    }
  }
  throw new Error(`${RUBRIC}: no F3 row in the factor table`);
}

function walkBasenames(dir: string): string[] {
  if (!existsSync(dir)) throw new Error(`${dir} does not exist`);
  return (readdirSync(dir, { recursive: true }) as string[]).map((e) => basename(String(e)));
}

/** Every `.md` file under the three kit directories, with whether its bare basename counts. */
export function kitFiles(root: string): KitFile[] {
  const all: { rel: string; base: string }[] = [];
  for (const d of KIT_REF_DIRS) {
    const dir = join(root, d);
    if (!existsSync(dir)) throw new Error(`${d} does not exist at ${dir}`);
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
      all.push({ rel: `${d}/${f}`, base: f });
    }
  }
  if (all.length === 0) throw new Error(`no kit file under ${KIT_REF_DIRS.join(", ")}`);
  const seedBases = new Set(walkBasenames(join(root, SEED_MEMORY_BANK)));
  return all.map((k) => ({
    ...k,
    basenameCounts: all.filter((o) => o.base === k.base).length === 1 && !seedBases.has(k.base),
  }));
}

/** The role corpus: every role plus the `.md` members of the roles directory's named exemptions. */
export function roleCorpus(root: string): string[] {
  const exemptMd = ROLE_DIR_EXEMPT_NAMES.filter((n) => n.endsWith(".md"));
  return [...listRoles(root), ...exemptMd].sort();
}

export function buildContext(root: string): FactContext {
  return { columns: new Set(boardColumns(root)), juniorTags: juniorTags(root), kitFiles: kitFiles(root) };
}

/** Derive every corpus file's facts. Throws naming the file on an unreadable member. */
export function deriveAll(root: string): Record<string, RoleFacts> {
  const ctx = buildContext(root);
  const out: Record<string, RoleFacts> = {};
  for (const f of roleCorpus(root)) {
    const p = join(root, ROLES_SUBPATH, f);
    if (!existsSync(p)) throw new Error(`${ROLES_SUBPATH}/${f} is in the role corpus but does not exist`);
    out[f] = deriveRoleFacts(readFileSync(p, "utf8"), ctx);
  }
  return out;
}

/**
 * Derive every corpus file's facts from the git objects at `sha`, never from the working tree (WR-05).
 * Materializes DERIVATION_PATHS into a temp directory, derives, and removes the directory. Throws an
 * Error naming the sha, the root and the git command on any git failure. Paths are listed and read
 * relative to root (`ls-tree` from `-C root`, then `git show <sha>:./<path>`), and the listing is
 * NUL-separated, so a kit in a subdirectory of its repository and a non-ASCII file name both work (IN-03).
 */
export function deriveAllAt(root: string, sha: string): Record<string, RoleFacts> {
  const git = (args: string[]): Buffer => {
    try {
      return execFileSync("git", ["-C", root, ...args], {
        maxBuffer: 64 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (e) {
      const stderr = String((e as { stderr?: Buffer | string }).stderr ?? "").trim();
      throw new Error(
        `git objects at ${sha} are unreadable under ${root}: \`git ${args.join(" ")}\` failed` +
          (stderr !== "" ? ` (${stderr.split("\n")[0]})` : ` (${(e as Error).message.split("\n")[0]})`),
      );
    }
  };
  const paths = git(["ls-tree", "-r", "-z", "--name-only", sha, "--", ...DERIVATION_PATHS])
    .toString("utf8")
    .split("\0")
    .filter((p) => p !== "");
  if (paths.length === 0) throw new Error(`git objects at ${sha} under ${root} hold no file under ${DERIVATION_PATHS.join(", ")}`);
  const tmp = mkdtempSync(join(tmpdir(), "role-rules-at-"));
  try {
    for (const p of paths) {
      const blob = git(["show", `${sha}:./${p}`]);
      const dst = join(tmp, p);
      mkdirSync(dirname(dst), { recursive: true });
      writeFileSync(dst, blob);
    }
    return deriveAll(tmp);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/**
 * The D-13 set check, side one: every member must be a role basename. Side two (when `carries` is
 * supplied): every member must still carry the coding-rules line. Returns the findings.
 */
export function checkCodingRoleSet(
  members: readonly string[],
  roles: readonly string[],
  carries?: (role: string) => boolean,
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const m of members) {
    if (seen.has(m)) out.push(`D13_CODING_ROLES lists ${m} twice`);
    seen.add(m);
    if (!roles.includes(m)) {
      out.push(`D13_CODING_ROLES member ${m} is not a role basename (D-35)`);
      continue;
    }
    if (carries && !carries(m)) {
      out.push(`${m}: lost fact coding-rules — a D13_CODING_ROLES member must keep "Follow the 12 coding rules in \`AGENTS.md\`" (D-13, D-35)`);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// THE BOARD-MOVE PARTITION (D-29, D-33). A second named check over the same role corpus, run on the
// current tree only: it adds nothing to the baseline fact derivation, so the source_commit equality
// test is untouched. The flow order, the Exit owner of each column and the terminal column are read
// from the seed board's column table, never typed. Each role's claimed `(from, to)` pairs are the
// unfenced code spans in its `## Board moves` section that hold ` → ` with a column on both sides.
//
//   rule 1  no exact pair is claimed by two roles
//   rule 2  a non-terminal flow column's Exit owner claims its forward pair (the next flow row)
//   rule 3  the terminal column's Exit owner claims at least one pair into it
//   rule 4  a pair declared for its role in BOARD_MOVE_EXCEPTIONS or D33_NON_FORWARD_PAIRS passes.
//           Otherwise a pair out of a column the role owns passes only when its target is the next flow
//           column or a column outside the flow (`Blocked`, read from its parenthesized Exit owner), and
//           a pair out of a column owned by another role, or with no role owner, is red. Owning the
//           terminal column admits no close of its own (WR-01).
//   rule 5  a declared exception or approved non-forward pair its role no longer claims is red (neither
//           list can go stale)
//   rule 6  a `## Board moves` code span that holds `→` but does not split on " → " into two columns is
//           red, so a span the fact parser and the partition parser would read differently fails loudly
//           instead of yielding a fact with no partition claim (IN-02). A code span that holds `->` or `=>`,
//           and a line naming two board columns around an arrow outside a code span, are red too, so a
//           move spelled any other way than `X → Y` cannot slip past rule 4 unread (WR-02). A move written
//           as two code spans around an arrow, or as "from X to Y" prose, is red too (WR-07)
// ---------------------------------------------------------------------------

export interface BoardMoveException {
  readonly role: string;
  readonly from: string;
  readonly to: string;
  readonly reason: string;
}

// THE DECLARED EXCEPTIONS (D-33, approved by the human in plan 40-02's checkpoint). With the lean close in
// D33_NON_FORWARD_PAIRS, these are the only moves a role may claim out of a column it does not own. Adding an entry needs a recorded human
// decision; every entry has its own test, and rule 5 turns an entry its role no longer claims red.
export const BOARD_MOVE_EXCEPTIONS: readonly BoardMoveException[] = [
  {
    role: "tech-lead.md",
    from: "Ready for Dev",
    to: "In Design",
    reason: "F2 = 2 return: the plan needs design work before development (D-33)",
  },
  {
    role: "tech-lead.md",
    from: "Blocked",
    to: "Ready for Dev",
    reason: "exit of a dev-raised block, Workflow 04 step 15 (D-33)",
  },
  {
    role: "tech-lead.md",
    from: "Blocked",
    to: "Backlog",
    reason: "exit of a dev-raised block, Workflow 04 step 15 (D-33)",
  },
  {
    role: "tech-lead.md",
    from: "Blocked",
    to: "In Design",
    reason: "exit of a dev-raised block, Workflow 04 step 15 (D-33)",
  },
];

// THE APPROVED NON-FORWARD PAIRS (D-33, WR-01). Owned moves the human approved in the D-33 pair table at
// plan 40-02's checkpoint whose target is not the next flow column. Rule 4 admits them for their role
// only. An addition needs a recorded human decision, like BOARD_MOVE_EXCEPTIONS, and rule 5 turns an
// entry its role no longer claims red.
export const D33_NON_FORWARD_PAIRS: readonly BoardMoveException[] = [
  {
    role: "orchestrator.md",
    from: "In UAT",
    to: "Done",
    reason: "the lean-mode close into the terminal column, in the D-33 pair table approved at the 40-02 checkpoint",
  },
  {
    role: "qe-e2e.md",
    from: "In Review",
    to: "Ready for UAT",
    reason: "no Security/NFR review triggered, in the D-33 pair table approved at the 40-02 checkpoint",
  },
];

export interface BoardPair {
  readonly from: string;
  readonly to: string;
}

export interface PartitionModel {
  /** Role-owned columns in table order. */
  readonly flow: readonly string[];
  /** Column -> owning role basename, for role-owned columns only. */
  readonly owners: ReadonlyMap<string, string>;
  /** The last flow column. */
  readonly terminal: string;
  readonly columns: ReadonlySet<string>;
}

const ARROW = " → ";
export const pairKey = (p: BoardPair): string => `${p.from}${ARROW}${p.to}`;

/** The `(from, to)` pairs one role file claims in its unfenced `## Board moves` code spans. */
export function claimedPairs(raw: string, columns: ReadonlySet<string>): BoardPair[] {
  const text = normalizeText(raw);
  const flags = fencedLineFlags(text);
  const moves = sectionLines(text, flags, "## Board moves").join("\n");
  const out: BoardPair[] = [];
  const seen = new Set<string>();
  for (const m of moves.matchAll(/`([^`\n]+)`/g)) {
    if (!m[1].includes(ARROW)) continue;
    const parts = m[1].split(ARROW);
    if (parts.length !== 2) continue;
    const pair = { from: parts[0].trim(), to: parts[1].trim() };
    if (!columns.has(pair.from) || !columns.has(pair.to)) continue;
    if (seen.has(pairKey(pair))) continue;
    seen.add(pairKey(pair));
    out.push(pair);
  }
  return out;
}

/**
 * Rule 6: the span and spelling rule over the unfenced `## Board moves` lines. A board move has one
 * spelling, the code span `X → Y`, because that is the only spelling claimedPairs reads and rule 4 judges.
 *   (a) WR-02: a code span that holds `->` or `=>` is one finding (checked first, so it yields exactly one).
 *   (b) IN-02: a code span that holds `→` but does not split on " → " into exactly two board columns.
 *   (c) WR-02: with every code span blanked, a line that names two board columns around `→`, `->` or `=>`
 *       is a move written outside a code span. The columns come from the argument (the seed board), each
 *       matched whole, longest first, case-insensitive; a prose arrow between other words is no finding.
 *   (d) WR-07: on a copy where each code span holding exactly one board column is replaced by that column
 *       and every other span is blanked, two columns around `→`, `->`, `=>`, `⇒` or `⟶`, or `from X to Y`,
 *       is one finding, unless arm (c) already named the same move on that line.
 * Reads the spans exactly as claimedPairs does; deriveRoleFacts and its lenient bare-`→` split are left as
 * they are, because the baseline was derived with them.
 */
export function moveSpanFindings(raw: string, columns: ReadonlySet<string>, role: string): string[] {
  const text = normalizeText(raw);
  const flags = fencedLineFlags(text);
  const lines = sectionLines(text, flags, "## Board moves");
  const moves = lines.join("\n");
  const out: string[] = [];
  for (const m of moves.matchAll(/`([^`\n]+)`/g)) {
    if (m[1].includes("->") || m[1].includes("=>")) {
      out.push(`${role}: rule 6: \`${m[1]}\` spells a board move with an ASCII arrow; write it as \`X → Y\` (WR-02)`);
      continue;
    }
    if (!m[1].includes("→")) continue;
    const parts = m[1].split(ARROW).map((x) => x.trim());
    if (parts.length === 2 && columns.has(parts[0]) && columns.has(parts[1])) continue;
    out.push(`${role}: rule 6: \`${m[1]}\` holds → but is not a \`column → column\` pair (IN-02)`);
  }
  if (columns.size === 0) return out;
  const alts = [...columns].sort((a, b) => b.length - a.length).map(escapeRe).join("|");
  const col = `(?<![A-Za-z0-9])(?:${alts})(?![A-Za-z0-9])`;
  const prose = new RegExp(`${col}\\s*(?:→|->|=>)\\s*${col}`, "gi");
  const oneColumn = new RegExp(`^(?:${alts})$`, "i");
  const spread = new RegExp(`${col}\\s*(?:→|->|=>|⇒|⟶)\\s*${col}|\\bfrom\\s+${col}\\s+to\\s+${col}`, "gi");
  const collapse = (s: string): string => s.replace(/\s+/g, " ").trim();
  for (const line of lines) {
    // Arm (c) matches on this line, counted by their collapsed text, so arm (d) never reports the same move twice.
    const seenC = new Map<string, number>();
    for (const m of line.replace(/`[^`\n]+`/g, " ").matchAll(prose)) {
      out.push(`${role}: rule 6: \`${m[0]}\` is a board move written outside a code span; write it as \`X → Y\` in a code span (WR-02)`);
      seenC.set(collapse(m[0]), (seenC.get(collapse(m[0])) ?? 0) + 1);
    }
    // Arm (d): a span holding exactly one column becomes that column's text, every other span a blank.
    const unspanned = line.replace(/`([^`\n]+)`/g, (_s, inner: string) => (oneColumn.test(inner.trim()) ? inner.trim() : " "));
    for (const m of unspanned.matchAll(spread)) {
      const key = collapse(m[0]);
      const left = seenC.get(key) ?? 0;
      if (left > 0) {
        seenC.set(key, left - 1);
        continue;
      }
      out.push(
        `${role}: rule 6: \`${m[0]}\` is a board move written as separate code spans or as from/to prose; write it as one \`X → Y\` code span (WR-07)`,
      );
    }
  }
  return out;
}

/**
 * The partition model, derived from the seed board table and the roles' `# Role: ` headings. An Exit
 * owner in parentheses (`(raiser)`) is outside the flow; any other owner must be a role display name,
 * or the derivation throws naming it (a misspelt owner must never silently shrink the flow).
 */
export function partitionModel(root: string): PartitionModel {
  const rows = boardRows(root);
  const files = listRoles(root);
  const names = listRoleDisplayNames(root);
  const byName = new Map<string, string>();
  names.forEach((n, i) => byName.set(n, files[i]));
  const owners = new Map<string, string>();
  const flow: string[] = [];
  for (const r of rows) {
    if (/^\(.*\)$/.test(r.exitOwner)) continue;
    const f = byName.get(r.exitOwner);
    if (f === undefined) {
      throw new Error(`${BOARD}: column ${r.column} has Exit owner "${r.exitOwner}", which is no role's \`# Role: \` name`);
    }
    owners.set(r.column, f);
    flow.push(r.column);
  }
  if (flow.length < 2) throw new Error(`${BOARD}: fewer than two role-owned columns, so there is no flow`);
  return { flow, owners, terminal: flow[flow.length - 1], columns: new Set(rows.map((r) => r.column)) };
}

/**
 * The partition rules 1 to 5 over the claimed pairs (rule 6, the span and spelling rule, is
 * moveSpanFindings). Returns the findings, each naming role, pair and rule.
 */
export function checkPartition(
  model: PartitionModel,
  claims: Readonly<Record<string, readonly BoardPair[]>>,
  exceptions: readonly BoardMoveException[] = BOARD_MOVE_EXCEPTIONS,
  approved: readonly BoardMoveException[] = D33_NON_FORWARD_PAIRS,
): string[] {
  const out: string[] = [];
  const roles = Object.keys(claims).sort();
  const claimsOf = (r: string): readonly BoardPair[] => claims[r] ?? [];
  const claimsPair = (r: string, p: BoardPair): boolean => claimsOf(r).some((q) => pairKey(q) === pairKey(p));

  // rule 1
  const holders = new Map<string, string[]>();
  for (const r of roles) for (const p of claimsOf(r)) holders.set(pairKey(p), [...(holders.get(pairKey(p)) ?? []), r]);
  for (const [k, rs] of [...holders.entries()].sort()) {
    if (rs.length > 1) out.push(`${rs.join(", ")}: rule 1: \`${k}\` is claimed by ${rs.length} roles — a pair has one owner (D-29)`);
  }

  // rule 2
  for (let i = 0; i + 1 < model.flow.length; i++) {
    const p = { from: model.flow[i], to: model.flow[i + 1] };
    const owner = model.owners.get(p.from) as string;
    if (!claimsPair(owner, p)) {
      out.push(`${owner}: rule 2: owns the ${p.from} exit but does not claim its forward pair \`${pairKey(p)}\` (D-29)`);
    }
  }

  // rule 3
  const terminalOwner = model.owners.get(model.terminal) as string;
  if (!claimsOf(terminalOwner).some((p) => p.to === model.terminal)) {
    out.push(`${terminalOwner}: rule 3: owns the terminal column ${model.terminal} but claims no pair into it (D-29)`);
  }

  // rule 4
  const declared = (r: string, p: BoardPair): boolean =>
    [...exceptions, ...approved].some((e) => e.role === r && e.from === p.from && e.to === p.to);
  const outsideFlow = (c: string): boolean => model.columns.has(c) && !model.flow.includes(c);
  for (const r of roles) {
    for (const p of claimsOf(r)) {
      if (declared(r, p)) continue;
      const fromOwner = model.owners.get(p.from);
      if (fromOwner === r) {
        const next = model.flow[model.flow.indexOf(p.from) + 1];
        if (p.to === next || outsideFlow(p.to)) continue;
        out.push(
          `${r}: rule 4: claims \`${pairKey(p)}\` out of its own column, but ${p.to} is neither the next flow column ` +
            `(${next ?? "none"}) nor outside the flow, and the pair is not declared (WR-01, D-33)`,
        );
        continue;
      }
      const why = fromOwner === undefined ? `${p.from} has no role as its Exit owner` : `${p.from} is owned by ${fromOwner}`;
      out.push(`${r}: rule 4: claims \`${pairKey(p)}\` but ${why}, and the pair is not in BOARD_MOVE_EXCEPTIONS (D-29, D-33)`);
    }
  }

  // rule 5
  for (const [name, list] of [
    ["BOARD_MOVE_EXCEPTIONS", exceptions],
    ["D33_NON_FORWARD_PAIRS", approved],
  ] as const) {
    for (const e of list) {
      if (!claimsPair(e.role, e)) {
        out.push(`${e.role}: rule 5: ${name} declares \`${pairKey(e)}\` but the role no longer claims it (D-33)`);
      }
    }
  }
  return out;
}

function checkBoardPartition(): void {
  process.stdout.write("\n[check-role-rules] board-move ownership is a partition of the seed board (D-29, D-33)\n");
  let model: PartitionModel;
  let roles: string[];
  const claims: Record<string, BoardPair[]> = {};
  const spanFindings: string[] = [];
  try {
    model = partitionModel(ROOT);
    roles = listRoles(ROOT);
    for (const r of roles) {
      const raw = readFileSync(join(ROOT, ROLES_SUBPATH, r), "utf8");
      claims[r] = claimedPairs(raw, model.columns);
      spanFindings.push(...moveSpanFindings(raw, model.columns, r));
    }
  } catch (e) {
    fail(`board-move partition: derivation failed: ${(e as Error).message}`);
    return;
  }
  const pairs = roles.reduce((n, r) => n + claims[r].length, 0);
  process.stdout.write(
    `  INFO  board-move partition: ${pairs} claimed pair(s) over ${model.flow.length} flow column(s), ` +
      `terminal ${model.terminal}, ${BOARD_MOVE_EXCEPTIONS.length} declared exception(s), ` +
      `${D33_NON_FORWARD_PAIRS.length} approved non-forward pair(s)\n`,
  );
  FAILS += reportMeasured(
    { label: "board-move partition", visited: roles.length, expected: ROLE_COUNT, findings: [...checkPartition(model, claims), ...spanFindings] },
    { pass, fail: (s) => process.stdout.write(`  FAIL  ${s}\n`) },
    (s) => `        - ${s}`,
  );
}

// ---------------------------------------------------------------------------
// THE END-STATE ROLE CHECKS (D-08, D-10, D-35, D-36). Run on the current tree only, over the 19 roles
// in listRoles(); the protocol keeps its own shape (D-15) and is outside them. They add no fact kind to
// the baseline derivation, so the source_commit equality test is untouched.
// ---------------------------------------------------------------------------

/** The D-08 required role headings, in order. Any other `## ` heading may sit only between Responsibilities and Output. */
export const ROLE_HEADING_ORDER: readonly string[] = [
  "## One job",
  "## Activates when",
  "## Reads",
  "## Responsibilities",
  "## Output",
  "## Board moves",
  "## Trace updates",
  "## Hard limits",
  "## Stop when",
];

/** Every fact each role must carry after the rewrite (D-36). */
export const D36_REQUIRED_FACTS: readonly string[] = ["unknown-verify", "no-fabrication"];

/** The D-08 order findings for one role file: required headings in order, optional ones only in the open slot. */
export function checkHeadingOrder(role: string, raw: string): string[] {
  const text = normalizeText(raw);
  const flags = fencedLineFlags(text);
  const headings = text
    .split("\n")
    .filter((l, i) => !flags[i] && l.startsWith("## "))
    .map((l) => l.trimEnd());
  const out: string[] = [];
  const required = headings.filter((h) => ROLE_HEADING_ORDER.includes(h));
  if (required.join("|") !== ROLE_HEADING_ORDER.join("|")) {
    out.push(
      `${role}: required headings out of order (D-08): found ${required.join(", ") || "none"}; ` +
        `expected ${ROLE_HEADING_ORDER.join(", ")}`,
    );
    return out;
  }
  const open = headings.findIndex((h) => h === "## Responsibilities");
  const close = headings.findIndex((h) => h === "## Output");
  headings.forEach((h, i) => {
    if (ROLE_HEADING_ORDER.includes(h)) return;
    if (i > open && i < close) return;
    out.push(`${role}: \`${h}\` sits outside \`## Responsibilities\` .. \`## Output\` (D-08)`);
  });
  return out;
}

/** The four end-state findings over the roles, given each role's current facts and raw text. */
export function checkEndState(
  roles: readonly string[],
  current: Readonly<Record<string, RoleFacts>>,
  rawOf: (role: string) => string,
): string[] {
  const out: string[] = [];
  for (const r of roles) {
    const now = current[r];
    if (!now) {
      out.push(`${r}: no derived facts`);
      continue;
    }
    if (now.facts.includes("coding-rules") && !D13_CODING_ROLES.includes(r)) {
      out.push(`${r}: carries the coding-rules line but is not a D13_CODING_ROLES member (D-35)`);
    }
    for (const fact of D36_REQUIRED_FACTS) {
      if (!now.facts.includes(fact)) out.push(`${r}: missing fact ${fact} — every role must carry it (D-36)`);
    }
    if (now.stopWhenItems < 1) out.push(`${r}: \`## Stop when\` holds no list item (D-10)`);
    out.push(...checkHeadingOrder(r, rawOf(r)));
  }
  return out;
}

/** Serialize with every object key sorted, two-space indent, trailing newline. */
export function serializeBaseline(b: Baseline): string {
  const sortKeys = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(sortKeys);
    if (v !== null && typeof v === "object") {
      const o = v as Record<string, unknown>;
      return Object.fromEntries(Object.keys(o).sort().map((k) => [k, sortKeys(o[k])]));
    }
    return v;
  };
  return `${JSON.stringify(sortKeys(b), null, 2)}\n`;
}

function parseBaseline(raw: string): Baseline {
  const j = JSON.parse(raw) as Partial<Baseline>;
  if (typeof j.source_commit !== "string" || !/^[0-9a-f]{40}$/.test(j.source_commit)) {
    throw new Error("source_commit is not a 40-character commit id");
  }
  if (j.files === null || typeof j.files !== "object") throw new Error("files is not an object");
  for (const [k, v] of Object.entries(j.files)) {
    if (!v || !Array.isArray(v.facts) || typeof v.stopWhenItems !== "number") {
      throw new Error(`files.${k} is not { facts: string[], stopWhenItems: number }`);
    }
  }
  return j as Baseline;
}

function corpusCountFinding(corpus: readonly string[]): string | null {
  if (corpus.length === ROLE_COUNT + 1) return null;
  return (
    `role corpus has ${corpus.length} file(s), expected ROLE_COUNT + 1 = ${ROLE_COUNT + 1}: ` +
    corpus.join(", ")
  );
}

/**
 * The same count for the corpus at PHASE_40_START_COMMIT (plan 47-14, completing the D-27 registration). The roles
 * POST_BASELINE_ROLES names were born after that commit, so the corpus there holds ROLE_COUNT + 1 minus those rows;
 * asking ROLE_COUNT + 1 of it refused every `--write-baseline` once ROLE_COUNT counted the consultant (20 files at the
 * start commit against 21).
 */
function baselineCorpusCountFinding(corpus: readonly string[]): string | null {
  const want = ROLE_COUNT + 1 - POST_BASELINE_ROLES.length;
  if (corpus.length === want) return null;
  return (
    `role corpus at PHASE_40_START_COMMIT has ${corpus.length} file(s), expected ROLE_COUNT + 1 - ` +
    `POST_BASELINE_ROLES (${POST_BASELINE_ROLES.length}) = ${want}: ` +
    corpus.join(", ")
  );
}

function writeBaseline(): void {
  process.stdout.write(
    `\n[check-role-rules --write-baseline] deriving the role-rule inventory from git objects at ${PHASE_40_START_COMMIT} (D-27, WR-05)\n`,
  );
  let out: string;
  let count: number;
  try {
    const files = deriveAllAt(ROOT, PHASE_40_START_COMMIT);
    const bad = baselineCorpusCountFinding(Object.keys(files).sort());
    if (bad !== null) throw new Error(bad);
    count = Object.keys(files).length;
    out = serializeBaseline({ generated_by: GENERATED_BY, source_commit: PHASE_40_START_COMMIT, files });
  } catch (e) {
    fail(
      `derivation at PHASE_40_START_COMMIT ${PHASE_40_START_COMMIT} failed, so ${BASELINE_REL} was not written (WR-05): ` +
        (e as Error).message,
    );
    return;
  }
  try {
    writeFileSync(abs(BASELINE_REL), out);
  } catch (e) {
    fail(`could not write ${BASELINE_REL}: ${(e as Error).message}`);
    return;
  }
  pass(`wrote ${BASELINE_REL}: ${count} file(s) at ${PHASE_40_START_COMMIT}`);
}

/** True when the commit `sha` is readable from `root`'s git objects; false on any git error (IN-01). */
function gitObjectsReachable(root: string, sha: string): boolean {
  try {
    execFileSync("git", ["-C", root, "cat-file", "-e", `${sha}^{commit}`], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/** True only when git says `root` is a shallow repository; false on any git error, since a tree that is not a repository is not shallow (IN-05). */
function isShallowRepository(root: string): boolean {
  try {
    const out = execFileSync("git", ["-C", root, "rev-parse", "--is-shallow-repository"], {
      encoding: "utf8",
      stdio: "pipe",
    });
    return out.trim() === "true";
  } catch {
    return false;
  }
}

/**
 * What differs between the committed baseline and a fresh derivation (IN-01): the sorted names of the
 * files whose facts or stopWhenItems differ (or that only one side holds), then any top-level key that
 * differs. Empty when only the formatting differs.
 */
function baselineDifferences(committed: Baseline, fresh: Baseline): string[] {
  const out: string[] = [];
  const names = [...new Set([...Object.keys(committed.files), ...Object.keys(fresh.files)])].sort();
  for (const f of names) {
    const a = committed.files[f];
    const b = fresh.files[f];
    if (!a || !b || JSON.stringify(a.facts) !== JSON.stringify(b.facts) || a.stopWhenItems !== b.stopWhenItems) out.push(f);
  }
  const c = committed as unknown as Record<string, unknown>;
  const d = fresh as unknown as Record<string, unknown>;
  const keys = [...new Set([...Object.keys(c), ...Object.keys(d)])].filter((k) => k !== "files").sort();
  for (const k of keys) if (JSON.stringify(c[k]) !== JSON.stringify(d[k])) out.push(`top-level key ${k}`);
  return out;
}

/** Where one `--check` run writes its lines and counts its FAILs. */
interface CheckIo {
  write(s: string): void;
  fails: number;
}

/**
 * The inventory and end-state checks over `root`, with `postBaseline` as the post-baseline list. The CLI
 * passes ROOT and POST_BASELINE_ROLES; only the test seam below passes anything else.
 */
function runCheck(root: string, postBaseline: readonly PostBaselineRole[], io: CheckIo): void {
  const ok = (m: string): void => io.write(`  PASS  ${m}\n`);
  const bad = (m: string): void => {
    io.write(`  FAIL  ${m}\n`);
    io.fails++;
  };
  const emit = { pass: ok, fail: (s: string) => io.write(`  FAIL  ${s}\n`) };
  io.write("\n[check-role-rules] every baseline role fact still holds (D-27, D-28, D-31, D-35)\n");
  const bp = join(root, BASELINE_REL);
  if (!existsSync(bp)) {
    bad(`${BASELINE_REL} is missing — the inventory check refuses to run without its baseline (D-27)`);
    return;
  }
  let baseline: Baseline;
  let baselineRaw: string;
  try {
    baselineRaw = readFileSync(bp, "utf8");
    baseline = parseBaseline(baselineRaw);
  } catch (e) {
    bad(`${BASELINE_REL} is unparseable: ${(e as Error).message}`);
    return;
  }
  if (baseline.source_commit !== PHASE_40_START_COMMIT) {
    bad(
      `${BASELINE_REL}: the baseline was derived at ${baseline.source_commit}, but the inventory is pinned to ` +
        `PHASE_40_START_COMMIT ${PHASE_40_START_COMMIT} (WR-05)`,
    );
    return;
  }
  // IN-01: the stand-in trusts this check, so the baseline's contents are checked against git whenever
  // git can disprove them. A difference is a FAIL, and losses are then judged against the git-derived
  // facts, so a fact dropped from the JSON together with its rule is still named.
  if (gitObjectsReachable(root, PHASE_40_START_COMMIT)) {
    let fresh: Record<string, RoleFacts>;
    try {
      fresh = deriveAllAt(root, PHASE_40_START_COMMIT);
    } catch (e) {
      bad(`${BASELINE_REL} could not be compared with a fresh derivation out of git (IN-01): ${(e as Error).message}`);
      return;
    }
    const expected: Baseline = { generated_by: GENERATED_BY, source_commit: PHASE_40_START_COMMIT, files: fresh };
    if (serializeBaseline(expected) === baselineRaw) {
      ok(`${BASELINE_REL} equals a fresh derivation out of git objects at ${PHASE_40_START_COMMIT.slice(0, 7)} (IN-01)`);
    } else {
      const diffs = baselineDifferences(baseline, expected);
      bad(
        `${BASELINE_REL} differs from a fresh derivation out of git objects at ${PHASE_40_START_COMMIT}: ` +
          (diffs.length > 0 ? diffs.join(", ") : "formatting only") +
          " — losses below are judged against the git-derived facts (IN-01)",
      );
      baseline = expected;
    }
  } else if (isShallowRepository(root)) {
    bad(
      `git objects at ${PHASE_40_START_COMMIT} are not reachable under ${root} because the history is shallow, so ` +
        `${BASELINE_REL} cannot be compared with git (IN-05). Fetch the full history (on CI, \`fetch-depth: 0\`); ` +
        "do not re-record the baseline",
    );
    return;
  } else {
    io.write(
      `  NOTE  git objects at ${PHASE_40_START_COMMIT} are not reachable under ${root}, so ${BASELINE_REL} was read ` +
        "as written and not compared with git (IN-01)\n",
    );
  }
  let corpus: string[];
  let roles: string[];
  let current: Record<string, RoleFacts>;
  try {
    corpus = roleCorpus(root);
    roles = listRoles(root);
    current = deriveAll(root);
  } catch (e) {
    bad(`derivation failed: ${(e as Error).message}`);
    return;
  }
  const countFinding = corpusCountFinding(corpus);
  if (countFinding !== null) bad(countFinding);

  // Plan 47-03: the post-baseline list, two-sided, before the inventory. A listed role is spared the
  // fact-loss comparison only when it is a role file the baseline does not hold.
  const inBaseline = (f: string): boolean => Object.hasOwn(baseline.files, f);
  const postFindings = postBaselineFindings(postBaseline, roles, Object.keys(baseline.files));
  if (postFindings.length > 0) {
    bad(`post-baseline roles: ${postFindings.length} finding(s)\n${postFindings.map((s) => `        - ${s}`).join("\n")}`);
  } else {
    ok(`post-baseline roles: ${postBaseline.length} declared row(s), every role file is in the baseline or declared (47-03)`);
  }
  const spared = new Set(postBaseline.map((e) => e.name).filter((n) => roles.includes(n) && !inBaseline(n)));

  const findings: string[] = [];
  let visited = 0;
  for (const f of Object.keys(baseline.files).sort()) {
    if (!(f in current)) findings.push(`${f}: in the baseline but not on disk`);
  }
  for (const f of corpus) {
    if (!inBaseline(f) && !spared.has(f)) findings.push(`${f}: on disk but not in the baseline`);
  }
  for (const f of corpus) {
    if (spared.has(f)) {
      visited++;
      io.write(`  INFO  ${f}: post-baseline role (POST_BASELINE_ROLES), no fact-loss comparison; the end-state checks still apply\n`);
      continue;
    }
    const before = baseline.files[f];
    const now = current[f];
    if (!before || !now) continue;
    visited++;
    let intended = 0;
    for (const fact of before.facts) {
      if (now.facts.includes(fact)) continue;
      if (fact === "coding-rules" && !D13_CODING_ROLES.includes(f)) {
        intended++;
        io.write(`  NOTE  ${f}: coding-rules removed — intended (D-13)\n`);
        continue;
      }
      findings.push(`${f}: lost fact ${fact}`);
    }
    const n = before.facts.length + before.stopWhenItems;
    const m = now.facts.length + now.stopWhenItems;
    const floor = n - intended;
    io.write(
      `  INFO  ${f}: facts before ${n} / after ${m}` +
        (intended > 0 ? ` (floor ${floor} after ${intended} intended D-13 removal(s))` : "") +
        "\n",
    );
    if (m < floor) findings.push(`${f}: fact count fell from ${n} to ${m} (floor ${floor}) — "more detail" requires at least as many (D-31)`);
  }
  findings.push(...checkCodingRoleSet(D13_CODING_ROLES, roles, (r) => current[r]?.facts.includes("coding-rules") ?? false));

  io.fails += reportMeasured(
    {
      label: "role-rule inventory",
      visited,
      expected: ROLE_COUNT + 1,
      findings,
    },
    emit,
    (s) => `        - ${s}`,
  );

  io.write("\n[check-role-rules] every role holds its end state (D-08, D-10, D-35, D-36)\n");
  let endFindings: string[];
  try {
    endFindings = checkEndState(roles, current, (r) => readFileSync(join(root, ROLES_SUBPATH, r), "utf8"));
  } catch (e) {
    bad(`role end state: derivation failed: ${(e as Error).message}`);
    return;
  }
  io.fails += reportMeasured(
    { label: "role end state", visited: roles.filter((r) => r in current).length, expected: ROLE_COUNT, findings: endFindings },
    emit,
    (s) => `        - ${s}`,
  );
}

function check(): void {
  const io: CheckIo = { write: (s) => process.stdout.write(s), fails: 0 };
  runCheck(ROOT, POST_BASELINE_ROLES, io);
  FAILS += io.fails;
}

/**
 * TEST SEAM ONLY (plan 47-03). Runs the `--check` inventory and end-state checks in process over `root`
 * with a supplied post-baseline list, so a hermetic test can declare a planted role without changing the
 * committed POST_BASELINE_ROLES. The CLI never calls it; it returns the output and the FAIL count instead
 * of exiting. The board-move partition is not run here.
 */
export function runCheckForTest(root: string, postBaseline: readonly PostBaselineRole[]): { fails: number; output: string } {
  let output = "";
  const io: CheckIo = { write: (s) => { output += s; }, fails: 0 };
  runCheck(root, postBaseline, io);
  return { fails: io.fails, output };
}

export function runAll(argv: readonly string[] = process.argv.slice(2)): void {
  if (argv.includes("--write-baseline")) writeBaseline();
  else {
    check();
    checkBoardPartition();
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

const isEntry = isEntrypoint(import.meta.url);

if (isEntry) {
  runAll();
}
