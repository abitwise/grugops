---
phase: 46-one-command-install-and-install-migrate-docs
fixed_at: 2026-12-01T19:11:18Z
review_path: .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW.md
iteration: 1
findings_in_scope: 6
fixed: 6
skipped: 0
status: all_fixed
---

# Phase 46: Code Review Fix Report

**Fixed at:** 2026-12-01T19:11:18Z
**Source review:** .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 6 (IN-34 to IN-39, all Info; fix scope `all`)
- Fixed: 6
- Skipped: 0

Two fixes, IN-34 and IN-38, correct the text only. Each finding offers a code change that needs a policy decision: whether to SHA-pin the `pack` job's actions, and whether to depend on the repository staying public. The text now states the real constraint and records it as an open decision. The behavior is unchanged, and a human still needs to decide both.

## Fixed Issues

### IN-34: SHA pinning stops at the publish job, but the staged bytes are built and uploaded by tag-pinned actions, and a test now forbids pinning them

**Files modified:** `.github/workflows/release.yml`, `.github/workflows/packed-install.yml`
**Commit:** d2e5397b
**Applied fix:** Text only. The release.yml SECURITY SHAPE header now says the publish job's SHA pins protect its OIDC token, not the tarball's bytes. Every other job pins its actions by major tag (`@v4`), the `pack` job that builds and uploads the staged tarball included, and the tests require that. The packed-install.yml header says the same about its actions. Pinning them is recorded as an open decision. No action pin and no test changed.
**Status:** fixed: text only. Pinning the `pack` actions needs a human decision.

### IN-35: The new IN-33 sentence says a commit with no `ci` run cannot pass `ci-passed`, but the tag push creates the run the gate requires

**Files modified:** `CONTRIBUTING.md`, `scripts/release-workflow.test.ts`
**Commit:** 9ad6b743
**Applied fix:** Test first. The IN-33 test now requires the real reason and rejects the old sentence. It failed (1 of 101) before the edit to CONTRIBUTING.md. The sentence now reads: "whatever stopped that run would also stop the run the tag push starts, which `ci-passed` waits for until its 90-minute deadline (review IN-33, IN-35)."

### IN-36: "It is written here only" is not true, and the guard test that backs it catches only one spelling

**Files modified:** `install/npx-marker.ts`, `install/npx-marker.js`, `install/npx-mode.test.ts`, `scripts/packed-install-check.ts`, `scripts/packed-install-check.js`
**Commit:** 2a75347b
**Applied fix:** Test first. The guard test now matches the capturing `(` and the non-capturing `(?:` spelling of the pre-release group. It also scans `.testkit.ts` files, and a premise checks that they are in the scan set. A new case checks the pattern itself: both spellings match, and the release-tag shape does not. Before the code change, the guard failed by naming `scripts/packed-install-check.ts`. Then:
- `packed-install-check.ts` imports `NPX_VERSION_SHAPE` and checks the version it reads from `grugops-<v>.tgz` against it, so it no longer keeps its own copy of the shape. A probe with `grugops-3.1.tgz` still prints `FAIL tarball: ... is not named grugops-<version>.tgz`.
- The npx-marker doc comment no longer says "written here only". It names every user of the shape. It also names `scripts/check-foundation-guards.ts`, whose `PIN_CONCRETE_VERSION_RE` is the `@playwright/mcp` pin. That is a separate rule with its own reasons, so it keeps its own pattern. The guard test allows exactly that file, with a comment saying why.

One older comment is now out of date. In `scripts/check-foundation-guards.test.ts` (around lines 2516-2517 and 3214-3216), the dated module-count notes still say `packed-install-check.ts` "imports node: builtins only". Those notes describe the module as of 2026-11-28. They were left as they are, the same way the version-agreement.ts notes were left when it gained the same import. The two-reader import test (`-t "LANG-07"`, 17 passed) still agrees on the new import.

### IN-37: The inexact-pin rule flags exact pins next to markup, and passes a sentence-ending pin that the version check fails

