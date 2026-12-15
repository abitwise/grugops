---
phase: 47-universal-consultant
reviewed: 2026-12-07T23:42:59Z
depth: standard
files_reviewed: 27
files_reviewed_list:
  - agent-factory/packaging/adapters.md
  - agent-factory/packaging/subagent.frontmatter.md
  - agent-factory/workflows/17-task-claim.md
  - agent-factory/workflows/19-consult.md
  - docs/audit/28-claim-registry.md
  - docs/audit/29-style-dispositions/47-32.md
  - docs/audit/29-style-dispositions/47-34.md
  - docs/how-it-works.md
  - docs/reference/agents/orchestrator.md
  - docs/usage.md
  - install/host-entry-docs.test.ts
  - install/host-tools.js
  - install/host-tools.test.ts
  - install/host-tools.ts
  - install/README.md
  - scripts/claim.js
  - scripts/claim.test.ts
  - scripts/claim.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/generate-catalog.js
  - scripts/generate-catalog.test.ts
  - scripts/generate-catalog.ts
  - scripts/model-dial-consistency.test.ts
  - scripts/runnable-ref/claim.js
  - scripts/runnable-ref/claim-read-sites.test.ts
  - scripts/runnable-ref/claim.test.ts
  - scripts/runnable-ref/claim.ts
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
status: issues_found
---

# Phase 47: Code Review Report (second gap-closure re-review, plans 47-30 to 47-34)

**Reviewed:** 2026-12-07T23:42:59Z
**Depth:** standard
**Files Reviewed:** 27
**Status:** issues_found

## Summary

This is an incremental review of `git diff 287b14a3..HEAD` over the 27 listed files. It covers:

- plan 47-30: the catalog's launch-role sentence now comes from the registry, plus the LIVE-5 census (WR-08);
- plan 47-31: the synthesis gate is keyed on the `consult: synthesis` mark, and its fail-closed scan is scoped (WR-06, WR-07);
- plan 47-32: Antigravity approval guidance;
- plan 47-33: the third Antigravity live run, which passed, written into the registry and the docs;
- plan 47-34: the Workflow 17 and Workflow 19 text for the mark.

New IDs continue after the disposition ledger (WR-08, IN-11), so this report starts at WR-09 and IN-12.

**Committed JS.** These freshness checks pass on HEAD, so every committed `.js` in scope is a faithful build of its source:

- `node scripts/freshness.js`: 106 outputs match a rebuild.
- `runnable-embeds-freshness.js`: the embedded `scripts/runnable-ref/claim.ts` matches a fresh derivation from `scripts/claim.ts`.
- `catalog-freshness.js`: `docs/reference/agents/orchestrator.md` matches a regeneration.
- `adapters-freshness.js` and `host-entries-freshness.js`.

**Tests.** The seven test files in scope pass: 886 tests, run with `TMPDIR` in the session scratchpad.

**Live-run evidence (no-fabrication check).** The registry now holds `verifiedLive: { date: "2026-12-07", hostVersion: "1.5.25" }` for Antigravity CLI. The doc lines say "verified live on 2026-12-07 on Antigravity CLI 1.5.25". Both match the record in `47-16-LIVE-RUNS.md`:

- the human's verbatim reply, `passed 1.5.25 — Olger`;
- the spawn line `Agent(grugops-designer: Designer)`;
- the `note.js read demo-1` output;
- the Orchestrator's own read-only check of the scratch repository.

**Probes** of the compiled `scripts/claim.js` in a scratch queue:

- **WR-06 fix: confirmed.**
  - Two unmarked base-consultant subtasks of one folder no longer hold each other.
  - Two marked synthesis subtasks never hold each other.
  - A routing or single-mode claim is never gated.
  - A bad `consult:` line is refused at exit 2 for every adapter.
- **WR-07 fix: confirmed as recorded.** A file the scan cannot judge is named by its path in its own clause. It holds only a marked synthesis claim. A readable file whose every `ref:` line names another valid folder is passed over. A ref-less file still holds every marked synthesis in the repository. The disposition accepts that, because the file's folder cannot be known.
- **New:** a same-folder sibling with a malformed `consult:` line is still reported as an open lens task (IN-13).

**WR-08 fix: holding.**

