// install/delivery.ts — the one grammar of the `delivery` setting: how finished work lands (phase 47.1, plan 47.1-01,
// DLV-01; 47.1 D-10, D-11, D-16; the keys `model` and `pr_base`, plan 51-01, BRANCH-01, BRANCH-02; 51 D-14, D-17, D-20,
// D-21).
//
// WHAT IT IS. `delivery` is an optional top-level object in .grugops/factory.config.json with eight keys (D-10, 51 D-17,
// 51 D-21):
//   - `model`: `trunk`, `github-flow` or `integration-branch`, a label with no default. It is checked against the other
//     keys and never fills in or changes one (51 D-21);
//   - `flow`: `pr` (a pull request, the default) or `local-main` (the agent merges the working branch into the local
//     target branch);
//   - `merger`: `human` (the default) or `agent`;
//   - `review`: `agent` (the default) or `manual`;
//   - `merge_style`: `squash` (the default), `merge` or `ff`;
//   - `push_main`: `false` (the default) or `true`;
//   - `target`: a branch name; an absent one reads as `main` here. Where a clone has no local `main`, the workflows ask
//     the remote for its `main`, else for its default branch (Workflow 05 step 7, 51 D-25, D-28). No program looks for
//     either one, because this module reads no repository;
//   - `pr_base`: a branch name with no default, the branch the git host protects, under the name rule of `target`
//     (51 D-17). Neither of the two names starts with the other one and a slash, because git cannot hold both.
// `flow: local-main` needs `merger: agent`: with a human merger it is only a manual local merge, so the pairing is
// refused (D-10). A config with no `delivery` key is today's posture (D-11). No mode and no compliance setting limits
// any value (D-16), so nothing here reads `mode` or `compliance_regime`. The predicates at the end read only a
// parsed-ok result, so an absent or invalid setting is never permissive (threat T-47.1-02).
//
// WHY THIS LIVES IN install/. The installer (plan 47.1-03) decides which ask rules to write from this setting, and
// install/ never imports scripts/. The structure validator (scripts/validate-agent-factory.ts) imports this module, the
// scripts-imports-install direction scripts/consult-model.ts already uses for install/consult-pin.ts.
//
// NO I/O AND NO IMPORTS. It reads no file, runs no process and imports nothing, so the installer can import it on a
// host with nothing installed.
//
// TWO NAME SPACES. Every top-level name here starts with `delivery`, `Delivery` or `DELIVERY_`, except the ticket
// route (plan 47.1-09), whose names start with `ticketDelivery` or `TICKET_DELIVERY_`, after the ticket's
// `## Delivery` section.
//
// THE TICKET ROUTE (plan 47.1-09, DLV-09; 47.1 D-14). A ticket may ask for a stricter landing than the project
// `delivery`, never a looser one, in a `## Delivery` body section (agent-factory/contracts/board.md, Ticket body
// sections). Only the four tightening lines parse: `flow: pr`, `merger: human`, `review: manual`, `push_main: false`,
// each at most once. `target` and `merge_style` have no stricter value, so no line names them. The structure validator
// reports each finding of ticketDeliveryFindings as an error; Workflow 05 applies the stricter value key by key. The
// board grammar does not read this section.
//
// Voice: clear professional voice (CLAUDE.md hard rule): these findings tell a human why a `delivery` value is refused.

// ── Constants ───────────────────────────────────────────────────────────────────────────────────────────

/** The keys of the `delivery` object, a closed set (D-10; 51 D-17, D-21). Every key is optional. */
export const DELIVERY_KEYS = Object.freeze([
  "model",
  "flow",
  "merger",
  "review",
  "merge_style",
  "push_main",
  "target",
  "pr_base",
] as const);

/** The closed set of branching models (51 D-21). A model is a label that is checked; it grants nothing by itself. */
export const DELIVERY_MODELS = Object.freeze(["trunk", "github-flow", "integration-branch"] as const);

