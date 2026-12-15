---
phase: 46-one-command-install-and-install-migrate-docs
plan: 10
subsystem: release
status: complete
tags: [release, npm, trusted-publishing, staged-publish, uat, registry, claim-registry]

requires:
  - "46-07: .github/workflows/release.yml (gates, packed-install, publish by npm stage publish) and the CONTRIBUTING.md Releasing section"
  - "46-09: every version text at 3.1.0-rc.1 and the README npx Quickstart"
provides:
  - "grugops@3.1.0-rc.1 on the npm registry under dist-tag next, staged by the release workflow through trusted publishing and approved by a named human (Olger)"
  - "CONTRIBUTING.md ### Release record with the dated 3.1.0-rc.1 entry"
  - "Claim rows C-28-004, C-28-005 and C-28-006 carry the registry measurements; C-28-091 records the tag and keeps the pin UNKNOWN - verify"
  - "PROJECT.md S-03 Key Decisions row: Confirmed"
affects: [phase 46 verification, the human decision on moving latest off 3.1.0-rc.0, the npmjs.com lockdown confirmation]

actuals:
  tokens: 11000    # chars/4 over the realized diff (24,248 chars in caacbbe6 plus this SUMMARY)
  tasks: 3
  commits: 1       # measured before the SUMMARY commit: git rev-list --count a9de9a47..caacbbe6
plan_head_before: a9de9a47f1cc549653e8ee9807d1e23078415164
plan_head_after: caacbbe6b851b775beaf906eaf38419552da5a9d

tech-stack:
  added: []
  patterns:
    - "A release is recorded from observed output only: run URLs, the stage listing, npm view JSON; what a human did not state stays UNKNOWN - verify"

key-files:
  created: []
  modified:
    - CONTRIBUTING.md
    - docs/audit/28-claim-registry.md
    - .planning/PROJECT.md

decisions:
  - "Provenance: the registry metadata for 3.1.0-rc.1 lists a SLSA provenance attestation (dist.attestations.provenance.predicateType https://slsa.dev/provenance/v1), so the CONTRIBUTING sentence that provenance through staging is UNKNOWN - verify was replaced by the observation; what the npmjs.com page shows stays UNKNOWN - verify because the human did not report it"
  - "C-28-006 is lifted on an extra registry run (dry-run install, reinstall byte-identical, dry-run uninstall, uninstall keeping a committed user CLAUDE.md), not on the three-command UAT alone"
  - "The tag pusher is recorded as the GitHub account abitwise (from the run's actor), not as a typed name, because the human's reply named only the main push"
  - "Requirements: INST-01, INST-07 and INST-10 marked complete (reasons below); the npmjs.com lockdown (D-05) is left as an open item for verification, since INST-07's text does not name it"

metrics:
  duration: "about 25 min for Task 3 and close-out (Tasks 1 and 2 were human checkpoints handled by the orchestrator)"
  completed: 2026-11-29
---

# Phase 46 Plan 10: Ship 3.1.0-rc.1 through staged publishing and prove the README line against the registry Summary

**grugops 3.1.0-rc.1 is on npm under `next`, staged by the release workflow through trusted publishing and approved by Olger with 2FA; the README's pinned `npx grugops@3.1.0-rc.1 --claude` installed it from the registry into a scratch repository, at the git top level, with exit 0 for install, `--check` and uninstall.**

## Task 1: the push and the CI run (human checkpoint, resolved)

- Pusher: **Olger** (typed name; reply verbatim "pushed by Olger").
- `git ls-remote origin refs/heads/main` prints `a9de9a47f1cc549653e8ee9807d1e23078415164`.
- CI run: https://github.com/abitwise/grugops/actions/runs/46271687399, headSha `a9de9a47f1cc549653e8ee9807d1e23078415164`, actor `abitwise`.

| Job | Conclusion |
|-----|------------|
| test (ubuntu-latest) | success |
| packed-install / pack | success |
| packed-install / node-floor | success |
| packed-install / windows-npx-cmd | success |
| packed-install / install (ubuntu-latest) | success |
| packed-install / install (windows-latest) | success |
| test (windows-latest) | failure (completed 2026-11-29T15:55:57Z; step `Vitest (e2e lane excluded)`; 46 failed / 115 passed / 1 skipped test files) |

The windows-latest vitest leg is out of scope (CAP-02). It ran 102 minutes and ended `failure` with 46 failing test files, the same 46 as the previous main run on `2e6e5c82` (run 46250286874: 46 failed / 113 passed / 1 skipped); the four CI runs before this one all ended this leg `failure`. One sample failure is a Windows 8.3 path (`C:\Users\RUNNER~1\...`) in a doctor FAIL message. All required jobs concluded `success`.

