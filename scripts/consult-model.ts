// consult-model.ts — the one authority for the `consult` dial and the consult lens vocabulary (phase 47, plan 47-01,
// CON-02, CON-06, CON-07; 44 D-03, 47 D-04, D-05, D-06, D-07, S-08).
//
// WHAT IT IS. The grammar of the `consult` object in .grugops/factory.config.json and the closed vocabulary of the
// consult lenses. `consult` is an object (44 D-03) with the closed keys `mode` and `lenses`:
//   - `mode` is `single` (the lean default) or `panel` (enterprise). A present `consult` object with no `mode` is
//     `single`. A config with no `consult` key is also `single`, and a consult then runs only on request (CON-02).
//   - `lenses` (D-07) is an object with the closed keys `allow` and `pin`. `allow` restricts which fixed lenses the
//     routing pass may pick; absent, all four may be picked. `pin` names the fixed lenses every panel includes; each
//     must be in the effective allow set, it holds at most CONSULT_PANEL_CAP - 1 entries, and it never holds `risk`,
//     because the risk lens joins only when the routing pass says the question calls for it (CON-07, S-08). `lenses`
//     has no effect in `single` mode.
//   - The fixed lenses are a closed set (D-04). Dynamic lenses are named by the routing pass, never by config (D-05).
//   - The panel cap of 4 is a Workflow 19 rule, not a config key (D-06). CONSULT_PANEL_CAP is exported so the docs and
//     tests state one number; no config value sets it.
//
// WHO USES IT. The structure validator imports parseConsultConfig for its `consult` config arm and restates no rule.
// The lens adapters (plan 47-02) and the lens thread (plan 47-04) import the lens vocabulary from here, and the lens
// thread format (plan 47-04) is defined at the end of this module: claim.js and note.js embed it.
//
// NO I/O, ONE IMPORT. This module reads no file, runs no process and writes nothing. Its one import is the CON-07 line
// from install/consult-pin.ts (plan 47-24, GAP-47-15-R07): the installer and the host state checker print that line
// too, and install/ cannot import scripts/ (D-18, D-28), so the line lives there and is taken from there. Only
// parseConsultConfig reaches the import, so a generator row whose roots do not reach parseConsultConfig embeds this
// module unchanged, and a row that does reach it lists install/consult-pin.ts as an earlier authority.
//
// ONE NAME SPACE. Every top-level name here starts with `consult`, `Consult`, `CONSULT_`, `lens`, `Lens` or `LENS_`.
//
// Voice: clear professional voice (CLAUDE.md hard rule): these findings tell a human why a `consult` value is refused.

import { consultRiskPinLine } from "../install/consult-pin.js";

// ── Constants ───────────────────────────────────────────────────────────────────────────────────────────

/** The keys of the `consult` object, a closed set (44 D-03, D-07). Both are optional. */
export const CONSULT_KEYS = Object.freeze(["mode", "lenses"] as const);

/** The closed set of consult modes (CON-06). */
export const CONSULT_MODES = Object.freeze(["single", "panel"] as const);

/** The mode when `consult` or `consult.mode` is absent (CON-02): one consultant, on request only. */
export const CONSULT_DEFAULT_MODE = "single" as const;

/** The closed set of fixed lenses (D-04). Adding or renaming a lens is a recorded decision: users' configs name them. */
export const CONSULT_FIXED_LENSES = Object.freeze(["customer", "finance", "regulator", "risk"] as const);

/** The slot a dynamic lens fills (D-05). The routing pass names the lens; config never does. */
export const CONSULT_DYNAMIC_SLOT = "dynamic" as const;

/** Every lens slot: the four fixed lenses, then the dynamic slot. */
export const CONSULT_LENS_SLOTS = Object.freeze([...CONSULT_FIXED_LENSES, CONSULT_DYNAMIC_SLOT] as const);

/** The keys of the `consult.lenses` object, a closed set (D-07). Both are optional. */
export const CONSULT_LENSES_KEYS = Object.freeze(["allow", "pin"] as const);