/** The closed set of flows (D-10): a pull request, or a merge into the local target branch. */
export const DELIVERY_FLOWS = Object.freeze(["pr", "local-main"] as const);

/** The closed set of mergers (D-10, D-04). */
export const DELIVERY_MERGERS = Object.freeze(["human", "agent"] as const);

/** The closed set of review modes (D-10, D-05, D-06): the agent code review alone, or a named human after it. */
export const DELIVERY_REVIEWS = Object.freeze(["agent", "manual"] as const);

/** The closed set of merge styles (D-10, D-07): a squash, a merge commit (`--no-ff`), or a fast-forward only. */
export const DELIVERY_MERGE_STYLES = Object.freeze(["squash", "merge", "ff"] as const);

/** The longest legal `target` or `pr_base`, in characters. */
export const DELIVERY_TARGET_MAX = 200;

// ── Types ───────────────────────────────────────────────────────────────────────────────────────────────

export type DeliveryModel = (typeof DELIVERY_MODELS)[number];
export type DeliveryFlow = (typeof DELIVERY_FLOWS)[number];
export type DeliveryMerger = (typeof DELIVERY_MERGERS)[number];
export type DeliveryReview = (typeof DELIVERY_REVIEWS)[number];
export type DeliveryMergeStyle = (typeof DELIVERY_MERGE_STYLES)[number];

/** What one model needs from the other keys. null means that the model does not limit that key. */
interface DeliveryModelNeeds {
  readonly flow: DeliveryFlow;
  readonly merger: DeliveryMerger | null;
  /** Why `push_main: true` does not go with the model, as the middle of a finding. */
  readonly noPushMain: string | null;
}

/** A whole `delivery` reading: every key filled in, except `model` and `pr_base`, which are null when absent. */
export interface Delivery {
  readonly model: DeliveryModel | null;
  readonly flow: DeliveryFlow;
  readonly merger: DeliveryMerger;
  readonly review: DeliveryReview;
  readonly merge_style: DeliveryMergeStyle;
  readonly push_main: boolean;
  readonly target: string;
  readonly pr_base: string | null;
}

/**
 * The reading when `delivery` or one of its keys is absent: today's posture (D-11). For `model` and `pr_base`, null
 * means that the key is absent and nothing else: no reader may treat it as a choice somebody made (51 D-20, D-21).
 * `target: "main"` is the reading of the setting alone: in a clone without a local `main`, the workflows ask the remote
 * for its `main`, else for its default branch (51 D-25, D-28), and no program looks for either one.
 */
export const DELIVERY_DEFAULTS: Delivery = Object.freeze({
  model: null,
  flow: "pr",
  merger: "human",
  review: "agent",
  merge_style: "squash",
  push_main: false,
  target: "main",
  pr_base: null,
});

/**
 * The sentence for the retired `checkpoints.open_pr` key (plan 47.1-06, DLV-02; 47.1 D-12, D-29). Two readers print it
 * and must say the same thing: the structure validator refuses a config that carries the key (scripts/
 * validate-agent-factory.ts, after the config path), and the installer reports it read-only in its `retired-key` lines
 * (install/install.ts reportRetiredConfigKeys), leaving the file untouched. It is one line with no trailing full stop,
 * so each reader frames it, and it carries no planning ID, because install/ prints no planning IDs (install/
 * message-references.test.ts). The name keeps this module's `DELIVERY_` name space.
 */
export const DELIVERY_OPEN_PR_RETIRED =
  `"checkpoints.open_pr" is retired; delete the key. Its job moved to "delivery.merger", whose default "human" ` +
  `keeps the stop at the pull request; a named human who wants agents to merge sets "delivery.merger" to "agent" ` +
  `(see agent-factory/config/factory.config.md, delivery sub-fields)`;

