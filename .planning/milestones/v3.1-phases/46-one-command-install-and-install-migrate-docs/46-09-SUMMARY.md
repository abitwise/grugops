---
phase: 46-one-command-install-and-install-migrate-docs
plan: 09
subsystem: release
status: complete
tags: [release, version-bump, readme, quickstart, npx, claim-registry, docs-guard]

requires:
  - "46-05: the npx printed commands and scripts/packed-install-check.js (the nine-step packed round trip)"
  - "46-07: scripts/version-agreement.ts and its fixture cases; the release workflow's first gate"
  - "46-08: install/README.md, docs/usage.md and docs/how-it-works.md on the npx story, with no literal global install or latest tag"
provides:
  - "Version 3.1.0-rc.1 in package.json, both lockfile root fields, agent-factory/VERSION, .claude-plugin/plugin.json, install/README.md and the README npx, npx.cmd and abitwise/grugops#v lines"
  - "README Quickstart: npx grugops@3.1.0-rc.1 --claude, the npx.cmd line, the uninstall and --dry-run forms, the Upgrading step and the plugin as a second path"
  - "Claim rows C-28-004, C-28-005, C-28-006 re-measured; C-28-091 and C-28-092 added; the registry carries 92 rows"
  - "scripts/version-agreement.test.ts: the real-tree case (D-18)"
  - "scripts/install-docs.test.ts: globalInstallFindings, latestFindings, unpinnedNpxFindings, driftedPluginFindings and the install --migrate presence cases"
affects: [46-10 trust setup, tag push v3.1.0-rc.1, staged approval and the registry check]

actuals:
  tokens: 10000    # chars/4 over the realized diff (39,944 diff chars across 14 files, the rebuilt check-audit-register.js included)
  tasks: 3
  commits: 6
plan_head_before: 1ec93e8cff9dc24522ac54fe324e74465ad00404
plan_head_after: fd16bf6cac8a2dcdf8a1332846b5d4dd05982116

tech-stack:
  added: []
  patterns:
    - "A real-tree case runs the release gate's pure function over the committed tree in ordinary CI"
    - "A docs guard derives its page set from shippedDocs() rather than listing pages"

key-files:
  created:
    - scripts/install-docs.test.ts
  modified:
    - package.json
    - package-lock.json
    - agent-factory/VERSION
    - .claude-plugin/plugin.json
    - install/README.md
    - README.md
    - docs/audit/28-claim-registry.md
    - scripts/version-agreement.test.ts
    - install/mode-census.test.ts
    - scripts/check-foundation-guards.test.ts
    - scripts/check-audit-register.ts
    - scripts/check-audit-register.js
    - scripts/check-audit-register.test.ts

decisions:
  - "The README Quickstart leads with the pinned npx command, as the plan prescribes; every claim that the registry copy of 3.1.0-rc.1 runs is marked UNKNOWN - verify until 46-10 (C-28-004, C-28-005, C-28-006 each carry a WHAT THIS ROW STILL DOES NOT CLAIM sentence)"
  - "The docs guard predicates are a little wider than the plan's four spellings: a global flag anywhere on an npm install line (npm install grugops -g) and npx options before the package (npx -y grugops) also fire"
  - "Requirements: INST-02, INST-09 and DOC-01 marked complete (46-10 does not list them and owes no part of them); INST-01, INST-07 and INST-10 stay Pending (46-10 lists them)"

metrics:
  duration: "about 54 min (the wide run took 32 min of it)"
  completed: 2026-11-29
---

# Phase 46 Plan 09: Version 3.1.0-rc.1, the npx Quickstart and the install docs guard Summary

**Every version text reads 3.1.0-rc.1 and agrees under the release gate; the README Quickstart is the pinned `npx grugops@3.1.0-rc.1 --claude` command with the Windows `npx.cmd` line, the uninstall and `--dry-run` forms, an Upgrading step naming `install --migrate`, and the Claude Code plugin as a second path; five claim rows are measured; and a new docs guard fails on a global install, the `latest` tag, an unpinned npx command or the drifted plugin name.**

