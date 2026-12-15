# Phase 46: One-command install and install --migrate docs - Context

**Gathered:** 2026-11-27
**Status:** Ready for planning

<domain>
## Phase Boundary

A user installs grugops into the repository they are in with one pinned command copied from the README, `npx grugops@<version> --<agent>`, without cloning. The same command updates, checks, migrates, previews and removes it. Releases publish from CI through trusted publishing and npm staging, and a named human approves each one. The public docs name `install --migrate`.

This phase delivers:
- A publishable `grugops` package: manifest, `files` allowlist, a thin npm-bin launcher in front of the unchanged single installer (D-07/D-08), no runtime dependencies and no lifecycle scripts (INST-01, INST-02, INST-06).
- Installer behavior for an ephemeral source: versioned npx follow-up commands, refused symlink mode, the git top level as the default target, refusals for the home directory, non-repositories and Node below 22 (INST-03, INST-04, INST-05).
- The npm name claim (`3.1.0-rc.0` by hand), a tag-triggered staged release workflow, and a packed-tarball install test on ubuntu and windows-latest (INST-06, INST-07, INST-10).
- The PROJECT.md decision amending the Out of Scope line, the README install story with the plugin as a second path, the plugin-name drift fix, and `install --migrate` in README.md, docs/usage.md and docs/how-it-works.md (INST-08, INST-09, DOC-01).

Requirements: INST-01, INST-02, INST-03, INST-04, INST-05, INST-06, INST-07, INST-08, INST-09, INST-10, DOC-01.

Out of this phase: the existing windows-latest full-suite leg (CAP-02, HOST-02; only the new packed-tarball job must be green), installer auto-detection of agents (INST-F2), the tarball attached to GitHub releases (INST-F1), the `3.1.0` bump and CHANGELOG entry (Phase 48, DOC-03), and the feature docs (Phase 48, DOC-02).

</domain>

<decisions>
## Implementation Decisions

### Carried forward (settled before this discussion; not re-asked)
- S-03: the v1.1 Out of Scope line "no global `$PATH` binary" is amended to "no global binary is documented or required; `npm i -g` is unsupported". The `bin` field exists only so npx can run the package. The docs never show `-g` or `@latest`.
- S-04: the npm package is the unscoped `grugops`. A human publishes `3.1.0-rc.0` by hand under dist-tag `next`.
- D-07/D-08 (v1.2): `install.js` stays the single installer. The npm entry point is a thin launcher, not a second installer.
- The Claude Code plugin is `grugops@grugops` (marketplace `grugops`, plugin `grugops`), proven by the live install in Phase 33. `CLAUDE.md`'s `grug@grugops` is the drift to fix. `install/README.md`'s `UNKNOWN - verify` mark on that line can be dropped on that evidence.
- STORY-05 link rule: `docs/pre-v3-state-layout.md` is in `CHECKOUT_ONLY_DOCS`, so `docs/usage.md` and `docs/how-it-works.md` link it by full repository URL (`https://github.com/abitwise/grugops/blob/main/docs/pre-v3-state-layout.md`). README.md may link it relatively.
- On 2026-11-27, `npm view grugops` still returned E404: the name is unclaimed.

### Publishing: the name claim and staged releases
- **D-01:** The first plan is small and goes first: rename `package.json` to `grugops` at version `3.1.0-rc.0`, make it public (drop `"private": true`), and add the `files` allowlist, `repository.url` (`git+https://github.com/abitwise/grugops.git`, matching the GitHub repository exactly) and `publishConfig.access: public`. A named human publishes it by hand with 2FA under `next`, within a day of that plan landing. rc.0 is a name claim and is not required to install; a working `3.1.0-rc.1` follows through CI. — **Reversibility:** one-way — a published npm version and the name claim cannot be undone or replaced.
- **D-02:** The package is owned by the user's personal npm account. More maintainers can be added later.
- **D-03:** From `3.1.0-rc.1` on, every version goes through the tag-triggered release workflow and `npm stage publish`, and a named human runs `npm stage approve` with 2FA. No agent approves a staged publish. A tag with a pre-release suffix (`vX.Y.Z-rc.N`) publishes under dist-tag `next`; a plain `vX.Y.Z` tag publishes under `latest`. rc.0 is the only hand publish ever.
- **D-04:** Gates in the release job before `npm stage publish`, specific to the release: (1) the tag, `package.json`, `agent-factory/VERSION`, `.claude-plugin/plugin.json` and the README npx line all carry the same version; (2) the build freshness check; (3) the packed-tarball install test on ubuntu and windows-latest. The release job does not re-run the full vitest suite; ordinary CI on main covers it.
- **D-05:** Strict lockdown once trusted publishing works: the package requires 2FA and refuses tokens, the trusted publisher may run only `npm stage publish`, and no `NPM_TOKEN` secret exists anywhere. The npmjs.com and `npm trust` setup steps are written down as human steps, because no agent can do them.
- **D-06:** Provenance through staging is `UNKNOWN - verify`. The first staged release's npmjs.com page is checked and what it shows is recorded. Missing provenance is recorded as a known gap and does not block the release. Never claim provenance that is not there.
- **D-07:** A version is never reused. If a staged release is rejected or the release job fails after the tag is pushed, the fix ships as the next number (rc.N+1 or a patch), and the old tag stays as history. Nothing is re-tagged.

