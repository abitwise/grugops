# Phase 47 deferred items

Out-of-scope findings logged by executors. Not fixed by the plan that found them.

## Found by 47-06

1. **`install/host-tools.test.ts` census red, pre-existing from 47-09.** The case "the owners are called only at the
   pinned sites" receives `refreshable@doctorThreadsIgnore: 1`, a call site 47-09 added to `install/install.ts`
   (commits 575a2769 / f5472afb). 47-06 does not touch `install/`. The pin needs that site added (or the call routed
   through an existing site) by whoever owns the installer census, probably with the other 47-09 census pins in 47-14.

2. **R3 in `agent-factory/packaging/subagent.frontmatter.md` is stale.** The residual "R3, whether grugops should emit
   for the other host CLIs" still says that question "was deliberately not researched" and is "a scope question for a
   later phase". Phase 47 settles it (D-20 to D-23). 47-06 left it in place because its anchor is pinned in
   `scripts/model-dial-consistency.test.ts` (RESIDUAL_ANCHORS, the marker count) and its host list carries the one
   declared Rule B exemption in `install/host-tools-prose.test.ts`; rewriting it moves both pins. Best done with
   47-07, which rewrites the other host text in the same file.

3. **`install/install.test.ts` "a never-installed target is changed by zero bytes" red, pre-existing from 47-09.** The
   count of written paths is 23 against a pin of 22; the extra path is `.gitignore`, the threads rule block 47-09 adds.
   47-06 does not touch `install/`. Same owner as item 1.
  status: acknowledged

## Found by 47-08

