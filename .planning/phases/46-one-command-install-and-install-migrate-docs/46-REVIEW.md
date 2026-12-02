---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-12-02T12:14:39Z
depth: standard
files_reviewed: 19
files_reviewed_list:
  - .claude-plugin/plugin.json
  - .github/workflows/packed-install.yml
  - .github/workflows/release.yml
  - CONTRIBUTING.md
  - README.md
  - agent-factory/VERSION
  - docs/audit/28-claim-registry.md
  - install/README.md
  - install/npx-marker.js
  - install/npx-marker.ts
  - install/npx-mode.test.ts
  - package.json
  - scripts/install-docs.test.ts
  - scripts/packed-install-check.js
  - scripts/packed-install-check.ts
  - scripts/release-workflow.test.ts
  - scripts/version-agreement.js
  - scripts/version-agreement.test.ts
  - scripts/version-agreement.ts
findings:
  critical: 0
  warning: 3
  info: 5
  total: 8
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after the IN-34 to IN-39 fixes and the 3.1.0-rc.2 bump)

**Reviewed:** 2026-12-02T12:14:39Z
**Depth:** standard
**Files Reviewed:** 19
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

Scope: `git diff d5bdcfba..HEAD` over the 19 listed files. The range holds the six review-fix commits (d2e5397b to 86e3e120), the version bump to `3.1.0-rc.2` (8c222a02) and the `3.1.0-rc.2` release record (6a7da76d).

What I checked and what held:

- **Committed `.js`:** `npm run freshness` prints "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources". None of `install/npx-marker.js`, `scripts/packed-install-check.js` or `scripts/version-agreement.js` is hand-edited.
- **Version bump:** `node scripts/version-agreement.js v3.1.0-rc.2` prints `PASS version agreement: 3.1.0-rc.2 in 12 places`. `package-lock.json` moved too (both root fields read `3.1.0-rc.2`). The local tag `v3.1.0-rc.2` points at `d503842af98825f5cba6a4a4085f35b95fa439e0`, the commit the release record names. No `3.1.0-rc.1` is left in a shipped text. The ones that remain are test fixtures and dated comments.
- **Targeted tests:** `npx vitest run scripts/release-workflow.test.ts scripts/install-docs.test.ts scripts/version-agreement.test.ts install/npx-mode.test.ts` passes 4 files and 216 tests.
- **IN-34, IN-35, IN-38 (text only):** the new header and comment text matches the source. Every action in `packed-install.yml` is `@v4`. The tests require `@v4$` (`release-workflow.test.ts:413`, `:571`). `ci.yml` runs on every `push`, tags included, so the IN-35 sentence ("whatever stopped that run would also stop the run the tag push starts") holds.
- **IN-36:** `packed-install-check.ts` now reads the version from the tarball name with `NPX_VERSION_SHAPE`. This accepts the same names as before. The shared import only works from a checkout, which is how `packed-install.yml:96` runs it.
- **IN-39:** `JOB_LINE_RE` and `checkoutCredentialProblems` close both mutations from the last review. One less likely bypass remains (IN-44).

New findings: three warnings and five info items.

- **WR-17:** the IN-37 fix says the docs rule and the version check now end a pin at the same place. Probes show they still disagree.
- **WR-18:** the claim registry row touched by the bump still says `latest` points at `3.1.0-rc.0`. `CONTRIBUTING.md` contradicts that twice.
- **WR-19:** the `3.1.0-rc.2` record is the first release after the trusted publisher began requiring `npm-release`. It leaves out what "Protecting the publish job" step 5 requires it to record.

Not reviewed (outside the file list): `CHANGELOG.md` still has an empty `## [Unreleased]` and no entry for any `3.1.0-rc.*`, although `3.1.0-rc.1` and `3.1.0-rc.2` are published. Whether rc versions get changelog entries is a project choice, `UNKNOWN - verify`.

## Warnings

### WR-17: The IN-37 fix claims the docs rule and the version check end a pin at the same place, but they disagree for release versions, and the docs rule treats release and pre-release versions differently

