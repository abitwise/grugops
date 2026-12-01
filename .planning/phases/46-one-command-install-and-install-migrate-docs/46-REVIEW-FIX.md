---
phase: 46-one-command-install-and-install-migrate-docs
fixed_at: 2026-12-01T18:52:00Z
review_path: .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW.md
iteration: 1
findings_in_scope: 1
fixed: 1
skipped: 0
status: all_fixed
---

# Phase 46: Code Review Fix Report

**Fixed at:** 2026-12-01T18:52:00Z
**Source review:** .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 1 (WR-16; fix scope critical_warning, so IN-34 to IN-38 were not touched)
- Fixed: 1
- Skipped: 0

## Fixed Issues

### WR-16: release.yml says "no checkout keeps its credentials", but three checkouts in the release run still do, and the new test cannot see them

**Files modified:** `.github/workflows/packed-install.yml`, `.github/workflows/release.yml`, `scripts/release-workflow.test.ts`
**Commit:** 1311d78a
**Applied fix:** I applied the review's primary fix, not the narrower comment change.

- Test first. In `scripts/release-workflow.test.ts`, the credentials test now finds every local reusable workflow that release.yml calls (`uses: ./.github/workflows/<file>`). It asserts that the list is exactly `["packed-install.yml"]`, collects checkouts from release.yml and from each called file, and expects `{"release.yml": ["gates", "ci-passed"], "packed-install.yml": ["pack", "install", "node-floor"]}`. It then requires `persist-credentials: false` on every one of those checkouts. The test still asserts that the publish job has no checkout. Before the workflow change it failed for the expected reason: "the packed-install.yml pack checkout keeps no token in .git/config".
- Workflow change. The `pack`, `install` and `node-floor` checkouts in `.github/workflows/packed-install.yml` now each have `with: persist-credentials: false`.
- Headers. The SECURITY SHAPE header in packed-install.yml now says that no checkout keeps its credentials and why (these jobs also run inside the release run, and none of them pushes or fetches). The release.yml header now says the property covers the whole run, the called packed-install.yml included (IN-04, IN-05, WR-16). This keeps the literal `persist-credentials: false` out of the release.yml header, so plan 46-24's count of that key in release.yml (2) is unchanged.

**Why no job needs the token (checked):**
- `pack`: runs `npm pack` only. `package.json` has no `prepack`, `prepare`, `pack` or `postpack` script, so packing runs no git command. The upload step uses the artifact service, not the git token.
- `install` (ubuntu and windows): runs `node scripts/packed-install-check.js --tarball tarball --checkout .`. The only git command in `scripts/packed-install-check.ts` is `git init -q` in fresh temp directories (line 209), which has no remote. A grep of `install/*.ts` found no git `fetch`, `pull`, `push`, `ls-remote` or `clone` call. The only `push` is a verb in the ask-rule table in `install/checkpoint-ask-rules.ts:83`, not a command that runs. The download step uses the artifact service.
- `node-floor`: runs `node <entry> --check` on three local files, with no git command.
- `windows-npx-cmd` has no checkout and was not changed.

**Verification (all run in the main checkout, because `workflow.use_worktrees` is false, so no worktree was created; TMPDIR was set to a scratchpad directory):**
- Tier 1: I re-read the three checkout steps and both headers.
- Tier 2: both workflow files parse as YAML (`python3 yaml.safe_load`).
- `npx vitest run scripts/release-workflow.test.ts`: 1 failed before the workflow fix (the new assertion), then 101 of 101 passed. No other test file reads `packed-install.yml`. A grep across `scripts/` and `install/` found it only in `release-workflow.test.ts`, `release.yml` and `ci.yml`.
- `npx tsc --noEmit` and `npx tsc -p tsconfig.tests.json`: clean.
- `npm run freshness`: all 103 committed `.js` files match a rebuild. The edited `.ts` is a test file, which compiles to no committed `.js`.
- I did not run the full suite or `install/packed-install.test.ts`, as instructed. The workflows themselves have not run on GitHub. The claim that each job works without the token rests on the reading above and needs one CI run on ci.yml's packed-install leg to confirm.

**Status note:** this is a configuration and test change, not a logic change, so it is recorded as fixed. A human should still check the next ci.yml run's `pack`, `install (ubuntu-latest)`, `install (windows-latest)` and `node-floor` jobs before treating WR-16 as closed in 46-REVIEW-DISPOSITION.md.

---

_Fixed: 2026-12-01T18:52:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