**Files modified:** `scripts/install-docs.test.ts`, `scripts/version-agreement.ts`, `scripts/version-agreement.js`, `scripts/version-agreement.test.ts`
**Commit:** cee9a704
**Applied fix:** Test first. New quiet docs lines: `<code>npx grugops@3.1.0-rc.1</code>`, `**npx grugops@3.1.0-rc.1**`, `npx grugops@3.1.0-rc.1!` and `run npx grugops@3.1.0-rc.1.`. There is also a new firing line, `npx grugops@3.1.0+build`. New version-agreement cases cover the same four exact pins, a stale `run npx grugops@3.0.0.` (reported as `"3.0.0"`) and a range `npx grugops@^3` (reported as `"^3"`). Five cases failed before the fix. Then:
- `inexactPinFindings` ends an exact version at any character that cannot continue a version: `(?=$|[^0-9A-Za-z.+-]|\.(?:$|\s))`.
- `version-agreement.ts` passes each README npx capture through a new `npxPinOf`. It ends the pin at that same place and drops one sentence-ending `.`. When a capture starts with such a character, `npxPinOf` returns it whole, so a range or a placeholder is reported as written. The `abitwise/grugops#v` plugin-ref capture is unchanged, because the finding does not cover it.
**Status:** fixed: requires human verification (this changes a matching rule).

### IN-38: With `persist-credentials: false`, the gates job's `git fetch origin main` needs the repository to be public, and a failure there spends the version

**Files modified:** `.github/workflows/release.yml`
**Commit:** 05e40d62
**Applied fix:** Text only. The gates checkout comment used to say the fetch "needs none, because the repository is public". It now says the fetch is anonymous and works only while the repository is public. In a private repository or a mirror, the fetch fails, `gates` fails, and the tag's version is spent (D-07). Nothing checks that the repository is public, and dropping the fetch or giving it a token is recorded as an open decision. Neither of the review's code options was applied:
- Dropping the fetch depends on `actions/checkout@v4` with `fetch-depth: 0` writing `refs/remotes/origin/main`. That was not confirmed by a GitHub run (`UNKNOWN - verify`), and a wrong guess there would spend a release version.
- Passing a token to that one command is a credentials policy choice.
**Status:** fixed: text only. The behavior change needs a human decision.

### IN-39: The new credentials test misses a job whose name line carries a comment, and a `persist-credentials` line outside `with:`

**Files modified:** `scripts/release-workflow.test.ts`
**Commit:** 86e3e120
**Applied fix:** Test first. The checkout check moved, unchanged, into the module-level `checkoutsOf` and `checkoutCredentialProblems`. Planted cases were added, and four of them passed the old logic, which they should not:
- a job name line with a trailing comment
- a job name line with trailing whitespace
- `persist-credentials` under `env:`
- `persist-credentials` under `env:` after a `with:` block

The `jobNames`/`jobBlock` case also failed. Then:
- `jobNames` and `jobBlock` read job lines through `JOB_LINE_RE` (`/^ {2}([A-Za-z0-9_-]+):\s*(?:#.*)?$/`).
- `checkoutCredentialProblems` counts every checkout `uses:` line in each file against the ones the parser found.
- It requires a `with:` block, and `persist-credentials: false` must be inside that block.
- The real-files test now asserts `checkoutCredentialProblems(files)` is empty.

The plain-checkout and `persist-credentials: true` cases already failed under the old logic, and they still do.

## Verification

All gates ran in the main checkout, `/home/olger/projects/public/grugops` on `main`. `workflow.use_worktrees` is `false`, so no worktree was made, and the results can be reproduced from this tree.

- `npx tsc` was run after each `.ts` change. Then `npm run freshness`: "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources."
- `npx tsc --noEmit` and `npx tsc --noEmit -p tsconfig.tests.json`: clean.
- `npx vitest run scripts/release-workflow.test.ts scripts/install-docs.test.ts scripts/version-agreement.test.ts install/npx-mode.test.ts install/packed-install.test.ts`: 5 files, 218 tests passed.
- `npx vitest run scripts/check-foundation-guards.test.ts -t "LANG-07"`: 17 passed. This includes the test that the two import readers agree.
- `node scripts/check-foundation-guards.js`: ALL CHECKS PASSED.
- `node scripts/version-agreement.js`: PASS, 3.1.0-rc.1 in 11 places.
- Both workflow files parse as YAML (Python `yaml.safe_load`).
- The full vitest suite was not run (per instructions).
- No GitHub run has exercised the workflow text changes. They are comments only.

---

_Fixed: 2026-12-01T19:11:18Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
