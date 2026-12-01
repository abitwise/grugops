---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-12-01T07:50:53Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - .github/workflows/release.yml
  - CONTRIBUTING.md
  - scripts/release-ci-gate.js
  - scripts/release-ci-gate.ts
  - scripts/release-workflow.test.ts
findings:
  critical: 0
  warning: 1
  info: 0
  total: 1
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after gap closure 46-22)

**Reviewed:** 2026-12-01T07:50:53Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of `git diff 2967498d..HEAD` on the five files of plan 46-22 (commits e3602454..e4d774ef). The plan set out to close the prior review's IN-29, IN-30 and IN-31 and to add a sentence to CONTRIBUTING.md step 2 on what an empty output of the check means. I read each diff hunk and the code around it: the `ci-passed` comment block and the `gates` job of `.github/workflows/release.yml`, the header of `scripts/release-ci-gate.ts` and `ciGateVerdict` check 3, "Each release" step 2 and "Never re-tag, never reuse a version" in CONTRIBUTING.md, and the 46-19 to 46-22 describes in `scripts/release-workflow.test.ts`.

What was run:
- `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts`: 223 tests pass. The full suite was not run.
- `npm run freshness`: all 103 committed `.js` files match a rebuild of their sources. The `.js` header diff matches the `.ts` header diff line for line.
- `gh run list --help` (gh 2.103.3) lists `--commit`, `--event` and `--limit`, the flags the step-2 check uses.

There are no blockers. All three prior findings are fixed (see below). There is one new warning: the new empty-output sentence in step 2 gives the wrong consequence for its own example. When the commit is not pushed, a tag would not make the gate wait. The `gates` job would fail its on-main check, and under "Never re-tag, never reuse a version" that spends the version. The new test pins the wrong wording.

### Status of the prior findings

- **IN-29, fixed.** `flatOf` is defined once, at module scope next to `joined` (`release-workflow.test.ts:42`). Both local copies are gone. Every describe that flattens text (46-19, 46-20, 46-21 and 46-22) uses that one definition (`:615`, `:635`, `:640`, `:652-662`, `:689-706`, `:712`, `:725-736`). No inline `joined(...).toLowerCase().replaceAll` copy is left.
- **IN-30, fixed.** The gate header (`release-ci-gate.ts:36-40`, and the same text in `release-ci-gate.js`) and the `ci-passed` comment block (`release.yml:128-131`) now give the lasting reason: a run's own conclusion includes the windows leg, which "failed every run when this gate was written", so a gate on the run's conclusion "would tie every release to that leg". A grep for "today", "fails every" and "every run" in the three files finds no claim tied to the present. The new 46-22 describe asserts that none of the three files contains "every run today" or "failure today", and that the gate header and release.yml both contain the lasting reason. `joined` strips the YAML `#` and the TS `//` markers, so the wrapped phrases match.
- **IN-31, fixed.** The step-2 meanings test now also asserts "that run is ready, whatever its own conclusion" (bullet 1) and "once the run is completed, re-run it" (bullet 3) (`release-workflow.test.ts:694-695`). Both match the flattened bullets at `CONTRIBUTING.md:169` and `:173`, and each phrase appears only once in the file, so the assertions cannot be met by other text.

## Warnings

### WR-14: The empty-output sentence says "the gate would wait" for an unpushed commit, but tagging that commit fails `gates` and spends the version

**File:** `CONTRIBUTING.md:164-165`; pinned by `scripts/release-workflow.test.ts:710-715`
**Issue:** The new sentence reads: "If the check prints nothing, no `ci` push run is listed for that commit yet (for example, it is not pushed), and the gate would wait: push it, or wait for the run to be listed." The plan's key link checks "the gate would wait" against `ciGateVerdict` check 3 on its own (no tag-push run listed → wait). In a release run the gate does not run on its own. `ci-passed` has `needs: gates` (`release.yml:152`), and the `gates` job runs `git merge-base --is-ancestor "$GITHUB_SHA" origin/main` (`release.yml:117-118`). For the example the sentence gives, a commit that is not pushed:

1. The maintainer reads "the gate would wait" and tags.
2. Pushing the tag sends the commit to GitHub, but `main` does not contain it, so the on-main check in `gates` fails at once.
3. `ci-passed` never runs and nothing waits.
4. "Never re-tag, never reuse a version" (`CONTRIBUTING.md:250-252`) says that when "the release run fails after the tag was pushed, the fix ships as the next version number". So the version is spent.

The advice "push it" is right, but the stated consequence is wrong. It tells the maintainer that tagging too early is harmless, when it is not. The only case where "the gate would wait" holds is a commit already on `main` whose run GitHub has not listed yet. That case is safe to tag, because the tag-push run satisfies check 3 and the `main` push run is counted once it is listed. The sentence does not tell the two cases apart. The test locks in the wrong clause: it asserts "and the gate would wait: push it, or wait for the run to be listed".

**Fix:** Separate the two cases and give each its real consequence. Then change the test to assert the new wording. For example:

```markdown
   If the check prints nothing, no `ci` push run is listed for that commit yet. If the commit
   is not on `main` yet, do not tag: the release run's `gates` job would fail its on-main check
   and the version would be spent. Push `main` first. If it is on `main`, wait until its run is
   listed and run the check again.
```

```ts
expect(flat).toContain("if the check prints nothing, no ci push run is listed for that commit yet");
expect(flat).toContain("if the commit is not on main yet, do not tag");
expect(flat).toContain("would fail its on-main check and the version would be spent");
expect(flat).not.toContain("and the gate would wait: push it");
```

---

_Reviewed: 2026-12-01T07:50:53Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
