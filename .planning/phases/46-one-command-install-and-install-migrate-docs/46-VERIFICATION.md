---
phase: 46-one-command-install-and-install-migrate-docs
verified: 2026-11-29T16:30:00Z
status: human_needed
score: 5/5 must-haves verified
covered_files:
  - .github/workflows/ci.yml
  - .github/workflows/packed-install.yml
  - .github/workflows/release.yml
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-01-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-01-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-02-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-02-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-03-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-03-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-04-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-04-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-05-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-05-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-06-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-06-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-07-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-07-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-08-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-08-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-09-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-09-SUMMARY.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-10-PLAN.md
  - .planning/phases/46-one-command-install-and-install-migrate-docs/46-10-SUMMARY.md
  - CONTRIBUTING.md
  - README.md
  - docs/how-it-works.md
  - docs/usage.md
  - install/README.md
  - install/grugops.js
  - install/grugops.ts
  - install/install.ts
  - install/node-floor.ts
  - install/npx-marker.ts
  - install/uninstall.ts
  - install/user-file.ts
  - package.json
  - scripts/packed-install-check.ts
  - scripts/version-agreement.ts
covered_digest: "v3:sha256:d364abe743ae89ca412afc930468ef932943e1f723006f378c30a2a8ff050167"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "On npmjs.com, open the grugops package settings and confirm the publishing access lockdown (require two-factor authentication, disallow tokens)"
    expected: "The package requires 2FA and disallows tokens (D-05)"
    why_human: "Only the package owner can see npmjs.com settings. 46-10 records it as UNKNOWN - verify; the human did not state it. The repository holds no secrets (gh secret list empty, no NPM_TOKEN or NODE_AUTH_TOKEN anywhere in .github), but that is not the registry-side lockdown."
  - test: "Open https://www.npmjs.com/package/grugops/v/3.1.0-rc.1 and read what the page shows about provenance"
    expected: "A provenance badge or attestation linking to the release run 46276277925"
    why_human: "The registry metadata lists a SLSA provenance attestation (re-queried in this run), but what the npmjs.com page displays was never reported by a human."
  - test: "In Claude Code, run /plugin marketplace add abitwise/grugops#v3.1.0-rc.1, then /plugin install grugops@grugops"
    expected: "The marketplace resolves the tag pin and the plugin installs as grugops"
    why_human: "Never run live (claim C-28-091 keeps the pin UNKNOWN - verify). The README line for the plugin path rests on vendor docs only."
  - test: "Read the PROJECT.md Out of Scope amendment (line 297) and Key Decisions row S-03 (line 339)"
    expected: "The wording matches what the maintainer decided: no global binary documented or required, npm i -g unsupported"
    why_human: "The wording was written by an agent; no human has read it. The text is present and matches INST-08, but whether it is the decision a human intends to record is a human call."
  - test: "Decide what to do with dist-tag latest (3.1.0-rc.0, no bin) and the permanent 0.0.0-stage version"
    expected: "A recorded human decision: move latest to a working version, or accept it until 3.1.0, and deprecate or keep 0.0.0-stage"
    why_human: "An unpinned npx grugops fetches rc.0, which does not run. The README only shows the pinned form, so the goal is not blocked, but the registry state is a human decision (npm dist-tag and npm deprecate are human-only here)."
  - test: "Triage warnings WR-01 to WR-04 in 46-REVIEW.md (all disposition: open)"
    expected: "Each marked fixed, deferred or skipped by a human, or a follow-up plan"
    why_human: "None blocks a must-have (see Anti-Patterns), but they are installer and release-pipeline behaviour the maintainer should accept or schedule."
---

# Phase 46: One-command install and install --migrate docs Verification Report

**Phase Goal:** A user installs grugops into the repository they are in with one pinned command copied from the README, without cloning, and the same command updates, checks, migrates and removes it
**Verified:** 2026-11-29T16:30:00Z
**Status:** human_needed
**Re-verification:** No, initial verification