### Command shape under npx
- **D-08:** Uninstall is a subcommand: `npx grugops@<v> uninstall --<agent> …`. The launcher sends a first argument of `uninstall` to `uninstall.js` with the remaining arguments, and everything else to `install.js` unchanged (`--check`, `--update`, `--migrate`, `--dry-run`/`DRY_RUN=1`, agent flags). The launcher passes the exit code through. — **Reversibility:** costly — the command form is documented publicly and printed by the installer; changing it breaks copied commands.
- **D-09:** The launcher always tells the installer that it runs from an npx package, with an explicit marker carrying the package version (an environment variable or internal flag; the planner picks). There is no guessing from `npm_command` or `_npx` paths. `node install/install.js` from a checkout never goes through the launcher and behaves as today.
- **D-10:** In npx mode, every printed follow-up command (the INCOMPLETE banner, `--check` notes, uninstall `left`/`verify` lines, the `== install complete ==` hints) reads `npx grugops@<v> <args>`, never a cache path. `.grugops/install.json` records the package spec `npm:grugops@<v>` as the source. No new kit-home folder: the package is not copied to `$GRUGOPS_HOME/src/`. Reversibility rests on fetching the same version again, which the INST-05 test proves. — **Reversibility:** costly — the source spelling lands in users' committed `.grugops/install.json`, and later readers must keep accepting it.
- **D-11:** `--symlink` or `INSTALL_MODE=symlink` in npx mode is refused by name with exit 2 and changes nothing. The message says symlink mode needs a checkout. A checkout install keeps `--symlink` as it is.
- **D-12:** `--update` keeps its meaning: it refreshes the kit home from the package that is running (under npx, the version named in the command), with the existing downgrade warning.

### Target folder and refusals
- **D-13:** The default target is the git top level of the current folder (`git rev-parse --show-toplevel`) in every install path, a checkout and npx alike. At a terminal the existing "Install grugops into which repo?" prompt shows it as the default. `--yes` or no terminal takes it and prints the resolved target. `--target` and `TARGET` still win.
- **D-14:** Install and `--migrate` refuse a target that is not a git repository. The rule lives once in `install.js`, so a checkout run, an npx run and an explicit `--target` all refuse the same way. There is no opt-out flag. The message names the folder and says to run `git init` first. Installer test fixtures run `git init` in their temporary folders. — **Reversibility:** costly — many installer tests install into plain temporary folders today and all need a `git init`.
- **D-15:** Uninstall, `--check`, `--update` and `--prune-old-kit` are exempt from the not-a-git-repo refusal: uninstall must work after `.git` is gone, `--check` only reads, and the other two touch only the kit home. Every mode refuses the home directory itself as a target, as an explicit rule, not as a side effect of the kit-home overlap guard.
- **D-16:** Node below 22 is refused with one plain message in three places: the launcher (before it starts anything), and at the start of `install.js` and `uninstall.js`, so `node install/install.js` on old Node gets the same message instead of an obscure crash. Research confirms how to order the check so a static import or a Node 22-only feature does not fail first.

