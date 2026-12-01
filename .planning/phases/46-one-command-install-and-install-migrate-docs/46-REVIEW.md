---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-12-01T09:55:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - CONTRIBUTING.md
  - scripts/release-workflow.test.ts
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after gap closure 46-23)

**Reviewed:** 2026-12-01T09:55:00Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of `git diff d8be0a6a..HEAD -- CONTRIBUTING.md scripts/release-workflow.test.ts`, which holds plan 46-23 (commits 298e7b32 and d4e5ce44). The plan set out to fix WR-14 from the prior review. I checked the new paragraph against `.github/workflows/release.yml` (the `gates` job runs `git fetch origin main` and `git merge-base --is-ancestor "$GITHUB_SHA" origin/main` at `:119-120`, and `ci-passed` has `needs: gates` at `:152`) and against "Never re-tag, never reuse a version" (`CONTRIBUTING.md:250-254`, D-07).

What was run:
- `npx vitest run scripts/release-workflow.test.ts`: 97 tests pass. The full suite was not run.
- Each of the five phrases the new test asserts was counted in the flattened CONTRIBUTING.md (same `joined`/`flatOf` transform): each occurs exactly once, so no assertion can be met by other text.
- `git rev-list --count origin/main..main` printed `7`, and `git merge-base --is-ancestor HEAD origin/main` failed, in this working copy. This is the state WR-15 below describes.

There are no blockers. WR-14 is fixed (see below). There is one new warning: the new paragraph's choice between its two cases turns on "on `main`", which it does not define, and the most likely reason the check prints nothing (a commit on the local `main` that is not pushed) lands in the "wait" case. There are two info findings.

### Status of the prior finding

- **WR-14, fixed.** `CONTRIBUTING.md:164-167` now separates the two cases. A commit not on `main` is not tagged, because `gates` fails its on-main check and, under D-07 (`:252-254`, "the release run fails after the tag was pushed"), the version is spent. A commit on `main` waits for its run to be listed. Both consequences match `release.yml`: `ci-passed` and `packed-install` both `needs: gates`, so a failed on-main check stops the run before anything waits or stages. Those `needs:` lines and the `merge-base` line are already pinned elsewhere in the test file (`release-workflow.test.ts:360`, `:384-388`), so the comment at `:713` stays true while those tests pass. The test (`:710-720`) asserts the new wording and that the old clause "and the gate would wait: push it" is gone.

## Warnings

### WR-15: "If it is on `main`" does not say which `main`, and a commit on the local `main` that is not pushed falls into the "wait" case, which leads back to the WR-14 failure

**File:** `CONTRIBUTING.md:164-167`; pinned by `scripts/release-workflow.test.ts:714-718`
**Issue:** The paragraph chooses between "not on `main` yet, do not tag ... Push `main` first" and "on `main`, wait until its run is listed". The `gates` job tests ancestry against `origin/main` after `git fetch origin main` (`release.yml:119-120`), that is, GitHub's `main`. The paragraph names neither, and it gives no command to tell the two cases apart. The check prints nothing most often when the maintainer has committed on the local `main` and not pushed it, which is the state of this working copy now (`origin/main..main` is 7 commits). A maintainer on the local `main` reads "it is on `main`" and takes the second case:

1. They wait for a run to be listed. No run is listed, because nothing was pushed, so the wait does not end.
2. Step 2 already says "The release can start without waiting for the `main` push run to finish" (`CONTRIBUTING.md:148`). A maintainer who gives up waiting can take that as leave to tag.
3. Pushing the tag sends the commit but not `main`, the on-main check in `gates` fails, and the version is spent. That is the outcome WR-14 set out to prevent.

**Fix:** Name GitHub's `main` and give the same check the `gates` job runs, then pin it in the test:

~~~markdown
   If the check prints nothing, no `ci` push run is listed for that commit yet. Check whether
   the commit is on GitHub's `main`, the same test the release run's `gates` job makes:

   ```sh
   git fetch origin main && git merge-base --is-ancestor "$sha" origin/main && echo "on main" || echo "not on main"
   ```

   If it prints `not on main`, do not tag: the release run's `gates` job would fail its on-main
   check and the version would be spent. Push `main` first. If it prints `on main`, wait until its
   run is listed and run the check again.
~~~

```ts
expect(CONTRIBUTING).toContain('git merge-base --is-ancestor "$sha" origin/main');
expect(flat).toContain("if it prints not on main, do not tag");
```

## Info

### IN-32: The on-main condition is stated only for an empty output, but a commit pushed only on a feature branch prints green lines

**File:** `CONTRIBUTING.md:150-151`, `:164-171`
**Issue:** Step 2 says every `ci` push run on the commit counts, "branch runs included" (`:150`). A commit pushed only on a feature branch therefore has a listed run, the check prints a line, and bullet 1 (`:171`) calls a `completed/success` ubuntu job "ready". The only sentence that says a commit not on `main` must not be tagged is inside the empty-output paragraph, so a reader may take it to apply only when the check prints nothing. Step 2's first words, "Push `main`." (`:134`), still cover this case, so this is not a warning.
**Fix:** State the on-main condition once, independent of the output. For example, put the WR-15 `merge-base` command before the run check, with a sentence such as "Tag only a commit on GitHub's `main`; the `gates` job fails any other, and the version is spent." The empty-output paragraph can then keep only the wait case.

### IN-33: "Wait until its run is listed" gives no point at which to stop waiting

**File:** `CONTRIBUTING.md:166-167`
**Issue:** The "on `main`" case says to wait for the run and check again, with no limit and no next step if the run never appears. A push to `main` that starts no `ci` run (for example, Actions disabled for the repository, or a `ci.yml` that no longer matches the push; whether a skip instruction in the commit message also suppresses the tag-push run is `UNKNOWN - verify`) leaves the maintainer waiting with no guidance. The release run would face the same gap and end only at the gate's 90-minute backstop.
**Fix:** Add one sentence, such as "If no run is listed a few minutes after the push, open the Actions tab for that push and find out why before you tag; a release run on a commit with no `ci` run cannot pass `ci-passed`."

---

_Reviewed: 2026-12-01T09:55:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
