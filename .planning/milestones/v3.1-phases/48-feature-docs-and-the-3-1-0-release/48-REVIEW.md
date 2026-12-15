---
phase: 48-feature-docs-and-the-3-1-0-release
reviewed: 2026-12-15T14:35:34Z
depth: standard
files_reviewed: 36
files_reviewed_list:
  - agent-factory/README.md
  - agent-factory/VERSION
  - CHANGELOG.md
  - CLAUDE.md
  - .claude-plugin/plugin.json
  - CONTRIBUTING.md
  - docs/audit/28-claim-registry.md
  - docs/audit/29-style-dispositions/48-03.md
  - docs/concepts.md
  - docs/consultant.md
  - docs/how-it-works.md
  - docs/README.md
  - docs/upstream-sources.md
  - docs/usage.md
  - examples/03-ticket-to-pr.md
  - install/installer-fs-census.test.ts
  - install/npx-marker.js
  - install/npx-marker.ts
  - install/npx-mode.test.ts
  - install/README.md
  - package.json
  - package-lock.json
  - README.md
  - scripts/check-audit-register.js
  - scripts/check-audit-register.test.ts
  - scripts/check-audit-register.ts
  - scripts/check-banned-claims.js
  - scripts/check-banned-claims.ts
  - scripts/check-public-docs-vocabulary.js
  - scripts/check-public-docs-vocabulary.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/install-docs.test.ts
  - scripts/release-workflow.test.ts
  - scripts/version-agreement.js
  - scripts/version-agreement.test.ts
  - scripts/version-agreement.ts
findings:
  critical: 0
  warning: 5
  info: 7
  total: 12
  necessity: 0
status: issues_found
---

# Phase 48: Code Review Report

**Reviewed:** 2026-12-15T14:35:34Z
**Depth:** standard
**Files Reviewed:** 36
**Status:** issues_found

## Summary

Scope: the phase 48 diff (`58fd42c9..HEAD`) over the 36 listed files. That covers the SemVer grammar for
`NPX_VERSION_SHAPE`, the count-pin moves in the three gates, the test-helper changes (the placeholder pin
rule, quoted YAML keys, the Node 26 `openAsBlobSync` census arm), the two new feature pages, the link
lines, the claim registry rows `C-28-093`..`C-28-113`, the 3.1.0 version bump, and the CHANGELOG and
CONTRIBUTING release records.

Checks that held:
- Each compiled `.js` matches its `.ts`. Outside comments, the only changes are the regex and the four
  count constants.
- The new `NPX_VERSION_SHAPE` matches the SemVer 2.0.0 core and pre-release grammar. Its alternatives
  cannot backtrack badly, and every published version (`0.0.0-stage`, `3.1.0-rc.0`..`rc.3`, `3.1.0`)
  passes it.
- The registry `line:` fields for `C-28-093`..`C-28-113` each point one line below their anchor.
- The cardinality arithmetic holds: architecture 70 + 20 = 90, install 16 + 1 = 17, 113 rows.
- The version texts agree at `3.1.0` in 12 places.
- No file outside `.planning/` other than the release texts changed between `v3.1.0-rc.3` and `v3.1.0`.
- The upstream page's line formats and exit codes match `scripts/runnable-ref/upstream.ts`.
- The consultant page's lens caps match Workflow 19 and `factory.config.md`.

Findings:
- No blockers.
- Five warnings:
  - one logic error in a docs-lint helper, which contradicts its own stated contract;
  - two CHANGELOG defects: stale link references, and a wrong dist-tag history;
  - one guarantee overclaim on `docs/upstream-sources.md`, measured against the registry's own measurement;
  - one ambiguity in the release record about who ran the tag push, a step the CONTRIBUTING rules keep
    from agents.
- No necessity findings: every new guard defends a state that can occur.

## Warnings

### WR-01: The `<version>` placeholder rule does not end where `npxPinOf` ends a version, so `<version>.**`, `<version>.</code>` and `<version>.,` are flagged

