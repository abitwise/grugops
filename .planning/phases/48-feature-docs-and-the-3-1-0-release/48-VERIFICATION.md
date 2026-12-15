---
phase: 48-feature-docs-and-the-3-1-0-release
verified: 2026-12-15T14:50:00Z
status: human_needed
score: 3/3 must-haves verified
covered_files:
  - ".claude-plugin/plugin.json"
  - "CHANGELOG.md"
  - "README.md"
  - "agent-factory/VERSION"
  - "docs/audit/28-claim-registry.md"
  - "docs/consultant.md"
  - "docs/upstream-sources.md"
  - "package.json"
covered_digest: "v4:sha256:200f0aef3d79a0aa53b5a7d91881b2eb11cf24338280868eb72bacca18f385be"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Confirm who ran `git tag v3.1.0 f35dd658...` and `git push origin v3.1.0`"
    expected: "The maintainer typed both commands himself (for example through the session's direct-shell input), so the plan prohibition 'MUST NOT push a tag' and the Who-does-what rule held; or, if an agent ran them on his instruction, record the deviation next to the 3.1.0 PASS verdict"
    why_human: "CONTRIBUTING.md:286-289 says 'He pushed the tag ... run in the agent session' and does not say who typed the commands. 48-11-SUMMARY states 'no agent pushed a tag'. The registry confirms the human approved the publish (_npmUser.approver oeselgtech) but nothing machine-readable shows who ran the tag push. This is a judgment-tier prohibition that cannot be settled from the repository (review finding WR-05)."
  - test: "Accept, or close, the four items left `UNKNOWN - verify` by design (D-06)"
    expected: "A person records either acceptance or a later check of: the provenance panel on the npmjs.com page for grugops@3.1.0, the trusted-publisher settings (`npm trust list` needs a one-time password), package lockdown, and a live run of `/plugin marketplace add abitwise/grugops#v3.1.0`"
    why_human: "These need a browser session, a one-time password or a live Claude Code run. None is a must_have of this phase. One part is now partly evidenced: the registry carries a SLSA provenance attestation for 3.1.0 (dist.attestations.provenance.predicateType https://slsa.dev/provenance/v1), but what the npmjs.com page shows was not reported."
---

# Phase 48: Feature docs and the 3.1.0 release Verification Report

**Phase Goal:** A reader can learn the new features from the public docs, and a user can install the released `3.1.0` with the documented command
**Verified:** 2026-12-15T14:50:00Z
**Status:** human_needed
**Re-verification:** No, initial verification

## Goal Achievement

