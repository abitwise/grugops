---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-12-01T17:57:06Z
depth: standard
files_reviewed: 18
files_reviewed_list:
  - .github/workflows/ci.yml
  - .github/workflows/release.yml
  - CONTRIBUTING.md
  - install/README.md
  - install/grugops.js
  - install/grugops.ts
  - install/npx-marker.js
  - install/npx-marker.ts
  - install/npx-mode.test.ts
  - install/packed-install.test.ts
  - install/target-rules.test.ts
  - install/uninstall.js
  - install/uninstall.ts
  - scripts/install-docs.test.ts
  - scripts/release-workflow.test.ts
  - scripts/version-agreement.js
  - scripts/version-agreement.test.ts
  - scripts/version-agreement.ts
findings:
  critical: 0
  warning: 1
  info: 5
  total: 6
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after gap closure 46-24 to 46-26)

**Reviewed:** 2026-12-01T17:57:06Z
**Depth:** standard
**Files Reviewed:** 18
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of `git diff 772dd0fb..HEAD` over the 18 listed files. The range holds plans 46-24 (release.yml concurrency, checkout credentials and SHA pins, ci.yml permissions, the CONTRIBUTING on-main check), 46-25 (npx options in the version and docs guards, the shared SemVer shape, the install/README.md canonical-version and npm-cache wording) and 46-26 (the uninstall unrecorded-runnable source path, the walk-up home refusal wording, the packed-test timeout). The plans fix WR-15, IN-32, IN-33 and IN-03 to IN-12 from 46-REVIEW-DISPOSITION.md. New IDs start at WR-16 and IN-34 so they do not collide with IDs already in the disposition.

What I checked and ran:
- `npm run freshness`: all 103 committed `.js` files match a rebuild, so `install/grugops.js`, `install/npx-marker.js`, `install/uninstall.js` and `scripts/version-agreement.js` match their `.ts` sources.
- `npx vitest run scripts/version-agreement.test.ts scripts/install-docs.test.ts scripts/release-workflow.test.ts install/npx-mode.test.ts`: 4 files, 200 tests, all passed. I did not run `install/packed-install.test.ts`, which runs `npm pack` and ten npx steps.
- Probes in the scratchpad against the committed `scripts/version-agreement.js` and the new `inexactPinFindings` regex (results under IN-37).
- The uninstall walk-up refusal (`install/uninstall.ts:2555-2566`) against install.ts's twin (`install/install.ts:660-668`). The `TARGET_FROM_WALK_UP` const is declared at `:328`, before it is used. The wording matches install's.
- The IN-09 change (`install/uninstall.ts:2956`): `reportUnrecordedFile` (`:2253-2268`) only reads `src` with `isFile`/`sameFileBytes` and never prints it. Every `RUNNABLES_MIRROR` source is under `scripts/runnable-ref/*.js`, which `package.json` `files` ships, so under npx the path names a real file.
- The IN-12 guard counts 10 `npx(`/`checkoutRun(` call sites in `scripts/packed-install-check.ts:292-396`; 10 × 150 000 ms = 1 500 000 ms, which is ≤ 1 560 000 ms. No call sits in a loop.
- `scripts/version-agreement.js` now imports `../install/npx-marker.js`. The package ships both (`install/*.js`, `scripts/*.js`), and `npx-marker` imports nothing.
- The ci.yml top-level `contents: read` is no wider than the called `packed-install.yml` (`permissions: contents: read`), and no ci.yml step needs more.

Assessment: the gap-closure plans fixed what they set out to fix. One fix goes wider in its comment than in its code. The release.yml security header now says no checkout keeps its credentials, but the release run's own `packed-install` jobs come from a reusable workflow that still keeps them. The new test reads only release.yml, so it cannot see this (WR-16). The info items are: pinning stops at the publish job, although the bytes it stages are made elsewhere; one new CONTRIBUTING sentence contradicts how the gate works; the "written here only" SemVer claim is not true; the new docs rule has false positives and disagrees with the version check; and the gates fetch now relies on the repository being public.

## Warnings

### WR-16: release.yml says "no checkout keeps its credentials", but three checkouts in the release run still do, and the new test cannot see them