All five roadmap success criteria hold in the code, in CI and on the live registry. What remains is human-only: items the executor recorded as `UNKNOWN - verify`, plus the open review warnings and a registry-state decision. One bookkeeping defect: REQUIREMENTS.md still shows INST-04 as Pending although the code satisfies it (see Requirements Coverage).

## Goal Achievement

### Observable Truths

| # | Truth (roadmap success criterion) | Status | Evidence |
|---|-----------------------------------|--------|----------|
| 1 | `npx grugops@<version> --<agent>` from the README installs without cloning; the same form runs uninstall, update, `--check`, `--migrate`, `--dry-run`; README shows `npx.cmd` for PowerShell 5.1 | VERIFIED | README.md lines 21-35: pinned `npx grugops@3.1.0-rc.1 --claude`, `npx.cmd grugops@3.1.0-rc.1 --claude`, `npx grugops@3.1.0-rc.1 uninstall --claude`, `--dry-run`, `--migrate`. `package.json` has `bin: {grugops: install/grugops.js}`; `install/grugops.ts` dispatches `uninstall` to uninstall.js and everything else to install.js. Registry: rc.1 carries `bin`, installed from the registry by 46-10 (install, `--check`, uninstall all exit 0; second repo: dry-run, install, re-install byte-identical, dry-run uninstall, uninstall). My run: launcher dry-run install from a subfolder and `uninstall --dry-run` exit 0. `windows-npx-cmd` CI job green (run 46271687399 and release run 46276277925, re-queried with `gh run view`). |
| 2 | Refuses Node below 22, the home directory and a non-repository with a clear message; from a subfolder targets the git top level; printed follow-ups are the versioned npx form; uninstall from a fresh package restores the tree | VERIFIED | Live: from a non-git folder, install and `--migrate` print `refusing: ... is not inside a git repository. Run git init there first`, exit 1. From the home folder: `refusing: the target is your home directory`, exit 1. From `repo/sub`: `target: .../repo` (top level). Node floor: `install/node-floor.ts` is the first import of `grugops.ts`; `node-floor.test.ts` 15/15 (re-run), `node-floor` CI job on Node 20 green. Follow-ups and cache path: `source: npm:grugops@3.1.0-rc.1` printed; 46-10 grep of registry runs for `_npx`/cache paths found none; `npx-mode.test.ts`, `host-tools.test.ts`, `packed-install.test.ts` re-run green (117 tests). Fresh-cache uninstall restores the tree: packed-install test plus 46-10 run 3 with an empty cache. `target-rules.test.ts` 20/20 re-run, includes the eight-row git-equivalence table. |
| 3 | The packed tarball carries every file the installer reads, no runtime deps, no lifecycle scripts; a packed-tarball install test gates each release, green on ubuntu and windows-latest | VERIFIED | `package.json`: no `dependencies`, no pre/post/install/prepare/prepack scripts (checked with node). `install/package-manifest.test.ts` 47/47 re-run; it derives the read set from installer source and runs `npm pack --dry-run --json --ignore-scripts`. `packed-install.yml` runs on `[ubuntu-latest, windows-latest]`, plus `windows-npx-cmd` and a Node 20 floor job. Called from ci.yml (line 605) and release.yml (needs `gates`, and `publish` needs `packed-install`). Re-queried: `packed-install / install (ubuntu-latest)` and `(windows-latest)` success in both runs. The unrelated `test (windows-latest)` leg failed (CAP-02, out of scope per the roadmap). |
| 4 | `npm view grugops` shows `3.1.0-rc.0` under `next`, hand-published by a named human; afterwards releases publish only from CI through trusted publishing, staged until a named human approves, with no long-lived token | VERIFIED (see note) | 46-01-SUMMARY records the hand publish by Olger: `next` and `latest` both at rc.0 on 2026-11-28. Live `npm view` today: `next` = 3.1.0-rc.1, `latest` = 3.1.0-rc.0, versions `0.0.0-stage`, rc.0, rc.1. `next` has since advanced to rc.1 by the very release flow the criterion describes, so the literal "rc.0 under next" is superseded, not broken. `release.yml`: tag-triggered only, `npm stage publish` of the tested tarball, `id-token: write` only on the `publish` job, top-level `contents: read`, no `NPM_TOKEN`/`NODE_AUTH_TOKEN` anywhere under `.github` (grep). rc.1 has a SLSA provenance attestation in registry metadata. Release run 46276277925 success; `npm stage list` shows staged by "GitHub Actions (trusted automation)", approved by Olger with 2FA. `release-workflow.test.ts` 29/29 re-run. The npmjs.com lockdown (2FA required, tokens disallowed) is unconfirmed: see Human Verification. |
| 5 | PROJECT.md records the Out of Scope amendment; README documents the plugin one-liner as a second Claude-Code-only path with one plugin name everywhere; README, docs/usage.md and docs/how-it-works.md name `install --migrate` and link the pre-v3 page in a form that resolves from the kit home | VERIFIED | `.planning/PROJECT.md` line 297 (Out of Scope amended, "`npm i -g` is unsupported") and line 339 (S-03 row, "Confirmed"). README line 38: `/plugin marketplace add abitwise/grugops#v3.1.0-rc.1` then `/plugin install grugops@grugops`, "Claude Code only". `grep grug@grugops` over `*.md`/`*.json` outside `.planning`: no hits; CLAUDE.md uses the one name. `install --migrate` named in README line 35, docs/usage.md line 36, docs/how-it-works.md line 93. usage.md and how-it-works.md use the full URL `https://github.com/abitwise/grugops/blob/main/docs/pre-v3-state-layout.md` (the page is excluded from the package, so a relative link would not resolve from the kit home); the page exists on `origin/main` (`git ls-tree`). `install-docs.test.ts` 34/34 re-run. Wording of the amendment unread by a human: see Human Verification. |