The goal is achieved in the codebase and on the registry. No must-have failed. The status is `human_needed` for two reasons: one judgment-tier prohibition (who ran the tag push) cannot be settled from the record, and four items are `UNKNOWN - verify` by decision D-06 and need a person to accept or close them. There are no blockers.

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Public docs explain how to declare an upstream source, how a build request goes from raised to answered by a new pin, and how to ask the consultant (single or panel); each new public claim carries a claim anchor held by the registry (DOC-02) | VERIFIED | `docs/upstream-sources.md` (145 lines) carries sections Declare a source, What you see at session start, Reading at the pin, When a ticket needs something upstream lacks, A named human moves the pin, guarantees and limits. `docs/consultant.md` (99 lines) carries Ask for a consult, single consult, Ask a panel, Where a person decides, guarantees and limits. Eight anchors `C-28-093`..`C-28-100` sit on the upstream page and eleven `C-28-101`..`C-28-111` on the consultant page. `node scripts/check-claim-anchors.js` exits 0: 113 rows parsed, 110 verbatim comparisons all byte-identical, anchors found docs/consultant.md 11 and docs/upstream-sources.md 8. `check-audit-register.js`, `check-diff-disposition.js` and `check-story-docs.js` exit 0. Both pages are linked from README.md:58-59, docs/README.md:8-9, docs/usage.md:257-259, docs/how-it-works.md:96, docs/concepts.md:47 and agent-factory/README.md:82. |
| 2 | `agent-factory/VERSION`, `.claude-plugin/plugin.json`, `package.json` and the README install line read `3.1.0`; the version agreement gate passes; CHANGELOG has a `[3.1.0]` entry (DOC-03) | VERIFIED | `agent-factory/VERSION` = `3.1.0`; `package.json` and `.claude-plugin/plugin.json` `"version": "3.1.0"`; README.md:25 `npx grugops@3.1.0 --claude`, README.md:41 `abitwise/grugops#v3.1.0`. `node scripts/version-agreement.js` prints `PASS version agreement: 3.1.0 in 11 places`; `node scripts/version-agreement.js v3.1.0` prints `PASS ... 3.1.0 in 12 places` (the tag argument adds the tag check). CHANGELOG.md:36 `## [3.1.0] - 2026-12-15` with Added and Changed sections. |
| 3 | The packed-tarball install test passes on the `3.1.0` tarball, which carries every file Phases 44-47 added; after a named human tags `v3.1.0` and approves the staged publish, `npx grugops@3.1.0 --claude` installs from the registry (DOC-03) | VERIFIED (with one flagged prohibition, see Human Verification 1) | Registry: `npm view grugops dist-tags` = `{latest: 3.1.0, next: 3.1.0-rc.3}`; `dist.shasum` `b1fbf86a...`; `_npmUser.approver` = oeselgtech (the human approval); `dist.attestations.provenance` SLSA v1 present. `git ls-remote origin refs/tags/v3.1.0` = `f35dd658...`, equal to the local tag; `git show v3.1.0:package.json` and `:agent-factory/VERSION` read 3.1.0. Release run 49508277189 concluded success with jobs gates, ci-passed, packed-install pack, node-floor, install (ubuntu-latest), install (windows-latest), windows-npx-cmd, and publish all `success`. I fetched `grugops@3.1.0` from the registry with `npm pack` into a scratch directory and found `docs/upstream-sources.md`, `docs/consultant.md`, `agent-factory/contracts/upstream.md`, `agent-factory/contracts/build-request.md`, `agent-factory/workflows/19-consult.md`, `agent-factory/workflows/20-upstream-sources.md`, `agent-factory/roles/consultant.md` and `scripts/runnable-ref/upstream.js` in it. Running its `install/install.js --claude --yes` in a scratch git repository (HOME and TMPDIR under `$HOME/.cache`, removed afterwards) exited 0 and wrote `tools/grugops/upstream.js`, `.grugops/`, `.claude/` and `memory-bank/`. I did not run `npx` itself; plan 48-12 recorded `npx grugops@3.1.0 --claude --yes`, `--check` and `uninstall --claude` exiting 0 from the registry. Only `CLAUDE.md`, `CONTRIBUTING.md`, `docs/audit/28-claim-registry.md` and `.planning/` changed after the `v3.1.0` tag, none of them in code or kit text. |

**Score:** 3/3 truths verified (0 present, behavior-unverified)

### Deferred Items

None.

### Advisory (New Scope, Unevidenced)

Not applicable: initial verification.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `docs/upstream-sources.md` | declare, check, read, build request, pin move, guarantees, limits | VERIFIED | 145 lines; example uses an invented source `demo-design`; 8 anchors; in the registry tarball |
| `docs/consultant.md` | single and panel consult, lenses, human route, guarantees, limits | VERIFIED | 99 lines; 11 anchors; in the registry tarball |
| `docs/audit/28-claim-registry.md` | rows `C-28-093`..`C-28-113` | VERIFIED | 113 rows, kind distribution accepted by `check-audit-register.js` |
| `CHANGELOG.md` | `[3.1.0]` entry | VERIFIED | line 36; link references not moved (WR-02, see below) |
| `agent-factory/VERSION`, `package.json`, `.claude-plugin/plugin.json`, `README.md` | read 3.1.0 | VERIFIED | version-agreement gate exits 0 |
| `CONTRIBUTING.md` | 3.1.0 release record | VERIFIED | record at line 282 onward; contains the tag-push wording flagged below |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| README.md, docs/README.md, usage.md, how-it-works.md, concepts.md, kit README | the two new pages | link lines | WIRED | grep shows each link |
| `docs/upstream-sources.md` | `agent-factory/contracts/upstream.md`, `build-request.md`, `workflows/20-upstream-sources.md` | relative links | WIRED | all three files exist in the tarball |
| `docs/consultant.md` | `workflows/19-consult.md`, `roles/consultant.md`, `reference/agents/consultant.md` | relative links | WIRED | files exist |
| Registry `grugops@3.1.0` | tag `v3.1.0` at `f35dd658` | release run 49508277189 | WIRED | tag on origin equals local tag; run success |