**File:** `.github/workflows/release.yml:75-77`, `.github/workflows/packed-install.yml:47,74,143`, `scripts/release-workflow.test.ts:476-492`
**Issue:** Plan 46-24 (IN-04) added `persist-credentials: false` to the `gates` and `ci-passed` checkouts. It also changed the SECURITY SHAPE header, which says the test checks it, to read "...and no checkout keeps its credentials (review IN-04, IN-05)". The release run also runs `packed-install: uses: ./.github/workflows/packed-install.yml` (`release.yml:177-180`). The jobs of that reusable workflow (`pack`, `install (ubuntu-latest)`, `install (windows-latest)`, `node-floor`) run inside the release run. Three of their checkouts use the default `actions/checkout@v4` with no `with:` (`packed-install.yml:47`, `:74`, `:143`), so each one leaves the job's `GITHUB_TOKEN` in `.git/config`. Two of those jobs matter most. The `pack` job builds the tarball that `publish` stages. The `install` job runs `scripts/packed-install-check.js`, which runs the packed package's own code through npx, from that checkout. The token is read-only (`contents: read`), so the harm today is small. Still, the header now states a security property the release run does not have. The new test, "every checkout in release.yml sets persist-credentials: false" (`release-workflow.test.ts:476`), walks only `jobNames(RELEASE)`, so it cannot catch the gap or keep it closed. This project's rule is "never fake a passing gate"; a security claim that the test is said to check, but does not, is the same kind of problem.
**Fix:** Close the gap in the workflow and the test. Do not just narrow the comment:
```yaml
# .github/workflows/packed-install.yml — pack, install and node-floor
      - name: Checkout
        uses: actions/checkout@v4
        with:
          persist-credentials: false
```
Then extend the test so it collects checkouts from `PACKED` as well as `RELEASE`, and expects `["pack", "install", "node-floor"]` there. Run `npm run test` on ci.yml's packed-install leg: none of those jobs pushes or fetches, so none needs the token. If the maintainer keeps the credentials in packed-install.yml, change the header to "no checkout in this file keeps its credentials; the reusable packed-install.yml checkouts do".

## Info

### IN-34: SHA pinning stops at the publish job, but the staged bytes are built and uploaded by tag-pinned actions, and a test now forbids pinning them

**File:** `.github/workflows/release.yml:205-208`, `.github/workflows/packed-install.yml:47-62`, `scripts/release-workflow.test.ts:311-315,465-473`
**Issue:** IN-05 pinned `setup-node` and `download-artifact` in `publish` because that job may request an OIDC token. That protects the token. It does not protect the bytes the token signs: `publish` stages `tarball/grugops-<v>.tgz` as downloaded, and checks only its file name (`release.yml:253-256`). That file is built and uploaded by the `pack` job with `actions/checkout@v4`, `actions/setup-node@v4` and `actions/upload-artifact@v4`, all pinned by moving major tag. A retagged action there could change the tarball. The human approves a staged version, not a diff of its contents, so that tarball would be published with provenance. The plan's own test also stands in the way of finishing the job. The new test (`:465-473`) requires `@v4$` for every job outside `publish`, and the packed-install test (`:311-315`) requires `@v4$` for every packed-install step, so pinning the `pack` job fails two tests.
**Fix:** Pin the `pack` job's three actions (and preferably every job in the release run) to full SHAs with a `# v4.x.y` comment. Change both tests to accept `@v4` or `@<40-hex> # v4.x.y`. Or record in the header that the tarball's integrity depends on tag-pinned first-party actions, as an accepted residual.

### IN-35: The new IN-33 sentence says a commit with no `ci` run cannot pass `ci-passed`, but the tag push creates the run the gate requires

**File:** `CONTRIBUTING.md:177-181`
**Issue:** The added text ends: "a release run on a commit with no `ci` run cannot pass `ci-passed`". The same step says earlier (`:137-139`) that "The tag push starts its own `ci` run". `scripts/release-ci-gate.ts:319-320` requires exactly that run (a listed run whose `headBranch` equals the tag), not a branch-push run. A commit with no branch-push run (for example, one that was not the head of its push) still gets a `ci` run when it is tagged, and can pass. The advice to look into a missing run before tagging is still sound, because a `ci.yml` that never starts would not start for the tag either. But the stated reason is wrong, and a reader may make a needless new commit because of it.
**Fix:** Give the real reason: "...find out why before you tag; whatever stopped that run would also stop the run the tag push starts, which `ci-passed` waits for until its 90-minute deadline."