/** The most lenses one panel seats (D-06). A Workflow 19 rule stated here once; no config key sets it. */
export const CONSULT_PANEL_CAP = 4;

/** The lens that is never pinned: it joins only when the routing pass says the question calls for it (CON-07, S-08). */
export const CONSULT_RISK_LENS = "risk" as const;

// ── Types ───────────────────────────────────────────────────────────────────────────────────────────────

export type ConsultMode = (typeof CONSULT_MODES)[number];
export type ConsultFixedLens = (typeof CONSULT_FIXED_LENSES)[number];
export type ConsultLensSlot = (typeof CONSULT_LENS_SLOTS)[number];

/** What parseConsultConfig found. `allow` is the effective allow set: all four fixed lenses when none is declared. */
export type ConsultConfigResult =
  | { readonly kind: "absent" }
  | {
      readonly kind: "ok";
      readonly mode: ConsultMode;
      readonly allow: readonly ConsultFixedLens[];
      readonly pin: readonly ConsultFixedLens[];
    }
  | { readonly kind: "invalid"; readonly findings: readonly string[] };

// ── Shared predicates ───────────────────────────────────────────────────────────────────────────────────

/** True for a plain JSON object: not null, not an array. */
function consultIsObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** One value quoted for a finding, so an empty or odd value reads unambiguously. */
function consultQuote(value: unknown): string {
  return typeof value === "string" ? JSON.stringify(value) : String(JSON.stringify(value) ?? typeof value);
}