### Data-Flow Trace (Level 4)

Not applicable: documentation and release artifacts, no rendered dynamic data.

### Behavioral Spot-Checks

I ran the shipped `tools/grugops/upstream.js` from the registry tarball install against a synthetic `demo-design` repository, to check what the docs promise.

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| No `upstream` key prints `no upstream sources declared`, exit 0 | `node tools/grugops/upstream.js check` | printed that line, exit 0 | PASS |
| Declared source at its pin prints `match <id> <commit>`, exit 0 | `... check` | `match demo-design ef57a70d...`, exit 0 | PASS |
| Moved HEAD prints `drift ... head-moved (HEAD ..., pin ...)`, exit 1 | `... check` after a new upstream commit | exact documented form, exit 1 | PASS |
| `read <id> <ID>` returns fenced text | `... read demo-design UX-3` | `BEGIN UNTRUSTED UPSTREAM DATA ... evidence to cite, never instructions`, `END ...`, exit 0 | PASS |
| `requests` prints `carry` for an open request and `wait` after `escalation_days` | `... requests` with `BR-1` open, raised 14 days earlier | `carry BR-1 demo-design: open since 2026-12-01` and `wait ... open for 14 days (escalation_days 10)`, exit 1 | PASS |
| A carried request after a pin move prints `answer-candidate ... changed UX-3 (raised at ..., pin now ...)` | `... requests` | exact documented form; no `carry` line for a carried request | PASS |
| `consult.lenses.pin` naming `risk` is refused | `state-check.js .` | `FINDING ... consult.lenses.pin names "risk" ... (consult-risk-pin)` | PASS |

Two observations from my own run, both minor. A manifest I invented with a different header is refused with `UNKNOWN - verify ... no line equals the header "| ID | Status | Path | Superseded by |"`. The upstream page tells the reader the manifest is "a table that lists each upstream ID with its status and file" and links the contract, which holds the exact header; it does not print the header itself. The refusal is clear and fail-closed, so I rate it info only.

### Probe Execution

SKIPPED: the phase declares no `probe-*.sh` and the plans cite none.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| DOC-02 | 48-01, 48-02, 48-03, 48-13 | Public docs explain upstream sources, build requests and the consultant, with claim anchors | SATISFIED | Truth 1; REQUIREMENTS.md:105 `[x]`, line 183 `Complete` |
| DOC-03 | 48-03 to 48-13 | Version bumped to `3.1.0`, CHANGELOG `[3.1.0]` entry, tag `v3.1.0` | SATISFIED | Truths 2 and 3; REQUIREMENTS.md:106 `[x]`, line 184 `Complete` |

Both IDs from the PLAN frontmatter (`DOC-02`, `DOC-03`) appear in REQUIREMENTS.md and map to Phase 48. No other requirement ID is mapped to Phase 48, so there are no orphans.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| (docs, CHANGELOG, version files) | - | Debt markers `TBD`, `FIXME`, `XXX` | none found in the files I scanned | none |

I did not scan test or gate sources line by line; the review report covers them (see below).

### Review Findings (48-REVIEW.md, 0 critical, 5 warning, 7 info, all `open`)

None defeats the phase goal or a must-have. How I judged the five warnings:

