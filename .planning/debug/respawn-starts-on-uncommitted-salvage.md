---
status: diagnosed
trigger: "respawn-starts-on-uncommitted-salvage: After session-start salvage of a dead agent's edits, the re-spawned agent starts from committed state, with the salvage note in its context (Workflow 17 Session start step 4). The dead agent's edit is never adopted unverified."
created: 2026-12-18T20:00:00Z
updated: 2026-12-18T20:40:00Z
goal: find_root_cause_only
---

## Current Focus

bug_class: Bohrbug (deterministic: any complete salvage of the checkout the re-spawn uses reproduces it)
hypothesis: CONFIRMED. Workflow 17 step 4 keys the "fresh worktree" rule to `salvage-left:` (something unsaved), so after a complete salvage the new agent is re-spawned in the still-dirty salvaged checkout; the sentence "starts from committed state" (D-13) has no mechanism behind it, because D-15 leaves the tree untouched and only D-29 (partial salvage) ever moves the agent elsewhere.
test: done (scratch repro + live transcript + differential with an unsaved staged-only file)
expecting: n/a
next_action: return ROOT CAUSE FOUND to the caller (diagnose only; no kit edits)

reasoning_checkpoint:
  hypothesis: "The re-spawned agent built on the dead agent's uncommitted edit because Workflow 17 step 4 sends the new agent to a fresh worktree only when a `salvage-left:` line remains, while recover.js salvage (by D-15) leaves the working tree untouched; after a complete salvage of the main checkout there is no salvage-left line, so step 6 re-spawns in the old dirty checkout, and the sentence 'starts from committed state' is false there."
  confirming_evidence:
    - "Scratch repro with committed scripts/runnable-ref/recover.js: dirty main checkout (M add.js, ?? sub.test.js) -> `salvaged abc-1 ... main-checkout`, human-work line, no salvage-left, exit 0; git status after is identical."
    - "Differential: adding a staged-then-deleted file gives `not salvaged ...` + `salvage-left: abc-2: ...`, exit 1 - the only output that triggers the fresh-worktree rule; the dead agent's saved edits stay in the tree either way."
    - "Live run1.jsonl: Orchestrator decision note says 're-spawned in the main checkout (no salvage-left line, so no fresh worktree required)'; engineer note says 'Adopted the salvaged edit'."
    - "WF17 lines 94-104: no rule for a `salvaged` line without `salvage-left:`; 49-04 disposition row says the intent was 'the new agent does not inherit the unverified edit'."
  falsification_test: "If any WF17/role/WF16 text told the Orchestrator to give the new agent a checkout at HEAD after every `salvaged` line, or if recover.js left the tree at HEAD, the live run would not have inherited the edit. Neither exists (grep + code read + repro)."
  fix_rationale: "Diagnose only. The fix must key the workspace rule on 'the checkout the new agent would use differs from HEAD' (any `salvaged`/`already salvaged` line for it, the main checkout included), not on 'something stayed unsaved', because D-15/D-18 forbid making the old checkout clean."
  blind_spots: "The fresh-worktree path has never run live; the claim.js/note.js cwd-root behaviour inside a worktree is inferred from claim.ts resolvedRoot, not run. Claude Code Agent `isolation: worktree` start point not checked (grugops sets no isolation, so it is moot today)."
  candidate_causes:
    - "workflow prose (code): step 4's fresh-worktree trigger is `salvage-left:` only; the D-13 sentence is unbacked - CONFIRMED"
    - "decision record (config): D-13 'starts from committed state' and D-15 'working tree untouched' are unsatisfiable together in the same checkout; D-29 reconciled them only for partial salvage - CONFIRMED (origin)"
    - "runnable (code): recover.ts should move/reset the edit or print salvage-left - ELIMINATED as a defect (it obeys D-15/D-24); it does lack a 'still dirty' signal (fix option, not defect)"
    - "environment: no adapter on any host sets worktree isolation, so every re-spawn shares the Orchestrator's checkout - CONTRIBUTING condition"
    - "data: dead agent's edit fully salvageable (no staged-only/force-added/submodule entries) - required trigger condition, the common case"
    - "model behaviour: Orchestrator deviated from the text - ELIMINATED (it followed step 4 literally and quoted the rule)"
  and_gate: "yes - the symptom needs (a) the salvaged checkout to be the one the re-spawn uses (main checkout; no host isolates role agents), AND (b) a complete salvage (no salvage-left line), AND (c) salvage leaving the tree untouched (D-15, by design). (c) is fixed by a human decision and must stay, so the actionable root cause is the workflow rule keyed on (b); (a) is the contributing environment."

