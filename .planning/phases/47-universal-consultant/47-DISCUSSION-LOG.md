# Phase 47: Universal consultant - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-02
**Phase:** 47-universal-consultant
**Areas discussed:** Byte budget and role text, Lenses and model tiers (with native sub-agents on every host), Scope routing, Output and panel synthesis

---

## Byte budget and role text

| Option | Description | Selected |
|--------|-------------|----------|
| Fit under the warn line | Consultant ~1.8 KB + Orchestrator line; no requester pointers | |
| Trim other roles first | Move detail out of the largest roles | |
| Raise the warning line | Record a decision moving ROLE_CORPUS_WARN | ✓ |

**User's choice:** Raise `ROLE_CORPUS_WARN` to 68,000 B ("this should be sufficient").

| Option | Description | Selected |
|--------|-------------|----------|
| 71,600 B | Keeps today's ~5.3% fail/warn ratio | ✓ |
| 70,000 B | Round number, tighter gap | |
| You decide | Planner picks | |

| Option | Description | Selected |
|--------|-------------|----------|
| ~1.8 KB, thin | Procedure in WF19 | ✓ |
| ~2.4 KB, self-contained | Source order and panel rules in the role too | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, one line each | Pointer lines in BA/PM, SA, Architect, Designer | ✓ |
| No, WF19 only | Saves ~500 B | |

---

## Lenses and model tiers

| Option | Description | Selected |
|--------|-------------|----------|
| Closed vocabulary | Fixed list, additions are recorded decisions | ✓ |
| Closed list plus free text | Free-text lens on base model | |
| Free text only | Nothing to validate | |

| Option | Description | Selected |
|--------|-------------|----------|
| Per-lens adapters | Engineer `levels:` precedent, `models.roles` keys | ✓ |
| Per-tier adapters | Tier choice moves into `consult` | |
| One adapter, spawn-time model | Claude Code only | |

**Panel on non-Claude hosts.** Options presented: "Sequential, with a stated caveat" / "Fall back to single".
**User's choice:** Neither. The user said the premise was wrong: Antigravity CLI, Codex, OpenCode and Copilot have sub-agents, and Pi has a plugin (pi.dev/packages/pi-subagents). The user asked for each host to be investigated to make sure grugops uses sub-agents properly on each.
**Notes:** Five parallel doc-research agents confirmed native sub-agents on Codex (GA March 2026), Antigravity (1.0.x), OpenCode V2, and Copilot CLI (0.0.353+). Pi has none in core and gets them only through the community `pi-subagents` package. grugops today generates role sub-agents only for Claude Code.

| Option | Description | Selected |
|--------|-------------|----------|
| Config default, requester may narrow | `consult.lenses` default list, cap | ✓ |
| Orchestrator picks per question | | |
| Requester always names them | | |

**Placement of native sub-agents on every host**

| Option | Description | Selected |
|--------|-------------|----------|
| New phase before 47 | Insert e.g. 46.1 | |
| New phase after 47 | Panel ships with fallback first | |
| Fold into Phase 47 | Phase grows; scope widened | ✓ |

**Pi and `pi-subagents`**

| Option | Description | Selected |
|--------|-------------|----------|
| Optional, detected | Sequential when absent | |
| Sequential only | | |
| Required for Pi | | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| inherit, plus per-host map | `models.hosts.<host>` alias map, user-chosen strings | ✓ |
| Built-in alias tables | grugops maintains vendor model names | |
| Claude Code only | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Prose limits plus a stated gap | Codex `features.*` where possible | ✓ |
| Keep Codex sequential | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Keep as fallback | Sequential role switch kept | ✓ |
| Retire it | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Refuse install with a named remedy | Never installs the package itself | ✓ |
| Install, then warn | | |

**Lens list (multi-select: customer / operator / finance + regulator / engineering + risk)**
**User's choice:** customer, finance + regulator, plus "dynamic lens or lenses based on question".
**Follow-ups:** Risk stays a fixed lens (CON-07). The default panel comes from the routing pass, and config narrows it. Dynamic lenses: "There can be as many dynamic lenses as needed, decide based on the question/topic; if no other lens fits all can be dynamic." The cap of 4 still holds. Dynamic lenses run on one `consultant-dynamic` adapter.

| Option | Description | Selected |
|--------|-------------|----------|
| Default 3, cap 4 | | ✓ |
| Default 2, cap 3 | | |
| You decide | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Consultant in synthesis mode, base tier | | ✓ |
| Orchestrator synthesizes | | |

---

## Scope routing

| Option | Description | Selected |
|--------|-------------|----------|
| Orchestrator first, consultant re-checks | Two checks | |
| Orchestrator only | | |
| Consultant only | Orchestrator dispatches every Consult: | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| Split it | Build request for upstream part, answer the rest | ✓ |
| Whole question goes upstream | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Repo context, then cited outside | | ✓ |
| Upstream only, else outside | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Read + web + note writer | No Edit/Write, no spawn | ✓ |
| Read + note writer, no web | | |

---

## Output and panel synthesis

| Option | Description | Selected |
|--------|-------------|----------|
| Private per-lens files, one published synthesis | | ✓ |
| Each lens publishes, synthesis cites | | |

| Option | Description | Selected |
|--------|-------------|----------|
| One routing pass before the lenses | | ✓ |
| Each lens routes itself | | |

| Option | Description | Selected |
|--------|-------------|----------|
| claim for sourced, observation for judgement | | ✓ |
| One observation per consult | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Flag + Orchestrator stop | `Needs-human:` marker | ✓ |
| Route to Compliance Officer | | |

**Further areas offered:** host adapter generation details, the `Consult:` request format and delivery, pin regeneration and red-team targets.
**User's choice:** None. Write context. These are recorded as Claude's discretion.

## Claude's Discretion

- `consult.lenses` exact shape, `Consult:` body format, answer delivery to the requester.
- Correlation caveat wording, fixed-lens stated positions, `Needs-human:` spelling and stop mechanism.
- Lens-file folder path and budget; per-host adapter field mapping and spawn-limit expression; lens frontmatter key.

## Deferred Ideas

- Domain packs and dynamic consultants as roles (CON-F1, 999.13).
- Built-in per-host model alias tables; retiring the sequential role switch.
