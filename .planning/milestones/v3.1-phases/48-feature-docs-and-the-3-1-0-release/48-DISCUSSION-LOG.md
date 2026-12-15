# Phase 48: Feature docs and the 3.1.0 release - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-14
**Phase:** 48-feature-docs-and-the-3-1-0-release
**Areas discussed:** Where the docs live, Example and depth, Version vs breaking change, Release sequence

---

## Todos

| Option | Description | Selected |
|--------|-------------|----------|
| Fold in Phase 46 findings | Fix WR-20, WR-21, IN-45 to IN-47 here | ✓ |
| Leave it pending | Keep as a separate todo | |

## Where the docs live

| Option | Description | Selected |
|--------|-------------|----------|
| Two new pages | `docs/upstream-sources.md` (sources + build requests) and `docs/consultant.md`; existing pages link | ✓ |
| Three new pages | One page per feature | |
| Sections only | Sections in usage.md, how-it-works.md, concepts.md | |

| README option | Description | Selected |
|--------|-------------|----------|
| One line each + links | Bullet per feature in the feature list | ✓ |
| A short section | 5 to 8 lines with a config snippet | |
| Nothing | No README change | |

| Kit links | Description | Selected |
|--------|-------------|----------|
| Yes, link from kit README | Full repository URL, as Phase 46 did | ✓ |
| No, repo docs only | | |

## Example and depth

| Option | Description | Selected |
|--------|-------------|----------|
| One running example | One invented upstream followed from start to finish across both pages | ✓ |
| Separate snippets | Small example per section | |

| Depth | Description | Selected |
|--------|-------------|----------|
| User view + guarantees | What you write, run and see, plus a guarantees list; internals linked | ✓ |
| Full mechanics | Also explain reads, fence, WF19 and WF20 steps | |
| Task steps only | No guarantees section | |

| Limits | Description | Selected |
|--------|-------------|----------|
| Yes, on each page | "What this does not do" section per page | ✓ |
| Only in GUARANTEES.md | | |

| Anchors | Description | Selected |
|--------|-------------|----------|
| Every absolute | Every never, always, only or nothing statement gets an anchor and a registry row | ✓ |
| Safety claims only | | |

## Version vs breaking change

Facts presented: the validator rejects `checkpoints.open_pr` (47.1 D-29), and the installer refuses a target outside a git repository (46 D-14). Both worked in 3.0.0, and the CHANGELOG says strict SemVer applies from 3.0.0.

| Option | Description | Selected |
|--------|-------------|----------|
| 3.1.0 + stated exception | 2.2.0 precedent; breaks named with their fixes | ✓ |
| 4.0.0 (strict SemVer) | Roadmap, DOC-03 and docs change; new rc line | |
| 3.1.0, soften the open_pr refusal | Warn instead of rejecting; non-git refusal still breaks | |

| Upgrade note | Description | Selected |
|--------|-------------|----------|
| CHANGELOG + README Upgrading | Both places | ✓ |
| CHANGELOG only | | |

## Release sequence

| Option | Description | Selected |
|--------|-------------|----------|
| rc.3, then 3.1.0 | Stage rc.3 under `next`, check it from the registry, then cut 3.1.0 | ✓ |
| Straight to 3.1.0 | A problem found after the tag means 3.1.1 | |

| CHANGELOG | Description | Selected |
|--------|-------------|----------|
| One [3.1.0] entry | Grouped by feature; one sentence names the rcs | ✓ |
| Entries per rc | | |

| npx check | Description | Selected |
|--------|-------------|----------|
| Claude runs it, human approves | Human tags, pushes and approves; Claude runs the registry install and records the evidence | ✓ |
| Human runs it | | |

| Milestone | Description | Selected |
|--------|-------------|----------|
| Separate step | `/gsd-complete-milestone` later | |
| Part of this phase | Milestone close folded into Phase 48's last plan | ✓ |

**Notes:** The user chose against the recommended option only on the milestone close: it is part of Phase 48.

## Claude's Discretion

- The invented upstream's name and IDs, page section order and the wording of link lines
- Whether `docs/GUARANTEES.md` is regenerated
- The CHANGELOG date and how `[Unreleased]` is handled during rc.3
- Plan count, order and waves, within the ordering rule in D-12

## Deferred Ideas

None.
