---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-12-01T19:03:12Z
depth: standard
files_reviewed: 11
files_reviewed_list:
  - .github/workflows/packed-install.yml
  - .github/workflows/release.yml
  - scripts/release-workflow.test.ts
  - CONTRIBUTING.md
  - install/npx-marker.ts
  - install/npx-mode.test.ts
  - scripts/install-docs.test.ts
  - scripts/version-agreement.ts
  - scripts/packed-install-check.ts
  - scripts/check-foundation-guards.ts
  - scripts/release-ci-gate.ts
findings:
  critical: 0
  warning: 0
  info: 6
  total: 6
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after the WR-16 fix, commit 1311d78a)

**Reviewed:** 2026-12-01T19:03:12Z
**Depth:** standard
**Files Reviewed:** 11 (3 changed; 8 re-read only to re-check the findings carried forward)
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of `git diff be02a3d2..HEAD` over `.github/workflows/packed-install.yml`, `.github/workflows/release.yml` and `scripts/release-workflow.test.ts`. Only commit 1311d78a changed source in that range. It is the WR-16 fix. The other files in `files_reviewed_list` were re-read only to re-check IN-34 to IN-38.

**WR-16: resolved.** I checked each of the three claims:

- **No job in packed-install.yml needs git credentials after checkout.** The `pack`, `install` and `node-floor` checkouts now set `persist-credentials: false` (`packed-install.yml:47-50`, `:76-79`, `:147-150`). `windows-npx-cmd` has no checkout. The only git command in `scripts/packed-install-check.ts` is `git init -q` in a fresh temp directory (`:209`). A grep of `install/*.ts` found no git `fetch`, `pull`, `push`, `clone`, `ls-remote` or `remote` call; the `push` hits are comments and the ask-rule table (`install/checkpoint-ask-rules.ts:83`). `package.json` has no `prepack`, `prepare` or `postpack` script, so `npm pack` runs no git command. The `windows-npx-cmd` job runs `git init -q` only.
- **The test fails when a called workflow's checkout keeps credentials.** `npx vitest run scripts/release-workflow.test.ts` passes 101 of 101. I then copied the workflows and the test to the scratchpad and changed only the copied `packed-install.yml`:
  - With `persist-credentials` removed from `install`, the test failed: "the packed-install.yml install checkout keeps no token in .git/config".
  - With `pack` set to `persist-credentials: true`, it failed the same way.
  - A new plain job with a default checkout failed this test and "has exactly the four planned jobs".
  - Two less likely shapes still pass; see IN-39.
- **The header claim is now true.** Every checkout in the release run sets `persist-credentials: false`: `gates` and `ci-passed` in release.yml, and `pack`, `install` and `node-floor` in the called packed-install.yml. `publish` and `windows-npx-cmd` have none. The new header in packed-install.yml ("none of them pushes or fetches") matches the source.

One limit, which the fix report also states: commit 1311d78a is not on any remote branch yet (`git branch -r --contains 1311d78a` is empty), so no GitHub run has run the credential-free checkouts. The reasoning above is a reading of the code, not a green run. That run will confirm it the first time it happens.

**Carried forward.** I re-checked IN-34, IN-35, IN-36, IN-37 and IN-38 against the current source. All five still hold, so none was dropped. I updated their line numbers to the current files; their substance is unchanged. IN-34's tag-pinned `pack` actions are still there. The WR-16 fix added a `with:` block to the `pack` checkout but did not pin it.

**New.** One Info finding, IN-39, on two gaps in the new credentials test. No new warning or critical.

## Info

### IN-34: SHA pinning stops at the publish job, but the staged bytes are built and uploaded by tag-pinned actions, and a test now forbids pinning them

