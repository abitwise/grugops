# Phase 51: Branching model - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-26
**Phase:** 51-Branching model
**Areas discussed:** Solo owner and host floor, Batch and pull request timing, Push permission and ask rules, Setup question and field names

---

## Solo owner and host floor

### Only the approval items are missing on the base

| Option | Description | Selected |
|--------|-------------|----------|
| Stop, human may accept (recommended) | Stop; a named human may accept the missing approval items in a decision note | |
| Always stop | All seven items required; a solo owner needs a second identity | |
| Smaller floor for everyone | Only the non-approval items required; missing approvals reported | |

**User's choice (free text):** "Solo owner can set up host protection without need of PR or when PR is enabled they can set to 0 approvals needed so they will merge themselves after review. But this review could be turned off since sometimes you want to move fast and review later for example after epic or milestone is completed."

### Follow-up in plain text

| Option | Description | Selected |
|--------|-------------|----------|
| 1a (recommended) | `integration-branch` needs the pull request requirement; 0 approvals is fine | ✓ |
| 1b | Also run without that requirement, and report it | |
| 2a (recommended) | Agents land without human review; the human reviews one larger pull request later | ✓ |
| 2b | Work reaches `main` before human review | |

**User's choice:** "1a 2a"

---

## Batch and pull request timing

| Question | Options (selected in bold) |
|----------|----------------------------|
| When to open or update the pull request | **Epic done or on request (recommended)**; Only on request; Queue drained; A setting |
| When to push the integration branch | **After each landed ticket (recommended)**; Only at the end of a batch |
| New landings while the pull request is open | Push, hold when I review (recommended); Always keep pushing; Hold whenever it is open; **Separate frozen branch** |
| Fast-forward impossible after the merge | **Leave it and report (recommended)**; Merge the base in; Stop and ask me |
| How a review fix reaches the pull request | **Move forward on my word (recommended)**; Fix on the batch branch; New batch replaces it |
| Next epic done while a pull request is open | **Wait and tell me (recommended)**; Add it to the open one; Open a second one |

---

## Push permission and ask rules

| Question | Options (selected in bold) |
|----------|----------------------------|
| Which push prompts to write | **Only risky pushes (recommended)**; Every push |
| What permits the push | **The model itself (recommended)**; `push_main: true` |

**Notes:** Claude stated, without asking, that the `gh pr merge` prompt stays under this model.

---

## Setup question and field names

| Question | Options (selected in bold) |
|----------|----------------------------|
| How setup asks | **Model first (recommended)**; Add a fifth answer |
| Repositories with `delivery` but no model | **Work it out, mention once (recommended)**; Ask at next session; Say nothing |
| Protected base key | **`pr_base` (recommended)**; `host_branch` |
| Suggested integration branch name | **`develop` (recommended)**; `integration`; No suggestion |

---

## Requirement wording

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, reword them (recommended) | BRANCH-04, BRANCH-05 and the matching roadmap criterion follow the choices above | ✓ |
| No, only note it | The requirements stay as written | |

## Claude's Discretion

No question was answered "you decide". Implementation details left open are listed in CONTEXT.md.

## Deferred Ideas

None.
