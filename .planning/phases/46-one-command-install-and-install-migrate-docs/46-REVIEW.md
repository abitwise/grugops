---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-11-29T16:06:29Z
depth: standard
files_reviewed: 70
files_reviewed_list:
  - install/grugops.ts
  - install/node-floor.ts
  - install/npx-marker.ts
  - install/host-tools.ts
  - install/install-marker.ts
  - install/install.ts
  - install/uninstall.ts
  - install/user-file.ts
  - install/installer-paths.test-support.ts
  - scripts/packed-install-check.ts
  - scripts/version-agreement.ts
  - scripts/check-audit-register.ts
  - scripts/coordinator-resolution-precheck.ts
  - .github/workflows/ci.yml
  - .github/workflows/packed-install.yml
  - .github/workflows/release.yml
  - package.json
  - .claude-plugin/plugin.json
  - README.md
  - install/README.md
  - CONTRIBUTING.md
  - docs/usage.md
  - docs/how-it-works.md
  - CLAUDE.md
  - docs/audit/28-claim-registry.md
  - install/agents-record.test.ts
  - install/closing-claims.test.ts
  - install/host-tools.test.ts
  - install/installer-cross-version.test.ts
  - install/installer-dry-run.test.ts
  - install/installer-fs-census.test.ts
  - install/installer-kit-home.test.ts
  - install/installer-marker-retention.test.ts
  - install/installer-never-installed.test.ts
  - install/installer-prune.test.ts
  - install/installer-special-files.test.ts
  - install/installer-user-edit.test.ts
  - install/installer-write-set.test.ts
  - install/install.test.ts
  - install/launcher.test.ts
  - install/ledger-provenance.test.ts
  - install/ledger.test.ts
  - install/marker-binding.test.ts
  - install/message-references.test.ts
  - install/migrate-v3-context.test.ts
  - install/migrate-v3-dryrun.test.ts
  - install/migrate-v3-hazards.test.ts
  - install/migrate-v3-rollback.test.ts
  - install/migrate-v3-states.test.ts
  - install/migrate-v3.test.ts
  - install/mode-census.test.ts
  - install/node-floor.test.ts
  - install/npx-mode.test.ts
  - install/opencode-permission.test.ts
  - install/package-manifest.test.ts
  - install/packed-install.test.ts
  - install/path-spelling-census.test.ts
  - install/pre-v3-layout.test.ts
  - install/record-truth.test.ts
  - install/sentinel-block-record.test.ts
  - install/settings-json-provenance.test.ts
  - install/target-rules.test.ts
  - install/uninstall-removal.test.ts
  - scripts/check-audit-register.test.ts
  - scripts/check-foundation-guards.test.ts
  - scripts/context-io.test.ts
  - scripts/generate-role-adapters.test.ts
  - scripts/install-docs.test.ts
  - scripts/release-workflow.test.ts
  - scripts/version-agreement.test.ts
findings:
  critical: 0
  warning: 4
  info: 12
  total: 16
status: issues_found
---

# Phase 46: Code Review Report

**Reviewed:** 2026-11-29T16:06:29Z
**Depth:** standard
**Files Reviewed:** 70
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

Most of the review time went on the product code and the workflows: the npx launcher (`install/grugops.ts`, `node-floor.ts`, `npx-marker.ts`), npx mode in `install.ts` and `uninstall.ts`, the `findRepoTop` walk-up, the target and home refusals, `scripts/packed-install-check.ts`, `scripts/version-agreement.ts`, and `release.yml` and `packed-install.yml`. For the test files that changed only to add the repository marker or re-pin counts, only the diff against `3f84ed8f` was read.

The launcher is small and correct. It runs the Node floor first, dispatches only on a first argument of `uninstall`, overrides `GRUGOPS_SRC` and `GRUGOPS_NPX_VERSION`, passes the exit code back and re-raises a signal. The npx-marker check fails closed. In the workflows, the tag name reaches scripts only through `env:`, and only the publish job holds `id-token: write`. No dependency cache is used, and the staged tarball is the tested artifact. No step could be shown to allow expression injection.

There are no blockers. Two warnings are installer behaviour, both reproduced with dry runs in a scratch folder:
- A stray `TARGET` environment variable silently overrides the git-top-level default, and `findRepoTop` accepts a target that does not exist. Together they create and install into a subfolder.
- The new default target hides an install that an earlier version wrote into a subfolder. Uninstall then reports success after removing nothing.