/** True when `key` is an own property of `obj`. */
function consultHas(obj: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/**
 * The findings for one lens array (`consult.lenses.allow` or `consult.lenses.pin`) and the fixed lenses it names, in
 * order, without repeats. Every entry outside the fixed set and every repeat is refused by name.
 */
function consultLensArray(
  value: unknown,
  label: string,
  nonEmpty: boolean,
  findings: string[],
): ConsultFixedLens[] | null {
  if (!Array.isArray(value) || (nonEmpty && value.length === 0)) {
    findings.push(
      `${label} must be ${nonEmpty ? "a non-empty" : "an"} array of fixed lens names; ` +
        `the fixed lenses are: ${CONSULT_FIXED_LENSES.join(", ")}`,
    );
    return null;
  }
  const lenses: ConsultFixedLens[] = [];
  const seen = new Set<string>();
  for (const entry of value as unknown[]) {
    if (typeof entry !== "string") {
      findings.push(
        `${label} holds ${consultQuote(entry)}, which is not a lens name; ` +
          `the fixed lenses are: ${CONSULT_FIXED_LENSES.join(", ")}`,
      );
      continue;
    }
    if (!(CONSULT_FIXED_LENSES as readonly string[]).includes(entry)) {
      findings.push(
        `${label} names the lens ${consultQuote(entry)}, which is not a fixed lens; the fixed lenses are: ` +
          `${CONSULT_FIXED_LENSES.join(", ")}. Dynamic lenses are chosen by the routing pass, never configured`,
      );
      continue;
    }
    if (seen.has(entry)) {
      findings.push(`${label} names the lens ${consultQuote(entry)} more than once; name each lens once`);
      continue;
    }
    seen.add(entry);
    lenses.push(entry as ConsultFixedLens);
  }
  return lenses;
}

// ── The declaration (44 D-03, D-04, D-06, D-07, S-08) ───────────────────────────────────────────────────

/**
 * The `consult` declaration of a parsed factory.config.json. No `consult` key gives `absent`: the lean `single` mode,
 * and a consult runs only on request (CON-02). Otherwise every rule is checked and every finding names its key path,
 * for example `consult.lenses.pin`, and quotes the allowed set back.
 */
export function parseConsultConfig(config: unknown): ConsultConfigResult {
  if (!consultIsObject(config)) return { kind: "invalid", findings: ["the config must be a JSON object"] };
  if (!consultHas(config, "consult")) return { kind: "absent" };
  const consult = config.consult;
  if (!consultIsObject(consult)) {
    return {
      kind: "invalid",
      findings: [`consult must be an object with the optional keys: ${CONSULT_KEYS.join(", ")}`],
    };
  }

  const findings: string[] = [];
  for (const key of Object.keys(consult)) {
    if (!(CONSULT_KEYS as readonly string[]).includes(key)) {
      findings.push(`consult.${key} is not a known key; the allowed keys are: ${CONSULT_KEYS.join(", ")}`);
    }
  }

  let mode: ConsultMode = CONSULT_DEFAULT_MODE;
  if (consultHas(consult, "mode")) {
    const value = consult.mode;
    if (typeof value === "string" && (CONSULT_MODES as readonly string[]).includes(value)) {
      mode = value as ConsultMode;
    } else {
      findings.push(`consult.mode ${consultQuote(value)} is not a known mode; the allowed modes are: ${CONSULT_MODES.join(", ")}`);
    }
  }

  let allow: readonly ConsultFixedLens[] = CONSULT_FIXED_LENSES;
  let pin: readonly ConsultFixedLens[] = [];
  if (consultHas(consult, "lenses")) {
    const lenses = consult.lenses;
    if (!consultIsObject(lenses)) {
      findings.push(`consult.lenses must be an object with the optional keys: ${CONSULT_LENSES_KEYS.join(", ")}`);
    } else {
      for (const key of Object.keys(lenses)) {
        if (!(CONSULT_LENSES_KEYS as readonly string[]).includes(key)) {
          findings.push(
            `consult.lenses.${key} is not a known key; the allowed keys are: ${CONSULT_LENSES_KEYS.join(", ")}`,
          );
        }
      }
      let allowDeclared = false;
      if (consultHas(lenses, "allow")) {
        const declared = consultLensArray(lenses.allow, "consult.lenses.allow", true, findings);
        if (declared !== null) {
          allow = declared;
          allowDeclared = true;
        }
      }
      if (consultHas(lenses, "pin")) {
        const declared = consultLensArray(lenses.pin, "consult.lenses.pin", false, findings);
        if (declared !== null) {
          for (const lens of declared) {
            if (lens === CONSULT_RISK_LENS) {
              findings.push(consultRiskPinLine());
            } else if (allowDeclared && !allow.includes(lens)) {
              findings.push(
                `consult.lenses.pin names the lens ${consultQuote(lens)}, which consult.lenses.allow does not ` +
                  `allow; the allowed lenses are: ${allow.join(", ")}`,
              );
            }
          }
          if (declared.length > CONSULT_PANEL_CAP - 1) {
            findings.push(
              `consult.lenses.pin names ${declared.length} lenses; it holds at most ${CONSULT_PANEL_CAP - 1}, ` +
                `because a panel seats at most ${CONSULT_PANEL_CAP} lenses (Workflow 19)`,
            );
          }
          pin = declared;
        }
      }
    }
  }

  if (findings.length > 0) return { kind: "invalid", findings };
  return { kind: "ok", mode, allow: Object.freeze([...allow]), pin: Object.freeze([...pin]) };
}

// ── The lens adapters and the lens thread (plan 47-04, CON-06, D-16, D-28) ──────────────────────────────
//
// A lens answer is an audit trail, never memory (D-16). It lives in one file of the context folder's local tier,
// `.grugops/context/<folder>/threads/consultant-<lens>.md`, written once by `node tools/grugops/note.js thread` and
// read by `claim.js done` as the completion of a task a lens adapter claimed (D-28). It is never a sealed note.
//
// The file holds exactly three header lines in this order, `task: TASK`, `lens: LENS`, `at: AT`, then one blank line,
// then the body with one trailing newline. `at` is stamped by the writer, never given on the command line.

/** The role stem of the consultant role file and of every consultant adapter name. */
export const CONSULT_ROLE_STEM = "consultant" as const;

/** The prefix of every adapter name. A test binds it to kit-model's AGENT_ADAPTER_PREFIX, which a host cannot import. */
export const CONSULT_ADAPTER_PREFIX = "grugops-" as const;

/** The prefix of a lens thread file name: `consultant-<lens>.md`. */
export const CONSULT_THREAD_PREFIX = `${CONSULT_ROLE_STEM}-` as const;

/** A lens name: lower-kebab, 1 to 40 characters, starting with a letter. Fixed and dynamic lenses both match it. */
export const LENS_NAME_RE = /^(?=.{1,40}$)[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/** The file name of the thread of `lens`, under the context folder's threads/ directory. */
export function lensThreadFileName(lens: string): string {
  return `${CONSULT_THREAD_PREFIX}${lens}.md`;
}

/** The lens a thread file name names, or null when the name is not `consultant-<lens>.md` with a valid lens name. */
export function lensThreadNameLens(name: string): string | null {
  if (!name.startsWith(CONSULT_THREAD_PREFIX) || !name.endsWith(".md")) return null;
  const lens = name.slice(CONSULT_THREAD_PREFIX.length, -".md".length);
  return LENS_NAME_RE.test(lens) ? lens : null;
}

/**
 * The lens slot of a lens adapter, or null for every other agent. Exactly five names are lens adapters:
 * `grugops-consultant-` followed by one of CONSULT_LENS_SLOTS. The base `grugops-consultant` adapter is not one.
 */
export function lensAdapterSlot(agent: string): ConsultLensSlot | null {
  for (const slot of CONSULT_LENS_SLOTS) {
    if (agent === `${CONSULT_ADAPTER_PREFIX}${CONSULT_ROLE_STEM}-${slot}`) return slot;
  }
  return null;
}

/** One lens thread as the writer stamps it. */
export type LensThread = { readonly task: string; readonly lens: string; readonly at: string; readonly body: string };

/** The text of a lens thread file: the three header lines, one blank line, the body with one trailing newline. */
export function renderLensThread(thread: LensThread): string {
  const body = thread.body.replace(/(?:\r?\n)+$/, "");
  return `task: ${thread.task}\nlens: ${thread.lens}\nat: ${thread.at}\n\n${body}\n`;
}

/** What parseLensThread read. */
export type LensThreadParse =
  | { readonly kind: "ok"; readonly task: string; readonly lens: string; readonly at: string; readonly body: string }
  | { readonly kind: "refused"; readonly reason: string };

/**
 * The reading of a lens thread file. The first three lines must be exactly `task: `, `lens: ` and `at: ` in that
 * order, each once, each with a value that holds no white space; the fourth line must be empty. `at` must parse as a
 * timestamp and `lens` must match LENS_NAME_RE. Anything else is refused with a reason, never guessed.
 */
export function parseLensThread(text: string): LensThreadParse {
  const lines = text.split("\n");
  if (lines.length < 5) return { kind: "refused", reason: "the thread has fewer lines than its three headers and a body" };
  const values: string[] = [];
  for (const [i, key] of (["task", "lens", "at"] as const).entries()) {
    const value = new RegExp(`^${key}: (\\S+)$`).exec(lines[i] as string)?.[1];
    if (value === undefined) {
      return { kind: "refused", reason: `line ${i + 1} of the thread is not a "${key}: VALUE" header` };
    }
    values.push(value);
  }
  if (lines[3] !== "") return { kind: "refused", reason: "line 4 of the thread is not the blank line after the headers" };
  const [task, lens, at] = values as [string, string, string];
  if (!LENS_NAME_RE.test(lens)) return { kind: "refused", reason: `the lens ${JSON.stringify(lens)} is not a lens name` };
  if (Number.isNaN(Date.parse(at))) return { kind: "refused", reason: `the at value ${JSON.stringify(at)} is not a timestamp` };
  const body = lines.slice(4).join("\n").replace(/\n$/, "");
  return { kind: "ok", task, lens, at, body };
}