**Score:** 5/5 truths verified (0 present, behavior-unverified). Human items remain, so the status is `human_needed`.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `package.json` | Publishable `grugops`, `bin`, `files` allowlist, no deps or lifecycle scripts | VERIFIED | name `grugops`, version `3.1.0-rc.1`, `bin`, 30-entry `files`, no `private`, no deps |
| `install/grugops.ts` / `.js` | Thin launcher, floor first | VERIFIED | 100 lines, only static import is `./node-floor.js`; sets `GRUGOPS_SRC` and `GRUGOPS_NPX_VERSION`; passes exit code and signal |
| `install/node-floor.ts`, `npx-marker.ts` | Floor message; marker cross-check | VERIFIED | Exist; covered by node-floor, launcher, npx-mode tests (re-run) |
| `install/user-file.ts` `findRepoTop` | One repository detector | VERIFIED | Used by `install.ts` `defaultTarget()` and `uninstall.ts`; git-equivalence table in target-rules.test.ts |
| `.github/workflows/packed-install.yml` | Reusable pack plus ubuntu/windows/PS 5.1/Node 20 jobs | VERIFIED | Present; jobs green in CI and release runs |
| `.github/workflows/release.yml` | Gates then OIDC staged publish | VERIFIED | Read in full; see Key Links |
| `scripts/version-agreement.ts` | Shared agreement check | VERIFIED | `version-agreement.test.ts` 25/25 re-run (inside the 197-test run) |
| `docs/pre-v3-state-layout.md`, README, usage, how-it-works, install/README.md, CONTRIBUTING.md | Docs | VERIFIED | Present and carry the claimed text |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `package.json bin` | `install/grugops.js` | npx | WIRED | Registry rc.1 has the same `bin`; npx run from the registry exited 0 |
| `grugops.ts` | `install.js` / `uninstall.js` | `spawnSync` with env | WIRED | Live run from a checkout through the launcher printed `source: npm:grugops@3.1.0-rc.1` |
| `ci.yml` | `packed-install.yml` | `uses:` | WIRED | ci.yml line 605-606 |
| `release.yml gates` | `packed-install` | `needs` | WIRED | Release run shows the order |
| `packed-install pack` artifact | `publish` job | `grugops-tarball` artifact, staged by path, name checked against the tag | WIRED | Staged shasum equals the registry shasum (46-10) |
| README pinned command | registry | `npx grugops@3.1.0-rc.1` | WIRED | Run against the registry by 46-10 |