**File:** `scripts/install-docs.test.ts:45` (used at line 96)
**Issue:** The doc comment at lines 40-44 says the placeholder "ends in the same place as a version does in
npxPinOf". `PLACEHOLDER_PIN_RE = /^<version>(?:$|\.$|[^0-9A-Za-z.+-])/` accepts a trailing `.` only at the
very end of the pin. `NPX_RE` (scripts/version-agreement.ts:64) does not stop at `*`, `,`, `<` or `/`.
`npxPinOf` returns a capture that starts with `<` whole (version-agreement.ts:153). So the pin keeps the
markup after the sentence-ending `.`. Probed with the committed `scripts/version-agreement.js`:

- `run npx grugops@<version>.**`: pin `<version>.**`, regex false, so the line is flagged.
- `<code>npx grugops@<version>.</code>`: pin `<version>.</code>`, regex false, so the line is flagged.
- `npx grugops@<version>.,`: pin `<version>.,`, regex false, so the line is flagged.

The same shapes with a real version (`npx grugops@3.1.0.**`, `<code>npx grugops@3.1.0.</code>`,
`npx grugops@3.1.0.,`) are quiet; the test's own quiet list at lines 202-204 holds them. So the
WR-20 fix gives the placeholder only part of the parity it claims. A legitimate docs line fails the gate
(fail-closed, but the docs rule is wrong). No planted case covers `<version>.` followed by markup.
**Fix:**
```ts
// One optional sentence-ending `.`, then the end of the pin or a character that cannot continue a version.
const PLACEHOLDER_PIN_RE = /^<version>\.?(?:$|[^0-9A-Za-z.+-])/;
```
Then add `"run npx grugops@<version>.**"`, `"<code>npx grugops@<version>.</code>"` and
`"npx grugops@<version>.,"` to the `quiet` list. `<version>.5`, `<version>..` and `<version>x` still fire.

### WR-02: CHANGELOG link references were not moved for 3.1.0

**File:** `CHANGELOG.md:1393-1394` (heading at line 36)
**Issue:** The release added `## [3.1.0] - 2026-12-15` (line 36). The reference definitions still read
`[Unreleased]: .../compare/v3.0.0...HEAD`, and there is no `[3.1.0]:` definition. Under Keep a Changelog 1.1.0, which this
file says it follows (line 5), `[3.1.0]` renders as literal brackets with no link. The `Unreleased` compare
view also shows every 3.1.0 change as unreleased.
**Fix:**
```markdown
[Unreleased]: https://github.com/abitwise/grugops/compare/v3.1.0...HEAD
[3.1.0]: https://github.com/abitwise/grugops/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/abitwise/grugops/compare/v2.2...v3.0.0
```

### WR-03: The 3.1.0 entry says every release candidate was published under `next`, but the release record shows `latest` held `rc.0`, `rc.1` and `rc.2`

**File:** `CHANGELOG.md:39-41`
**Issue:** The entry reads "`3.1.0-rc.0` to `3.1.0-rc.3` were pre-releases under the dist-tag `next`". The
project's own release record says otherwise:
- `CONTRIBUTING.md:36-38`: after the rc.0 hand publish, `latest` was at `3.1.0-rc.0`, and the maintainer
  then moved `latest` to `3.1.0-rc.1`.
- `CONTRIBUTING.md:503-506`: rc.1 was on `latest` after that move.
- `CONTRIBUTING.md:393`: `{"latest": "3.1.0-rc.2", ...}` before 3.1.0.

So a user who ran an unpinned `npx grugops` during the rc cycle got a release candidate. In a project whose
rule is "the trace is the proof", the release note gives a cleaner history than the registry record.
**Fix:** State what happened, for example: "`3.1.0-rc.1` to `3.1.0-rc.3` were staged under the dist-tag
`next`; the maintainer also moved `latest` to `3.1.0-rc.1` and later `3.1.0-rc.2` during the rc cycle (see
the CONTRIBUTING release record), and `3.1.0-rc.0` was a name claim that does not install."

### WR-04: "What grugops guarantees" says the reader program holds a guarantee whose agent half is only a role rule