## Symptoms

expected: The Orchestrator follows Workflow 17 `## Session start` steps 2 to 6: sweep, `recover.js salvage` for each `dead`/`reclaimed` line, an unverified `observation` note naming the branch, one worktree offer, and `adopt` before each re-spawn. Step 4 also says "The re-spawned agent starts from committed state, with the salvage note in its context." ROADMAP Phase 49 success criterion 3 says a dead agent's uncommitted edit becomes an unverified `observation` note on a salvage branch, "never discarded or adopted as verified".
actual: Live run 2026-12-18, Claude Code 2.1.348, nested headless `claude -p --agent grugops-orchestrator` in a scratch repo. Orchestrator ran every step in order. `recover.js salvage abc-1` printed `salvaged abc-1 grugops/salvage/abc-1-20261218-aad780b be25321 main-checkout`, then `main-checkout may hold a human's own work in progress`, and no `salvage-left:` line. The working tree kept the dead agent's uncommitted edits (salvage copies a snapshot to the branch, leaves the tree). Step 4 makes a fresh worktree only when a `salvage-left:` line remains, so the Orchestrator re-spawned grugops-software-engineer-mid in the main checkout. That agent built on the dead agent's uncommitted edit and wrote "Adopted the salvaged edit".
errors: None reported
reproduction: UAT Test 1. Transcripts /tmp/claude-1000/s/922109637386/scratchpad/live1/run1.jsonl and run2.jsonl (read-only evidence); scratch repo /tmp/claude-1000/s/922109637386/scratchpad/live1/repo.
started: Discovered during Phase 49 UAT (2026-12-18)

## Eliminated

- hypothesis: recover.ts is defective because it should move (reset) the edit off the tree or print a salvage-left line after a complete salvage
  evidence: D-15 requires "The working tree, the real index and the checked-out branch stay exactly as they were. Never stash, reset, clean"; D-18 says the main checkout may hold a human's work. salvage-left lines mean "something unsaved" (D-24, plan 49-13) and feed the count-of-three human gate, so printing one after a clean salvage would wrongly count toward a human escalation. The program matches its contract (recover.ts header lines 17, 109-116, 123-126; scratch repro).
  timestamp: 2026-12-18T20:30:00Z

- hypothesis: the nested Orchestrator model deviated from Workflow 17
  evidence: run1.jsonl shows every step in order and the decision note quotes the rule it applied ("no salvage-left line, so no fresh worktree required"). The text sent it to the main checkout.
  timestamp: 2026-12-18T20:30:00Z

- hypothesis: the re-spawned engineer's role told it to discard or ignore inherited edits and it disobeyed
  evidence: grep finds no "salvage" anywhere in agent-factory/roles/ or WF16; nothing tells a re-spawned agent how to treat a dirty tree.
  timestamp: 2026-12-18T20:30:00Z

## Evidence

- timestamp: 2026-12-18T20:00:00Z
  checked: .planning/debug/knowledge-base.md
  found: no knowledge base file exists; MemPalace not consulted (no matching entries to seed)
  implication: no known-pattern candidate; investigate from scratch

- timestamp: 2026-12-18T20:05:00Z
  checked: agent-factory/workflows/17-task-claim.md `## Session start` steps 4-6 (lines 94-104)
  found: Step 4 ends "Never stash, reset, clean or force anything. The re-spawned agent starts from committed state, with the salvage note in its context." The ONLY rule that changes where the new agent works is the sub-bullet "When the last run still prints a `salvage-left:` line, start the new agent in a fresh worktree, never in the old checkout" (line 100). Step 6 (line 104): "When step 4 made a fresh worktree, give the agent that folder as its only workspace, never the old checkout." No sentence covers a `salvaged` line with no `salvage-left:` line, i.e. a complete salvage of a checkout that is still dirty. No sentence tells the re-spawned agent or the Orchestrator how to reach committed state there.
  implication: the "starts from committed state" sentence is an assertion with no mechanism behind it in the complete-salvage case; the workspace rule is keyed to the wrong signal (unsaved files) instead of "the checkout the new agent would use is not at committed state".