/** What parseDeliveryConfig found. `ok` carries the whole reading, defaults filled in. */
export type DeliveryConfigResult =
  | { readonly kind: "absent" }
  | { readonly kind: "ok"; readonly value: Delivery }
  | { readonly kind: "invalid"; readonly findings: readonly string[] };

// ── Shared predicates ───────────────────────────────────────────────────────────────────────────────────

/** True for a plain JSON object: not null, not an array. */
function deliveryIsObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** One value quoted for a finding, so an empty or odd value reads unambiguously. */
function deliveryQuote(value: unknown): string {
  return typeof value === "string" ? JSON.stringify(value) : String(JSON.stringify(value) ?? typeof value);
}

/** True when `key` is an own property of `obj`. */
function deliveryHas(obj: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/**
 * The value of one closed-set key, or the default when the key is absent. A value outside the set adds one finding that
 * names the key and the value and quotes the allowed set back, and gives null. The comparison is exact: letter case
 * counts and nothing is trimmed.
 */
function deliveryEnum<T extends string>(
  delivery: Record<string, unknown>,
  key: string,
  allowed: readonly T[],
  fallback: T | null,
  noun: string,
  nouns: string,
  findings: string[],
): T | null {
  if (!deliveryHas(delivery, key)) return fallback;
  const value = delivery[key];
  if (typeof value === "string" && (allowed as readonly string[]).includes(value)) return value as T;
  findings.push(
    `delivery.${key} ${deliveryQuote(value)} is not a known ${noun}; the allowed ${nouns} are: ${allowed.join(", ")}`,
  );
  return null;
}

/** The characters a `target` or a `pr_base` may hold. */
const DELIVERY_TARGET_CHARS = /^[A-Za-z0-9._/-]+$/;

/** The branch-name rule of `target` and `pr_base`, stated once for every finding of either key. */
const DELIVERY_TARGET_RULE =
  `A target is 1 to ${DELIVERY_TARGET_MAX} characters from A-Z, a-z, 0-9, ".", "_", "/" and "-"; it does not start ` +
  `with "-" or "/", does not end with "/", "." or ".lock", holds no ".." or "//", has no part that starts with "." ` +
  `or ends with ".lock", and is not "HEAD"`;

/**
 * Why `value` is not a legal `target` or `pr_base`, or null when it is. Both keys use this one rule (51 D-17).
 *
 * WHY THE SUBSET IS NARROWER THAN GIT'S OWN RULE (threat T-47.1-01). Later plans pass `target` into git and gh
 * commands. A value that could read as an option (a leading `-`) or as a revision expression (`..`, `~`, `^`, `@{`,
 * `:`) must never parse, so the alphabet is a short allowlist and every other character is refused, rather than
 * git's denylist (`git check-ref-format`) being restated here. Every name this rule admits is also a name git admits.
 * install/delivery.test.ts checks that against `git check-ref-format --branch` over a bounded set of names (plan
 * 47.1-18, WR-06). A part that ends with "." stays legal, because git admits it (`a./b` passed
 * `git check-ref-format --branch` on git 2.53.0, 2026-12-09); the rule stays no narrower than it needs to be.
 */
function deliveryTargetProblem(value: unknown): string | null {
  if (typeof value !== "string") return "it is not a string";
  if (value.length === 0) return "it is empty";
  if (value.length > DELIVERY_TARGET_MAX) return `it is longer than ${DELIVERY_TARGET_MAX} characters`;
  if (!DELIVERY_TARGET_CHARS.test(value)) return "it holds a character outside the allowed set";
  if (value.startsWith("-")) return 'it starts with "-"';
  if (value.startsWith("/")) return 'it starts with "/"';
  if (value.includes("..")) return 'it holds ".."';
  if (value.includes("//")) return 'it holds "//"';
  if (value.endsWith("/")) return 'it ends with "/"';
  if (value.endsWith(".lock")) return 'it ends with ".lock"';
  if (value.endsWith(".")) return 'it ends with "."';
  if (value.split("/").some((part) => part.startsWith("."))) return 'a part of it starts with "."';
  if (value.split("/").some((part) => part.endsWith(".lock"))) return 'a part of it ends with ".lock"';
  if (value === "HEAD") return 'it is "HEAD"';
  return null;
}

// ── The label table (51 D-14, D-17, D-20, D-21) ─────────────────────────────────────────────────────────

/** The model whose shape holds a protected base, the one place that uses `pr_base` (51 D-17). */
const DELIVERY_PR_BASE_MODEL: DeliveryModel = "integration-branch";

/**
 * What each model needs. This table is only compared with the keys: nothing here is ever written into a reading, so a
 * label cannot open a permission that the keys do not hold (threat T-51-04).
 */
const DELIVERY_MODEL_NEEDS: Readonly<Record<DeliveryModel, DeliveryModelNeeds>> = Object.freeze({
  trunk: { flow: "local-main", merger: "agent", noPushMain: null },
  "github-flow": {
    flow: "pr",
    merger: null,
    noPushMain: "with github-flow, work lands as a pull request, and agents do not push the target branch",
  },
  "integration-branch": {
    flow: "local-main",
    merger: "agent",
    noPushMain:
      "choosing integration-branch is already the permission to push the integration branch and the batch branches, " +
      "and nothing else",
  },
});

/** How the effective value of one key came about, for a finding: written in the file, or the default of an absent key. */
function deliveryEffective(delivery: Record<string, unknown>, key: string, effective: string): string {
  return deliveryHas(delivery, key)
    ? `delivery.${key} is ${deliveryQuote(effective)}`
    : `delivery.${key} is absent, which reads as ${deliveryQuote(effective)}`;
}

/**
 * Why a branch name that `deliveryTargetProblem` admits is still unusable under integration-branch, or null. git reads
 * `heads/main` or `refs/heads/main` as the branch `main`, so such a spelling would hide that two names are one branch,
 * and `grugops/` holds the working and batch branches. The prefixes are compared in lower case for the reason given at
 * the equality check below. Without this model such a name keeps the meaning it had (51 D-20).
 */
function deliveryRefPrefixProblem(name: string): string | null {
  const lower = name.toLowerCase();
  if (["refs/", "heads/", "remotes/"].some((prefix) => lower.startsWith(prefix))) {
    return "git would read this name as another ref";
  }
  if (lower === "grugops" || lower.startsWith("grugops/")) {
    return `"grugops" and the names under "grugops/" belong to working branches and batch branches`;
  }
  return null;
}

// ── The declaration (D-10, D-11, D-16) ──────────────────────────────────────────────────────────────────

/**
 * The `delivery` setting of a parsed factory.config.json. No `delivery` key gives `absent`: today's posture (D-11).
 * Otherwise every rule is checked, every finding names its key path, for example `delivery.flow`, and quotes the
 * allowed set back. The findings come in one fixed order that does not depend on the key order in the file: the unknown
 * keys by name, each key's own value in the order of DELIVERY_KEYS, then the rules between keys.
 */
export function parseDeliveryConfig(config: unknown): DeliveryConfigResult {
  if (!deliveryIsObject(config)) return { kind: "invalid", findings: ["the config must be a JSON object"] };
  if (!deliveryHas(config, "delivery")) return { kind: "absent" };
  const delivery = config.delivery;
  if (!deliveryIsObject(delivery)) {
    return {
      kind: "invalid",
      findings: [`delivery must be an object with the optional keys: ${DELIVERY_KEYS.join(", ")}`],
    };
  }

  const findings: string[] = [];
  const known: readonly string[] = DELIVERY_KEYS;
  for (const key of Object.keys(delivery).filter((name) => !known.includes(name)).sort()) {
    findings.push(`delivery.${key} is not a known key; the allowed keys are: ${DELIVERY_KEYS.join(", ")}`);
  }

  const model = deliveryEnum(
    delivery,
    "model",
    DELIVERY_MODELS,
    DELIVERY_DEFAULTS.model,
    "model",
    "models",
    findings,
  );
  const flow = deliveryEnum(delivery, "flow", DELIVERY_FLOWS, DELIVERY_DEFAULTS.flow, "flow", "flows", findings);
  const merger = deliveryEnum(
    delivery,
    "merger",
    DELIVERY_MERGERS,
    DELIVERY_DEFAULTS.merger,
    "merger",
    "mergers",
    findings,
  );
  const review = deliveryEnum(
    delivery,
    "review",
    DELIVERY_REVIEWS,
    DELIVERY_DEFAULTS.review,
    "review",
    "reviews",
    findings,
  );
  const mergeStyle = deliveryEnum(
    delivery,
    "merge_style",
    DELIVERY_MERGE_STYLES,
    DELIVERY_DEFAULTS.merge_style,
    "merge style",
    "merge styles",
    findings,
  );

  // `push_main` is a JSON boolean, never a string or a number: "true" or 1 must not read as an opt-in (D-03).
  let pushMain = DELIVERY_DEFAULTS.push_main;
  if (deliveryHas(delivery, "push_main")) {
    const value = delivery.push_main;
    if (value === true || value === false) {
      pushMain = value;
    } else {
      findings.push(`delivery.push_main ${deliveryQuote(value)} is not a boolean; the allowed values are: true, false`);
    }
  }

  // null means that the value was refused, so the rules between keys below stay silent about it.
  let target: string | null = DELIVERY_DEFAULTS.target;
  if (deliveryHas(delivery, "target")) {
    const value = delivery.target;
    const problem = deliveryTargetProblem(value);
    if (problem === null) {
      target = value as string;
    } else {
      target = null;
      findings.push(
        `delivery.target ${deliveryQuote(value)} is not an allowed branch name: ${problem}. ${DELIVERY_TARGET_RULE}`,
      );
    }
  }

  // `pr_base` has no default: null means absent (51 D-17).
  let prBase = DELIVERY_DEFAULTS.pr_base;
  if (deliveryHas(delivery, "pr_base")) {
    const value = delivery.pr_base;
    const problem = deliveryTargetProblem(value);
    if (problem === null) {
      prBase = value as string;
    } else {
      findings.push(
        `delivery.pr_base ${deliveryQuote(value)} is not an allowed branch name: ${problem}. ${DELIVERY_TARGET_RULE}`,
      );
    }
  }

  // The cross-key rule (D-10). An absent merger counts as `human`, so `{flow: "local-main"}` alone is refused. A flow or
  // merger already refused above gives no second finding here.
  if (flow === "local-main" && merger === "human") {
    const what = deliveryHas(delivery, "merger")
      ? `delivery.merger is "human"`
      : `delivery.merger is absent, which reads as "human"`;
    findings.push(
      `delivery.flow "local-main" needs delivery.merger "agent", but ${what}; with a human merger, local-main is ` +
        `only a manual local merge. Set delivery.merger to "agent", or set delivery.flow to "pr"`,
    );
  }

  // The label against the effective value of each key (51 D-21): flow, then merger, then push_main. The label is only
  // compared: it never fills in a key. A key already refused above gives no second finding here.
  if (model !== null) {
    const needs = DELIVERY_MODEL_NEEDS[model];
    const mismatch = (key: string, need: string, effective: string): void => {
      findings.push(
        `delivery.model "${model}" needs delivery.${key} "${need}", but ` +
          `${deliveryEffective(delivery, key, effective)}. Set delivery.${key} to "${need}", or choose another ` +
          `delivery.model`,
      );
    };
    if (flow !== null && flow !== needs.flow) mismatch("flow", needs.flow, flow);
    if (merger !== null && needs.merger !== null && merger !== needs.merger) mismatch("merger", needs.merger, merger);
    if (pushMain && needs.noPushMain !== null) {
      findings.push(
        `delivery.model "${model}" does not go with delivery.push_main true: ${needs.noPushMain}. Remove ` +
          `delivery.push_main, or set it to false`,
      );
    }
  }

  // The protected base (51 D-17): its presence, then its equality with `target`, then a pair that git cannot hold together,
  // then the names git reads otherwise.
  if (model === DELIVERY_PR_BASE_MODEL) {
    if (!deliveryHas(delivery, "pr_base")) {
      findings.push(
        `delivery.model "${model}" needs delivery.pr_base, but delivery.pr_base is absent. Set delivery.pr_base to ` +
          `the branch the git host protects, into which agents never merge, for example "main"`,
      );
    }
    // Compared in lower case: some hosts and file systems treat two names that differ only in letter case as one
    // branch, so refusing is the safe reading (threat T-51-01).
    if (prBase !== null && target !== null && prBase.toLowerCase() === target.toLowerCase()) {
      findings.push(
        `delivery.pr_base ${deliveryQuote(prBase)} and delivery.target name the same branch: ` +
          `${deliveryEffective(delivery, "target", target)}, and letter case makes no difference here. Agents push ` +
          `delivery.target and never merge into delivery.pr_base, so set one of the two to another branch`,
      );
    }
    // git keeps a branch as a path, so beside `main` there is no room for `main/next` (51-IN-01). Compared in lower case for
    // the reason above. Equal names do not match here, because neither has a slash after the other one.
    if (prBase !== null && target !== null) {
      const [base, landing] = [prBase.toLowerCase(), target.toLowerCase()];
      if (base.startsWith(`${landing}/`) || landing.startsWith(`${base}/`)) {
        findings.push(
          `delivery.pr_base ${deliveryQuote(prBase)} does not fit beside delivery.target: ` +
            `${deliveryEffective(delivery, "target", target)}; one name starts with the other one and a slash, and git ` +
            `cannot hold both branches. Letter case makes no difference here. Set one of the two to another name`,
        );
      }
    }
    for (const [key, name] of [
      ["target", target],
      ["pr_base", prBase],
    ] as const) {
      const problem = name === null ? null : deliveryRefPrefixProblem(name);
      if (problem === null) continue;
      findings.push(
        `delivery.${key} ${deliveryQuote(name)} cannot be used with delivery.model "${model}": ${problem}. Set ` +
          `delivery.${key} to a plain branch name, for example ${key === "target" ? `"develop"` : `"main"`}`,
      );
    }
  } else if (prBase !== null && (model !== null || !deliveryHas(delivery, "model"))) {
    findings.push(
      `delivery.pr_base is ${deliveryQuote(prBase)}, but ` +
        `${model === null ? "delivery.model is absent" : `delivery.model is "${model}"`}; only delivery.model ` +
        `"${DELIVERY_PR_BASE_MODEL}" uses delivery.pr_base. Remove delivery.pr_base, or set delivery.model to ` +
        `"${DELIVERY_PR_BASE_MODEL}"`,
    );
  }

  if (
    findings.length > 0 ||
    flow === null ||
    merger === null ||
    review === null ||
    mergeStyle === null ||
    target === null
  ) {
    return { kind: "invalid", findings };
  }
  return {
    kind: "ok",
    value: Object.freeze({
      model,
      flow,
      merger,
      review,
      merge_style: mergeStyle,
      push_main: pushMain,
      target,
      pr_base: prBase,
    }),
  };
}

// ── The fail-closed predicates (D-11; threat T-47.1-02) ─────────────────────────────────────────────────
//
// Each takes the parse result, never the raw config, so a malformed setting can never read as permissive: an absent
// or invalid reading is the un-lowered posture (flow `pr`, merger `human`, push_main `false`). Only an ok reading that
// holds the exact permissive spelling counts, as scripts/checkpoints.ts canonicalizeCheckpointDisposition counts only
// the exact spelling of a disposition.

/** True only when the setting parsed ok and names `merger: "agent"`: an agent may merge (D-04). */
export function deliveryAgentMerges(result: DeliveryConfigResult): boolean {
  return result.kind === "ok" && result.value.merger === "agent";
}

/** True only when the setting parsed ok and names `push_main: true`: an agent may push the target (D-03). */
export function deliveryPushesTarget(result: DeliveryConfigResult): boolean {
  return result.kind === "ok" && result.value.push_main === true;
}

/** True only when the setting parsed ok and names `flow: "local-main"`: work lands by a local merge (D-01). */
export function deliveryFlowIsLocalMain(result: DeliveryConfigResult): boolean {
  return result.kind === "ok" && result.value.flow === "local-main";
}

/**
 * True only when the setting parsed ok and names `model: "integration-branch"`: the checked keys then hold the whole
 * shape that model needs, so an agent may push the integration branch and the batch branches, and nothing else
 * (51 D-14).
 */
export function deliveryIsIntegrationBranch(result: DeliveryConfigResult): boolean {
  return result.kind === "ok" && result.value.model === "integration-branch";
}

/**
 * The model of a setting: its label when it has one, else the model its flow describes, `trunk` for `local-main` and
 * `github-flow` for `pr` (51 D-20). null for an absent or invalid setting. This is a description for people, for
 * example in a notice: no permission may be taken from it. The predicates above are the only readers of a permission.
 */
export function deliveryModelOf(result: DeliveryConfigResult): DeliveryModel | null {
  if (result.kind !== "ok") return null;
  return result.value.model ?? (result.value.flow === "local-main" ? "trunk" : "github-flow");
}

// ── The ticket route: a `## Delivery` section that only tightens (plan 47.1-09, DLV-09; 47.1 D-14) ─────────

/** The ticket body heading of the stricter route (D-14). */
export const TICKET_DELIVERY_HEADING = "## Delivery";

/**
 * The only lines a ticket's `## Delivery` section may hold, each at most once: the stricter value of each key that has
 * one (D-14). A pull request is stricter than a local merge, a human merger than an agent, a manual review than the
 * agent review alone, and no push than a push. A line that loosens a key, or names `target` or `merge_style`, is
 * refused.
 */
export const TICKET_DELIVERY_LINES = Object.freeze([
  "flow: pr",
  "merger: human",
  "review: manual",
  "push_main: false",
] as const);

/** The longest part of a refused line a finding quotes, in characters. */
const TICKET_DELIVERY_QUOTE_MAX = 120;

/** The allowed lines, stated once for every finding. */
const TICKET_DELIVERY_ALLOWED = `The allowed lines are: ${TICKET_DELIVERY_LINES.join(", ")}`;

/** One refused line quoted for a finding: JSON-quoted, so a control character prints escaped, and cut when long. */
function ticketDeliveryQuote(line: string): string {
  const cut = line.length > TICKET_DELIVERY_QUOTE_MAX ? `${line.slice(0, TICKET_DELIVERY_QUOTE_MAX)}...` : line;
  return JSON.stringify(cut);
}

/** The fence marker a line opens or closes (three or more backticks or tildes), or null. */
function ticketDeliveryFence(line: string): string | null {
  const m = /^ {0,3}(`{3,}|~{3,})/.exec(line);
  return m === null ? null : (m[1] as string);
}

/**
 * What one line is as a ticket heading: "exact" for `## Delivery` (trailing whitespace aside); "near" for another
 * spelling that renders as the same level-two heading, `delivery` in any letter case after 0 to 3 leading spaces, one
 * or more spaces or tabs after `##`, and an optional closing `#` sequence (plan 47.1-18, WR-05); "other" for every other
 * level-one or level-two ATX heading, a bare `##` included; null when the line is no such heading. A line indented four
 * spaces, a `###` line and any line not starting with `#` give null, as the closer this replaces did.
 */
function ticketDeliveryHeading(line: string): "exact" | "near" | "other" | null {
  const m = /^ {0,3}(#{1,2})(?:$|[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$)/s.exec(line);
  if (m === null) return null;
  if (line.trimEnd() === TICKET_DELIVERY_HEADING) return "exact";
  if (m[1] === "##" && (m[2] ?? "").toLowerCase() === "delivery") return "near";
  return "other";
}

/**
 * The findings for a ticket's `## Delivery` section, given the ticket's whole text; empty when the section is absent or
 * holds only allowed lines, each at most once (D-14). The section runs from the heading to the next level-one or
 * level-two heading; blank lines are ignored, and a heading inside a fenced block is not a heading. A near-miss spelling
 * of the heading (see `ticketDeliveryHeading`) opens the section as the exact one does, so its lines are checked, and
 * is itself one finding (plan 47.1-18, WR-05). Each finding is one line that names the section, quotes the line and
 * lists the four allowed lines.
 */
export function ticketDeliveryFindings(ticketText: string): readonly string[] {
  const lines = ticketText.replace(/\r\n?/g, "\n").split("\n");
  const findings: string[] = [];
  const held: string[] = [];
  const nearMisses: string[] = [];
  let headings = 0;
  let inSection = false;
  let fence: string | null = null;
  for (const line of lines) {
    const marker = ticketDeliveryFence(line);
    if (fence !== null) {
      if (marker !== null && marker[0] === fence[0] && marker.length >= fence.length) fence = null;
      if (inSection && line.trim() !== "") held.push(line.trim());
      continue;
    }
    if (marker !== null) {
      fence = marker;
      if (inSection) held.push(line.trim());
      continue;
    }
    const heading = ticketDeliveryHeading(line);
    if (heading === "exact" || heading === "near") {
      headings += 1;
      inSection = true;
      if (heading === "near") nearMisses.push(line);
      continue;
    }
    if (heading === "other") {
      inSection = false;
      continue;
    }
    if (inSection && line.trim() !== "") held.push(line.trim());
  }
  if (headings === 0) return findings;
  for (const line of nearMisses) {
    findings.push(
      `the "${TICKET_DELIVERY_HEADING}" heading is spelled ${ticketDeliveryQuote(line)}; write it exactly as ` +
        `"${TICKET_DELIVERY_HEADING}". ${TICKET_DELIVERY_ALLOWED}`,
    );
  }
  if (headings > 1) {
    findings.push(
      `"${TICKET_DELIVERY_HEADING}" appears more than once; a ticket has at most one "${TICKET_DELIVERY_HEADING}" ` +
        `section. ${TICKET_DELIVERY_ALLOWED}`,
    );
  }
  if (held.length === 0) {
    findings.push(
      `the "${TICKET_DELIVERY_HEADING}" section is empty; it holds one or more allowed lines. ` +
        TICKET_DELIVERY_ALLOWED,
    );
    return findings;
  }
  const seen = new Set<string>();
  for (const line of held) {
    if (!(TICKET_DELIVERY_LINES as readonly string[]).includes(line)) {
      findings.push(
        `the "${TICKET_DELIVERY_HEADING}" line ${ticketDeliveryQuote(line)} is refused: a ticket may only make ` +
          `delivery stricter than the project's delivery setting, never looser. ${TICKET_DELIVERY_ALLOWED}`,
      );
    } else if (seen.has(line)) {
      findings.push(
        `the "${TICKET_DELIVERY_HEADING}" line ${ticketDeliveryQuote(line)} appears more than once; each ` +
          `allowed line appears at most once. ${TICKET_DELIVERY_ALLOWED}`,
      );
    } else {
      seen.add(line);
    }
  }
  return findings;
}
