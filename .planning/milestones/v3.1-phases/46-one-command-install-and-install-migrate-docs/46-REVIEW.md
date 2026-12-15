---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-12-02T13:10:52Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - CONTRIBUTING.md
  - docs/audit/28-claim-registry.md
  - scripts/install-docs.test.ts
  - scripts/version-agreement.js
  - scripts/version-agreement.test.ts
  - scripts/version-agreement.ts
findings:
  critical: 0
  warning: 2
  info: 3
  total: 5
status: issues_found
---

# Phase 46: Code Review Report

**Reviewed:** 2026-12-02T13:10:52Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

This is an incremental re-review of quick task 261202-hv5 (commits 5e26db54, d70861c9, 85adba46, 5707bf83), diffed against b77f3670. The task fixed the previous review's WR-17, WR-18 and WR-19. IN-40 to IN-44 were deferred by the maintainer and are not raised again.

**WR-17 is fixed.** `npxPinOf` and the new `npxPinsIn` are exported from `scripts/version-agreement.ts`. `inexactPinFindings` now reads each line with `npxPinsIn` and judges the pin with `NPX_VERSION_SHAPE`, so the docs rule and the version check end a pin in the same place. I ran the old docs-rule regex and the new rule side by side (scratch probe, compiled `.js`):
- `(npx grugops@3.1.0.)` was flagged by the old rule; the new rule is quiet, as the fix intended.
- `npx grugops@3.1.0-.` was quiet under the old rule; the new rule flags it.
- `3.1.0.5`, `3.1.0+b.`, `3.1.0..`, `3.1.0.x`, an empty pin and `@next` are flagged by both rules.
- `3.1.0;x`, `3.1.0@beta`, `3.1.0-rc.1-` and `3.1.0-rc.1..` are quiet under both. That is IN-40 and IN-43, deferred, and no worse.

The `.js` diff is the plain tsc output of the `.ts` diff. `node scripts/version-agreement.js v3.1.0-rc.2` prints `PASS version agreement: 3.1.0-rc.2 in 12 places`, and the two touched test files pass (107/107). The fix also removes the private shape copy that IN-42 named from `install-docs.test.ts`. The comment in `install/npx-marker.ts` that lists who uses `NPX_VERSION_SHAPE` still leaves out the docs rule. That is part of IN-42 (deferred), and the fix made IN-42 smaller, not larger.

The fix brought one new defect, WR-20. The `<version>` placeholder now has to stand alone: a sentence-ending `.`, a `,` or markup directly after it is flagged, although the old rule was quiet on all of these.

**WR-18 is fixed.** Row C-28-004 no longer says `latest` points at `3.1.0-rc.0`. It adds a dated REGISTRY reading taken from the rc.2 release record (`{"latest": "3.1.0-rc.1", "next": "3.1.0-rc.2"}`), and its caveat now names `3.1.0-rc.2`. This agrees with `CONTRIBUTING.md:36-37`, `:341-343` and `:328`. Its "four `npx grugops@` captures" still holds: `npxPinsIn(README.md)` returns four `3.1.0-rc.2` pins.

**WR-19 is mostly fixed.** The rc.2 record now names Olger as the approver, records that `publish` ran in `npm-release` with the run link and deployment, and dates steps 1 to 3. I checked the new GitHub facts with read-only `gh api` calls on 2026-12-02, and all of them match:
- Run 46318231622 is a `ci` push of `main`, created at 2026-11-29T22:31:15Z, actor `abitwise`. Its head `5d1cb536` contains `ad5fe7a7`, and it is the only `ci` push run on `main` between 20:00Z and 23:59Z that day.
- Deployment 8220938673 is the only deployment in `npm-release`: ref `v3.1.0-rc.2`, sha `d503842a`, created at 2026-12-02T08:45:02Z by `abitwise`.
- Runs 46839014514 and 46839014507 were created at 08:11:19Z.
- `ci-passed` ended at 08:45:02Z and `publish` started at 08:45:07Z.
- `release.yml` at `v3.1.0-rc.2` sets `environment: npm-release`.
- Commit `ad5fe7a7` has the stated author date and subject.

