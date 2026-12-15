# Phase 46: One-command install and install --migrate docs - Research

**Researched:** 2026-11-27
**Domain:** npm packaging and npx distribution of a zero-dependency Node installer; npm trusted publishing and staged publishing from GitHub Actions; installer target rules; public install docs
**Confidence:** HIGH for the npx/tarball mechanics and the installer code facts (reproduced end to end on this machine, offline on Node 22 with npm 10, and across Node 14 to 20 in Docker). MEDIUM for npm trusted publishing and staging (vendor docs read today; first live run still ahead). `UNKNOWN - verify` where the vendor docs are silent: provenance through staging, `--tag` and `latest` behaviour on the first publish, and whether a staged publish validates a new trust configuration.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Carried forward (settled before this discussion; not re-asked)
- S-03: the v1.1 Out of Scope line "no global `$PATH` binary" is amended to "no global binary is documented or required; `npm i -g` is unsupported". The `bin` field exists only so npx can run the package. The docs never show `-g` or `@latest`.
- S-04: the npm package is the unscoped `grugops`. A human publishes `3.1.0-rc.0` by hand under dist-tag `next`.
- D-07/D-08 (v1.2): `install.js` stays the single installer. The npm entry point is a thin launcher, not a second installer.
- The Claude Code plugin is `grugops@grugops` (marketplace `grugops`, plugin `grugops`), proven by the live install in Phase 33. `CLAUDE.md`'s `grug@grugops` is the drift to fix. `install/README.md`'s `UNKNOWN - verify` mark on that line can be dropped on that evidence.
- STORY-05 link rule: `docs/pre-v3-state-layout.md` is in `CHECKOUT_ONLY_DOCS`, so `docs/usage.md` and `docs/how-it-works.md` link it by full repository URL (`https://github.com/abitwise/grugops/blob/main/docs/pre-v3-state-layout.md`). README.md may link it relatively.
- On 2026-11-27, `npm view grugops` still returned E404: the name is unclaimed.

#### Publishing: the name claim and staged releases
- **D-01:** The first plan is small and goes first: rename `package.json` to `grugops` at version `3.1.0-rc.0`, make it public (drop `"private": true`), and add the `files` allowlist, `repository.url` (`git+https://github.com/abitwise/grugops.git`, matching the GitHub repository exactly) and `publishConfig.access: public`. A named human publishes it by hand with 2FA under `next`, within a day of that plan landing. rc.0 is a name claim and is not required to install; a working `3.1.0-rc.1` follows through CI. — **Reversibility:** one-way — a published npm version and the name claim cannot be undone or replaced.
- **D-02:** The package is owned by the user's personal npm account. More maintainers can be added later.
- **D-03:** From `3.1.0-rc.1` on, every version goes through the tag-triggered release workflow and `npm stage publish`, and a named human runs `npm stage approve` with 2FA. No agent approves a staged publish. A tag with a pre-release suffix (`vX.Y.Z-rc.N`) publishes under dist-tag `next`; a plain `vX.Y.Z` tag publishes under `latest`. rc.0 is the only hand publish ever.
- **D-04:** Gates in the release job before `npm stage publish`, specific to the release: (1) the tag, `package.json`, `agent-factory/VERSION`, `.claude-plugin/plugin.json` and the README npx line all carry the same version; (2) the build freshness check; (3) the packed-tarball install test on ubuntu and windows-latest. The release job does not re-run the full vitest suite; ordinary CI on main covers it.
- **D-05:** Strict lockdown once trusted publishing works: the package requires 2FA and refuses tokens, the trusted publisher may run only `npm stage publish`, and no `NPM_TOKEN` secret exists anywhere. The npmjs.com and `npm trust` setup steps are written down as human steps, because no agent can do them.
- **D-06:** Provenance through staging is `UNKNOWN - verify`. The first staged release's npmjs.com page is checked and what it shows is recorded. Missing provenance is recorded as a known gap and does not block the release. Never claim provenance that is not there.
- **D-07:** A version is never reused. If a staged release is rejected or the release job fails after the tag is pushed, the fix ships as the next number (rc.N+1 or a patch), and the old tag stays as history. Nothing is re-tagged.

#### Command shape under npx
- **D-08:** Uninstall is a subcommand: `npx grugops@<v> uninstall --<agent> …`. The launcher sends a first argument of `uninstall` to `uninstall.js` with the remaining arguments, and everything else to `install.js` unchanged (`--check`, `--update`, `--migrate`, `--dry-run`/`DRY_RUN=1`, agent flags). The launcher passes the exit code through. — **Reversibility:** costly — the command form is documented publicly and printed by the installer; changing it breaks copied commands.
- **D-09:** The launcher always tells the installer that it runs from an npx package, with an explicit marker carrying the package version (an environment variable or internal flag; the planner picks). There is no guessing from `npm_command` or `_npx` paths. `node install/install.js` from a checkout never goes through the launcher and behaves as today.
- **D-10:** In npx mode, every printed follow-up command (the INCOMPLETE banner, `--check` notes, uninstall `left`/`verify` lines, the `== install complete ==` hints) reads `npx grugops@<v> <args>`, never a cache path. `.grugops/install.json` records the package spec `npm:grugops@<v>` as the source. No new kit-home folder: the package is not copied to `$GRUGOPS_HOME/src/`. Reversibility rests on fetching the same version again, which the INST-05 test proves. — **Reversibility:** costly — the source spelling lands in users' committed `.grugops/install.json`, and later readers must keep accepting it.
- **D-11:** `--symlink` or `INSTALL_MODE=symlink` in npx mode is refused by name with exit 2 and changes nothing. The message says symlink mode needs a checkout. A checkout install keeps `--symlink` as it is.
- **D-12:** `--update` keeps its meaning: it refreshes the kit home from the package that is running (under npx, the version named in the command), with the existing downgrade warning.

#### Target folder and refusals
- **D-13:** The default target is the git top level of the current folder (`git rev-parse --show-toplevel`) in every install path, a checkout and npx alike. At a terminal the existing "Install grugops into which repo?" prompt shows it as the default. `--yes` or no terminal takes it and prints the resolved target. `--target` and `TARGET` still win.
- **D-14:** Install and `--migrate` refuse a target that is not a git repository. The rule lives once in `install.js`, so a checkout run, an npx run and an explicit `--target` all refuse the same way. There is no opt-out flag. The message names the folder and says to run `git init` first. Installer test fixtures run `git init` in their temporary folders. — **Reversibility:** costly — many installer tests install into plain temporary folders today and all need a `git init`.
- **D-15:** Uninstall, `--check`, `--update` and `--prune-old-kit` are exempt from the not-a-git-repo refusal: uninstall must work after `.git` is gone, `--check` only reads, and the other two touch only the kit home. Every mode refuses the home directory itself as a target, as an explicit rule, not as a side effect of the kit-home overlap guard.
- **D-16:** Node below 22 is refused with one plain message in three places: the launcher (before it starts anything), and at the start of `install.js` and `uninstall.js`, so `node install/install.js` on old Node gets the same message instead of an obscure crash. Research confirms how to order the check so a static import or a Node 22-only feature does not fail first.

#### README install story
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

### Deferred Ideas (OUT OF SCOPE)
- A documented break-glass manual publish path for when CI is broken: considered and not chosen (D-05 strict lockdown). Revisit only if a release is ever blocked by CI.
- Moving package ownership to an npm org: not now (D-02). Revisit if more maintainers join.

#### Reviewed Todos (not folded)
- `windows-graft-check-45-06.md`: run the 45-06 graft-protection check on Windows git. Waits for Windows support; only the packed-tarball Windows job is in Phase 46 scope.
- `wr10-bootstrap-unknown-stack-item.md`: give the bootstrap's `UNKNOWN - verify` stack item an owner (WR-10, WR-04). Upstream workflow work, not install.

