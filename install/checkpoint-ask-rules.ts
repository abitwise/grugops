// checkpoint-ask-rules.ts — the SINGLE declaration of the Claude Code `permissions.ask` rules the
// installer derives from the checkpoints configuration (D-18, D-29).
//
// Cross-platform. Pure data and pure functions: no node:fs, no node:path, and ZERO npm dependencies.
// This module is a sibling of install.js and uninstall.js inside install/, resolved relative to the
// compiled entry point, so both binaries still run on a host with nothing installed.
//
// ---------------------------------------------------------------------------
// WHAT THESE RULES ARE, AND WHAT THEY ARE NOT.
//
// These rules are a SPEED BUMP. They cover the command spellings an agent usually produces for a
// production deploy, a package publish, a push, or a pull-request merge, and Claude Code then asks a
// human before running a matching command (in a non-interactive `-p` run it denies it). Claude Code
// documents that a Bash ask rule covers "the invocation Claude usually produces and isn't a security
// boundary around the program": a path-qualified program, a `sh -c` body, options before a
// subcommand, or a quoted subcommand are not matched. The rules are therefore NOT a security
// boundary.
//
// THE GIT HOST IS THE HARD FLOOR. The protection that holds is on the git host: branch protection or
// rulesets on protected branches, and deployment environments with required reviewers for
// production (install/README.md §5). grugops never configures the host itself.
//
// ---------------------------------------------------------------------------
// WHY THIS MODULE EXISTS HERE (D-18, D-29).
//
// The rows below are transcribed from the retired command table that lived in scripts/checkpoints.ts
// until the Bash command-parsing guard was retired (D-17); git history holds it. Only the
// tool, the governed verbs and the one governing flag were carried over; the command-model
// concepts of that table (benign words, verb-prefix resolution) were retired with the guard and are
// deliberately absent. Per D-29 the set covers only what the retired table named: the deploy tools,
// the publish forms, `git push` and `gh pr merge`. The retired git row's local ref-write verb is NOT
// carried over, because the git host is the hard floor for anything that reaches a remote.
//
// install/ imports nothing from scripts/ (the kit-source.ts rationale: the installer stays decoupled
// from the scripts/ layout, so a host can run the committed installer without the CI-side tree). So
// the disposition canonicalizer below RESTATES scripts/checkpoints.ts canonicalizeDisposition rather
// than importing it, and install/install.test.ts proves the two equal over a derived input set.
//
// DERIVE THE SET, ASSERT THE COUNT. Nothing below lists a rule string. Every rule is derived from
// ASK_RULE_ROWS by askRulesFor(), and the test pins the derived count AND the literal number, so the
// table and its expectation cannot shrink together unnoticed.
//
// THE DELIVERY GATE (phase 47.1, plan 47.1-03, DLV-07; 47.1 D-11, D-13). The two merge rows also follow
// the `delivery` setting: `delivery.merger: "agent"` drops the `gh pr merge` row, and
// `delivery.push_main: true` drops the `git push` row, because a prompt before every agent merge or
// push would make those settings unusable. No deploy or publish row has a gate, so those 49 rules never
// change. The setting is read through install/delivery.ts, whose predicates are true only for a
// parsed-ok setting with the exact permissive value: an absent or invalid `delivery` opens no gate and
// writes every rule (threat T-47.1-06). The git host stays the hard floor whatever this module writes.
//
// THE INTEGRATION-BRANCH MODEL (plan 51-03, BRANCH-09; 51 D-14, D-15, D-16). Which setting gives which rules, with both
// checkpoints at `block`:
//   no `delivery`, or one the grammar refuses   55: every row
//   `trunk`, `github-flow`, or no `model`       the two gates above decide; the label adds and drops nothing
//   `integration-branch`                        74: the 49 deploy rules, the 3 `gh pr merge` rules, 22 push rules
// Under `integration-branch` an agent merges tickets locally but never merges the pull request into the protected base,
// so the `gh pr merge` row stays although `merger` is `agent` (D-16). The broad `git push` row cannot stay: every
// landing is a push, and in Claude Code a matching ask rule prompts even when a more specific allow rule matches too,
// so no second rule could quieten it. The 22 rules in its place cover force pushes in their usual spellings and pushes
// that name `delivery.pr_base` (D-15). `push_main: true` beside the model is refused by the grammar, so it writes all
// 55 rules (D-14).
// Those 22 rules are a speed bump like the rest. They are known to miss `git push -uf`, `git push --mirror`, a bare
// `git push` while on the base branch, `heads/<base>`, another letter case, and a push inside `sh -c`. The git
// host's pull request requirement refuses a push to the base that belongs to no pull request. For the commits of an open
// batch with 0 required approvals the host's answer is `UNKNOWN - verify` (R-51-01; a named human changed the wording of
// 51 D-15 on 2026-12-27).
// ---------------------------------------------------------------------------