### Data-Flow Trace (Level 4)

Not applicable: no component renders dynamic data. The data that matters is the installed tree, covered by the packed round-trip test (install equals a checkout install; uninstall restores).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Non-repository refused (install) | `node install/grugops.js --claude --yes --dry-run` from a non-git scratch folder | `refusing: ... not inside a git repository`, exit 1 | PASS |
| Non-repository refused (`--migrate`) | same with `--migrate` | same refusal, exit 1 | PASS |
| Home refused | same from the scratch `HOME` | `refusing: the target is your home directory`, exit 1 | PASS |
| Subfolder targets top level | same from `repo/sub` | `target: .../repo`, exit 0 | PASS |
| Uninstall via launcher | `node install/grugops.js uninstall --claude --dry-run` from `repo/sub` | target `.../repo`, exit 0 | PASS |
| 8 targeted test files | `npx vitest run` target-rules, node-floor, launcher, npx-mode, package-manifest, release-workflow, install-docs, version-agreement | 8 files, 197 tests passed | PASS |
| Packed round trip and host-tools | `npx vitest run install/packed-install.test.ts install/host-tools.test.ts` | 2 files, 117 tests passed | PASS |
| Registry | `npm view grugops dist-tags versions` and `grugops@3.1.0-rc.1 dist.attestations` | next rc.1, latest rc.0; provenance attestation listed | PASS |
| CI conclusions | `gh run view 46271687399` and `46276277925` | all packed-install jobs and release publish success; `test (windows-latest)` failure (out of scope) | PASS |

### Probe Execution

No `probe-*.sh` declared or present for this phase. Step 7c: SKIPPED (no probes). The packed-install workflow and test serve as the runnable check and were run as above.

### Requirements Coverage

Requirement IDs in plan frontmatter: INST-01 to INST-10 and DOC-01, all 11 accounted for (no orphans; REQUIREMENTS.md maps exactly these 11 to Phase 46).

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|--------------|-------------|--------|----------|
| INST-01 | 46-04, 46-05, 46-09, 46-10 | Pinned `npx grugops@<version> --<agent>`, no cloning | SATISFIED | Truth 1 |
| INST-02 | 46-04, 46-05, 46-08 | Same command runs uninstall, update, `--check`, `--migrate`, `--dry-run` | SATISFIED | Launcher dispatch; README and docs forms; packed round trip covers previews, idempotence, update, migrate |
| INST-03 | 46-04, 46-06 | Refuses Node below 22 | SATISFIED | Floor first import; 15 tests; Node 20 CI job |
| INST-04 | 46-02, 46-03 | Default target git top level; home and non-repository refused | SATISFIED in code; REQUIREMENTS.md still `[ ]` / Pending | Live refusal checks and 20 target-rules tests. No plan ever flipped the checkbox (46-02 and 46-03 summaries list it under `requirements-advanced`, and no later plan claimed it). Bookkeeping defect, not a code gap. The orchestrator should mark INST-04 complete (line 69 and traceability line 144). |
| INST-05 | 46-05 | Versioned npx follow-ups, no cache path; fresh-package uninstall restores tree | SATISFIED | Truth 2 |
| INST-06 | 46-01, 46-06, 46-07 | Ships every file read; no deps or lifecycle scripts; packed-install test gates releases | SATISFIED | Truth 3 |
| INST-07 | 46-01, 46-07, 46-09, 46-10 | CI trusted publishing with named-human staging; hand publish of rc.0 | SATISFIED, lockdown unconfirmed | Truth 4; D-05 lockdown is a human item and is not in the requirement text |
| INST-08 | 46-08 | Recorded decision amends Out of Scope | SATISFIED | PROJECT.md lines 297, 339 |
| INST-09 | 46-08, 46-09 | Plugin one-liner as second path; name drift fixed | SATISFIED | README line 38; no `grug@grugops` left; the `#v3.1.0-rc.1` pin is unrun |
| INST-10 | 46-06, 46-08, 46-09, 46-10 | Windows packed install job green; README shows `npx.cmd` | SATISFIED | `install (windows-latest)` and `windows-npx-cmd` green; README line 29 |
| DOC-01 | 46-08, 46-09 | Three docs name `install --migrate`; pre-v3 link resolves from kit home | SATISFIED | Truth 5 |