**File:** `.github/workflows/release.yml:207-209,258-261`, `.github/workflows/packed-install.yml:43-65`, `scripts/release-workflow.test.ts:311-315,465-473`
**Issue:** IN-05 pinned `setup-node` and `download-artifact` in `publish` because that job may request an OIDC token. That protects the token. It does not protect the bytes the token signs. `publish` stages `tarball/grugops-<v>.tgz` as downloaded and checks only its file name (`release.yml:258-261`). The `pack` job builds and uploads that file with `actions/checkout@v4`, `actions/setup-node@v4` and `actions/upload-artifact@v4`, each pinned by a moving major tag. A retagged action there could change the tarball. The human approves a staged version, not a diff of its contents, so that tarball would be published with provenance. The plan's own tests also block finishing the job. The release test (`:465-473`) requires `@v4$` for every job outside `publish`, and the packed-install test (`:311-315`) requires `@v4$` for every packed-install step, so pinning the `pack` job fails two tests.
**Fix:** Pin the `pack` job's three actions to full SHAs with a `# v4.x.y` comment, and preferably every job in the release run. Change both tests to accept `@v4` or `@<40-hex> # v4.x.y`. Or record in the header that the tarball's integrity depends on tag-pinned first-party actions, as an accepted residual risk.

### IN-35: The new IN-33 sentence says a commit with no `ci` run cannot pass `ci-passed`, but the tag push creates the run the gate requires

**File:** `CONTRIBUTING.md:177-181`
**Issue:** The added text ends: "a release run on a commit with no `ci` run cannot pass `ci-passed`". The same step says earlier (`:137-139`): "The tag push starts its own `ci` run". `scripts/release-ci-gate.ts:319` requires exactly that run, a listed run whose `headBranch` equals the tag, not a branch-push run. Take a commit with no branch-push run, for example one that was not the head of its push. It still gets a `ci` run when it is tagged, and it can pass. The advice to look into a missing run before tagging still holds, because a `ci.yml` that never starts would not start for the tag either. But the stated reason is wrong, and a reader may make a needless new commit because of it.
**Fix:** Give the real reason: "...find out why before you tag; whatever stopped that run would also stop the run the tag push starts, which `ci-passed` waits for until its 90-minute deadline."

### IN-36: "It is written here only" is not true, and the guard test that backs it catches only one spelling

**File:** `install/npx-marker.ts:19-26`, `install/npx-mode.test.ts:47-66`
**Issue:** The doc comment says the SemVer shape "is written here only". The same version shape also appears in `scripts/packed-install-check.ts:190` (`/^grugops-(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\.tgz$/`, which parses the version from the tarball name) and in `scripts/check-foundation-guards.ts:4258` (`PIN_CONCRETE_VERSION_RE`, for a different pin). Plan 46-25 added another copy in `scripts/install-docs.test.ts:81`. The guard test looks for the literal text `\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?`, which is a capturing group. A copy spelled with `(?:` passes it, and the existing copies are spelled that way. The test also skips `*.testkit.ts` files, which are emitted tooling.
**Fix:** Import `NPX_VERSION_SHAPE` in `packed-install-check.ts`, for example by checking `basename(tarball).replace(/^grugops-|\.tgz$/g, "")` against it. Or narrow the comment to "the one shape the launcher, the marker check and the version check share". Have the guard test match `\d+\\.\d+\\.\d+\(\?:?-` so it finds both group spellings, and keep scanning `.testkit.ts` files.

### IN-37: The inexact-pin rule flags exact pins next to markup, and passes a sentence-ending pin that the version check fails

**File:** `scripts/install-docs.test.ts:78-83`, `scripts/version-agreement.ts:59`
**Issue:** After an exact version, the lookahead allows only whitespace, `` ` ``, `'`, `"`, `)`, `]`, `}`, `,`, `;`, `:` or a sentence-ending `.`. Probes:
- `<code>npx grugops@3.1.0-rc.1</code>`, `**npx grugops@3.1.0-rc.1**` and `npx grugops@3.1.0-rc.1!` are each reported as an "inexact npx pin", although each pin is exact.
- The docs rule accepts `run npx grugops@3.1.0-rc.1.` on purpose. In README.md, though, `versionAgreementProblems` reports `found "3.1.0-rc.1.", expected "3.1.0-rc.1"`, because the capture in `NPX_RE`, `[^\s`'")\]}]*`, takes the period.

