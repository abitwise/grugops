# Phase 46: One-command install and install --migrate docs - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-27
**Phase:** 46-one-command-install-and-install-migrate-docs
**Areas discussed:** Publishing: rc.0 and staging, Command shape under npx, Target folder and refusals, README install story

Todos matched on keywords (windows-graft-check-45-06, wr10-bootstrap-unknown-stack-item): fold neither (selected).

---

## Publishing: rc.0 and staging

### What should the hand-published `3.1.0-rc.0` contain?

| Option | Description | Selected |
|--------|-------------|----------|
| Claim now, minimal rc.0 | Plan 1 renames to grugops@3.1.0-rc.0, public, files allowlist, repo url; human publishes within a day; rc.0 need not install | ✓ |
| Wait for a working rc.0 | Publish only once the launcher and packed-tarball test are green | |
| Claim today, outside GSD | Human publishes a README+LICENSE placeholder by hand right now | |

### Gates before `npm stage publish`

| Option | Description | Selected |
|--------|-------------|----------|
| Release-specific gates | Version agreement, build freshness, packed-tarball install on ubuntu + windows-latest | ✓ |
| Release gates + green CI on the tag | Also require the ubuntu CI run on the tagged commit | |
| Full suite in the release job | Re-run the whole vitest suite | |

### Later releases and dist-tags

| Option | Description | Selected |
|--------|-------------|----------|
| All through CI staging | rc.1 on via CI staging; `-rc.N` → next, `X.Y.Z` → latest | ✓ |
| Pre-releases by hand, stable through CI | rc.N manual | |

### Package lockdown

| Option | Description | Selected |
|--------|-------------|----------|
| Strict | 2FA + disallow tokens; trusted publisher may only stage; no NPM_TOKEN | ✓ |
| Strict, plus a recorded break-glass | Documented manual 2FA publish path | |

### npm owner

| Option | Description | Selected |
|--------|-------------|----------|
| Personal npm account | Simplest; maintainers added later | ✓ |
| A new npm org | Transfer after rc.0 | |

### Provenance missing after staging

| Option | Description | Selected |
|--------|-------------|----------|
| Record it, don't block | Record the first staged release's page; never claim absent provenance | ✓ |
| Block until provenance works | May force direct OIDC publishing | |

### Rejected stage or failed release

| Option | Description | Selected |
|--------|-------------|----------|
| Never reuse a version | Next rc/patch number; old tag stays | ✓ |
| Re-tag if never published | Delete and re-push the tag | |

**Notes:** user asked for more questions after the first round of four.

---

## Command shape under npx

| Question | Options | Selected |
|----------|---------|----------|
| Uninstall form | Subcommand `uninstall` / `--uninstall` flag / both | Subcommand `uninstall` |
| Source under npx | Versioned npx form, record `npm:grugops@<v>` / copy package into kit home | Versioned npx form |
| `--symlink` under npx | Refuse by name, exit 2 / fall back to copy | Refuse, exit 2 |
| npx detection | Launcher sets an explicit marker / detect from npm env | Launcher tells it |

---

## Target folder and refusals

| Question | Options | Selected |
|----------|---------|----------|
| Default target from a subfolder | Git top level as default everywhere / top level npx only | Top level everywhere |
| Refusal scope | Every install, no opt-out / with opt-out flag / only npx default | Every install, no opt-out |
| Exempt modes | Uninstall, --check, --update, prune exempt / every mode refuses | Those four exempt; home refused in all modes |
| Node below 22 | Launcher + install.js + uninstall.js / launcher only | Launcher + both programs |

---

## README install story

| Question | Options | Selected |
|----------|---------|----------|
| Quickstart layout | npx first, plugin second, checkout in the guide / all three in README | npx first, plugin second, checkout in guide |
| Version before 3.1.0 | Latest CI-published rc / 3.1.0 flagged upcoming / keep checkout path until 48 | Latest CI rc (phase ends with staged rc.1) |
| Plugin framing | Second path, limits stated / add-on after npx | Second path, limits stated |
| `--migrate` in README | Short Upgrading step / only in Where to go next | Upgrading step |

---

## Claude's Discretion

- Launcher file name and location; `files` allowlist contents and docs trimming; `--help`/`--version`; local-dependency mismatch handling; refusal wording and check order; whether rc.0 moves VERSION and plugin.json; release.yml details; PROJECT.md amendment wording.

## Deferred Ideas

- Break-glass manual publish path (not chosen).
- npm org ownership (not now).