## Task 2: trust, tag, staged approval (human checkpoint, resolved)

- Approver: **Olger** (typed name; reply "approved by Olger" with pasted terminal output).
- `npm stage list grugops`: id `e0bf847b-3f39-4222-b975-6949ac6eb51d`, version `3.1.0-rc.1`, tag `next`, staged 2026-11-29T15:06:58.462Z by "GitHub Actions (trusted automation)", shasum `dd3f5707c05557b60a96b08a5eca70c51f500569`, access public. `npm stage view` showed status staged. `npm stage approve` went through the npmjs.com web auth flow (2FA) and printed "Staged package e0bf847b-… approved and published successfully."
- Tag: `git ls-remote origin refs/tags/v3.1.0-rc.1` prints `a9de9a47f1cc549653e8ee9807d1e23078415164`. The tag push came from the GitHub account `abitwise` (the run's actor); the human's reply did not name who pushed it.
- Release run: https://github.com/abitwise/grugops/actions/runs/46276277925, headBranch `v3.1.0-rc.1`, headSha `a9de9a47…`, conclusion `success`.

| Job | Conclusion |
|-----|------------|
| gates | success |
| packed-install / pack | success |
| packed-install / node-floor | success |
| packed-install / install (ubuntu-latest) | success |
| packed-install / windows-npx-cmd | success |
| packed-install / install (windows-latest) | success |
| publish | success |

The tag push also started a `ci` run on the tag (https://github.com/abitwise/grugops/actions/runs/46276278011); it is not part of this plan's evidence.

### Registry evidence (re-queried by this agent at 15:22 UTC)

- `npm view grugops@3.1.0-rc.1 version` → `3.1.0-rc.1`
- `npm view grugops dist-tags --json` → `{"latest": "3.1.0-rc.0", "next": "3.1.0-rc.1"}`
- `npm view grugops versions --json` → `["0.0.0-stage", "3.1.0-rc.0", "3.1.0-rc.1"]`
- rc.1: `bin {"grugops": "install/grugops.js"}`, `dist.shasum dd3f5707c05557b60a96b08a5eca70c51f500569` (matches the staged shasum), `fileCount 283`, `dist.attestations` with `url https://registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0-rc.1` and `provenance.predicateType https://slsa.dev/provenance/v1`, published `2026-11-29T15:19:49.997Z`.
- `gh secret list` printed nothing (exit 0): no repository secrets, so no npm token.
- `latest` was set to `3.1.0-rc.0` by the hand publish of 2026-11-28 (46-01-SUMMARY) and still points there.
- Full JSON: `/tmp/claude-1000/-home-olger-projects-public-grugops/6f361b05-3f4d-4443-971b-54b1628bf854/scratchpad/46-10-npm-view-rc1.json` (scratch space, may be cleared).

Open Question 10 is settled: staging the packed tarball by path through trusted publishing worked.

### Items the human did not state

1. npmjs.com lockdown (require 2FA, disallow tokens): not confirmed by the human in the approval reply — `UNKNOWN - verify`.
2. Provenance on the npmjs.com page: not stated by the human; the registry metadata lists a provenance attestation.
3. Optional plugin lines (`/plugin marketplace add abitwise/grugops#v3.1.0-rc.1`, `/plugin install grugops@grugops`): not run.

No follow-up answer from the human arrived before this SUMMARY was committed.

No agent ran `npm trust`, `npm stage approve`, `npm publish`, `npm dist-tag`, `npm deprecate`, `git tag` or `git push` in this plan.

## Task 3: the README line against the registry

Setup: scratch folders under `/tmp/claude-1000/-home-olger-projects-public-grugops/6f361b05-3f4d-4443-971b-54b1628bf854/scratchpad/uat4610/` (abbreviated `$U` below): `repo/` (`git init -q`, one empty commit) with `repo/sub/`, `home/`, `kithome/`, and empty npm caches `cache1/`, `cache2/`. Every command ran from `$U/repo/sub` with `HOME=USERPROFILE=$U/home`, `GRUGOPS_HOME=$U/kithome`, `TMPDIR=<scratchpad>/t`. Node v26.12.1, npm 11.20.0.

**Run 1** — `npm_config_cache=$U/cache1 npx --yes grugops@3.1.0-rc.1 --claude --yes` → exit 0

```
== grugops install ==
source: npm:grugops@3.1.0-rc.1
home:   $U/kithome
kit:    $U/kithome/agent-factory
target: $U/repo
tools detected: none-detected
agents: Claude Code (named by flag)
... (kit copied, 7 skills, 21 role adapters, AGENTS.md, CLAUDE.md pointer, state seed,
     10 tools/grugops runnables, .claude/settings.json with 55 ask rules, .grugops/install.json)
== install complete ==
```

`target:` names the repository top level, not `sub/`. `$U/repo/.grugops/install.json` records `"source": "npm:grugops@3.1.0-rc.1"`, `"kitVersion": "3.1.0-rc.1"`, `"target": "$U/repo"`. The npx cache held `node_modules/grugops/package.json` at `grugops 3.1.0-rc.1`.

**Run 2** — `npm_config_cache=$U/cache1 npx --yes grugops@3.1.0-rc.1 --check` → exit 0

```
== grugops doctor (--check) ==
target: $U/repo
  ok  kit-root sources agree ...
  ok  state layout: memory-bank/plans/
  ... (kit route, 55 ask rules present, Claude Code 2.1.332 meets the v2.1.293 floor)
ALL CHECKS PASSED
```

**Run 3** — `npm_config_cache=$U/cache2 npx --yes grugops@3.1.0-rc.1 uninstall --claude` (cache2 empty before: 0 entries) → exit 0

```
== grugops uninstall ==
target: $U/repo
source: npm:grugops@3.1.0-rc.1
agents to remove: Claude Code
  removed  .claude/settings.json (55 ask rule(s) ...) ... 44 ledger entries removed, 11 dirs rmdir'd
  removed  .grugops/install.json (grugops-owned marker; seeded .grugops/ state preserved)
== uninstall complete ==
```

After uninstall the repository holds only the seeded `.grugops/` and `memory-bank/` (kept by design) and the `tools/` folder.

`grep -nE "_npx|cache1|cache2|\.npm"` over all three outputs: no match. The one non-repository temporary path in the output is the adapter render mirror under `TMPDIR`, and the installer's next line states that mirror no longer exists. The only other trailing output is npm's own "New major version of npm available" notice.

**Extra registry run (for C-28-006)** — a second scratch repository, `uat4610b/`, whose own `CLAUDE.md` (`# my own notes` / `keep me`) was committed first, an empty cache per command, from `sub/`:

| Command | Exit | Result |
|---------|------|--------|
| `npx --yes grugops@3.1.0-rc.1 --claude --yes --dry-run` | 0 | `== install complete (DRY_RUN — nothing changed) ==`; repository + kit-home hash unchanged (`e95abf604ed7f19f`), kit home 0 entries |
| `npx --yes grugops@3.1.0-rc.1 --claude --yes` | 0 | `== install complete ==`; hash `7495ff46683c3318` |
| same, again | 0 | hash `7495ff46683c3318`, IDENTICAL |
| `npx --yes grugops@3.1.0-rc.1 uninstall --claude --dry-run` | 0 | `== uninstall complete (DRY_RUN — nothing changed) ==`; hash IDENTICAL |
| `npx --yes grugops@3.1.0-rc.1 uninstall --claude` | 0 | `== uninstall complete ==`; `git diff --stat` empty, `CLAUDE.md` unchanged |

No output in this run named a cache folder.

### Records changed (commit caacbbe6)

- `CONTRIBUTING.md`: `### Release record` → `#### 3.1.0-rc.1, 2026-11-29` (commit, pusher, both run URLs and job conclusions, the stage listing, approver, dist-tags, versions, the `latest` history, the provenance attestation as listed in `npm view`, the npmjs.com page and the lockdown as `UNKNOWN - verify`, the README-command result, the plugin pin "not run live"). The sentence "Whether provenance survives staged publishing is `UNKNOWN - verify` until it is observed" was removed because the registry metadata now shows an attestation.
- `docs/audit/28-claim-registry.md`: C-28-004 gains the REGISTRY measurement and its NOT-CLAIM sentence now names `latest` still at rc.0; C-28-005 gains (6) the registry run and now does not claim the other five agent flags against the registry; C-28-006 gains (5) the extra registry run and the same narrower NOT-CLAIM; C-28-091 keeps the `#v3.1.0-rc.1` pin `UNKNOWN - verify` and records that the tag exists. The verbatim blocks are unchanged.
- `.planning/PROJECT.md`: the `[v3.1, Phase 46, S-03, INST-08]` outcome is `✓ Confirmed: 3.1.0-rc.1 installed from the registry on 2026-11-29 with the pinned npx command (plan 46-10)`.

## Verification

| Check | Result |
|-------|--------|
| `npm view grugops@3.1.0-rc.1 version` | `3.1.0-rc.1` |
| `npm run check:claim-anchors` | exit 0, ALL CHECKS PASSED |
| `npm run check:audit-register` | exit 0, ALL CHECKS PASSED |
| `npm run check:story-docs` | exit 0, ALL CHECKS PASSED |
| `npm run check:public-docs` | exit 0, ALL CHECKS PASSED |
| `npm run check:banned-claims` | exit 0, ALL CHECKS PASSED |
| `npm run check:imperative-lexicon` | exit 0, ALL CHECKS PASSED |
| `npm run check:state-paths` | exit 0, ALL CHECKS PASSED |
| `npm run check:diff-disposition` | exit 0, ALL CHECKS PASSED |
| `node scripts/check-kit-refs.js` | exit 0, ALL CHECKS PASSED |
| `grep -c "### Release record" CONTRIBUTING.md` | 1 |
| vitest: check-audit-register, check-banned-claims, check-diff-disposition, check-public-docs-vocabulary, generate-safety-surface, install-docs, version-agreement, check-foundation-guards, check-claim-anchors | 9 files, 842 tests passed (the FAIL lines in the log are negative-case fixtures) |

## Requirements

- **INST-01 — complete.** The README line `npx grugops@3.1.0-rc.1 --claude` installed from the registry without cloning, from a subfolder, at the top level (Run 1), with `--check` and uninstall exit 0.
- **INST-07 — complete.** The release workflow staged 3.1.0-rc.1 through trusted publishing (staged by "GitHub Actions (trusted automation)", no npm token in the repository) and Olger approved it with 2FA; 3.1.0-rc.0 was published by hand in 46-01. The D-05 lockdown is not part of INST-07's text and is listed as an open item.
- **INST-10 — complete.** `packed-install / install (windows-latest)` and `packed-install / windows-npx-cmd` concluded `success` in both the CI run and the release run; README.md line 29 shows `npx.cmd grugops@3.1.0-rc.1 --claude` for PowerShell 5.1.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Evidence] Extra registry run before lifting C-28-006**
- **Found during:** Task 3
- **Issue:** C-28-006 claims `--dry-run` previews, safe re-runs and that uninstall leaves the user's content; the plan's three-command UAT measures none of those against the registry.
- **Fix:** ran dry-run install, install, reinstall, dry-run uninstall and uninstall from the registry in a second scratch repository with a committed user `CLAUDE.md`, and lifted the sentence on that output.
- **Files modified:** docs/audit/28-claim-registry.md
- **Commit:** caacbbe6

**2. [Rule 1 - Accuracy] C-28-004's NOT-CLAIM sentence was rewritten, not just removed**
- **Found during:** Task 3
- **Issue:** removing it outright would leave the row silent on `latest`, which still points at the non-installing rc.0.
- **Fix:** the sentence now says the row does not claim `latest` points at rc.1.
- **Commit:** caacbbe6

Otherwise the plan ran as written. The plan's must-have "the human confirms the package requires 2FA and disallows tokens" is not met: the human did not state it, so it is recorded as `UNKNOWN - verify`, not as done.

## Open items (for the human / phase verification)

1. `latest` points at `3.1.0-rc.0`, which has no `bin`, so an unpinned `npx grugops` fetches a package that does not run. Moving `latest` (`npm dist-tag add grugops@3.1.0-rc.1 latest` or waiting for 3.1.0) is the human's decision.
2. npmjs.com lockdown (require 2FA, disallow tokens): `UNKNOWN - verify` until the human confirms.
3. What the npmjs.com page shows about provenance: `UNKNOWN - verify`.
4. The `#v3.1.0-rc.1` plugin pin: not run live, `UNKNOWN - verify` (C-28-091).
5. The permanent `0.0.0-stage` placeholder: deprecating it is a human decision (46-01).
6. The windows-latest vitest leg (CAP-02, out of scope) ended `failure` with 46 failing test files, unchanged from the previous main run.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: CONTRIBUTING.md (`grep -c "### Release record"` → 1)
- FOUND: docs/audit/28-claim-registry.md (C-28-004/005/006 registry sentences; C-28-091 pin still `UNKNOWN - verify`)
- FOUND: .planning/PROJECT.md (no `Pending: confirmed when 3.1.0-rc.1` left; the S-03 row reads `✓ Confirmed`)
- FOUND: .planning/phases/46-one-command-install-and-install-migrate-docs/46-10-SUMMARY.md
- FOUND: commit caacbbe6 is an ancestor of HEAD; `git rev-list --count a9de9a47..HEAD` = 1 before the SUMMARY commit
- FOUND: registry `3.1.0-rc.1` (`npm view`), tag `v3.1.0-rc.1` and `main` both at `a9de9a47` (`git ls-remote`)