### README install story
- **D-17:** The README Quickstart order: step 1 is `npx grugops@<v> --claude`, with a comment naming the other agent flags (`--codex`, `--antigravity`, `--opencode`, `--copilot`, `--pi`) and an inline `npx.cmd grugops@<v> --claude` line for Windows PowerShell 5.1. Then a short "Claude Code only: install as a plugin" alternative. Install from a checkout moves to `install/README.md`, with a one-line README pointer for contributors and offline use. Claim anchors C-28-005 and C-28-006 are re-worded and their registry rows updated in the same change.
- **D-18:** The README npx line always names a version that is published. Phase 46 ends with a CI-staged `3.1.0-rc.1` that a named human approves. From then on the README line, `package.json`, `agent-factory/VERSION` and `.claude-plugin/plugin.json` read the same version, held equal by one guard test (the same check D-04 runs in the release job). Phase 48 moves them all to `3.1.0`. Phase 46's UAT runs the README line for real against the published rc. — **Reversibility:** reversible — the version moves with every release.
- **D-19:** The plugin is presented as a second, Claude-Code-only path with its limits stated. It shows the `marketplace add` and `plugin install grugops@grugops` lines (pinned to a tag where the tool allows it) and one sentence on what the plugin lacks: it gives the `/grugops:<cmd>` skills, but not the per-repository state or the `tools/grugops/` programs the queue needs. The same plugin name is used everywhere, `CLAUDE.md` included.
- **D-20:** The README gains a short "Upgrading" step in the Quickstart: from a repository installed before 3.0, run `npx grugops@<v> --migrate` first, with a relative link to `docs/pre-v3-state-layout.md`. `docs/usage.md` and `docs/how-it-works.md` name `install --migrate` too and link that page by full repository URL.

### Claude's Discretion
- The launcher's file name and location (research proposes `install/grugops.ts` or `install/cli.ts`, compiled with a `#!/usr/bin/env node` first line, spawning `process.execPath`).
- The exact `files` allowlist and how much of `docs/` ships. Use a test that derives what the installer reads and compares it with `npm pack --dry-run --json`, plus a guard that `dependencies` is empty and that no lifecycle script exists.
- Whether `--help` and `--version` exist on the launcher, and how it treats a local `grugops` dependency of a different version in the user's project (Pitfall 13).
- Refusal message wording, exit codes beyond D-11, and where in the run each check fires (before any write).
- Whether rc.0's `VERSION` and `plugin.json` also move to `3.1.0-rc.0` or stay at `3.0.0` until the D-18 guard lands. Research checks that the installer's version comparisons (downgrade warning, `--check`) handle a pre-release `3.1.0-rc.N`.
- The `.github/workflows/release.yml` details: Node 24 in the publish job only, `id-token: write`, the tag patterns, and the order of the gates.
- The wording of the PROJECT.md Out of Scope amendment and its Key Decisions row (INST-08), within S-03.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Milestone scope and decisions
- `.planning/ROADMAP.md` § Phase 46 and "Do first (human, INST-07, S-04)": goal, success criteria, notes, research flag
- `.planning/REQUIREMENTS.md`: INST-01..INST-10, DOC-01; scoping decisions S-03, S-04; INST-F1, INST-F2 under Future Requirements; Out of Scope rows for `curl | sh` and `@latest`
- `.planning/PROJECT.md` § Out of Scope (the v1.1 line "TUI/wizard installer, global `$PATH` binary, telemetry" that INST-08 amends) and § Key Decisions (D-07/D-08 single installer; v1.1 kit home `${GRUGOPS_HOME:-$HOME/.grugops}`, copy by default)

### Research (v3.1)
- `.planning/research/STACK.md`: the npx choice, the package.json fields, the `files` allowlist, trusted publishing and staging versions (npm ≥ 11.15.0, Node 24 in the release job), the `npx.cmd` reason, the integration notes on `GRUGOPS_SRC`, printed commands, default target and uninstall
- `.planning/research/PITFALLS.md` Pitfall 12 (ephemeral source), Pitfall 13 (wrong directory, skipped questions, local dependency), Pitfall 16 (single installer)
- `.planning/research/ARCHITECTURE.md` § install path: launcher, packaging manifest, the link rule for the pre-v3 page
- `.planning/research/SUMMARY.md` D5, D8, D9