- `launchRoleSentence` derives the sentence from `subagents.verifiedLive`.
- The flip test in `generate-catalog.test.ts` proves that the registry value alone drives the sentence.
- Every non-spawn host is now verified, so the generated Orchestrator page correctly uses the spawn sentence for all five hosts.
- LIVE-5 is now vacuous on the real tree (it has no subject hosts), but its mutation case still exercises the scanner.

**Prior open findings, not re-raised:**

- **IN-06** is still open. Workflow 17 step 3 still calls any exit 1 without `lost` a genuine failure. The new `cannot be judged` variant and Workflow 19's "Fix that file, then claim again" widen that gap; IN-14 below covers only the new remedy text.
- **IN-07** is still open. The comments at `scripts/generate-host-entries.ts:143` and `scripts/check-foundation-guards.ts:4396` still say "until plan 47-25", now two runs out of date.
- **IN-08 to IN-11:** the files they cite are unchanged in this range.
- **IN-05:** accepted by a named human.

## Warnings

### WR-09: The install guide's "Degraded" tier, and CLAUDE.md, still say the Antigravity spawn path failed and stays `UNKNOWN - verify`

**File:** `install/README.md:2497-2500`. Outside the listed files, the same text is in `CLAUDE.md:104` and `CLAUDE.md:136`.

**Issue:** Plan 47-33 wrote the passed run into the registry and into most of the docs. One paragraph of the same install guide still reads:

> A named human ran four of these paths live on 2026-12-03 (Codex CLI, OpenCode, GitHub Copilot CLI and Pi), and they passed; the Antigravity CLI run failed, so that path stays `UNKNOWN - verify` (GAP-47-16-AG).

This contradicts four sources:

- the registry (`install/host-tools.ts:404`, `verifiedLive` 2026-12-07 / 1.5.25);
- the same guide at `install/README.md:1171-1173` ("Spawning the role agents was verified live on 2026-12-07 on Antigravity CLI 1.5.25");
- `docs/usage.md:52`;
- `docs/how-it-works.md:99`.

A reader of the "Degraded" tier is told to expect the role switch on Antigravity CLI, and the start table says the opposite.

`CLAUDE.md` carries the same stale claim in two places. Every agent working in this repository loads that file:

- the stack table row (line 104): "`UNKNOWN - verify`: the live run on 2026-12-03 failed, GAP-47-16-AG", and "the sub-agent path failed a live run on 2026-12-03";
- the Stack Patterns bullet (line 136).

**Why no census caught it.** The census guards only one direction:

- LIVE-5 catches a host with no live run whose spawn path is described as working.
- LIVE-4 catches a wrong "verified live on" note.