### IN-36: "It is written here only" is not true, and the guard test that backs it catches only one spelling

**File:** `install/npx-marker.ts:19-26`, `install/npx-mode.test.ts:47-66`
**Issue:** The new doc comment says the SemVer shape "is written here only". The same grugops version shape is also in `scripts/packed-install-check.ts:190` (`/^grugops-(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\.tgz$/`, which parses the version from the tarball name) and in `scripts/check-foundation-guards.ts:4258` (`PIN_CONCRETE_VERSION_RE`, for a different pin). Plan 46-25 added another copy in `scripts/install-docs.test.ts:81`. The guard test looks for the literal text `\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?` (capturing group), so a copy spelled with `(?:` passes it, and the existing ones already do. It also skips `*.testkit.ts`, which is emitted tooling.
**Fix:** Import `NPX_VERSION_SHAPE` in `packed-install-check.ts` (for example `basename(tarball).replace(/^grugops-|\.tgz$/g, "")` checked with `NPX_VERSION_SHAPE`), or narrow the comment to "the one shape the launcher, the marker check and the version check share". Have the guard test match `\d+\\.\d+\\.\d+\(\?:?-` (both group spellings), and keep the scan on `.testkit.ts` files.

### IN-37: The inexact-pin rule flags exact pins next to markup, and passes a sentence-ending pin that the version check fails

**File:** `scripts/install-docs.test.ts:78-83`, `scripts/version-agreement.ts:59`
**Issue:** The lookahead after an exact version allows only whitespace, `` ` ``, `'`, `"`, `)`, `]`, `}`, `,`, `;`, `:` or a sentence-ending `.`. Probes:
- `<code>npx grugops@3.1.0-rc.1</code>`, `**npx grugops@3.1.0-rc.1**` and `npx grugops@3.1.0-rc.1!` are each reported as an "inexact npx pin", although each pin is exact.
- `run npx grugops@3.1.0-rc.1.` is accepted by the docs rule on purpose. In README.md, though, `versionAgreementProblems` reports `found "3.1.0-rc.1.", expected "3.1.0-rc.1"`, because `NPX_RE`'s capture `[^\s`'")\]}]*` takes the period.

So the two guards plan 46-25 aligned on npx options still disagree on what ends a pin. No page carries these forms today; the issue is a false positive or a confusing red result the first time one does.
**Fix:** End the exact version on any character that cannot continue a version: `(?=$|[^0-9A-Za-z.+-]|\.(?:$|\s))`. In `version-agreement.ts`, drop one trailing `.` from the captured value before comparing (`x.replace(/\.$/, "")`), or narrow the capture to `[0-9A-Za-z.+-]*` and trim a final `.`. Add `npx grugops@<v>.` to the agreement test's accepted README lines.

### IN-38: With `persist-credentials: false`, the gates job's `git fetch origin main` needs the repository to be public, and a failure there spends the version

**File:** `.github/workflows/release.yml:109-111,121-123`
**Issue:** The new comment says the fetch "needs none, because the repository is public". The release path now depends on that. If the repository is made private, or a mirror runs this workflow, the anonymous `git fetch origin main` fails, `bash -e` fails `gates`, and under D-07 that tag's version is spent. Nothing checks the assumption. The fetch is also close to redundant: the `fetch-depth: 0` checkout at `:103-111` already fetched `refs/heads/*` into `refs/remotes/origin/*`, `main` included, seconds earlier.
**Fix:** Either drop the explicit fetch and test against the `origin/main` the checkout wrote, which needs no credentials at step time. (The CONTRIBUTING test builds the reader's command from the `git fetch origin main` line, so update `release-workflow.test.ts:751-758` with it; the reader's local command should keep its fetch.) Or pass the token to that one command only: `git -c http.extraheader="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)" fetch origin main`, with `GH_TOKEN: ${{ github.token }}` on that step's `env:`.

---

_Reviewed: 2026-12-01T17:57:06Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
