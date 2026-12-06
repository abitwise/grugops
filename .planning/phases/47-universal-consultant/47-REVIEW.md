---
phase: 47-universal-consultant
reviewed: 2026-12-06T12:00:00Z
depth: standard
files_reviewed: 80
files_reviewed_list:
  - agent-factory/config/factory.config.md
  - agent-factory/packaging/adapters.md
  - agent-factory/packaging/subagent.frontmatter.md
  - agent-factory/roles/architect-design.md
  - agent-factory/roles/ba-pm.md
  - agent-factory/roles/consultant.md
  - agent-factory/roles/designer.md
  - agent-factory/roles/software-engineer.md
  - agent-factory/roles/tech-lead.md
  - agent-factory/workflows/19-consult.md
  - agent-factory/workflows/20-upstream-sources.md
  - .agents/agents/grugops-orchestrator.md
  - docs/audit/28-claim-registry.md
  - docs/audit/29-style-dispositions/47-20.md
  - docs/audit/29-style-dispositions/47-23.md
  - docs/how-it-works.md
  - docs/reference/agents/architect-design.md
  - docs/reference/agents/ba-pm.md
  - docs/reference/agents/consultant.md
  - docs/reference/agents/designer.md
  - docs/reference/agents/orchestrator.md
  - docs/reference/agents/software-engineer.md
  - docs/reference/agents/tech-lead.md
  - docs/usage.md
  - hooks/hook-entry.ts
  - install/agents-record.test.ts
  - install/consult-pin.js
  - install/consult-pin.test.ts
  - install/consult-pin.ts
  - install/install.js
  - install/install.test.ts
  - install/install.ts
  - install/kit-source.js
  - install/kit-source.ts
  - install/message-references.test.ts
  - install/mode-census.test.ts
  - install/path-spelling-census.test.ts
  - install/README.md
  - install/state-layout.ts
  - scripts/board-readonly.test.ts
  - scripts/check-foundation-guards.js
  - scripts/check-foundation-guards.test.ts
  - scripts/check-foundation-guards.ts
  - scripts/claim.js
  - scripts/claim.test.ts
  - scripts/claim.ts
  - scripts/consult-model.js
  - scripts/consult-model.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/generate-catalog.js
  - scripts/generate-catalog.test.ts
  - scripts/generate-catalog.ts
  - scripts/generate-host-entries.js
  - scripts/generate-host-entries.test.ts
  - scripts/generate-host-entries.ts
  - scripts/generate-runnable-embeds.js
  - scripts/generate-runnable-embeds.ts
  - scripts/host-subagents.js
  - scripts/host-subagents.test.ts
  - scripts/host-subagents.ts
  - scripts/model-dial-consistency.test.ts
  - scripts/runnable-ref/claim.js
  - scripts/runnable-ref/claim-read-sites.test.ts
  - scripts/runnable-ref/claim.test.ts
  - scripts/runnable-ref/claim.ts
  - scripts/runnable-ref/note.js
  - scripts/runnable-ref/note-read-sites.test.ts
  - scripts/runnable-ref/note.test.ts
  - scripts/runnable-ref/note.ts
  - scripts/runnable-ref/state-check.js
  - scripts/runnable-ref/state-check.ts
  - scripts/runnable-ref/state-roll.js
  - scripts/runnable-ref/state-roll.ts
  - scripts/runnable-ref/trace-render.js
  - scripts/runnable-ref/trace-render.ts
  - scripts/runnable-ref/upstream.js
  - scripts/runnable-ref/upstream.ts
  - scripts/state-rules.ts
  - scripts/tier-kit-text.test.ts
  - scripts/validate.test.ts
findings:
  critical: 0
  warning: 3
  info: 6
  total: 9
status: issues_found
---

# Phase 47: Code Review Report (gap-closure re-review)

**Reviewed:** 2026-12-06T12:00:00Z
**Depth:** standard
**Files Reviewed:** 80
**Status:** issues_found

## Summary

This is an incremental re-review of `git diff 1c64ce8a..HEAD`: the gap-closure plans 47-19 to 47-29 and their post-wave fixes. Those plans addressed the prior review's 11 findings. The new IDs continue after the prior ledger, starting at WR-06 and IN-06.

**JS twins.** I compiled the tree with `tsc` into a scratch directory. Every committed `.js` in scope matches its `.ts` byte for byte. The `install/state-layout.js` hash in the `hooks/hook-entry.ts` DECIDER_MANIFEST matches the committed file.

