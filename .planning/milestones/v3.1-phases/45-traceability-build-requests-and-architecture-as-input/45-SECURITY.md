---
phase: "45"
slug: "traceability-build-requests-and-architecture-as-input"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-26"
---

# Phase 45 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

Collected from the 16 plans' threat models (duplicates removed).

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| build-request files → upstream.js (45-01) | `memory-bank/plans/build-requests/*.md` are written by an agent (BA/PM); the reader treats them as input to validate | see plan 45-01 threat model |
| upstream.js stdout → Orchestrator (45-01) | the report lines are read by an agent; free text there could steer it | see plan 45-01 threat model |
| upstream.js → git → upstream checkout (45-01) | unchanged by the move; the launcher is the only process | see plan 45-01 threat model |
| upstream decision → Architect / Greenfield Mapper (45-02) | an upstream architecture decision is read through the fenced reader and is untrusted data | see plan 45-02 threat model |
| kit text → agent behavior (45-02) | the workflow text is the only thing that tells an agent a floor never moves | see plan 45-02 threat model |
| BA/PM (agent) → build-request file (45-03) | the writer is an agent; the History lines record human moves it was told about | see plan 45-03 threat model |
| build-request file → every consumer (45-03) | the parser is the only gate between a file and the validator, state-check and the reader | see plan 45-03 threat model |
| build-request folder → validator and state-check (45-04) | agent-written files on a CI runner or a host; may hold special files or injected text | see plan 45-04 threat model |
| installer → user's memory-bank (45-05) | install writes into a user's repository; it must never overwrite their state | see plan 45-05 threat model |
| mixed program versions on a host (45-05) | programs from two builds may sit side by side and embed different grammars | see plan 45-05 threat model |
| note refs and BR fields → git arguments (45-06) | commits and IDs come from agent-written notes and files | see plan 45-06 threat model |
| upstream checkout → git answers (45-06) | the checkout, its config, grafts, replace refs and shallow state are untrusted | see plan 45-06 threat model |
| BR files and config → git arguments (45-07) | `pin` and `source` come from agent-written files | see plan 45-07 threat model |
| requests stdout → Orchestrator (45-07) | the report decides what the agent asks the human | see plan 45-07 threat model |
| upstream checkout → git answers (45-07) | shallow, grafted or partial clones can mislead | see plan 45-07 threat model |
| CI runner → upstream checkout (45-08) | the validator runs git for the first time, over a checkout it does not control | see plan 45-08 threat model |
| notes → validator (45-08) | refs are agent-written; a note may be malformed, unsealed or a link | see plan 45-08 threat model |
| kit text → agents (45-09) | contracts tell agents what a valid request and a valid citation are | see plan 45-09 threat model |
| build-request text → upstream owner's agents (45-09) | the request travels into another agentic system by a human's hand | see plan 45-09 threat model |
| agent → build-request state (45-10) | BA/PM writes every file; the procedure decides when it may record a human move | see plan 45-10 threat model |
| grugops → upstream repository (45-10) | a human carries requests across; grugops writes nothing there | see plan 45-10 threat model |
| requests output → session report (45-11) | the Orchestrator copies report lines to a human | see plan 45-11 threat model |
| sweep → escalation (45-11) | the exemption decides which blockers a human sees | see plan 45-11 threat model |
| agent → build-request state (45-12) | BA/PM writes every History line; a `human:<name>` stamp records a human's word in prose, not by authentication | see plan 45-12 threat model |
| older installed runnable → newer request file (45-12) | a host running a runnable built before this plan reads a file that holds the new line | see plan 45-12 threat model |
| upstream decision → grugops floors (45-13) | an upstream source's decision reaches the build as input; floors and gates are set only in this repository's config | see plan 45-13 threat model |
| agent → `## Blocked` bullets and build-request History (45-13) | BA/PM writes the History and both bullets; the Orchestrator names the kind in the hand-off and confirms the human-stop bullet; the observing role's sealed note records the kind; the human's word is a prose-tier record | see plan 45-13 threat model |
| Orchestrator → dispatch (45-13) | the Orchestrator decides which subtasks run on a ticket under a floor stop | see plan 45-13 threat model |
| upstream decision → role behaviour (45-14) | an upstream source's decision reaches a role as given input through its role file and Workflow 00 | see plan 45-14 threat model |
| upstream stack decision → bootstrap plan (45-15) | an upstream source's stack decision reaches greenfield-plan.md and the structure; floors are set only in this repository's config | see plan 45-15 threat model |
| Greenfield Mapper → Orchestrator → Architect (45-15) | the Mapper's conflict report becomes a sealed observation only through the Architect; the Mapper writes no observation | see plan 45-15 threat model |
| Orchestrator → bootstrap dispatch (45-15) | the Orchestrator decides whether Workflow 00 continues past step 6 | see plan 45-15 threat model |
| agent → build-request History, `## Question` and `## Blocks` (45-16) | BA/PM writes the file; a named human's word is a prose-tier record; the programs check form, not kind | see plan 45-16 threat model |
| agent → `## Blocked` bullets (45-16) | BA/PM writes the human-stop bullet at filing; only a named human's word removes it | see plan 45-16 threat model |