import {
  parseDeliveryConfig,
  deliveryAgentMerges,
  deliveryIsIntegrationBranch,
  deliveryPushesTarget,
} from "./delivery.js";

/** The two checkpoints the installer translates into ask rules, in table order. */
export const ASK_RULE_CHECKPOINTS = ["protected_branch_merge", "production_requires_human_confirmation"] as const;

export type AskRuleCheckpoint = (typeof ASK_RULE_CHECKPOINTS)[number];

/** A checkpoint disposition as the factory configuration spells it. */
export type CheckpointDisposition = "block" | "notify" | "off";

/** The `delivery` keys that can drop a merge row (47.1 D-13). */
export type AskRuleDeliveryGate = "merger" | "push_main";

export interface AskRuleRow {
  readonly checkpoint: AskRuleCheckpoint;
  readonly tool: string;
  /** Governed subcommands. Each yields three rule forms (see askRulesFor). */
  readonly verbs: readonly string[];
  /** Governing flags that apply wherever they appear after the tool. Each yields one rule. */
  readonly flags: readonly string[];
  /**
   * The `delivery` key whose permissive value drops this row (47.1 D-13): `merger` (`"agent"`) or
   * `push_main` (`true`). Absent on every deploy and publish row, so those rules never change.
   */
  readonly deliveryGate?: AskRuleDeliveryGate;
}

const PROD: AskRuleCheckpoint = "production_requires_human_confirmation";
const MERGE: AskRuleCheckpoint = "protected_branch_merge";

/**
 * The rule table. Production rows first, then the merge rows, in the order of the retired table.
 * `vercel` is governed by its `--prod` flag only: `vercel deploy` without it is a preview deploy.
 */
export const ASK_RULE_ROWS: readonly AskRuleRow[] = [
  { checkpoint: PROD, tool: "kubectl", verbs: ["apply", "rollout", "delete"], flags: [] },
  { checkpoint: PROD, tool: "helm", verbs: ["upgrade", "install"], flags: [] },
  { checkpoint: PROD, tool: "terraform", verbs: ["apply"], flags: [] },
  { checkpoint: PROD, tool: "gcloud", verbs: ["deploy"], flags: [] },
  { checkpoint: PROD, tool: "aws", verbs: ["deploy", "sync"], flags: [] },
  { checkpoint: PROD, tool: "serverless", verbs: ["deploy"], flags: [] },
  { checkpoint: PROD, tool: "sls", verbs: ["deploy"], flags: [] },
  { checkpoint: PROD, tool: "flyctl", verbs: ["deploy"], flags: [] },
  { checkpoint: PROD, tool: "fly", verbs: ["deploy"], flags: [] },
  { checkpoint: PROD, tool: "vercel", verbs: [], flags: ["--prod"] },
  { checkpoint: PROD, tool: "npm", verbs: ["publish"], flags: [] },
  { checkpoint: PROD, tool: "yarn", verbs: ["publish"], flags: [] },
  { checkpoint: PROD, tool: "pnpm", verbs: ["publish"], flags: [] },
  { checkpoint: MERGE, tool: "gh", verbs: ["pr merge"], flags: [], deliveryGate: "merger" },
  { checkpoint: MERGE, tool: "git", verbs: ["push"], flags: [], deliveryGate: "push_main" },
];

/**
 * The ask rules for one checkpoint, in table order.
 *
 * Every verb yields three forms, each measured against Claude Code's matcher (33.1-RESEARCH § Q1):
 *   A  `Bash(<tool> <verb> *)`   — the verb directly after the tool; also matches the bare `<tool> <verb>`
 *   B  `Bash(<tool> * <verb> *)` — options or a group between the tool and the verb, arguments after
 *   C  `Bash(<tool> * <verb>)`   — options or a group between the tool and the verb, nothing after
 * Every flag yields `Bash(<tool> *<flag>*)`, which matches the flag anywhere after the tool.
 *
 * The B and C forms can over-ask when a later argument happens to equal a verb. For a prompt that is
 * the acceptable direction.
 */
