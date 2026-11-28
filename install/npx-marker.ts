// install/npx-marker.ts — the npx-mode marker's environment variable name, spelled once
// (phase 46, plan 46-04, D-09).
//
// Node stdlib only (it imports nothing), so every binary in install/ can import it on a host with
// nothing installed.

/**
 * NPX_VERSION_ENV: the environment variable that tells install.js and uninstall.js they run from an
 * npx package. install/grugops.ts (the npm bin) sets it to the running package's version, overriding
 * any exported value; install.js and uninstall.js read it (plan 46-05).
 *
 * Nothing guesses npx mode from `npm_command`, `npm_lifecycle_event` or an `_npx` path: a test run
 * through `npx vitest` leaks those into every child it spawns (46-RESEARCH E1, Anti-Patterns).
 */
export const NPX_VERSION_ENV = "GRUGOPS_NPX_VERSION";