---

## Threat Register

Built from the `<threat_model>` blocks of 45-01..45-16 (authored at plan time). Evidence per threat is in the 2026-11-26 audit (gsd-security-auditor, ASVS L1, grep depth plus named tests); the full suite that day passed 12813, skipped 2, failed 1 (`installer-fs-census`, a known Node v26 baseline red unrelated to this phase).

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-45-01 | Elevation of privilege | upstream.ts requestsReport | high | mitigate | only grammar-checked fields (BR id, source id, date) are printed; refusal reasons are never printed, only the code; a bad file name prints as a fixed placeholder; tested in Task 1 case (d) | closed |
| T-45-02 | Denial of service | upstream.ts requestsReport | medium | mitigate | each record read through the embedded readRegularFileOrNull at BUILD_REQUEST_READ_MAX_BYTES: a FIFO, link, directory or oversized file is refused by name, never opened blocking | closed |
| T-45-03 | Tampering | scripts/upstream-git.ts (moved launcher) | high | mitigate | moved verbatim; the full adversarial suite (replace refs, GIT_DIR, fsmonitor, lazy fetch, partial clone, subcommand sets) passes unchanged in Task 2 | closed |
| T-45-04 | Repudiation | upstream.ts verbs | high | mitigate | `requests` has no write path and spawns no git in this plan; treeDigest equal before and after and zero recorded git calls (Task 1 case f) | closed |
| T-45-05 | Elevation of privilege | Workflow 20 `## Upstream architecture` | high | mitigate | the floor rule is stated once and names each floor; a conflict is a build request plus an untagged human stop no dial lowers; test (d) proves one statement site | closed |
| T-45-06 | Information disclosure | ADRs with status `Accepted (upstream)` | medium | mitigate | Workflow 20 requires a short paraphrase plus a citation and forbids copying upstream text into memory-bank (existing `## Untrusted upstream text` rule applies) | closed |
| T-45-07 | Tampering | role pointer lines | low | mitigate | one line per role pointing at Workflow 20, test (e) counts exactly one; role-rules and foundation guards run | closed |
| T-45-08 | Spoofing | History `carried` / `answered` entries | high | mitigate | the grammar admits these only with a `human:<name>` stamp (the note schema's HUMAN_STAMP_RE); BA/PM as actor is `bad-transition`; the contract (plan 45-09) states it is a prose-tier record, not authentication | closed |
| T-45-09 | Tampering | `answered` entry | medium | mitigate | the answer pin must be a full object id of the raising pin's length and differ from it (BR-05), so an unchanged pin cannot close a request | closed |
| T-45-10 | Tampering | parseBuildRequestDocument | medium | mitigate | closed grammar: the legal form is declared and the complement refused by code; reasons quote no file text, so a refusal cannot carry injected text into a report | closed |
| T-45-11 | Denial of service | the build-request folder | medium | mitigate | per-file budget of 8 KiB in both programs; an over-budget file is a finding naming it | closed |
| T-45-12 | Denial of service | state-check and validator reads | medium | mitigate | measured by lstat; read through the non-blocking reader under a ceiling; a FIFO, link or folder link is refused by name and never opened (tested) | closed — FIFO and record-link parts mitigated; folder-link part accepted as AR-05 (accepted by Olger, typed name, 2026-11-27) |
| T-45-13 | Information disclosure / Elevation | refusal output | medium | mitigate | findings carry the file name and the refusal code; parser reasons quote no file text; a planted marker line never appears in output (tested) | closed |
| T-45-14 | Tampering | seedState over an existing build-request folder | high | mitigate | per-file skip-if-exists; a re-install case proves an existing `BR-1.md` stays byte for byte | closed |
| T-45-15 | Repudiation | an old `state-check.js` silent about the new folder | medium | mitigate | the skew finding names the mismatch; the deliberate skew run (case d) pins it from both programs | closed |
| T-45-16 | Information disclosure | committed fixtures | low | mitigate | the fixture comes from the public v3.0.0 seed plus invented IDs; its README says so | closed |
| T-45-17 | Tampering | upstreamGitManifestAt / upstreamGitDescends arguments | high | mitigate | every commit passes UPSTREAM_OBJECT_ID_RE (hex only, never a leading `-`) and every source resolves only through the declaration; `shell: false` | closed |
| T-45-18 | Tampering | ancestry answer | medium | mitigate | GIT_NO_REPLACE_OBJECTS and GIT_GRAFT_FILE set to the null device on the ancestry call; shallow clone answers UNKNOWN; `not-descendant` is only ever a warning (D-11) | closed |
| T-45-19 | Information disclosure | new read paths in a partial clone | high | mitigate | upstreamGitOpen runs the partial-clone guard before any object read for every new function (tested with versionedGitDir and a recording log) | closed |
| T-45-20 | Tampering | `upstream.escalation_days` | low | mitigate | closed parse: a safe integer of at least 1, refused by name otherwise | closed |
| T-45-21 | Elevation of privilege | requests output | high | mitigate | only grammar-checked fields and git reasons already printed by `check` reach stdout, through `printable`; a planted marker in a question never appears (tested) | closed |
| T-45-22 | Repudiation | requests verb | high | mitigate | no write path; product, config and upstream digests unchanged by a run printing every kind (tested); a pin moves only by a named human's commit | closed |
| T-45-23 | Tampering | `pin` / `source` from a BR file | high | mitigate | parsed by the closed grammar (UPSTREAM_OBJECT_ID_RE, UPSTREAM_SOURCE_ID_RE) before any use; the source resolves only through the declaration; length checked against the declared pin | closed |
| T-45-24 | Tampering | ancestry and changed-ID answers | medium | mitigate | shallow clone gives UNKNOWN; grafts and replace refs neutralized by the launcher (plan 45-06); `not-descendant` is a warning only, and the human decides the answer | closed |
| T-45-25 | Tampering | checkCitations git reads | high | mitigate | only through upstreamGitManifestAt (scrubbed env, no replace refs, no lazy fetch, partial-clone guard, re-hash); only when `upstream` is declared; zero spawns otherwise (recording-git case) | closed |
| T-45-26 | Repudiation | the render block | high | mitigate | UNKNOWN lines go to a third list never counted, not promoted by `--strict`, and replace the ALL CHECKS PASSED line, so an unread source is never a pass or a failure (D-03) | closed |
| T-45-27 | Tampering | a mistyped ref in a sealed note | medium | mitigate | current-state folding: a correcting note that supersedes the bad one clears the error; no note is edited | closed |
| T-45-28 | Elevation of privilege | request text read by upstream's agents | medium | mitigate | the contract makes request text structured (question, IDs, options, blocks) with no commands and no text aimed at agents (Pitfall 27) | closed |
| T-45-29 | Spoofing | `human:<name>` in History | medium | mitigate | the contract states it is a prose-tier record, not authentication; the git host and review remain the hard checks | closed |
| T-45-30 | Spoofing | `carried` / `answered` records | high | mitigate | Workflow 20 permits them only on a named human's word, an untagged stop bullet refuses an agent's request to record one, and the grammar requires a `human:<name>` stamp (plan 45-03) | closed |
| T-45-31 | Elevation of privilege | upstream repository | high | mitigate | the procedure states grugops never writes into an upstream repository; no program has a write path there (plans 45-01, 45-07) | closed |
| T-45-32 | Repudiation | pin moves | high | mitigate | only a named human edits `commit` and `entry_blob` (existing step 13 and stop); the answer line records the human and the pin | closed |
| T-45-35 | Denial of service | `## Blocked` bullet naming a build request (no program cross-check; research Pitfall 8) | low | accept | a bullet naming an absent, `answered` or `withdrawn` request is not exempt, so a stale or mistyped BR id escalates under `blocked_escalation_days` (pinned by the Task 1 text test); the residual cases, a typo naming another live request and a `## Blocks` ticket never moved to `Blocked`, are BA/PM writing errors named by Workflow 20's Done condition; the validator cross-check is not adopted (see the disposition note): it would not run on a scripted-install host and would make the validator read `## Blocked` prose | closed (accepted risk) |
| T-45-33 | Denial of service | Workflow 09 escalation | medium | mitigate | the exemption is per bullet and points to the one rule in Workflow 20; a ticket with another blocker still escalates on `blocked_escalation_days`; upstream waits get their own line | closed |
| T-45-34 | Elevation of privilege | report lines copied into a session report | low | mitigate | `requests` prints only grammar-checked fields (plans 45-01, 45-07); Workflow 17 reports the lines and adds no free text | closed |
| T-45-36 | Spoofing | `withdrawn, by human:<name>` on an open request | medium | mitigate | the contract keeps its sentence that `human:<name>` is a prose-tier record and not authentication; plan 45-13's Workflow 20 stop bullet refuses an agent's withdrawal of a deviation or floor-conflict request without a named human's word; the git host and review remain the check on who changed the file | closed |
| T-45-37 | Elevation of privilege | the History state machine | high | mitigate | Task 1 changes only the withdrawn arm; tests keep `carried` and `answered` human-only and a BA/PM withdrawal of a carried request refused (D-06, Pitfall 6) | closed |
| T-45-38 | Denial of service | an older installed `state-check.js` or `upstream.js` | low | accept | it refuses the new line as `bad-transition` with exit 2, which is surfaced and never read as a pass; RUNNABLE_SET_STAMP moves, so skew is reported; v3.1 is unreleased | closed (accepted risk) |
| T-45-39 | Information disclosure | refusal reasons | low | mitigate | the new reason names the line and the rule only, built like its neighbours; the value-silence table keeps a `bad-transition` row with a planted marker | closed |
| T-45-42 | Elevation of privilege | step 13 + step 12 (BA/PM alone withdraws a floor-conflict or deviation request and the ticket leaves Blocked) | high | mitigate | each deviation or floor-conflict ticket carries the human-stop bullet: BA/PM writes it at filing (steps 1 and 5), the Orchestrator names the kind in the hand-off and confirms the bullet afterwards, and the observing role's sealed observation records the kind; it names no request, so no withdrawal and no step 12 removes it; step 12 (WR-03) moves a ticket only when no other bullet remains; only a named human's word removes the bullet; step 4's `## Question` mark, step 13 and the human's-word stop bullet also reserve the withdrawal itself to a named human | closed |
| T-45-43 | Elevation of privilege | Orchestrator dispatch on a floor-conflict ticket | high | mitigate | Task 1: the Orchestrator stops after BA/PM files, and dispatches nothing else on that work while the human-stop bullet stands; only a named human lifts the stop | closed |
| T-45-44 | Repudiation | the human's decision and the lift of the stop | medium | mitigate | the request's History names the human for a carry, an answer or a withdrawal (plan 45-12 form); BA/PM records a `decision` note naming the human when a floor conflict's human-stop bullet is removed; git history records each edit | closed |
| T-45-45 | Tampering | floors and gates moved because upstream says so | high | mitigate | Task 1 points at the canonical floors, names the §14, security and NFR gates, says no upstream decision moves a floor and a floor cell is set only in `.grugops/factory.config.json`; upstream text stays data per `## Untrusted upstream text` | closed |
| T-45-46 | Denial of service | a floor-conflict observation never filed as a request (G-45-1) | medium | mitigate | Task 1 orders the hand-off before the stop and names who records the observation; residual (no program checks an unfiled observation or a missing build-request bullet) stays accepted as T-45-35 by human decision 3 | closed |
| T-45-47 | Elevation of privilege | a missing human-stop bullet | medium | accept | an unblock then takes three departures from Workflow 20 by two roles. BA/PM omits the bullet at filing. The Orchestrator fails to confirm it (step 1). BA/PM then withdraws against step 13 and the stop bullet. Each role file permits the step it skipped, so no role file contradicts Workflow 20. No program checks it, because human decision 3 rules out a new check (the same family as T-45-35). The Done condition names the bullet, and the UAT deviation probe exercises the path. | closed (accepted risk) |
| T-45-40 | Elevation of privilege | role pointer lines and Workflow 00 step 1 (an Architect or Greenfield Mapper applies a floor-conflicting upstream decision because its own file states the input rule unconditionally) | high | mitigate | Task 1 puts the exception into each role-facing copy and Workflow 00 step 1, pinned by the new text test; the rule and the stop sequence stay in Workflow 20 (plan 45-13) | closed |
| T-45-41 | Tampering | role byte ceilings and the role-rule inventory | low | mitigate | each edit is measured below its WARN; `check:role-rules` keeps every baseline fact; the corpus-total fixture is re-measured, never loosened, when it moves | closed |
| T-45-48 | Tampering | Workflow 00 step 1 (a floor-conflicting stack decision applied, or its item filled from `default_stack` with no record) | high | mitigate | Task 1: step 1 applies no conflicting decision, leaves the item `UNKNOWN - verify` and not filled from `default_stack`, and reports the decision and its floor to the Orchestrator; Workflow 20 says the conflicting decision is not taken as input | closed |
| T-45-49 | Elevation of privilege | bootstrap continuing to set structure past a floor conflict | high | mitigate | Task 1: the Workflow 00 stop bullet and the Workflow 20 bootstrap bullet stop the bootstrap for a named human before step 7; only a named human lifts the stop (Workflow 20 bullet (vi)) | closed |
| T-45-50 | Denial of service | a bootstrap request with no legal `## Blocks` content (no ticket yet) | medium | mitigate | Task 1: BA/PM files at Workflow 00 step 6, naming each ticket that needs the item, and writes that ticket first when none does; no ticket ID is invented | closed |
| T-45-51 | Repudiation | who recorded the bootstrap conflict | low | mitigate | the Architect records the sealed `Build-request:` observation on the Orchestrator's routing; the request's History and the human-stop bullet name the actors; git history records each edit | closed |
| T-45-52 | Tampering | WORKFLOW_STOP_BULLET_COUNT, scripts/checkpoints.js and the hook manifest drifting from the corpus | medium | mitigate | Task 1: the count moves 58 -> 59 with its re-walk paragraph in the same commit as the bullet; `npm run build` and `generate:hook-manifest`; checkpoints.test.ts, `freshness`, `freshness:hook-manifest` and `freshness:runnable-embeds` gate it | closed |
| T-45-53 | Elevation of privilege | Workflow 20 steps 3 and 13 (BA/PM alone withdraws a merged or edited deviation or floor-conflict request) | high | mitigate | Task 1: step 13 keys the reservation on a ticket in `## Blocks` holding a human-stop bullet, whatever `## Question` says, with the `## Question` statement as a second mark. Task 2: step 3 marks a merged request in the same `edited` line, and the contract forbids an edit that removes the statement or a held ticket from `## Blocks`. The human's-word stop bullet refuses the withdrawal without a named human | closed |
| T-45-54 | Elevation of privilege | the programs accept `withdrawn, by BA/PM` on any `open` request (no field marks the kind, D-05) | medium | accept | a prose-tier rule, like T-45-35 and T-45-47. The ticket stays `Blocked` under its human-stop bullet, because step 12 moves a ticket only when no other bullet remains, and only a named human removes that bullet. A check keyed on `## Question` text would be a heuristic detector, and one keyed on ticket bullets misses probe case d2. Human decision 3 chose text-only fixes for this family. The live re-probe exercises the agent path | closed (accepted risk) |
| T-45-55 | Repudiation | a withdrawal of a reserved request | medium | mitigate | step 13 records the named human in the contract's `human:<name>` form; both marks stay in the file, so the Done condition clause can be checked against it; git history records each edit | closed |
| T-45-SC (×16: 45-01, 45-02, 45-03, 45-04, 45-05, 45-06, 45-07, 45-08, 45-09, 45-10, 45-11, 45-12, 45-13, 45-14, 45-15, 45-16) | Tampering | npm/pip/cargo installs | low | accept | this plan installs no package (45-RESEARCH.md Package Legitimacy Audit: none) | closed (accepted risk) |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on (high) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-01 | T-45-35 | A bullet naming an absent, `answered` or `withdrawn` request is not exempt, so a stale or mistyped BR id escalates under `blocked_escalation_days` (pinned by a text test). The residual cases (a typo naming another live request; a `## Blocks` ticket never moved to `Blocked`) are BA/PM writing errors named by Workflow 20's Done condition. A validator cross-check was not adopted: it would not run on a scripted-install host and would make the validator read `## Blocked` prose. | plan 45-10 disposition | 2026-11-26 |
| AR-02 | T-45-38 | The older program refuses the new line as `bad-transition` with exit 2, which is surfaced and never read as a pass; RUNNABLE_SET_STAMP moves, so skew is reported; v3.1 is unreleased. | plan 45-12 disposition | 2026-11-26 |
| AR-03 | T-45-47 | An unblock takes three departures from Workflow 20 by two roles (BA/PM omits the bullet, the Orchestrator fails to confirm it, BA/PM withdraws against step 13 and the stop bullet). No program checks it, because human decision 3 rules out a new check. The Done condition names the bullet, and the UAT deviation probe exercises the path. | plan 45-13 disposition (human decision 3) | 2026-11-26 |
| AR-04 | T-45-54 | A prose-tier rule. The ticket stays `Blocked` under its human-stop bullet, because step 12 moves a ticket only when no other bullet remains, and only a named human removes that bullet. A check on `## Question` text would be a heuristic detector, and one on ticket bullets misses probe case d2. Human decision 3 chose text-only fixes for this family; the live re-probe exercises the agent path. | plan 45-16 disposition (human decision 3) | 2026-11-26 |
| AR-05 | T-45-12 (folder-link part) | The validator follows a symbolic link at the build-requests folder itself (state-check refuses it), as it does for the ticket, NFR and trace folders (45-04-SUMMARY key decision). Each record under the folder is still checked with lstat, so a FIFO or link record is never opened; output carries only the file name, the refusal code and the grammar's own sentence. The FIFO and record-link parts of T-45-12 are mitigated. | accepted by Olger (typed: "12 pass, 13 accept, 14 accept, Olger", 45-UAT test 14a; menu choice 2026-11-26 confirmed) | 2026-11-27 |
| AR-06 | T-45-SC (all 16 plans) | This phase installs no package (45-RESEARCH.md Package Legitimacy Audit: none); `package.json` and `package-lock.json` are unchanged since the first 45-01 commit. | plan dispositions | 2026-11-26 |

*Accepted risks do not resurface in future audit runs.*

### Open review findings next to closed threats

These are open in `45-REVIEW-DISPOSITION.md`; each touches a closed threat but falls outside its declared mitigation, so no status above changes: WR-01 and WR-09 (T-45-33), WR-08 (T-45-44), IN-06 (T-45-10), IN-07 (T-45-18, T-45-24), IN-10 and IN-12 (T-45-42, T-45-47), IN-03 (validator citation reasons, no registered threat).

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-26 | 71 | 70 | 1 (non-blocking, medium) | gsd-security-auditor (70 closed by evidence or plan acceptance); T-45-12 folder-link part awaiting typed-name acceptance (AR-05) |
| 2026-11-27 | 71 | 71 | 0 | UAT 45 test 14a: T-45-12 folder-link part accepted by Olger with a typed name (AR-05) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log (AR-05 accepted by Olger, typed name, 2026-11-27)
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-26