1. **Prose around the two dispatch tables still calls the other hosts non-spawning.** 47-08 changed only the table
   rows its plan names. Still reading the old way: `agent-factory/packaging/adapters.md` line 18 ("non-spawning host
   CLIs"), the paragraph after the table at lines 42-45 ("no sub-agent spawning, because those hosts cannot spawn"),
   line 54, and the Pi bullet at line 127 ("Pi ships no sub-agents", true of core Pi only); `docs/usage.md` C-28-027
   ("whether the host tool can *spawn* sub-agents or must *load* role files") and C-28-029 ("On the non-spawning host
   CLIs the Orchestrator is a single agent ..."). The two usage.md paragraphs are claim-anchored, so a rewrite moves
   their `docs/audit/28-claim-registry.md` copies in the same commit. Phase 48 (feature docs) or a follow-up plan.

2. **C-28-055's `line:` field is stale.** The registry says `94-96`; the three anchored items sit at lines 98-100 of
   `docs/how-it-works.md`. It was already stale before 47-08 (whose edit moved no line), and `check-claim-anchors` does
   not compare the field. Correct it with the next edit of that entry.
  status: acknowledged

## Resolved by 47-07

- 47-06 item 2 (the stale R3 residual in `agent-factory/packaging/subagent.frontmatter.md`) is resolved: R3 keeps its
  anchor and marker and now records the settled scope and the run-time unknown; its Rule B exemption in
  `install/host-tools-prose.test.ts` is removed (EXEMPTION_COUNT 1 -> 0).
  status: acknowledged

## Found by 47-10

1. **install/README.md describes the OpenCode launch agent's frontmatter as "a `description` and `mode: primary`".**
   Since 47-10 the committed launch agent also carries a `permissions` block (deny `subagent` on every agent, then
   allow it on `grugops-*`). The sentence is now incomplete. Plan 47-12 rewrites the OpenCode section of
   install/README.md and states the spawn restriction (its action step 1), so the fix belongs there.
2. **The `hostAdapters` part of check-banned-claims waives the per-part vacuity floor (`emptyAllowed`).** Plan 47-14
   commits the host sets (D-27), moves BANNED_CLAIM_SCAN_COUNT by the part's members and should remove the waiver in
   the same commit, so the part is held non-empty from then on.
  status: acknowledged

## Found by 47-12

1. **`install/host-tools-prose.test.ts` TypeScript arm red, pre-existing from 47-10.** Six findings outside the declared
   exemptions: `scripts/check-banned-claims.ts:1234` and `:1792` and `scripts/check-banned-claims.test.ts:4910`
   ([Rule A] "five hosts"), and `scripts/check-foundation-guards.ts:4389`, `scripts/generate-host-entries.ts:148` and
   `scripts/generate-host-entries.test.ts:442` ([Rule B] omits Codex). All six lines came in with plan 47-10's commits;
   47-12 touches none of these files. The fix is a reword of each comment (derive the host list, or name every host),
   or a reasoned exemption row; the TS arm's EXEMPTION_COUNT then moves. Probably with 47-14's census pass.
2. **Codex's sub-agent switch is named two ways.** 47-CONTEXT D-24 says Codex sub-agents are off when `agents.enabled`
   is false; 47-RESEARCH and `install/host-tools.ts` cite the config reference's `features.multi_agent` (default true).
   install/README.md now names both and marks which key turns sub-agents off as `UNKNOWN - verify`. The Codex live
   run (47-16..47-18) should settle it and correct the README sentence.
3. **47-08 item 1 is still open.** 47-12 did not edit `agent-factory/packaging/adapters.md` or `docs/usage.md` (outside
   its file list; usage.md paragraphs are claim-anchored). Their "non-spawning host CLIs" paragraphs still need the
   rewrite 47-08 logged.
4. **The §6 lead in install/README.md still says the tier is picked by sensing the `Agent` tool.** That matches the
   coordinator's tier text in `agent-factory/packaging/subagent.frontmatter.md` ("Degraded — `Agent` is absent"),
   which 47-12 does not own. If the tier vocabulary is widened to "a sub-agent spawn tool", both change together.
  status: acknowledged

## Resolved by 47-12

- 47-10 item 1 (the OpenCode launch agent's frontmatter described as only "a `description` and `mode: primary`") is
  resolved: install/README.md now says "a `description`, `mode: primary` and a `permissions` block", and its new
  OpenCode role sub-agent paragraph states the deny-then-allow `subagent` rules.
  status: acknowledged

## Also red before 47-12 (measured at 47-12's plan_head_before in a scratch worktree; identical after)

- `install/installer-special-files.test.ts` READ_PATHS count pin: 85 -> 86 (a read path added by 47-09 or 47-11).
- `scripts/uat-gate-exit-contract.test.ts`, four cases: `install/host-entries.test.ts:832` spawns `mkfifo` itself
  instead of staging through `stageShapeOrSkip` (47-11), which also moves the measured skip list.
- `scripts/context-io.test.ts` "31-37 WR-36 route 0": the admission hook blocks fail-closed (hook-manifest-driven;
  expected red until 47-14 regenerates the manifest).
  status: acknowledged

## Found by 47-18 (pre-existing, not fixed)

- `npm run check:flip-manifest` exits 1: it reads `.planning/phases/33-live-capture-windows-portability/33-FLIP-MANIFEST.md`,
  which moved to `.planning/milestones/v2.1-phases/` when phase 33 was archived. Measured red at the pre-phase commit
  `f2f44d62` and at 47-18's HEAD (also noted in 47-14-SUMMARY.md). Not caused by phase 47.
- `docs/reference/agents/orchestrator.md` still says each non-Claude host has "no per-role adapter" (generated text from
  before phase 47 gave those hosts a role sub-agent set). Out of 47-18's scope; for the next catalog pass.
  status: acknowledged

## Resolved by 47-20

- 47-08 item 1 (prose around the dispatch tables calling the other hosts non-spawning): fixed by plan 47-20. `docs/usage.md`
  C-28-027, C-28-029 and the start table, and `agent-factory/packaging/adapters.md` lines 18, 42-45, 54 and the Pi
  bullet, now say the Orchestrator spawns from the generated role set with the role switch as the fallback. Commits
  baa5cc48 (C-28-029 and its registry copy) and 469fb40c (C-28-027, the start table and adapters.md).
- 47-08 item 2 (C-28-055's stale `line:` field): now `98-100`.
- 47-18 item 2 (`docs/reference/agents/orchestrator.md` "no per-role adapter"): fixed by plan 47-20; the generator
  cell is rewritten. Commits c980cf4b (RED) and 07119663 (GREEN).
  status: acknowledged

## Found by 47-20 (not fixed, outside the plan's file list)

1. **`agent-factory/packaging/adapters.md` "What grugops writes for Pi" says an install for Pi writes two Pi files.**
   Since plan 47-11 `install --pi` also writes the role sub-agent set under `.pi/agents/`. The paragraph should name
   the role set (and that it needs `pi-subagents`, D-25).
2. **`agent-factory/packaging/subagent.frontmatter.md` R3 note** still says that a host acts on the emitted `model`
   field "is not established until a named human" runs it; review IN-01 lists it. Whether the 2026-12-03 live runs
   observed the per-role model is not in the 47-16 record, so it stays as written until a plan checks that record.
   Resolved by plan 47-27, commit cafa5a59 (review IN-01): the 47-16 record has no per-role model, so R3 now says host
   loading is settled per host by the live runs, and only the run-time honouring of fields stays `UNKNOWN - verify`.
  status: acknowledged

## Checked by 47-27 (2026-12-06)

- `npm run check:flip-manifest` is still red for the same reason as in "Found by 47-18": it exits 1 with "the flip
  manifest does not exist at .../.planning/phases/33-live-capture-windows-portability/33-FLIP-MANIFEST.md", the same
  output at plan 47-19's base `5d61add4` and at 47-27's tree `84b4658d` (both run in a clean worktree). Not caused by
  phase 47.
  status: acknowledged