**File:** `scripts/install-docs.test.ts:72-85`, `scripts/version-agreement.ts:137-148,194`, `scripts/version-agreement.test.ts:150-156`
**Issue:** The `inexactPinFindings` lookahead accepts a `.` only before end of line or whitespace: `\.(?:$|\s)`. `npxPinOf` drops one trailing `.` whatever follows it. For a pre-release version this difference is hidden. The pre-release class `[0-9A-Za-z.-]+` swallows the sentence-ending dot, and the lookahead then sees the next character. A release version has no pre-release part, so it cannot hide the dot. I ran the two regexes as committed on `(run npx grugops@<v><tail>`:

| line | docs rule | version check |
|---|---|---|
| `...@3.1.0.)`, `...@3.1.0.**`, `...@3.1.0.,`, `...@3.1.0.</code>` | **flags it as inexact** | agrees (`3.1.0`) |
| `...@3.1.0-rc.1.)`, `...@3.1.0-rc.1.**`, `...@3.1.0-rc.1.,` | quiet | agrees |
| `...@3.1.0-rc.1..` | quiet | **red** (`3.1.0-rc.1.`) |
| `...@3.1.0-.` | quiet | **red** (`3.1.0-`) |

So the doc comments at `install-docs.test.ts:78` ("scripts/version-agreement.ts ends a README pin at the same place") and `version-agreement.ts:138` are false. The same README line passes or fails the docs rule depending on whether the version has a pre-release part. The first final release (`3.1.0`) is where this first shows up. Every new quiet case uses `3.1.0-rc.1`, so no test covers a release version. That is how the gap passed the fix.
**Fix:** Keep one definition of where a pin ends. Export `npxPinOf` (and `NPX_RE`'s capture) from `version-agreement.ts`, and build the docs rule from it, so both guards use the same code:

```ts
// scripts/install-docs.test.ts
import { npxPinOf } from "./version-agreement.js";
import { NPX_VERSION_SHAPE } from "../install/npx-marker.js";
const NPX_PIN_RE = /(?<![\w.-])npx(?:\.cmd)?(?:\s+-\S+)*\s+grugops@([^\s`'")\]}]*)/g;
export function inexactPinFindings(text: string): number[] {
  return text.split("\n").flatMap((line, i) =>
    [...line.matchAll(NPX_PIN_RE)].some((m) => { const pin = npxPinOf(m[1]); return pin !== "<version>" && !NPX_VERSION_SHAPE.test(pin); }) ? [i + 1] : []);
}
```

Add release-version quiet cases (`run npx grugops@3.1.0.`, `(npx grugops@3.1.0.)`, `**npx grugops@3.1.0**`) to both test files.

### WR-18: Claim registry row C-28-004 says `latest` still points at `3.1.0-rc.0`, and CONTRIBUTING.md contradicts that twice

**File:** `docs/audit/28-claim-registry.md:183`
**Issue:** The bump commit (8c222a02) edited this line to add "RE-MEASURED 2026-12-01 for the move to `3.1.0-rc.2`". It kept: "WHAT THIS ROW STILL DOES NOT CLAIM: that `latest` points at `3.1.0-rc.1`; it still points at `3.1.0-rc.0`, which does not install, and moving it is a human decision." The repository says otherwise:
- `CONTRIBUTING.md:341-343` (the 3.1.0-rc.1 record): "On 2026-11-29, after the approval, the maintainer moved `latest` to `3.1.0-rc.1`".
- `CONTRIBUTING.md:36-37` (History): "On 2026-11-29 the maintainer moved `latest` to `3.1.0-rc.1`".
- `CONTRIBUTING.md:306-307` (the new 3.1.0-rc.2 record): `{"latest": "3.1.0-rc.1", "next": "3.1.0-rc.2"}`.

The row is `status: true`, and the registry is the proof trail. A present-tense statement there that the repository itself refutes is the kind of drift the registry exists to stop. The row's "REGISTRY" part also still measures only rc.1.
**Fix:** Replace the stale sentence with the measured state and its date: "REGISTRY, read 2026-12-02 (CONTRIBUTING.md, 3.1.0-rc.2 record): `npm view grugops dist-tags --json` printed `{"latest": "3.1.0-rc.1", "next": "3.1.0-rc.2"}`. WHAT THIS ROW STILL DOES NOT CLAIM: that `latest` points at the README's version `3.1.0-rc.2`; moving it is a human decision."

### WR-19: The 3.1.0-rc.2 release record leaves out what "Protecting the publish job" step 5 requires, and names no approver

**File:** `CONTRIBUTING.md:282-322` (against `:73-75` and `:127-128`)
**Issue:** `3.1.0-rc.2` is the first release after step 4: the record says the trusted publisher was replaced to require `npm-release`. Step 5 (`:127-128`) says: "record in the release record that the `publish` job ran in `npm-release`, with the link to the run, and which of steps 1 to 4 were done and when". The section intro (`:73-75`) says "a named human performs them, and the release record says when each was done". The new record:
- does not say when steps 1 to 3 were done, or by whom. Step 1 limits the environment to `v*` tags. Step 2 is the tag ruleset, which the text calls "required": without it, anyone with write access can start a stage. 46-UAT.md test 1 says the agent applied steps 1 and 2 with `gh api` on 2026-11-30 (deployment policy 68834987, ruleset 28377435). It also says "The CONTRIBUTING.md release record does not yet say when these steps were done." The record still does not. An agent did the steps, while the section says a named human performs them. The record should state that plainly, not leave it out.
- does not say that `publish` ran in `npm-release`. A successful stage under a publisher that requires the environment implies it, but step 5 asks for it to be recorded.
- does not name who ran `npm stage approve`. The 3.1.0-rc.1 record does ("Olger approved it with `npm stage approve` and two-factor authentication"). The 3.1.0-rc.2 record has only the registry's publish time. D-03 says a named human approves.

This is the audit trail for the "humans decide" guarantee on publishing. Without it, the record does not show that the protections the release.yml header relies on (`:40-43`) existed when the version was staged.
**Fix:** Add lines to the 3.1.0-rc.2 record, written only from what the maintainer confirms. Where the record cannot confirm a fact, mark it `UNKNOWN - verify`:
- "Steps 1 and 2 of 'Protecting the publish job': applied on 2026-11-30 by the agent with `gh api` (deployment policy 68834987 `{v*, tag}`; ruleset 28377435 'release tags v*', active), read back the same day; required reviewers not added. Step 3: <commit/date>. Step 4: <date/time>."
- "`publish` ran in the environment `npm-release`: <run/job link>."
- "Approval: <name> ran `npm stage approve c91857e5-...` with two-factor authentication" (or `UNKNOWN - verify`).

## Info

### IN-40: The version-agreement.ts header still says README pins are compared exactly with no trimming, which npxPinOf now contradicts

**File:** `scripts/version-agreement.ts:23-26,36-39`
**Issue:** The header says `<x>` "runs to the next whitespace, backtick, quote or closing bracket", and "THE COMPARISON IS EXACT. No trimming beyond the one trailing LF of VERSION". Since cee9a704, every README npx capture goes through `npxPinOf`. That cuts the capture at the first character that cannot continue a version and drops one trailing `.`. So `npx grugops@3.1.0-rc.2;x` and `npx grugops@3.1.0-rc.2@beta` now agree, although npm reads neither as that version. The header is the gate's contract, and it no longer describes the gate.
**Fix:** Update the README bullet: "for `npx` pins, `<x>` is cut at the first character that cannot continue a version, and one sentence-ending `.` is dropped (npxPinOf, review IN-37); the plugin ref runs to the next whitespace, backtick, quote or closing bracket". Narrow "THE COMPARISON IS EXACT" to say that this cut is the only other trimming.

### IN-41: Claim rows C-28-005, C-28-091 and C-28-092 now quote `3.1.0-rc.2`, but their evidence and caveats still name `3.1.0-rc.1`

**File:** `docs/audit/28-claim-registry.md:209,1509,1522`
**Issue:** The bump updated the quoted README blocks, but not the mechanisms that back them:
- C-28-005 measures the registry copy as `npx --yes grugops@3.1.0-rc.1 ...` and the packed check as "the 3.1.0-rc.1 tree".
- C-28-091 says `claude plugin validate .` ran "with `version` `3.1.0-rc.1`". Its "WHAT THIS ROW STILL DOES NOT CLAIM" names "the `#v3.1.0-rc.1` marketplace pin", which README.md no longer contains. It proves "the tag itself exists" only for `v3.1.0-rc.1`.
- C-28-092 cites "(3) `npx grugops@3.1.0-rc.1 --migrate`".

Evidence for rc.2 is in the repository: the release record (`CONTRIBUTING.md:291-293`) says the five `packed-install` jobs passed on the rc.2 commit, and the tag `v3.1.0-rc.2` exists. C-28-004 got a "RE-MEASURED" line for rc.2. These three did not.
**Fix:** Give each row a dated rc.2 line that names what was re-measured, or says plainly that rc.1 evidence is carried forward. Change C-28-091's caveat and its tag proof to `#v3.1.0-rc.2` / `git ls-remote origin refs/tags/v3.1.0-rc.2`. A live `git ls-remote` result was not read in this review, `UNKNOWN - verify`.

### IN-42: The IN-36 guard finds only one spelling of the character class, and a test file still keeps its own copy of the "one shared" shape

**File:** `install/npx-mode.test.ts:52,69-79`, `install/npx-marker.ts:19-27`, `scripts/install-docs.test.ts:83`
**Issue:** `SHAPE` now matches `(` or `(?:`. It still needs the literal class `[0-9A-Za-z.-]`, a `+` and a trailing `?`. A copy written as `[0-9a-zA-Z.-]`, `[\w.-]`, `[0-9A-Za-z-.]` or `(?<pre>-...)` passes the guard. The scan still leaves out `*.test.ts` files, and `scripts/install-docs.test.ts:83` keeps its own `\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?`. That copy is the docs rule for grugops pins. The new npx-marker comment says "the one shape the grugops version checks share" and lists every user except this one. WR-17 is an example of the drift this allows.
**Fix:** The WR-17 fix removes the copy in install-docs.test.ts. Then either loosen `SHAPE` to `\\d\+\\\.\\d\+\\\.\\d\+\((?:\?:|\?<\w+>)?-\[[^\]]*\]\+\)` or narrow the comment's claim to the files the guard actually checks.

### IN-43: NPX_VERSION_SHAPE is called SemVer, but it admits versions SemVer and npm reject

**File:** `install/npx-marker.ts:19-28`
**Issue:** `/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/` accepts `3.1.0-.`, `3.1.0-rc..1`, `3.1.0--` and `3.1.0-01` (I checked each with `node`). SemVer 2.0.0 §9 forbids empty identifiers and leading zeros in numeric identifiers. The rewritten comment presents this as the one shape the launcher, the marker check, the version check and now the packed-install check share. A typo such as `3.1.0-rc.01` in a bump passes `version-agreement`. `RELEASE_TAG_RE` (`-rc\.\d+`) and the workflow tag filter also accept it. npm's own validation of that version is `UNKNOWN - verify` here. Ordinary CI's packed-install run on the `main` push would probably catch it before a tag, but that is not certain.
**Fix:** Use the SemVer pre-release grammar: `/^\d+\.\d+\.\d+(?:-(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*)?$/`, which still has no build part. Also bring `MAJOR.MINOR.PATCH` in line with SemVer's no-leading-zero rule. Add `3.1.0-rc.01` and `3.1.0-.` to the refused list in `npx-mode.test.ts:60`.

### IN-44: checkoutCredentialProblems still misses a quoted `uses:` value, and jobNames misses a quoted job key

**File:** `scripts/release-workflow.test.ts:50,116,141-160`
**Issue:** `CHECKOUT_USES_RE` (`/^\s*(?:- )?uses:\s*actions\/checkout@/`) needs the value to be unquoted. YAML and GitHub accept `uses: "actions/checkout@v4"` or `uses: 'actions/checkout@v4'`. Such a step is left out of both the independent count and the parser, so a default checkout that keeps its token passes `checkoutCredentialProblems`. Likewise `JOB_LINE_RE` reads `  extra:` but not `  "extra":`, so a quoted job key also slips past the "exactly N jobs" tests. Both shapes are unusual. But this test backs the credential claim in two file headers, and IN-39 was fixed to close this kind of bypass.
**Fix:** Allow optional quotes in both patterns: `/^\s*(?:- )?uses:\s*["']?actions\/checkout@/` and `/^ {2}["']?([A-Za-z0-9_-]+)["']?:\s*(?:#.*)?$/`. Add one planted leak case for each.

---

_Reviewed: 2026-12-02T12:14:39Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