export function askRulesFor(checkpoint: AskRuleCheckpoint): string[] {
  const out: string[] = [];
  for (const row of ASK_RULE_ROWS) {
    if (row.checkpoint !== checkpoint) continue;
    out.push(...askRulesForRow(row));
  }
  return out;
}

/** The ask rules of one row, in the form order askRulesFor documents. */
export function askRulesForRow(row: AskRuleRow): string[] {
  const out: string[] = [];
  for (const verb of row.verbs) {
    out.push(`Bash(${row.tool} ${verb} *)`);
    out.push(`Bash(${row.tool} * ${verb} *)`);
    out.push(`Bash(${row.tool} * ${verb})`);
  }
  for (const flag of row.flags) {
    out.push(`Bash(${row.tool} *${flag}*)`);
  }
  return out;
}

/** Both checkpoints' rules, in ASK_RULE_CHECKPOINTS order. */
export function allAskRules(): string[] {
  const out: string[] = [];
  for (const checkpoint of ASK_RULE_CHECKPOINTS) out.push(...askRulesFor(checkpoint));
  return out;
}

// ── The push rules of the integration-branch model (51 D-15) ────────────────────────────────────────────

/** `git push` directly, and with options between `git` and `push` such as `git -C <dir> push`. */
const PUSH_PREFIXES = ["git push ", "git * push "] as const;

/** Force pushes: `--force` and `--force-with-lease` anywhere, `-f` in three positions, and a `+` refspec. */
const FORCE_PUSH_BODIES = ["*--force*", "-f *", "* -f *", "* -f", "*+*"] as const;

/**
 * Pushes that name the protected base, as the text before and after the name: the branch itself, a `<src>:<base>`
 * refspec, and the full ref, each at the end or followed by more arguments. The text before the name ends in a space, a
 * colon or a slash, and the text after it is empty or starts with a space, so a longer name that only holds the base
 * (`maintenance`, or `develop` for the base `dev`) does not match.
 */
const BASE_PUSH_BODIES = [
  ["* ", ""],
  ["* ", " *"],
  ["*:", ""],
  ["*:", " *"],
  ["*refs/heads/", ""],
  ["*refs/heads/", " *"],
] as const;

/**
 * The 22 push rules for the protected base `base`, in one fixed order. `base` must come from an ok parse of the
 * `delivery` setting: the grammar's allow-list of characters holds no `*`, bracket, colon, quote or space, so a parsed
 * name cannot act as a pattern or end the rule early, and nothing is escaped here (threat T-51-14).
 */
function integrationPushAskRules(base: string): string[] {
  const bodies = [...FORCE_PUSH_BODIES, ...BASE_PUSH_BODIES.map(([before, after]) => `${before}${base}${after}`)];
  return PUSH_PREFIXES.flatMap((prefix) => bodies.map((body) => `Bash(${prefix}${body})`));
}

/** What a branch name in one of these rules can look like: the grammar's characters, not starting with `.`, `/` or `-`. */
const PUSH_RULE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._/-]*$/;

/**
 * True for a string with one of the 22 shapes above and a branch name in the place of the base, whatever branch that
 * is. The installer and the uninstaller use it to recognise push rules written for an earlier `pr_base`. It knows the
 * shape and not who wrote the rule, so it is also true for such a rule a user wrote by hand: use it for reports only,
 * and never to decide that a rule may be removed.
 */
export function isIntegrationPushAskRule(rule: string): boolean {
  return PUSH_PREFIXES.some((prefix) => {
    const open = `Bash(${prefix}`;
    if (!rule.startsWith(open) || !rule.endsWith(")")) return false;
    const body = rule.slice(open.length, -1);
    if ((FORCE_PUSH_BODIES as readonly string[]).includes(body)) return true;
    return BASE_PUSH_BODIES.some(
      ([before, after]) =>
        body.startsWith(before) &&
        body.endsWith(after) &&
        PUSH_RULE_NAME.test(body.slice(before.length, body.length - after.length)),
    );
  });
}

/**
 * Restates scripts/checkpoints.ts canonicalizeDisposition exactly, without importing it: the exact
 * strings `block`, `notify` and `off` map to themselves, and every other value maps to `block`
 * (fail closed). install/install.test.ts asserts the two agree over a derived input set.
 */
export function canonicalizeCheckpointDisposition(raw: unknown): CheckpointDisposition {
  if (raw === "block") return "block";
  if (raw === "notify") return "notify";
  if (raw === "off") return "off";
  return "block";
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);