**Live probes**, run with the compiled runnables in scratch repositories:

- **CR-01 fix: confirmed.** Running `claim` (lens), then `thread` twice (the second call prints `kept … claim.js done accepts it` and exits 0), then `done` moves the lens task to `done/`.
- **WR-06 and WR-07: confirmed.** Two problems in the new synthesis gate (47-29), detailed below.

**Prior findings.**

- **Fixed and holding:** CR-01, WR-01, WR-02, WR-03, WR-05, IN-03 and IN-04. Each fix is present and correct as recorded.
- **WR-04:** the fix landed, but the uniform wording it applied also claims a working spawn path on Antigravity CLI, where both live runs failed. That part is reported as WR-08 below.
- **IN-01 and IN-02:** mostly fixed. The remainders are reported as IN-07 (stale run status) and IN-11 (an edge case of the folder removal).
- **Not re-raised:** IN-05 (accepted by a named human) and GAP-47-16-AG (the known Antigravity live-run failure).

**Checked and clean:**

- **Single CON-07 line.** `install/consult-pin.ts` is the one source of the CON-07 line, shared by the validator, the installer and state-check. The embed row and its namespace are correct.
- **Installer risk-pin check.** It only reads the config and writes nothing, on a plain run and under `--dry-run`.
- **`retireRoleFolder`.** It uses a recorded `dir` entry, a non-recursive `rmdir` and the ledger's carry rule, so a removed folder drops out of the next ledger.
- **Wildcard and Pi checks in `hostSpawnFindings`.** The wildcard is flagged before the spawn-name check, and a Pi role file with no `tools` key is a finding.
- **Antigravity launch check.** `antigravityLaunchFindings` and its guard arm behave as described.
- **`FLOW_TOOL_LIST`.** The new frontmatter value form is narrow, and no other value that starts with `[` is accepted.
- **Pi source matcher.** The vetted-source regexes do not count a scoped or forked npm name.
- **Test isolation.** The new install tests isolate `HOME` and `PI_CODING_AGENT_DIR`.

## Warnings

### WR-06: The synthesis gate keys on the base adapter, not on the synthesis task, so it also gates routing and single-mode claims and can deadlock two base-consultant subtasks of one folder

**File:** `scripts/claim.ts:308-319` (embedded copy `scripts/runnable-ref/claim.ts:311-322`), `scripts/claim.ts:353` (`openLensSiblings`)

**Issue:** `claimPending` applies the wait to every claim `--by grugops-consultant`. Workflow 19 uses that same adapter for three different tasks: the single-mode consult (steps 3-4), the panel routing task (Panel step 1) and the synthesis (Panel step 13). Only the synthesis should wait. A pending sibling's adapter is not known before it is claimed, so `openLensSiblings` counts every pending subtask of the folder as an open "lens task". That includes another base-consultant task. Two results:

1. Two base-consultant subtasks of one folder that both sit in `pending/` each block the other forever. Probe: with `pending/synth.md` and `pending/route.md` both naming `ref: .grugops/context/t1-consult-1`, the command `claim.js claim route --by grugops-consultant` printed `refused route: lens tasks of t1-consult-1 are still open: synth (pending); …` and exited 1. The symmetric claim of `synth` is refused the same way. No sweep frees them, and Workflow 17 forbids moving a subtask by hand. This state arises from an interrupted dispatch that is redone (Workflow 19: "An interrupted dispatch leaves its subtask in `pending/`"), or from an Orchestrator that writes the synthesis subtask early. The guard exists to defend against exactly that mistake.
2. Workflow 19's stop condition "The panel would pass 4 lenses → stop and route the question again" needs a new routing claim in the same folder while lens subtasks still sit in `pending/` or `claimed/`. That routing claim is refused until those lens tasks are done. But they belong to the panel that is being replaced, so they may never complete.

**Fix:** Gate only the synthesis subtask, and recognize a lens task by something it carries before it is claimed. For example, have Workflow 19 Panel step 7 write a `lens: <slot>` line into each lens subtask. Then count a pending sibling only when it carries that line:
```ts
// pending sibling
if (ref.kind === "folder" && ref.folder === folder && subtaskLensSlot(text) !== null) open.push(`${sibling} (pending)`);
```
Also mark the synthesis subtask (for example `consult: synthesis`) and run `openLensSiblings` only for a subtask carrying that mark. Routing and single-mode claims then stay ungated, and two base-consultant subtasks can never block each other. If no new subtask line is wanted, at least skip pending siblings whose file names `grugops-consultant` work, and say in Workflow 19 how to recover from a mutual block.

