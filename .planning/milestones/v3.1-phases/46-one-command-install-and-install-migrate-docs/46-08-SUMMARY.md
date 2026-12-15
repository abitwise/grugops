---
phase: 46-one-command-install-and-install-migrate-docs
plan: 08
subsystem: install-docs
tags: [docs, npx, install-guide, migrate, plugin, windows, powershell, out-of-scope]

requires:
  - "46-02: the git-top-level default target, the home and not-a-repository refusals, the option-a target decision"
  - "46-04: the npx launcher (install/grugops.ts) and the Node floor sentence"
  - "46-05: npx mode (printed npx forms, the source record, the D-11 symlink refusal, the GRUGOPS_NPX_VERSION check)"
  - "46-06: CI run 46250286874 (windows-npx-cmd under PowerShell 5.1 with a Restricted policy)"
provides:
  - "docs/usage.md section 'Upgrade a repository installed before 3.0' (install --migrate, npx grugops@<version> --migrate, full-URL pre-v3 link)"
  - "docs/how-it-works.md section 'Upgrading a repository installed before 3.0' (same command, same URL)"
  - "install/README.md sections 'One command with npx (no clone)' and 'From a checkout (contributors, offline use)', npx refusals and printed forms, the git-top-level target rule, npx forms in Undo/Migrating/Updating, the F6 downgrade note, the plugin path with grugops@grugops"
  - "CLAUDE.md line 78 names grugops@grugops in both install forms"
  - ".planning/PROJECT.md amended v1.1 Out of Scope line and Key Decisions row [v3.1, Phase 46, S-03, INST-08]"
affects: [46-09 README Quickstart and scripts/install-docs.test.ts, 46-10 PROJECT.md row outcome]

actuals:
  tokens: 3250     # chars/4 over the realized diff (12,975 changed chars across 5 files)
  tasks: 3
  commits: 3
plan_head_before: 3889ee344ca3937c57b7f898629c17987c321f95
plan_head_after: 8c08b5b7b0aca33914a536d8880f6d95798f38c8

tech-stack:
  added: []
  patterns:
    - "A shipped page links a checkout-only page by full repository URL (STORY-05), never relatively"
    - "Docs quote the code's refusal sentences verbatim and use the <version> placeholder, so they never need a version bump"

key-files:
  created: []
  modified:
    - docs/usage.md
    - docs/how-it-works.md
    - install/README.md
    - CLAUDE.md
    - .planning/PROJECT.md

key-decisions:
  - "install/README.md and docs carry no literal npm i -g or @latest, although plan Task 2 item 1 asked for the sentence 'a global npm i -g install is unsupported': the plan's own must-have (S-03) and plan 46-09's scripts/install-docs.test.ts forbid those literals in install/README.md, so the page says 'A global npm install of grugops is unsupported' and 'none uses the latest tag'"
  - "Plain npx in PowerShell being blocked on a Windows client stays UNKNOWN - verify (RESEARCH A4); the page states only that npx.cmd is not a PowerShell script and that CI runs it under PowerShell 5.1 with a Restricted policy"
  - "The /plugin install grugops@grugops line loses its UNKNOWN - verify mark on the Phase 33 evidence (33-10-SUMMARY: 'Successfully installed plugin: grugops@grugops (scope: local)', from claude plugin install); the #v<version> tag pin keeps the mark"
  - "No claim-registry row changed: no edit fell inside the C-28-087 to C-28-090 regions"
  - "Requirements: INST-08 marked complete (no later plan lists it; 46-10 only flips the row's outcome). DOC-01, INST-09 and INST-10 stay Pending (46-09 lists them). INST-02 stays Pending (46-09's must-have on the README uninstall form names INST-02)"

requirements-completed: [INST-08]
requirements-advanced: [DOC-01, INST-09, INST-02, INST-10]

duration: about 40 min
completed: 2026-11-29
status: complete
---

# Phase 46 Plan 08: install --migrate and npx Install Docs Summary

**The usage and how-it-works pages name `install --migrate` with `npx grugops@<version> --migrate` and a full-URL link to the checkout-only pre-v3 page. install/README.md now opens §2 with the pinned npx command, including `npx.cmd` for PowerShell 5.1, and moves the clone install below it. It quotes every new refusal and printed npx form from the code, and shows the plugin as a Claude-Code-only path named `grugops@grugops`. CLAUDE.md's drifted plugin name is fixed, and PROJECT.md records the amended Out of Scope line.**

## Performance

- **Duration:** about 40 min of task work (from 10:15Z on 2026-11-29), plus test runs.
- **Tasks:** 3 (1 tracer, 2 auto)
- **Files modified:** 5

## Accomplishments

- **Task 1 (tracer):**
  - docs/usage.md gains `## Upgrade a repository installed before 3.0`, between "Start a session" and "Usage across the supported host tools". docs/how-it-works.md gains `## Upgrading a repository installed before 3.0`, right before "Open gaps".
  - Both pages say a repository installed before 3.0 keeps its state in the old layout and a plain install refuses it (install.ts line 3990 holds that refusal). Both show `npx grugops@<version> --migrate` and `--dry-run`, and link `https://github.com/abitwise/grugops/blob/main/docs/pre-v3-state-layout.md`.
  - No anchored region was touched.
