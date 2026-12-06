// install/consult-pin.ts — the one CON-07 risk-pin check: the line that refuses `risk` in `consult.lenses.pin`, and
// the pure check that finds it (phase 47, plan 47-24, GAP-47-15-R07, CON-07, S-08).
//
// WHY THIS LIVES IN install/. Three readers refuse a `risk` pin and must print the same line: the structure validator
// (scripts/consult-model.ts parseConsultConfig, run from a grugops checkout), the installer (install/install.ts, run on
// a host) and the host state checker (scripts/runnable-ref/state-check.ts, compiled to tools/grugops/state-check.js).
// install/ cannot import anything from scripts/ (D-18, D-28), so the line cannot live in scripts/consult-model.ts and
// reach the installer. It lives here: consult-model.ts imports it, the installer imports it, and state-check embeds it
// through an EMBED_SPECS authority row. Before this module only the validator refused the pin, so a host accepted a
// config that makes the risk lens always-on (GAP-47-15-R07, run M7b of the 47-15 red team).
//
// WHAT IT CHECKS. Only the risk pin. The rest of the `consult` grammar (closed keys, known lenses, the allow set, the
// pin cap) stays in scripts/consult-model.ts, which the validator runs. A malformed `consult`, `lenses` or `pin` gives
// no line here, because the validator already reports that shape.
//
// NO I/O AND NO IMPORTS. It reads no file, runs no process and imports nothing, so the installer can import it on a
// host with nothing installed and the embed generator can copy it into a runnable unchanged.
//
// ONE NAME SPACE. Every top-level name here starts with `consultPin`, `consultRiskPin` or `CONSULT_PIN_`, so an embedded
// copy cannot collide with a name another authority embeds in the same region.
//
// Voice: clear professional voice (CLAUDE.md hard rule): this line tells a human why a config value is refused.

/** The lens that is never pinned. A test binds it to scripts/consult-model.ts CONSULT_RISK_LENS. */
export const CONSULT_PIN_RISK_LENS = "risk" as const;

/** The CON-07 line every reader prints for a `risk` pin, built in this one place. */
export function consultRiskPinLine(): string {
  return (
    `consult.lenses.pin names "${CONSULT_PIN_RISK_LENS}", which can never be pinned: the risk lens joins ` +
    `only when the routing pass says the question calls for it (CON-07)`
  );
}

/** True when `value` is a plain object (not null, not an array). */
function consultPinIsObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * The CON-07 finding for `consult`, the value of the config's `consult` key: the one line when `consult` is an object,
 * its `lenses` is an object, its `pin` is an array and that array holds the exact string `risk`; otherwise none. The
 * line is given once however many times `risk` is named, as the validator does (it reports a repeat as a repeat).
 */
export function consultRiskPinFindings(consult: unknown): string[] {
  if (!consultPinIsObject(consult)) return [];
  const lenses = consult.lenses;
  if (!consultPinIsObject(lenses)) return [];
  const pin = lenses.pin;
  if (!Array.isArray(pin)) return [];
  return pin.some((entry) => entry === CONSULT_PIN_RISK_LENS) ? [consultRiskPinLine()] : [];
}