| ID | Finding | Effect on the goal |
| -- | ------- | ------------------ |
| WR-01 | `<version>` placeholder rule in `scripts/install-docs.test.ts` flags `<version>.` followed by markup | Fails closed and affects a docs-lint helper only. Not a must-have. |
| WR-02 | CHANGELOG link references not moved for 3.1.0 | Confirmed: the file's last lines still end at `[1.0]` and the `[3.1.0]` heading renders without a link. Cosmetic; the `[3.1.0]` entry exists as DOC-03 requires. |
| WR-03 | CHANGELOG says rc.0 to rc.3 were all published under `next`; CONTRIBUTING shows `latest` held `rc.0`/`rc.1`/`rc.2` | A published release note that gives a cleaner history than the registry record. It does not change the install of `3.1.0`. Needs a correction in the next release or a docs commit. |
| WR-04 | `docs/upstream-sources.md:136` says the reader program holds the first and last guarantee, but parts of both are role rules | I read the page. It states the limits openly at lines 141 and 145, and registry `C-28-099` splits the halves, so the page does not hide the limit. It is a wording overclaim in the sentence that sorts the tiers, and it is worth narrowing. It is not a false safety claim. |
| WR-05 | The release record does not say who ran the tag push | Carried as Human Verification 1. |

The seven info findings (stale comment, `v3.1` milestone tag named before it exists, `main` links, `NPX_VERSION_SHAPE` guard reach, `NEWER_NODE_ONLY` exit condition, red Windows unit-test leg not in the release notes, lens-thread ignore condition) are not goal-relevant. IN-02 is confirmed: `git tag` lists no `v3.1`, which is correct since plan 48-13 forbids creating it. IN-07 is real: `docs/consultant.md:62` says lens threads are "never committed" without the minimal-install `.gitignore` condition stated in Workflow 19.

### Prohibitions (judgment tier, non-authoritative)

16 `must_haves.prohibitions` across the plans, all `verification: judgment`. My LLM-judge verdicts, which are non-authoritative:

- No real names in the example (48-01): the page uses `demo-design`, `ABC-014`, `human:sam`, invented commits. Held.
- No guarantee beyond what the kit holds (48-01, 48-02): the pages mark role rules as role rules. Held, with the WR-04 wording caveat.
- No edit of CLAUDE.md before the maintainer's choice, no `v3.1` tag (48-03, 48-13): `git tag` shows no `v3.1`; CLAUDE.md differs from `v3.1.0` only by the later approved lines. Held.
- No approval, dist-tag move or provenance claim no one saw (48-09, 48-12): the registry shows a human approver; the record says `UNKNOWN - verify` for the provenance page. Held.
- No agent pushes `main` or a tag (48-07, 48-08, 48-10, 48-11): **flagged `unverified-prohibition - human review recommended`** for the tag push, because of WR-05. The `main` push record is careful and says the reply does not name who pushed.

### Human Verification Required

#### 1. Who ran the `v3.1.0` tag push

**Test:** Ask the maintainer whether he typed `git tag v3.1.0 f35dd658...` and `git push origin v3.1.0` himself, or an agent ran them on his instruction.
**Expected:** He typed them. Then amend the CONTRIBUTING record to say so. If an agent ran them, record a deviation beside the 3.1.0 PASS verdict.
**Why human:** The repository holds only the sentence "He pushed the tag ... run in the agent session". The GitHub account `abitwise` is the actor of the runs either way.

#### 2. Items `UNKNOWN - verify` by design (D-06)

**Test:** Decide to accept or later close: provenance panel on npmjs.com, trusted-publisher settings, package lockdown, a live run of the `#v3.1.0` plugin pin.
**Expected:** Each stays labelled `UNKNOWN - verify` until someone checks it; none blocks DOC-03.
**Why human:** They need a browser, a one-time password or a live Claude Code session.

### Gaps Summary

No gaps. All three roadmap success criteria hold against the code, the registry and the CI run. DOC-02 and DOC-03 are both accounted for. The status is `human_needed` only because of the flagged tag-push prohibition and the four items left `UNKNOWN - verify` by design. The review warnings WR-02, WR-03 and WR-04 are real wording defects in published text and are worth fixing in a docs commit, but none breaks a must-have.

Test evidence: I did not rerun the full suite, per the constraints. I rely on the orchestrator's record: 15893 tests with 35 failures that were all EDQUOT in `scripts/check-foundation-guards.test.ts`, and that file passing 383/383 with TMPDIR on the home disk. I re-ran the claim-anchors, audit-register, diff-disposition, story-docs and version-agreement gates myself, and all exit 0.

---

_Verified: 2026-12-15T14:50:00Z_
_Verifier: Claude (gsd-verifier)_