- **Task 2:** install/README.md:
  - §2 has `### One command with npx (no clone)`. It shows install, `--dry-run`, `--check`, `--update`, `--migrate`, `uninstall` and `uninstall --dry-run`, each as `npx grugops@<version>`, plus a PowerShell block with `npx.cmd grugops@<version> --claude`.
  - It states:
    - the launcher dispatch and the Node floor sentence (verbatim from install/node-floor.ts);
    - the kit home, with no package copy kept there;
    - `"source": "npm:grugops@<version>"`;
    - the D-11 refusal (verbatim from install.ts line 472);
    - `--update` from the named version;
    - that `grugops@3.1.0-rc.0` has no command.
  - `### From a checkout (contributors, offline use)` holds the clone step and the existing examples. The `--dry-run` comment now says uninstall.js takes it too.
  - Printed commands: the npx install and uninstall prefixes, no cache path, no `GRUGOPS_SRC`, and the POSIX-prefix gap in PowerShell and cmd.
  - Exit codes:
    - Row `1` adds the Node floor, the three home-refusal wordings, the not-a-repository sentence and the launcher's unreadable package version.
    - Row `2` adds the npx symlink refusal and the `GRUGOPS_NPX_VERSION` mismatch.
  - Choosing the target: the precedence is `--target`, `TARGET`, the git top level, then the current folder. A named subfolder is accepted (option-a). The page also says which modes are not refused outside a repository, the `--update`-from-home rule, and uninstall's default.
  - Undo, Migrating and Updating gain npx forms. Undo shows `uninstall.js --dry-run`. Updating carries the F6 sentence: the check compares MAJOR.MINOR.PATCH only, so `3.1.0` to `3.1.0-rc.1` is not warned.
  - §3 shows `/plugin marketplace add abitwise/grugops#v<version>` (marked `UNKNOWN - verify`) and `/plugin install grugops@grugops` (no mark), and says what the plugin lacks (D-19).
- **Task 3:**
  - CLAUDE.md line 78 now reads `grugops@grugops` in both the `/plugin install` and `claude plugin install` forms. Nothing else on that line changed.
  - PROJECT.md: the v1.1 Out of Scope line is rewritten as the plan gave it, and the new Key Decisions row is the first row in the table body.

## Task Commits

1. **Task 1: install --migrate on usage and how-it-works** - `9a37dc8a` (docs)
2. **Task 2: install guide leads with the pinned npx command** - `b0554d23` (docs)
3. **Task 3: one plugin name in CLAUDE.md, amended Out of Scope line** - `8c08b5b7` (docs)

## Verification

- Gates, run after each task and again after Task 3, all exit 0:
  - npm run: check:story-docs, check:public-docs, check:banned-claims, check:claim-anchors (90 rows, 87 byte-identical comparisons), check:imperative-lexicon, check:residual-citations, check:audit-register, check:state-paths and check:diff-disposition (0 findings, as the plan expected);
  - `node scripts/check-kit-refs.js`.
- Task 1 targeted tests: 8 files, 1211 passed. The files: flow-guidance-text, check-diff-disposition, check-uat-oracles, check-foundation-guards, frontmatter, check-audit-register, host-entry-docs and host-tools.
- Task 2 targeted tests: the union of every test file that names install/README.md, docs/usage.md, docs/how-it-works.md, CLAUDE.md, PROJECT.md or the claim registry, plus voice-model and package-manifest. That is 54 files, including message-references and host-entry-docs. Result: 6748 passed, 4 failed, 2 skipped. All four failures are known baseline failures at `6166d9e1`:
  - the socket case: `listen EINVAL`, because the TMPDIR path is longer than the socket path limit;
  - the two context-io 31-15 cases (`BOUND: the ancestor walk is limited …` and `the published step limit …`);
  - skills-doctor ESC/BEL.
- Task 3 targeted tests:
  - check-story-docs, check-public-docs-vocabulary, check-banned-claims, guard-retired and canonical-corpus: 270 passed;
  - check-uat-oracles and check-foundation-guards: 369 passed.