### Installer and docs code touched
- `install/install.ts` (`resolveTarget()` around line 556, `INSTALL_MODE` around line 431, `GRUGOPS_SRC`, the kit-home overlap guard around line 3782)
- `install/uninstall.ts`
- `install/host-tools.ts` `commandContextFromRecord`, `scriptCommand`, `agentCommand`: the one owner of every printed command
- `install/install-marker.ts`: the `.grugops/install.json` record (where the package spec is recorded)
- `install/kit-source.ts`: `SOURCE_MARKERS`, `CHECKOUT_ONLY_DOCS`, `SHIPPED_DOCS_ROOTS`, the self-checkout guard
- `install/README.md`: §2 (printed commands contract), the exit-code table, "Updating the shared kit (`--update`)", the plugin line around 1797
- `README.md` Quickstart (claims C-28-004, C-28-005, C-28-006), `docs/usage.md`, `docs/how-it-works.md`, `docs/pre-v3-state-layout.md`
- `docs/audit/28-claim-registry.md`: the claim rows for the README lines that change
- `scripts/check-story-docs.ts` `runLinkCheck`: the shipped-page link rule
- `CLAUDE.md` line 78 (`grug@grugops` drift)
- `package.json`, `agent-factory/VERSION`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`
- `.github/workflows/ci.yml` (existing matrix; the new release workflow and tarball job sit beside it)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `GRUGOPS_SRC = resolve(import.meta.dirname, "..")` in `install.ts` already resolves to the package root under npx, so the copy into the kit home needs no change as long as `files` is complete.
- `install/host-tools.ts` `commandContextFromRecord`: one place builds every printed command. The npx form (D-10) goes in there, not at each print site.
- `install/kit-source.ts` `SOURCE_MARKERS` (`install/install.js`, `agent-factory/VERSION`): the existing "is this a complete kit" test; it names the tarball-dropped-dot-folders failure (T-27-59) that the packed-tarball job now gates.
- Child-process precedent in runnables: `scripts/runnable-ref/host-protection.ts` (`spawnSync("gh", …)`).

### Established Patterns
- TypeScript sources compiled with `tsc` to committed `.js`, checked for freshness. The launcher follows the same rule, and `tsc` keeps a leading shebang.
- Installer contract: idempotent, additive, dry-run, reversible. Exit codes are 0 complete, 2 bad usage (nothing read or written) and 3 incomplete. New refusals follow that table.
- Claim anchors (`<!-- claim: C-28-0NN -->`) on README lines, held by `check:claim-anchors` and the registry. Re-worded claims update their registry rows in the same change.
- Guard tests hold derived sets equal instead of hard-coding counts (the set-literal lesson). Use this for the `files` allowlist against the installer's read set.

### Integration Points
- `package.json`: name, version, `bin`, `files`, `repository`, `publishConfig`; `dependencies` stays empty.
- `install/install.ts`: the Node check, the npx-mode marker, the default target, the non-repo and home refusals, the symlink refusal, the recorded source.
- `install/uninstall.ts`: the Node check, the home refusal, printed commands.
- `.github/workflows/`: a new tag-triggered release workflow and a packed-tarball install job (ubuntu and windows-latest).
- Installer test fixtures: `git init` in temporary target folders (D-14).

</code_context>

<specifics>
## Specific Ideas

- Command forms, exactly: `npx grugops@<v> --<agent>`, `npx grugops@<v> uninstall --<agent>`, `npx grugops@<v> --check`, `npx grugops@<v> --update`, `npx grugops@<v> --migrate`, `npx grugops@<v> --<agent> --dry-run`; Windows PowerShell 5.1: `npx.cmd grugops@<v> --claude`.
- Recorded source spelling: `npm:grugops@<v>`.
- Plugin name: `grugops@grugops`, everywhere.
- Dist-tags: `next` for `-rc.N`, `latest` for `X.Y.Z`.
- The docs never show `npm i -g`, `@latest` or an unpinned `npx grugops`.
- The release is human-gated the same way merge and deploy are: an agent prepares, a named human approves.

</specifics>

<deferred>
## Deferred Ideas

- A documented break-glass manual publish path for when CI is broken: considered and not chosen (D-05 strict lockdown). Revisit only if a release is ever blocked by CI.
- Moving package ownership to an npm org: not now (D-02). Revisit if more maintainers join.

### Reviewed Todos (not folded)
- `windows-graft-check-45-06.md`: run the 45-06 graft-protection check on Windows git. Waits for Windows support; only the packed-tarball Windows job is in Phase 46 scope.
- `wr10-bootstrap-unknown-stack-item.md`: give the bootstrap's `UNKNOWN - verify` stack item an owner (WR-10, WR-04). Upstream workflow work, not install.

</deferred>

---

*Phase: 46-one-command-install-and-install-migrate-docs*
*Context gathered: 2026-11-27*
