# Phase 51: baseline at the phase base commit

What passed and what failed before any code of this phase existed. Later plans compare with it.

- base commit: 114d6c23ef9bb44cdb369950a46382d1a8f8e482
- why this commit: it is the parent of 310d1a22, the first code commit of plan 51-01
- where it was read: a clean clone made by `51-clean-check.sh --at <base commit>`, with the repository's node_modules folder linked
- versions: vitest 4.1.8, Node v26.14.0, git 2.53.0, on Linux
- date: 2026-12-27

## Guards

Exit codes as the shell returned them, one run each. The `check-*` rows ran as `node scripts/<name>.js`, the `freshness:*` rows as `npm run <name>`.

| Guard | Exit code |
|-------|-----------|
| check-banned-claims | 0 |
| check-public-docs-vocabulary | 0 |
| check-state-paths | 0 |
| check-claim-anchors | 0 |
| check-foundation-guards | 0 |
| check-diff-disposition | 0 |
| check-audit-register | 0 |
| check-imperative-lexicon | 0 |
| check-kit-refs | 0 |
| check-role-rules | 0 |
| freshness:catalog | 0 |
| freshness:adapters | 0 |
| freshness:guarantees | 0 |
| freshness:hook-manifest | 0 |

## Full suite

Command: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile.json=/var/tmp/grugops-w51/baseline.json`, with `TMPDIR=/var/tmp/grugops-w51`.

- started 2026-12-27T09:48:07Z, ended 2026-12-27T10:36:40Z, exit code 0
- test files: 170
- tests: 16703
- passed: 16683
- failed: 0
- skipped: 20

These numbers, the list below and the table at the end were read by a script from the JSON report `/var/tmp/grugops-w51/baseline.json`; the exit code and the two times come from the shell. The report is outside the repository and can be gone later. The end-to-end tests under `scripts/e2e/` were not part of this run.

## Failing tests at the base commit

none

## Tests per file

For the comparison of plan 51-14, which looks for files with fewer cases.

| Test file | Tests | Of these skipped |
|-----------|-------|------------------|
| hooks/admission-guard.test.ts | 85 | 0 |
| install/agent-flag-census.test.ts | 15 | 0 |
| install/agent-picker.test.ts | 25 | 0 |
| install/agents-record.test.ts | 215 | 0 |
| install/canonical-path.test.ts | 88 | 0 |
| install/checkpoint-ask-rules.test.ts | 16 | 0 |
| install/claude-version-doctor.test.ts | 20 | 0 |
| install/closing-claims.test.ts | 39 | 0 |
| install/consult-pin.test.ts | 6 | 0 |
| install/delivery.test.ts | 116 | 0 |
| install/host-entries.test.ts | 54 | 0 |
| install/host-entry-docs.test.ts | 37 | 0 |
| install/host-tools-prose.test.ts | 22 | 0 |
| install/host-tools.test.ts | 129 | 0 |
| install/install.test.ts | 536 | 1 |
| install/installer-cross-version.test.ts | 13 | 0 |
| install/installer-dry-run.test.ts | 23 | 0 |
| install/installer-fs-census.test.ts | 28 | 0 |
| install/installer-kit-home.test.ts | 65 | 0 |
| install/installer-marker-retention.test.ts | 10 | 0 |
| install/installer-never-installed.test.ts | 41 | 0 |
| install/installer-prune.test.ts | 25 | 0 |
| install/installer-special-files.test.ts | 55 | 0 |
| install/installer-user-edit.test.ts | 305 | 0 |
| install/installer-write-set.test.ts | 1599 | 0 |
| install/json-text.test.ts | 35 | 0 |
| install/kit-plan-limits.test.ts | 11 | 0 |
| install/kit-route.test.ts | 175 | 0 |
| install/launcher.test.ts | 13 | 0 |
| install/ledger-provenance.test.ts | 582 | 0 |
| install/ledger.test.ts | 61 | 0 |
| install/marker-binding.test.ts | 30 | 0 |
| install/message-references.test.ts | 28 | 0 |
| install/migrate-v3-context.test.ts | 9 | 0 |
| install/migrate-v3-dryrun.test.ts | 3 | 0 |
| install/migrate-v3-hazards.test.ts | 12 | 0 |
| install/migrate-v3-rollback.test.ts | 11 | 0 |
| install/migrate-v3-states.test.ts | 16 | 0 |
| install/migrate-v3.test.ts | 12 | 0 |
| install/mode-census.test.ts | 15 | 0 |
| install/node-floor.test.ts | 15 | 0 |
| install/npx-mode.test.ts | 20 | 0 |
| install/opencode-permission.test.ts | 43 | 0 |
| install/package-manifest.test.ts | 55 | 0 |
| install/packed-install.test.ts | 2 | 0 |
| install/path-spelling-census.test.ts | 16 | 0 |
| install/pre-v3-layout.test.ts | 13 | 0 |
| install/record-truth.test.ts | 242 | 0 |
| install/sentinel-block-record.test.ts | 73 | 0 |
| install/settings-json-provenance.test.ts | 23 | 0 |
| install/skills-doctor.test.ts | 45 | 0 |
| install/state-layout.test.ts | 75 | 0 |
| install/state-migrate.test.ts | 109 | 0 |
| install/target-rules.test.ts | 54 | 0 |
| install/uninstall-removal.test.ts | 49 | 0 |
| scripts/adapter-byte-baseline.test.ts | 8 | 0 |
| scripts/adapters-freshness.test.ts | 37 | 0 |
| scripts/admission-protocol-docs.test.ts | 32 | 0 |
| scripts/admission-server.test.ts | 50 | 0 |
| scripts/audit-model.test.ts | 129 | 0 |
| scripts/audit-prepass.test.ts | 19 | 0 |
| scripts/board-corpus.test.ts | 34 | 0 |
| scripts/board-dashboard.test.ts | 81 | 0 |
| scripts/board-model.test.ts | 195 | 0 |
| scripts/board-oracle.test.ts | 14 | 0 |
| scripts/board-read.test.ts | 178 | 0 |
| scripts/board-readonly.test.ts | 215 | 0 |
| scripts/board-tracer.test.ts | 87 | 0 |
| scripts/board-watch-live.test.ts | 6 | 0 |
| scripts/board-watch.test.ts | 56 | 0 |
| scripts/bounded-run-model.test.ts | 109 | 0 |
| scripts/build-request-model.test.ts | 134 | 0 |
| scripts/canonical-corpus.test.ts | 12 | 0 |
| scripts/canonical-frontmatter.test.ts | 32 | 0 |
| scripts/capture-live.test.ts | 77 | 0 |
| scripts/catalog-freshness.test.ts | 18 | 0 |
| scripts/check-audit-register.test.ts | 42 | 0 |
| scripts/check-banned-claims.test.ts | 141 | 0 |
| scripts/check-claim-anchors.test.ts | 57 | 0 |
| scripts/check-diff-disposition.test.ts | 153 | 0 |
| scripts/check-flip-manifest.test.ts | 37 | 0 |
| scripts/check-foundation-guards.test.ts | 383 | 0 |
| scripts/check-imperative-lexicon.test.ts | 69 | 0 |
| scripts/check-kit-refs.test.ts | 35 | 0 |
| scripts/check-nul-bytes.test.ts | 33 | 0 |
| scripts/check-platform-shapes.test.ts | 43 | 0 |
| scripts/check-public-docs-vocabulary.test.ts | 36 | 0 |
| scripts/check-residual-citations.test.ts | 6 | 0 |
| scripts/check-role-rules.test.ts | 100 | 0 |
| scripts/check-state-paths.test.ts | 24 | 0 |
| scripts/check-story-docs.test.ts | 81 | 0 |
| scripts/check-uat-oracles.test.ts | 35 | 0 |
| scripts/checkpoints.test.ts | 119 | 0 |
| scripts/chrome-lane-bar.test.ts | 18 | 0 |
| scripts/claim.test.ts | 289 | 0 |
| scripts/compactor.test.ts | 223 | 5 |
| scripts/config-governance-consistency.test.ts | 31 | 0 |
| scripts/config-queue-consistency.test.ts | 8 | 0 |
| scripts/context-freshness.test.ts | 4 | 0 |
| scripts/context-io-writer-set.test.ts | 196 | 0 |
| scripts/context-io.test.ts | 767 | 1 |
| scripts/convergence-spine.test.ts | 2 | 0 |
| scripts/coordinator-resolution-precheck.test.ts | 8 | 0 |
| scripts/decompose-spine.test.ts | 3 | 0 |
| scripts/floor-invariance.test.ts | 136 | 0 |
| scripts/flow-guidance-text.test.ts | 431 | 0 |
| scripts/freshness.test.ts | 13 | 0 |
| scripts/frontmatter.test.ts | 295 | 13 |
| scripts/generate-asvs-checklist.test.ts | 3 | 0 |
| scripts/generate-catalog.test.ts | 47 | 0 |
| scripts/generate-guarantees.test.ts | 62 | 0 |
| scripts/generate-host-entries.test.ts | 94 | 0 |
| scripts/generate-role-adapters.test.ts | 81 | 0 |
| scripts/generate-runnable-embeds.test.ts | 38 | 0 |
| scripts/generate-safety-surface.test.ts | 15 | 0 |
| scripts/generate-skill-twins.test.ts | 12 | 0 |
| scripts/guard-retired.test.ts | 5 | 0 |
| scripts/harness-instance-ledger.test.ts | 6 | 0 |
| scripts/host-entries-freshness.test.ts | 14 | 0 |
| scripts/host-subagents.test.ts | 67 | 0 |
| scripts/install-docs.test.ts | 79 | 0 |
| scripts/kit-model.test.ts | 108 | 0 |
| scripts/measure-cost.test.ts | 4 | 0 |
| scripts/model-dial-consistency.test.ts | 62 | 0 |
| scripts/model-tiers.test.ts | 250 | 0 |
| scripts/nonblocking-reader-parity.test.ts | 26 | 0 |
| scripts/now-running-freshness.test.ts | 10 | 0 |
| scripts/posix-path.test.ts | 8 | 0 |
| scripts/recover-model.test.ts | 58 | 0 |
| scripts/release-ci-gate.test.ts | 153 | 0 |
| scripts/release-workflow.test.ts | 141 | 0 |
| scripts/role-skills-reader.test.ts | 8 | 0 |
| scripts/runnable-ref/claim-read-sites.test.ts | 109 | 0 |
| scripts/runnable-ref/claim.test.ts | 204 | 0 |
| scripts/runnable-ref/host-protection-floor.test.ts | 141 | 0 |
| scripts/runnable-ref/host-protection.test.ts | 531 | 0 |
| scripts/runnable-ref/note-read-sites.test.ts | 155 | 0 |
| scripts/runnable-ref/note.test.ts | 116 | 0 |
| scripts/runnable-ref/progress-agreement.test.ts | 11 | 0 |
| scripts/runnable-ref/read-sites.test.ts | 622 | 0 |
| scripts/runnable-ref/recover.test.ts | 121 | 0 |
| scripts/runnable-ref/reference-check.test.ts | 7 | 0 |
| scripts/runnable-ref/role-route.test.ts | 12 | 0 |
| scripts/runnable-ref/run-bounded.test.ts | 87 | 0 |
| scripts/runnable-ref/runnable-exit-contract.test.ts | 50 | 0 |
| scripts/runnable-ref/state-check.test.ts | 260 | 0 |
| scripts/runnable-ref/state-roll.test.ts | 88 | 0 |
| scripts/runnable-ref/test-skip-integrity.test.ts | 9 | 0 |
| scripts/runnable-ref/trace-render.test.ts | 127 | 0 |
| scripts/runnable-ref/uat-spec-integrity.test.ts | 389 | 0 |
| scripts/runnable-ref/upstream.test.ts | 141 | 0 |
| scripts/section-locator-oracle.test.ts | 13 | 0 |
| scripts/skill-twins-freshness.test.ts | 14 | 0 |
| scripts/skills-kit-text.test.ts | 38 | 0 |
| scripts/state-path-scan.test.ts | 24 | 0 |
| scripts/state-rules.test.ts | 160 | 0 |
| scripts/tier-kit-text.test.ts | 235 | 0 |
| scripts/trace-freshness.test.ts | 13 | 0 |
| scripts/trace-instructions.test.ts | 98 | 0 |
| scripts/trace-model.test.ts | 62 | 0 |
| scripts/trace-render.test.ts | 5 | 0 |
| scripts/uat-gate-exit-contract.test.ts | 36 | 0 |
| scripts/upstream-git.test.ts | 23 | 0 |
| scripts/upstream-model.test.ts | 256 | 0 |
| scripts/vacuity.test.ts | 9 | 0 |
| scripts/validate-read-sites.test.ts | 29 | 0 |
| scripts/validate.test.ts | 319 | 0 |
| scripts/version-agreement.test.ts | 34 | 0 |
| scripts/voice-model.test.ts | 47 | 0 |
| scripts/worktree-dogfood.test.ts | 2 | 0 |