- Wide run (`npx vitest run --exclude '**/scripts/e2e/**'`, 2037 s, after Task 3): 160 files, 12944 passed, 5 failed, 2 skipped, 1 unhandled error. The 5 failures are exactly the known baseline set at `6166d9e1`: the socket case (whose `listen EINVAL` is the 1 error), `openAsBlobSync` (installer-fs-census), skills-doctor ESC/BEL, and the two context-io 31-15 cases. Nothing else failed.
- Acceptance greps:
  - install --migrate: 1 in usage.md and 1 in how-it-works.md.
  - The full pre-v3 URL: 1 in each page. Relative pre-v3 links: 0 and 0.
  - `### One command with npx (no clone)` 1, `### From a checkout (contributors, offline use)` 1, `npx.cmd grugops@<version> --claude` 1, `npx grugops@<version> uninstall` 5.
  - `is not inside a git repository` 1, `symlink mode needs a grugops checkout` 1.
  - `/plugin install grugops@grugops` 1, with no mark on that line. `abitwise/grugops#v<version>` 1.
  - Unpinned `npx grugops( |$)`: 0. No `npm i -g`, `@latest` or `grug@grugops` in install/README.md, README.md or docs/*.md.
  - In CLAUDE.md, `grug@grugops` 0 and `grugops@grugops` 2 occurrences.
  - In PROJECT.md, `npm i -g` 2 and `TUI/wizard installer, global` 0. The first Key Decisions body row starts with `**[v3.1, Phase 46, S-03, INST-08]**`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The legacy state-root spelling tripped check:state-paths**
- **Found during:** Task 1
- **Issue:** The first draft said the old layout lives "under `plans/`". check:state-paths failed with 2 sites outside its allow-list (usage.md:36, how-it-works.md:93).
- **Fix:** Dropped that clause. The plan never asked for it, and the linked page names the path.
- **Files modified:** docs/usage.md, docs/how-it-works.md
- **Commit:** 9a37dc8a

**2. [Rule 1 - Bug] The plan's wording conflicted with its own S-03 must-have and with 46-09's guard**
- **Found during:** Task 2
- **Issue:** Item 1 asked for "never `@latest`; a global `npm i -g` install is unsupported" in install/README.md. The plan's must-have says install/README.md shows no `npm i -g` and no `@latest`. Plan 46-09's scripts/install-docs.test.ts (`globalInstallFindings`) would fail on that literal.
- **Fix:** The page says "none uses the `latest` tag" and "A global npm install of grugops is unsupported and not needed". The literal `npm i -g` lives only in .planning/PROJECT.md, which the plan requires and the guard does not scan.
- **Files modified:** install/README.md
- **Commit:** b0554d23

**3. [Rule 2 - Honesty] The npx.ps1 sentence is hedged**
- **Found during:** Task 2
- **Issue:** The plan's "why" sentence said, as fact, that `npx.ps1` is blocked by the default PowerShell 5.1 execution policy. RESEARCH A4 and 46-06 say this has not been run on a Windows client.
- **Fix:** The page says the default client policy "is expected to block" it, marks that `UNKNOWN - verify`, and states what CI proved: `npx.cmd` under PowerShell 5.1 with a Restricted policy.
- **Commit:** b0554d23

**4. [Rule 3 - Placement] Where the npx subsection sits**
- **Found during:** Task 2
- **Issue:** The plan placed it "right after its first two paragraphs". The second paragraph ends in a colon that introduces the anchored C-28-087 list.
- **Fix:** Inserted it after the intro, which is those paragraphs plus the agent-flags paragraph, and before the examples. The anchored region was not touched.
- **Commit:** b0554d23

**5. [Clarification] Where the Key Decisions rationale points**
- **Issue:** The rationale points at "the `@latest` Out of Scope row". That row is in REQUIREMENTS.md, not PROJECT.md.
- **Fix:** The row now says "(the `@latest` Out of Scope row in REQUIREMENTS.md)". 46-10 edits only the outcome column.
- **Commit:** 8c08b5b7

**Verify-command note:** the plan's `grep -c "grugops@grugops" CLAUDE.md` with a threshold of at least 2 counts lines, and both spellings sit on line 78, so it prints 1. Counting occurrences (`grep -o … | wc -l`) gives 2, which meets the intent.

## Notes for later plans

- **CLAUDE.md stale generated block (RESEARCH Pitfall 15):** line 78 sits inside the GSD-generated stack block (`<!-- GSD:stack-start source:research/STACK.md -->`). Its source no longer holds this text, so a regeneration of that block could bring back the drifted name or drop the fix. Review any regeneration.
- **46-09:** install/README.md now has no literal `npm i -g`, `grugops@latest` or unpinned npx command, so `scripts/install-docs.test.ts` should pass on it as written. The `<version>` placeholder form matches the guard's quiet case `npx grugops@<version> --migrate`.
- **46-10:** the PROJECT.md row outcome reads `— Pending: confirmed when 3.1.0-rc.1 installs from the registry (plan 46-10)`, ready for the planned flip.
- **Not proven live:** the `#v<version>` marketplace tag pin, and plain `npx` on a Windows client (A4). Both are marked `UNKNOWN - verify` on the page.

## Known Stubs

None.

## Threat Flags

None. The edits are docs and planning records only. T-46-24 to T-46-26 are mitigated as planned: one plugin name, every command pinned, and unproven parts marked.

## Self-Check: PASSED

- FOUND: docs/usage.md, docs/how-it-works.md, install/README.md, CLAUDE.md, .planning/PROJECT.md and this SUMMARY.
- FOUND commits: 9a37dc8a, b0554d23 and 8c08b5b7, each an ancestor of HEAD.
- Commits measured: `git rev-list --count 3889ee34..8c08b5b7` = 3.