## Performance

- **Duration:** about 54 min, 2026-11-29 12:20 to 13:14 UTC (the wide run took 1923 s of it)
- **Tasks:** 3 of 3
- **Files:** 1 created, 13 modified (one of them the rebuilt `scripts/check-audit-register.js`)

## Accomplishments

- **Version 3.1.0-rc.1 everywhere the gate reads.** package.json, both package-lock.json root fields (edited by hand; nothing else in the lockfile changed), agent-factory/VERSION (`3.1.0-rc.1` plus one LF, checked with `od -c`), .claude-plugin/plugin.json and the install/README.md `**Version:` line. The install/README.md paragraph now says VERSION is canonical, the plugin mirrors it, package.json carries the same string, `node scripts/version-agreement.js` holds them equal, and 3.1.0-rc.0 was a name claim that does not install.
- **README Quickstart.** Step 1 is `npx grugops@3.1.0-rc.1 --claude`, with a comment naming the other five agent flags, then the `npx.cmd grugops@3.1.0-rc.1 --claude` line for Windows PowerShell 5.1 and a pointer to install/README.md for the checkout install. Then come the uninstall form `npx grugops@3.1.0-rc.1 uninstall --claude` with the `--dry-run` note (C-28-006), the Upgrading paragraph naming `install --migrate` with `npx grugops@3.1.0-rc.1 --migrate` and the relative link to docs/pre-v3-state-layout.md (C-28-092), and the Claude Code plugin paragraph with `/plugin marketplace add abitwise/grugops#v3.1.0-rc.1` and `/plugin install grugops@grugops`, which says what the plugin does not carry (C-28-091). Step 2 is unchanged.
- **Claim registry.** C-28-004, C-28-005 and C-28-006 have new verbatim blocks and re-measured, dated mechanisms. C-28-091 and C-28-092 are new `kind: install` rows. The plan 46-09 annotation records 92 rows, the number `readRegistry().claims.length` returned. Each row that touches the registry copy of rc.1 has a WHAT THIS ROW STILL DOES NOT CLAIM sentence marked `UNKNOWN - verify` until 46-10.
- **Real-tree version agreement case** in scripts/version-agreement.test.ts: the committed tree passes with no tag and with `v<package.json version>`, and a control shows it fails for another tag.
- **scripts/install-docs.test.ts** (new, test only, no `.js` twin). It holds four pure predicates and the `install --migrate` presence checks over README.md, install/README.md, CLAUDE.md, CONTRIBUTING.md and every `shippedDocs(REPO_ROOT)` page (39 pages on this tree).

## Version agreement output

```
$ node scripts/version-agreement.js v3.1.0-rc.1
PASS version agreement: 3.1.0-rc.1 in 12 places
```

At the Task 1 commit it printed `in 9 places`. Task 2 added three: the uninstall and `--migrate` npx lines and the `#v3.1.0-rc.1` plugin pin.

## claude plugin validate

Claude Code 2.1.332 is on PATH. `claude plugin validate .` exited 0 and printed `✔ Validation passed with warnings`. That answers RESEARCH A6: the validator accepts the pre-release version `3.1.0-rc.1` in plugin.json. The warnings were `ICON_MISSING` (no plugin icon) and `CLAUDE.md at the plugin root is not loaded as project context`. One line of advice did not change the verdict: the README has no `/plugin install grugops --marketplace abitwise/grugops` line, a one-step form for Claude Code 2.1.275 or later. I did not adopt it, because the plan prescribes the two-step form and only that form has been run live.

## Packed-tarball check on this tree

`npm pack` of the 3.1.0-rc.1 tree (`grugops-3.1.0-rc.1.tgz`, 283 files), then `node scripts/packed-install-check.js --tarball <dir>`. This installs through the bin with all six agent flags. It printed `PASS tarball`, `PASS dry-run`, `PASS install`, `PASS reinstall (repository 114 entries and kit home 170 entries byte-identical)`, `PASS check`, `PASS update`, `PASS migrate`, `PASS twin`, `PASS uninstall-dry-run`, `PASS uninstall` and `== packed install check: PASS ==`. Rows C-28-005, C-28-006 and C-28-092 cite it.