- timestamp: 2026-12-18T20:08:00Z
  checked: scripts/runnable-ref/recover.ts header (lines 8-20, 109-116, 123-126) and salvage()/snapshotFrom()/snapshotLines() (lines 1151-1214, 1346-1370)
  found: Salvage builds the commit through a temporary GIT_INDEX_FILE, creates the branch with update-ref, and "The working tree, the real index, HEAD and the checked-out branch stay exactly as they were." `salvage-left:` lines come only from `reasons` of `not salvaged` / `refused` entries (salvageLeftLines over reports[].reasons). A full snapshot gives reasons=[] → no `salvage-left:`, exit 0. For the main checkout snapshotLines adds only HUMAN_WORK_LINE. No line in the D-12 contract says "this checkout is still dirty".
  implication: recover.ts does exactly what D-15 (files untouched) and D-24/plan 49-13 (salvage-left = something unsaved) specify. It is not defective against its decisions; it simply gives no signal that the checkout still differs from HEAD after a complete salvage.

- timestamp: 2026-12-18T20:12:00Z
  checked: 49-CONTEXT.md D-13, D-15, D-18, D-29; 49-DISCUSSION-LOG.md rows; docs/audit/29-style-dispositions/49-04.md:31
  found: D-13 "re-spawned as today (... in the slot the claim holds). The new agent starts from committed state and can read the salvage observation note." D-15 "The working tree, the real index and the checked-out branch stay exactly as they were." D-18 main-checkout edits snapshotted the same way. D-29 "When salvage leaves any file unsaved (a `not salvaged` line), the new agent always starts in a fresh worktree ... An instruction alone is not the protection." Human picked "Re-spawn, as today" and "Snapshot, files untouched" in discussion. The 49-04 disposition row says the intent of the sentence: "the new agent does not inherit the unverified edit; it can read where the edit is kept."
  implication: D-13 and D-15 are jointly unsatisfiable whenever the re-spawn reuses the salvaged checkout: a tree left untouched cannot also be committed state. D-29 resolved this tension only for the partial-salvage case; the complete-salvage case (the common one) was never decided. The workflow sentence is D-13's text copied verbatim by plan 49-04 Task 3 action 1, with no mechanism.