The other two warnings are release-pipeline gaps: nothing checks that CI passed on the tagged commit, and the OIDC publish job is not bound to a protected environment.

## Warnings

### WR-01: A stray `TARGET` environment variable redirects the install, and a nonexistent target inside a repository passes the not-a-repository refusal

**File:** `install/install.ts:607-613`, `install/install.ts:3875`, `install/user-file.ts:478-489`, `README.md:22`
**Issue:** `defaultTarget()` puts `process.env.TARGET` ahead of the `findRepoTop(process.cwd())` walk-up, and the launcher passes the whole environment through to the child. `TARGET` is a very generic name: it is often exported by Makefiles, cross-compilation setups and CI images. `findRepoTop` walks up through folders that do not exist, because `isGitEntry` on a missing path returns false and the walk continues. So a relative `TARGET` that names a missing folder resolves inside the current repository, the D-14 check passes, and `mkdirp` creates the folder (`install.ts:1493`). Reproduced in a scratch repository:

```
cd r && TARGET=x86_64-unknown-linux-gnu node install/install.js --claude --yes --dry-run
target: .../r/x86_64-unknown-linux-gnu
```

The README promises that the command "installs at the repository's git top level"; here the install goes into a new subfolder instead, with no warning. A mistyped `--target ./repo/sbu` behaves the same way. The install is additive and reversible, so this is not data loss, but the target is wrong and the user is not told.
**Fix:** Refuse a `--target` or `TARGET` that does not exist as a directory (or require it to exist before the D-14 check). Under npx, also say on stderr when `TARGET` came from the environment, or ignore `TARGET` there:
```ts
if (!existsSync(TARGET) || !statSync(TARGET).isDirectory()) {
  process.stderr.write(`refusing: ${TARGET} is not an existing folder${process.env.TARGET && !ARG_TARGET ? " (from the TARGET environment variable)" : ""}.\n`);
  process.exit(1);
}
```

### WR-02: The new top-level default hides an install that an earlier version wrote into a subfolder; uninstall reports "complete" after removing nothing

**File:** `install/uninstall.ts:318`, `install/install.ts:607-613`
**Issue:** Before phase 46, a checkout run with no `--target` installed into the current folder. Someone who installed from `repo/sub` therefore has `repo/sub/.grugops/install.json`. Now, from `repo/sub`:
- `uninstall` targets `repo`, which has no marker. It prints `.grugops/install.json (the install marker): not present, so there was nothing to remove` and `== uninstall complete ==`, and exits 0 (reproduced). The real install in `repo/sub` is untouched, but the user is told the uninstall is done.
- `install` targets `repo` and lays down a second install at the top level (reproduced with `--dry-run`: `target: .../r`).

Nothing is deleted. But the uninstall exits 0 when it did nothing, which is not true to what happened, and a re-install makes a duplicate.
**Fix:** In both binaries, prefer the nearest folder between `cwd` and the top level that holds `.grugops/install.json`. At minimum, warn when `cwd` (or a folder between `cwd` and the top level) holds an install marker but the chosen target is a different folder:
```ts
const top = findRepoTop(process.cwd());
const markerHere = nearestMarkerDir(process.cwd(), top); // walk cwd -> top, first dir with .grugops/install.json
const def = markerHere ?? top ?? process.cwd();
```

### WR-03: The release gates do not require CI to have passed on the tagged commit

**File:** `.github/workflows/release.yml:23,81-91`, `CONTRIBUTING.md:61-62`
**Issue:** The gates check version agreement, that the commit is an ancestor of `main`, build freshness and the packed install. The full vitest suite is not run (line 23 says "ordinary CI on main covers it"), and nothing checks that the `ci` run on `$GITHUB_SHA` succeeded. That precondition rests only on CONTRIBUTING step 2 ("wait for the `ci` workflow to be green"). The 3.1.0-rc.1 release record (`CONTRIBUTING.md`, Release record) shows it was not met: `test (windows-latest)` "was still running its Vitest step when the release was approved." A tag on a `main` commit with red tests stages without complaint.
**Fix:** Add a gate step that asks the checks API for the tagged commit and fails unless the required `ci` jobs concluded `success`. It needs `checks: read` on that job only, and the SHA is passed through `env:`:
```yaml
- name: CI passed on the tagged commit
  env: { GH_TOKEN: ${{ github.token }}, SHA: ${{ github.sha }} }
  run: |
    gh api "repos/$GITHUB_REPOSITORY/commits/$SHA/check-runs?per_page=100" \
      --jq '[.check_runs[] | select(.name=="test (ubuntu-latest)") | .conclusion] | any(.=="success")' | grep -qx true
```
Alternatively, run `npm test` in the gates job.