**File:** `docs/upstream-sources.md:134-136` (also 131 and 141, 145)
**Issue:**
- Line 134 (item 4): "Nothing in grugops moves a pin. The reader has no verb that writes; only a named
  human edits `commit` and `entry_blob`..."
- Line 136: "The reader program holds the first and the last items."

The reader can hold "has no verb that writes". It cannot hold "only a named human edits `commit` and
`entry_blob`": any role with file tools can edit `.grugops/factory.config.json`. The page admits this at line
145 ("That agents leave the pin alone is a role rule too"). The registry's own measurement of `C-28-099`
splits item 4 into a held reader half and "the C-28-098 measurement, with its prose-tier agent half".
Item 1 has the same problem in a milder form. "A file the manifest does not list is never read" holds only
for reads through `upstream.js`, and line 141 says "nothing stops a role's own file tools from opening the
source's checkout". So the sentence that sorts guarantees into program-held and role-rule tiers puts part of
two items in the wrong tier, on a page whose job is to keep those tiers apart.
**Fix:** Narrow the sorting sentence to what the program holds, for example: "The reader program holds the
first item for reads through `upstream.js` and the first half of the last item (it has no verb that writes).
That only a named human edits a pin, and the middle two items, are role rules: they hold as well as an agent
follows them." If the claim text changes, re-measure `C-28-099` in the registry.

### WR-05: The 3.1.0 release record does not say who ran the tag push, a step the rules keep from agents