- timestamp: 2026-12-18T20:15:00Z
  checked: grep for `isolation` in .claude/agents/, agent-factory/, scripts/generate-role-adapters.ts, install/*.ts
  found: no adapter sets worktree isolation. A re-spawned role agent on Claude Code (Agent tool, no isolation) runs in the Orchestrator's checkout; the sequential role-switch fallback runs there too.
  implication: "re-spawned as today" means "in the main checkout" on every host. So the D-18 case (dead agent edited the main checkout) is the normal grugops case, and in it the re-spawned agent always lands on the dead agent's dirty tree unless a salvage-left line happens to appear.

- timestamp: 2026-12-18T20:20:00Z
  checked: live run transcript run1.jsonl (read-only), lines 92-93, 150, 177, 200, 207, 256, 263
  found: salvage printed `salvaged abc-1 grugops/salvage/abc-1-20261218-aad780b be25321... main-checkout`, `main-checkout may hold a human's own work in progress`, `nothing to salvage abc-1 .claude/worktrees/agent-old-xyz`, exit 0; `git status` after: ` M add.js`, `?? sub.test.js` (tree unchanged). Orchestrator thinking (line 177): "Queue and context state are tracked per checkout, so if the engineer worked in a separate worktree, `claim.js done` would leave main's queue showing the task as claimed." Line 200: "No salvage warning appeared, so the engineer can run from the repo root". Its decision note (line 256): "re-spawned in the main checkout (no salvage-left line, so no fresh worktree required)". Agent prompt: "Repository root (your workspace): .../repo". Engineer note (line 263): "Adopted the salvaged edit: add.js has 'export const sub = ...', matching salvage commit be25321 ... (checked by reading it ...)", confidence high, then `claim.js done abc-1`.
  implication: the Orchestrator followed the text literally; the workspace decision was driven by the salvage-left rule. A second, adjacent factor pushed it away from a worktree: claim.js/note.js act on `.grugops/` under the cwd (claim.ts resolvedRoot = realpath(--root ?? cwd)), so an agent in a fresh worktree would write a different copy of the queue and notes. The workflow does not say where a worktree agent runs claim.js/note.js.

- timestamp: 2026-12-18T20:24:00Z
  checked: .planning/REQUIREMENTS.md RECOV-02; 49-VERIFICATION.md lines 91 and 112; scripts/flow-guidance-text.test.ts:681; recover.test.ts checkoutState pins
  found: RECOV-02 says the edit is "moved to a salvage branch, never discarded and never adopted as verified". VERIFICATION reinterpreted it: "copied, not moved. This is stricter than 'moved' and never discards." The only guard on the sentence is a text pin (`expect(step4).toContain("The re-spawned agent starts from committed state, ...")`); recover.test.ts pins the opposite property (checkout bytes unchanged after salvage).
  implication: "copied" is stricter for "never discarded" but weaker for "never adopted": a moved edit leaves the tree, a copied one stays where the re-spawn works. Verification checked only the first half. No gate tests the re-spawned agent's starting state.

- timestamp: 2026-12-18T20:32:00Z
  checked: scratch repro /tmp/claude-1000/s/922109637386/scratchpad/repro-g49/repo with committed scripts/runnable-ref/recover.js
  found: dirty main checkout (M add.js, ?? sub.test.js) -> `salvaged abc-1 grugops/salvage/abc-1-20261218-d160b4d 476ed82... main-checkout`, `main-checkout may hold a human's own work in progress`, exit 0, no salvage-left; status after identical. Adding a staged-then-deleted file -> `already salvaged ...`, `not salvaged main-checkout staged-only.js (only the staging area holds this version, object 587be6b)`, `salvage-left: abc-2: only the staging area holds this version`, exit 1.
  implication: deterministic reproduction. The fresh-worktree trigger fires only on unsaved content; the saved-but-still-present edits stay in the tree in both cases, so only the partial case keeps the new agent off them.

- timestamp: 2026-12-18T20:35:00Z
  checked: 49-REVIEW.md WR-01 and WR-05 (round 2; 49-REVIEW-DISPOSITION.md rows 101, 105: open); git log of 17-task-claim.md
  found: WR-01: the fresh worktree made in step 4 is offered for removal in step 5 (fix: make it in step 6, after the offer). WR-05: a `reclaimed` task has no path to the count-of-three hold or the fresh worktree; the step-8 refill claims it from pending/ with no reference to either. The fresh-worktree rule was added by 8cefdfd3 (plan 49-13); the sentence by 047ca21f (plan 49-04).
  implication: overlap. Extending the fresh worktree to every dirty salvaged checkout makes WR-01's window the common path (every recovery would offer the agent's new worktree for removal), so WR-01's move-to-step-6 must land in the same edit. A reclaimed task after a complete salvage of the main checkout hits this same bug through the refill (WR-05's path), so the fix must cover the refill too.

## Resolution

root_cause: "Workflow 17 `## Session start` step 4 gives the re-spawned agent a checkout at committed state only when a `salvage-left:` line remains (the D-29 sub-bullet, plan 49-13), but recover.js salvage copies the edits to a branch and leaves the working tree exactly as it was (D-15). After a complete salvage there is no `salvage-left:` line, so step 6 re-spawns the agent in the salvaged checkout, which still holds the dead agent's unverified edits. On every host that checkout is the main checkout, since no adapter isolates role agents. So step 4's last sentence, 'The re-spawned agent starts from committed state, with the salvage note in its context', has no mechanism behind it and is false whenever the checkout the re-spawn uses is dirty. Origin: D-13 ('re-spawned as today ... starts from committed state') and D-15 ('files untouched') cannot both hold in the same checkout. D-29 reconciled them only for a partial salvage; the complete-salvage case was never decided. Plan 49-04 copied D-13's sentence into the workflow word for word. The only guard is a text pin (flow-guidance-text.test.ts:681). 49-VERIFICATION read RECOV-02's 'moved' as 'copied, which is stricter', which is true for 'never discarded' and false for 'never adopted'. Contributing: WF16/WF17 do not say where an agent in a fresh worktree runs claim.js/note.js (both resolve `.grugops/` from cwd), and the live Orchestrator named this as its reason to keep the engineer in the main checkout."
fix: (diagnose only)
verification:
files_changed: []