### Anti-Patterns Found

Debt markers (TBD/FIXME/XXX) in phase-modified install and workflow files: not scanned file by file beyond the review's 70-file pass; the code review (0 critical) reported none and the repository's own guards (`check:public-docs`, `check:banned-claims`, claim anchors) were reported green by 46-10. No stub patterns found in the launcher or workflows.

Review warnings, judged against the must-haves (all disposition `open`, none undermines a roadmap criterion):

| Finding | Severity | Impact on the goal |
|---------|----------|--------------------|
| WR-01: stray `TARGET` env var overrides the top-level default; a missing target folder inside a repository passes the not-a-repository refusal | Warning | Does not break criterion 2: the default (no `TARGET`, no `--target`) targets the top level, shown live. `TARGET` as an override is older behaviour, but its generic name makes a silent wrong target plausible. Additive and reversible. Human triage |
| WR-02: from a subfolder, uninstall and install miss an install an earlier version made in that subfolder; uninstall prints complete and exits 0 after removing nothing | Warning | Narrow: affects only pre-phase-46 installs made from a subfolder. Criterion 2 specifies the top-level default. It does touch "removes it" for that legacy population and the exit-0 message is misleading. Human triage |
| WR-03: `release.yml` does not require `ci` to be green on the tagged commit | Warning | Criterion 4 requires CI-only publishing with human approval; both hold. The rc.1 record shows the release was approved while `test (windows-latest)` was still running. The human approval is the backstop. Human triage |
| WR-04: the OIDC publish job is not bound to a protected environment | Warning | Staged publish plus human 2FA approval and the npm-side trusted-publisher binding still stand. Defence-in-depth gap. Human triage |
| IN-01 (`latest` is a non-installing rc.0), IN-02 to IN-12 | Info | `latest` is carried as a human decision above. The rest are hardening and message wording |

### Human Verification Required

See the `human_verification` list in the frontmatter. Summary:

1. **npmjs.com lockdown** (require 2FA, disallow tokens): UNKNOWN - verify.
2. **npmjs.com provenance display** for 3.1.0-rc.1: UNKNOWN - verify (registry metadata does list the attestation).
3. **Plugin marketplace pin** `#v3.1.0-rc.1`: not run, UNKNOWN - verify.
4. **PROJECT.md decision wording**: unread by a human.
5. **`latest` dist-tag at rc.0 and the permanent `0.0.0-stage`**: human decision.
6. **Warnings WR-01 to WR-04**: human triage.

### Gaps Summary

No must-have failed. No blocker found. Status is `human_needed` because human-only confirmations remain and the ordered decision tree gives human items priority over `passed`.

Non-code follow-up for the orchestrator: set INST-04 to complete in `.planning/REQUIREMENTS.md` (checkbox at line 69 and the traceability row at line 144). The evidence for it is the 20-case `install/target-rules.test.ts` run and the live refusals above.

Out of scope and unchanged: `test (windows-latest)` fails (46 test files, CAP-02), and four failures in phases 44/45 test files pre-date this phase (installer-fs-census `openAsBlobSync` on Node 26, readUserFile unix-socket path length, two context-io 31-15 cases). The first is logged in `deferred-items.md`.

---

_Verified: 2026-11-29T16:30:00Z_
_Verifier: Claude (gsd-verifier)_