One step-5 fact has no evidence behind it: that step 4 was done *before* the tag (WR-21).

## Warnings

### WR-20: The WR-17 rewrite makes the docs rule flag the `<version>` placeholder when punctuation or markup follows it, which the old rule allowed

**File:** `scripts/install-docs.test.ts:84-91` (with `scripts/version-agreement.ts:146-150`)
**Issue:** `npxPinOf` returns a capture whole when it does not start with a version character, so for `<version>` the capture runs up to the next whitespace, backtick, quote or closing bracket. `inexactPinFindings` accepts the placeholder only when the pin is exactly `"<version>"`. Probe results:

| line | old rule (b77f3670) | new rule | pin |
|---|---|---|---|
| `run npx grugops@<version>.` | quiet | **flags it** | `<version>.` |
| `**npx grugops@<version>**` | quiet | **flags it** | `<version>**` |
| `<code>npx grugops@<version></code>` | quiet | **flags it** | `<version></code>` |
| `npx grugops@<version>, then` | quiet | **flags it** | `<version>,` |
| `(npx grugops@<version>)`, `` `npx grugops@<version>` `` | quiet | quiet | `<version>` |

So the fix moves the asymmetry WR-17 described instead of removing it. A version may now end a sentence (`npx grugops@3.1.0.` is exact), but the placeholder in the same position is a finding. The shipped docs use the placeholder ten times (`install/README.md:76-93`, `docs/usage.md:36`). Today all of them sit in code blocks or backticks, so CI is green. The next prose sentence that ends in `npx grugops@<version>.` will turn CI red for no reason.

The new doc comment states the narrower rule ("The placeholder counts only as exactly `<version>` ending at whitespace, a backtick, a quote or a closing bracket"). No test pins it in either direction: the `fires` and `quiet` lists have no placeholder-plus-punctuation case. The commit message does not mention that this behavior changed. The rule fails closed, a false red rather than a missed pin, which is why this is a warning and not a blocker.
**Fix:** End the placeholder in the same place as a version. One way is to accept the placeholder when what follows it cannot continue a version, allowing one sentence-ending `.`:

```ts
// scripts/install-docs.test.ts
const PLACEHOLDER_PIN_RE = /^<version>(?:$|\.$|[^0-9A-Za-z.+-])/;
export function inexactPinFindings(text: string): number[] {
  const out: number[] = [];
  text.split("\n").forEach((line, i) => {
    const inexact = npxPinsIn(line).some((pin) => !PLACEHOLDER_PIN_RE.test(pin) && !NPX_VERSION_SHAPE.test(pin));
    if (inexact) out.push(i + 1);
  });
  return out;
}
```

With this, `<version>.`, `<version>**`, `<version></code>` and `<version>,` are quiet, and `<version>.5` and `<version>x` are still flagged. The other option is to keep the narrow rule on purpose. In that case, add `run npx grugops@<version>.` to the `fires` list, so the choice is tested and recorded. Either way, add the four lines above to a test.

### WR-21: The rc.2 record says the trusted publisher was replaced before the tag, but nothing in the repository shows when it was replaced

**File:** `CONTRIBUTING.md:287-292`, `:414-417`, `:448-453`
**Issue:** Step 5 of "Protecting the publish job" asks the record to say "which of steps 1 to 4 were done and when". The new text says: "The maintainer replaced the trusted publisher before pushing the tag (phase 46 UAT, test 2) ... The exact time of the change was not recorded, `UNKNOWN - verify`." The 11-29 and 11-30 settings sections now also say "Done before the 3.1.0-rc.2 tag".

The cited source does not support "before":
- The only maintainer words in 46-UAT.md test 2 are the pasted `npm trust list` output (`reported: "1. output: type: github / id: fca762cc-... / environment: npm-release / permissions: stage publish"`). They carry no time. That output was pasted on 2026-12-02, and the UAT commit that records it (f3bff170) is from 11:55Z, three hours after the 08:45Z stage.
- The sentence "Before tagging v3.1.0-rc.2 the maintainer replaced the trusted publisher" in that UAT note was written by the agent, and the new CONTRIBUTING text cites that note. The record therefore cites an agent's inference as if it came from the maintainer.
- The successful stage does not prove the order either. `CONTRIBUTING.md:105-107` (step 3) says "npm accepts a token from a job that runs in one" even when the publisher does not require an environment. So `publish` in `npm-release` staged successfully whether or not step 4 had been done at 08:45Z.