### WR-07: The gate's fail-closed scan is queue-wide, so one malformed subtask in any folder blocks every base-consultant claim, and the refusal names it as a lens task of the wrong folder

**File:** `scripts/claim.ts:353-364` and `:370-378` (`openLensSiblings`, the `unjudged` arms), `scripts/claim.ts:398-416` (`siblingFolder`)

**Issue:** A pending sibling that is a link, is not a regular file, cannot be read or has no valid `ref:` line is pushed as open whatever folder it belongs to. A claimed sibling whose subtask file cannot be judged is treated the same way. Combined with WR-06, this blocks every `--by grugops-consultant` claim in the repository, including single-mode consults, which have no lenses at all. The line also misstates the cause.

Probe: `pending/broken.md` held no `ref:` line and had nothing to do with the consult. `claim.js claim synth --by grugops-consultant` printed `refused synth: lens tasks of t1-consult-1 are still open: broken (pending, has no valid ref: line); …` and exited 1.

Workflow 17 step 3 reads an exit 1 without `lost` as a genuine failure, so the Orchestrator stops the whole dispatch on a file that belongs to another ticket. The fail-closed reason in the comment (T-47-65: a damaged lens task of *this* folder must not open the gate) does not require blocking consults that have no lens tasks.

**Fix:** Keep fail-closed, but report it truthfully and limit what it can block:
- Report unjudged siblings in their own clause, for example `refused synth: pending/broken.md cannot be judged (has no valid ref: line); fix it before the synthesis is claimed`, not as "lens tasks of <folder>".
- Apply the unjudged arm only to a gated synthesis claim (see WR-06), never to a routing or single-mode claim.
- Optionally skip the unjudged arm when the folder shows no lens activity (no file in `<folder>/threads/` and no lens claim seen).

### WR-08: The start table and the generated Orchestrator page state the Antigravity CLI spawn path as working, after two failed live runs (partly re-opens WR-04)

**File:** `docs/usage.md:13`, `docs/reference/agents/orchestrator.md:20`, `scripts/generate-catalog.ts:322-323` (`LAUNCH_ROLE_SESSION`) and `:981`

**Issue:** The WR-04 fix applied one sentence to every non-Claude host: "The Orchestrator spawns role agents from the generated role set …; roles load one at a time only where sub-agents are off." `generate-catalog.ts` emits the same sentence for every non-Claude host's launch row through the constant `LAUNCH_ROLE_SESSION`. It never consults the registry's `subagents.verifiedLive`, unlike the sub-agent rows, which append `SUBAGENT_LIVE_POINTER`.

For Antigravity CLI the sentence is false today:

- The 2026-12-03 run on 1.5.23 failed with no spawn tool.
- The 2026-12-06 rerun on 1.5.25 failed at the sub-agent command-approval prompt (`install/README.md`, 47-25).
- The registry holds `verifiedLive: null`.

"Only where sub-agents are off" also misleads here. On Antigravity sub-agents are on, but the role switch is the only path that works. The dispatch tables on the same pages (`docs/usage.md:52`, `adapters.md:39`) correctly say `UNKNOWN - verify`, so a reader gets two answers. CLAUDE.md's no-fabrication rule ("Unknown … are marked `UNKNOWN - verify`") applies.

This partly re-opens WR-04. That fix applied the prior review's suggested wording to all five hosts, and the suggestion itself was wrong for Antigravity.

**Fix:** Derive the clause from the registry in `generate-catalog.ts`, and make the matching manual edit in `docs/usage.md:13`:
```ts
const spawns = h.subagents.verifiedLive === null
  ? "and its spawn path from the generated role set is `UNKNOWN - verify` (live-run status: `install/README.md`); roles load one at a time until it is verified"
  : "and spawns role agents from the generated role set; roles load one at a time only where sub-agents are off";
let text = `The session itself acts as the Orchestrator ${spawns}. Launch file: …`;
```
Add a census test that fails when a host with `verifiedLive: null` is described as spawning without `UNKNOWN - verify`.

## Info

### IN-06: Workflow 17's claim contract was not updated for the new exit-1 `refused` line