So the two guards that plan 46-25 aligned on npx options still disagree on what ends a pin. No page uses these forms today. The first page that does will get a false positive or a confusing red result.
**Fix:** End the exact version on any character that cannot continue a version: `(?=$|[^0-9A-Za-z.+-]|\.(?:$|\s))`. In `version-agreement.ts`, drop one trailing `.` from the captured value before comparing (`x.replace(/\.$/, "")`), or narrow the capture to `[0-9A-Za-z.+-]*` and trim a final `.`. Add `npx grugops@<v>.` to the README lines the agreement test accepts.

### IN-38: With `persist-credentials: false`, the gates job's `git fetch origin main` needs the repository to be public, and a failure there spends the version

**File:** `.github/workflows/release.yml:110-112,126-129`
**Issue:** The comment says the fetch "needs none, because the repository is public". The release path now depends on that. If the repository is made private, or a mirror runs this workflow, the anonymous `git fetch origin main` fails, `bash -e` fails `gates`, and under D-07 that tag's version is spent. Nothing checks the assumption. The fetch is also close to redundant: the `fetch-depth: 0` checkout at `:104-112` already fetched `refs/heads/*` into `refs/remotes/origin/*`, `main` included, seconds earlier.
**Fix:** One option is to drop the explicit fetch and test against the `origin/main` the checkout wrote, which needs no credentials when the step runs. The CONTRIBUTING test builds the reader's command from the `git fetch origin main` line, so update it at `release-workflow.test.ts:768-791` too. The reader's local command should keep its fetch. The other option is to pass the token to that one command only: `git -c http.extraheader="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)" fetch origin main`, with `GH_TOKEN: ${{ github.token }}` on that step's `env:`.

### IN-39: The new credentials test misses a job whose name line carries a comment, and a `persist-credentials` line outside `with:`

**File:** `scripts/release-workflow.test.ts:74-82,476-506`
**Issue:** The WR-16 test finds checkouts job by job. It uses `jobNames`, which accepts only a line that matches `/^ {2}[A-Za-z0-9_-]+:$/`, and `jobBlock`, which looks for the exact line `  <name>:`. It then requires the line `          persist-credentials: false` somewhere in the step. I ran two mutations on a scratch copy of `packed-install.yml`, and the whole file still passed, 101 of 101:
- An added job `  extra: # note` with a default `actions/checkout@v4`. The trailing comment hides the job from `jobNames`. So neither this test nor "has exactly the four planned jobs" sees it, and that checkout keeps its token. Trailing whitespace after the colon hides a job the same way.
- The `install` checkout's `with:` renamed to `env:`. The key then sets an environment variable, not the checkout input, so the checkout keeps its token. The step still contains the exact line the test looks for.

Both shapes are unlikely. The ordinary regressions fail as they should: a dropped key, `true`, or a new plain job (see the Summary). But this test now backs a security claim in two file headers. It should not pass on a shape that breaks that claim.
**Fix:** Count every checkout in each file independently of the job parser, and require the key under `with:`:
```ts
for (const [file, text] of files) {
  const all = text.split("\n").filter((line) => /^\s*(- )?uses:\s*actions\/checkout@/.test(line)).length;
  expect(checkoutsOf(text).length, `${file}: every checkout sits in a job the parser reads`).toBe(all);
  for (const { job, step } of checkoutsOf(text)) {
    const w = step.indexOf("        with:");
    expect(w, `${file} ${job}: the checkout has a with: block`).toBeGreaterThan(0);
    const rest = step.slice(w + 1);
    const end = rest.findIndex((l) => l.trim() !== "" && indentOf(l) <= 8);
    const inputs = end < 0 ? rest : rest.slice(0, end);
    expect(inputs, `${file} ${job}: persist-credentials is a checkout input`).toContain("          persist-credentials: false");
  }
}
```
Also make `jobNames` and `jobBlock` accept an optional trailing comment and whitespace (`/^ {2}([A-Za-z0-9_-]+):\s*(#.*)?$/`), so the "exactly N jobs" tests cannot be bypassed either.

---

_Reviewed: 2026-12-01T19:03:12Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