## Task Commits

1. **Task 1 (tracer): version bump, Quickstart step 1, C-28-004/005 and the real-tree case:** `28743df8` (feat). Tracer gate: I re-ran `<verify>` before expanding. Version agreement PASS, version-agreement.test.ts 25/25, check:claim-anchors and check:story-docs exit 0.
2. **Task 2: uninstall and preview, Upgrading, plugin path, C-28-006/091/092 and the 92-row annotation:** `8e193f84` (docs)
3. **Task 3 (TDD): docs guard:** RED `88b4d7ce` (test), GREEN `1466ad2d` (feat)
4. **Deviation fix: install claim cardinality 14 -> 16:** `bb10d243` (fix)
5. **Registry accuracy: C-28-004's place count after Task 2:** `fd16bf6c` (docs)

## TDD Gate Compliance (Task 3)

RED (`88b4d7ce`): the predicates were stubs that returned `[]`. `npx vitest run scripts/install-docs.test.ts` printed:

```
     × globalInstallFindings fires on "npm i -g grugops", and names its line 5ms
     × globalInstallFindings fires on "npm i --global grugops", and names its line 1ms
     × globalInstallFindings fires on "npm install -g grugops", and names its line 0ms
     × globalInstallFindings fires on "npm install --global grugops", and names its line 0ms
     × latestFindings fires on "npx grugops@latest --claude", and names its line 0ms
     × unpinnedNpxFindings fires on "npx grugops --claude", and names its line 0ms
     × unpinnedNpxFindings fires on "npx.cmd grugops --claude", and names its line 0ms
     × unpinnedNpxFindings fires on "run `npx grugops` in the repository", and names its line 0ms
     × driftedPluginFindings fires on "/plugin install grug@grugops", and names its line 0ms
 Test Files  1 failed (1)
      Tests  9 failed | 18 passed (27)
```

The 18 that passed were the quiet cases, the real-docs scan and the presence cases. None of them depends on a predicate firing. GREEN (`1466ad2d`): 34/34 pass. That covers the 27 above, plus three planted lines (`npm install grugops -g`, `npx -y grugops --claude`, `then run npx grugops.`) and three quiet lines (`npm install --save-dev typescript`, `npx -y grugops@3.1.0-rc.1 --claude`, `npx grugops-other --claude`). No REFACTOR commit.

## Verification

- `node scripts/version-agreement.js v3.1.0-rc.1`: exit 0, `PASS version agreement: 3.1.0-rc.1 in 12 places`.
- `npx vitest run scripts/version-agreement.test.ts`: 25/25 (the real-tree cases included). `npx vitest run scripts/install-docs.test.ts`: 34/34.
- At HEAD `fd16bf6c`, each of these exited 0: check:claim-anchors (92 rows, 89 verbatim comparisons), check:story-docs, check:public-docs, check:banned-claims, check:imperative-lexicon, check:state-paths, check:residual-citations, check:diff-disposition (0 findings), check:audit-register and `node scripts/check-kit-refs.js`.
- `npm run typecheck`: exit 0. `npm run build` then `npm run freshness`: `All build outputs fresh: 102 committed .js file(s) match a rebuild of their sources.`
- Acceptance greps: in README.md, `npx grugops@3.1.0-rc.1 --claude` 1, `npx.cmd grugops@3.1.0-rc.1 --claude` 1, `claim: C-28-091` 1, `claim: C-28-092` 1, `npx grugops@3.1.0-rc.1 uninstall --claude` 1, `install --migrate` 1, `](docs/pre-v3-state-layout.md)` 1 and `/plugin install grugops@grugops` 1. In the registry, `^### C-28-09[12]` 2. In scripts/install-docs.test.ts, `shippedDocs` at least 1.
- **Wide run** (`npx vitest run --exclude '**/scripts/e2e/**'`, scratchpad TMPDIR) at `1466ad2d`, the Task 3 commit: 162 files, **13012 passed, 9 failed, 2 skipped**, 1 unhandled error, 1923 s.
  - 5 of the failures are the known baseline by name: `readUserFile: a unix socket is not-regular (socket)`, whose `listen EINVAL` on the long scratchpad path is also the 1 unhandled error; the installer-fs-census `openAsBlobSync` case (`every node:fs export whose name may mark a content read is classified…`); the skills-doctor ESC/BEL case; and the two context-io 31-15 cases (`BOUND: the ancestor walk is limited…` and `the published step limit is the one the walk has…`).
  - The other 4 were mine, all in scripts/check-audit-register.test.ts: the install kind count was still 14 when the registry had 16. Fixed in `bb10d243`.
  - After the fix I re-ran every test file that imports check-audit-register: audit-prepass, generate-safety-surface, generate-guarantees, check-diff-disposition, check-banned-claims, audit-model, check-public-docs-vocabulary, check-claim-anchors, model-dial-consistency, check-foundation-guards and check-audit-register. Result: **11 files, 1049/1049 passed**. I also re-ran `npm run check:audit-register` (exit 0), typecheck and freshness.
  - The `fd16bf6c` commit changes only a mechanism sentence in the registry, so I re-ran check:claim-anchors (exit 0) for it.