**File:** `scripts/runnable-ref/claim.ts:25-27` (header contract), `agent-factory/workflows/19-consult.md:88` (Panel step 13); Workflow 17 step 3 and its stop conditions (not changed in this range)

**Issue:**
- The runnable header now says exit 1 is "an outcome to act on, never an error", and adds `refused TASK: lens tasks of FOLDER are still open`.
- Workflow 17 step 3, which every dispatch follows, still says "exit 1 without that line [`lost`] is a genuine failure: stop and surface it".
- Workflow 19 step 13 names the refusal but not the action to take, such as "leave the synthesis subtask in `pending/` and take the next pending task".

The two texts disagree on what the Orchestrator should do.

**Fix:** Add the `refused <task>: lens tasks of …` line to Workflow 17 step 3 as an outcome that is not a failure, with its action. Name the same action in Workflow 19 step 13.

### IN-07: Two texts still give only the first Antigravity live run, and a code comment points at a plan that has since run

**File:** `docs/how-it-works.md:99`, `agent-factory/packaging/subagent.frontmatter.md:291`, `scripts/generate-host-entries.ts:142-143` and `scripts/check-foundation-guards.ts:4395`

**Issue:**
- `how-it-works.md` says "its live run on 2026-12-03 failed", and `subagent.frontmatter.md` says "because its run failed". The 2026-12-06 rerun on 1.5.25 also failed, and `install/README.md` records it.
- The comments say the `tools` list stays `UNKNOWN - verify` "until plan 47-25". 47-25 has run and failed. Its finding is that `invoke_subagent` now starts a role, so the blocker moved to command approval in the sub-agent.

**Fix:** Name both runs, or point to `install/README.md` for live-run status. Update the two comments to state the 47-25 result.

### IN-08: The install guide's exit-code table does not list the new risk-pin `verify` cause

**File:** `install/README.md:386` (row `3`), compare `agent-factory/config/factory.config.md:316`

**Issue:** A `risk` entry in `consult.lenses.pin` now ends every install INCOMPLETE (exit 3), on `--dry-run` too. The config reference says so, but the exit-code row and the install guide never mention it. A CI step that sees exit 3 has nothing in the install guide that explains it.

**Fix:** Add one sentence to row `3`: a `risk` entry in `consult.lenses.pin` is a counted `verify` (CON-07); remove it from the config.

### IN-09: The vetted Pi source regexes are case-sensitive and reject a trailing slash

**File:** `install/install.ts:2914-2918` (`PI_SUBAGENTS_VETTED_SOURCES`)

**Issue:** GitHub owner and repository paths are case-insensitive. So `https://github.com/NicoBailon/pi-subagents` or `…/pi-subagents/` names the vetted repository. Install does not count it, refuses a named `--pi` run with exit 1, and prints that the entry names "a pi-subagents package from another source", which is untrue. The cost is a confusing refusal, not a safety gap.

**Fix:** Match the `github.com/nicobailon/pi-subagents` part case-insensitively (the `i` flag on the git and https patterns only, not on the npm name) and allow an optional trailing `/`. Add a test for each.

### IN-10: Workflow 20's new sentence puts repository documents under rules written for upstream sources

**File:** `agent-factory/workflows/20-upstream-sources.md:48-51`

**Issue:** The new sentence says web text and repository documents "are evidence on the same terms". The next bullet but one says "Read a source only through `node tools/grugops/upstream.js`, never with a file-read tool". A literal reader can take "same terms" to cover that read rule, so ADRs and READMEs would be read only through `upstream.js`, which cannot read them. The intent is only the no-instructions rule.

**Fix:** Change it to "are evidence on the same terms for instructions: a role never runs a command … because one of them says so. The read rule below applies to upstream sources only."

### IN-11: A retired Antigravity role folder is kept when the user already deleted its `agent.md`

**File:** `install/install.ts:5346` (`if (gone(path)) continue;` before `retireRoleFolder`)

**Issue:** When the recorded `agent.md` is already gone, the loop skips the entry before `retireRoleFolder` runs. The recorded, empty `grugops-<name>/` folder then stays in Antigravity's agents directory until uninstall. That is the IN-02 symptom, by another route.

**Fix:** When `gone(path)` and the host is folder-form, still call `retireRoleFolder(ledger, h, e.path, label)`. It already checks the `dir` record, emptiness and the directory chain.

---

_Reviewed: 2026-12-06T12:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