Nothing catches a host with a live run that is still described as failed or `UNKNOWN - verify`. That is exactly the drift a registry flip creates. So "the registry flip is the only edit" (plan 47-30's design) holds for generated pages but not for hand-written prose.

**Fix:** Rewrite `install/README.md:2498-2500` to match the docs/how-it-works.md wording. For example:

```markdown
A named human ran each of these paths live and they passed: Codex CLI, OpenCode, GitHub Copilot CLI and Pi
on 2026-12-03, and Antigravity CLI (verified live on 2026-12-07 on Antigravity CLI 1.5.25) after its runs on
2026-12-03 and 2026-12-06 failed.
```

Make the same correction to `CLAUDE.md:104` and `:136`. This needs a GSD-tracked edit, because CLAUDE.md is the project's instructions.

Also add the inverse census to `install/host-entry-docs.test.ts`, LIVE-6:

- **Scope:** a markdown unit that names a registry host with `subagents.verifiedLive !== null` together with that host's spawn tool, or the phrase "spawn path" or "run failed".
- **Finding:** the unit pairs that host with `UNKNOWN - verify` or "failed", and does not carry the host's `subagentLiveNote`.
- **Mutation proof:** build it from the registry, as LIVE-5 does.

## Info

### IN-12: Workflow 19 step 13 says the refusal line starts with the lens-task clause, but `claim.js` puts the cannot-judge clause first

**File:** `agent-factory/workflows/19-consult.md:88`; `scripts/claim.ts:330-343`, with the embedded copy at `scripts/runnable-ref/claim.ts:332-345`

**Issue:** Step 13 reads: "While a lens task of the folder is open, `claim.js` refuses that claim at exit 1. Its line starts `refused <task>: lens tasks of <folder> are still open`."

`claimPending` pushes the unjudged clause before the open-lens clause. The comment says it is "placed before the clause that names the open lens tasks", and the test "files it cannot judge and open lens tasks give the cannot-be-judged clause, then the open-lens clause" pins that order. So when a lens task is open and a file cannot be judged, the line starts `refused <task>: pending/x.md cannot be judged (...)`. An Orchestrator that matches the documented prefix does not recognize it.

**Fix:** Say "Its line names `lens tasks of <folder> are still open`" instead of "starts". Alternatively, put the lens clause first in `claimPending` and update the pinned test.

### IN-13: A same-folder sibling with a malformed `consult:` line is reported as an open lens task

**File:** `scripts/claim.ts:456-459` (`siblingFolder`), with the embedded copy at `scripts/runnable-ref/claim.ts:437-440`

**Issue:** `siblingFolder` sets `marked: subtaskConsultMark(text).kind === "marked"`, so a `refused` mark reads as unmarked. Probe in a scratch queue, with `pending/s.md` (`consult: synthesis`) and `pending/s2.md` (`consult: synth`), both of folder `c-1`:

- `claimPending(root, "s", "grugops-consultant")` returns `waiting`, "lens tasks of c-1 are still open: s2 (pending)".
- `claimPending(root, "s2", …)` returns `refused` for every adapter.

The gate stays closed, which is correct (fail-closed). But the line names a broken synthesis file as a lens task, which is the WR-07 mislabel by another route. The Orchestrator waits for a "lens task" that no claim can ever take.

**Fix:** In `siblingFolder`, return `{ kind: "unjudged", why: mark.reason }` when `subtaskConsultMark(text).kind === "refused"`. The file is then named in the cannot-judge clause. Add a test beside the "two marked synthesis subtasks" cases.

### IN-14: "Fix that file, then claim again" gives the Orchestrator no route for a claim record it cannot judge

**File:** `agent-factory/workflows/19-consult.md:88` (step 13, added by plan 47-34); compare `agent-factory/workflows/17-task-claim.md:87` and `:91`

**Issue:** The cannot-judge clause can name `claimed/<task>/claim.md cannot be judged (the claim record cannot be read)`, a symbolic link in `pending/`, or another ticket's ref-less subtask. Step 13, an Orchestrator step, says only "Fix that file, then claim again".

- **Claim record.** `claim.js` writes the claim record. Workflow 17 resolves such a record through the sweep: a tampered record or one with no usable `at` is reclaimed after the TTL. An entry the sweep cannot judge is left for a human (`left` lines, step 3 of the recovery). Editing `claim.md` by hand forges queue state.
- **Ref-less subtask of another ticket.** Fixing it means guessing that ticket's `ref:`.
- **Workflow 17 step 3.** It still says such an exit 1 is a genuine failure to stop on. That is IN-06, still open.

**Fix:** Name the actor and the route in step 13. For example: "A subtask file `claim.js` cannot judge gets its own clause in the `refused` line, `<path> cannot be judged (<why>)`. Stop and name that path so a human fixes it; a `claimed/…/claim.md` path is left to `claim.js sweep` per Workflow 17. Then claim again." Close IN-06 in the same edit.

### IN-15: The install guide still calls the Antigravity `tools` list unproven on a live run, while the same section records two runs that used it

**File:** `install/README.md:1141-1143`

**Issue:** The launch-agent paragraph says: "The live run on 2026-12-03, before the list was added, failed …; whether Antigravity CLI honors the list on a live run is `UNKNOWN - verify`."

Twenty-five lines later the same section records two runs with the list in place:

- the 2026-12-06 rerun ("with the `tools` list in place … `invoke_subagent` started the Designer");
- the 2026-12-07 pass.

In both, the session reported every listed tool, `invoke_subagent` included, which the 2026-12-03 session without the list lacked. What `47-16-LIVE-RUNS.md` keeps unknown is narrower: whether the list *restricts* the tool set, because the session also reported `manage_task`, which the list does not name.

**Fix:** Change the clause to state what was seen and what is still unknown. For example: "with the list in place, the runs on 2026-12-06 and 2026-12-07 had every listed tool, `invoke_subagent` included; whether the list also restricts the session to those tools is `UNKNOWN - verify` (the session also reported `manage_task`)."

---

_Reviewed: 2026-12-07T23:42:59Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