**File:** `CONTRIBUTING.md:286-289` (rule at lines 21-24)
**Issue:** "Who does what" says "A named human pushes `main`, pushes the tag ... No agent ... pushes a
release tag". The 3.1.0 record says "He pushed the tag with `git tag v3.1.0 f35dd658...` and
`git push origin v3.1.0` run in the agent session, and the push printed that it bypassed the tag ruleset's
creation restriction." "He pushed" and "run in the agent session" pull in opposite directions: the record
does not say whether the human typed the commands (for example through the host's direct-shell input) or
the agent ran them on his instruction. Two lines earlier the same entry is careful to say that the `main`
reply "does not name who pushed". The bypass message is the expected result for an account on the ruleset's
bypass list (step 2, line 102). But together with the ambiguous executor, the audit trail cannot show that
the "no agent pushes a release tag" rule held for the release whose verdict is PASS (line 352).
**Fix:** Record the executor as plainly as the `main` line does. Either "the maintainer typed both commands
himself in the session's shell input", if that is what happened, or "an agent ran both commands at the
maintainer's instruction, which the Who-does-what rule does not allow; recorded as a deviation". If the
latter, note the deviation next to the verdict.

## Info

### IN-01: Stale comment in two flow-guidance cases

**File:** `scripts/flow-guidance-text.test.ts:999`, `scripts/flow-guidance-text.test.ts:1328`
**Issue:** The comment says plan 48-06 moved the slice "when `[Unreleased]` began to hold the 3.1.0 entry".
The 3.1.0 entry now sits under its own `## [3.1.0]` heading, and `[Unreleased]` is empty (CHANGELOG.md:34-36).
Also, `v300` runs to the end of the file. The second case's `indexOf("### Security")` is therefore not
bounded to the 3.0.0 entry: if 3.0.0 ever lost its Security section, the case would silently read 2.2.0's.
**Fix:** Reword the comment to say the case reads the 3.0.0 entry. Bound the slice at the next `\n## [`.

### IN-02: `CLAUDE.md` names a `v3.1` milestone tag that does not exist

**File:** `CLAUDE.md:153`
**Issue:** "the `v3.0` and `v3.1` tags mark milestone closes". `git tag` lists `v3.0`, `v3.0.0`, `v3.1.0` and
`v3.1.0-rc.1`..`rc.3`, but no `v3.1`. The tag is presumably made at milestone close
(CONTRIBUTING.md:207 names it as an example), but the project instructions state it in the present tense.
**Fix:** "the `v3.0` tag marks a milestone close, and `v3.1` will when the v3.1 milestone closes", or update
the line when the tag exists.

### IN-03: The kit README links the new pages at `main`, not at the installed version

**File:** `agent-factory/README.md:82`
**Issue:** Decision D-03 (docs/audit/29-style-dispositions/48-03.md:5-6) links both pages by
`.../blob/main/docs/...`. A user on 3.1.0 who follows the link after a later release reads the newer page.
The kit home holds `docs/upstream-sources.md` and `docs/consultant.md` (CONTRIBUTING.md:337-338). Other links
in the same file are relative (`../docs/how-it-works.md`, line 78).
**Fix:** Use relative links, as the rest of the file does, or pin the URL to the release tag
(`blob/v3.1.0/...`) and move it with the version bump.

### IN-04: The NPX_VERSION_SHAPE single-source guard finds only a byte-identical copy of the new grammar

**File:** `install/npx-mode.test.ts:53`, `install/npx-mode.test.ts:93-98`
**Issue:** After plan 48-04, the loose `SHAPE` guard needs a `\d+\.\d+\.\d+(` core, and the strict guard
looks for `NPX_VERSION_SHAPE.source` exactly. A hand copy of the SemVer grammar spelled even slightly
differently escapes both guards, for example `[1-9][0-9]*` for `[1-9]\d*`, or reordered alternatives. So
does a release-only copy with no pre-release group (`/^\d+\.\d+\.\d+$/`). The doc comment
(npx-marker.ts:31-34) states the guard's reach accurately, so this is a gap, not a false claim.
**Fix:** Optional. Add a structural probe (for example, flag any tracked non-test `.ts` that has both
`(?:0|[1-9]` and `\.(?:0|[1-9]`), or accept the gap and keep the comment as is.

### IN-05: `NEWER_NODE_ONLY` has no exit condition

**File:** `install/installer-fs-census.test.ts:498`, `install/installer-fs-census.test.ts:1034-1058`
**Issue:** A `NEWER_NODE_ONLY` name that the running Node does not export is skipped from the stale check.
This is right on Node 22. But it also means:
- a future Node that removed `openAsBlobSync` would never be reported stale;
- once the Node floor rises past 22, nothing prompts moving the name into `CONTENT_READER`.

**Fix:** Add a check that fails when `process.versions.node`'s major version is at or above the minimum the
name needs (26) and the name is absent. Or note in the comment that the set is emptied when the floor rises.

### IN-06: The 3.1.0 entry does not mention the red Windows unit-test leg

**File:** `CHANGELOG.md:36-231`, with the record at `CONTRIBUTING.md:300-303`
**Issue:** The release commit's `test (windows-latest)` job failed 1097 of 15885 tests (tracked in
`.planning/todos/pending/windows-test-job-red.md`). The release gate ignores it, by design
(CONTRIBUTING.md:137). The CHANGELOG names Windows only for the packed install, which passed, and for
`upstream.js` (`UNKNOWN - verify`). A Windows user reading the release notes cannot see that most install and
runnable-ref suites fail on Windows. The maintainer's position ("currently skipping windows support") is in
the todo, not in a shipped document.
**Fix:** Add one line to the 3.1.0 Security or Changed list: the CI unit-test leg on Windows is red and is not
part of the release gate, and the Windows install path passed only the packed-install jobs.

### IN-07: The consultant page says lens threads are "never committed" with no condition

**File:** `docs/consultant.md:62`
**Issue:** "Lens threads live under `.grugops/context/<folder>/threads/` and are never committed." Workflow 19
(agent-factory/workflows/19-consult.md:95) gives the condition: the scripted install adds the ignore rule, but
on the minimal markdown install the user must add `**/.grugops/context/*/threads/` to `.gitignore` themselves.
Otherwise a role's commit can pick up thread files.
**Fix:** Add the condition, for example: "... and are never committed: the scripted install ignores them, and
on the minimal markdown install add `**/.grugops/context/*/threads/` to `.gitignore`."

---

_Reviewed: 2026-12-15T14:35:34Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