The record says "the exact time ... `UNKNOWN - verify`" and, in the same bullet, states the order as fact. The order is what step 4's "Why here" and the `release.yml` header (`:40-43`) depend on: from the first environment-bound tag onward, only a run in `npm-release` could stage.
**Fix:** Write it from evidence only. Either quote the maintainer's own statement that he ran `npm trust revoke` / `npm trust github ... --env npm-release` before pushing `v3.1.0-rc.2` (with the date of the reply), or reword all three places:

> "`npm trust list grugops`, pasted by Olger on 2026-12-02 (time not recorded), shows the environment requirement in place. Whether it was in place before the tag push at 2026-12-02T08:11:19Z, and so for the stage at 08:45Z, is `UNKNOWN - verify`."

Change "Done before the 3.1.0-rc.2 tag" at `:416` and `:451` to "Done by 2026-12-02; see '3.1.0-rc.2, 2026-12-02'".

## Info

### IN-45: The new WR-17 table test checks the docs rule against a copy of its own logic, and one version-check test title says the docs rule agrees when it does not

**File:** `scripts/install-docs.test.ts:218-239`, `scripts/version-agreement.test.ts:174`
**Issue:** In the table test, the expected docs-rule result is computed as `pins.every((pin) => pin === "<version>" || NPX_VERSION_SHAPE.test(pin))`. That is the expression `inexactPinFindings` itself uses. The second assertion therefore holds for any shape, and it would have hidden WR-20. Only the hand-written `pins` column tests anything.

Separately, the version-check test titled "a pre-release README pin followed by two periods keeps one of them, as in the docs rule" expects a problem, while the docs rule is quiet on that same line. The install-docs comment at `:226-227` says so. The two agree on the pin, not on the verdict.
**Fix:** Add a hand-written third column, `inexact: boolean`, to the table (`false` for the first five rows and `<version>`, `false` for `3.1.0-rc.1..` per IN-43, `true` for `3.1.0-.`), and assert `inexactPinFindings(line)` against it. Rename the version-check test to "...keeps one of them, the same pin the docs rule reads".

### IN-46: The approval line ties a stage id to a statement that does not name it

**File:** `CONTRIBUTING.md:325-327`
**Issue:** "Olger ran `npm stage approve` for stage id `c91857e5-...` (he stated it on 2026-12-02)". The statement in 46-UAT.md test 24 is "I ran npm stage approve for 3.1.0-rc.2 (Olger)". It names the version, not the stage id. The record's own shasum match supports the stage id, but the parenthesis reads as if he gave it.
**Fix:** "Olger stated on 2026-12-02 that he ran `npm stage approve` for `3.1.0-rc.2`. The published `dist.shasum` equals the shasum of stage `c91857e5-...`, so that stage is the one approved."

### IN-47: The record dates the steps but does not say they were done out of the stated order

**File:** `CONTRIBUTING.md:293-306` (against `:67`)
**Issue:** The section says "Do this once, before the next release tag, in the order below." The dates in the new bullet show this order:
1. Environment created with a branch rule (2026-11-29T22:12Z).
2. Step 3, pushing `main` (22:31Z).
3. Step 1's tag rule and step 2 (2026-11-30).
4. Step 4 (2026-12-02).

The record does not say that steps 1 and 2 were finished after step 3. No harm came of it: `gh api .../deployments?environment=npm-release` lists only the rc.2 deployment, so no release run used the environment before it was locked down. The audit trail should say that itself, rather than leave the reader to work it out from the timestamps.
**Fix:** Add one sentence: "Steps 1 (tag rule) and 2 were finished after step 3. No release run used `npm-release` in between: the environment's only deployment is 8220938673, the rc.2 publish."

---

_Reviewed: 2026-12-02T13:10:52Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
