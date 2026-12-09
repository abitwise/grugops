// install/delivery.ts — the one grammar of the `delivery` setting: how finished work lands (phase 47.1, plan 47.1-01,
// DLV-01; 47.1 D-10, D-11, D-16).
//
// WHAT IT IS. `delivery` is an optional top-level object in .grugops/factory.config.json with six keys (D-10):
//   - `flow`: `pr` (a pull request, the default) or `local-main` (the agent merges the working branch into the local
//     target branch);
//   - `merger`: `human` (the default) or `agent`;
//   - `review`: `agent` (the default) or `manual`;
//   - `merge_style`: `squash` (the default), `merge` or `ff`;
//   - `push_main`: `false` (the default) or `true`;
//   - `target`: a branch name, `main` by default.
// `flow: local-main` needs `merger: agent`: with a human merger it is only a manual local merge, so the pairing is
// refused (D-10). A config with no `delivery` key is today's posture (D-11). No mode and no compliance setting limits
// any value (D-16), so nothing here reads `mode` or `compliance_regime`. The three predicates at the end read only a
// parsed-ok result, so an absent or invalid setting is never permissive (threat T-47.1-02).
//
// WHY THIS LIVES IN install/. The installer (plan 47.1-03) decides which ask rules to write from this setting, and
// install/ never imports scripts/. The structure validator (scripts/validate-agent-factory.ts) imports this module, the
// scripts-imports-install direction scripts/consult-model.ts already uses for install/consult-pin.ts.
//
// NO I/O AND NO IMPORTS. It reads no file, runs no process and imports nothing, so the installer can import it on a
// host with nothing installed.
//
// ONE NAME SPACE. Every top-level name here starts with `delivery`, `Delivery` or `DELIVERY_`.
//
// Voice: clear professional voice (CLAUDE.md hard rule): these findings tell a human why a `delivery` value is refused.

// ── Constants ───────────────────────────────────────────────────────────────────────────────────────────

/** The keys of the `delivery` object, a closed set (D-10). Every key is optional. */
export const DELIVERY_KEYS = Object.freeze(["flow", "merger", "review", "merge_style", "push_main", "target"] as const);

/** The closed set of flows (D-10): a pull request, or a merge into the local target branch. */
export const DELIVERY_FLOWS = Object.freeze(["pr", "local-main"] as const);

/** The closed set of mergers (D-10, D-04). */
export const DELIVERY_MERGERS = Object.freeze(["human", "agent"] as const);

/** The closed set of review modes (D-10, D-05, D-06): the agent code review alone, or a named human after it. */
export const DELIVERY_REVIEWS = Object.freeze(["agent", "manual"] as const);

/** The closed set of merge styles (D-10, D-07): a squash, a merge commit (`--no-ff`), or a fast-forward only. */
export const DELIVERY_MERGE_STYLES = Object.freeze(["squash", "merge", "ff"] as const);

/** The longest legal `target`, in characters. */
export const DELIVERY_TARGET_MAX = 200;

// ── Types ───────────────────────────────────────────────────────────────────────────────────────────────

export type DeliveryFlow = (typeof DELIVERY_FLOWS)[number];
export type DeliveryMerger = (typeof DELIVERY_MERGERS)[number];
export type DeliveryReview = (typeof DELIVERY_REVIEWS)[number];
export type DeliveryMergeStyle = (typeof DELIVERY_MERGE_STYLES)[number];

/** A whole `delivery` reading, every key filled in. */
export interface Delivery {
  readonly flow: DeliveryFlow;
  readonly merger: DeliveryMerger;
  readonly review: DeliveryReview;
  readonly merge_style: DeliveryMergeStyle;
  readonly push_main: boolean;
  readonly target: string;
}

/** The reading when `delivery` or one of its keys is absent: today's posture (D-11). */
export const DELIVERY_DEFAULTS: Delivery = Object.freeze({
  flow: "pr",
  merger: "human",
  review: "agent",
  merge_style: "squash",
  push_main: false,
  target: "main",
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
 * names the key and the value and quotes the allowed set back, and gives null.
 */
function deliveryEnum<T extends string>(
  delivery: Record<string, unknown>,
  key: string,
  allowed: readonly T[],
  fallback: T,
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

/** The characters a `target` may hold. */
const DELIVERY_TARGET_CHARS = /^[A-Za-z0-9._/-]+$/;

/** The target rule, stated once for every target finding. */
const DELIVERY_TARGET_RULE =
  `A target is 1 to ${DELIVERY_TARGET_MAX} characters from A-Z, a-z, 0-9, ".", "_", "/" and "-"; it does not start ` +
  `with "-" or "/", does not end with "/", "." or ".lock", holds no ".." or "//", has no part that starts with ".", ` +
  `and is not "HEAD"`;

/**
 * Why `value` is not a legal `target`, or null when it is.
 *
 * WHY THE SUBSET IS NARROWER THAN GIT'S OWN RULE (threat T-47.1-01). Later plans pass `target` into git and gh
 * commands. A value that could read as an option (a leading `-`) or as a revision expression (`..`, `~`, `^`, `@{`,
 * `:`) must never parse, so the alphabet is a short allowlist and every other character is refused, rather than
 * git's denylist (`git check-ref-format`) being restated here. Every name this rule admits is also a name git admits.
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
  if (value === "HEAD") return 'it is "HEAD"';
  return null;
}

// ── The declaration (D-10, D-11, D-16) ──────────────────────────────────────────────────────────────────

/**
 * The `delivery` setting of a parsed factory.config.json. No `delivery` key gives `absent`: today's posture (D-11).
 * Otherwise every rule is checked, every finding names its key path, for example `delivery.flow`, and quotes the
 * allowed set back.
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
  for (const key of Object.keys(delivery)) {
    if (!(DELIVERY_KEYS as readonly string[]).includes(key)) {
      findings.push(`delivery.${key} is not a known key; the allowed keys are: ${DELIVERY_KEYS.join(", ")}`);
    }
  }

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

  let target = DELIVERY_DEFAULTS.target;
  if (deliveryHas(delivery, "target")) {
    const value = delivery.target;
    const problem = deliveryTargetProblem(value);
    if (problem === null) {
      target = value as string;
    } else {
      findings.push(
        `delivery.target ${deliveryQuote(value)} is not an allowed branch name: ${problem}. ${DELIVERY_TARGET_RULE}`,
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

  if (
    findings.length > 0 ||
    flow === null ||
    merger === null ||
    review === null ||
    mergeStyle === null
  ) {
    return { kind: "invalid", findings };
  }
  return {
    kind: "ok",
    value: Object.freeze({ flow, merger, review, merge_style: mergeStyle, push_main: pushMain, target }),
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