### WR-04: The OIDC publish job is not bound to a protected environment, so the gates can be bypassed by an edited `release.yml`

**File:** `.github/workflows/release.yml:105-111`
**Issue:** npm trusted publishing matches the repository and the workflow filename, plus an environment only when one is configured. The publish job declares no `environment:`, so npm cannot be requiring one; if it did, the rc.1 publish would have failed. Anyone with write access can therefore push a branch whose `release.yml` adds a branch or `workflow_dispatch` trigger and drops `needs: packed-install`. That run mints an OIDC token npm accepts and stages arbitrary bytes. It skips the tag check, the on-`main` check and the tested-tarball guarantee the header promises ("the bytes a human approves are the bytes the gates tested"). The `npm stage approve` with two-factor authentication is still the backstop. But `npm stage list` shows every stage as "GitHub Actions (trusted automation)", so the approver cannot tell a gated stage from an ungated one.
**Fix:** Add `environment: npm-release` to the publish job. Restrict that environment's deployment refs to `v*` tags (optionally with required reviewers), and set the npm trusted-publisher entry to require the environment `npm-release`. Also make the tag ruleset that CONTRIBUTING calls "Optional hardening" required.

## Info

### IN-01: The `latest` dist-tag points at a version that does not install

**File:** `CONTRIBUTING.md` (Release record, `npm view grugops dist-tags`), `install/README.md:105-106`
**Issue:** `latest` is `3.1.0-rc.0`, which "has no command and does not install". Any unpinned `npx grugops` (from a blog post, shell history, or a user who skips the pin) fails with npm's "could not determine executable to run" error. This is registry state, not code, and moving the tag is a human decision.
**Fix:** A human runs `npm deprecate grugops@3.1.0-rc.0 "does not install; use the version in the README"` and/or moves `latest`.

### IN-02: A plain `vX.Y.Z` tag always stages under `latest`, even for an older release line

**File:** `.github/workflows/release.yml:148`
**Issue:** A patch to an older line (for example `v3.0.1` after `3.1.0`) would move `latest` backwards. The approver sees the dist-tag only if they read `npm stage view`.
**Fix:** Compare the version with the current `latest` (`npm view grugops dist-tags.latest`) and stage older versions under a line tag such as `v3.0-latest`.

### IN-03: `concurrency: group: release` cancels a pending release when a third tag is pushed

**File:** `.github/workflows/release.yml:57-59`
**Issue:** GitHub keeps one pending run per group and cancels any earlier pending run. If three tags are pushed in quick succession, the middle one's run is cancelled, and D-07 forbids re-tagging it.
**Fix:** Use `group: release-${{ github.ref_name }}`, or document that tags must be pushed one run at a time.

### IN-04: The publish job checks out the repository for no reason, and checkouts keep credentials

**File:** `.github/workflows/release.yml:113-114`, `.github/workflows/release.yml:66-71`
**Issue:** The publish job stages a downloaded tarball and uses nothing from the checkout. Every `actions/checkout` also writes the job token into `.git/config` (`persist-credentials` defaults to true). In the gates job that token is readable by `npm ci` lifecycle scripts.
**Fix:** Drop the checkout from `publish`, and set `persist-credentials: false` on the other checkouts.

### IN-05: Actions are pinned by major tag in the job that holds `id-token: write`

**File:** `.github/workflows/release.yml:114,117,129`
**Issue:** `actions/checkout@v4`, `actions/setup-node@v4` and `actions/download-artifact@v4` run with an OIDC-capable token. A moved tag would run new code there. They are first-party actions and staging still needs human approval, so the risk is low.
**Fix:** Pin these three to full commit SHAs, with a version comment.