/**
 * The checkpoints whose rules the installer writes, in ASK_RULE_CHECKPOINTS order: those whose
 * canonicalized `config.checkpoints.<id>` is `block`. A non-object config, a missing or non-object
 * `checkpoints`, or a missing key all read as `block` (fail closed: over-asking is the safe
 * direction). Only an explicit `notify` or `off` lowers a checkpoint.
 */
export function checkpointsToWrite(config: unknown): AskRuleCheckpoint[] {
  const checkpoints = isPlainObject(config) && isPlainObject(config.checkpoints) ? config.checkpoints : {};
  return ASK_RULE_CHECKPOINTS.filter(
    (id) => canonicalizeCheckpointDisposition(Object.prototype.hasOwnProperty.call(checkpoints, id) ? checkpoints[id] : undefined) === "block",
  );
}

/**
 * One row the delivery setting dropped: the row, the `delivery` key path that dropped it, and its rules. With the key
 * `delivery.model` the plan's rules hold the narrower push rules in the row's place.
 */
export interface AskRuleOmission {
  readonly row: AskRuleRow;
  readonly key: "delivery.merger" | "delivery.push_main" | "delivery.model";
  readonly rules: readonly string[];
}

/** What rulesToWrite decided for one configuration. */
export interface AskRulePlan {
  /** The rules to write, in ASK_RULE_CHECKPOINTS order and table order within each checkpoint. */
  readonly rules: readonly string[];
  /** The rows of a checkpoint at block that the delivery setting dropped, in table order. */
  readonly omitted: readonly AskRuleOmission[];
}

/**
 * The rules the installer writes for one parsed configuration (47.1 D-13): the rules of every checkpoint
 * checkpointsToWrite keeps, minus the rows whose delivery gate the setting opens. A gate opens only
 * through the fail-closed predicates of install/delivery.ts, so an absent, non-object or invalid
 * `delivery`, or a wrong spelling such as `"Agent"` or `"true"`, drops nothing (threat T-47.1-06). A row
 * of a lowered checkpoint is not listed as omitted: the checkpoint already removed it.
 *
 * Under integration-branch the merger gate stays closed (51 D-16), and the 22 push rules for the parsed `pr_base` stand
 * where the `git push` row stood (51 D-15). Should an ok reading of that model ever hold no `pr_base`, the broad row
 * stays.
 */
export function rulesToWrite(config: unknown): AskRulePlan {
  const delivery = parseDeliveryConfig(config);
  const integration = deliveryIsIntegrationBranch(delivery);
  const pushBase = integration && delivery.kind === "ok" ? delivery.value.pr_base : null;
  const open: Record<AskRuleDeliveryGate, boolean> = {
    merger: deliveryAgentMerges(delivery) && !integration,
    push_main: deliveryPushesTarget(delivery),
  };
  const kept = checkpointsToWrite(config);
  const rules: string[] = [];
  const omitted: AskRuleOmission[] = [];
  for (const checkpoint of ASK_RULE_CHECKPOINTS) {
    if (!kept.includes(checkpoint)) continue;
    for (const row of ASK_RULE_ROWS) {
      if (row.checkpoint !== checkpoint) continue;
      if (row.deliveryGate === "push_main" && pushBase !== null) {
        omitted.push({ row, key: "delivery.model", rules: askRulesForRow(row) });
        rules.push(...integrationPushAskRules(pushBase));
        continue;
      }
      if (row.deliveryGate !== undefined && open[row.deliveryGate]) {
        omitted.push({ row, key: `delivery.${row.deliveryGate}`, rules: askRulesForRow(row) });
        continue;
      }
      rules.push(...askRulesForRow(row));
    }
  }
  return { rules, omitted };
}

/**
 * THE TEXT INSTALL WRITES WHEN IT CREATES `.claude/settings.json` (red-team L1 of plan 33.1-34): the one
 * serialisation both binaries use. install.ts writes exactly this for a new file. uninstall.ts deletes a
 * settings file install created only when, once the recorded rules are removed, what is left is exactly
 * what the same removal leaves of this text, so a whitespace or line-end edit of the user's (an extra
 * final newline, CRLF) is a user edit and the file stays.
 */
export function createdSettingsText(rules: readonly string[]): string {
  return JSON.stringify({ permissions: { ask: [...rules] } }, null, 2) + "\n";
}
