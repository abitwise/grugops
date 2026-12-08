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
// any value (D-16), so nothing here reads `mode` or `compliance_regime`.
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

// ── Types ───────────────────────────────────────────────────────────────────────────────────────────────

export type DeliveryFlow = (typeof DELIVERY_FLOWS)[number];
export type DeliveryMerger = (typeof DELIVERY_MERGERS)[number];
export type DeliveryReview = "agent" | "manual";
export type DeliveryMergeStyle = "squash" | "merge" | "ff";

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

  let flow: DeliveryFlow = DELIVERY_DEFAULTS.flow;
  if (deliveryHas(delivery, "flow")) {
    const value = delivery.flow;
    if (typeof value === "string" && (DELIVERY_FLOWS as readonly string[]).includes(value)) {
      flow = value as DeliveryFlow;
    } else {
      findings.push(
        `delivery.flow ${deliveryQuote(value)} is not a known flow; the allowed flows are: ${DELIVERY_FLOWS.join(", ")}`,
      );
    }
  }

  let merger: DeliveryMerger = DELIVERY_DEFAULTS.merger;
  let mergerOk = true;
  if (deliveryHas(delivery, "merger")) {
    const value = delivery.merger;
    if (typeof value === "string" && (DELIVERY_MERGERS as readonly string[]).includes(value)) {
      merger = value as DeliveryMerger;
    } else {
      mergerOk = false;
      findings.push(
        `delivery.merger ${deliveryQuote(value)} is not a known merger; the allowed mergers are: ` +
          `${DELIVERY_MERGERS.join(", ")}`,
      );
    }
  }

  // The cross-key rule (D-10). An absent merger counts as `human`, so `{flow: "local-main"}` alone is refused. A merger
  // already refused above gives no second finding here.
  if (flow === "local-main" && mergerOk && merger === "human") {
    const what = deliveryHas(delivery, "merger")
      ? `delivery.merger is "human"`
      : `delivery.merger is absent, which reads as "human"`;
    findings.push(
      `delivery.flow "local-main" needs delivery.merger "agent", but ${what}; with a human merger, local-main is ` +
        `only a manual local merge (D-10). Set delivery.merger to "agent", or set delivery.flow to "pr"`,
    );
  }

  if (findings.length > 0) return { kind: "invalid", findings };
  return { kind: "ok", value: Object.freeze({ ...DELIVERY_DEFAULTS, flow, merger }) };
}