### IN-06: `ci.yml` declares no `permissions:`

**File:** `.github/workflows/ci.yml:23-26`
**Issue:** The `test` job gets the repository's default token permissions, which can be write-all on older repositories. The called `packed-install.yml` lowers its own permissions, but `ci.yml` itself does not.
**Fix:** Add `permissions: { contents: read }` at the top of `ci.yml`.

### IN-07: The version and docs guards miss some pinned or tag forms

**File:** `scripts/version-agreement.ts:55`, `scripts/install-docs.test.ts:58,65-67`
**Issue:**
- `NPX_RE` requires `npx grugops@` with nothing in between. A stale pin written as `npx -y grugops@3.0.0` or `npx --yes grugops@…` in README.md is not compared with the version.
- `install-docs.test.ts` refuses `@latest` but not `@next` or a range (`grugops@3`, `grugops@^3`). Outside README.md (for example in install/README.md or docs/), such a command passes both guards.

**Fix:** Allow npx options in `NPX_RE` (`npx(?:\.cmd)?(?:\s+-\S+)*\s+grugops@(...)`). Make the docs guard require an exact `\d+\.\d+\.\d+(-…)?` or the `<version>` placeholder after `grugops@`.

### IN-08: Some failure messages under npx still print the npm cache path

**File:** `install/install.ts:1079,4852,5189,9174,9179,9205,9210,9254`
**Issue:** `install/README.md` (around line 119) says the `source:` line never names a folder in npm's cache, and packed-install-check fails any npx step whose output names the cache (INST-05). But the kit-source error messages still name `join(GRUGOPS_SRC, …)`, which under npx is the cache folder. These lines print only on failure, so the packed check never exercises them. The cache path is useful for diagnosis, but this departs from the stated rule.
**Fix:** Either use `SOURCE_NAME` plus the relative path under npx, or record in INST-05 that diagnostic paths are an accepted exception.

### IN-09: Uninstall names the npx source as a pseudo-path

**File:** `install/uninstall.ts:2871`
**Issue:** `${SOURCE_NAME}/${srcRel}` gives strings like `npm:grugops@3.1.0-rc.1/tools/grugops/claim.js`, which read like a path that exists nowhere.
**Fix:** Write `${srcRel} in npm:grugops@<v>` under npx.

### IN-10: Uninstall's home refusal does not say when the walk-up found the home directory

**File:** `install/uninstall.ts:2541-2548`
**Issue:** When `~` is a dotfiles repository and uninstall runs from a non-repository folder under it, the walk-up picks `~`. The message says "the target is your home directory", though the user named no target. `install.ts` has the walk-up wording (`TARGET_FROM_WALK_UP`); uninstall does not.
**Fix:** Track whether the target came from the walk-up, and use the same sentence as install.

### IN-11: The same SemVer shape is written three times, and install/README.md names a different canonical source from the version check

**File:** `install/grugops.ts:33`, `install/npx-marker.ts:155`, `scripts/version-agreement.ts:52`, `install/README.md:8`
**Issue:**
- The launcher's `SEMVER` and `NPX_VERSION_SHAPE` are the same regex, kept apart. If one changes alone, the launcher can set a marker that `install.js` then refuses with exit 2.
- install/README.md says "`agent-factory/VERSION` is canonical", while `version-agreement.ts` treats `package.json` as canonical. Harmless while they agree, but contradictory.

**Fix:** Export the shape from `npx-marker.ts` and import it in the launcher after the floor. Make the README name `package.json` as the canonical version, or make both say "all equal".

### IN-12: `packed-install.test.ts` gives ten sequential npx steps a 170-second test timeout

**File:** `install/packed-install.test.ts:47-59`
**Issue:** The check runs about ten npx or installer steps, each with its own 150-second limit (`STEP_TIMEOUT_MS`). On a slow or loaded machine the total can exceed 170 seconds. `spawnSync` blocks the worker, so vitest only reports the timeout after the child returns, which makes this a likely source of flaky failures. Whether it actually goes over the limit is `UNKNOWN - verify`; this review did not time a run.
**Fix:** Raise the test timeout to cover the step budget (for example 600 seconds), or lower `STEP_TIMEOUT_MS`.

---

_Reviewed: 2026-11-29T16:06:29Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