## Census moves

- `SCRIPTS_TEST_FILE_COUNT` 91 -> 92 (install/mode-census.test.ts) and `TRIPWIRE_MODULES` 91 -> 92 (scripts/check-foundation-guards.test.ts). Both were re-derived on 2026-11-29: `ls scripts/*.test.ts | wc -l` printed 92. Both comments are dated.
- Not moved, because no non-test module and no install/ file was added: NON_TEST_MODULE_COUNT (127), the flat non-test scripts/*.ts count (80, re-listed), and the install/ product module count (14).
- `CLAIM_KIND_CARDINALITY` install 14 -> 16 and `MIRROR_INSTALL_CLAIMS` 14 -> 16 (deviation 1).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The install claim cardinality was not moved with the two new install rows**
- **Found during:** the wide run, after Task 3
- **Issue:** scripts/check-audit-register.ts pins the per-kind claim count (`CLAIM_KIND_CARDINALITY`), and its test mirrors that count (`MIRROR_INSTALL_CLAIMS`). The two `kind: install` rows added in Task 2 made check:audit-register and 4 of its test cases red: `install declares 14 but the registry carries 16`. The plan did not list these files.
- **Fix:** both counts moved 14 -> 16, each with a dated comment, and the `.js` was rebuilt with `npm run build`. D-04 asks for this edit in the same commit as the registry rows. It landed one commit later, and the code comment says so.
- **Files modified:** scripts/check-audit-register.ts, scripts/check-audit-register.js, scripts/check-audit-register.test.ts
- **Commit:** bb10d243

**2. [Rule 2 - Correctness] C-28-092 names scripts/install-docs.test.ts only once the file exists**
- **Found during:** Task 2
- **Issue:** a mechanism that cites a test file that does not exist yet would be false at the Task 2 commit.
- **Fix:** Task 2 left the citation out. Task 3's GREEN commit added it to the C-28-092 mechanism, so docs/audit/28-claim-registry.md is also in the Task 3 commit.
- **Commit:** 1466ad2d

**3. [Rule 1 - Accuracy] C-28-004's place count**
- **Issue:** the mechanism written in Task 1 quoted `in 9 places`. After Task 2 the gate compares 12.
- **Fix:** the mechanism now quotes the 12-place output and lists what is compared.
- **Commit:** fd16bf6c

**4. Predicates wider than the plan's spellings (intended).** globalInstallFindings fires on `-g` or `--global` anywhere on an `npm i` or `npm install` line. unpinnedNpxFindings allows npx options before the package and whitespace runs, and fires at a sentence end. The plan's four global spellings and its two unpinned spellings all still fire, and every quiet case the plan names stays quiet.

## Requirement decisions

- **INST-02: marked complete.** The same command runs uninstall, update, `--check`, `--migrate` and `--dry-run`. The bin, the npx printed commands and `uninstall --dry-run` came in 46-04 and 46-05, and the packed check on this tree passes the dry-run, check, update, migrate, uninstall-dry-run and uninstall steps. 46-08 documented the forms in install/README.md, and this plan put the README uninstall form and the `--dry-run` note in place, the must-have 46-08 left it Pending for. 46-10-PLAN.md does not list or mention INST-02.
- **INST-09: marked complete.** The README presents the plugin as a second, Claude-Code-only path (C-28-091). The drifted name is gone from CLAUDE.md (46-08), and scripts/install-docs.test.ts now fails on it. 46-10 does not list or mention INST-09. The `#v<version>` marketplace pin is still `UNKNOWN - verify`, but it is not part of the requirement text.
- **DOC-01: marked complete.** README.md, docs/usage.md and docs/how-it-works.md each name `install --migrate`. The two shipped pages link the pre-v3 page by its full repository URL, which resolves from a kit home. README.md links it relatively; README.md is not copied to the kit home. scripts/install-docs.test.ts holds all of this. 46-10 does not list or mention DOC-01.
- **INST-01: Pending.** 46-10 lists it. The registry copy of 3.1.0-rc.1 must install.
- **INST-07: Pending.** 46-10 lists it: trust setup, tag, CI stage and human approval.
- **INST-10: Pending.** 46-10 lists it. 46-06's CI evidence (run 46250286874, windows-npx-cmd under PowerShell 5.1 with the Restricted policy) stands, and the README now shows `npx.cmd`. The release run in 46-10 is listed as the closing evidence.

## What 46-10 needs from the human

The steps are in CONTRIBUTING.md "Releasing (maintainers)", in order (46-07 SUMMARY):

1. Push main (plans 46-07 to 46-09) and wait until `ci` is green, packed-install included. The README now names `3.1.0-rc.1`, which the registry does not have yet (RESEARCH Pitfall 16). Keep this push and the tag push close together.
2. `npm trust github grugops --file release.yml --repo abitwise/grugops --allow-stage-publish` (npm 11.15.0 or later, 2FA).
3. Right after that, `git tag v3.1.0-rc.1` and `git push origin v3.1.0-rc.1`. The tree passes the release workflow's first gate for this tag (`PASS version agreement: 3.1.0-rc.1 in 12 places`).
4. Watch the release run: the gates, packed-install and publish must all succeed.
5. `npm stage list grugops`, then `npm stage view <id>`, then `npm stage approve <id>` with 2FA, all inside the 2-day trust window.
6. On npmjs.com, require 2FA and disallow tokens. Record `npm view grugops dist-tags --json` and the provenance display.
7. Decide whether to move `latest` off rc.0. This is a human `npm dist-tag` command.

After that, 46-10 checks the registry copy, `npx grugops@3.1.0-rc.1 --claude` from npm. It can then lift the `UNKNOWN - verify` sentences in C-28-004, C-28-005 and C-28-006. The `#v3.1.0-rc.1` plugin pin in C-28-091 can be tried live once the tag exists.

## Known Stubs

None. The three rows' WHAT THIS ROW STILL DOES NOT CLAIM sentences are deliberate, and 46-10 resolves them.

## Threat Flags

None. No new endpoint, auth path or trust-boundary file. T-46-28 is mitigated by the real-tree case, and T-46-29 by scripts/install-docs.test.ts. T-46-SC: no package was installed, and the lockfile root fields were edited by hand.

## Self-Check: PASSED

- FOUND: scripts/install-docs.test.ts, README.md, agent-factory/VERSION, scripts/version-agreement.test.ts, this SUMMARY
- FOUND commits (each an ancestor of HEAD): 28743df8, 8e193f84, 88b4d7ce, 1466ad2d, bb10d243, fd16bf6c
- MEASURED: `git rev-list --count 1ec93e8c..HEAD` = 6 before the SUMMARY commit