Also out of this phase (CONTEXT § Phase Boundary): the existing windows-latest full-suite leg (CAP-02, HOST-02), installer auto-detection of agents (INST-F2), the tarball attached to GitHub releases (INST-F1), the `3.1.0` bump and CHANGELOG entry (Phase 48, DOC-03), and the feature docs (Phase 48, DOC-02).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| INST-01 | One pinned command `npx grugops@<version> --<agent>`, no clone | Launcher + `bin` + `files` shape proven end to end from a packed tarball (§ Architecture, Experiment E1). `GRUGOPS_SRC` already resolves to the package root (§ Code facts F1). |
| INST-02 | The same command runs uninstall, update, `--check`, `--migrate`, `--dry-run` | npx passes trailing flags through unchanged, `--dry-run` included (Experiment E3). Launcher dispatch on a first `uninstall` argument (D-08). Gap: `uninstall.js` has no `--dry-run` flag today (Pitfall 9). |
| INST-03 | Refuse Node below 22 | First-import floor module verified on Node 16, 18, 20; launcher verified down to Node 14 (Experiment E5). Today Node 18 crashes with a raw `TypeError` (Experiment E4). |
| INST-04 | Default target = git top level; refuse home and non-repo | `resolveTarget()` defaults to `process.cwd()` today (F3); npx keeps the caller's subfolder (E1). Repo detection mechanism and its pitfalls (Pattern 4, Pitfalls 3-5). |
| INST-05 | npx follow-up commands use the versioned npx form; uninstall from a freshly fetched package restores the tree | Today the doctor prints the cache path (E2). `scriptCommand` is the one owner (F4). Fresh-cache uninstall leaves exactly what a checkout uninstall leaves (E2). |
| INST-06 | Ships every file the installer reads; no runtime deps; no lifecycle scripts; packed-tarball test gates releases | Candidate allowlist produced a kit home byte-identical to a checkout install (E1). Read-set derivation (F2). Guard design (§ Don't Hand-Roll, Code Examples). |
| INST-07 | CI trusted publishing + staging, human-approved; rc.0 by hand | Vendor docs: trust needs an existing package; staging a nonexistent package publishes a `0.0.0-stage` placeholder (§ Standard Stack, Pitfalls 10-12). |
| INST-08 | Decision amending Out of Scope | PROJECT.md line 297 holds the v1.1 line (§ Code facts F9). |
| INST-09 | README plugin one-liner as a second path; fix `grug@grugops` drift | `CLAUDE.md:78` sits inside a GSD-generated block (Pitfall 15). Tag pinning syntax verified in vendor docs. |
| INST-10 | Windows packed-tarball job green; README shows `npx.cmd` | Pack once on ubuntu, test the same tarball on windows-latest (Pitfall 7); `.cmd` spawn needs `shell: true` (Pitfall 8). |
| DOC-01 | README, usage.md, how-it-works.md name `install --migrate`; link the pre-v3 page so it resolves from the kit home | `runLinkCheck` rule and `CHECKOUT_ONLY_DOCS` (F7, F8). README.md is a watched file for the diff-disposition gate (Pitfall 14). |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- Tooling is TypeScript compiled with `tsc` to committed `.js`, freshness-checked; a new launcher follows the same rule (`.ts` source plus committed `.js`).
- Node 22+ is the hard prerequisite. Dev/build deps are only `{typescript, vitest}` plus type-only `@types/node`; nothing new is added. Hosts run committed `.js` with zero runtime dependencies.
- Safety: humans hold merge, deploy, and here also the publish approval (D-03). No agent approves a staged publish.
- Single source: `install.js` stays the single installer (D-07/D-08); role text lives once; adapters are pointers.
- Zero-config first.
- Voice: clear, compact, plain English in every message and doc; no grug voice in refusals or security text.
- Installers are idempotent, additive, dry-run-capable, reversible; never overwrite or delete user content.
- No fabrication: unknown commands are `UNKNOWN - verify`; never fake a gate, test result or citation.
- Minimal AGENTS.md.
- Brand: lowercase `grugops`; `/grugops` command shape; keep grugbrain.dev attribution and the non-affiliation disclaimer.
- Use `code.claude.com/docs/en/*` links, never `docs.claude.com`.
- GSD workflow enforcement: edits go through a GSD command.

## Summary

The npx route works today with almost no installer change. I packed the repository with a candidate manifest (`name: grugops`, a `bin` launcher, a `files` allowlist) and ran `npx --package=<tarball> grugops --claude --yes` from a subfolder of a fresh git repository. The install completed, `--check` passed, and the kit home it built was byte-identical to one built from the checkout, apart from the kit-home record that names its own path. An uninstall from a second, empty npm cache (a fresh fetch) left exactly the tree a checkout uninstall leaves. The same round trip ran offline in Docker on Node 22.23.5 with npm 10.9.9. So the work is in four places: the launcher, the printed-command owner, the target rules, and the release plumbing.

The run also showed what is wrong today. From `repo/sub` the target was `repo/sub`, not the repository root. The doctor printed a follow-up command naming `GRUGOPS_SRC=<npm cache>/_npx/<hash>/…` and `node <cache>/install/install.js`. The `source:` header names the cache path. `npm_command=exec` and `npm_lifecycle_event=npx` reach the child, and CI runs `npx vitest`, so guessing npx mode from them would misfire inside the test suite. That supports D-09's explicit marker. On Node 18 both binaries crash with `TypeError [ERR_INVALID_ARG_TYPE]` from `resolve(import.meta.dirname, "..")`. Node 20.20 runs them, so D-16's floor turns a working Node 20 into a refusal. A floor module imported first refuses cleanly on Node 16, 18 and 20. On Node 14 `install.js` fails at parse time (`??=`) before any module runs, while a launcher with no static non-builtin imports gives the message even there.

Publishing has one hard ordering rule and one trap. `npm trust` requires the package to exist already [CITED: docs.npmjs.com/cli/v11/commands/npm-trust], so rc.0 must be a hand publish, as D-01 says. The trap: staging a package that does not exist yet publishes a public placeholder version `0.0.0-stage` [CITED: docs.npmjs.com/staged-publishing]. rc.0 must therefore be a plain `npm publish --tag next`, never `npm stage publish`. A new trust configuration expires if it does not complete a publish within 2 days [CITED: docs.npmjs.com/trusted-publishers], so the release workflow and every gate must be green before the human configures trust. Then the rc.1 tag goes out right away.

**Primary recommendation:** Add a tiny `install/node-floor.ts` imported first by a new `install/grugops.ts` launcher, `install.ts` and `uninstall.ts`. The launcher dispatches `uninstall` and sets an explicit version marker plus `GRUGOPS_SRC`, and `host-tools.ts scriptCommand` renders the npx form from it. Detect the repository top level with a filesystem walk-up rather than spawning `git` (see Open Question 1). Pack once on ubuntu and run the same tarball on ubuntu and windows-latest through one reusable workflow called by both `ci.yml` and `release.yml`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Fetch and run a pinned package | npm / npx (host CLI) | — | npx installs into its cache and runs the `bin`; grugops adds nothing here. |
| Node floor, subcommand dispatch, npx-mode marker | Launcher (`install/grugops.js`) | `install/node-floor.js` | Thin entry only (D-08, D-09); no install logic. |
| Install, migrate, check, update, prune | `install/install.js` | sibling modules in `install/` | Single installer (D-07/D-08). |
| Uninstall | `install/uninstall.js` | `install/install-marker.js` | Separate binary already; the launcher maps a subcommand to it. |
| Printed follow-up commands | `install/host-tools.ts` `scriptCommand` / `agentCommand` / `commandContextFromRecord` | both binaries pass a `CommandContext` | The one owner of every printed command (F4). |
| Target resolution and refusals | `install/install.ts` (`resolveTarget`, guards) | `install/uninstall.ts` (home refusal, default target) | D-14: the rule lives once in install.js. Uninstall gets only the home rule. |
| Package contents | `package.json` `files` | `install/kit-source.ts` (read set) | `files` must cover the read set; a guard holds them together. |
| Release staging | GitHub Actions `release.yml` (OIDC) | npm registry (staging) | CI stages; a human approves on npm (D-03). |
| Release approval | Named human (npm account, 2FA) | — | No agent approves (D-03, D-05). |
| Install docs | `README.md`, `install/README.md`, `docs/usage.md`, `docs/how-it-works.md` | `docs/audit/28-claim-registry.md`, disposition files | Claim anchors and the disposition gate govern README edits. |

## Standard Stack

### Core

| Component | Version | Purpose | Why Standard |
|-----------|---------|---------|--------------|
| npm registry package `grugops` (unscoped) | first version `3.1.0-rc.0` | The distribution unit | Name still unclaimed: `npm view grugops` → `E404` on 2026-11-27 [VERIFIED: npm registry, this session]. Similar spellings `grug-ops`, `grug_ops`, `grug.ops`, `grugop` are also unpublished [VERIFIED: npm registry, this session], so no moniker clash was observed. Whether the publish is accepted is only known at publish time. |
| `npx` / `npm exec` | npm 10.9.9 (Node 22.23.5), 11.19.1 (Node 24.22.3), 11.20.0 (Node 26.13.1) | Runs the package `bin` from the npm cache | Bundled versions from nodejs.org/dist/index.json [VERIFIED: nodejs.org dist index, read 2026-11-27]. Bin choice: "If the package has multiple `bin` entries, and one of them matches the unscoped portion of the `name` field, then that command will be used." Missing packages are "installed to a folder in the npm cache" "which is added to the `PATH` environment variable in the executed process". `--yes` is assumed when stdin is not a TTY or CI is detected [CITED: docs.npmjs.com/cli/v11/commands/npm-exec, edited 2025-10-04]. |
| npm trusted publishing (OIDC) | npm ≥ 11.5.1, Node ≥ 22.14.0, cloud-hosted runners | Publish from CI with no token | "Trusted publishing requires npm CLI version 11.5.1 or later and Node version 22.14.0 or higher." Provenance is automatic when publishing via OIDC from a public repository for a public package. "your package's repository.url field in package.json must exactly match your GitHub repository." "A newly created trusted publisher configuration must complete its first successful publish within 2 days." [CITED: docs.npmjs.com/trusted-publishers, edited 2026-10-06]. The repository is public [VERIFIED: `gh api repos/abitwise/grugops` → `"visibility":"public"`]. |
| npm staged publishing | npm ≥ 11.15.0, Node ≥ 22.14.0 | CI stages, a human approves with 2FA | `npm stage publish` "does not require 2FA"; `npm stage list`, `view`, `download`, `approve <stage-id>`; "To publish a staged package to the registry, approve it with 2FA." "When you stage a package that does not yet exist, npm publishes a placeholder version of the package with the version `0.0.0-stage`." [CITED: docs.npmjs.com/staged-publishing, edited 2026-11-10]. `npm stage reject <stage-id>` exists and `npm stage publish` accepts `--tag` (default `latest`), `--provenance`, `--dry-run`, `--otp` [CITED: docs.npmjs.com/cli/v11/commands/npm-stage, page shows "Version 11.21.3 (Legacy)"]. |
| `npm trust github` | npm ≥ 11.15.0 | Configure the trusted publisher | `npm trust github [package] --file [--repo|--repository] [--env|--environment] [--allow-publish] [--allow-stage-publish] [-y|--yes]`; "The package you're configuring must already exist on the npm registry."; "Two-factor authentication must be enabled at the account level." [CITED: docs.npmjs.com/cli/v11/commands/npm-trust]. Passing only `--allow-stage-publish` gives the stage-only publisher D-05 asks for. The page implies this from the flag descriptions but does not state it outright. |
| Node 24 LTS in the publish job only | 24.22.3 bundles npm 11.19.1 | Meets both npm floors | Node 22 LTS bundles npm 10.9.9, below both floors [VERIFIED: nodejs.org dist index]. `engines` stays `>=22`. |

### Supporting

| Mechanism | Purpose | When to Use |
|-----------|---------|-------------|
| `install/node-floor.ts` (new, proposed name) | One Node-floor message, imported first by all three entries | Always (D-16). |
| `install/grugops.ts` (new, proposed name), compiled `install/grugops.js` with `#!/usr/bin/env node` | The npm `bin` | Always. `tsc` keeps a leading shebang [VERIFIED: compiled a probe with the repo's `tsc` this session; line 1 of the output was `#!/usr/bin/env node`]. |
| `npm pack --dry-run --json` | The exact file list a publish would ship | In a guard test and in CI. |
| `npx --yes --package=<path-to.tgz> grugops <args>` | Offline install from a packed tarball | Packed-tarball job. A bare tarball path as the first positional (`npx <path>.tgz …`) is run as a command and fails with "Permission denied" [VERIFIED: experiment E3], so use `--package=`. |
| `actions/checkout`, `actions/setup-node`, `actions/upload-artifact`, `actions/download-artifact` | Workflow steps | Latest majors on 2026-11-27: checkout v7.0.1, setup-node v7.1.0, upload-artifact v7.0.2, download-artifact v8.0.2 [VERIFIED: `gh release view` per repository]. `ci.yml` uses `@v4`; the npm docs example uses `@v6`. Pick one major and use it in both workflows. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Filesystem walk-up for the git top level | `git rev-parse --show-toplevel` (named in D-13) | git is not on `PATH` in the hermetic installer tests, fails with "dubious ownership" on repositories owned by another user, resolves symlinks, and a leaked `GIT_DIR` makes any folder pass. See Pattern 4 and Open Question 1. |
| Env-var marker for npx mode | An internal argv flag | A flag widens install.js's public argument parser and the mode/flag censuses; an env var does not. Either satisfies D-09. Env var recommended, with a cross-check against `agent-factory/VERSION`. |
| Globs `scripts/*.js` + `scripts/runnable-ref/*.js` in `files` | An exact import-closure list | The globs ship about 4.9 MB of compiled scripts versus about 1.5 MB for the closure [VERIFIED: `du` this session], but a new imported script cannot be forgotten. Keep the globs and hold the closure ⊆ packed set by a guard. |
| Pack once, test everywhere | Pack separately on each OS | Packing on Windows would pack CRLF working-tree files (only `install/*.js` is pinned LF in `.gitattributes`). Users get the ubuntu-packed registry tarball, so test that one. |

**Installation:** none. This phase adds no npm dependency, dev or runtime.

## Package Legitimacy Audit

This phase installs no external npm package. The dev set `{typescript ~6.0.3, vitest ~4.1.8, @types/node ~22}` is unchanged [VERIFIED: package.json read this session]. The published package must keep `dependencies` empty (a guard enforces it).

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| (none added) | — | — | — | — | — | — |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

GitHub Actions used by the new workflows are first-party `actions/*` repositories (versions above), not npm packages.

## Code Facts (read this session)

**F1. Source root resolves to the package root under npx.** [VERIFIED: install/install.ts:417-421]
```ts
// import.meta.dirname (Node 22+) replaces the .mjs's dirname(fileURLToPath(import.meta.url)).
const SCRIPT_DIR = import.meta.dirname;
const GRUGOPS_SRC = process.env.GRUGOPS_SRC
  ? resolve(process.env.GRUGOPS_SRC)
  : resolve(SCRIPT_DIR, "..");
```
`uninstall.ts` has the same rule: `const GRUGOPS_SRC = process.env.GRUGOPS_SRC ? resolve(process.env.GRUGOPS_SRC) : resolve(SCRIPT_DIR, "..");` [VERIFIED: install/uninstall.ts:277]. An exported `GRUGOPS_SRC` in the user's shell would override the package root under npx, so the launcher must set it.

**F2. What install.js reads from the source root.** [VERIFIED: install/install.ts:801-813, 6858-6891; install/kit-source.ts:136, 456]
- `const GENERATOR_TWINS: string[] = ["scripts/generate-role-adapters.js", "scripts/kit-model.js", "scripts/frontmatter.js", "scripts/model-tiers.js",];`
- `const GENERATOR_KIT_SOURCES: string[] = ["agent-factory/roles", "agent-factory/packaging"];`
- RUNNABLES sources: `"scripts/runnable-ref/reference-check.js"`, `"scripts/runnable-ref/test-skip-integrity.js"`, `"scripts/runnable-ref/uat-spec-integrity.js"`, `"scripts/runnable-ref/host-protection.js"`, `"scripts/runnable-ref/state-check.js"`, `"scripts/runnable-ref/trace-render.js"`, `"scripts/runnable-ref/state-roll.js"`, `"scripts/runnable-ref/claim.js"`, `"scripts/runnable-ref/note.js"`, `"scripts/runnable-ref/upstream.js"`, `"LICENSE"`, `"install/runnable-package.json"`.
- `export const SOURCE_MARKERS: readonly string[] = ["install/install.js", "agent-factory/VERSION"];`
- `export const SHIPPED_DOCS_ROOTS: readonly string[] = ["docs", "examples"];`
- Also read (grep plus surrounding code): `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`, `AGENTS.md`, `agent-factory/` (whole tree, copied to the kit home), and `scripts/role-skills-reader.js` (spawned by `--check`).

**F3. Default target is the current folder today.** [VERIFIED: install/install.ts:557-560]
```ts
function resolveTarget(): string {
  if (ARG_TARGET) return canonicalPathSpelling(resolve(ARG_TARGET));
  const def = process.env.TARGET ? resolve(process.env.TARGET) : process.cwd();
  if (YES || !process.stdin.isTTY) return canonicalPathSpelling(def);
```
The prompt text is `Install grugops into which repo? [${canonicalPathSpelling(def)}] ` (line 572). Uninstall: `const TARGET = abspath(ARG_TARGET || process.env.TARGET || process.cwd());` [VERIFIED: install/uninstall.ts:287].

**F4. The one owner of printed commands.** [VERIFIED: install/host-tools.ts:778-787]
```ts
export function scriptCommand(binary: "install.js" | "uninstall.js", ctx: CommandContext): string {
  let dir = ctx.scriptDir;
  while (dir.length > 1 && dir.endsWith("/")) dir = dir.slice(0, -1);
  const script = shellWord(dir + "/" + binary);
  const home = "GRUGOPS_HOME=" + shellWord(ctx.kitHome);
  const src = "GRUGOPS_SRC=" + shellWord(ctx.src);
  if (binary === "uninstall.js") return [home, src, "node", script].join(" ");
  const mode = "INSTALL_MODE=" + shellWord(ctx.installMode);
  return [home, mode, src, "node", script].join(" ");
}
```
`CommandContext` has exactly `scriptDir`, `kitHome`, `installMode`, `src` (lines 673-678), and `commandContextFromRecord` is its only constructor (lines 726-743, held by the "D-36: one CommandContext constructor" census in `install/agents-record.test.ts`). `agentCommand` appends `"--target", shellWord(target), ...hosts.map(agentFlag), ...modes` (line 830).

**F5. Install mode parsing.** [VERIFIED: install/install.ts:431-438]: `if (ARG_SYMLINK) return "symlink";` … `if (env === undefined || env === "" || env === "copy") return "copy";` `if (env === "symlink") return "symlink";` otherwise exit 2. D-11's npx refusal goes right after this, before `resolveTarget()`.

**F6. Pre-release versions in the downgrade check.** [VERIFIED: install/install.ts:7295-7318] `const core = v.split(/[-+]/, 1)[0]; // drop any -prerelease / +build suffix`, then numeric comparison. So `3.1.0-rc.N` parses without error. `3.0.0` → `3.1.0-rc.1` is not a downgrade. `3.1.0-rc.1` → `3.0.0` warns. A move from installed `3.1.0` to source `3.1.0-rc.1` is a real SemVer downgrade that is not warned, because the cores are equal. The warning is advisory and the refresh proceeds either way, so this miss is harmless. Record it, do not fix it here.

**F7. Docs that never ship.** [VERIFIED: install/kit-source.ts:461-482] `CHECKOUT_ONLY_DOCS` paths: `"docs/audit/"`, `"docs/design/"`, `"docs/initial/"`, `"docs/dogfood-human-runbook.md"`, `"docs/pre-v3-state-layout.md"`.

**F8. Link rule pages.** [VERIFIED: scripts/check-story-docs.ts:310-311] `export const LINK_SHIP_EXTRA: readonly string[] = ["agent-factory/README.md"];` and `export const LINK_CHECKOUT_PAGES: readonly string[] = ["README.md"];`. Shipped pages are `shippedDocs(ROOT)` plus `LINK_SHIP_EXTRA`. A shipped page must link a checkout-only page by `${repository}/blob/main/<path>`, where `repository` is `.claude-plugin/plugin.json`'s `"repository": "https://github.com/abitwise/grugops"`.

**F9. Marker reader tolerates new fields.** [VERIFIED: install/install-marker.ts:1647-1666] `installMarkerProblems` checks only `grugopsHome`, `kitRoot`, `installMode`, `kitVersion`, `target`, `agents`, so an added `source` field reads `ok` in 3.0.0 and later. `writeMarker` rebuilds the marker from scratch (install.ts ~7150-7175), so a later checkout install drops the field. `uninstall.ts withAgentsAndLedger` keeps "every other field as found, in its order" [VERIFIED: install/uninstall.ts ~1897-1910]. Tests pin the key set for checkout runs: `MARKER_KEY_ORDER = ["kitVersion", "grugopsHome", "kitRoot", "installMode", "target", "agents", "ledger"]` (install/install.test.ts:196), plus `install/ledger.test.ts:876`, `install/installer-user-edit.test.ts:367` and `install/record-truth.test.ts:132`. Writing `source` only in npx mode leaves all of these green.

**F10. Hermetic test environment has no git.** [VERIFIED: install/installer-paths.test-support.ts:435-439] `hermeticEnv` sets `PATH: binDir` (an empty scratch folder). `install/skills-doctor.test.ts:73` and `install/claude-version-doctor.test.ts` run real installs under it, after the test process ran `git init` on the target. `spawnBin` always sets `TARGET: target` and `GRUGOPS_SRC: opts.src ?? REPO_ROOT` (line 403), so test runs never reach the default-target code but will hit any non-repo refusal.

**F11. Current manifest.** [VERIFIED: package.json:1-9] `"name": "grugops-tooling"`, `"version": "3.0.0"`, `"license": "MIT"`, `"private": true`, `"type": "module"`, `"engines": { "node": ">=22" }`. `package-lock.json` lines 2 and 8 also carry `"name": "grugops-tooling"` [grep]. No script is named after an npm lifecycle event.

## Experiments Run (evidence)

Scratch area: `/tmp/claude-1000/-home-olger-projects-public-grugops/cf9e0276-c237-44a5-9107-5a19c6eaae8a/scratchpad`. The tracked tree was copied with `git archive HEAD`, given a candidate `package.json` (name `grugops`, version `3.1.0-rc.0`, `bin` → a plain-JS launcher, `files` below), and packed.

- **E1 Install from the tarball (npm 11.20.0, Node 26.12.1).** 275 files, 2,130,922 B packed, 7,114,224 B unpacked. From `repo/sub` (no `--target`): exit 0, `== install complete ==`, `target: …/repo/sub` (the subfolder). Launcher saw `dirname=<cache>/_npx/93acf3882b75f0d1/node_modules/grugops/install`, `npm_command=exec`, `npm_lifecycle_event=npx`, `npm_package_version=undefined`. Kit home from the tarball vs from the checkout: `diff -rq` showed only `.grugops-kit.json` differing, 143 files each. Candidate `files`: `["AGENTS.md","agent-factory/",".claude/agents/",".claude/skills/","install/*.js","install/runnable-package.json","scripts/*.js","scripts/runnable-ref/*.js","docs/","!docs/audit/","!docs/design/","!docs/initial/","examples/","LICENSE","NOTICE","CHANGELOG.md"]`. Negations worked (0 `docs/audit` entries). `README.md` and `package.json` were packed without being listed. `scripts/ci-workflow.testkit.js` was packed (exclude it). `install/README.md` was not packed.
- **E2 Printed commands and round trip.** `--check` after an npx install: `ALL CHECKS PASSED`, but a note line printed `` `GRUGOPS_HOME=… ` `` followed by a command through the `_npx` cache path. Uninstall run through npx with a second, empty `npm_config_cache` (a fresh fetch): exit 0, `== uninstall complete ==`, and the leftover tree (`.grugops/factory.config.json`, `memory-bank/…`, empty `tools/`, user `CLAUDE.md` restored byte-identical) matched a checkout `install.js` + `uninstall.js` run exactly. `uninstall.js` refused `--yes` with `uninstall.js: unknown argument: --yes` (exit 2).
- **E3 Flag pass-through.** `npx --yes --package=<tgz> grugops --claude --yes --dry-run` printed `mode:   DRY_RUN (no filesystem changes)` and created no kit home, so npx does not swallow `--dry-run`. Under `script(1)` (a pseudo-terminal) the prompt `Install grugops into which repo? […/repo5/sub]` appeared, so the TTY reaches install.js through a `spawnSync(..., {stdio: "inherit"})` launcher.
- **E4 Old Node today.** Node 18.20.8: both binaries crash with `TypeError [ERR_INVALID_ARG_TYPE]: The "paths[0]" argument must be of type string. Received undefined` at `install.js:235` / `uninstall.js:231` (the `GRUGOPS_SRC` line). Node 20.20.2: both run normally.
- **E5 Floor prototype.** `import "./node-floor.js";` prepended as the first import of `install.js` and `uninstall.js`, with a launcher that has no static imports and checks before `await import("node:child_process")`. Node 16.20.2, 18.20.8, 20.20.2: all three entries print `grugops needs Node.js 22 or later; this is Node.js <v>. …` and exit 1. Node 14.21.3: launcher and `uninstall.js` print the message; `install.js` fails at parse: `SyntaxError: Unexpected token '??='` (install.js:2545). A syntax error anywhere in the static graph beats any module code.
- **E6 Offline, Node 22 / npm 10.** `docker run --network none node:22-bookworm`: Node v22.23.5, npm 10.9.9. Install from `/r/sub` with `--target /r` via the tarball: exit 0. Uninstall with a second empty cache: exit 0, user `CLAUDE.md` content `mine` restored.
- **E7 git top-level behaviour (git 2.53.0; 2.39.5 in Docker).** From a symlinked path, `--show-toplevel` printed the real path, not the user's spelling. In a worktree, `.git` is a file starting `gitdir:`. In a plain folder: exit 128 `fatal: not a git repository`. With `GIT_DIR=<other repo>/.git` in a plain folder: exit 0 and the plain folder reported as top level. Inside `.git`, and in a bare repository: exit 128 `this operation must be run in a work tree`. In a repository owned by another uid: exit 128 `fatal: detected dubious ownership in repository at '/r'`.

## Architecture Patterns

### System Architecture Diagram

```
 user shell (repo or subfolder)
   │  npx grugops@3.1.0-rc.1 [uninstall] --claude ...      (PowerShell 5.1: npx.cmd ...)
   ▼
 npm exec ── fetch tarball (registry or mirror; integrity checked) ──► <npm cache>/_npx/<hash>/node_modules/grugops
   │  runs bin "grugops" with cwd = caller's folder, stdio = caller's TTY
   ▼
 install/grugops.js (launcher)
   ├─ import "./node-floor.js"  ──(Node < 22)──► stderr message, exit 1
   ├─ read own package.json version (via user-file.js after the floor)
   ├─ env: GRUGOPS_SRC=<package root>, <NPX marker>=<version>
   ├─ argv[0] == "uninstall" ? uninstall.js : install.js      (spawnSync process.execPath, stdio inherit)
   └─ exit with the child's status (re-raise a signal)
          ▼
 install/install.js
   ├─ import "./node-floor.js" (first)           ◄── also reached directly: node install/install.js
   ├─ parse args (exit 2) ─► npx marker valid? equals agent-factory/VERSION? (exit 2 if not)
   ├─ npx mode + symlink requested ─► refuse by name, exit 2 (D-11)
   ├─ resolve target: --target > TARGET > [git top level of cwd] > cwd
   ├─ target is the home directory ─► refuse, exit 1 (every mode, D-15)
   ├─ --check ─► doctor (read only)      --update / --prune-old-kit ─► kit home only
   ├─ not inside a git work tree ─► refuse, exit 1 (install, --migrate; D-14)
   ├─ self-checkout guard, kit-home overlap guard, pre-v3 refusal (existing)
   └─ install / migrate ─► kit home ~/.grugops + per-repo state ─► marker {..., source: "npm:grugops@<v>"}
          │
          └─ every printed follow-up: host-tools.ts scriptCommand(ctx with npx version) ─► "npx grugops@<v> ..."

 release path:  git tag vX.Y.Z[-rc.N] ─► release.yml
   ├─ gate: tag == package.json == VERSION == plugin.json == README npx line
   ├─ gate: npm run freshness
   ├─ pack (ubuntu) ─► artifact ─► packed-install test (ubuntu, windows-latest)
   └─ publish job (Node 24, id-token: write): npm stage publish --tag next|latest
          ▼
   npm staging ─► named human: npm stage approve <id> (2FA)  ─► registry version + dist-tag
```

### Recommended file layout (new or changed)

```
install/
├── node-floor.ts / .js     # NEW: the one Node floor message; first import of the three entries
├── grugops.ts / .js        # NEW: npm bin launcher (shebang), dispatch + marker + GRUGOPS_SRC
├── install.ts / .js        # floor import, npx mode, D-11, target rules, marker source, header
├── uninstall.ts / .js      # floor import, home refusal, npx context, default target (Open Q 3)
├── host-tools.ts / .js     # CommandContext + scriptCommand npx form (the one owner)
├── install-marker.ts / .js # optional: source field type check (string, never acted on)
└── README.md               # npx section, printed-commands contract, exit codes, plugin line
.github/workflows/
├── ci.yml                  # calls the reusable packed-install workflow
├── packed-install.yml      # NEW: on: workflow_call — pack on ubuntu, test ubuntu + windows
└── release.yml             # NEW: on tags; gates; calls packed-install; stage publish job
package.json                # name, version, bin, files, repository, publishConfig; no deps
```

### Pattern 1: First-import Node floor (D-16)

**What:** One module whose body checks `process.versions.node` and exits. It is the first `import` of the launcher, `install.ts` and `uninstall.ts`.
**Why it works:** ESM links the whole static graph first, then evaluates modules depth-first in import order. A floor module listed first finishes before any sibling module body runs [VERIFIED: E5 on Node 16, 18, 20]. Limits: a parse error anywhere in the graph comes first (Node ≤ 14 on `install.js`, E5), and so does a missing named import from a `node:` builtin, which fails at link time [ASSUMED]. Today the graph links on Node 16-20 (E4, E5).
**Rules:** the floor module and the launcher use only syntax Node 14 parses (no `??=`, no `||=`, no class static blocks, no regex `v` flag). They import nothing static except other `node:` builtins that exist on old Node, or nothing at all. The launcher loads everything else with `await import(...)` after the floor has run. Keep the check a pure exported function too, so vitest can unit-test the wording and the version comparison on Node 22+.

### Pattern 2: Thin launcher (D-08, D-09)

**What:** Map `argv[0] === "uninstall"` to `uninstall.js` with the rest, everything else to `install.js` unchanged. Set two environment entries for the child: `GRUGOPS_SRC` = the package root (so a shell-exported `GRUGOPS_SRC` cannot redirect the source), and the npx marker = the package version read from the launcher's own `package.json`. Spawn `process.execPath` with `stdio: "inherit"`, return the child's status, and re-raise a signal.
**Version source:** `npm_package_version` is not set under npx [VERIFIED: E1], so read `package.json` through `install/user-file.js` `readUserFile` after the floor check. `install/installer-fs-census.test.ts` scans every non-test `install/*.ts` and refuses direct content readers such as `readFileSync` [VERIFIED: census `scannedFiles()` reads every `install/*.ts`].
**Cross-check in install.js:** accept the marker only when it is a SemVer string equal to the first line of `<GRUGOPS_SRC>/agent-factory/VERSION`; otherwise exit 2 by name. A stale exported marker in a checkout shell then cannot switch a checkout run into npx mode. D-18's guard keeps `package.json` and `VERSION` equal.

### Pattern 3: npx form in the one command owner (D-10)

**What:** Add the npx version to `RunInvocation`/`CommandContext` (null for a checkout run). `scriptCommand` then renders `npx grugops@<v>` for `install.js` and `npx grugops@<v> uninstall` for `uninstall.js`, instead of `node <dir>/<binary>`. Every print site already goes through `scriptCommand` or `agentCommand` (35 call sites across the two binaries [grep]), so no print site changes.
**What to state:** D-38 (34.1) requires every printed command to state `GRUGOPS_HOME` so an exported value cannot move the kit. Keep `GRUGOPS_HOME=<dir>` in the npx form. `GRUGOPS_SRC` is not needed, because the launcher sets it. `INSTALL_MODE` is always copy in npx mode, and stating `INSTALL_MODE=copy` keeps an exported `INSTALL_MODE=symlink` from making the printed command refuse. So the form is `GRUGOPS_HOME=<dir> INSTALL_MODE=copy npx grugops@<v> --target <t> --claude`. The POSIX variable prefix does not work in PowerShell or cmd, which is a pre-existing limitation of every printed command today (see Open Question 5).
**Also change in npx mode:** the `source:` header (prints the cache path today, E1) should print `npm:grugops@<v>`. Then an INST-05 test can assert simply that the package root path never appears in stdout or stderr. Messages that say "checkout" ("the running checkout (x) is OLDER…", "re-run --check from a complete kit checkout") need a package wording in npx mode.

### Pattern 4: Git top level and the repo refusal (D-13, D-14, D-15)

**Recommended mechanism:** one function in `install/` (shared by both binaries) that walks up from the resolved start folder in the user's spelling. It returns the first folder holding a `.git` entry that is either a directory containing `HEAD` or a regular file whose first line starts `gitdir: `, and null when there is none.
- Agrees with `git rev-parse --show-toplevel` for ordinary repositories, worktrees and submodules (both use a `.git` file) and nested repositories (nearest wins).
- Needs no `git` on `PATH`. The hermetic installer tests remove it (F10), and some Windows users only have a GUI client.
- Does not fail on another user's repository, where git fails with "dubious ownership" (E7). That case is common on Windows drives, WSL mounts and Docker volumes.
- Keeps the user's path spelling, while git resolves symlinks (E7). The marker's `target` is a real path anyway (F9 context), so both work, but printed lines keep the spelling the user knows.
- Is not fooled by an inherited `GIT_DIR` (E7).
- Bare repositories and the inside of `.git` have no work tree and are refused, as git also says.
This differs from the parenthetical in D-13. See Open Question 1.

**Ordering in install.ts:** after argument parsing and `INSTALL_MODE` (exit 2 class):
1. npx-marker validation and the D-11 symlink refusal (exit 2, nothing read).
2. `resolveTarget()`: `--target` > `TARGET` > top level of cwd > cwd. At a terminal the prompt default shows the top level. With `--yes` or no TTY, print the resolved target (the run banner's `target:` line already does).
3. Home refusal for every mode, comparing real paths with `homedir()` through the existing `user-file.ts` path helpers. Place it right after `const TARGET = resolveTarget();` so `--check`, `--update` and `--prune-old-kit` hit it too (D-15). Mind the dotfiles case: when the home folder is itself a git repository, the top level of `~/Downloads` is `~`, and the message should say that the top level found is the home directory.
4. The existing `--check`, `--update`, `--prune-old-kit` early branches.
5. The not-a-git-repo refusal for install and `--migrate`, where the self-checkout guard sits today (before the kit-home overlap guard, the pre-v3 refusal, the banner and every write). `DRY_RUN` does not exempt it, same as the other guards.
Refusals use exit 1 with one stderr sentence and nothing on stdout, the convention of the existing guards (install/README.md exit table row `1`, "refused or aborted — the run changed nothing").

### Pattern 5: One packed-tarball job, two callers (INST-06, INST-10, D-04)

**What:** a reusable workflow (`on: workflow_call`).
- Job `pack` (ubuntu): `npm ci`, `npm run build` (or rely on the committed `.js`), `npm pack`, upload the `.tgz`.
- Job `test` (matrix ubuntu-latest, windows-latest): download the artifact, `git init` a scratch repository, then:
  1. Install with `npx --yes --package=<tgz> grugops --target <repo> --claude --yes` (Windows: `npx.cmd` under `shell: powershell`, which is Windows PowerShell 5.1).
  2. Run `--check`.
  3. Run `uninstall` with a fresh `npm_config_cache`.
  4. Assert exit codes, assert that no output line contains the package root or `_npx`, and compare the pre-install snapshot with the leftover tree, allowing only what a checkout uninstall also leaves.
`ci.yml` calls it on every push and PR. `release.yml` calls it before staging. Both run one definition, in this repository's "one authority" style. Keep it out of the red windows-latest vitest leg.

### Anti-Patterns to Avoid
- **Guessing npx mode from `npm_command`, `npm_lifecycle_event` or `_npx` in a path.** `npx vitest` (CI) leaks `npm_command=exec` into every spawned install.js (E1 shows npx sets it in the child env).
- **`publishConfig.provenance: true`.** It applies to the human's laptop publish of rc.0 too, and automatic provenance needs a supported CI provider [ASSUMED; an old error text reads "Automatic provenance generation not supported outside of GitHub Actions"]. OIDC adds provenance automatically anyway.
- **`publishConfig.tag`.** It would change the default dist-tag of every publish. Pass `--tag` explicitly in the workflow.
- **Staging the very first version.** It publishes a public `0.0.0-stage` placeholder (Pitfall 10).
- **Packing on Windows** (CRLF, Pitfall 7).
- **Re-tagging after a failed release** (D-07).
- **A second installer in the launcher**: no target logic, no flag parsing beyond the first `uninstall` word.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| What ships in the tarball | A hand-kept file list in a test | `npm pack --dry-run --json` output compared with a derived read set (F2 plus the import closure of spawned and mirrored scripts) | npm's own answer is the truth; the derived side cannot go stale. |
| Proving the tarball installs | Unit tests over `GRUGOPS_SRC` fixtures | A real `npm pack` then `npx --package=<tgz>` run on ubuntu and windows-latest | E1 and E6 show the real path is cheap and offline. |
| Version agreement | Separate checks in several places | One guard function used by the D-18 vitest guard and the D-04 release step | D-04 and D-18 name the same check. |
| Printed commands | Formatting at each print site | `host-tools.ts scriptCommand`/`agentCommand` | Already the single owner, held by censuses. |
| Publishing credentials | `NPM_TOKEN` secret | OIDC trusted publishing, stage-only, "disallow tokens" | D-05; tokens were the 2025-26 npm worm vector. |
| Release approval | A GitHub environment reviewer as the only gate | `npm stage approve` with 2FA by a named human | D-03; the environment can be added as extra hardening only. |
| Spawning `npx` from Node on Windows | `spawnSync("npx", …)` | `spawnSync("npx.cmd", args, { shell: true })` or plain workflow shell steps | Node throws EINVAL when spawning `.cmd`/`.bat` without `shell` (CVE-2024-27980 fix, Node 18.20.2+) [CITED: nodejs.org/en/blog/vulnerability/april-2024-security-releases-2]. |

**Key insight:** everything hard about this phase (packing, integrity, fetching, signing, approval) is already solved by npm and GitHub. grugops supplies a 30-line launcher, one printed-command branch, three refusals, and guards that keep the manifest honest.

## Runtime State Inventory

The package rename and the new marker field are a small rename and migration, so the inventory applies.

| Category | Items Found | Action Required |
|----------|-------------|-----------------|
| Stored data | Users' committed `.grugops/install.json`: npx installs gain a `source` field (`npm:grugops@<v>`, D-10). Older readers accept it (F9). Existing markers need no migration. | Code edit only (writer + optional type check). No data migration. |
| Live service config | npmjs.com package `grugops`: does not exist yet. After rc.0 it needs a trusted publisher (`npm trust github grugops --file release.yml --repo abitwise/grugops --allow-stage-publish`), then "Require two-factor authentication and disallow tokens" (D-05). GitHub: no rulesets and no environments today [VERIFIED: `gh api repos/abitwise/grugops/rulesets` and `/environments` returned nothing]. | Human steps, written down (D-05). Recommend a tag ruleset restricting who may push `v*` tags. |
| OS-registered state | None. npx leaves only an npm cache entry; nothing is registered. Verified by E1/E6 (no global install, no PATH change outside the child). | None. |
| Secrets/env vars | No repository secrets exist [VERIFIED: `gh secret list` returned nothing]. New env names: the launcher's npx marker (name the planner picks) and `GRUGOPS_SRC` set by the launcher. | Keep "no `NPM_TOKEN`" true; a guard can grep workflows for `NPM_TOKEN`/`NODE_AUTH_TOKEN`. |
| Build artifacts | `package-lock.json` root `name` fields read `grugops-tooling` (lines 2, 8) and the version fields read `3.0.0`; `node_modules/.package-lock.json` locally. | Regenerate with `npm install --package-lock-only` after the rename. `npm ci` in CI then matches. |

## Common Pitfalls

### Pitfall 1: The floor check is not first
**What goes wrong:** the floor runs after a sibling module already crashed, or after `resolve(import.meta.dirname, "..")` threw (E4).
**How to avoid:** `import "./node-floor.js";` as the literal first statement of all three entries. The launcher uses dynamic imports after it. Add a structural test that it is the first import in each `.ts` and in each committed `.js`. Optionally add a CI step on Node 20 (`actions/setup-node` 20) that runs `node install/install.js --check` and `node install/grugops.js --check` and expects exit 1 plus the message. This is real old-Node proof the vitest suite cannot give.
**Warning signs:** any new top-level `import` placed above it, or ES2021+ syntax in the floor module or launcher.

### Pitfall 2: The npx marker leaks or is spoofed
**What goes wrong:** a user exports the marker, and a checkout run prints npx commands for a version it is not.
**How to avoid:** validate the value and require it to equal `agent-factory/VERSION` of the running source (Pattern 2). Do not read `npm_*` variables.

### Pitfall 3: Subfolder installs
**What goes wrong:** npx keeps the caller's folder, and today the target is that folder (E1, E3).
**How to avoid:** D-13 top-level default. Add a test that runs from `repo/sub` with no `TARGET` and no `--target` (spawnBin always sets `TARGET`, so call with `env: { TARGET: undefined }` and `cwd`).

### Pitfall 4: A `git` spawn breaks hermetic tests and real users
**What goes wrong:** the refusal fires on a real repository because `git` is not on `PATH` (hermetic tests, F10), the repository belongs to another user (E7 "dubious ownership"), or `GIT_DIR` leaks in (E7).
**How to avoid:** the walk-up mechanism (Pattern 4). If git is kept, distinguish "not a repository" from "git failed" and say which in the message.

### Pitfall 5: Test churn from D-14
**What goes wrong:** 42 test files spawn `install.js` [grep: files naming `install/install.js` or `"install.js"` among `*.test.ts`/`*.test-support.ts`], most into `mkdtemp` folders without `.git`, and all of them go red at once.
**How to avoid:** put `git init -q` (or the minimal `.git/HEAD` the walk-up accepts) into the shared fixture makers (`makeFixture`, `makePreV3StateFixture`, `makeOldLayoutFixture` in `install/installer-paths.test-support.ts`) and into a new `makeRepoDir()` helper. Then sweep the files that call `mkdtempSync` directly, finding them by running the suite and grepping for the new refusal text. The suite takes over 20 minutes and can fail falsely on the `/tmp` quota (project memory), so compare failures by test name against a baseline run at the phase's base commit. Five test files already run `git init` (`skills-doctor`, `claude-version-doctor`, `host-entries`, `kit-route`, `host-tools-prose`).

### Pitfall 6: Census tests catch the launcher
**What goes wrong:** `install/agent-flag-census.test.ts` treats an argv array with `process.execPath` and an element ending in `install.js` as an install spawn that must name agents. The launcher's pass-through spawn names none. `install/installer-fs-census.test.ts` scans every `install/*.ts` for content readers.
**How to avoid:** mark the launcher's spawn with the census's documented `agent-flag-census: <reason>` line comment and raise the pinned exemption count in the same commit. Read `package.json` through `readUserFile`. Expect similar updates in the mode and path-spelling censuses if the launcher spells paths.

### Pitfall 7: CRLF in a Windows-packed tarball
**What goes wrong:** `.gitattributes` pins only `install/*.js text eol=lf`. A Windows checkout gets CRLF Markdown and `scripts/*.js`, and a tarball packed there differs from the one users get.
**How to avoid:** pack once on ubuntu, upload, and download on windows-latest. Publish that same packed file (see Open Question 10).

### Pitfall 8: Spawning `npx` on Windows from Node
**What goes wrong:** `spawnSync("npx.cmd", args)` throws EINVAL without `shell: true` (CVE-2024-27980 fix), and `spawnSync("npx")` does not find the `.cmd`.
**How to avoid:** write the Windows job as PowerShell steps (`shell: powershell`, calling `npx.cmd` exactly as the README tells users), or use `{ shell: true }` with fixed arguments in a helper script.

### Pitfall 9: `uninstall.js` has no `--dry-run`
**What goes wrong:** INST-02 says the same command form runs `--dry-run`. `uninstall.js` accepts only `--target`, `--allow-self`/`--force` and agent flags, and reads `DRY_RUN=1` from the environment (lines 214-236, 278) [VERIFIED: install/uninstall.ts read this session]. `npx grugops@<v> uninstall --dry-run` exits 2, and PowerShell users cannot write `DRY_RUN=1 npx …`.
**How to avoid:** add `--dry-run` to uninstall.js's argument loop, the same spelling as install.js (plan 38-09 precedent), or state in the docs that uninstall preview is the env form only. See Open Question 4.

### Pitfall 10: The `0.0.0-stage` placeholder
**What goes wrong:** staging a package that does not exist publishes a public `0.0.0-stage` version [CITED: docs.npmjs.com/staged-publishing], and npm versions are permanent.
**How to avoid:** rc.0 is a direct `npm publish --tag next --access public` with 2FA (D-01). Staging starts at rc.1.

### Pitfall 11: The trust configuration expires before the first publish
**What goes wrong:** "A newly created trusted publisher configuration must complete its first successful publish within 2 days" [CITED: docs.npmjs.com/trusted-publishers]. If the rc.1 release job fails after trust is configured (for example the Windows job), the configuration may expire. It cannot be edited, only revoked and recreated (`npm trust revoke --id`).
**How to avoid:** land `release.yml` and get every gate green on `main` (the reusable packed-install job runs in `ci.yml`), then configure trust, then push the rc.1 tag at once. Whether a staged publish (not yet approved) counts as that first successful publish is `UNKNOWN - verify`. Approve within the window to be safe.

### Pitfall 12: Milestone tags trigger a release
**What goes wrong:** GSD creates milestone tags (`git.create_tag: true`; existing tags include `v3.0`, `v2.2`, `v1.2` beside `v3.0.0` [VERIFIED: `git tag -l`]). A loose `v*` filter would start a release on `v3.1`.
**How to avoid:** filter `tags: ['v[0-9]+.[0-9]+.[0-9]+', 'v[0-9]+.[0-9]+.[0-9]+-rc.[0-9]+']`, and re-check the tag with an anchored regex in the first step. GitHub's docs describe the pattern `v2` as matching "A tag named `v2`" only, which implies whole-name matching [CITED: docs.github.com workflow syntax; the cheat sheet itself was not read].

### Pitfall 13: Workflow injection through the tag name
**What goes wrong:** `${{ github.ref_name }}` interpolated inside `run:` becomes shell code.
**How to avoid:** pass it through `env: TAG: ${{ github.ref_name }}` and validate it with the regex before use.

### Pitfall 14: README edits are a watched, frozen surface
**What goes wrong:** `scripts/check-diff-disposition.js` watches 43 Markdown files, `README.md` among them, and freezes the registry's verbatim anchors (90/90) [VERIFIED: ran the gate this session: "watched corpus: 43 markdown file(s) …", "registry verbatim anchors 90/90"]. A README change with no row in `docs/audit/29-style-dispositions/<plan>.md` fails CI. A frozen anchor changed without its same-commit registry edit also fails.
**How to avoid:** each docs plan writes its own `46-NN.md` disposition file with a `## Dispositions` table (seven columns, see that folder's README), and edits C-28-004/005/006 registry rows (`docs/audit/28-claim-registry.md` lines 170-206) in the same commit as the README. `check:claim-anchors` holds the anchors. C-28-004's mechanism text says the version artifacts "agree at `3.0.0`". If rc.0 bumps only `package.json`, that row's mechanism text must change too, or it becomes a false claim.

### Pitfall 15: `CLAUDE.md:78` sits inside a generated block
**What goes wrong:** the `grug@grugops` line is inside `<!-- GSD:stack-start source:research/STACK.md -->` … `<!-- GSD:stack-end -->`. The current `.planning/research/STACK.md` no longer contains that text, so a later GSD regeneration of the stack block would replace the whole section.
**How to avoid:** edit line 78 in place (both spellings on the line: `/plugin install grug@grugops` and `claude plugin install grug@grugops`). Record in the plan that the block's source is stale, so a regeneration is reviewed.

### Pitfall 16: The README names an unpublished version for a moment
**What goes wrong:** D-04 needs the README npx line to equal the tag version at tag time, so the commit that bumps to rc.1 lands before rc.1 is approved.
**How to avoid:** keep the bump commit and the tag push back to back, approve promptly, and have UAT run the README line only after `npm view grugops@3.1.0-rc.1 version` answers. If the release is rejected, D-07 says the next number fixes it, and the README moves to rc.2 in the next bump commit.

### Pitfall 17: The first publish and `latest`
**What goes wrong:** npm 11 skips an implicit `latest` when the version is not above the highest stable version [CITED: npm/cli PR #7939 notes, via github.com/npm/cli/issues/7953]. Nothing read says what the registry does on a package's very first publish with `--tag next`. `latest` may also point at rc.0, and then an unpinned `npx grugops` would fetch the non-installable rc.0.
**How to avoid:** the docs never show an unpinned command (S-03). After the hand publish, record `npm view grugops dist-tags`. Whether `latest` is set is `UNKNOWN - verify`.

### Pitfall 18: The local-dependency match
**What goes wrong:** "Package names provided without a specifier will be matched with whatever version exists in the local project." A specified name matches only on the "exact same name and version" [CITED: npm-exec docs].
**Effect:** with the pinned README form, a project depending on another `grugops` version gets the pinned version fetched. A project depending on the same version runs its own `node_modules/grugops`, which is the same bytes. No launcher handling is needed. Pinning is the mitigation, and S-03 already requires it.

## Code Examples

### node-floor module (sketch; names are proposals)
```ts
// install/node-floor.ts — imported FIRST by grugops.ts, install.ts, uninstall.ts (D-16).
// Syntax kept to what Node 14 parses: no ??=, no ||=, no static blocks, no imports.
export const NODE_FLOOR_MAJOR = 22;
export function nodeFloorProblem(version: string): string | null {
  const major = Number(String(version).split(".")[0]);
  return major >= NODE_FLOOR_MAJOR
    ? null
    : "grugops needs Node.js " + NODE_FLOOR_MAJOR + " or later; this is Node.js " + version +
      ". Install Node.js " + NODE_FLOOR_MAJOR + " or later and run the command again. Nothing was written.";
}
const problem = nodeFloorProblem(process.versions.node);
if (problem !== null) {
  process.stderr.write(problem + "\n");
  process.exit(1);
}
```
Verified shape: E5 (inline equivalent, Node 14-20 in Docker).

### Launcher (sketch)
```ts
#!/usr/bin/env node
// install/grugops.ts — the npm bin. Not an installer (D-07/D-08).
import "./node-floor.js";
const { spawnSync } = await import("node:child_process");
const { join, resolve } = await import("node:path");
const { readUserFile } = await import("./user-file.js");
const root = resolve(import.meta.dirname, "..");                // the package root
const pkg = readUserFile(join(root, "package.json"));           // census-safe read
const version = pkg.state === "ok" ? String(JSON.parse(pkg.text).version ?? "") : "";
const args = process.argv.slice(2);
const sub = args[0] === "uninstall";
// agent-flag-census: <reason> — pass-through spawn; agents come from the user's own arguments
const r = spawnSync(process.execPath, [join(import.meta.dirname, sub ? "uninstall.js" : "install.js"), ...(sub ? args.slice(1) : args)], {
  stdio: "inherit",
  env: { ...process.env, GRUGOPS_SRC: root, GRUGOPS_NPX_VERSION: version },   // marker name: planner picks
});
if (r.error) { process.stderr.write(`grugops: could not start the installer (${r.error.message})\n`); process.exit(1); }
if (r.signal) process.kill(process.pid, r.signal);
process.exit(r.status ?? 1);
```
`readUserFile`'s exact return shape (`state`, `text`) must be confirmed against `install/user-file.ts` before use; this sketch assumes it [ASSUMED]. `import.meta.dirname` is safe after the floor (Node ≥ 22). Do not use `new URL(...).pathname`, which gives `/C:/…` on Windows.

### `package.json` target shape (rc.1 onward)
```json
{
  "name": "grugops",
  "version": "3.1.0-rc.1",
  "license": "MIT",
  "type": "module",
  "engines": { "node": ">=22" },
  "bin": { "grugops": "install/grugops.js" },
  "repository": { "type": "git", "url": "git+https://github.com/abitwise/grugops.git" },
  "publishConfig": { "access": "public" },
  "files": [
    "AGENTS.md", "agent-factory/", ".claude/agents/", ".claude/skills/",
    "install/*.js", "install/runnable-package.json",
    "scripts/*.js", "!scripts/*.testkit.js", "scripts/runnable-ref/*.js",
    "docs/", "!docs/audit/", "!docs/design/", "!docs/initial/",
    "!docs/dogfood-human-runbook.md", "!docs/pre-v3-state-layout.md",
    "examples/", "LICENSE", "NOTICE", "CHANGELOG.md"
  ],
  "scripts": { "...": "unchanged dev scripts; none named after an npm lifecycle event" },
  "devDependencies": { "...": "unchanged" }
}
```
The rc.0 manifest (D-01) is the same minus `bin` (the launcher does not exist yet, and rc.0 is not required to install). The docs negations mirror `CHECKOUT_ONLY_DOCS` (F7). Whether to also ship `install/README.md`, which printed messages cite, is a planner choice (Open Question 12).

### Packed-contents guard (sketch)
```ts
// spawn `npm pack --dry-run --json` (shell:true on win32) in REPO_ROOT; parse [0].files[].path
// derived = SOURCE_MARKERS ∪ GENERATOR_TWINS ∪ RUNNABLES sources ∪ import-closure(install.js, uninstall.js,
//           grugops.js, scripts/role-skills-reader.js, RUNNABLES .js) ∪ every file under agent-factory/,
//           .claude/agents/*.md, .claude/skills/*/SKILL.md, AGENTS.md ∪ shippedDocs(REPO_ROOT)
// expect(derived ⊆ packed); expect(no packed path matches /\.test\.|\.ts$|^\.planning\/|^docs\/audit\//)
// expect(pkg.dependencies ?? {}).toEqual({}); no optional/peer/bundle deps
// expect(Object.keys(pkg.scripts ?? {}).filter(isLifecycle)).toEqual([])
//   isLifecycle: preinstall install postinstall prepublish preprepare prepare postprepare
//                prepublishOnly prepack postpack publish postpublish
```
Derive `GENERATOR_TWINS` and `RUNNABLES` from the installer source (they are module-private), the way existing censuses read the installer. Do not copy them into the test.

### release.yml skeleton
```yaml
name: release
on:
  push:
    tags: ['v[0-9]+.[0-9]+.[0-9]+', 'v[0-9]+.[0-9]+.[0-9]+-rc.[0-9]+']
permissions:
  contents: read
jobs:
  gates:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4          # match ci.yml's major, or move both
        with: { fetch-depth: 0 }
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - name: Tag and version agreement (D-04 gate 1)
        env: { TAG: '${{ github.ref_name }}' }
        run: node scripts/<version-agreement>.js "$TAG"   # the same check the D-18 guard test runs
      - run: npm run freshness                             # D-04 gate 2
  packed-install:
    needs: gates
    uses: ./.github/workflows/packed-install.yml          # D-04 gate 3 (ubuntu + windows-latest); uploads the .tgz
  publish:
    needs: packed-install
    runs-on: ubuntu-latest
    permissions: { contents: read, id-token: write }      # OIDC only here
    steps:
      - uses: actions/download-artifact@v4                 # the tested tarball
      - uses: actions/setup-node@v4
        with: { node-version: 24, registry-url: 'https://registry.npmjs.org' }
      - name: npm is new enough for staging (>= 11.15.0)
        run: node -e "const [a,b]=process.argv[1].split('.').map(Number);process.exit(a>11||(a===11&&b>=15)?0:1)" "$(npm --version)"
      - name: Stage (a named human approves with npm stage approve)
        env: { TAG: '${{ github.ref_name }}' }
        run: |
          case "$TAG" in *-rc.*) DIST=next ;; *) DIST=latest ;; esac
          npm stage publish ./grugops-*.tgz --tag "$DIST"
```
Vendor example for comparison: `actions/checkout@v6`, `actions/setup-node@v6` with `node-version: '24'`, `registry-url: 'https://registry.npmjs.org'`, `package-manager-cache: false`, then `npm publish  # Or: npm stage publish` [CITED: docs.npmjs.com/trusted-publishers]. `package-manager-cache` is a setup-node v5+ input; with v4 just omit `cache:`. Whether `npm stage publish` accepts a tarball path like `npm publish` does is `UNKNOWN - verify` (Open Question 10).

### Human steps (written down, D-05)
1. rc.0, from a clean checkout at the D-01 commit (`git status --porcelain` empty): `npm whoami`, `npm pack --dry-run` (review the list), `npm publish --tag next --access public` (2FA OTP). Then record `npm view grugops dist-tags` and `npm view grugops@3.1.0-rc.0`.
2. After `release.yml` and the packed-install job are green on `main`: `npm trust github grugops --file release.yml --repo abitwise/grugops --allow-stage-publish` (npm ≥ 11.15.0, 2FA).
3. Push tag `v3.1.0-rc.1` within the 2-day window. Watch the run. Then `npm stage list grugops`, `npm stage view <id>`, `npm stage approve <id>` (2FA), or approve on npmjs.com.
4. On npmjs.com package settings, set "Require two-factor authentication and disallow tokens". "The 'disallow tokens' setting only affects traditional token authentication" [CITED: docs.npmjs.com/trusted-publishers], so OIDC keeps working.
5. Record what the rc.1 npmjs.com page shows for provenance (D-06).
6. Optional hardening: a GitHub tag ruleset for `v*`.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Long-lived `NPM_TOKEN` in CI | OIDC trusted publishing | npm CLI 11.5.1 | No secret to steal (D-05). |
| Direct publish | Staged publish + 2FA approval | npm CLI 11.15.0; docs edited 2026-11-10 | Human-gated releases (D-03). |
| `npx.cmd` only on Windows | Node 24 also ships `npx.ps1`, blocked by the default PowerShell 5.1 policy | Node 24 | README shows `npx.cmd` (D-17). Reported in nodejs/node issue #62427 [CITED: github.com/nodejs/node/issues/62427, via search]. Microsoft: no policy set means Restricted on Windows clients, RemoteSigned on Windows Server [CITED: learn.microsoft.com about_execution_policies, via search]. |
| `spawn("x.cmd")` without a shell | `shell: true` required | Node 18.20.2 / 20.12.2 (April 2024) | Affects any Node-based Windows test harness (Pitfall 8). |

**Deprecated/outdated:** the README clone-then-install recipe (C-28-005/006) moves to `install/README.md` (D-17).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | A missing named import from a `node:` builtin fails at link time, before the floor module runs | Pattern 1 | Low: today's graph links on Node 16-20 (E5). A future Node-22-only named import would bypass the floor on old Node; the optional Node 20 CI step would catch it. |
| A2 | `publishConfig.provenance: true` breaks a laptop publish | Anti-Patterns | Low: the recommendation (do not set it) is safe either way. |
| A3 | `readUserFile` returns `{ state, text }` usable for `package.json` | Code Examples | Low: confirm against `install/user-file.ts` when writing the launcher. |
| A4 | GitHub-hosted Windows runners use RemoteSigned (Server default), so CI cannot reproduce the Restricted block | State of the Art / Pitfall 8 | Medium: the CI job proves `npx.cmd` works, not that `npx` is blocked on a client. Optionally run `Set-ExecutionPolicy -Scope Process Restricted -Force` in a `shell: powershell` step before `npx.cmd` (untested here), or have a human confirm on a Windows client. |
| A5 | npm always packs the `bin` file and `README.md`/`LICENSE` even when unlisted | Code Examples | Low: `README.md` was observed packed unlisted (E1). List `bin` and `LICENSE` explicitly anyway (the example does). |
| A6 | A plugin `version` of `3.1.0-rc.1` is accepted by `claude plugin validate` | D-18 bump | Low; run `claude plugin validate .` in the bump plan. |

## Open Questions

1. **Repo detection: walk-up or `git rev-parse --show-toplevel`?**
   - What we know: D-13 names the git command in parentheses. git is absent from `PATH` in hermetic installer tests (F10), fails on "dubious ownership", resolves symlinks, and is fooled by `GIT_DIR` (E7). A `.git` walk-up (directory with `HEAD`, or a `gitdir:` file) gives git's answer for repositories, worktrees and submodules without these failures.
   - Recommendation: use the walk-up, with a test that compares its answer with `git rev-parse --show-toplevel` (real paths) on a plain repository, a subfolder, a worktree and a submodule. Get the user's confirmation, since it departs from the parenthetical.
2. **Explicit `--target` into a subfolder of a repository.** D-14 refuses a non-repository. A subfolder is inside a repository. Recommendation: allow it (monorepo packages) and print the top level in a note. Confirm with the user.
3. **Uninstall's default target.** D-13 covers install paths. `npx grugops@<v> uninstall` from `repo/src` would find no marker under today's cwd default. Recommendation: top level when inside a work tree, else cwd (D-15 keeps uninstall working after `.git` is gone).
4. **`uninstall --dry-run`.** Pitfall 9. Recommendation: add the flag to uninstall.js. It is a small, additive change that makes INST-02 true on PowerShell.
5. **POSIX variable prefixes in printed npx commands.** Keeping `GRUGOPS_HOME=<dir> INSTALL_MODE=copy npx grugops@<v> …` honours D-38 but does not paste into PowerShell or cmd. That is true of every printed command today, and the existing windows-latest failures include printed-command runs [VERIFIED: CI run 45896763226 failing names R51, R52, R54 and H0 in `install/agents-record.test.ts`]. Recommendation: keep the prefixes, and record the Windows gap as known and out of scope (CAP-02).
6. **rc.0 version alignment.** Recommendation: rc.0 moves only `package.json` + lockfile. `VERSION`, `plugin.json` and the README line move together to rc.1 in the release-prep plan with the D-18 guard. Update the C-28-004 mechanism text in the rc.0 plan so it stays true (Pitfall 14).
7. **Does the first publish with `--tag next` also set `latest`?** `UNKNOWN - verify`. Record `npm view grugops dist-tags` after step 1.
8. **Provenance through staging.** `UNKNOWN - verify` (D-06). The staged-publishing page is silent. Record what the rc.1 page shows.
9. **Does a staged-but-unapproved publish validate a new trust configuration inside the 2-day window?** `UNKNOWN - verify`. Approve within the window.
10. **Can `npm stage publish` take the tested tarball path?** `npm stage publish <package-spec>` is documented. A tarball path as spec is `UNKNOWN - verify`. Fallback: publish from the checkout in the publish job and assert that the `npm pack --json` integrity (`sha512`) equals the tested artifact's before staging. `npm pack` output is normally reproducible for the same files and npm version [ASSUMED].
11. **PowerShell 5.1 proof depth.** See A4. CI proves `npx.cmd` under `shell: powershell`. A client-policy reproduction needs either the process-scope Restricted step or a human on Windows.
12. **`install/README.md` under npx.** Printed messages cite `install/README.md §5` and similar, and that file is not packed (E1). Either ship it in `files` or render such references as the repository URL in npx mode.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | build, tests | ✓ | v26.12.1 (local) | — |
| npm / npx | pack, tarball tests | ✓ | 11.20.0 | — |
| git | fixtures (`git init`), tags | ✓ | 2.53.0 | Docker `node:22-bookworm` has 2.39.5 |
| Docker | old-Node probes | ✓ | images `node:14-bullseye-slim`, `node:16-bullseye-slim`, `node:18-bookworm-slim`, `node:20-bookworm-slim`, `node:22-bookworm` pulled | CI `setup-node` 20 step |
| gh CLI | CI inspection, releases | ✓ | authenticated (queries succeeded) | — |
| Windows / PowerShell 5.1 | INST-10 | ✗ locally (`pwsh` absent) | — | windows-latest runner (`shell: powershell`); a human on a Windows client for A4 |
| npm account with 2FA, package owner | rc.0 publish, trust setup, approvals | human only | — | none: blocking human steps (D-01, D-03, D-05) |
| Claude Code (plugin path docs) | INST-09 wording | not needed to execute | — | vendor docs |

**Missing dependencies with no fallback:** the human npm account steps (by design).
**Missing dependencies with fallback:** Windows (CI runner).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.1.8 [VERIFIED: `npx vitest --version` → `vitest/4.1.8`] |
| Config file | `vitest.config.ts` (`fileParallelism: false`, `maxWorkers: 1`, `testTimeout: 180_000`) |
| Quick run command | `npx vitest run install/<file>.test.ts` |
| Full suite command | `npx vitest run --exclude '**/scripts/e2e/**'` (over 20 minutes; allow 45; compare failures by name against the base commit) |
| Build/typecheck | `npx tsc --noEmit`, `npm run typecheck`, `npm run freshness` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| INST-01 | npx install from the packed tarball equals a checkout install (target tree and kit home, minus self-naming records) | integration (CI job + vitest wrapper on ubuntu) | `npx vitest run install/packed-install.test.ts` (proposed) | ❌ Wave 0 |
| INST-02 | launcher dispatch: `uninstall` → uninstall.js; flags pass through; exit code passes through | unit + integration | `npx vitest run install/launcher.test.ts` (proposed) | ❌ Wave 0 |
| INST-03 | floor message from all three entries; floor is the first import | unit (pure function) + structural; CI step on Node 20 | `npx vitest run install/node-floor.test.ts` (proposed) | ❌ Wave 0 |
| INST-04 | top-level default from a subfolder; home refused in every mode; non-repo refused for install/migrate only | integration (spawnBin with `TARGET: undefined`, `cwd`) | `npx vitest run install/target-rules.test.ts` (proposed) | ❌ Wave 0 |
| INST-05 | npx-mode printed commands use `npx grugops@<v>`; no package-root path in output; marker `source`; fresh-cache uninstall leaves the checkout-uninstall tree | integration | `npx vitest run install/packed-install.test.ts` + `install/host-tools.test.ts` (extend) | partial (host-tools.test.ts exists) |
| INST-06 | packed set ⊇ derived read set; no deps; no lifecycle scripts | unit (npm pack --dry-run --json) | `npx vitest run install/package-manifest.test.ts` (proposed) | ❌ Wave 0 |
| INST-07 | release workflow shape: tag patterns, `id-token` only on publish, `npm stage publish`, dist-tag mapping, no `NPM_TOKEN` | unit (workflow text) + manual (human publish/approve) | `npx vitest run scripts/release-workflow.test.ts` (proposed) | ❌ Wave 0 |
| INST-08 | PROJECT.md Out of Scope line amended; Key Decisions row | manual review + grep | `grep -n "npm i -g" .planning/PROJECT.md` | n/a |
| INST-09 | one plugin name everywhere; no `grug@grugops` | unit (grep guard) | `npx vitest run scripts/install-docs.test.ts` (proposed) | ❌ Wave 0 |
| INST-10 | windows-latest packed-tarball job green; README has `npx.cmd` line | CI job + grep guard | GitHub Actions run; `install-docs.test.ts` | ❌ Wave 0 |
| DOC-01 | three pages name `install --migrate`; usage/how-it-works link the pre-v3 page by full URL | existing gates | `npm run check:story-docs && npm run check:claim-anchors && node scripts/check-diff-disposition.js` | ✅ gates exist |
| D-18 | README npx line, package.json, VERSION, plugin.json agree | unit | `npx vitest run scripts/version-agreement.test.ts` (proposed) | ❌ Wave 0 |
| S-03 | docs never show `npm i -g`, `@latest`, or an unpinned `npx grugops` | unit (grep guard over README.md, install/README.md, docs/**) | `install-docs.test.ts` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** the quick command for the touched test files, plus `npx tsc --noEmit`.
- **Per wave merge:** `npm run freshness`, `npm run typecheck`, the install/ test files touched by the git-init sweep.
- **Phase gate:** full suite green against the base-commit baseline (by test name), the packed-install CI job green on ubuntu and windows-latest, then `/gsd-verify-work`.

### Wave 0 Gaps
- [ ] `install/node-floor.test.ts`: pure version function, wording, first-import structure in `.ts` and committed `.js`.
- [ ] `install/launcher.test.ts`: dispatch, env (`GRUGOPS_SRC`, marker), exit and signal pass-through, using a stub child.
- [ ] `install/target-rules.test.ts`: subfolder default, home refusal per mode, non-repo refusal per mode, worktree and submodule agreement with git.
- [ ] `install/package-manifest.test.ts`: `npm pack --dry-run --json` vs derived read set; deps and lifecycle guards.
- [ ] `install/packed-install.test.ts` (ubuntu, CI-gated): real pack, npx install, check, fresh-cache uninstall, no-cache-path assertion.
- [ ] `scripts/version-agreement.test.ts` + a small runnable script the release job calls.
- [ ] `scripts/install-docs.test.ts` (or an extension of an existing docs checker): plugin name, `npx.cmd`, no `-g`/`@latest`/unpinned.
- [ ] Shared fixture helper `makeRepoDir()` and `git init` in the existing fixture makers.
- [ ] `.github/workflows/packed-install.yml` (reusable) and `release.yml`.

## Security Domain

### Applicable ASVS Categories (Level 1)

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V1 Architecture (supply chain) | yes | Zero runtime deps; `files` allowlist; packed-contents guard; provenance via OIDC where npm provides it |
| V2 Authentication | yes (publishing) | npm account 2FA; OIDC short-lived tokens; "disallow tokens" (D-05) |
| V3 Session Management | no | — |
| V4 Access Control | yes | Trusted publisher limited to `--allow-stage-publish`; `id-token: write` only on the publish job; human `npm stage approve`; optional tag ruleset |
| V5 Input Validation | yes | Validate the npx marker (SemVer, equals `VERSION`); validate the tag name with an anchored regex before use; target path rules (home, non-repo) before any write |
| V6 Cryptography | no (hand-rolled) | npm integrity (sha512) and registry signatures; nothing custom |
| V10 Malicious Code | yes | No lifecycle scripts in the published manifest (guard); launcher runs only `process.execPath` on files inside its own package |
| V14 Configuration | yes | Workflow permissions least-privilege; `package-manager-cache: false` (or no cache) in release jobs; actions from `actions/*` |

### Known Threat Patterns for npm distribution + GitHub Actions

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Name squatting / typosquat of `grugops` | Spoofing | Claim the name with rc.0 now (D-01); README always pinned |
| Stolen publish token | Spoofing / Elevation | No `NPM_TOKEN`; OIDC; disallow tokens (D-05) |
| Malicious tag push publishes a release | Tampering | Staging + named-human approval (D-03); strict tag filter + regex; optional tag ruleset and environment |
| Workflow injection via `github.ref_name` | Tampering | Pass through `env:`, validate before use |
| Tarball missing files or carrying extra ones | Tampering / DoS | Packed-contents guard; packed-install job on two OSes |
| Spoofed npx-mode marker | Tampering | Cross-check with the running `VERSION`; exit 2 on mismatch |
| Exported `GRUGOPS_SRC` redirects an npx run to another source | Tampering | Launcher sets `GRUGOPS_SRC` to its own package root |
| Install into home or a non-repository folder | Tampering (wrong blast radius) | D-14/D-15 refusals before any write |
| Cache poisoning in release builds | Tampering | No package-manager cache in release jobs (vendor guidance) |

## Sources

### Primary (vendor documentation, read 2026-11-27; the GSD seam tier for webfetch is LOW, treated here as primary vendor docs)
- https://docs.npmjs.com/trusted-publishers (edited 2026-10-06): requirements, 2-day validation, provenance conditions, repository.url, disallow tokens, workflow example
- https://docs.npmjs.com/staged-publishing (edited 2026-11-10): commands, 2FA approval, `0.0.0-stage` placeholder, silent on provenance, retention, and `--tag`
- https://docs.npmjs.com/cli/v11/commands/npm-stage (page version 11.21.3 Legacy, edited 2026-09-29): subcommands incl. reject, `--tag`, `--provenance`
- https://docs.npmjs.com/cli/v11/commands/npm-trust: synopsis, package must exist, npm ≥ 11.15.0, 2FA
- https://docs.npmjs.com/cli/v11/commands/npm-exec (edited 2025-10-04): bin choice, local matching, cache install, `--yes` in non-TTY
- https://code.claude.com/docs/en/discover-plugins: `owner/repo#ref` pinning, `/plugin install <p>@<m>`, `--marketplace` (v2.1.275 session, v2.1.292 shell), auto-update off for third-party
- https://nodejs.org/dist/index.json: bundled npm per Node line
- https://nodejs.org/en/blog/vulnerability/april-2024-security-releases-2: `.cmd`/`.bat` spawn needs `shell` (EINVAL)

### Secondary
- https://github.com/npm/cli/issues/7953 (npm 11.0.0-pre.1 notes, PR #7939): implicit `latest` rule
- https://github.com/nodejs/node/issues/62427: `npx.ps1` blocked under Windows PowerShell 5.1, `npx.cmd` workaround
- https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_execution_policies (via search): Restricted default on clients, RemoteSigned on Server
- https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax: tag filters, `v2` example
- `.planning/research/STACK.md`, `PITFALLS.md` (Pitfalls 12, 13, 16), `ARCHITECTURE.md`, `SUMMARY.md` (2026-11-24)

### Tertiary (local evidence, this session)
- Experiments E1-E7 (scratchpad above), registry checks (`npm view`), `gh` queries (secrets, rulesets, environments, visibility, CI run 45896763226, action releases), `git tag -l`, the diff-disposition gate run.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH for npx and packaging (reproduced on npm 10 and 11), MEDIUM for trusted publishing and staging (vendor docs, no live run yet).
- Architecture: HIGH. Every integration point was read in source this session, and the round trip ran end to end.
- Pitfalls: HIGH for the code and runtime pitfalls (reproduced), MEDIUM for npm registry behaviour on first publish, staging and provenance (`UNKNOWN - verify` where docs are silent).

**Research date:** 2026-11-27
**Valid until:** 2026-12-11 for the npm publishing facts (fast-moving: staging rolled out recently, npm 12 is current); 2027-01-27 for the installer code facts.
