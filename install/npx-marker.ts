// install/npx-marker.ts — the npx-mode marker: its environment variable name, spelled once (phase 46, plan 46-04,
// D-09), its one validator, the source spelling an npx install records (plan 46-05, D-10), and the one SemVer
// shape every version check uses (plan 46-25).
//
// Node stdlib only (it imports nothing), so every binary in install/ can import it on a host with
// nothing installed.

/**
 * NPX_VERSION_ENV: the environment variable that tells install.js and uninstall.js they run from an
 * npx package. install/grugops.ts (the npm bin) sets it to the running package's version, overriding
 * any exported value; install.js and uninstall.js read it and accept it only through npxVersionProblem
 * (plan 46-05).
 *
 * Nothing guesses npx mode from `npm_command`, `npm_lifecycle_event` or an `_npx` path: a test run
 * through `npx vitest` leaks those into every child it spawns (46-RESEARCH E1, Anti-Patterns).
 */
export const NPX_VERSION_ENV = "GRUGOPS_NPX_VERSION";

/**
 * NPX_VERSION_SHAPE: the one version shape, SemVer MAJOR.MINOR.PATCH with an optional pre-release and no build part.
 * It is the one shape the grugops version checks share. The launcher (install/grugops.ts) checks its package.json
 * version with it before it sets the marker, npxVersionProblem accepts the marker only in this shape, the version
 * agreement check (scripts/version-agreement.ts) requires package.json `version` to have it, and the packed-install
 * check (scripts/packed-install-check.ts) reads the version from the tarball name with it, so they cannot disagree on
 * what a version looks like. scripts/check-foundation-guards.ts keeps its own pattern for the @playwright/mcp pin,
 * which is a separate rule (review IN-36).
 */
export const NPX_VERSION_SHAPE = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

/**
 * npxVersionProblem (plan 46-05, D-09, threat T-46-11): why `marker`, a non-empty value of NPX_VERSION_ENV, does not
 * select npx mode, or null when it does. `packageJsonText` is the text of `<GRUGOPS_SRC>/package.json` (null when that
 * file did not read as a regular file).
 *
 * The marker selects npx mode only when it is exactly a version (no trimming: a value with surrounding whitespace is
 * not the launcher's) and the running source's package.json names the package `grugops` at that same version, which
 * is what the launcher read before it set the marker. The check is against package.json, not agent-factory/VERSION,
 * because package.json is what the launcher read. Pure: no I/O.
 */
export function npxVersionProblem(marker: string, packageJsonText: string | null): string | null {
  if (!NPX_VERSION_SHAPE.test(marker)) return `${NPX_VERSION_ENV} is not a version (${JSON.stringify(marker).slice(0, 80)})`;
  if (packageJsonText === null) return "the running source has no readable package.json";
  let parsed: unknown;
  try {
    parsed = JSON.parse(packageJsonText);
  } catch {
    return "the running source's package.json is not the grugops package";
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed) || (parsed as { name?: unknown }).name !== "grugops") {
    return "the running source's package.json is not the grugops package";
  }
  const version = (parsed as { version?: unknown }).version;
  if (version !== marker) {
    return `${NPX_VERSION_ENV} says ${marker} but the running source is grugops@${typeof version === "string" ? version : JSON.stringify(version ?? null).slice(0, 80)}`;
  }
  return null;
}

/**
 * npxSourceSpec (plan 46-05, D-10): the source an npx run names, `npm:grugops@<version>`. install.js records it as the
 * marker's `source` and both binaries print it on their `source:` banner line in place of the npm cache path, which
 * npm may delete. Later readers must keep accepting this spelling (it lands in users' committed install records).
 */
export function npxSourceSpec(version: string): string {
  return `npm:grugops@${version}`;
}
