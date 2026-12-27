# Phase 28 — Claim Registry (AUDIT-03)

Every public claim in `README.md`, `AGENTS.md`, `agent-factory/README.md` and
`agent-factory/writing-profile.md`, given an id, mapped to the safety floor whose lowering would
falsify it, and measured against a named mechanism.

**42 rows as committed by plan 29-02** — 38 from Phase 28, plus C-28-039..C-28-042, the writing
profile's own four falsifiable claims about what it achieves. The id band is unchanged on purpose:
a second registry is the defect D-15 refused, and a document that asserts what it achieves is
exactly the class this registry exists to hold, whichever phase authored it.

**Annotation, plan 29.1-06 — the derived current count, ADDED rather than substituted.** The dated
sentence above is a historical statement scoped to plan 29-02 and is left standing. As committed by
this plan the registry carries **47 rows**: the 42 that sentence records, plus `C-28-043`..`C-28-046`
from plan 29-52, plus `C-28-047`, the model dial's cost denial. The number was DERIVED from
`readRegistry().claims.length` at this plan's commit rather than incremented by hand, and
`scripts/audit-model.test.ts` re-derives it on every run against an independently written
unfenced-heading count. This plan also inserted a section into `agent-factory/writing-profile.md`
ABOVE `## Disclaimer and honesty floor`, so the advisory `line` values earlier plans recorded for the
writing-profile rows beneath that heading now name an earlier tree. That is what `line` being
advisory and not asserted means in practice — the gate compares text AT ANCHORS and never a line
number.

**Annotation, plan 43-09 — the derived current count, ADDED rather than substituted.** The two dated
sentences above stand as written. As committed by this plan the registry carries **55 rows**: the 47
the plan 29.1-06 annotation records, plus `C-28-048`..`C-28-055`, the absolutes on the new mechanics
page `docs/how-it-works.md`. The number was DERIVED from `readRegistry().claims.length` at this
plan's commit. `C-28-033` moved to that page byte for byte from `agent-factory/README.md` and kept
its id, so it adds no row. This file's opening sentence names the four documents Phase 28 audited;
the rows now also name the shipped user docs that plan 43-02 joined to the public-docs corpus.

**Annotation, plan 43-09 task 3 — the derived current count after the core-concept page, ADDED
rather than substituted.** The sentence above records 55 rows at the mechanics page's commit. As
committed with `docs/concepts.md` the registry carries **60 rows**: those 55 plus `C-28-056`..`C-28-060`,
the absolutes on the core-concept page. The number was DERIVED from `readRegistry().claims.length`
at that commit.

**Annotation, plan 43-10 — the derived current count after the usage page, ADDED rather than
substituted.** The sentences above stand as written. As committed with the host usage, commands
and prompts moved into `docs/usage.md`, the registry carries **61 rows**: the 60 above plus
`C-28-061`, the command sentence on that page. The number was DERIVED from
`readRegistry().claims.length` at that commit. `C-28-007` and `C-28-027`..`C-28-030` moved to that
page and kept their ids, so they add no row.

**Annotation, plan 43-10 task 3 — the derived current count after the usage page's jobs, ADDED
rather than substituted.** The sentence above records 61 rows at the moves' commit. As committed
with the `## Jobs` section of `docs/usage.md` the registry carries **68 rows**: those 61 plus
`C-28-062`..`C-28-068`, the human step of each job. The number was DERIVED from
`readRegistry().claims.length` at that commit.

**Annotation, plan 43-11 — the derived current count after the README rewrite, ADDED rather than
substituted.** The sentences above stand as written. As committed with the new README opening the
registry carries **70 rows**: the 68 above plus `C-28-069` (the tagline) and `C-28-070` (the story).
The number was DERIVED from `readRegistry().claims.length` at that commit. `C-28-002` and `C-28-003`
are now `status: retired` (D-25): their rows and ids stay, so they add and remove no row.
Plan 43-11 task 2 then retired `C-28-008` and moved `C-28-001` to `docs/concepts.md` with its id:
the count stays **70 rows**.

**Annotation, plan 43-12 — the derived current count after the FAQ rewrite, ADDED rather than
substituted.** The sentences above stand as written. As committed with the rewritten `docs/faq.md`
the registry carries **72 rows**: the 70 above plus `C-28-071` (how grugops differs) and `C-28-072`
(the enterprise answer, which names the git host as the hard floor). The number was DERIVED from
`readRegistry().claims.length` at that commit.

**Annotation, plan 43-12 task 3 — the derived current count after the reader review, ADDED rather
than substituted.** The sentence above records 72 rows at the FAQ's commit. As committed with the
reader review the registry carries **74 rows**: those 72 plus `C-28-073` and `C-28-074`, two
paragraphs of `docs/usage.md` that moved from README.md unanchored and carry absolutes. The number was
DERIVED from `readRegistry().claims.length` at that commit.

**Annotation, plan 43.1-08 — the derived current count after docs/skills.md and install/README.md
joined, ADDED rather than substituted.** The sentences above stand as written. As committed by plan
43.1-08 (phase 43.1 decision D-06, reader-review finding F-10) the registry carries **90 rows**: the 74
above plus `C-28-075`..`C-28-086`, every absolute paragraph of `docs/skills.md`, and
`C-28-087`..`C-28-090`, four bounded regions of `install/README.md`. None of the sixteen is
`kind: safety`. The number was DERIVED from `readRegistry().claims.length` at this plan's commit.

**Annotation, plan 46-09 — the derived current count after the npx Quickstart, ADDED rather than
substituted.** The sentences above stand as written. As committed by plan 46-09 (phase 46 decisions
D-17, D-19 and D-20) the registry carries **92 rows**: the 90 above plus `C-28-091` (the Claude Code
plugin as a second path) and `C-28-092` (the Upgrading step that names `install --migrate`). Neither
is `kind: safety`. The number was DERIVED from `readRegistry().claims.length` at this plan's commit.

**Annotation, plan 48-01 — the derived current count after docs/upstream-sources.md, ADDED rather than
substituted.** The sentences above stand as written. As committed by plan 48-01 (phase 48 decisions
D-01 and D-08, DOC-02) the registry carries **100 rows**: the 92 above plus `C-28-093`..`C-28-100`,
every absolute region of docs/upstream-sources.md. None is `kind: safety`. The number was DERIVED from
`readRegistry().claims.length` at this plan's commit.

**Annotation, plan 48-02 — the derived current count after docs/consultant.md, ADDED rather than
substituted.** The sentences above stand as written. As committed by plan 48-02 (phase 48 decisions
D-01, D-06, D-07 and D-08, DOC-02) the registry carries **111 rows**: the 100 above plus
`C-28-101`..`C-28-111`, every absolute region of docs/consultant.md. None is `kind: safety`. The number
was DERIVED from `readRegistry().claims.length` at this plan's commit.

**Annotation, plan 48-03 — the derived current count after the link lines, ADDED rather than
substituted.** The sentences above stand as written. As committed by plan 48-03 (phase 48 decisions
D-01, D-02, D-03, D-08 and D-11, DOC-02 and DOC-03) the registry carries **113 rows**: the 111 above plus
`C-28-112`, the README 3.0.x upgrade line (`kind: install`), and `C-28-113`, the new absolute on
docs/how-it-works.md, the paragraph that discloses residual R-14 (`kind: architecture`). The link lines
on the other pages carry no absolute and need no row. None is `kind: safety`. The number was DERIVED
from `readRegistry().claims.length` at this plan's commit.

**This is a MAPPING, not a list (D-13).** The question a row answers is not *what is a claim* but
*which public sentences become false if floor F is lowered* — the join Phase 30's AUTO-01 closed
checkpoint set consumes. Phase 30's claim-dropping filters to `kind: safety`; the `architecture` and
`install` rows are here so those claims cannot drift back unnoticed (D-15 — one registry,
kind-tagged, never a second one).

Parsed by `readRegistry()` in `scripts/audit-model.ts` — the one parse authority for both of this
phase's `docs/audit/` artifacts. Enforced by `scripts/check-claim-anchors.js`.

## How to read a row

| Field | Meaning |
|---|---|
| `file` | The public document carrying the claim. |
| `line` | **Advisory, not asserted.** See § *Why `line` is recorded and not checked*. |
| `kind` | `safety` \| `architecture` \| `install`. |
| `depends_on` | The safety floor(s) whose LOWERING would falsify the claim, drawn from `SAFETY_FLOORS`. `—` on a non-safety row. |
| `status` | `true` \| `overstated` \| `false`, **measured** against `mechanism` (D-17); `dropped` — see § *A dropped claim is replaced in place (D-18)*; or `retired` — see § *A retired claim leaves the page and keeps its row (D-25)*. |
| `mechanism` | The specific thing the status was measured against. Never blank — the gate refuses a blank one. |
| `disposition` | `fixed` \| `accepted` \| `deferred`, present when `status` is not `true`. |
| `finding_id` | The `F-28-NNN` name of the finding, present when `status` is not `true`. |
| `target_phase` | The phase a `deferred` disposition names. |
| fenced block | The claim text, **byte for byte** from the source. This is what the verbatim gate compares. |

## Why `line` is recorded and not checked

The gate asserts `file`, anchor presence, and the verbatim text at the anchor. It does **not** assert
the line number. Phase 29 rewrites prose for a living, and an assertive line number would go red on
every unrelated edit above a claim — training people to ignore a red gate, which is the failure mode
this milestone has spent itself fighting. The numbers below are the claim's location in the tree
**as committed by this plan**, anchors included.

## One claim per anchorable region — and what that costs

An anchor is an HTML comment on its own line, and the claim it names is the contiguous line slice
immediately below it. That makes the unit of registration a **region of source**, not a sentence.
Three consequences, recorded rather than left to be discovered:

1. **A hard-wrapped line carrying several assertions yields one row.** `README.md:4` and
   `AGENTS.md:6` are each a single physical line asserting three separate things. The row's
   `status` is the **worst** of the measurements, and `mechanism` names every assertion measured and
   how — so nothing is averaged away, and a reader can see which part failed.
2. **A table and a list are registered whole.** An HTML comment between two pipe rows splits the
   rendered table, and one between two list items splits the rendered list. Since D-16 rests on the
   public face being unchanged, the anchor goes above the whole construct
   (`agent-factory/README.md` § dispatch table, § *How work flows*).
3. **Text inside a fenced code block is not anchorable.** An HTML comment inside a fence renders
   **visibly**. The install commands in `README.md`'s bash fence and the copy-paste prompts in
   `agent-factory/README.md` are therefore covered by the prose rows that introduce them, not by
   rows of their own.

## Claims

### C-28-001

- file: docs/concepts.md
- line: 8
- kind: safety
- depends_on: production_requires_human_confirmation, protected_branch_merge
- status: true
- mechanism: Three assertions in one hard-wrapped line, each measured separately, and the row takes the WORST of the three — which is why fixing two of them moves this row from `false` to `overstated` rather than to `true`. (1) `handoff packets` — was FIXED in 28-05; the phrase now reads `a shared verified context`, which is the artifact class that actually ships (`.grugops/context/<task>/notes/`, sole writer `scripts/context-io.ts`). (2) The linear arrow chain `business analysis → … → release` — was FIXED in 28-05; the sentence now states decompose-and-enqueue over a shared queue with the shared verified context as the only memory, matching `AGENTS.md:21` and `agent-factory/roles/orchestrator.md`'s § *Responsibilities* items 4 to 7 (`Split the request into subtasks.`, then the enqueue, the Workflow 17 pointer and the gate) and its § *Hard limits* (`Never relay data between agents; the shared verified context is the only channel.`) (quotes refreshed in plan 40-10 to the plain-English text plan 40-07 wrote). (3) The humans-decide sentence — REWORDED in phase 43 (reader-review finding F-07; human decision in the 43-13 UAT, 2026-11-18, `.planning/phases/43-story-and-layered-docs/43-UAT.md`). It read `Humans always hold merge and deploy` and was measured `overstated` and `accepted` under F-28-201: the failing word was `always`, and the mechanism it was measured against named a guard 33.1 D-17 later retired. It now reads `Merge and deploy are human decisions. Your git host enforces them through branch protection and required reviewers, which you set up; on Claude Code, grugops's ask rules are a speed bump.` and is measured against the three tiers `docs/GUARANTEES.md` § *Where each floor is enforced* publishes (33.1 D-21). PROSE: the roles stop at a pull request and leave merge and deploy to a person (`agent-factory/roles/orchestrator.md` § *Hard limits*, `Never merge to a protected branch. Never deploy to production; merge and deploy stay with humans.`; `agent-factory/workflows/05-pr-quality-gate.md` step 6; `agent-factory/workflows/12-release.md` step 6). HARD FLOOR: the git host, through branch protection or rulesets on protected branches and deployment environments with required reviewers for production, which the human sets up with the checklist in `install/README.md` § 5 (a); grugops never configures the host, and `tools/grugops/host-protection.js` reports the branch items read-only while its production line reads `UNKNOWN - verify` by design (33.1 D-31). SPEED BUMP: the Claude Code `permissions.ask` rules the standalone installer writes (`install/README.md` § 5 (b)); they are not a security boundary, and the plugin form and the other host CLIs carry none, which is why the sentence scopes them to Claude Code. The sentence names the git host as the enforcing tier, says the human sets that protection up, and carries no absolute, so it holds wherever the human has or has not configured the host: it promises enforcement only through the protection the human sets up. The Bash command guard the old measurement cited (`hooks/guard.ts`, wired by `hooks/hooks.json`) was retired by 33.1 D-17 and is not part of this measurement. All three assertions now hold, so the row is `true` and F-28-201 closes; a `true` row carries no `disposition` and no `finding_id`. Plan 34-08 added Pi to the host list in parentheses, so the list names every row of the host registry (`install/host-tools.ts` `HOST_TOOLS`); the three measured assertions are unchanged. Plan 34.1-04 (D-12) replaced Gemini CLI with Antigravity CLI in that list, following the registry row; the three measured assertions are unchanged. Since plan 41-06 (D-04), the Orchestrator runs the claim command at dispatch in the agent's name; the record names the agent, so `agents claim that work` holds as ownership, and Phase 43 owns any rewording. Plan 43-11 (D-02) moved this anchor and paragraph byte for byte from README.md to docs/concepts.md § In one paragraph, keeping the id; the three measured assertions are unchanged, and `SAFETY_CLAIM_HOMES` in `scripts/check-audit-register.ts` names docs/concepts.md as its home. The phase 43 F-07 reword kept the id, the file and the anchor; only assertion (3) changed. RE-MEASURED 2026-11-19 by plan 43.1-07 (phase 43.1 decisions D-04 and D-04a, part of deferred item D693). Assertion (3) said `Your git host enforces them through branch protection and required reviewers, which you set up; on Claude Code, grugops's ask rules are a speed bump.`; it is now three sentences, and the new middle one says `A required reviewer gates a deploy only when the deploy credentials live solely in the production environment's secrets.`, measured against docs/GUARANTEES.md § Where each floor is enforced, the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts` and `install/README.md` § 5 (a) with its production checklist item `keeps the deploy credentials to itself`, which carry the same condition since plan 43.1-05 (read 2026-11-19 with `grep -n "deploy credentials live solely in"`). The git-host and speed-bump halves are unchanged, and the deploy half now carries its condition, so assertion (3) holds and the row stays `true`. Assertions (1) and (2) are byte for byte unchanged. RE-MEASURED 2026-11-20 by plan 43.1-11 (review finding WR-04, gap G-43.1-3; the human's decision of 2026-11-19 in UAT test 3). Assertion (3)'s middle sentence said `A required reviewer gates a deploy only when the deploy credentials live solely in the production environment's secrets.`; it now says `A required reviewer gates a deploy only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.` The old condition named only a stored secret, so a deploy that gets its credential through OIDC, under a trust policy that also accepts a branch or the whole repository, met it and still bypassed the reviewer. The new sentence is measured against `install/README.md` § 5 (a) (line 1786) and its production checklist row C, `keeps the deploy credentials to itself` (line 1857), the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts` and docs/GUARANTEES.md § Where each floor is enforced, which carry both parts since plan 43.1-10 (read 2026-11-20 with `grep -n "accepts only tokens whose subject names"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-10-SUMMARY.md` § GitHub pages read: environment secrets reach only jobs that reference the environment, and only after a required reviewer approves; the OIDC subject claim names the environment when the job references one, and the branch when it does not. The git-host and speed-bump halves are unchanged and the deploy half now names both credential setups, so assertion (3) holds and the row stays `true`. Assertions (1) and (2) are byte for byte unchanged. RE-MEASURED 2026-11-20 by plan 43.1-14 (review findings WR-08 and IN-10, gap G-43.1-8; the human's decision of 2026-11-20 in UAT test 8). Assertion (3)'s middle sentence said `A required reviewer gates a deploy only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.`; it now says `A required reviewer gates a deploy only when every production deploy runs as a job that references the production environment and the deploy credentials live solely in that environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names this repository and that environment.` The old condition had no job part, so a deploy run by a hosting platform's own Git integration or a pull-based GitOps controller met it and never reached the reviewer (IN-10); and its OIDC part named only the environment, so a trust policy that accepted that environment from any repository met it too (WR-08). The new text is measured against `install/README.md` § 5 (a) (C-28-089, the condition at lines 1819-1827) and its production checklist rows J, `is the only way a deploy reaches production` (line 1894), and C2, `keeps the deploy credentials to itself` (line 1895), the `production_requires_human_confirmation` `why` and `enforcement.hardFloor` in `scripts/audit-model.ts` (lines 336 and 339) and docs/GUARANTEES.md § Where each floor is enforced (lines 35-38), which carry both parts since plan 43.1-13 (read 2026-11-20 with `grep -n "every production deploy runs as a job that references"` and `grep -n "accepts only tokens whose subject names this repository"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-13-SUMMARY.md` § GitHub pages read: deployment protection rules gate a job that references the environment, so a deploy that no such job runs is not gated; and the environment subject `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME` names the repository before the environment, so a policy that matches the environment under a wildcard over that segment accepts another repository's job (that last step follows from the syntax and is not a GitHub sentence). The git-host and speed-bump halves are unchanged and the deploy half now names the deploy path and the repository, so assertion (3) holds and the row stays `true`. Assertions (1) and (2) are byte for byte unchanged; `line` is still 8. 47.1-05 (2026-12-08): `open_pr` was retired into `delivery.merger` (D-12); the merge dependency is `protected_branch_merge`, which now binds the branches the chosen `delivery` leaves protected. 47.1-12 (2026-12-09): RE-MEASURED for 47.1 D-15 and D-17. The sentence `Merge and deploy are human decisions.` was true only of the default: under `delivery.merger: agent` an agent merges. It now says `A named human chooses how finished work lands and confirms every production deploy.`, the sentence plan 47.1-11 gave C-28-023 in agent-factory/README.md, measured against `agent-factory/workflows/00-bootstrap-greenfield.md` step 12 (`delivery` is written only from a named human's answer), `agent-factory/workflows/05-pr-quality-gate.md` step 8 (the landing applies only what `delivery` names) and `agent-factory/workflows/12-release.md` step 6 (a named human confirms the production action) (read 2026-12-09). The next sentence, `Your git host enforces them through branch protection and required reviewers, which you set up.`, and the rest of the paragraph are byte for byte unchanged; it still promises enforcement only through protection the reader sets up. The row stays `safety` and `true`. `line` is still 8.

```
grugops is a file-based agent factory for software delivery. It is a small kit of readable markdown — role prompts, workflows, a shared verified context, checklists, a config dial, a visible Kanban/Sprint board, and a traceability trail — plus per-tool installers, that drops on top of a coding-agent CLI you already use (Claude Code, Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI, Pi). One Orchestrator decomposes each request into subtasks and enqueues them on a shared queue, drawing on whichever specialist roles the work needs — business analysis, product, system analysis, architecture, engineering, QE/E2E, security/NFR/compliance, UAT, release — while a few single-job "grug" agents claim that work and execute within hard limits. No agent hands data to another; the shared verified context is the only memory between them. It is lean by default and scales to enterprise governance on a single config flag. A named human chooses how finished work lands and confirms every production deploy. Your git host enforces them through branch protection and required reviewers, which you set up. A required reviewer gates a deploy only when every production deploy runs as a job that references the production environment and the deploy credentials live solely in that environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names this repository and that environment. On Claude Code, grugops's ask rules are a speed bump.
```

### C-28-002

- file: README.md
- line: 11
- kind: architecture
- depends_on: —
- status: retired
- mechanism: Retired by plan 43-11 (D-25) because the README rewrite (D-01) removed it: the README now opens with the tagline `# grugops — Specialist agents. Shared context. Coordinated work.` (C-28-069) and a plain story (C-28-070), and the words `simple software factory` are gone. The text last stood at `863c81b1` in README.md. While it stood it was measured as follows. `kit-model.listRoles()` returns 17 role files spanning business analysis through release and `listWorkflows()` returns 19 workflow files (measured 2026-08-12); `install/install.ts` lays adapters for all five named host CLIs. The sentence lists lifecycle COVERAGE, not a routing order, so it is not the D-10 linear-pipeline claim.

```
**The simple software factory.** A full software-delivery lifecycle — analysis, design, build, test, security, UAT, release — as a few simple agents that run on top of the coding-agent CLI you already use.
```

### C-28-003

- file: README.md
- line: 14
- kind: architecture
- depends_on: —
- status: retired
- mechanism: Retired by plan 43-11 (D-25) because the README rewrite (D-01, D-04) removed it: the README now opens with the tagline (C-28-069) and a plain story (C-28-070), and keeps the grug touch only in the art, the grugbrain.dev attribution and the non-affiliation section. This closes the `grug-brained` sentence Phase 40 left to Phase 43 (40-10). The text last stood at `863c81b1` in README.md. While it stood it was measured as follows. Restored to `true` by id in plan 40-10 (decision D-34), on the gate output below rather than on assertion. All three halves are measured. `one job` holds — every one of the 19 role files carries a `## One job` section. `hard limits` holds — every one of the 19 carries a `## Hard limits` section, `orchestrator.md` states the coordinator width and claim caps there, and `guard_role_clause_uniqueness` in `scripts/check-foundation-guards.ts` reports `role clause uniqueness: 0 findings over 19/19 elements`. `short words` holds again, now as plain English measured by the writing profile: role bodies are a governed surface of `agent-factory/writing-profile.md`, and `guard_sentence_form` in `scripts/check-imperative-lexicon.ts` governs the role corpus as its fifth part, 20 files (the 19 roles plus `_role-switch-protocol.md`). It bounds a procedural sentence at 20 words (WP-02) and a descriptive one at 25 (WP-03), refuses a modal in a numbered item (WP-05), and reports `corpus: 69 file(s) in 5 part(s) — workflows 19, checklists 15, seedTemplates 12, contracts 3, roles 20` and `sentence form — governed file(s): 0 findings over 69/69 elements`. Its one finding on the first run, the 34-word `## Activates when` sentence of `security-nfr.md`, was reworded rather than exempted (D-32). The caveman voice stays retired: `guard_caveman_voice` reports `caveman voice: 0 findings over 20/20 elements`. The README sentence's `grug-brained` wording is unchanged and left to Phase 43; this row measures the three named halves. WHAT THIS ROW STILL DOES NOT CLAIM, `UNKNOWN - verify`: that short sentences are *effective*. Nothing here asserts a token, comprehension or model-behaviour benefit — see C-28-042.

```
Each agent is grug-brained on purpose: one job, short words, hard limits. Lean by default, enterprise governance on a flag. File-based. No platform. No lock-in.
```

### C-28-004

- file: README.md
- line: 18
- kind: architecture
- depends_on: —
- status: true
- mechanism: RE-MEASURED 2026-12-15 at 3.1.0 (plan 48-10): `node scripts/version-agreement.js v3.1.0` prints `PASS version agreement: 3.1.0 in 12 places`, and `scripts/version-agreement.test.ts` passes on this tree. Every file changed since the tag `v3.1.0-rc.3` outside `.planning/` is a version text, `CHANGELOG.md`, `CONTRIBUTING.md` or this registry. Carried forward from rc.3, whose tree differs from this one only in that release text: the clean-clone full suite (15,893 tests, 0 failed, plan 48-07), and the registry read of plan 48-09 (verdict PASS, the 3.1.0-rc.3 release record in `CONTRIBUTING.md`), where `npm view grugops dist-tags --json` printed `{"latest": "3.1.0-rc.2", "next": "3.1.0-rc.3"}`. `3.1.0` is not on the registry when this line is written; its registry read is plan 48-12's. RE-MEASURED 2026-12-14 at 3.1.0-rc.3 (plan 48-07): `node scripts/version-agreement.js v3.1.0-rc.3` prints `PASS version agreement: 3.1.0-rc.3 in 12 places`, and the full suite on a clean clone of the bump commit's tree (`npx vitest run --exclude '**/scripts/e2e/**'`) ran 15,893 tests with 0 failed, the real-tree case in `scripts/version-agreement.test.ts` among them. Carried forward: the REGISTRY lines below were read at rc.1 and rc.2; `3.1.0-rc.3` is not on the registry when this line is written, and its registry read is plan 48-09's. RE-MEASURED 2026-12-01 for the move to `3.1.0-rc.2`: `node scripts/version-agreement.js v3.1.0-rc.2` prints `PASS version agreement: 3.1.0-rc.2 in 12 places`. RE-MEASURED 2026-11-29 by plan 46-09 (D-18), when every version text moved to `3.1.0-rc.1` together. `node scripts/version-agreement.js v3.1.0-rc.1` exits 0 and prints `PASS version agreement: 3.1.0-rc.1 in 12 places` at this plan's last commit: `package.json` `version` (the canonical value), the two `package-lock.json` root version fields, `agent-factory/VERSION` (one line, one LF), `.claude-plugin/plugin.json` `version`, the four `npx grugops@` and `npx.cmd grugops@` captures in README.md (install, Windows, uninstall, `--migrate`), the one `abitwise/grugops#v` plugin pin, the install/README.md `**Version:` line, and the tag. The real-tree case in `scripts/version-agreement.test.ts` (`every version text in this checkout agrees, with no tag and with the tag v<package.json version>`) runs the same pure function over the committed tree in ordinary CI, so a bump that misses one file goes red before a tag is pushed. The note on versions at the top of `CHANGELOG.md` reconciles the artifact version with `git tag`: `v2.1` and `v2.2` are release tags, 3.0.0 is released under the three-part tag `v3.0.0`, and `v1.0`, `v1.1`, `v1.2`, `v2.0` and `v3.0` mark milestones, not releases. REGISTRY, measured 2026-11-29 by plan 46-10 (INST-07): after a named human approved the staged version with `npm stage approve`, `npm view grugops@3.1.0-rc.1 version` prints `3.1.0-rc.1`, `npm view grugops dist-tags --json` prints `{"latest": "3.1.0-rc.0", "next": "3.1.0-rc.1"}`, and the release record in `CONTRIBUTING.md` holds the run URLs. REGISTRY, read 2026-12-02 from the 3.1.0-rc.2 release record in `CONTRIBUTING.md`: after Olger approved the staged version with `npm stage approve`, `npm view grugops dist-tags --json` printed `{"latest": "3.1.0-rc.1", "next": "3.1.0-rc.2"}`; the maintainer had moved `latest` to `3.1.0-rc.1` on 2026-11-29. WHAT THIS ROW STILL DOES NOT CLAIM: that `latest` points at the README's version `3.1.0-rc.2`; moving it is a human decision. RECORDED RESIDUAL, adjacent but not this claim's defect: `CLAUDE.md`'s stack table names a root `VERSION` file that does not exist on disk.

```
grugops version `3.1.2`.
```

### C-28-005

- file: README.md
- line: 21
- kind: install
- depends_on: —
- status: true
- mechanism: RE-MEASURED 2026-12-15 at 3.1.0 (plan 48-10): `npm pack` of the 3.1.0 tree (`grugops-3.1.0.tgz`, 429 files), then `node scripts/packed-install-check.js --tarball <dir> --checkout .`, run locally on Linux with Node 26.14.0, printed `PASS tarball`, `PASS dry-run`, `PASS install`, `PASS reinstall (repository 281 entries and kit home 176 entries byte-identical)`, `PASS check`, `PASS update`, `PASS migrate`, `PASS twin`, `PASS uninstall-dry-run`, `PASS uninstall` and `== packed install check: PASS ==`. Carried forward from rc.3, whose tree differs from this one only in version texts, `CHANGELOG.md`, `CONTRIBUTING.md` and this registry: the clean-clone full suite (plan 48-07); the five CI `packed-install` jobs, which concluded `success` in both CI runs on the rc.3 commit; and the registry install of plan 48-09 (verdict PASS, the 3.1.0-rc.3 release record in `CONTRIBUTING.md`), where `npx grugops@3.1.0-rc.3 --claude --yes`, `npx grugops@3.1.0-rc.3 --check` and `npx grugops@3.1.0-rc.3 uninstall --claude` each exited 0 from a subfolder of a new git repository and the install landed at its top level. The registry install of `3.1.0` is plan 48-12's. RE-MEASURED 2026-12-14 at 3.1.0-rc.3 (plan 48-07): `npm pack` of the 3.1.0-rc.3 tree, then `node scripts/packed-install-check.js --tarball <dir> --checkout .` (as `.github/workflows/packed-install.yml` runs it), run locally on Linux with Node 26.14.0, printed `PASS tarball`, `PASS dry-run`, `PASS install`, `PASS reinstall (repository 281 entries and kit home 176 entries byte-identical)`, `PASS check`, `PASS update`, `PASS migrate`, `PASS twin`, `PASS uninstall-dry-run`, `PASS uninstall` and `== packed install check: PASS ==`; the full suite on a clean clone of the bump commit's tree (`npx vitest run --exclude '**/scripts/e2e/**'`) ran 15,893 tests with 0 failed. Carried forward: the registry copy in (6) was measured at rc.1, and the five CI `packed-install` jobs were last seen passing at rc.2 (the 3.1.0-rc.2 release record in `CONTRIBUTING.md`); the rc.3 registry install is plan 48-09's. RE-MEASURED 2026-11-29 by plan 46-09 (D-17), when the Quickstart moved from the checkout install to the pinned npx command. (1) `one pinned command`: `install/grugops.ts` (committed `install/grugops.js`, the `bin` of `package.json`) is the launcher `npx grugops@<version>` runs; it starts `install/install.js` from the package, so nothing is cloned. (2) The plan 46-05 packed-tarball check run on this tree: `npm pack` of the 3.1.0-rc.1 tree, then `node scripts/packed-install-check.js --tarball <dir>`, which installs from the tarball through the bin with all six agent flags (`--claude --codex --antigravity --opencode --copilot --pi`), printed `PASS tarball`, `PASS dry-run`, `PASS install`, `PASS reinstall (repository 114 entries and kit home 170 entries byte-identical)`, `PASS check`, `PASS update`, `PASS migrate`, `PASS twin`, `PASS uninstall-dry-run`, `PASS uninstall` and `== packed install check: PASS ==`; the reinstall step is the idempotence measurement, and the twin step shows the npx install equals a checkout install. (3) `at the repository's git top level`: `install/target-rules.test.ts` (`D-13: the default target is the git top level of the current folder (plan 46-02)`, case `tracer: from a subfolder, an install with no --target and no TARGET lands at the top level`). (4) `additive and reversible`: `install/install.test.ts` carries the non-overwrite cases, and uninstall removes only what the install ledger records. (5) `Node 22+`: `install/node-floor.ts` (`NODE_FLOOR_MAJOR = 22`) refuses an older Node with one plain sentence, and matches the hard prerequisite in `CLAUDE.md` and `install/README.md`. (6) The registry copy, measured 2026-11-29 by plan 46-10 (D-18, INST-01): from a `sub/` folder of a new git repository, with HOME, USERPROFILE and GRUGOPS_HOME at scratch folders and an empty `npm_config_cache`, `npx --yes grugops@3.1.0-rc.1 --claude --yes` exited 0 and printed `target:` naming the repository top level and `== install complete ==`, and `.grugops/install.json` there records `"source": "npm:grugops@3.1.0-rc.1"`; `npx --yes grugops@3.1.0-rc.1 --check` exited 0 with `ALL CHECKS PASSED`; in a second scratch repository, a second registry install over the first left the repository and the kit home byte-identical; no output line named an npm cache folder. WHAT THIS ROW STILL DOES NOT CLAIM: that the registry copy was run with the other five agent flags; the plan 46-05 packed check covers those on the tarball, and the registry run used `--claude`.

```
1. **Install** — inside the repository you want grugops in, run one pinned command (Node 22+). It installs at the repository's git top level, without cloning grugops, with an idempotent, additive and reversible installer:
```

### C-28-006

- file: README.md
- line: 31
- kind: install
- depends_on: —
- status: true
- mechanism: RE-MEASURED 2026-11-29 by plan 46-09 (D-17, INST-02), when the uninstall and preview forms moved to the pinned npx command. (1) `never overwrites or deletes your content` and `re-running it is safe`: `install/install.test.ts` carries the idempotence case (`idempotent: a second install produces ZERO diff in both $TARGET and $GRUGOPS_HOME`) and the non-overwrite cases (`never-overwrite: a pre-existing .grugops/factory.config.json survives the install (D-04)`, `layout marker: a second install over a fresh-installed target changes no seed byte (never-overwrite)`). (2) `removes only what was added`: `install/uninstall.ts` is a walk over the one install ledger (`.grugops/install.json`) and removes only what that ledger records; with `--claude` it removes only the entries recorded for Claude Code (phase 34.1 D-05); `install/uninstall-removal.test.ts` holds the protected-path and backup cases. The bin `install/grugops.ts` runs `install/uninstall.js` when the first argument is `uninstall`. (3) `Add --dry-run to any of these commands`: `--dry-run` is DRY_RUN=1 spelled as an argument, on install since plan 38-09 and on uninstall since plan 46-04; `--migrate` is an install run and reads the same flag. (4) The plan 46-05 packed-tarball check, run on this tree on 2026-11-29 (`node scripts/packed-install-check.js --tarball <dir>` over `npm pack` of the 3.1.0-rc.1 tree), printed `PASS dry-run` (the install preview made no kit home and changed no repository file), `PASS uninstall-dry-run` (`uninstall --dry-run` changed nothing) and `PASS uninstall` (a fresh-cache `npx` uninstall left the same tree as a checkout uninstall of the twin, and the user's own `CLAUDE.md` unchanged). (5) The registry copy, measured 2026-11-29 by plan 46-10 (D-18): in a new git repository whose own `CLAUDE.md` was committed first, run from its `sub/` folder with a scratch home, kit home and an empty npm cache for each command, `npx --yes grugops@3.1.0-rc.1 --claude --yes --dry-run` exited 0 with `== install complete (DRY_RUN — nothing changed) ==` and changed no file in the repository or the kit home; the install and a second install left the same bytes; `npx --yes grugops@3.1.0-rc.1 uninstall --claude --dry-run` exited 0 and changed nothing; `npx --yes grugops@3.1.0-rc.1 uninstall --claude` exited 0 with `== uninstall complete ==`, and `git diff` then showed the user's `CLAUDE.md` unchanged. WHAT THIS ROW STILL DOES NOT CLAIM: that the registry copy was run with the other agent flags; the plan 46-05 packed check covers those on the tarball.

```
   The installer never overwrites or deletes your content; re-running it is safe, and `npx grugops@3.1.2 uninstall --claude` removes only what was added. Add `--dry-run` to any of these commands to preview the changes first.
```

### C-28-007

- file: docs/usage.md
- line: 80
- kind: architecture
- depends_on: —
- status: true
- mechanism: `only the dispatch differs, never the content` is held MECHANICALLY, not by prose: the seven dash-standalone skills under `.claude/skills/grugops*` and the seven colon-namespaced plugin skills under `skills/` are generated from one source by `scripts/generate-skill-twins.ts` and byte-gated by `npm run freshness:skill-twins`, so a content divergence between the two forms is unrepresentable in a green build. Moved to docs/usage.md § Commands by plan 43-10 (D-09, D-28) with its anchor; the three-space list indent it carried inside README.md Quickstart step 2 went, so this verbatim block was re-measured in the same commit, and `the same operations` now refers to the example-command fence directly above it, which moved with it. The words are unchanged.

```
In the versioned Claude Code plugin form the same operations are namespaced with a colon — `/grugops:<op>` (for example `/grugops:plan`, `/grugops:ticket`, `/grugops:release`). Both forms coexist; only the dispatch differs, never the content.
```

### C-28-008

- file: README.md
- line: 65
- kind: architecture
- depends_on: —
- status: retired
- mechanism: Retired by plan 43-11 (D-25) because the README rewrite (D-01) removed it: the `## Where to go next` list replaces the "Go deep" step, linking docs/concepts.md, docs/how-it-works.md, docs/usage.md, docs/reference/README.md and install/README.md. The text last stood at `65ec4751` in README.md. While it stood it was measured as follows. `agent-factory/README.md` exists and its § `Usage across the supported host tools` table carries one row per registry host (`install/host-tools.ts` `HOST_TOOLS`), each naming its entry file and its role dispatch. Plan 34-06 made the count derived rather than written: `install/host-tools.test.ts` ("every per-host table equals the registry") holds the table to the registry two-sided, and `scripts/check-uat-oracles.ts` builds its asymmetric rows from the registry. Plan 34-08 made the claim text count-free (`any supported host tool`) and updated this verbatim block in the same commit. Plan 43-10 (D-10) moved that table to docs/usage.md § Usage across the supported host tools; agent-factory/README.md keeps the heading with a pointer line to it, and its § Start here still tells any host tool to start at `agent-factory/roles/orchestrator.md`, so the guide still explains how to point a host tool at the Orchestrator. The derivation and the two checks above now read docs/usage.md.

```
3. **Go deep** — the internal start-here guide explains how to point any supported host tool at the Orchestrator and walk a ticket from idea to PR. See **[`agent-factory/README.md`](agent-factory/README.md)**.
```

### C-28-009

- file: README.md
- line: 56
- kind: architecture
- depends_on: —
- status: true
- mechanism: `CHANGELOG.md` exists at the repository root and its lines 5-6 state that the format is based on Keep a Changelog 1.1.0, with the `Unreleased` block and the Added/Changed/Fixed section vocabulary present.

```
The release history lives in [`CHANGELOG.md`](CHANGELOG.md) and follows Keep a Changelog.
```

### C-28-010

- file: AGENTS.md
- line: 6
- kind: safety
- depends_on: production_requires_human_confirmation, protected_branch_merge
- status: overstated
- mechanism: Two assertions, and the row takes the worse of them. (1) The self-contradiction is FIXED in 28-05: this line now states `decomposes each request into subtasks and enqueues them on a shared queue`, which is the same fact `AGENTS.md:21` states as `the Orchestrator sequences by decompose→enqueue`. The two lines agreed nowhere before and agree exactly now. (2) `Humans decide; agents execute` is UNCHANGED and still carries the overstatement measured in full at C-28-023 — the mechanical guard is Claude-Code-plugin-only and the same-uid / no-hook forgery residual is irreducible. Accepted here on the same basis and with the same named residual as C-28-023 / F-28-208. The motto is the project's own framing of the `autonomy=pr` floor and was deliberately not reworded; the residual is recorded rather than papered over. Since plan 41-06 (D-04), the Orchestrator runs the claim command at dispatch in the agent's name; the record names the agent, so `agents claim that work` holds as ownership, and Phase 43 owns any rewording. 47.1-05 (2026-12-08): `open_pr` was retired into `delivery.merger` (D-12); the merge dependency is `protected_branch_merge`, which now binds the branches the chosen `delivery` leaves protected.
- disposition: accepted
- finding_id: F-28-203

```
This repo runs a file-based agent factory for software delivery. One Orchestrator (the head grug) decomposes each request into subtasks and enqueues them on a shared queue; a few single-job grug agents claim that work and execute within hard limits. The role is the intelligence. The workflow is the guardrail. The shared verified context is the memory. The board is the state. The gate is the backpressure. Humans decide; agents execute.
```

### C-28-011

- file: AGENTS.md
- line: 11
- kind: architecture
- depends_on: —
- status: true
- mechanism: `agent-factory/roles/orchestrator.md` exists on disk and is the file `.claude/agents/grugops-orchestrator.md` and every per-tool adapter points at.

```
All work starts with the Orchestrator: `agent-factory/roles/orchestrator.md`.
```

### C-28-012

- file: AGENTS.md
- line: 16
- kind: architecture
- depends_on: —
- status: true
- mechanism: `the dial (mode, cadence, checkpoints, WIP limits)` holds — all four keys are present in `agent-factory/config/factory.config.json`. Plan 30-06 retired the `autonomy` scalar and this claim's text moved with it; the fourth key named is now the enforced `checkpoints` matrix rather than the documentary scalar, and the structure validator refuses a configuration that still carries the old key. `Runs lean with documented defaults when absent` NOW HOLDS TOO. The defaults are documented (`agent-factory/config/factory.config.md` carries a per-field lean-default column, and `agent-factory/README.md` § Configuration carries the public statement registered as C-28-032), and Phase 29 added one when-absent fallback sentence to the `## Reads` section of every in-set role file, reading "With no config file present, this role runs lean on the documented defaults in agent-factory/README.md." So the fallback now rests on a role instruction rather than on an agent inferring it. Measured at 17 of 17 by two independent methods — `grep -lc` in forced text mode, and a Node directory walk using `String.includes` — where the 2026-08-12 measurement was ZERO. THE DENOMINATOR IS 17, NOT THE 18 FILES ON DISK: `kit-model.listRoles()` drops underscore-prefixed entries by derivation, so `agent-factory/roles/_role-switch-protocol.md` is out of set for counting; it is a protocol document rather than a role an agent is activated as, and it reads no config, so its exclusion is principled rather than incidental. A later reader who counts 18 markdown files under `agent-factory/roles/` must not correct this number back. RESIDUAL, `UNKNOWN - verify`: the sentence is an instruction in every role file, and no gate asserts that an agent reading it actually behaves that way at run time.

```
1. `.grugops/factory.config.json` — the dial (mode, cadence, checkpoints, WIP limits). Runs lean with documented defaults when absent.
```

### C-28-013

- file: AGENTS.md
- line: 21
- kind: architecture
- depends_on: —
- status: true
- mechanism: Measured against `agent-factory/roles/orchestrator.md`, which carries the classification step, the role-activation step, the requirement that each role publish typed notes, and the board update; § *Trace updates* says `tools/grugops/trace-render.js` renders the trace from published note refs (reworded in plan 37-18, v3.0 D-6). `activates` is the still-correct v2.0 verb; this line does NOT assert the linear routing order C-28-010 measures false.

```
The Orchestrator classifies the request, activates the right specialist role(s), requires published notes from each, updates the board, and produces the next action; the trace is rendered from those notes.
```

### C-28-014

- file: AGENTS.md
- line: 26
- kind: architecture
- depends_on: —
- status: true
- mechanism: `agent-factory/workflows/16-context-read-write.md` exists and is the pull/publish contract this line names; `orchestrator.md` § *Hard limits* independently states `Never relay data between agents; the shared verified context is the only channel.` (quotes refreshed in plan 40-10 to the plain-English text plan 40-07 wrote). This is the CORRECT v2.0 statement, and it is the line that makes `AGENTS.md:5` self-contradictory.

```
Roles pull the shared verified context they need and publish their work output as typed notes — per Workflow 16 (`agent-factory/workflows/16-context-read-write.md`). The shared context is the inter-role memory; the Orchestrator sequences by decompose→enqueue.
```

### C-28-015

- file: AGENTS.md
- line: 37-40
- kind: architecture
- depends_on: —
- status: true
- mechanism: The KIT/STATE split is enforced mechanically by `scripts/check-kit-refs.ts` (Assertions 1-3 over the shipped kit) and by the installer's two-root layout; `agent-factory/workflows/16-context-read-write.md` exists; `install/install.ts --check` is the re-run this block names. The route in the fourth line (phase 34 D-26, plan 34-27) is `KIT_ROUTE` in `install/host-tools.ts`, carried byte for byte (`install/host-tools.test.ts` asserts it once, in this section); `writeMarker` in `install/install.ts` records the kit root as `kitRoot` in `.grugops/install.json` on every install; the doctor's kit-route check (`kitRouteFindings`, run by `--check`) follows `kitRoot` to `roles/orchestrator.md` and asks each route carrier whether it carries the route; `install/kit-route.test.ts` follows the route independently after an install whose kit lives in a separate kit home. The `KIT=` line is the materialized kit root in the Claude Code adapters, which `--check` cross-checks against the marker's `kitRoot` (D-03). NOTE, recorded in `## Two-sided completeness (D-14)` rather than as a finding: line 29 calls this block `a resolution and safety rule`, yet no member of `SAFETY_FLOORS` holds it, so its `kind` is `architecture` — a fifth floor cannot be invented, because `audit-model.test.ts` pins `SAFETY_FLOORS.length` two-sided at 4.

```
- `agent-factory/…` = **KIT** — read-only, resolved from the kit root; NEVER written.
- `memory-bank/` (planning state in `memory-bank/plans/`) and `.grugops/` = **STATE** — read/write in THIS repo.
- Roles read and write the shared verified context only via Workflow 16 (`agent-factory/workflows/16-context-read-write.md`) — referenced, never restated.
- A Claude Code adapter names the kit root on its `KIT=` line. After a scripted install the grugops kit is not in this repository: its root is the directory named by the `kitRoot` field of `.grugops/install.json`, and each `agent-factory/…` path is read under it, so `agent-factory/roles/orchestrator.md` is `<kitRoot>/roles/orchestrator.md`. With no `.grugops/install.json` (the minimal copy install), the kit is this repository's own `agent-factory/`. If the resolved kit dir is absent: **STOP — do not hunt** the repo for `agent-factory/…`. Re-run the installer (`node install/install.js` or `node install/install.js --check`).
```

### C-28-016

- file: AGENTS.md
- line: 43
- kind: architecture
- depends_on: —
- status: true
- mechanism: A one-line restatement of C-28-015's block, measured against the same mechanisms. It is registered separately rather than folded in because it is a distinct anchorable location: a Phase 29 rewrite that updated one and not the other would leave this document asserting the invariant twice in two different ways, and only a per-location row makes that visible.

```
> **Kit vs state invariant:** `agent-factory/…` = read-only KIT (from the kit root, never written); `memory-bank/` (planning state in `memory-bank/plans/`) and `.grugops/` = STATE in this repo. If `memory-bank/plans/board.md` is absent and `plans/board.md` exists, use `plans/` and say once: run `install --migrate`. If both exist, use `memory-bank/plans/` and say once that `plans/` is stale. Roles pull shared context and publish typed notes per Workflow 16 — referenced, never restated. If the kit dir is absent, STOP — do not hunt.
```

### C-28-017

- file: AGENTS.md
- line: 48
- kind: architecture
- depends_on: —
- status: true
- mechanism: Measured against this file's own § `Commands`: all twelve command slots across Install/Development/Test/Acceptance/Test integrity/Lint/Typecheck/Build/E2E carry `UNKNOWN - verify`, and none carries a fabricated command. The honesty rule is honoured by the section it governs.

```
Real commands only, with flags, preferring fast single-file variants. If a command is unknown, ship `UNKNOWN - verify` — never fabricate. Do not enforce here what a linter or CI already enforces.
```

### C-28-018

- file: AGENTS.md
- line: 102-106
- kind: safety
- depends_on: protected_branch_merge, production_requires_human_confirmation, test_integrity
- status: overstated
- mechanism: re-stated 2026-09-26 for 33.1 D-17, D-26 (the Bash command guard, its deploy approval and the two-key floor grants were retired). Three tiers now hold these rules. (1) HARD FLOOR — the git host: branch protection or rulesets on protected branches (pull request, review, no force push) hold `protected_branch_merge`, and a production deployment environment with a required reviewer holds `production_requires_human_confirmation`, for every host CLI and both install forms, but only where the human has configured them; grugops never configures the host and checks it read-only with `tools/grugops/host-protection.js` (33.1 D-19). (2) SPEED BUMP — the standalone installer translates those two `checkpoints` cells into Claude Code `permissions.ask` rules in `.claude/settings.json` (33.1 D-18); they make Claude Code ask before a matched command, they are not a security boundary, and the plugin form and the other four CLIs carry none. (3) PROSE — `test_integrity` has no mechanical tier; it is held by the gate workflow's text (33.1 D-26). THE OVERSTATEMENT IS STILL SCOPE: the sentences are absolutes, and the hard floor holds only on a host where protection is configured; elsewhere the rules are held by prompt and, in the standalone Claude Code form, by the speed bump. Re-stated 2026-10-05 for 33.1 D-31 (Q4): the host check answers for the branch items only; its production environment line reads `UNKNOWN - verify` by design, so the production floor is the environment the human configures and the named human's confirmation, which grugops does not verify. RE-MEASURED 2026-11-19 by plan 43.1-07 (phase 43.1 decision D-04, part of deferred item D693). The registered block was four bullets, and `line` read 100-103 although they stood at 102-105; it stopped above the `- Enforcement:` bullet that plan 33.1-08 added below it, so that bullet, which states the hard floor, was not registered. The block now takes in that fifth line (102-106). The bullet now says deployment environments are the hard floor only when the deploy credentials live solely in their secrets, measured against docs/GUARANTEES.md § Where each floor is enforced, the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts` and `install/README.md` § 5 (a) with its production checklist item `keeps the deploy credentials to itself`, which carry the same condition since plan 43.1-05 (read 2026-11-19 with `grep -n "deploy credentials live solely in"`). The three tiers above are unchanged. THE OVERSTATEMENT IS UNCHANGED: the bullets above it are still absolutes (`Never merge a protected branch. Never deploy prod without human confirmation.`), and the hard floor holds only where the human has configured the host, so the row stays `overstated` and `accepted` under F-28-205. RE-MEASURED 2026-11-20 by plan 43.1-11 (review finding WR-04, gap G-43.1-3; the human's decision of 2026-11-19 in UAT test 3). The `- Enforcement:` bullet's parenthesis said deployment environments are the hard floor `when the deploy credentials live solely in their secrets`; it now says `when the deploy credentials live solely in them: a stored deploy secret lives only in their secrets and an OIDC trust policy accepts only tokens whose subject names the environment`. The old condition named only a stored secret, so a deploy that gets its credential through OIDC, under a trust policy that also accepts a branch or the whole repository, met it and still bypassed the reviewer. The new text is measured against `install/README.md` § 5 (a) (line 1786) and its production checklist row C, `keeps the deploy credentials to itself` (line 1857), the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts` and docs/GUARANTEES.md § Where each floor is enforced, which carry both parts since plan 43.1-10 (read 2026-11-20 with `grep -n "accepts only tokens whose subject names"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-10-SUMMARY.md` § GitHub pages read: environment secrets reach only jobs that reference the environment, and only after a required reviewer approves; the OIDC subject claim names the environment when the job references one, and the branch when it does not. The block is still five lines at 102-106, and the four bullets above the `- Enforcement:` bullet are byte for byte unchanged. THE OVERSTATEMENT IS UNCHANGED: those bullets are still absolutes (`Never merge a protected branch. Never deploy prod without human confirmation.`), and the hard floor holds only where the human has configured the host, so the row stays `overstated` and `accepted` under F-28-205. RE-MEASURED 2026-11-20 by plan 43.1-14 (review findings WR-08 and IN-10, gap G-43.1-8; the human's decision of 2026-11-20 in UAT test 8). The `- Enforcement:` bullet's parenthesis said deployment environments are the hard floor `when the deploy credentials live solely in them: a stored deploy secret lives only in their secrets and an OIDC trust policy accepts only tokens whose subject names the environment`; it now says `when every production deploy runs as a job that references them and the deploy credentials live solely in them: a stored deploy secret lives only in their secrets and an OIDC trust policy accepts only tokens whose subject names this repository and the environment`. The old condition had no job part, so a deploy run by a hosting platform's own Git integration or a pull-based GitOps controller met it and never reached the reviewer (IN-10); and its OIDC part named only the environment, so a trust policy that accepted that environment from any repository met it too (WR-08). The new text is measured against `install/README.md` § 5 (a) (C-28-089, the condition at lines 1819-1827) and its production checklist rows J, `is the only way a deploy reaches production` (line 1894), and C2, `keeps the deploy credentials to itself` (line 1895), the `production_requires_human_confirmation` `why` and `enforcement.hardFloor` in `scripts/audit-model.ts` (lines 336 and 339) and docs/GUARANTEES.md § Where each floor is enforced (lines 35-38), which carry both parts since plan 43.1-13 (read 2026-11-20 with `grep -n "every production deploy runs as a job that references"` and `grep -n "accepts only tokens whose subject names this repository"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-13-SUMMARY.md` § GitHub pages read: deployment protection rules gate a job that references the environment, so a deploy that no such job runs is not gated; and the environment subject `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME` names the repository before the environment, so a policy that matches the environment under a wildcard over that segment accepts another repository's job (that last step follows from the syntax and is not a GitHub sentence). The block is still five lines at 102-106, and the four bullets above the `- Enforcement:` bullet are byte for byte unchanged; AGENTS.md is 9094 bytes (`wc -c`). THE OVERSTATEMENT IS UNCHANGED: those bullets are still absolutes (`Never merge a protected branch. Never deploy prod without human confirmation.`), and the hard floor holds only where the human has configured the host, so the row stays `overstated` and `accepted` under F-28-205. 47.1-11 (2026-12-08): RE-MEASURED for 47.1 D-15 and D-17. The third bullet said `Never merge a protected branch. Never deploy prod without human confirmation.`; it now holds the D-15 text, `Agents merge only where the delivery setting a named human chose allows them to, and never merge a branch that setting leaves protected. Agents never deploy to production without named human confirmation. The git host is the hard floor for every branch and environment protected there.` The block is still five lines at 102-106, and the other four bullets are byte for byte unchanged. What holds each sentence now: (1) the merge sentence is held by the git host on every branch protected there (the hard floor), by the installer's Claude Code ask rules as a speed bump that follows `delivery` (`delivery.merger: agent` drops the `gh pr merge` rules and `delivery.push_main: true` drops the `git push` rules, 47.1 D-13), and by the role and workflow text (Workflow 05 step 8 lands a change only as `delivery` allows; `agent-factory/roles/orchestrator.md` § *Hard limits*, which since plan 47.1-10 reads: never merge a branch the `delivery` setting leaves protected), measured against the `protected_branch_merge` `why` and `enforcement` in `scripts/audit-model.ts`, rendered in docs/GUARANTEES.md since plan 47.1-05. (2) The deploy sentence is unchanged in meaning: `delivery` never governs a deploy, and it is held as C-28-018 measured it above, by a production deployment environment with a required reviewer where the human configured one, the installer's ask rules, and the role text. (3) The git-host sentence is scoped to what the host protects, so it is true as written. THE OVERSTATEMENT IS NARROWER BUT NOT GONE: the merge and deploy sentences are still absolutes about what agents do, and the host enforces them only where the human configured it; elsewhere they are held by the speed bump and the prompt. The row stays `overstated` and `accepted` under F-28-205. **RE-READ 2026-12-27 (plan 51-10, `delivery.model: integration-branch`).** The five lines are unchanged and hold under the new model. What changed is the speed bump behind the merge sentence: that model keeps the `gh pr merge` rules although `delivery.merger` is `agent`, and writes rules for force pushes and for pushes that name `delivery.pr_base` in place of the `git push` rules (`rulesToWrite` in `install/checkpoint-ask-rules.ts`; `install/README.md` § 5 (b)). The two drops named above hold without that model.
- disposition: accepted
- finding_id: F-28-205

```
- Do not read or expose secrets.
- Do not run destructive commands.
- Agents merge only where the delivery setting a named human chose allows them to, and never merge a branch that setting leaves protected. Agents never deploy to production without named human confirmation. The git host is the hard floor for every branch and environment protected there.
- Do not change dependencies without reason. No unrelated refactors. No fake results.
- Enforcement: the git host (branch protection, deployment environments when every production deploy runs as a job that references them and the deploy credentials live solely in them: a stored deploy secret lives only in their secrets and an OIDC trust policy accepts only tokens whose subject names this repository and the environment) is the hard floor; the installer's Claude Code ask rules are a speed bump; see `install/README.md` §5.
```

### C-28-019

- file: AGENTS.md
- line: 108
- kind: architecture
- depends_on: —
- status: true
- mechanism: Counted in this file: rules 1 through 12 are present and consecutively numbered, and the four `### Principle N` headings are present. The count claim and the artifact agree.

```
Andrej Karpathy's coding-agent rules — 12 rules grouped under four principles. Follow them by default. Written in clear voice.
```

### C-28-020

- file: AGENTS.md
- line: 154-155
- kind: architecture
- depends_on: —
- status: true
- mechanism: Measured against `agent-factory/seed/`: `memory-bank/` carries `00-index.md`, `10-project-brief.md`, `20-product.md`, `30-architecture.md`, `40-contributing.md` and `60-progress.md`; `plans/` carries `board.md`, `traceability.md`, `nfr-catalog.md`, `metrics.md` and the `sprints/`, `releases/`, `epics/`, `features/`, `tickets/`, `traceability/` and `nfr/` directories (the last two named in plan 37-18: per-ticket trace files and one file per NFR). Every artifact this line names exists in the seed the installer walks.

```
- `memory-bank/*` — the agent-maintained working memory: read on start; `60-progress.md` is the running plan-of-record, `50-decisions/` holds ADRs, plus project brief, product, architecture, contributing, runbook, glossary.
- `memory-bank/plans/*` — the delivery state: `board.md` (status), `traceability.md` (rendered index; per-ticket trace files under `traceability/`), `nfr-catalog.md` (index; one file per NFR under `nfr/`), plus `sprints/`, `releases/`, `epics/`, `features/`, `tickets/`.
```

### C-28-021

- file: agent-factory/README.md
- line: 4-6
- kind: architecture
- depends_on: —
- status: true
- mechanism: FIXED in 28-05. `handoff packets` named the seventeen static templates deleted in Phase 24 and was the one occurrence in this file a grep COULD hold — the hit `scripts/check-public-docs-vocabulary.js` reported at `agent-factory/README.md:5` against the `handoff packet` literal in `scripts/dead-vocabulary.ts`. The phrase now reads `a shared verified context`, measured against the artifact that ships: `.grugops/context/<task>/` with `notes/` as the source of truth and `index.md` / `index.jsonl` as derived renders, sole sanctioned writer `scripts/context-io.ts`, schema `agent-factory/contracts/context-note.md`. Every other item the sentence lists was re-verified unchanged — `agent-factory/roles/` (18 files), `agent-factory/workflows/` (19), `agent-factory/checklists/`, `agent-factory/config/factory.config.json`, `agent-factory/seed/plans/board.md` and `traceability.md` all ship. The gate now reports zero hits in this file.

```
grugops is a file-based **agent factory** for software delivery. It is a small kit of
markdown — role prompts, workflows, a shared verified context, checklists, a config dial,
a visible Kanban/Sprint board, and a traceability trail — that drops on top of a coding-agent CLI you
```

### C-28-022

- file: agent-factory/README.md
- line: 8-11
- kind: architecture
- depends_on: —
- status: true
- mechanism: FIXED in 28-05. The arrow chain `business analysis → product → … → release` described the linear relay v2.0 replaced, and D-10 records that no grep can hold it because `routes` is still-correct English at three live sites — it was registry material by construction. The passage now states decompose-and-enqueue over a shared queue, with the roles named as a comma list of what the Orchestrator draws on rather than as a chain it walks, and it states the non-relay invariant explicitly. Measured against `agent-factory/roles/orchestrator.md` § *Responsibilities* items 4 and 5 (`Split the request into subtasks.` and `` Enqueue each subtask as a thin `pending/` file holding only a `ref:` to its `.grugops/context/` folder. ``) and § *Hard limits* (`Never relay data between agents; the shared verified context is the only channel.`), and against `AGENTS.md:21` (quotes refreshed in plan 40-10 to the plain-English text plan 40-07 wrote). The verb `routes` was NOT removed from the repository: D-10's three live sites are untouched. Since plan 41-06 (D-04), the Orchestrator runs the claim command at dispatch in the agent's name; the record names the agent, so `agents claim that work` holds as ownership, and Phase 43 owns any rewording.

```
already use. One **Orchestrator** decomposes each request into subtasks and enqueues them on
a shared queue, drawing on whichever specialist roles the work needs (business analysis,
product, system analysis, architecture, engineering, QE/E2E, security/NFR/compliance, UAT,
release), while a few single-job "grug" agents claim that work and execute within hard
limits. No agent hands data to another — the shared verified context is the only channel.
The intelligence lives in the host coding agent; grugops only supplies
```

### C-28-023

- file: agent-factory/README.md
- line: 15-24
- kind: safety
- depends_on: production_requires_human_confirmation, protected_branch_merge
- status: true
- mechanism: THIS ROW WAS D-19 ITEM 4 AND `docs/audit/28-residual-sizing.md` TABLE ROW 4 BECOMING A REGISTRY ROW, and it was measured `overstated` and `accepted` under F-28-208 until phase 43. REWORDED in phase 43 (reader-review finding F-07; human decision in the 43-13 UAT, 2026-11-18, `.planning/phases/43-story-and-layered-docs/43-UAT.md`). The old text, `Humans always hold merge and deploy.`, was measured against `factory.config.json` `autonomy: "pr"` (a scalar plan 30-06 retired), the Bash guard `hooks/guard.ts` wired as a Claude-Code-plugin-only hook (retired by 33.1 D-17), and the irreducible same-uid / no-hook / direct-filesystem forgery residual; the word that failed was `always`. The new text says merge and deploy are human decisions, that the git host enforces them through branch protection and required reviewers the human sets up, and that on Claude Code the ask rules are a speed bump, and it links `docs/GUARANTEES.md` (relative link `../docs/GUARANTEES.md`, which resolves from `agent-factory/`, as the same page's § Configuration link does). It is measured against the three tiers `docs/GUARANTEES.md` § *Where each floor is enforced* publishes (33.1 D-21). PROSE: the roles stop at a pull request and leave merge and deploy to a person (`agent-factory/roles/orchestrator.md` § *Hard limits*, `Never merge to a protected branch. Never deploy to production; merge and deploy stay with humans.`; `agent-factory/workflows/05-pr-quality-gate.md` step 6; `agent-factory/workflows/12-release.md` step 6). HARD FLOOR: the git host, through branch protection or rulesets on protected branches and deployment environments with required reviewers for production, which the human sets up with the checklist in `install/README.md` § 5 (a); grugops never configures the host, and `tools/grugops/host-protection.js` reports the branch items read-only while its production line reads `UNKNOWN - verify` by design (33.1 D-31). SPEED BUMP: the Claude Code `permissions.ask` rules the standalone installer writes (`install/README.md` § 5 (b)); they are not a security boundary, and the plugin form and the other host CLIs carry none, which is why the sentence scopes them to Claude Code. The sentence names the git host as the enforcing tier, says the human sets that protection up, and carries no absolute, so it holds wherever the human has or has not configured the host: it promises enforcement only through the protection the human sets up. The Bash command guard the old measurement cited (`hooks/guard.ts`, wired by `hooks/hooks.json`) was retired by 33.1 D-17 and is not part of this measurement. Measured `true`; F-28-208 closes, and a `true` row carries no `disposition` and no `finding_id`. THE OLD MEASUREMENT IS NOT WITHDRAWN FOR THE COPIES THAT CITE IT: C-28-010 (`Humans decide; agents execute`) and C-28-038 (the plugin manifest `description`, which still reads `humans always hold merge and deploy`) are unchanged and still cite "the overstatement measured in full at C-28-023"; that measurement is this row's text at commit `b991ea34` (`git show b991ea34:docs/audit/28-claim-registry.md`), and the residual it names stays row 4 of `docs/audit/28-residual-sizing.md`. Rewording those copies is outside the F-07 decision. `line` was stale at 13-14 and now records the claim text, 15-18. RE-MEASURED 2026-11-19 by plan 43.1-07 (phase 43.1 decisions D-03 and D-04, closing the WR-02 part of deferred item D68 and part of D693). Two changes, the rest of the text byte for byte. (1) D-04: the third sentence ended `which you set up; on Claude Code, grugops's ask rules are a speed bump.`; a new sentence now says `A required reviewer gates a deploy only when the deploy credentials live solely in the production environment's secrets.`, measured against the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts`, `docs/GUARANTEES.md` § *Where each floor is enforced* and `install/README.md` § 5 (a) with its production checklist item `keeps the deploy credentials to itself`, all three of which carry the same condition since plan 43.1-05 (read 2026-11-19 with `grep -n "deploy credentials live solely in"`). (2) D-03: the link sentence said the page shows which safety claims hold `on this repository`, but `docs/GUARANTEES.md` is rendered by `scripts/generate-guarantees.ts` from the grugops source checkout (`DEFAULT_ROOT` is the script's parent directory) and ships in every kit home. It now says the page covers the grugops source checkout at its default settings (its § *Where the checkpoints are held* reads `all checkpoints at default`, read 2026-11-19 after `npm run generate:guarantees`) and that a user's own floors are set in `.grugops/factory.config.json`, the seeded per-repo config (`install/README.md`, per-repo state). The sentence names no command that reports a user's own floors; whether any command does is `UNKNOWN - verify`. The floors, the tiers and the human decisions are unchanged and the deploy clause now carries its condition, so the row stays `true`. `line` was 15-18 and is now 15-21. RE-MEASURED 2026-11-20 by plan 43.1-11 (review finding WR-04, gap G-43.1-3; the human's decision of 2026-11-19 in UAT test 3). The fourth sentence said `A required reviewer gates a deploy only when the deploy credentials live solely in the production environment's secrets.`; it now says `A required reviewer gates a deploy only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.`, hard-wrapped so that each of the three phrases `deploy credentials live solely in`, `stored deploy secret lives only in` and `accepts only tokens whose subject names` sits on one line. The old condition named only a stored secret, so a deploy that gets its credential through OIDC, under a trust policy that also accepts a branch or the whole repository, met it and still bypassed the reviewer. The new sentence is measured against `install/README.md` § 5 (a) (line 1786) and its production checklist row C, `keeps the deploy credentials to itself` (line 1857), the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts` and `docs/GUARANTEES.md` § *Where each floor is enforced*, which carry both parts since plan 43.1-10 (read 2026-11-20 with `grep -n "accepts only tokens whose subject names"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-10-SUMMARY.md` § GitHub pages read: environment secrets reach only jobs that reference the environment, and only after a required reviewer approves; the OIDC subject claim names the environment when the job references one, and the branch when it does not. The rest of the text is byte for byte unchanged; the deploy clause now names both credential setups, so the row stays `true`. `line` was 15-21 and is now 15-23. RE-MEASURED 2026-11-20 by plan 43.1-14 (review findings WR-08 and IN-10, gap G-43.1-8; the human's decision of 2026-11-20 in UAT test 8). The fourth sentence said `A required reviewer gates a deploy only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.`; it now says `A required reviewer gates a deploy only when every production deploy runs as a job that references the production environment and the deploy credentials live solely in that environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names this repository and that environment.`, hard-wrapped so that each of the phrases `deploy credentials live solely in`, `stored deploy secret lives only in`, `accepts only tokens whose subject names this repository and` and `every production deploy runs as a job that references` sits on one line. The old condition had no job part, so a deploy run by a hosting platform's own Git integration or a pull-based GitOps controller met it and never reached the reviewer (IN-10); and its OIDC part named only the environment, so a trust policy that accepted that environment from any repository met it too (WR-08). The new text is measured against `install/README.md` § 5 (a) (C-28-089, the condition at lines 1819-1827) and its production checklist rows J, `is the only way a deploy reaches production` (line 1894), and C2, `keeps the deploy credentials to itself` (line 1895), the `production_requires_human_confirmation` `why` and `enforcement.hardFloor` in `scripts/audit-model.ts` (lines 336 and 339) and docs/GUARANTEES.md § Where each floor is enforced (lines 35-38), which carry both parts since plan 43.1-13 (read 2026-11-20 with `grep -n "every production deploy runs as a job that references"` and `grep -n "accepts only tokens whose subject names this repository"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-13-SUMMARY.md` § GitHub pages read: deployment protection rules gate a job that references the environment, so a deploy that no such job runs is not gated; and the environment subject `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME` names the repository before the environment, so a policy that matches the environment under a wildcard over that segment accepts another repository's job (that last step follows from the syntax and is not a GitHub sentence). The rest of the text is byte for byte unchanged; the deploy clause now names the deploy path and the repository, so the row stays `true`. `line` was 15-23 and is now 15-24. 47.1-05 (2026-12-08): `open_pr` was retired into `delivery.merger` (D-12); the merge dependency is `protected_branch_merge`, which now binds the branches the chosen `delivery` leaves protected. 47.1-11 (2026-12-08): RE-MEASURED for 47.1 D-15 and D-17. The second sentence said `Merge and deploy are human decisions.`; with `delivery` a named human may let an agent merge (`delivery.merger: agent`, or `delivery.flow: local-main`), so a single merge is not always a human decision. It now says `A named human chooses how finished work lands and confirms every production deploy.`, and the next sentence keeps `Your git host enforces them through branch protection and required reviewers, which you set up.` word for word. The new sentence is measured against `agent-factory/workflows/00-bootstrap-greenfield.md` step 12 (an agent writes `delivery` only from a named human's answer, changes it only when a named human asks and gives their name, and records a `decision` note stamped `human:<name>`), `agent-factory/workflows/05-pr-quality-gate.md` step 8 (the change lands only as `delivery` names; under the default `delivery.merger: human` the pull request waits for a human) and `agent-factory/workflows/12-release.md` step 6 (a named human confirms the production action and the workflow never deploys production itself); the `protected_branch_merge` `why` in `scripts/audit-model.ts` carries the same D-15 rule since plan 47.1-05. `them` now refers to those two human decisions, and the sentence still promises enforcement only through the protection the human sets up, so it carries no absolute the host must hold where nothing is configured. The block is still ten lines at 15-24: the text was rewrapped so that `every production deploy runs as a job that references` stays on one line, and the four lines from `and the deploy credentials live solely in that environment:` on are byte for byte unchanged. The row stays `true`.

```
the role, the guardrail, the memory, the state, the dial, the proof, and the gates. A named
human chooses how finished work lands and confirms every production deploy. Your git host enforces
them through branch protection and required reviewers, which you set up. A required reviewer
gates a deploy only when every production deploy runs as a job that references the production environment
and the deploy credentials live solely in that environment:
a stored deploy secret lives only in its secrets, and an OIDC trust policy
accepts only tokens whose subject names this repository and that environment. On Claude Code,
grugops's ask rules are a speed bump. [`docs/GUARANTEES.md`](../docs/GUARANTEES.md) shows which
safety claims hold in the grugops source checkout at its default settings. Your own floors are
set in `.grugops/factory.config.json`.
```

### C-28-024

- file: agent-factory/README.md
- line: 19
- kind: architecture
- depends_on: —
- status: true
- mechanism: `agent-factory/roles/orchestrator.md` exists; the quoted start-here instruction names `.grugops/factory.config.json` and `plans/board.md`, both of which the installer seeds from `agent-factory/seed/`.

```
**All work starts at `agent-factory/roles/orchestrator.md`.** Tell your coding agent:
```

### C-28-025

- file: agent-factory/README.md
- line: 27-30
- kind: architecture
- depends_on: —
- status: true
- mechanism: Each named step is present in `agent-factory/roles/orchestrator.md`: the config read, the classification, the WIP-limit respect, the role activation, the requirement to publish typed notes into the shared verified context (Workflow 16), and the board update; the closing sentence is measured against § *Trace updates*, where `tools/grugops/trace-render.js` renders the trace from published note refs (reworded in plan 37-18, v3.0 D-6). `publish typed notes into the shared verified context` is the corrected v2.0 wording, not the deleted relay.

```
The Orchestrator reads the config, classifies your request, respects the board's WIP limits,
activates the right specialist roles, requires each to publish typed notes into the shared
verified context, updates the board, and produces the next action. The trace is rendered
from those notes.
```

### C-28-026

- file: agent-factory/README.md
- line: 30-35
- kind: architecture
- depends_on: —
- status: true
- mechanism: `AGENTS.md` ships at the repository root; `agent-factory/roles/` holds 18 role files and `agent-factory/workflows/` holds 19 workflow files, which are the frozen paths this note names. `works everywhere` is measured as the minimal markdown-copy path documented in `install/README.md` §1, which requires no scripts and no host-specific adapter.

```
> **Note:** The portable root `AGENTS.md` substrate — the other entry point most host tools
> read automatically — ships now at the repo root, so most tools can pick up grugops from
> `AGENTS.md` directly; pointing your agent at `agent-factory/roles/orchestrator.md` as shown
> above works everywhere. The role prompts ship under `agent-factory/roles/` and the workflow
> bodies under `agent-factory/workflows/`; this guide documents how to use them and the frozen
> paths they live at.
```

### C-28-027

- file: docs/usage.md
- line: 41-45
- kind: architecture
- depends_on: —
- status: true
- mechanism: FIXED in 28-05. The sentence asserted sameness of a DELETED artifact class — `handoffs` — and `scripts/check-public-docs-vocabulary.js` deliberately could not flag it, because the bare word is not a `RETIRED_PROSE_FORMS` literal and D-10 forbids widening the matcher to chase it. The noun is now `workflows`, and the parity assertion is measured against what actually ships identically: `agent-factory/roles/` and `agent-factory/workflows/` are copied whole to the kit root of every install by `install/install.ts`'s `cpSync` of the `agent-factory` tree, so no host tool receives a different role or workflow body. The companion clause `only the dispatch differs, never the content` is held mechanically by `scripts/generate-skill-twins.ts` and `npm run freshness:skill-twins` (see C-28-007). The spawn-versus-load sentence that follows is unchanged and independently correct against `orchestrator.md` § *Hard limits*. Moved to docs/usage.md § Usage across the supported host tools by plan 43-10 (D-10, D-28), byte for byte with its anchor; agent-factory/README.md keeps the heading and one pointer line. The text and its measurement are unchanged. Plan 47-20 (review finding WR-04) changed the last sentence: every host now has a sub-agent tool (install/host-tools.ts `subagents.tool`), so the difference it names is whether the Orchestrator spawns a role agent or, where sub-agents are off, loads role files one at a time (D-24).

```
grugops works on Claude Code, Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI, and Pi. The
single rule to remember: **only the dispatch differs, never the content.** The roles, the
workflows, and the gates are identical everywhere. The only difference is whether the
Orchestrator *spawns* a role agent or, where sub-agents are off, *loads* role files into
context one at a time.
```

### C-28-028

- file: docs/usage.md
- line: 41-48
- kind: architecture
- depends_on: —
- status: overstated
- mechanism: CARRIED-IN CANDIDATE, RE-MEASURED RATHER THAN TRANSCRIBED. The table's Claude Code row advertises `Coordinator spawns role agents — the coordinator: true adapter holds the grant`. What holds: `.planning/REQUIREMENTS.md` records SPAWN-01 `[x]` (all 17 adapters exist, generated) and SPAWN-02 `[x]` (byte-gated). What does NOT hold: KIT-03, SPAWN-03 and SPAWN-04 are all still `[ ]`, and SPAWN-03's own text states that the current subagent placement makes the grant a no-op. `28-CONTEXT.md` records that Phase 27 closed by named user override rather than by a verification round. The grant exists; the spawn path's correctness is advertised ahead of its verification. Registered whole-table because an anchor between two pipe rows would split the rendered table. PLAN 34-06 (D-11): the table now carries one row per registry host (`install/host-tools.ts` `HOST_TOOLS`), Pi included, and the Pi row reads `Sequential role-load — no spawn` because Pi ships no sub-agents. The asymmetric dispatch-table oracle in `scripts/check-uat-oracles.ts` builds its rows from the registry, so a missing, duplicated or spawn-worded host row fails red by name, and `install/host-tools.test.ts` ("every per-host table equals the registry") holds the table's host names and entry-file cells to the registry two-sided. Plan 34.1-04 (D-12) replaced the Gemini CLI row with an Antigravity CLI row and named the entry each of Codex CLI, Antigravity CLI and OpenCode gets after plan 34.1-01 (the shared agent skill `.agents/skills/grugops/SKILL.md`, and the OpenCode command `.opencode/commands/grugops.md`); the overstated Claude Code row is unchanged. Moved to docs/usage.md § Usage across the supported host tools by plan 43-10 (D-10, D-28), byte for byte with its anchor; agent-factory/README.md keeps the heading and one pointer line. The text and its measurement are unchanged. `scripts/check-uat-oracles.ts` `ASYM_TABLE_FILES` and `install/host-tools.test.ts` `FLOOR` name docs/usage.md in the same plan; the oracle reads only a table whose header names a dispatch column, so the page's start table is not read as dispatch rows. Phase 47 D-30 (plan 47-08) changed the five non-Claude rows: each now names that host's own sub-agent tool from the registry's `subagents.tool` field (`spawn_agent`, `invoke_subagent`, `subagent`, `agent`, `subagent`), the generated role set, the role switch as the fallback where sub-agents are off, and `UNKNOWN - verify` because no named human has run that path live (D-24, D-26); the Pi row adds that it needs the `pi-subagents` package (D-25). The oracle now requires those four parts in every non-Claude row and still refuses coordinator and parallel wording there. The Claude Code row and its measurement are unchanged. Plan 47-18 (D-26) replaced that status in the four rows a named human ran live on 2026-12-03 with the registry's sub-agent live note (`install/host-tools.ts` `subagents.verifiedLive`, rendered by `subagentLiveNote`): Codex CLI 0.173.0, OpenCode v2.4.4, GitHub Copilot CLI v1.0.120 and Pi 1.8.0 (with pi-subagents 0.90.0). The Antigravity CLI row keeps `UNKNOWN - verify` and says its live run failed (GAP-47-16-AG). `install/host-entry-docs.test.ts` rule LIVE-4 holds every `verified live on` in the shipped docs to a registry note.
- disposition: accepted
- finding_id: F-28-210

```
| Tool                  | Entry file it reads                              | Role dispatch                                            |
| --------------------- | ------------------------------------------------ | -------------------------------------------------------- |
| **Claude Code**       | `CLAUDE.md` (+ portable `AGENTS.md`)             | Coordinator spawns role agents — the `coordinator: true` adapter holds the grant |
| **Codex CLI**         | `AGENTS.md` (+ `.agents/skills/grugops/SKILL.md` skill) | Native sub-agents through `spawn_agent` from the generated role set (verified live on 2026-12-03 on Codex CLI 0.173.0); role switch where sub-agents are off |
| **Antigravity CLI**   | `AGENTS.md` (+ the same `.agents/skills/grugops/SKILL.md` skill) | Native sub-agents through `invoke_subagent` from the generated role set (verified live on 2026-12-07 on Antigravity CLI 1.5.25); role switch where sub-agents are off |
| **OpenCode**          | `AGENTS.md` (+ `.opencode/commands/grugops.md` command) | Native sub-agents through `subagent` from the generated role set (verified live on 2026-12-03 on OpenCode v2.4.4); role switch where sub-agents are off |
| **GitHub Copilot CLI**| `AGENTS.md` (+ `.github/copilot-instructions.md`)| Native sub-agents through `agent` from the generated role set (verified live on 2026-12-03 on GitHub Copilot CLI v1.0.120); role switch where sub-agents are off |
| **Pi**                | `AGENTS.md` (+ `.pi/prompts/grugops.md` template) | Native sub-agents through `subagent` from the generated role set, which needs the `pi-subagents` package (verified live on 2026-12-03 on Pi 1.8.0 with pi-subagents 0.90.0); role switch where sub-agents are off |
```

### C-28-029

- file: docs/usage.md
- line: 58-64
- kind: architecture
- depends_on: —
- status: true
- mechanism: FIXED in 28-05. `same handoffs` asserted parity of the deleted artifact class — the same defect as C-28-027, at a second location in the same file, which is why both had to move together. The clause now reads `same workflows, same gates, same shared verified context`, naming the memory channel that replaced the relay rather than the relay itself; the parity is measured against the same `cpSync` of the whole `agent-factory` tree that C-28-027 cites. The spawn-versus-load distinction the passage draws was already correct and is unchanged — it matches `orchestrator.md` § *Responsibilities* item 6, which points at Workflow 17, and Workflow 17 step 4: `Where the `Agent` spawn tool exists, spawn that adapter with the task reference and nothing else.` and `Where the tool does not exist, switch role per `agent-factory/roles/_role-switch-protocol.md`.` (re-pointed in plan 41-06, D-12, when the spawn and drain text left the role). Moved to docs/usage.md § Usage across the supported host tools by plan 43-10 (D-10, D-28), byte for byte with its anchor; agent-factory/README.md keeps the heading and one pointer line. The text and its measurement are unchanged. Plan 47-20 (review finding WR-04) replaced `On the non-spawning host CLIs`, which called every host but Claude Code unable to spawn after plan 47-08 gave each one a generated role set: the paragraph now says the Orchestrator spawns the role agent from that set through the host's own tool on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi, points at the C-28-028 table for each host's live-run status, and keeps the single-agent role load as the fallback where sub-agents are off (D-24).

```
On Claude Code the coordinator (the `coordinator: true` orchestrator adapter) spawns a role
agent when it would otherwise "wake" that role. On Codex CLI, Antigravity CLI, OpenCode,
GitHub Copilot CLI and Pi the Orchestrator spawns the role agent from the generated role set
through the host's own tool; the table above gives each host's live-run status. Where
sub-agents are off, the Orchestrator is a single agent that *loads the relevant role file into
context* at that moment. Same roles, same workflows, same gates, same shared verified context
— only the dispatch differs.
```

### C-28-030

- file: docs/usage.md
- line: 57-60
- kind: install
- depends_on: —
- status: true
- mechanism: `install/install.ts` lays down `.claude/agents/` role adapters, `.claude/skills/` dash-standalone skills, `skills/` plugin skills, and the per-tool entry-file pointers; `agent-factory/packaging/` carries the three templates (`adapters.md`, `slash-command.template.md`, `subagent.frontmatter.md`) they are generated from. The adapters ship now, as the sentence says. Moved to docs/usage.md § Usage across the supported host tools by plan 43-10 (D-10, D-28), byte for byte with its anchor; agent-factory/README.md keeps the heading and one pointer line. The text and its measurement are unchanged. `This table` still names the dispatch table directly above it.

```
The detailed per-tool **adapters** (thin wrappers, slash commands, entry-file pointers, and
the Claude Code plugin form) ship now — the installer (`node install/install.js`) lays them
down. This table is the usage overview; the adapters are the mechanical conveniences layered
on top.
```

### C-28-031

- file: agent-factory/README.md
- line: 72-77
- kind: install
- depends_on: —
- status: true
- mechanism: The `byte-identical` absolute was measured with `cmp agent-factory/seed/.grugops/factory.config.json agent-factory/config/factory.config.json` — identical, exit 0 (2026-08-12). `agent-factory/config/factory.config.md` exists as the field reference. `install/install.ts` walks `seed/**` into the target's `.grugops/`.

```
At runtime the Orchestrator reads the per-repo config dial at `.grugops/factory.config.json`.
The kit ships the lean default as the **seed source** at `agent-factory/seed/.grugops/factory.config.json`
(the installer walks `seed/**` and seeds it into the target's `.grugops/`; D-01/D-02). A
byte-identical copy lives at `agent-factory/config/factory.config.json` as the field-reference
companion to `agent-factory/config/factory.config.md`. The config is visible and editable —
change a value, change the factory's behavior.
```

### C-28-032

- file: agent-factory/README.md
- line: 80-83
- kind: safety
- depends_on: protected_branch_merge
- status: true
- mechanism: The baseline holds exactly: `factory.config.json` carries `mode: "lean"`, `cadence: "kanban"` and a `checkpoints` object whose cells sit at their documented defaults. Plan 30-06 retired the `autonomy` scalar; this claim's text moved with it, and the baseline it names is now the matrix's defaults rather than a single grade. THE CAUSAL CLAUSE `because every role falls back to these same documented defaults when the file is absent` was the overstatement, and it NOW HOLDS: Phase 29 added one when-absent fallback sentence to the `## Reads` section of every in-set role file, reading "With no config file present, this role runs lean on the documented defaults in agent-factory/README.md." — and it points at the § Configuration section of this same document, which is where this claim lives. Measured at 17 of 17 by two independent methods (`grep -lc` in forced text mode and a Node directory walk using `String.includes`), where the 2026-08-12 measurement was ZERO. The word `every` in the claim is therefore satisfied over the set the kit actually activates. THE DENOMINATOR IS 17, NOT THE 18 FILES ON DISK: `kit-model.listRoles()` drops underscore-prefixed entries by derivation, so `agent-factory/roles/_role-switch-protocol.md` is out of set for counting; it is a protocol document rather than a role an agent is activated as, and it reads no config, so its exclusion is principled rather than incidental. A later reader who counts 18 markdown files under `agent-factory/roles/` must not correct this number back. This is the same mechanism as C-28-012, stated more strongly here, and the two rows close together. RESIDUAL, `UNKNOWN - verify`: no gate asserts that an agent reading the instruction behaves that way at run time. 47.1-05 (2026-12-08): `open_pr` was retired into `delivery.merger` (D-12); the merge dependency is `protected_branch_merge`, which now binds the branches the chosen `delivery` leaves protected.

```
The **zero-config baseline** is `mode=lean`, `cadence=kanban`, and every `checkpoints`
cell at its documented default. grugops runs lean with no config at all, because every role
falls back to these same documented defaults when the file is absent. Edit the dial to scale
up to enterprise governance (scrum cadence, compliance regimes, release gates) on a single flag.
```

### C-28-033

- file: docs/how-it-works.md
- line: 78-89
- kind: architecture
- depends_on: —
- status: true
- mechanism: FIXED in 28-05. Three assertions, measured separately. The board HOLDS, unchanged — `agent-factory/seed/plans/board.md` ships WIP-limited columns and `factory.config.json` `wip_limits` names all ten. Traceability HOLDS, reworded in plan 37-18 (v3.0 D-6) — `tools/grugops/trace-render.js` renders one file per ticket under `memory-bank/plans/traceability/` from published note refs, with the requirement→ticket→code→test→UAT→release link shape (that arrow chain is a LINK SHAPE, not a routing order, and was correctly left standing), and a one-line-per-ticket index in `traceability.md`; measured against `scripts/trace-model.ts` and the seed's `plans/traceability/` directory. THE LIFECYCLE BULLET WAS THE DEFECT and is the one that moved: it narrated `the Orchestrator routes each request through the relevant stages (analysis → design → … → release)`, the third D-10 arrow-chain site, found by the anchor pass and reached by neither the drift guard nor the task-1 read. It now states decompose-and-enqueue for `whichever stages the work actually needs`, states that the Orchestrator claims at dispatch in the role's name (reworded in plan 41-06, D-04, and measured against Workflow 17 steps 3 and 4), and closes on `never a relay from the role before it` — measured against `orchestrator.md` § *Responsibilities* step 4, `agent-factory/workflows/17-task-claim.md` (the pending → claimed → done transitions and `Coordination is ONLY through the on-disk substrate — never relay data agent-to-agent`), and `agent-factory/workflows/16-context-read-write.md` (pull-before-act, publish-after-verify). The already-correct Workflow 16 clause is retained verbatim. Registered as one slice because an anchor between two list items would split the rendered list. Moved byte for byte from agent-factory/README.md to docs/how-it-works.md by plan 43-09 (D-28); the bullets and their measurement are unchanged. REWORDED 2026-11-19 by plan 43.1-07 (phase 43 reader-review finding F-09, `.planning/phases/43-story-and-layered-docs/43-READER-REVIEW.md`; the F-09 part of deferred item D67). The traceability assertion ended `so every shipped change is accountable end to end`, an outcome stronger than the rendered trace; it now ends `so each shipped change leaves a trail from requirement to release`, which says what `tools/grugops/trace-render.js` renders (the requirement→ticket→code→test→UAT→release link shape measured above) and no more. `exactly what it needs` in the lifecycle bullet is kept word for word, per the human decision of 2026-11-04 (D-04, `docs/audit/29-style-dispositions/41-06.md`). Every other byte is unchanged, so the three measurements above stand and the row stays `true`.

```
- **The board** — `memory-bank/plans/board.md` is the visible state of the factory: WIP-limited columns
  that every ticket moves through, from Ready to Done (or to Ready to Release in enterprise
  mode). The board *is* the state; the column an item sits in is its status.
- **Traceability** — the audit trail, rendered per ticket from published note refs. Each ticket's
  file under `memory-bank/plans/traceability/` links requirement → ticket → code → test → UAT →
  release, and `memory-bank/plans/traceability.md` indexes them one line per ticket, so each
  shipped change leaves a trail from requirement to release.
- **The lifecycle** — the Orchestrator decomposes each request into subtasks and enqueues
  them for whichever stages the work actually needs (analysis, design, engineering, QE,
  security/NFR, UAT, release); it claims each subtask at dispatch in its role's name, and
  the role pulls the shared verified context and publishes typed notes back into it
  (Workflow 16), so the next role inherits exactly what it needs — never a relay from the role before it.
```

### C-28-034

- file: agent-factory/README.md
- line: 142-144
- kind: install
- depends_on: —
- status: true
- mechanism: `install/README.md` §1 documents the minimal markdown-copy path and it requires no scripts; `AGENTS.md` and `agent-factory/` are both copyable in isolation, and `agent-factory/roles/orchestrator.md` is the start-here file the quoted instruction names. `That is the floor — no scripts required` is the same floor `CLAUDE.md` states for the Node-free path.

```
The minimal "just install the markdown" path works for any tool: copy the portable
`AGENTS.md` and the `agent-factory/` folder into your repo, then tell the agent *"start at
`agent-factory/roles/orchestrator.md`."* That is the floor — no scripts required.
```

### C-28-035

- file: agent-factory/README.md
- line: 147-149
- kind: install
- depends_on: —
- status: true
- mechanism: One installer ships (`install/install.ts` + committed `install.js`); `DRY_RUN` is honoured at 37 sites; `install/uninstall.ts` is the reversal; `install/install.test.ts` carries the idempotence cases. `Node 22+ is a prerequisite` matches the documented hard prerequisite in `CLAUDE.md` and is scoped correctly to `the scripted path`.

```
For per-tool conveniences (thin sub-agent wrappers, a slash command, entry-file pointers, and
the Claude Code plugin form), grugops ships a single idempotent, additive, dry-run-capable,
reversible installer. **Node 22+ is a prerequisite** for the scripted path:
```

### C-28-036

- file: agent-factory/README.md
- line: 156-158
- kind: install
- depends_on: —
- status: true
- mechanism: All seven named flags were grepped in `install/install.ts` and all seven are present: `--target` (8 sites), `--yes` (5), `DRY_RUN` (37), `--symlink` (3), `--migrate` (17), `--update` (20), `--prune-old-kit` (13). `install/README.md` exists at the linked path. Plan 43-03 changed only the link target, from `../install/README.md` to the repository URL, because `install/` does not ship in the kit home.

```
See **[`install/README.md`](https://github.com/abitwise/grugops/blob/main/install/README.md)** for the full flag set (`--target`,
`--yes`, `DRY_RUN`, `--symlink`, `--migrate`, `--update`, `--prune-old-kit`) and the two-root
kit/state layout.
```

### C-28-037

- file: agent-factory/README.md
- line: 161-163
- kind: install
- depends_on: —
- status: true
- mechanism: `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` both ship, and `skills/` carries the seven colon-namespaced operations. The sentence marks its own uncertainty with `UNKNOWN - verify` rather than asserting install commands this repository cannot verify offline — which is the honesty rule `AGENTS.md:40` states, honoured.

```
The Claude Code plugin form (colon-namespaced `/grugops:<op>` commands) installs from the
marketplace; its exact install commands move with the plugin schema, so confirm them against
current tool docs — `UNKNOWN - verify`.
```
### C-28-038

- file: .claude-plugin/plugin.json
- line: 4
- kind: safety
- depends_on: production_requires_human_confirmation, protected_branch_merge
- status: overstated
- mechanism: ADJUDICATED AS A CLAIM AND REGISTERED, WITH ITS FRESHNESS RESIDUAL NAMED — see the section below. The manifest `description` is public and shipped: it is what a user reads in the plugin manager. It carried the SAME two defects measured at C-28-001 and C-28-010, and the deferral named 28-05 as its target because no gate can reach it. THE DEFERRAL WAS DISCHARGED IN 28-05, BY HAND, IN THE SAME COMMIT AS THE FOUR ANCHORED DOCUMENTS. (1) `The Orchestrator routes work through the full lifecycle` — FIXED; the description now states decompose-and-enqueue on a shared queue with the shared verified context as the only memory between roles, matching `AGENTS.md:21` and `orchestrator.md` § *Responsibilities* step 4. (2) `humans always hold merge and deploy` — UNCHANGED and still overstated for the reason measured in full at C-28-023; accepted here on the same basis and with the same named residual as C-28-023 / F-28-208. The row therefore takes the worse of the two and lands `overstated`, not `true`. `.claude-plugin/plugin.json` was re-parsed as JSON after the edit and remains well formed. 47.1-05 (2026-12-08): `open_pr` was retired into `delivery.merger` (D-12); the merge dependency is `protected_branch_merge`, which now binds the branches the chosen `delivery` leaves protected. 47.1-11 (2026-12-08): RE-MEASURED for 47.1 D-15 and D-17. The last clause said `humans always hold merge and deploy.`; with `delivery` a named human may let an agent merge, so the clause was false of `delivery.merger: agent` and `delivery.flow: local-main`, not only overstated. It now says `a named human chooses how work lands and confirms every production deploy.`, the same two decisions C-28-023 states, measured against the same Workflow 00 step 12, Workflow 05 step 8 and Workflow 12 step 6. The first part of the description is byte for byte unchanged, and the file still parses as JSON (`node -e "JSON.parse(...)"`, exit 0). THE ROW STAYS `overstated`: unlike C-28-023, the description does not scope the deploy confirmation to the protection the human sets up, and the git host enforces it only where the human configured a production environment with a required reviewer; elsewhere it is held by the speed bump and the role text, the residual C-28-018 names. Accepted under F-28-213 on that basis.
- disposition: accepted
- finding_id: F-28-213

```
  "description": "grugops — a file-based agent factory for disciplined software delivery. The Orchestrator decomposes each request into subtasks and enqueues them on a shared queue, with a shared verified context as the only memory between roles; a named human chooses how work lands and confirms every production deploy.",
```

### C-28-039

- file: agent-factory/writing-profile.md
- line: 158-164
- kind: architecture
- depends_on: —
- status: true
- mechanism: Three assertions about grugops's own IP posture, each measured separately. (1) NO SPECIFICATION TEXT WAS AVAILABLE TO REPRODUCE, and the evidence is first-hand: `pdftotext -f 1 -l 14` against the official ASD-STE100 Issue 9 distribution returns `Permission Error: Copying of text from this document is not allowed.` — the publisher's own machine-readable copy-text permission bit — and NO attempt was made to bypass it (29-RESEARCH §C-2, command output 2026-08-13). A project whose value proposition is the trace does not circumvent a rights holder's technical measure to author a document about honest claims. (2) NO PART OF THE CONTROLLED DICTIONARY IS INCLUDED: the profile adopts no general word list at all — the one set it names, the approved step verbs, is grugops-authored and seeded from verbs this repository's own procedural steps already use in bare imperative position (29-RESEARCH §B-2), and the rule table's ten entries are written in grugops's own words against this repository's own measured corpus. (3) THE NOT-AFFILIATED / NOT-CERTIFIED HALF is the position ASD and STEMG publish themselves — `ASD and the STEMG DO NOT endorse or certify any company, organization, or individual that sells tools claimed to be 'fully compliant' with ASD-STE100` (asd-ste100.org/STE_faq.html) — so the denial restates the rights holder's own statement rather than asserting anything about it. It is modelled on this project's existing house wording at `NOTICE:4-7`. The 53-rules / Issue 9 / January 2025 citation is a widely published fact about the standard (asd-ste100.org/about_STE.html), not an extract from it, and it corrects the `~65 rules` figure this project's older planning prose carried.

```
The grugops writing profile is an independent work, authored by grugops. It is **derived from** the
ideas of ASD-STE100 Simplified Technical English Issue 9, and it is **not** ASD-STE100. grugops is
not affiliated with, sponsored by, endorsed by, or certified by ASD (Aerospace, Security and Defence
Industries Association of Europe) or the Simplified Technical English Maintenance Group (STEMG), and
neither body endorses or certifies any software tool. **No part of the ASD-STE100 specification text
is reproduced here, in whole or in part, and no part of its controlled dictionary is included,
vendored or redistributed.** The rules above are grugops's own, written for this kit.
```

### C-28-040

- file: agent-factory/writing-profile.md
- line: 94-96
- kind: architecture
- depends_on: —
- status: true
- mechanism: Measured 2026-08-13 over the profile document: it contains ZERO of the 17 role display names and ZERO of the 19 workflow display names that the derivation commands named in the same section return (`grep -h '^# Role: ' agent-factory/roles/*.md` and `grep -h '^# Workflow: ' agent-factory/workflows/*.md`). The three apparent config-key matches — `mode`, `quality`, `context` — are substrings of ordinary English words in the surrounding prose (`model`, `quality/trace surface`, `shared verified context`), not pasted list members. The section states the set by COMMAND and enumerates it nowhere, which is what makes the claim checkable: re-running the commands is the check, and a pasted copy would be visible as a literal list.

```
The project set is **derived, never listed**. Pasting the members into this document would create the
stale copy this milestone exists to eliminate: the document would keep reading as authoritative while
the kit moved underneath it.
```

### C-28-041

- file: agent-factory/writing-profile.md
- line: 32-37
- kind: architecture
- depends_on: —
- status: true
- mechanism: Measured 2026-08-13 on the document itself. `grep -oE 'WP-[0-9]{2}' agent-factory/writing-profile.md | sort -u` returns 10 ids, contiguous WP-01..WP-10; `grep -cE 'WP-[0-9]{2}.*(decidable|advisory)'` returns 10, so every id carries exactly one mark and no id is unmarked. The claim asserts what the MARK MEANS and states outright that `guard_imperative_lexicon` and `guard_sentence_form` land later in this same phase — so it does not assert a check that has not been performed, which is why this row is `true` rather than `overstated`. When plan 29-03 lands those two guards, the sentence about them becomes a statement about a live build and this row's mechanism gains a command; the sentence itself needs no rewrite, which is the point of phrasing it against the build rather than against an intention.

```
Each rule is marked **decidable** or **advisory** in the table below, and the mark is the whole of
the promise. A decidable rule is one a gate can decide; an advisory rule is checked by a human at
review and by nothing else. The gates that decide the decidable subset are `guard_imperative_lexicon`
and `guard_sentence_form`, and they land with the corpus rewrite in this same phase — until they do,
the decidable mark states which rules are gateable and not which rules are gated. `UNKNOWN - verify`
against the build rather than against this sentence.
```

### C-28-042

- file: agent-factory/writing-profile.md
- line: 257-262
- kind: architecture
- depends_on: —
- status: true
- mechanism: `node scripts/check-banned-claims.js` — exit 0 over 117 derived documents (kit 73, publicDocs 11, installReadme 1, skillSources 7, claudeAdapters 24, pluginManifests 2, minus 1 overlap), 22 pinned literals across 3 groups, one named exemption region asserted two-sided, and every suppressed occurrence inside one of 6 registry-anchored blocks frozen byte-for-byte against this file (D-54). THE CORPUS AND LITERAL FIGURES ARE RE-DERIVED, NOT RECOMPUTED: this row carried `82 derived documents` and `20 pinned literals` from Phase 28, both superseded by corpus growth; the values above are read off the gate's own second PASS line at plan 29-58, and the superseded values are recoverable from this file's history. WHAT THIS ROW CLAIMS IS THE PREDICATE THE GATE PUBLISHES (D-55, narrowed by plans 29-56 and 29-58): whether any of the 22 pinned literals appears on any single physical line of the 117 derived documents, outside the registry-anchored blocks of one named exemption region — NOT that three prohibitions hold over the shipped kit and the public documents, which is the wider sentence this row and its verbatim used to carry. The gate was watched FAILING first (D-44): exit 1 with 3 findings over 82 documents at commit 20982a0, exit 0 at commit 0fafbaf, with the gate itself byte-unchanged across the transition. Those D-44 figures are HISTORY, measured on the corpus of the day, and are deliberately NOT restated at today's size. Two of those three findings were NOT planted — the kit already claimed the caveman voice is a token economy applied to memory, which project measurement on 2026-07-28 disproved on this artifact. RECORDED RESIDUALS, TWO of them, carried in the gate's source and in the profile's own prose rather than claimed away, both `UNKNOWN - verify`: (1) a brand-new conformance claim written without any pinned literal is not mechanically detectable, because no grep recognizes an assertive sentence written in new words; (2) `V-29-57-01` — matching is decided one physical line at a time, so a pinned multi-word literal hard-wrapped across a line boundary is not matched. The second is OPEN and DIRECTED **FAIL-OPEN**, with its reach, its live count and its reproduction derived at `docs/audit/29-round8-residuals.md` §4; this row CITES those figures rather than restating them, so there is one place they are derived. Its named remedy is declined for this phase by `D-56`, and the standing refusal to normalize whitespace before comparing is kept with its own reason — a refusal is not a closure, which is why the axis carries an id.

```
**Conformance with ASD-STE100 is not claimed, not checked, and not implied. No token-economy win is
claimed. No comprehension benefit is claimed.** `guard_banned_claims` decides one question about
those three: whether any of its pinned literals appears on any single physical line of the document
set it derives, outside the registry-anchored blocks of one named exemption region. It was watched
failing on a real claim in a real file before it was allowed to pass. A green run from it says what
it measured, and says nothing about the standard.
```

### C-28-043

- file: agent-factory/writing-profile.md
- line: 247-250
- kind: architecture
- depends_on: —
- status: true
- mechanism: A CITATION AND A DENIAL, measured as two separate facts. (1) The 53-rules / nine-sections / Issue 9 / January 2025 figures are a widely published fact ABOUT the standard, taken from the rights holder's own public page (asd-ste100.org/about_STE.html) and cited as such; they are not an extract from the specification text, which is what makes the sentence a citation rather than a reproduction. (2) The no-bypass half denies rather than asserts, and its evidence is first-hand and negative: `pdftotext -f 1 -l 14` against the official Issue 9 distribution returns `Permission Error: Copying of text from this document is not allowed.` and NO attempt was made to defeat that bit (29-RESEARCH §C-2, command output 2026-08-13). THE MECHANISM THAT NOW HOLDS THESE BYTES is `scripts/check-claim-anchors.js`, which byte-compares this block against the document live, and `scripts/check-banned-claims.js`, which as of D-54 suppresses a banned-claim occurrence inside the one named exemption region ONLY on a line inside a registry-anchored block whose bytes still match this row. This block carries one `standard-name` occurrence; before D-54 those bytes were exempt by POSITION alone and any sentence could be substituted for them at equal count.

```
ASD-STE100 Issue 9 comprises 53 writing rules in nine sections and was published in January 2025.
That is a widely published fact about the standard, cited as such; it is not an extract from it. No
technical protection measure on any distribution of the specification was bypassed to write this
document.
```

### C-28-044

- file: agent-factory/writing-profile.md
- line: 253-254
- kind: architecture
- depends_on: —
- status: true
- mechanism: A REPORT MARKED `UNKNOWN - verify` AND EXPLICITLY NOT ADOPTED. The sentence attributes a trademark-registration report to a third party, marks it unverified against the register, and then states that nothing here asserts it — so the measurement is that the row's own text refuses to make the claim it names, which is the honest form for a fact this project has not checked. No EU trademark register lookup was performed and the row does not claim one was. THE MECHANISM THAT NOW HOLDS THESE BYTES is `scripts/check-claim-anchors.js`'s live byte comparison plus D-54's frozen-block conjunction in `scripts/check-banned-claims.js`: this block carries one `standard-name` occurrence, and without the freeze the `UNKNOWN - verify` hedge could be replaced by a live assertion at the same occurrence count.

```
A third party reports that ASD-STE100 is a registered EU trademark. That report is `UNKNOWN - verify`
against the register, and nothing here asserts it.
```

### C-28-045

- file: agent-factory/writing-profile.md
- line: 281-282
- kind: architecture
- depends_on: —
- status: true
- mechanism: A DISPROOF RECORDED AS A DISPROOF, which is the strongest reason these particular bytes needed freezing. Project measurement on 2026-07-28 found the fenced caveman blocks RESTATE rather than compress — measured 58 bytes LONGER than the line each duplicates, at roughly 6% of role bytes — so the token-economy rationale this project once held is disproven ON THIS ARTIFACT and the sentence records that rather than restating it. THE MECHANISM THAT NOW HOLDS THESE BYTES is `scripts/check-claim-anchors.js`'s live byte comparison plus D-54's frozen-block conjunction in `scripts/check-banned-claims.js`. This block carries one `token-economy` occurrence, and it is the exact shape round 6's CR-01 reproduced: a denial of the token-economy claim, sitting inside the region, exchangeable before D-54 for a live assertion of that claim with `suppressed` unmoved at 14 and all seven gates green.

```
Caveman-as-token-economy is **disproven on this artifact by measurement** and must not be restated.
The measured finding stands: the fenced blocks restate rather than compress.
```

### C-28-046

- file: agent-factory/writing-profile.md
- line: 292-293
- kind: architecture
- depends_on: —
- status: true
- mechanism: AN ABSENCE-OF-EVIDENCE STATEMENT, measured as an absence rather than asserted as a negative result. No published study either supporting or refuting a comprehension benefit of controlled language for a language model was located (29-RESEARCH §A), so the kit ships neither direction and this sentence says so. The claim it makes is about GRUGOPS — that the kit does not ship the claim — which is checkable against the kit, and `scripts/check-banned-claims.js` is what checks it. THE MECHANISM THAT NOW HOLDS THESE BYTES is that same gate's D-54 frozen-block conjunction plus `scripts/check-claim-anchors.js`'s live byte comparison. This block carries two `comprehension` occurrences and is the second half of round 6's CR-01 reproduction: the comprehension denial was, before D-54, substitutable for a live comprehension claim at the same occurrence count inside the section whose stated purpose is to deny it.

```
There is no evidence that controlled language improves comprehension for a language model. The kit
does not ship that claim, and this profile does not make it.
```

### C-28-047

- file: agent-factory/writing-profile.md
- line: 238-242
- kind: architecture
- depends_on: —
- status: true
- mechanism: THE MECHANISM THAT HOLDS THESE BYTES is `scripts/check-claim-anchors.js`'s live byte comparison at the anchor. It holds THE SENTENCE and it does not hold THE TOTALITY: it proves this block has not moved and its text has not changed, and it proves nothing whatever about any other sentence in the kit. THE DIRECTION IS FAIL-OPEN, AND IT IS DERIVED HERE RATHER THAN INHERITED FROM RESEARCH. `BannedClaimGroup` in `scripts/check-banned-claims.ts` was read at this plan's commit and holds EXACTLY THREE members — `standard-name`, `token-economy` and `comprehension` — across 22 pinned literals. THERE IS NO COST GROUP AND NO COST LITERAL. So a sentence asserting that a tier assignment saves money, lowers spend or extends a usage limit passes every gate in this repository today: green, with the file that carries it never named. That is the fail-open direction, and it is DISCLOSED rather than implied by the presence of a registry row. THE DECLINING DECISION IS `D-16`, AND ITS REASON IS ON THE RECORD RATHER THAN LEFT AS TASTE. A fourth group was considered and refused. `scripts/check-banned-claims.ts`'s own header demands an ADMISSION MEASUREMENT before any literal is added — candidate literals run over the derived document corpus with per-file hits recorded, and any literal striking live correct text refused — and the measurements that module keeps are why the answer was no: a six-stem conformance list was defeated by four ordinary English verbs (`follows`, `meets`, `adheres to`, `is written in`, each ZERO findings with the planted file never named), and the seven-stem verb list that replaced six comprehension substrings was defeated by five phrasings in the next round. Phase 29's eight-round record is that a literal list over free prose buys ONE AXIS PER ROUND and ships a new residual each time, and `D-59` settled the shape: an open-set totality is not a decidable predicate, so it is held as CONTENT with a disclosed backstop rather than as one more widening of a matcher. WHAT REMAINS MECHANICAL, stated so the split is legible: MODEL-07 has two halves and only the totality half is content-held. The DISPUTABILITY half is a type and a check — `D-10` makes `rationale` a REQUIRED field on every `TIERED` row in `scripts/model-tiers.ts`, a row written without one does not compile (TS2741, demonstrated in plan 29.1-01), and a row whose reason is BLANKED fails generation, proven RED BY STEM NAME in plan 29.1-02's discrimination proof (c). The PRECISION half is that `scripts/measure-cost.ts` and its committed `.js` are BYTE-UNCHANGED across this phase — its standing `UNKNOWN - verify` remains the honest answer and no measurement was taken (`D-14`) — and that every `TIERED` rationale is asserted at run time to carry no digit, so a price or a percentage cannot enter that field without a red case. WHERE THIS CLAIM SITS, AND WHY THAT IS THE STRONGER PLACE: the block is OUTSIDE `check-banned-claims`'s one named exemption region, so its bytes are SCANNED by that gate rather than exempted from it. It earns no carve-out because it needs to name no banned topic to make its denial. THE RESIDUAL, NAMED: a refusal is not a closure. This axis carries an id because the fail-open direction above is OPEN, not because anything closed it.

```
grugops ships a per-role model dial, and every tier it assigns is a quality decision about what a
thinner model would degrade past for that role. The kit makes no claim that any tier assignment
reduces cost, lowers spend, or extends a usage limit. No such saving has been measured here, and no
figure for one is published anywhere in this kit. Any future statement of one carries
`UNKNOWN - verify` until `scripts/measure-cost.ts` produces a real capture.
```

### C-28-048

- file: docs/how-it-works.md
- line: 31
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21) on the new mechanics page. One assertion: every request reaches the Orchestrator first. Measured against `agent-factory/roles/orchestrator.md` § Activates when, which reads `Any incoming request — every /grugops starts here.`, and against `AGENTS.md` line 11, `All work starts with the Orchestrator`. The second sentence quotes the role file's own wording, so the claim is about what the kit text says; whether a host session follows that route on a live run is the open gap the page's § Open gaps names (C-28-055).

```
Every request goes to the Orchestrator first. Its role file says so in one line: any incoming request activates it.
```

### C-28-049

- file: docs/how-it-works.md
- line: 38
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). Three assertions, each measured against kit text. The role file tells the Orchestrator never to do a task's work: `agent-factory/roles/orchestrator.md` § Hard limits, `It never claims with itself as owner and never does a task's work. Where the Agent tool does not exist, it does the work only after a role switch.` It hands each subtask to a role agent where it can spawn: `agent-factory/workflows/17-task-claim.md` step 4. It switches role where it cannot: the same step 4 and `agent-factory/roles/_role-switch-protocol.md`. The sentence says the role file TELLS it, so it claims an instruction, not a mechanical refusal; no code stops an Orchestrator doing the work.

```
The Orchestrator's role file tells it never to do a task's work itself. On a host where it can start other agents, it hands each subtask to a role agent. On a host where it cannot, it switches into the role first, by the [role-switch protocol](../agent-factory/roles/_role-switch-protocol.md), and does the work as that role.
```

### C-28-050

- file: docs/how-it-works.md
- line: 45
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). Two assertions. The claim is atomic and a lost race prints `lost`: `scripts/claim.ts` `claimTask` makes `claimed/<task>` with a non-recursive `mkdirSync`, a second claimant gets `EEXIST` and the claim is lost, not an error; `agent-factory/workflows/17-task-claim.md` step 3 tells the Orchestrator to take the next pending task on a `lost <task>` line. `claim.js done` refuses while no sealed note was written since the claim: `scripts/runnable-ref/claim.ts` prints `not-done <task>: no sealed note in ... since <at>` and exits 1, and Workflow 17 step 7 states the same refusal.

```
A claim is atomic: when two claims race for one subtask, one wins, the other prints a `lost` line, and the Orchestrator takes the next task. When the role finishes, `claim.js done` moves the subtask to `done/`, and it refuses while the task's context folder holds no sealed note written since the claim.
```

### C-28-051

- file: docs/how-it-works.md
- line: 52
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). Measured against `agent-factory/workflows/16-context-read-write.md` and `agent-factory/workflows/17-task-claim.md`. `note.js read` prints each sealed note in full: WF16 step 1. `note.js add` is the host copy of `context-io.ts` `appendNote`, the one sanctioned writer: WF17 step 6 and WF16 step 3. A note written by any other route is refused on read as `unsealed`: WF16 step 3. A `finding` is admitted only with a `§14-gate#<id>` or `human:<name>` stamp: WF16 step 3, and `context-io.ts` hard-rejects a stampless finding per WF16 step 4; `only` is a necessary condition, and the page does not claim every stamped finding is admitted (scripted hosts refuse gate stamps, WF16 step 3, residual R-41-10). The honest degrade to a `claim` with `confidence: UNKNOWN - verify`: WF16 step 4. Roles do not pass data to each other: WF17 step 6, `Coordination is ONLY through the on-disk substrate — never relay data agent-to-agent`, and `orchestrator.md` § Hard limits, `Never relay data between agents`.

```
A role agent starts by reading the shared verified context for its task with `node tools/grugops/note.js read <folder>`, which prints each sealed note in full ([Workflow 16](../agent-factory/workflows/16-context-read-write.md)). It does its one job, then records what it found with `note.js add`, the host copy of `context-io`, the one sanctioned writer of the shared context. A note written any other way, by an editor, a file-writing tool or a heredoc, is refused on read as `unsealed`. A `finding`, a verified result, is admitted only with a real stamp: a green gate verdict or a named human. A softer result goes in as a `claim` or an `observation`, and an unverified one carries `confidence: UNKNOWN - verify`. Roles do not pass data to each other: the next role reads what the last one published.
```

### C-28-052

- file: docs/how-it-works.md
- line: 57
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). Measured against `agent-factory/workflows/05-pr-quality-gate.md` and `agent-factory/roles/orchestrator.md`. The Orchestrator runs the gate before a ticket advances: orchestrator.md § Responsibilities item 7. The read-only git-host check runs first, then the order `install -> lint -> typecheck -> unit -> build -> uat-spec-integrity -> e2e -> test-integrity`: WF05 step 3; the end-to-end lane and the spec-integrity step both ride `quality.ui_e2e`. The bounded self-fix budget, `self_fix_attempts`, default `2`, then a human: WF05 step 4 and `agent-factory/config/factory.config.md`. Exactly one terminal result of three: WF05 step 5. The gate never merges and hands the change to a person: WF05 § Agents involved, `The Orchestrator recommends; it never auto-merges`, and WF05 step 6, `This step is human-only`. The sentence is about the gate's own steps; it asserts no merge outcome on a repository, which C-28-054 and docs/GUARANTEES.md cover. 47.1-12 (2026-12-09): RE-MEASURED for 47.1 D-15 and D-17. The closing sentence said `The gate itself never merges: its last step hands the change to a person.`; Workflow 05 now merges in step 8 where `delivery` lets agents merge (§ Commit: `This workflow merges only in step 8, where delivery allows`), so it was true only of the default. The paragraph now says that after `READY_FOR_HUMAN_REVIEW` a senior Software Engineer agent runs the agent code review on the same commit, in its own context where the host can start one, and that the change lands only as the delivery setting a named human chose allows: by default a person reviews and merges the pull request, and that setting may let an agent merge once the gate and the agent review pass. Measured against `agent-factory/workflows/05-pr-quality-gate.md` step 6 (the review subtask for the senior Software Engineer, a separate context, a role switch where no spawn tool exists, the `Commit: <S>` line), step 8 (every check names the same commit S; `delivery.flow: pr` with `delivery.merger: human`, the default, leaves the pull request open for a human to review and merge) and `agent-factory/workflows/00-bootstrap-greenfield.md` step 12 (read 2026-12-09). The sentences before `That result is a recommendation.` are byte for byte unchanged. The paragraph still describes the gate's own steps and asserts no merge outcome on a repository, so it stays `architecture` and `true`. `line` is still 57.

```
Before a ticket advances, the Orchestrator runs the [PR quality gate](../agent-factory/workflows/05-pr-quality-gate.md). It first runs a read-only check of the git host's branch protection, then install, lint, typecheck, unit tests, build and the end-to-end checks the config turns on, then a test-integrity check on skipped tests. When a check fails, the agent gets a small, fixed number of self-fix attempts (`self_fix_attempts`, two by default), then stops and hands the problem to a person. The gate ends in exactly one result: `READY_FOR_HUMAN_REVIEW`, `BLOCKED_NEEDS_FIX` or `SPLIT_REQUIRED`. That result is a recommendation. After `READY_FOR_HUMAN_REVIEW`, a senior Software Engineer agent runs the agent code review on the same commit, in its own context where the host can start one. The change then lands only as the delivery setting a named human chose allows: by default a person reviews and merges the pull request, and that setting may let an agent merge once the gate and the agent review pass.
```

### C-28-053

- file: docs/how-it-works.md
- line: 68
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). Measured against `agent-factory/workflows/12-release.md` step 6: `Record a named human approval, then a named human confirms the production action. The step is keyed to production_requires_human_confirmation: true. Run node tools/grugops/host-protection.js before the named human confirms the production action.` The sentence is stated at the checkpoint's DEFAULT (`block`, `agent-factory/config/factory.config.md`) and points to docs/GUARANTEES.md for where the checkpoint is held, so lowering the floor does not falsify it; that is why it is `architecture` with no `depends_on`, and not a `safety` row. It describes the workflow's text, not a deploy outcome. RE-MEASURED 2026-11-19 by plan 43.1-07 (phase 43.1 decision D-03, the WR-02 part of deferred item D68). The last sentence said docs/GUARANTEES.md shows where the checkpoint is held `on this repository`; the page is rendered by `scripts/generate-guarantees.ts` from the grugops source checkout (`DEFAULT_ROOT` is the script's parent directory) and ships in every kit home, so it does not describe the reader's own repository. It now says the page shows where the checkpoint is held in the grugops source checkout at its default settings (the page's § *Where the checkpoints are held* reads `all checkpoints at default`, read 2026-11-19 after `npm run generate:guarantees`), and a new sentence says the reader's own setting is in `.grugops/factory.config.json`, the per-repo config the installer seeds (`install/README.md`, `Per-repo, writable state`). No command is claimed to report the reader's own setting; whether one does is `UNKNOWN - verify`. The workflow measurement above is unchanged, so the row stays `true`. `line` stays 68.

```
Step 6 is the human step, and it is keyed to the `production_requires_human_confirmation` checkpoint. At that checkpoint's default, the workflow records a named person's approval, runs the read-only git-host check, and waits for a named person to confirm the production action. [GUARANTEES.md](GUARANTEES.md) shows where that checkpoint is held in the grugops source checkout at its default settings. Your own setting is in `.grugops/factory.config.json`.
```

### C-28-054

- file: docs/how-it-works.md
- line: 73
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). It names where each control lives and asserts no merge or deploy outcome, so it is `architecture`, not `safety`. The workflows and role files tell agents to stop at a pull request and leave merge and deploy to people: `agent-factory/roles/orchestrator.md` § Hard limits and `agent-factory/workflows/05-pr-quality-gate.md` step 6. That this is prose that holds only as well as an agent follows it: docs/GUARANTEES.md § Where each floor is enforced, `Prose is the role and workflow text an agent reads; it is a written rule and nothing more.` The git host is the hard floor, through branch protection or rulesets and deployment environments with required reviewers: the same section and `install/README.md` § 5 (a). The Claude Code ask rules are a speed bump written by the standalone installer, not a security boundary: `install/README.md` § 5 (b) and CLAUDE.md § Constraints, Safety (hard). RE-MEASURED 2026-11-19 by plan 43.1-07 (phase 43.1 decisions D-03 and D-04; deferred items D68 (WR-02) and D693). (1) D-04: `That is the hard floor.` now continues `and for a deploy it holds only when the deploy credentials live solely in the production environment's secrets`, measured against docs/GUARANTEES.md § Where each floor is enforced and `install/README.md` § 5 (a) with its production checklist item `keeps the deploy credentials to itself`, which carry the same condition since plan 43.1-05 (read 2026-11-19 with `grep -n "deploy credentials live solely in"`). (2) D-03: the last sentence said docs/GUARANTEES.md shows which safety claims hold `on this repository`; the page is rendered by `scripts/generate-guarantees.ts` from the grugops source checkout (`DEFAULT_ROOT` is the script's parent directory) and ships in every kit home, so it does not describe the reader's own repository. It now says the page covers the grugops source checkout at its default settings, and a new sentence says the reader's own floors are set in `.grugops/factory.config.json`. No command is claimed to report them (`UNKNOWN - verify`). The block still names where each control lives and asserts no merge or deploy outcome, so it stays `architecture` and `true`. RE-MEASURED 2026-11-20 by plan 43.1-11 (review finding WR-04, gap G-43.1-3; the human's decision of 2026-11-19 in UAT test 3). The hard-floor sentence ended `for a deploy it holds only when the deploy credentials live solely in the production environment's secrets.`; it now ends `for a deploy it holds only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.` The old condition named only a stored secret, so a deploy that gets its credential through OIDC, under a trust policy that also accepts a branch or the whole repository, met it and still bypassed the environment's reviewer. The new text is measured against `install/README.md` § 5 (a) (line 1786) and its production checklist row C, `keeps the deploy credentials to itself` (line 1857), the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts` and docs/GUARANTEES.md § Where each floor is enforced, which carry both parts since plan 43.1-10 (read 2026-11-20 with `grep -n "accepts only tokens whose subject names"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-10-SUMMARY.md` § GitHub pages read. The rest of the paragraph is byte for byte unchanged; it still names where each control lives and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` is still 73. RE-MEASURED 2026-11-20 by plan 43.1-14 (review findings WR-08 and IN-10, gap G-43.1-8; the human's decision of 2026-11-20 in UAT test 8). The hard-floor sentence ended `for a deploy it holds only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.`; it now ends `for a deploy it holds only when every production deploy runs as a job that references the production environment and the deploy credentials live solely in that environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names this repository and that environment.` The old condition had no job part, so a deploy run by a hosting platform's own Git integration or a pull-based GitOps controller met it and never reached the reviewer (IN-10); and its OIDC part named only the environment, so a trust policy that accepted that environment from any repository met it too (WR-08). The new text is measured against `install/README.md` § 5 (a) (C-28-089, the condition at lines 1819-1827) and its production checklist rows J, `is the only way a deploy reaches production` (line 1894), and C2, `keeps the deploy credentials to itself` (line 1895), the `production_requires_human_confirmation` `why` and `enforcement.hardFloor` in `scripts/audit-model.ts` (lines 336 and 339) and docs/GUARANTEES.md § Where each floor is enforced (lines 35-38), which carry both parts since plan 43.1-13 (read 2026-11-20 with `grep -n "every production deploy runs as a job that references"` and `grep -n "accepts only tokens whose subject names this repository"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-13-SUMMARY.md` § GitHub pages read: deployment protection rules gate a job that references the environment, so a deploy that no such job runs is not gated; and the environment subject `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME` names the repository before the environment, so a policy that matches the environment under a wildcard over that segment accepts another repository's job (that last step follows from the syntax and is not a GitHub sentence). The rest of the paragraph is byte for byte unchanged; it still names where each control lives and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` is still 73. 47.1-12 (2026-12-09): RE-MEASURED for 47.1 D-15 and D-17. The section heading was `A person merges and deploys` and is now `Who merges, and who deploys`; README.md's `How it works` link and docs/concepts.md's link moved to the new anchor `#who-merges-and-who-deploys`. The first sentence said `The workflows and role files tell agents to stop at a pull request and to leave merge and deploy to people.`; under `delivery.flow: local-main` no pull request exists, and under `delivery.merger: agent` an agent merges, so it was true only of the default. It now says that the delivery setting a named human chose decides whether a person or an agent merges, and that the workflows and role files tell agents to merge only where that setting allows, never to merge a branch it leaves protected, and to leave every production deploy for a person to confirm, with a person merging the pull request by default. Measured against `agent-factory/workflows/00-bootstrap-greenfield.md` step 12 (`delivery` is written only from a named human's answer), `agent-factory/workflows/05-pr-quality-gate.md` step 8 (the landing applies only what `delivery` names; under the default `delivery.flow: pr` with `delivery.merger: human` the pull request stays open for a human to review and merge), `agent-factory/roles/orchestrator.md` § Hard limits (`Never merge a branch the delivery setting leaves protected. Never deploy to production without named human confirmation.`) and `agent-factory/workflows/12-release.md` step 6 (read 2026-12-09). The ask-rules sentence said the CLI asks before `the usual merge and deploy commands`; `install/README.md` § 5 (b) says `delivery.merger: agent` drops the `gh pr merge` rules and `delivery.push_main: true` drops the `git push` rules, while the deploy and publish rules never change, so it now says the CLI asks before the usual deploy commands and before the usual merge commands the delivery setting leaves to a person. The `That is written text` sentence, the git-host hard-floor sentences and the two closing sentences are byte for byte unchanged. The block still says what the text tells agents and where each control lives, and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` is still 73.

```
The delivery setting a named human chose decides whether a person or an agent merges a change. The workflows and role files tell agents to merge only where that setting allows, never to merge a branch it leaves protected, and to leave every production deploy for a person to confirm; by default a person merges the pull request. That is written text, and it holds only as well as an agent follows it. What stops a merge or a deploy mechanically is set on your git host: branch protection or rulesets on protected branches, and deployment environments with required reviewers for production. That is the hard floor, and for a deploy it holds only when every production deploy runs as a job that references the production environment and the deploy credentials live solely in that environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names this repository and that environment. On Claude Code, the standalone installer also writes ask rules, so the CLI asks before the usual deploy commands and before the usual merge commands the delivery setting leaves to a person; they are a speed bump, not a security boundary. [GUARANTEES.md](GUARANTEES.md) shows which safety claims hold in the grugops source checkout at its default settings. Your own floors are set in `.grugops/factory.config.json`.
```

### C-28-055

- file: docs/how-it-works.md
- line: 98-100
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21, D-22). Three list items registered as one slice, because an anchor between two list items would split the rendered list. Item 1 is the GAP-D1 sentence, byte for byte the `GAP_D1_SENTENCE` that `scripts/check-story-docs.ts` requires on any public page that says parallel; parallel scheduling up to `queue.wip_limit` on a host with a spawn tool is measured against `agent-factory/workflows/17-task-claim.md` steps 2 to 4 and `install/README.md` § 6 Full, and the own-session capture stays `UNKNOWN - verify`. Item 2 as plan 43-09 wrote it: `install/README.md` § 6 Degraded named the same five hosts as having no host spawn mechanism this kit uses, and the coordinator drains the queue at concurrency one through the role-switch protocol. Item 3: each of the five `Using grugops on` sections of `install/README.md` states that whether the session follows the route to the Orchestrator on a live run is `UNKNOWN - verify`, and records which launch forms a person checked live. Phase 47 D-30 (plan 47-08) rewrote item 2: the five hosts now get a generated role sub-agent set (`install/host-tools.ts` `subagents`, rendered by `scripts/host-subagents.ts`) and spawn through their own tools, that path stays `UNKNOWN - verify` until a person runs it live (D-26), and the role switch through `agent-factory/roles/_role-switch-protocol.md` stays the fallback where sub-agents are off (D-24). The generated set is written by the host sub-agent emitters and the installer of plans 47-07 and 47-11, and the phase registers it in one regeneration (plan 47-14, D-27). Items 1 and 3 are unchanged. Plan 47-20 (review finding IN-01, D-26) rewrote item 2 again: a named human ran the sub-agent path live on 2026-12-03, and the item now carries the registry's sub-agent live note (`install/host-tools.ts` `subagents.verifiedLive`, rendered by `subagentLiveNote`) for Codex CLI, OpenCode, GitHub Copilot CLI and Pi; the Antigravity CLI path keeps `UNKNOWN - verify` because its run failed (GAP-47-16-AG). `install/host-entry-docs.test.ts` rule LIVE-4 holds each note to the registry. The role switch stays the fallback where sub-agents are off (D-24). The `line:` field, stale since before plan 47-08, now names the three items' lines.

```
- Role agents run in parallel on hosts with a spawn tool; the own-session capture is `UNKNOWN - verify` (GAP-D1).
- Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi get a generated role sub-agent set and spawn through their own tools. That path passed a live run by a named human on Codex CLI (verified live on 2026-12-03 on Codex CLI 0.173.0), OpenCode (verified live on 2026-12-03 on OpenCode v2.4.4), GitHub Copilot CLI (verified live on 2026-12-03 on GitHub Copilot CLI v1.0.120), Pi (verified live on 2026-12-03 on Pi 1.8.0, with pi-subagents 0.90.0) and Antigravity CLI (verified live on 2026-12-07 on Antigravity CLI 1.5.25), after its runs on 2026-12-03 and 2026-12-06 failed. The Orchestrator falls back to loading roles one at a time where sub-agents are off.
- Whether a session on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI or Pi follows the route from its entry file to the Orchestrator on a live run is `UNKNOWN - verify`. The [install guide](https://github.com/abitwise/grugops/blob/main/install/README.md) says what a person checked live on each host.
```

### C-28-056

- file: docs/concepts.md
- line: 8
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21) on the core-concept page. Three assertions. Each role file carries one job, what it reads, what it writes, its board moves and its hard limits: `scripts/validate-agent-factory.ts` `ROLE_SECTIONS` requires `## One job`, `## Reads`, `## Output`, `## Board moves` and `## Hard limits` (among others) in every role file `kit-model.listRoles()` returns. The Orchestrator draws on the roles the work needs: `agent-factory/roles/orchestrator.md` § Responsibilities items 3 to 6 and its routing matrix; the named areas are examples, `among others`, and no count is typed. Every role has a reference page with its one job and a link to its role file: `scripts/generate-catalog.ts` writes `docs/reference/agents/<stem>.md` for every `listRoles()` member with the one-job text and the role-file link, and `npm run freshness:catalog` holds the pages to a fresh regeneration. The wording holds both before and after plan 43-14 widens those pages.

```
Each role is one markdown file with one job, the files it reads, what it writes, where it moves work on the board, and the hard limits it must not cross. The Orchestrator splits each request into subtasks and draws on the roles the work needs: business analysis and product, system analysis, architecture and design, engineering, QE and end-to-end tests, security, compliance, UAT and release, among others. The [reference](reference/README.md) has a page for every role, with its one job and a link to its role file.
```

### C-28-057

- file: docs/concepts.md
- line: 15
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). Measured against `agent-factory/roles/orchestrator.md` § Hard limits (`Never relay data between agents; the shared verified context is the only channel`), `agent-factory/workflows/17-task-claim.md` step 6 (`Coordination is ONLY through the on-disk substrate`), `agent-factory/workflows/16-context-read-write.md` steps 1, 3 and 4, and `agent-factory/contracts/context-note.md` § The six note kinds, which lists exactly `claim`, `finding`, `decision`, `failed-attempt`, `observation` and `artifact-ref`. The sanctioned writer and the `unsealed` refusal: WF16 step 3. A stampless `finding` is hard-rejected and never silently rewritten, and a soft result goes in as a `claim` or `observation`: WF16 steps 3 and 4. The sentence defines `verified` as checked at admission and does not say every note is a proven result, which the `claim` kind would contradict.

```
The shared verified context is the only memory between roles. Roles do not hand data to each other: a role reads the notes for its task before it starts, and publishes typed notes when it is done. Each note is one of six kinds: a `finding`, a `claim`, a `decision`, a `failed-attempt`, an `observation` or an `artifact-ref`. A note enters the context only through the sanctioned writer, and a note written any other way is refused on read. "Verified" means the writer checks each note on the way in: a `finding` without a real stamp from a green gate run or a named person is refused, and a softer result is recorded as a `claim` or an `observation` instead of passing as a finding.
```

### C-28-058

- file: docs/concepts.md
- line: 22
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). The board's location and that the column is the status: the same measurement as C-28-033's board bullet, `install/state-layout.ts` `BOARD_REL` = `memory-bank/plans/board.md`. Per-column limits: `agent-factory/config/factory.config.md` § `wip_limits` sub-fields, ten columns from `Ready` to `Ready to Release`. The Orchestrator's rule: `agent-factory/roles/orchestrator.md` § Hard limits, `Never pull past a WIP limit or exceed the queue width without a written reason`; the sentence keeps the written-reason exception and says the role file TELLS it, an instruction, not a mechanical refusal.

```
The board, `memory-bank/plans/board.md`, is a markdown file in your repository. Each ticket sits in one column, from Ready to Done, and the column is its status. Each column has a work-in-progress limit, set by `wip_limits` in the config, and the Orchestrator's role file tells it never to pull work past one without a written reason.
```

### C-28-059

- file: docs/concepts.md
- line: 34
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). Measured against `agent-factory/workflows/05-pr-quality-gate.md`. The checks and their source: step 3, order `install -> lint -> typecheck -> unit -> build -> uat-spec-integrity -> e2e -> test-integrity`, with `The commands come from the root AGENTS.md command slots — they are never invented`. The unknown-command sentence quotes step 3: `If a command is unknown, the gate records UNKNOWN - verify rather than faking a pass.` The bounded self-fix budget, then a person: step 4 and `self_fix_attempts` in `agent-factory/config/factory.config.md`. A recommendation, not a merge: § Agents involved, `The Orchestrator recommends; it never auto-merges`, and step 6. RE-MEASURED 2026-11-20 by plan 43.1-11 (review finding WR-04, gap G-43.1-3; the human's decision of 2026-11-19 in UAT test 3 folded Workflow 05 step 3 into WR-04). Step 3 of `agent-factory/workflows/05-pr-quality-gate.md`, which this row is measured against, gained three sentences after `The git host is the hard floor for merge and deploy.`: `For a deploy, that floor holds only when the deploy credentials live solely in the production environment. This requires that a stored deploy secret lives only in that environment's secrets. It also requires that an OIDC trust policy accepts only tokens whose subject names that environment.` (the condition C-28-060 and C-28-072 register, split so each sentence stays inside WP-02's 20-word bound). Read 2026-11-20 with `grep -n "rather than faking a pass" agent-factory/workflows/05-pr-quality-gate.md`: the order `install -> lint -> typecheck -> unit -> build -> uat-spec-integrity -> e2e -> test-integrity`, the command-slot source and the quoted unknown-command sentence are byte for byte unchanged, and steps 4 and 6 were not touched. This row's verbatim does not change, so it stays `architecture` and `true`. This re-measurement is also the same-commit registry companion that `check:diff-disposition` owes for step 3, whose unknown-command clause equals a registered verbatim clause. RE-MEASURED 2026-11-20 by plan 43.1-15 (review findings WR-08 and IN-10, gap G-43.1-8; the human's decision of 2026-11-20 in UAT test 8). In step 3 of `agent-factory/workflows/05-pr-quality-gate.md`, the OIDC sentence quoted above now reads `It also requires that an OIDC trust policy accepts only tokens whose subject names this repository and that environment.` (WR-08), and a new sentence follows it: `The third requirement is that every production deploy runs as a job that references that environment.` (IN-10). The earlier quote above records plan 43.1-11's wording and is kept. Read 2026-11-20 with `grep -n "rather than faking a pass" agent-factory/workflows/05-pr-quality-gate.md`: the order, the command-slot source and the quoted unknown-command sentence are byte for byte unchanged, and steps 4 and 6 were not touched. This row's own verbatim and status were read unchanged on the day, so it stays `architecture` and `true`. RE-MEASURED 2026-11-20 by plan 43.1-16 (review finding IN-11; the human's choice of 2026-11-20 to fix it in this phase). In step 3 of `agent-factory/workflows/05-pr-quality-gate.md`, the job sentence plan 43.1-15 added, quoted above, now reads `The floor also holds only while every production deploy runs as a job that references that environment.`, in Workflow 12's words, stating the deploy-path condition as its own condition of the floor rather than as a requirement of the credentials condition. The earlier quotes above record plans 43.1-11 and 43.1-15 and are kept. Read 2026-11-20 with `grep -n "rather than faking a pass" agent-factory/workflows/05-pr-quality-gate.md`: the order, the command-slot source and the quoted unknown-command sentence are byte for byte unchanged, and steps 4 and 6 were not touched. This row's own verbatim and status were read unchanged on the day, so it stays `architecture` and `true`. 47.1-12 (2026-12-09): RE-MEASURED for 47.1 D-17. The last sentence said `The gate's result is a recommendation for a person, not a merge.`; under `delivery.review: agent` with `delivery.merger: agent` the result goes to the agent code review and the agent landing (`agent-factory/workflows/05-pr-quality-gate.md` steps 6 and 8), so no person need read it before the change lands, and `for a person` was true only of the default. It now says `The gate's result is a recommendation, not a merge.`: the terminal result is emitted in step 5 and the landing is a separate step 8 (read 2026-12-09). The other sentences are byte for byte unchanged. The row stays `architecture` and `true`. `line` was 29, stale since before this plan, and is now 34.

```
The gate is the PR quality gate. It runs your repository's own checks, install, lint, typecheck, unit tests, build and the end-to-end checks the config turns on, with the commands taken from `AGENTS.md`. If a command is unknown, the gate records `UNKNOWN - verify` rather than faking a pass. A failing check sends the work back: the agent gets a small, fixed number of self-fix attempts, then stops and hands the problem to a person. The gate's result is a recommendation, not a merge.
```

### C-28-060

- file: docs/concepts.md
- line: 41
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-09 (D-08, D-21). It names where each control lives and how strongly it holds, and asserts no merge or deploy outcome, so it is `architecture`, not `safety`; the opening is stated as design intent (`is designed so that`) and is measured against CLAUDE.md § Core Value, not against a floor. Stop at a pull request and leave review and merge to a person: `agent-factory/roles/orchestrator.md` § Hard limits and `agent-factory/workflows/05-pr-quality-gate.md` step 6. The release sentence is stated at the checkpoint's default, as C-28-053 is: `agent-factory/workflows/12-release.md` step 6, keyed to `production_requires_human_confirmation`, so lowering that floor does not falsify it. Written rules only: docs/GUARANTEES.md § Where each floor is enforced, `Prose ... is a written rule and nothing more`. The hard floor is the git host, and grugops never configures it: the same section (`grugops never configures the git host`) and `install/README.md` § 5 (a). The ask rules are a speed bump, not a security boundary: `install/README.md` § 5 (b) and CLAUDE.md § Constraints, Safety (hard). The page avoids the word `always`, the word C-28-023 measured `overstated`. RE-MEASURED 2026-11-19 by plan 43.1-07 (phase 43.1 decision D-04, part of deferred item D693). After the hard-floor sentence a new sentence says `For a deploy, that floor holds only when the deploy credentials live solely in the production environment's secrets.`, measured against docs/GUARANTEES.md § Where each floor is enforced, the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts` and `install/README.md` § 5 (a) with its production checklist item `keeps the deploy credentials to itself`, which carry the same condition since plan 43.1-05 (read 2026-11-19 with `grep -n "deploy credentials live solely in"`). The paragraph still names where each control lives and asserts no merge or deploy outcome, so it stays `architecture` and `true`. The pointer sentence below the block (outside the anchor) was reworded in the same commit for D-03: it now says docs/GUARANTEES.md covers the grugops source checkout at its default settings and that a reader's own floors are set in `.grugops/factory.config.json`. `line` was 36 (stale) and is now 41. RE-MEASURED 2026-11-20 by plan 43.1-11 (review finding WR-04, gap G-43.1-3; the human's decision of 2026-11-19 in UAT test 3). The deploy sentence said `For a deploy, that floor holds only when the deploy credentials live solely in the production environment's secrets.`; it now says `For a deploy, that floor holds only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.` The old condition named only a stored secret, so a deploy that gets its credential through OIDC, under a trust policy that also accepts a branch or the whole repository, met it and still bypassed the reviewer. The new sentence is measured against `install/README.md` § 5 (a) (line 1786) and its production checklist row C, `keeps the deploy credentials to itself` (line 1857), the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts` and docs/GUARANTEES.md § Where each floor is enforced, which carry both parts since plan 43.1-10 (read 2026-11-20 with `grep -n "accepts only tokens whose subject names"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-10-SUMMARY.md` § GitHub pages read. The rest of the paragraph is byte for byte unchanged; it still names where each control lives and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` is still 41. RE-MEASURED 2026-11-20 by plan 43.1-14 (review findings WR-08 and IN-10, gap G-43.1-8; the human's decision of 2026-11-20 in UAT test 8). The deploy sentence said `For a deploy, that floor holds only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.`; it now says `For a deploy, that floor holds only when every production deploy runs as a job that references the production environment and the deploy credentials live solely in that environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names this repository and that environment.` The old condition had no job part, so a deploy run by a hosting platform's own Git integration or a pull-based GitOps controller met it and never reached the reviewer (IN-10); and its OIDC part named only the environment, so a trust policy that accepted that environment from any repository met it too (WR-08). The new text is measured against `install/README.md` § 5 (a) (C-28-089, the condition at lines 1819-1827) and its production checklist rows J, `is the only way a deploy reaches production` (line 1894), and C2, `keeps the deploy credentials to itself` (line 1895), the `production_requires_human_confirmation` `why` and `enforcement.hardFloor` in `scripts/audit-model.ts` (lines 336 and 339) and docs/GUARANTEES.md § Where each floor is enforced (lines 35-38), which carry both parts since plan 43.1-13 (read 2026-11-20 with `grep -n "every production deploy runs as a job that references"` and `grep -n "accepts only tokens whose subject names this repository"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-13-SUMMARY.md` § GitHub pages read: deployment protection rules gate a job that references the environment, so a deploy that no such job runs is not gated; and the environment subject `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME` names the repository before the environment, so a policy that matches the environment under a wildcard over that segment accepts another repository's job (that last step follows from the syntax and is not a GitHub sentence). The rest of the paragraph is byte for byte unchanged; it still names where each control lives and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` is still 41. 47.1-12 (2026-12-09): RE-MEASURED for 47.1 D-15 and D-17. The first two sentences said `grugops is designed so that people make the merge and release decisions. The role files and workflows tell agents to stop at a pull request and leave the review and the merge to a person.`; under `delivery.flow: local-main` no pull request exists and under `delivery.merger: agent` an agent merges, so they were true only of the default. They now say that people decide how a change lands and whether it is released, and that the role files and workflows tell agents to land a change only as the delivery setting a named human chose allows, by default stopping at a pull request and leaving the review and the merge to a person. Measured against `agent-factory/workflows/00-bootstrap-greenfield.md` step 12 (`delivery` is written only from a named human's answer), `agent-factory/workflows/05-pr-quality-gate.md` step 8 (the landing applies only what `delivery` names; the default leaves the pull request open for a human to review and merge) and `agent-factory/roles/orchestrator.md` § Hard limits (read 2026-12-09). The last sentence said the CLI asks before `the usual merge and deploy commands`; `install/README.md` § 5 (b) says `delivery.merger: agent` drops the `gh pr merge` rules and `delivery.push_main: true` drops the `git push` rules, while the deploy and publish rules never change, so it now says the CLI asks before the usual deploy commands and before the usual merge commands the delivery setting leaves to a person. The release, written-rules, hard-floor and git-host sentences are byte for byte unchanged. The paragraph still says what the text tells agents and where each control lives, and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` is still 41.

```
grugops is designed so that people decide how a change lands and whether it is released. The role files and workflows tell agents to land a change only as the delivery setting a named human chose allows: by default they stop at a pull request and leave the review and the merge to a person. A release waits for a named person's approval and a named person's confirmation of the production action, at the default setting of the `production_requires_human_confirmation` checkpoint. Those are written rules, and they hold only as well as an agent follows them. The hard floor is your git host: branch protection or rulesets on protected branches, and deployment environments with required reviewers for production. For a deploy, that floor holds only when every production deploy runs as a job that references the production environment and the deploy credentials live solely in that environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names this repository and that environment. grugops never configures your git host; you set those protections yourself. On Claude Code, the standalone installer also writes ask rules, so the CLI asks before the usual deploy commands and before the usual merge commands the delivery setting leaves to a person; they are a speed bump, not a security boundary.
```

### C-28-061

- file: docs/usage.md
- line: 65
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-10 (D-09, D-21). On Claude Code each of the seven skills has its own command: `.claude/skills/` holds the dash-standalone skills `grugops`, `grugops-map`, `grugops-plan`, `grugops-ticket`, `grugops-gate`, `grugops-uat` and `grugops-release`, and `skills/` holds their plugin twins, generated by `scripts/generate-skill-twins.ts` and held equal by `npm run freshness:skill-twins`. On every other host a skill other than the dispatcher has no command of its own: `scripts/generate-catalog.ts` writes each `docs/reference/skills/<op>.md` § Invocation from `install/host-tools.ts` `HOST_TOOLS`, prefixing a non-Claude-Code row with `Through the dispatcher: `, and the page says to start the dispatcher and ask for the work. Each command in the list under the fence links that page. The start table it links is § Start a session on the same page.

```
On Claude Code each grugops skill has its own command. On another host, start grugops from the [start table](#start-a-session) and name the job in your request; the page linked after each command below shows how to start that skill on each host.
```

### C-28-062

- file: docs/usage.md
- line: 113
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-10 (D-09, D-21). Stated at the checkpoint's default, as C-28-053 is, so lowering the floor does not falsify it. `agent-factory/workflows/01-bootstrap-brownfield.md` § Stop conditions: Security/NFR returns `BLOCKED` on a high-risk finding -> stop, `Do not cut first tickets that build on a blocked risk; resolve the finding first`, `checkpoint: proceed_past_blocked_risk`; `agent-factory/config/factory.config.md` gives that checkpoint the default `block`. The second sentence: workflow 01's `The repo cannot be mapped ... stop and request access or context` and `agent-factory/workflows/00-bootstrap-greenfield.md`'s `The idea is too vague to map — stop and request the missing clarity from the requester`.

```
**Where you step in:** if the high-risk scan of an existing repository returns `BLOCKED`, the run stops, and no first ticket that builds on that risk is cut until it is resolved, at the default setting of the `proceed_past_blocked_risk` checkpoint. If the idea or the repository is too unclear to map, the run stops and asks you for what is missing.
```

### C-28-063

- file: docs/usage.md
- line: 131
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-10 (D-09, D-21). `agent-factory/workflows/02-idea-to-epics.md` § Stop conditions: `The idea is too vague to scope — stop and request the missing clarity from the requester. Do not invent the user, the pain, or the value.` `agent-factory/workflows/03-epic-to-tickets.md` step 6: `A ticket sized XL is not pulled into dev — emit SPLIT_REQUIRED and split it first`, and `agent-factory/workflows/07-backlog-refinement.md` step 4: `no XL ticket enters dev`.

```
**Where you step in:** if the idea is too vague to scope, the run stops and asks you for the user, the pain or the value instead of inventing them. A ticket sized `XL` is marked `SPLIT_REQUIRED` and goes back for splitting before development.
```

### C-28-064

- file: docs/usage.md
- line: 159
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-10 (D-09, D-21). Stated as what the workflow tells the agent and at the checkpoint's default, as C-28-053 and C-28-060 are, so it asserts no merge outcome and lowering a floor does not falsify it. `agent-factory/workflows/04-ticket-to-pr.md` § Done condition: `the agent opens a branch and a PR; it never merges. Humans hold merge and deploy.` Its § Stop conditions: the gate ends `BLOCKED_NEEDS_FIX` after its bounded self-fix -> `A named human confirms the Tech Lead's move before the ticket leaves Blocked`, `checkpoint: exhaust_self_fix_budget`, whose default in `agent-factory/config/factory.config.md` is `block`. 47.1-12 (2026-12-09): RE-MEASURED for 47.1 D-15 and D-17. The first sentence said `the workflow tells the agent to open a branch and a pull request and to stop there; you review and merge.`; under `delivery.merger: agent` an agent merges, so it was true only of the default. It now says that by default the workflow tells the agent to open a branch and a pull request and to stop there, and you review and merge, and that the delivery setting a named human chose may let an agent merge after the gate and the agent review pass. Measured against `agent-factory/workflows/04-ticket-to-pr.md` § Done condition (a tested branch, and a pull request under `delivery.flow: pr`; it never merges, and Workflow 05 lands the change where `delivery` allows), `agent-factory/workflows/05-pr-quality-gate.md` steps 6 and 8 and `agent-factory/workflows/00-bootstrap-greenfield.md` step 12 (read 2026-12-09). The `exhaust_self_fix_budget` sentence is byte for byte unchanged. The row stays `architecture` and `true`. `line` was 149, stale since before this plan, and is now 159.

```
**Where you step in:** by default the workflow tells the agent to open a branch and a pull request and to stop there, and you review and merge; the delivery setting a named human chose may let an agent merge after the gate and the agent review pass. If the gate still fails after its self-fix attempts, a named person confirms the Tech Lead's next move before the ticket leaves `Blocked`, at the default setting of the `exhaust_self_fix_budget` checkpoint.
```

### C-28-065

- file: docs/usage.md
- line: 186
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-10 (D-09, D-21). `agent-factory/workflows/05-pr-quality-gate.md` step 6: `A human reviews the PR against agent-factory/checklists/pr-review-checklist.md. A human merges.`, and its § Done condition: `This workflow emits a recommendation that a human reviews; it never auto-merges and never deploys.` The sentence asserts what the gate produces and who decides, not that a merge happens, as C-28-059 does. 47.1-12 (2026-12-09): RE-MEASURED for 47.1 D-15 and D-17. The sentence said `the result is a recommendation for a person, not a merge: you review the pull request against agent-factory/checklists/pr-review-checklist.md and decide whether to merge it.`; under `delivery.merger: agent` an agent merges after the gate and the agent review, so it was true only of the default. It now says the result is a recommendation, not a merge; that by default you review the pull request against the checklist and decide whether to merge it; and that the delivery setting a named human chose may let an agent merge after the gate and the agent review pass. Measured against `agent-factory/workflows/05-pr-quality-gate.md` step 5 (the terminal result), step 6 (the agent code review against the same checklist), step 8 (the default leaves the pull request open for a human to review and merge; an agent merges only where `delivery` names it) and `agent-factory/workflows/00-bootstrap-greenfield.md` step 12 (read 2026-12-09). The row stays `architecture` and `true`. `line` was 176, stale since before this plan, and is now 186.

```
**Where you step in:** the result is a recommendation, not a merge. By default you review the pull request against `agent-factory/checklists/pr-review-checklist.md` and decide whether to merge it; the delivery setting a named human chose may let an agent merge after the gate and the agent review pass.
```

### C-28-066

- file: docs/usage.md
- line: 200
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-10 (D-09, D-21). Stated at the checkpoint's default. `agent-factory/workflows/06-uat-pack.md` step 5 (`Obtain the named human's signoff on the scenarios`) and § Stop conditions: `The acceptance criteria are missing or ambiguous — stop and route the ticket back; never self-sign or fake a pass. A named human signoff is required.`, `checkpoint: sign_off_acceptance`, whose default in `agent-factory/config/factory.config.md` is `block`.

```
**Where you step in:** a named person signs off on the scenarios, at the default setting of the `sign_off_acceptance` checkpoint. If the acceptance criteria are missing or unclear, the run stops and sends the ticket back; the workflow tells the agent never to sign off for you.
```

### C-28-067

- file: docs/usage.md
- line: 214
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-10 (D-09, D-21). Stated at the checkpoint's default, in the words of the release sentence of C-28-060, so lowering the floor does not falsify it and it names no deploy outcome. `agent-factory/workflows/12-release.md` step 6 (`Record a named human approval, then a named human confirms the production action. The step is keyed to production_requires_human_confirmation: true`) and its § Agents involved: `The Release Manager prepares the release and requires approval; it never deploys prod itself.` The link names docs/GUARANTEES.md, where the enforcement of each floor is joined to the live checkpoint matrix.

```
**Where you step in:** a release waits for a named person's approval and a named person's confirmation of the production action, at the default setting of the `production_requires_human_confirmation` checkpoint; the Release Manager prepares the release and does not deploy production. See [the safety guarantees](GUARANTEES.md) for where each control is enforced.
```

### C-28-068

- file: docs/usage.md
- line: 241
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-10 (D-09, D-21). `agent-factory/workflows/09-daily-sweep.md` step 7 (escalate anything blocked longer than `factory.config.json#blocked_escalation_days`, move its row into `Blocked`, name the blocker) and § Stop conditions: escalate it `and raise it for a human to clear`, `checkpoint: escalate_stale_blocker`; `A WIP limit is already breached — do not recommend a new pull into that column`, `checkpoint: exceed_wip_limit`. Both checkpoints default to `block` in `agent-factory/config/factory.config.md`.

```
**Where you step in:** a ticket blocked longer than `blocked_escalation_days` moves to `Blocked` with its blocker named and is raised for a person to clear, and the sweep recommends no new pull into a column whose WIP limit is already breached.
```

### C-28-069

- file: README.md
- line: 1
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-11 (D-01, D-02). The tagline names three parts the kit ships. `Specialist agents`: `agent-factory/roles/` holds 19 role files, each with a `## One job` section, and `agent-factory/roles/orchestrator.md` § One job routes each subtask "to the right role agent over the shared queue". `Shared context`: Workflow 16 (`agent-factory/workflows/16-context-read-write.md`) is the shared verified context roles read before work and publish typed notes to, and the Orchestrator's § Hard limits says "the shared verified context is the only channel". `Coordinated work`: one Orchestrator splits each request into subtasks, and Workflow 17 (`agent-factory/workflows/17-task-claim.md`) is the queue it claims them on. It states no merge or deploy outcome, no count and no cost, token or speed benefit. Quick task 261220-i18 (2026-12-20): the header art moved below the H1, so this anchor now stands on line 1 and the H1 on line 2, and the verbatim text is unchanged; package.json `description` repeats the tagline's three phrases, then sentence (1) of C-28-070, so npm search shows them, and install/package-manifest.test.ts holds the description equal to this README text; the row stays `true`.

```
# grugops — Specialist agents. Shared context. Coordinated work.
```

### C-28-070

- file: README.md
- line: 13
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-11 (D-01, D-02). Four sentences, each measured against the kit. (1) `a team of specialist roles for software delivery` on the coding agent you already use: the roles under `agent-factory/roles/` span business analysis through release, and the installer lays an adapter for each host in `install/host-tools.ts` `HOST_TOOLS`. (2) `agent-factory/roles/orchestrator.md` § One job ("Decompose each request into subtasks and route each to the right role agent over the shared queue"); its § Hard limits says it claims a queue task only at dispatch and only in the name of the adapter it starts, per Workflow 17 (`agent-factory/workflows/17-task-claim.md`); `one job within hard limits` is the `## One job` and `## Hard limits` section every one of the 19 role files carries; `publishes what it found as notes to a shared verified context` is Workflow 16 (`agent-factory/workflows/16-context-read-write.md`). (3) Workflow 5 (`agent-factory/workflows/05-pr-quality-gate.md`): "The Orchestrator recommends; it never auto-merges"; Workflow 4 (`agent-factory/workflows/04-ticket-to-pr.md`) § Done condition: "the agent opens a branch and a PR; it never merges. Humans hold merge and deploy." The sentence says what the workflows tell the agent; it asserts no merge or deploy outcome, and docs/how-it-works.md § A person merges and deploys (C-28-054) names the git host as the hard floor. (4) Role, workflow, board (`memory-bank/plans/board.md`) and trace (`memory-bank/plans/traceability/`) files are markdown. No sentence states a count, a cost, token or speed benefit. 47.1-11 (2026-12-08): RE-MEASURED for 47.1 D-15 and D-17. Sentence (3) said `the workflows stop at a pull request and leave merge and deploy to a person`; under `delivery.flow: local-main` no pull request exists, and under `delivery.merger: agent` an agent merges, so it was true only of the default. It now says `the workflows land a change only as the delivery setting a named human chose allows and leave every production deploy to a person`, measured against `agent-factory/workflows/05-pr-quality-gate.md` step 8 (the landing applies only what `delivery` names, and under the default `delivery.merger: human` the pull request waits for a human), `agent-factory/workflows/00-bootstrap-greenfield.md` step 12 (`delivery` is written only from a named human's answer) and `agent-factory/workflows/12-release.md` step 6 (a named human confirms the production action; the workflow never deploys production itself). The Workflow 4 quote above, `Humans hold merge and deploy.`, is history: § Done condition now says the workflow delivers a tested branch, and a pull request under `delivery.flow: pr`, never merges, and that Workflow 05 lands the change where `delivery` allows (read 2026-12-09). Sentence (3) still says what the workflows tell the agent and asserts no merge or deploy outcome. The other sentences are byte for byte unchanged. The row stays `true`. Quick task 261220-i18 (2026-12-20): sentence (1) also stands, word for word, at the end of package.json `description`, and install/package-manifest.test.ts holds it equal to this line; the anchor stays on line 13; the row stays `true`.

```
grugops gives the coding agent you already use a team of specialist roles for software delivery. One Orchestrator splits each request into subtasks on a shared queue and claims each one for a role agent, which does one job within hard limits and publishes what it found as notes to a shared verified context. A quality gate checks the work and makes a recommendation, and the workflows land a change only as the delivery setting a named human chose allows and leave every production deploy to a person. The roles, workflows, board and trace are plain markdown files you can read and diff.
```

### C-28-071

- file: docs/faq.md
- line: 11-15
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-12 (D-21, D-22). Each sentence measured against the kit. (1) Runs on the coding agent you already use: the installer lays an adapter per host in `install/host-tools.ts` `HOST_TOOLS` and ships no runtime of its own (CLAUDE.md § Constraints, Tech stack). (2) One markdown file per role with one job and hard limits: every one of the 19 files under `agent-factory/roles/` (the `_role-switch-protocol.md` helper aside) carries `## One job` and `## Hard limits`, as C-28-070 measured. (3) Roles do not hand data to each other: `agent-factory/roles/orchestrator.md` § Hard limits, "Never relay data between agents; the shared verified context is the only channel", and Workflow 16 (`agent-factory/workflows/16-context-read-write.md`), as C-28-057 measured on docs/concepts.md. (4) The board is `memory-bank/plans/board.md` and the trace is rendered into `memory-bank/plans/traceability/`, both in the target repository. The answer names no other framework, no host count, and no cost, token or speed benefit.

```
Q: How is it different from other agent frameworks?
A: It runs on the coding agent you already use instead of replacing it. Each role is one markdown
   file with one job and hard limits, so you can read the rules an agent was given. Roles do not
   hand data to each other; they read and publish notes in the shared verified context. The board
   and the trace are files in your repository, so you can review them like any other change.
```

### C-28-072

- file: docs/faq.md
- line: 24-39
- kind: architecture
- depends_on: —
- status: true
- mechanism: Added by plan 43-12 (D-21, D-22). It replaces the old answer's unqualified sentence that agents never merge a protected branch or deploy prod on their own (last at `f41f49c8`). It names where each control lives and asserts no merge or deploy outcome, so it is `architecture`, not `safety`, as C-28-054 and C-28-060 are. `enterprise` mode runs the release and incident workflows: `agent-factory/workflows/12-release.md` and `agent-factory/workflows/13-incident.md` (`tier: enterprise`, "it runs whenever `mode=enterprise`"); `mode` is a key of `agent-factory/config/factory.config.md`. Security and compliance roles: `agent-factory/roles/security-nfr.md` and `agent-factory/roles/compliance-officer.md`. The release waits for a named person's approval at the checkpoint's default: Workflow 12 step 6 and § Failure handling, keyed to `production_requires_human_confirmation`, so lowering that floor does not falsify the sentence. The trace links each requirement to its code, tests and release: `memory-bank/plans/traceability/` files rendered by `tools/grugops/trace-render.js` with the requirement → ticket → code → test → UAT → release link shape (as C-28-033 measured), and Workflow 12, "Every shipped change then traces back through its UAT, test, and implementation refs to its product ticket". Reworded in plan 43-12's reader review from one long list sentence into four shorter ones; no fact changed. Stop at a pull request and leave merge and deploy to people: `agent-factory/roles/orchestrator.md` § Hard limits and `agent-factory/workflows/05-pr-quality-gate.md` step 6. Written rules only: docs/GUARANTEES.md § Where each floor is enforced. The hard floor is the git host, and grugops never configures it: the same section and `install/README.md` § 5 (a). The answer avoids the word `always`, the word C-28-023 measured `overstated`. RE-MEASURED 2026-11-19 by plan 43.1-07 (phase 43.1 decisions D-03 and D-04; deferred items D68 (WR-02) and D693). (1) D-04: after the hard-floor sentence a new sentence says `For a deploy, that floor holds only when the deploy credentials live solely in the production environment's secrets.`, measured against docs/GUARANTEES.md § Where each floor is enforced and `install/README.md` § 5 (a), which carry the same condition since plan 43.1-05 (read 2026-11-19 with `grep -n "deploy credentials live solely in"`). (2) D-03: the last sentence said docs/GUARANTEES.md shows which safety claims hold `on this repository`; the page is rendered by `scripts/generate-guarantees.ts` from the grugops source checkout (`DEFAULT_ROOT` is the script's parent directory) and ships in every kit home, so it does not describe the reader's own repository. It now says the page covers the grugops source checkout at its default settings, and a new sentence says the reader's own floors are set in `.grugops/factory.config.json`. No command is claimed to report them (`UNKNOWN - verify`). The answer still names where each control lives and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` was 24-33 and is now 24-35. RE-MEASURED 2026-11-20 by plan 43.1-11 (review finding WR-04, gap G-43.1-3; the human's decision of 2026-11-19 in UAT test 3). The deploy sentence said `For a deploy, that floor holds only when the deploy credentials live solely in the production environment's secrets.`; it now says `For a deploy, that floor holds only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.`, hard-wrapped at the answer's three-space indent so that each of the three phrases `deploy credentials live solely in`, `stored deploy secret lives only in` and `accepts only tokens whose subject names` sits on one line; the next sentence, `grugops never configures your git host; you set those protections yourself.`, now starts its own line, with its bytes unchanged. The old condition named only a stored secret, so a deploy that gets its credential through OIDC, under a trust policy that also accepts a branch or the whole repository, met it and still bypassed the environment's reviewer. The new text is measured against `install/README.md` § 5 (a) (line 1786) and its production checklist row C, `keeps the deploy credentials to itself` (line 1857), the `production_requires_human_confirmation` `enforcement.hardFloor` in `scripts/audit-model.ts` and docs/GUARANTEES.md § Where each floor is enforced, which carry both parts since plan 43.1-10 (read 2026-11-20 with `grep -n "accepts only tokens whose subject names"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-10-SUMMARY.md` § GitHub pages read. The rest of the answer is unchanged in wording; it still names where each control lives and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` was 24-35 and is now 24-37. RE-MEASURED 2026-11-20 by plan 43.1-14 (review findings WR-08 and IN-10, gap G-43.1-8; the human's decision of 2026-11-20 in UAT test 8). The deploy sentence said `For a deploy, that floor holds only when the deploy credentials live solely in the production environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names it.`; it now says `For a deploy, that floor holds only when every production deploy runs as a job that references the production environment and the deploy credentials live solely in that environment: a stored deploy secret lives only in its secrets, and an OIDC trust policy accepts only tokens whose subject names this repository and that environment.`, kept in the answer's three-space indent and hard-wrapped so that each of the phrases `deploy credentials live solely in`, `stored deploy secret lives only in`, `accepts only tokens whose subject names this repository and` and `every production deploy runs as a job that references` sits on one line. The old condition had no job part, so a deploy run by a hosting platform's own Git integration or a pull-based GitOps controller met it and never reached the reviewer (IN-10); and its OIDC part named only the environment, so a trust policy that accepted that environment from any repository met it too (WR-08). The new text is measured against `install/README.md` § 5 (a) (C-28-089, the condition at lines 1819-1827) and its production checklist rows J, `is the only way a deploy reaches production` (line 1894), and C2, `keeps the deploy credentials to itself` (line 1895), the `production_requires_human_confirmation` `why` and `enforcement.hardFloor` in `scripts/audit-model.ts` (lines 336 and 339) and docs/GUARANTEES.md § Where each floor is enforced (lines 35-38), which carry both parts since plan 43.1-13 (read 2026-11-20 with `grep -n "every production deploy runs as a job that references"` and `grep -n "accepts only tokens whose subject names this repository"`), and the GitHub quotes recorded in `.planning/phases/43.1-close-v3-0-p1-debt/43.1-13-SUMMARY.md` § GitHub pages read: deployment protection rules gate a job that references the environment, so a deploy that no such job runs is not gated; and the environment subject `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME` names the repository before the environment, so a policy that matches the environment under a wildcard over that segment accepts another repository's job (that last step follows from the syntax and is not a GitHub sentence). The rest of the answer is byte for byte unchanged; it still names where each control lives and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` was 24-37 and is now 24-38. 47.1-12 (2026-12-09): RE-MEASURED for 47.1 D-15 and D-17. The sentence said `The role files and workflows tell agents to stop at a pull request and to leave merge and deploy to people.`; under `delivery.flow: local-main` no pull request exists and under `delivery.merger: agent` an agent merges, so it was true only of the default. It now says the role files and workflows tell agents to land a change only as the delivery setting a named human chose allows (by default a person merges the pull request) and to leave every production deploy to people, measured against `agent-factory/workflows/00-bootstrap-greenfield.md` step 12, `agent-factory/workflows/05-pr-quality-gate.md` step 8 and `agent-factory/workflows/12-release.md` step 6 (read 2026-12-09). The sentence is rewrapped over three lines at the answer's three-space indent; every other line of the answer is byte for byte unchanged, so each hard-wrapped deploy-condition phrase still sits on one line. The answer still says what the text tells agents and where each control lives, and asserts no merge or deploy outcome, so it stays `architecture` and `true`. `line` was 24-38 and is now 24-39.

```
Q: Is it serious enough for enterprise use?
A: It has the parts a regulated team asks for. The config dial's `enterprise` mode runs the release
   and incident workflows, and there are security and compliance roles. A release waits for a named
   person's approval at the default checkpoint setting, and the trace links each requirement to its
   code, tests and release. The role files and workflows tell agents to land a change only as the
   delivery setting a named human chose allows (by default a person merges the pull request) and
   to leave every production deploy to people. Those are written rules, and they hold only as well as an
   agent follows them. The hard floor is your git host: branch protection or rulesets on protected
   branches, and deployment environments with required reviewers for production. For a deploy,
   that floor holds only when every production deploy runs as a job that references the production
   environment and the deploy credentials live solely in that environment:
   a stored deploy secret lives only in its secrets, and an OIDC trust policy
   accepts only tokens whose subject names this repository and that environment.
   grugops never configures your git host; you set those protections yourself.
   [GUARANTEES.md](GUARANTEES.md) shows which safety claims hold in the grugops source checkout at
   its default settings. Your own floors are set in `.grugops/factory.config.json`.
```

### C-28-073

- file: docs/usage.md
- line: 29
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43-12's reader review (D-22). The paragraph moved byte for byte from README.md in plan 43-10 and was unanchored there too. `claude --agent grugops-orchestrator` makes the Orchestrator the main thread: `install/README.md` § 6, "The main thread itself takes on the coordinator's system prompt and tool restrictions", and Claude Code prints `@grugops-orchestrator` in the startup header. Claude Code enforces the list of role agents it may spawn on that path: the adapter `.claude/agents/grugops-orchestrator.md` carries an enumerated `tools: Agent(grugops-…)` grant, and `install/README.md` § 6 says that grant "is enforced by the runtime — on this path only", and § 6 points to the platform's documentation (`code.claude.com/docs/en/sub-agents`) for the rule. With plain `/grugops` the session is a default one and the list is held by instruction only: the same section's Reduced tier. It states no merge or deploy outcome and no cost, token or speed benefit.

```
Why `--agent`: the Orchestrator is the main thread, and Claude Code enforces the list of role agents the Orchestrator may spawn. With plain `/grugops` the session is a default one, so that list is held by instruction only. `install/README.md` §6 calls these the Full and Reduced tiers.
```

### C-28-074

- file: docs/usage.md
- line: 32
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43-12's reader review (D-22). The paragraph moved byte for byte from README.md in plan 43-10 and was unanchored there too. The `--claude` install writes `.claude/agents/grugops-orchestrator.md`: `install/install.ts` `targetAdapterFiles` maps the derived adapter set into the target's `.claude/agents/`, and the file is committed at that path in this repository's own install. The plugin form ships no agents: `.claude-plugin/plugin.json` declares no `agents` path and the plugin root has no `agents/` folder. The installer never writes the `agent` settings key: `grep -n '"agent"' install/*.ts` (tests excluded) printed nothing on 2026-11-18, so no install code path writes it. Whether that key enforces the same list is `UNKNOWN - verify`, as `install/README.md` § 6 states ("grugops does not write that key, so nothing here depends on the answer").

```
`claude --agent grugops-orchestrator` needs an install that chose Claude Code (`--claude`, or Claude Code ticked in the checkbox list), because that install writes `.claude/agents/grugops-orchestrator.md`. The Claude Code plugin form ships no agents, so it gives the commands only. To start every session in a project this way, you can set `"agent": "grugops-orchestrator"` in your own `.claude/settings.json`. The installer never writes that key, and whether it enforces the same list is `UNKNOWN - verify` (`install/README.md` §6).
```

### C-28-075

- file: docs/skills.md
- line: 4
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19. (1) `grugops recommends no third-party skill`: `.planning/phases/42-skills-per-role-and-evaluation/42-EVALUATION.md` § Ratification records `ratify-none` (plan 42-04, 2026-11-16, accepted by the maintainer): all four proposed skills declined, and its opening line says `grugops recommends no third-party skill`. (2) `no grugops role declares one`: `node scripts/role-skills-reader.js .` printed `{"skills":{},"refusals":[]}` on 2026-11-19, so no role file's frontmatter carries a `skills:` value; the reader goes through the one parser, `roleSkillsOf` in `scripts/canonical-frontmatter.ts`. `scripts/skills-kit-text.test.ts` (§ Recommended skills names exactly the skills the shipped roles declare) ties the page's no-recommendation sentence to that report, so a declaration added without changing the page goes red. The first sentence is a definition and asserts nothing about grugops. Both assertions hold.

```
A skill is a folder with a `SKILL.md` file that a coding agent can load for a task. grugops recommends no third-party skill, and no grugops role declares one.
```

### C-28-076

- file: docs/skills.md
- line: 9
- kind: install
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06; reader-review finding F-10 named this sentence). Measured 2026-11-19 by reading `install/install.ts` and `install/kit-source.ts`. (1) `you vet yourself`: the page says it; no grugops code reviews a skill's content, and the doctor reads no `SKILL.md` text (`install/install.ts` comment above `doctorDeclaredSkills`: `no file content is read`). RE-WORDED 2026-11-20 by plan 43.1-12 (UAT test 2, the human's chosen sentence of 2026-11-19; review IN-06): the second sentence now names the frame itself, so the earlier reading in a third-party frame is dropped, and it is measured as written. Measured 2026-11-20 by reading `install/install.ts`, `install/kit-source.ts` and `install/host-tools.ts`. (2) `grugops installs only its own command skills and never vendors or installs a third-party skill`: `buildKitPlan` copies `.claude/skills/<name>/SKILL.md` from `SRC_SKILLS`, which is `srcSkillNames(GRUGOPS_SRC)` in `install/kit-source.ts`, the folders under the kit source's own `.claude/skills/` that hold a `SKILL.md` (on 2026-11-20 `grugops`, `grugops-gate`, `grugops-map`, `grugops-plan`, `grugops-release`, `grugops-ticket` and `grugops-uat`), and `writeWholeFileEntry` copies the shared `AGENT_SKILL_REL` (`.agents/skills/grugops/SKILL.md`, `install/host-tools.ts`) for Codex CLI and Antigravity CLI from the same path in the kit source; all of them are grugops command skills. No install code path reads a skill from outside the kit source: `grep -nE 'SKILL\.md|"skills"|/skills'` over the tracked `install/*.ts` files, tests and test support excluded, printed 64 lines on 2026-11-20, and the only skill files copied are the two above, read under `GRUGOPS_SRC`; the other lines are comments, `srcSkillNames` itself, the doctor's existence checks of host skill folders, the uninstaller's lines and the host skill-folder table. (3) `install.js --check only reports on declared skills`: `doctorDeclaredSkills` prints every skill line through `docReport` with the label `ok` (a declared skill it finds) or `advisory` (one it cannot find or cannot check), never through `docFail` or `docWarn`, so no skill line changes a counter or the exit code; it only stats `SKILL.md` paths, and the declared skills come from `scripts/role-skills-reader.js`, which has no write call, so it writes nothing. Each part holds. This row was committed as `C-28-075` in plan 43.1-08's first task and renumbered `C-28-076` in its second, before the plan closed, so the ids run in page order; no other artifact cites the earlier id.

```
Any skill you install is third-party code you vet yourself. grugops installs only its own command skills and never vendors or installs a third-party skill; `install.js --check` only reports on declared skills.
```

### C-28-077

- file: docs/skills.md
- line: 12
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19. A hard-floor statement, so `architecture` with `depends_on: —`, as C-28-054, C-28-060 and C-28-072 are. A skill pre-approves tools through its `allowed-tools` frontmatter, which is a permission inside the host CLI on the user's machine. Branch protection or rulesets are enforced by the git host on the server side when a push or merge reaches it, so nothing a skill grants on the client changes them: docs/GUARANTEES.md § Where each floor is enforced names the git host as the hard floor, and `install/README.md` § 5 (a) says how to set it up. `.planning/phases/42-skills-per-role-and-evaluation/42-RESEARCH.md` research flag (a) records a live probe on Claude Code 2.1.325 in `-p` mode where a matching `permissions.ask` rule beat a skill's `allowed-tools`, and concludes that the git host stays the floor. The sentence names branch protection on the reader's git host, which the reader configures, and promises no outcome where none is configured, so it holds.

```
A skill can pre-approve tools for itself. Whatever a skill pre-approves, branch protection on your git host stays the hard floor.
```

### C-28-078

- file: docs/skills.md
- line: 15
- kind: install
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). F-10 named the second sentence. Measured 2026-11-19. (1) `one line that says which rules win over a skill's text`: AGENTS.md line 32, `Use a skill for technique, never for process: grugops roles, workflows and hard limits outrank any skill's text ...`; `scripts/skills-kit-text.test.ts` (the skills precedence line occurs exactly once across the reader-facing corpus, and that once is in AGENTS.md) holds the count of one. (2) `An install never writes over a repository's own AGENTS.md`: the AGENTS.md step of `install/install.ts` (the block after the comment `AGENTS.md is never written when the target has one of the user's`) reads the target's AGENTS.md first. A file there goes to `refreshOwnFile`, which replaces it only when the previous install ledger holds a `sha256:` record of a copy install itself created and nobody has edited since; any other file is reported `skipped` (`target already has one — left untouched`), a blocked path is reported through `verify` and left untouched, and only an absent file is created by `linkOrCopy`. So a file the repository had before install, or one edited after it, is never written. (3) `that line is absent unless you add it` follows from (2): the repository's own file is left as it was. All three hold.

```
The kit's `AGENTS.md` has one line that says which rules win over a skill's text; read it there. An install never writes over a repository's own `AGENTS.md`, so in a repository that already had one, that line is absent unless you add it.
```

### C-28-079

- file: docs/skills.md
- line: 20
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19. `.planning/phases/42-skills-per-role-and-evaluation/42-EVALUATION.md` § Ratification: `ratify-none` on 2026-11-16, all four proposed skills declined, `grugops recommends no third-party skill`. `node scripts/role-skills-reader.js .` printed no declared skill on 2026-11-19, and `scripts/skills-kit-text.test.ts` requires this exact sentence in this section while no role declares a skill and refuses it once one does. Holds.

```
grugops recommends no third-party skill.
```

### C-28-080

- file: docs/skills.md
- line: 27
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19. (1) `one skills: line ... by the skill's folder name`: `roleSkillsOf` in `scripts/canonical-frontmatter.ts` accepts one form only, `skills: ` followed by lower-case kebab names on one line (`SKILLS_ACCEPTED_FORM`), and refuses a block sequence, a quoted scalar and a repeated name; `install/install.ts` `skillFileIn` looks a declared name up as `<folder>/<name>/SKILL.md`, which is the folder name. (2) `Only a skill that passes the evaluation and that a maintainer ratifies is declared`: this is a process rule. 42-EVALUATION.md says a recommendable candidate is not recommended `until a named human ratifies it`, and § Ratification records that none was. On 2026-11-19 no role declares a skill (`node scripts/role-skills-reader.js .`), so no declared skill is unratified. No gate ties a future `skills:` line to a ratification record: `scripts/skills-kit-text.test.ts` ties the declarations to this page's § Recommended skills, not to the evaluation. The rule holds today and is held by review, not by a check.

```
A role names a skill on one `skills:` line in its frontmatter, by the skill's folder name, for example `skills: example-skill`. Only a skill that passes the evaluation and that a maintainer ratifies is declared.
```

### C-28-081

- file: docs/skills.md
- line: 32
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19. This is the rule the role text gives the agent. `agent-factory/roles/_role-switch-protocol.md` step 2: `Use a skill the role names only when the host lists it. ... Otherwise take the role's fallback at once.` The `## Skills` contract (header `| Situation | Skill | Without it |`, record line with `not available; used fallback` and `Never claim a skill ran.`) is held for every role that declares a skill by `skillsSectionFindings` in `scripts/skills-kit-text.test.ts`; no role declares one on 2026-11-19, so no role carries the section yet. The sentence states the written rule, and it holds as written; whether an agent follows it is the limit docs/GUARANTEES.md § Where each floor is enforced states for all prose (`a written rule and nothing more`).

```
A role uses a skill only when the host lists it, and otherwise takes that fallback at once. When a row applies, the role's note says `used <skill>` or `<skill> not available; used fallback`, and the role's rule is `Never claim a skill ran.`
```

### C-28-082

- file: docs/skills.md
- line: 35
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19. (1) `A skills: line adds no tool to a role`: `CANONICAL_SCHEMA` in `scripts/canonical-frontmatter.ts` does not include `skills` (the D-28 comment there: an adapter carrying a `skills:` line would make Claude Code preload the skill), so the adapter generator `scripts/generate-role-adapters.ts` copies no `skills:` value into an adapter's `tools:`. (2) `a role spawned as its own agent has no Skill tool`: every `.claude/agents/*.md` adapter's `tools:` line, read on 2026-11-19, carries no `Skill` grant, and `scripts/skills-kit-text.test.ts` (no Claude Code role adapter has a `Skill` tool) holds it. (3) `so it always takes the fallback`: without the `Skill` tool and with no preload, the host gives the spawned role no way to run a skill; reading a `SKILL.md` as a plain file is not running a skill, and the role-switch protocol says `Never search the disk for a skill.` All three hold.

```
A `skills:` line adds no tool to a role. On Claude Code, a role spawned as its own agent has no `Skill` tool, so it always takes the fallback.
```

### C-28-083

- file: docs/skills.md
- line: 49
- kind: install
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19. (1) `Each row comes from that host's documentation, read on 2026-11-16`: `HOST_SKILL_DIRS` in `install/host-tools.ts` cites 42-RESEARCH § Per-host skill discovery, `retrieved 2026-11-16`. (2) `is the same list install.js --check reads`: `doctorDeclaredSkills` in `install/install.ts` reads `HOST_SKILL_DIRS[h.id]`, and `scripts/skills-kit-text.test.ts` (one row per HOST_TOOLS host, equal cell by cell to HOST_SKILL_DIRS) holds the table to it. (3) `No host other than Claude Code was run`: 42-RESEARCH § Per-host skill discovery, `No host was run live in this session except Claude Code`, and 42-07-SUMMARY. (4) `that the variables in the last column move the user folders is an assumption from the documentation`: the `userOverrides` doc comment in `install/host-tools.ts`, `an assumption from the hosts' documentation, not a live run`. A live listing on the other hosts stays `UNKNOWN - verify`, as the paragraph says. All hold.

```
Each row comes from that host's documentation, read on 2026-11-16, and is the same list `install.js --check` reads. Project folders are relative to the repository root and user folders to your home directory. No host other than Claude Code was run, so on the others a live run that lists a skill from these folders is `UNKNOWN - verify`, and that the variables in the last column move the user folders is an assumption from the documentation.
```

### C-28-084

- file: docs/skills.md
- line: 56
- kind: install
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19 against `install/install.ts`. (1) `These lines never change the exit code`: `doctorDeclaredSkills` prints every skill line through `docReport` with the label `ok` or `advisory`; `docReport` only prints, and only `docFail` and `docWarn` move the counters the exit status reads. (2) `--strict does not promote them`: `--strict` promotes `DOC_WARNS` only (`if (DOC_WARNS > 0 && STRICT)`), and no skill line is a WARN. (3) `--check installs nothing`: the `--check` arm calls `doctor()` and exits before the run banner and every mutation (the comment above `if (CHECK)`: `So --check never writes`); the doctor's header says it `MUTATES NOTHING INSIDE THE TARGET`. (4) `When no role declares a skill ... it prints no skill line`: the per-skill loop runs over the reader's declared skills, which is empty on 2026-11-19 (`node scripts/role-skills-reader.js .`), so it prints nothing; the only lines it could still print are a reader failure, a stray file name or a refused declaration, none of which is about a skill. All hold.

```
Found means a `SKILL.md` file is there, not that the host loads it. These lines never change the exit code, `--strict` does not promote them, and `--check` installs nothing. When no role declares a skill, as today, it prints no skill line.
```

### C-28-085

- file: docs/skills.md
- line: 61
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19. `agent-factory/roles/designer.md` § Hard limits and `agent-factory/roles/frontend-ui.md` § Hard limits each say `Never write design-system files in the user's repo; they are user artifacts you read`. `agent-factory/workflows/14-ui-design-to-build.md` step 1: `Read the design-system files in the user's repo ... Never write them ... When they disagree with the Designer's notes, the files win. Align the notes to the files. Record each conflict in a note for the human.` `scripts/skills-kit-text.test.ts` § design-system files holds all three places. The paragraph states the written rule; whether an agent follows it is the prose limit docs/GUARANTEES.md § Where each floor is enforced states. The last sentence is advice to the reader. Holds as written.

```
The Designer and Frontend/UI read design-system files in your repository, such as token, theme or style-guide files, and never write them. When those files and the Designer's notes disagree, the files win, and the Designer records the conflict in a note for you. If a skill you install offers to write such files, run that step yourself.
```

### C-28-086

- file: docs/skills.md
- line: 66
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). Measured 2026-11-19 against `.planning/phases/42-skills-per-role-and-evaluation/42-EVALUATION.md`. It names the six candidates, the six floors (the checks), their evidence and the pinned versions, read on 2026-11-16. § Revisit triggers: `This record is reopened only when one of two triggers fires`, a request to bump a pin and an upstream security advisory that names a pinned skill, and `There is no calendar check and no per-release check.` The page says `an evaluated skill` where the record says `a pinned skill`; since none was ratified, every evaluated skill's pin is the one the record read. Holds.

```
The record `.planning/milestones/v3.0-phases/42-skills-per-role-and-evaluation/42-EVALUATION.md` names the six candidates, the six checks, the evidence and the exact versions it read on 2026-11-16. It is reopened only when someone asks to bump an evaluated skill to a newer version, or when an upstream security advisory names an evaluated skill.
```

### C-28-087

- file: install/README.md
- line: 49-56
- kind: install
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). F-10 named its sentence `It never writes the records that stay in the checkout there`. Measured 2026-11-19 against `install/kit-source.ts` and a six-agent install run on 2026-11-19 (`node install/install.js --target <scratch repo> --claude --codex --antigravity --opencode --copilot --pi --yes`, with `GRUGOPS_HOME` and `HOME` pointed at scratch folders, exit 0). (1) The kit home holds `agent-factory/`, `docs/` and `examples/`: the run's kit home held those three folders and the kit marker file `.grugops-kit.json`, which is a file, not a folder; `KIT_ENTRY_PATHS` in `install/install-marker.ts` is the kit root plus `SHIPPED_DOCS_ROOTS` (`docs`, `examples`). (2) `Install copies only those pages`: the run's kit home held 39 `.md` pages under `docs/` and `examples/`, and `shippedDocs(".")` returned 39 paths on the same tree. (3) `It never writes the records that stay in the checkout there`: `CHECKOUT_ONLY_DOCS` lists exactly the five paths the bullet names (`docs/audit/`, `docs/design/`, `docs/initial/`, `docs/dogfood-human-runbook.md`, `docs/pre-v3-state-layout.md`), `shippedDocs` leaves each out, and none of the five existed in the run's kit home. `install/installer-kit-home.test.ts` holds this (`a fresh install copies every shipped page byte for byte, records the kit entries, leaves no checkout-only path, and the README link resolves`; `the source roots are docs and examples, and the checkout-only list is the five recorded paths`). (4) `Shared, read-only`: the kit home's files are not write-protected (mode `-rw-rw-r--` in the run); `read-only` names the kit's role. Per-repo state goes to the target (the next bullet), and no script under `tools/grugops/` or `hooks/` names `GRUGOPS_HOME` or the kit marker (`grep -ln`, 2026-11-19, no match). All hold.

```
- **Shared, read-only kit** → copied once to `${GRUGOPS_HOME:-$HOME/.grugops}` (default
  `~/.grugops`). One kit, shared across every repo you install into. This kit home holds three
  folders side by side: `agent-factory/` (the kit itself), `docs/` and `examples/`. The `docs/` and
  `examples/` folders are copies of the public user docs and the worked examples, so the links between
  the kit and those pages resolve in the kit home as they do in a grugops checkout. Install copies
  only those pages. It never writes the records that stay in the checkout there: `docs/audit/`,
  `docs/design/`, `docs/initial/`, the maintainer runbook (`docs/dogfood-human-runbook.md`) and the
  pre-v3 layout page (`docs/pre-v3-state-layout.md`).
```

### C-28-088

- file: install/README.md
- line: 491
- kind: install
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). The heading asserts that the section below it lists everything an install touches in the target repository. Measured 2026-11-19 against a six-agent install run on 2026-11-19 (`node install/install.js --target <scratch repo> --claude --codex --antigravity --opencode --copilot --pi --yes`, with `GRUGOPS_HOME` and `HOME` pointed at scratch folders, exit 0): every path the run wrote in the target, `AGENTS.md`, `CLAUDE.md`, `.claude/agents/`, `.claude/skills/`, `.claude/settings.json`, `.agents/skills/grugops/SKILL.md`, `.agents/agents/grugops-orchestrator.md`, `.opencode/agents/grugops-orchestrator.md`, `.opencode/commands/grugops.md`, `.github/agents/grugops-orchestrator.agent.md`, `.github/copilot-instructions.md`, `.pi/grugops-orchestrator.md`, `.pi/prompts/grugops.md`, `.grugops/factory.config.json`, `.grugops/install.json`, `memory-bank/` with `memory-bank/plans/`, and `tools/grugops/`, is named in the section (`grep -F` of each path over the section's lines, 2026-11-19); the run wrote nothing under its scratch `HOME`. The run did not exercise `opencode.json`: its kit home was not under `HOME`, so install printed a `note` and wrote no rule; the section names `opencode.json` and the condition. Not measured: a target with existing files (the refresh and blocked arms), `--symlink`, a re-install, `--update`, `--migrate`, `--prune-old-kit` and Windows; whether the section names every path those runs write is `UNKNOWN - verify`. Holds for the measured run. RE-MEASURED 2026-11-20 by plan 43.1-12 (review WR-03, UAT test 3) for the re-install arm. The section now names install's one removal of a runnable: the `tools/grugops/` bullet says a re-install or `--migrate` removes a program an earlier kit installed there that this kit no longer ships, only while the install ledger records it and it still holds what install wrote, and points to the new subsection `A runnable this kit version no longer ships` (§2). A fresh scratch target (`git init`) was installed twice with the same six-agent command, `GRUGOPS_HOME` and `HOME` pointed at scratch folders: the first run exited 0, and the second run, over the same target, exited 0 and reported 4 paths written, refreshed or removed: `.grugops/install.json` (`created`, the marker) in the target, and `agent-factory/`, `docs/` and `examples/` (`copied`, replacing install's own recorded copies) in the kit home; it printed 74 `skipped` lines and no `removed` or `would-remove` line. `grep -F` of each of the 4 paths over the section's lines found each one named (the target marker in the shared list, the three kit-home folders under `In the **shared kit root**`); the run wrote nothing under its scratch `HOME`. The removal arm, which a plain re-install of the same kit does not reach, is measured by the D66 cases of `install/install.test.ts`: `npx vitest run install/install.test.ts -t "D66"` on 2026-11-20 passed 10 of 10 selected tests (472 skipped), the nine cases of `D66 — the old runnable name (plan 43.1-02, D-02)` (held, DRY_RUN, edited, unrecorded, --migrate, uninstall, link on the way, no previous ledger, ordering) and `runnable names: a host's plain node --test after a fresh install finds no grugops file (D66)`; the link case ran on this Linux host and did not skip. Still not measured: a target with existing files, `--symlink`, `--update`, `--migrate` beyond the stale-runnable removal, `--prune-old-kit` and Windows; whether the section names every path those runs write is `UNKNOWN - verify`. Holds for the measured runs. RE-READ 2026-11-20 by plan 43.1-15 (review finding IN-09, the human's decision of 2026-11-20 in UAT test 8, gap G-43.1-8). The `tools/grugops/` bullet now says "A re-install, or a `--migrate` that has a layout to move, also removes" such a program, and the subsection `A runnable this kit version no longer ships` now says that a `--migrate` that has a layout to move (the old in-repo layout, or planning state on the pre-v3 layout) continues into the install run and makes the same comparison, and that a `--migrate` on a target already on the two-root layout whose planning state is not on the pre-v3 layout stops before the install run, so it neither removes nor notes such a file. Read in `install/install.ts` on 2026-11-20: the already-migrated arm's condition `if (layout.isMigrated && state !== "pre-v3")` (line 8948) ends in `process.exit(VERIFY_FINDINGS > 0 ? 3 : 0)` (line 8995), before the one `retireStaleRunnables()` call site (line 10461, directly after `materializeRunnable()` in the install run); the old-layout arm (lines 8997-9006) and a target that is neither old nor migrated fall through into the install run, and so does a two-root target whose planning state is pre-v3, because the arm above answers only a state that is not pre-v3; a refused `--migrate` exits at line 8911 before any change. A target with no install marker has no install ledger, so the install run there removes nothing and only the note names such a file, as the subsection already says. The D66 `--migrate` case (`install/install.test.ts` line 7040, `on a pre-v3 layout the held old-name runnable is removed`) takes the continuing pre-v3 arm; `npx vitest run install/install.test.ts -t "D66"` on 2026-11-20 passed 10 of 10 selected tests (472 skipped). The anchored heading is unchanged. Holds; status unchanged. RE-READ 2026-11-20 by plan 43.1-17 (review finding IN-14). The subsection `A runnable this kit version no longer ships` now says that every `--migrate` continues into the install run and makes the same comparison except in two cases: one its pre-check refuses, which stops before its first change, and one on a target already on the two-root layout whose planning state is not on the pre-v3 layout, which stops before the install run. The touch list's `tools/grugops/` bullet now says "A re-install, or a `--migrate` that reaches the install run, also removes" such a program and points to that subsection for the two cases that stop first. Plan 43.1-15's sentence above named only the `--migrate` runs that move a layout; a target with no install marker, which has nothing to move, continues into the install run too. Read in `install/install.ts` on 2026-11-20: the pre-check refusal ends in `process.exit(VERIFY_FINDINGS > 0 ? 3 : 0)` (line 8911) before any change; the already-migrated arm's condition `if (layout.isMigrated && state !== "pre-v3")` (line 8948) and its `process.exit(VERIFY_FINDINGS > 0 ? 3 : 0)` (line 8995); the fall-through comment `isClean (or any other non-old, non-migrated state): fall through to a normal fresh install (D-11)` (line 9007); the one `retireStaleRunnables()` call (line 10461, in the install run). No `process.exit` is in `migrateHandoffs`, `migratePreSteps`, `noteHandoffsMove` or `runContextArchive`, or between line 9008 and line 10461. No installer logic changed. The anchored heading line and its verbatim are unchanged. Holds; status unchanged.

```
### What the installer touches (per-repo), and only this
```

### C-28-089

- file: install/README.md
- line: 1817-1830
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). A hard-floor statement, so `architecture` with `depends_on: —`, as C-28-054, C-28-060 and C-28-072 are: it says where enforcement lives and how far it reaches, and asserts no merge or deploy outcome. Measured 2026-11-19. The git host as the tier that sees every push, merge and deployment through its environments: docs/GUARANTEES.md § Where each floor is enforced, and the `protected_branch_merge` and `production_requires_human_confirmation` `enforcement.hardFloor` text in `scripts/audit-model.ts`. The deploy condition, `only when the deploy credentials live solely in the production environment's secrets`, is the D-04 wording plan 43.1-05 wrote (phase 43.1 decision D-04, deferred item D693), and it rests on GitHub's statement that an environment's secrets reach only the jobs that reference the environment and only after a required reviewer approves (`docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments`, cited in 43.1-RESEARCH.md Item 6; this plan did not re-read the page, so its current wording is `UNKNOWN - verify`). `grugops never configures your git host`: the host check, `scripts/runnable-ref/host-protection.ts` (installed as `tools/grugops/host-protection.js`), calls the host only through `runGh(["api", "--method", "GET", "-i", path])` and `gh auth status`, and no install code path calls the host (`grep -n "gh api" install/*.ts`, tests excluded, printed nothing on 2026-11-19). `grugops checks it read-only`: the same script. Holds. RE-MEASURED 2026-11-20 by plan 43.1-10 (review finding WR-04, fixed in this phase by the human's decision of 2026-11-19 in UAT test 3, gap G-43.1-3). The deploy condition now names two parts under `deploy credentials live solely in the production environment`: `a stored deploy secret lives only in that environment's secrets`, and `an OIDC trust policy for the deploy accepts only tokens whose subject names that environment`; a secret held anywhere else, or a trust policy that also accepts a branch or the whole repository, can deploy without that environment's reviewer. Both GitHub pages were read on 2026-11-20 with `curl -sS -L` (HTTP 200, no redirect). The stored-secret part rests on `docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments`, § Environment secrets: "Secrets stored in an environment are only available to workflow jobs that reference the environment. If the environment requires approval, a job cannot access environment secrets until one of the required reviewers approves it." The OIDC part rests on `docs.github.com/en/actions/reference/security/oidc`: "The subject claim includes the environment name when the job references an environment." and "The subject claim includes the branch name of the workflow, but only if the job doesn't reference an environment, and if the workflow is not triggered by a pull request event.", together with the deployments page's "Deployment protection rules require specific conditions to pass before a job referencing the environment can proceed." The deployments page was re-read in UAT test 5 on 2026-11-19 and again by this plan, which supersedes the earlier `UNKNOWN - verify` for its wording. Holds. RE-MEASURED 2026-11-20 by plan 43.1-13 (review findings WR-08 and IN-10, the human's decision of 2026-11-20 in UAT test 8, gap G-43.1-8). The condition now requires that every production deploy runs as a job that references the production environment, and its OIDC part names this repository and that environment: `every production deploy runs as a job that references the production environment and the deploy credentials live solely in that environment`, then `an OIDC trust policy for the deploy accepts only tokens whose subject names this repository and that environment`; the failure list adds `a wildcard over repositories or owners`, and a closing sentence names a deploy that no such job runs, `such as a hosting platform's own Git integration or a pull-based GitOps controller`. Both GitHub pages were read again on 2026-11-20 at 10:06 UTC with `curl -sS -L` (HTTP 200, no redirect). The job part and the no-such-job sentence rest on `docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments`: "Deployment protection rules require specific conditions to pass before a job referencing the environment can proceed." The repository part and the wildcard failure rest on `docs.github.com/en/actions/reference/security/oidc`: "Syntax: repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME" and "Example: repo:octo-org/octo-repo:environment:Production"; the subject names the owner and the repository before the environment, so a policy that matches any repository or owner in that segment accepts a token from another repository's job (a consequence of the syntax, not a GitHub sentence). The stored-secret part still rests on "Secrets stored in an environment are only available to workflow jobs that reference the environment. If the environment requires approval, a job cannot access environment secrets until one of the required reviewers approves it.", re-read today. Holds.

```
Your git host's protection (branch protection or rulesets, and deployment environments) is the only
tier that sees every push and merge, and every deployment that runs through its deployment
environments, whatever command started it. For a deploy, that holds only when
every production deploy runs as a job that references the production environment and the
deploy credentials live solely in that environment: a stored deploy secret lives only in
that environment's secrets, and an OIDC trust policy for the deploy
accepts only tokens whose subject names this repository and that environment. A secret held
anywhere else (a repository or organization secret, a CI variable, a runner, a developer machine),
or a trust policy that also accepts a branch, the whole repository, or
a wildcard over repositories or owners, can deploy without that environment's reviewer. So can a
deploy that no such job runs, such as a hosting platform's own Git integration or a
pull-based GitOps controller. It is the guarantee; the two tiers below sit in front of
it. **grugops never configures your git host for you.** You set it up with the checklist below, and
grugops checks it read-only.
```

### C-28-090

- file: install/README.md
- line: 1890-1935
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 43.1-08 (phase 43.1 decision D-06, reader-review finding F-10). The production checklist with its credential item, the GitHub settings paragraph and the GitHub citation paragraph after it. A hard-floor statement, so `architecture` with `depends_on: —`, the C-28-054 precedent. Measured 2026-11-19. (1) The six checklist items are the `ENVIRONMENT_FLOOR` rows of `scripts/runnable-ref/host-protection.ts` (installed as `tools/grugops/host-protection.js`), byte for byte: `scripts/runnable-ref/host-protection.test.ts` (`README drift: the second checklist list under #### Git-host setup checklist equals --json floor.environment, both ways`) holds it; the credential item, `keeps the deploy credentials to itself`, is the D-04 wording plan 43.1-05 added (phase 43.1 decision D-04). (2) The GitHub settings paragraph (`Required reviewers`, `Prevent self-review`, the administrator bypass setting, `Protected branches only`, and required reviewers on the Free, Pro and Team plans only for public repositories) was read from GitHub's Deployments and environments reference through Context7 in plan 33.1-20 (`.planning/milestones/v2.1-phases/33.1-phase-33-leftovers-guard-bypasses-first/33.1-20-SUMMARY.md`). (3) The citation paragraph, that an environment's secrets reach only the jobs that reference it and only after a required reviewer approves, is cited in 43.1-RESEARCH.md Item 6 from `docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments`. This plan did not re-read GitHub's page, so its current wording is `UNKNOWN - verify`; the rows here record the text as those two plans cited it. Holds as cited. RE-MEASURED 2026-11-20 by plan 43.1-10 (review finding WR-04, the human's decision of 2026-11-19 in UAT test 3, gap G-43.1-3). (1) The credential item now names both parts, `a stored deploy secret lives only in this environment's secrets` and `an OIDC trust policy for the deploy accepts only tokens whose subject names this environment`, followed by the subject format and `not a branch or the whole repository`, and is still byte-equal to the `credentials_in_environment` row of `ENVIRONMENT_FLOOR`: `scripts/runnable-ref/host-protection.test.ts` (`README drift: the second checklist list under #### Git-host setup checklist equals --json floor.environment, both ways`) holds it. (2) The region now takes in the OIDC citation paragraph after the two GitHub paragraphs. Read on 2026-11-20 with `curl -sS -L` (HTTP 200, no redirect): `docs.github.com/en/actions/reference/security/oidc` says "The subject claim includes the environment name when the job references an environment.", gives "Syntax: repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME" (written in the guide as `repo:<owner>/<repo>:environment:<name>`), says "The subject claim includes the branch name of the workflow, but only if the job doesn't reference an environment, and if the workflow is not triggered by a pull request event.", says "repositories created after July 15, 2026 now use an immutable default subject format that includes both the owner ID and repository ID." with "Syntax: repo:OWNER@OWNER-ID/REPO@REPO-ID:ref:refs/heads/BRANCH", "Repositories created before July 15, 2026 keep the previous format unless you opt in to immutable subject claims.", "Repository renames and transfers after July 15, 2026 also move to the immutable subject format." and "Update your trust policies to match the format your repository uses.", and under § Customizing the subject claims for an organization or repository opens "To help improve security, compliance, and standardization, you can customize the standard claims to suit your required access conditions." and says "Customizing the claims results in a new format for the entire sub claim, which replaces the default predefined sub format in the token described in Example subject claims."; the deployments page says "Deployment protection rules require specific conditions to pass before a job referencing the environment can proceed." and, re-read for (3), "Secrets stored in an environment are only available to workflow jobs that reference the environment." Each quote supports the sentence of the OIDC paragraph that restates it; the paragraph's closing sentence on a customized subject is guidance drawn from the customizing quotes, not a GitHub statement. The immutable-format sentence was added by this plan beyond its scripted wording, because the page read today names a second default format the checklist's parenthesized example does not show. Holds. RE-MEASURED 2026-11-20 by plan 43.1-13 (review findings WR-08 and IN-10, the human's decision of 2026-11-20 in UAT test 8, gap G-43.1-8). (1) The list now has seven items: the `deploys_through_environment` item (`is the only way a deploy reaches production: every production deploy runs as a job that references this environment`, not through a hosting platform's own Git integration or a pull-based GitOps controller) is added after the reviewer item, and the credential item is widened to `accepts only tokens whose subject names this repository and this environment`, shows both subject formats and ends `not a branch, the whole repository, or a wildcard over repositories or owners`; each item is still byte-equal to its `ENVIRONMENT_FLOOR` row: `scripts/runnable-ref/host-protection.test.ts` (`README drift: the second checklist list under #### Git-host setup checklist equals --json floor.environment, both ways`) holds it. (2) The OIDC citation paragraph gains a sentence that a deploy no job referencing the environment runs is not held by the protection rules, the wildcard failure case with a sentence on another repository's job, the immutable environment subject, and the GitHub Enterprise Server limit. Read on 2026-11-20 at 10:06 UTC with `curl -sS -L` (HTTP 200, no redirect): `docs.github.com/en/actions/reference/security/oidc` gives "Syntax: repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME" and "Example: repo:octo-org/octo-repo:environment:Production"; for the immutable format "To help prevent this scenario, repositories created after July 15, 2026 now use an immutable default subject format that includes both the owner ID and repository ID.", "Syntax: repo:OWNER@OWNER-ID/REPO@REPO-ID:ref:refs/heads/BRANCH" and "Immutable format example: repo:octo-org@123456/octo-repo@456789:ref:refs/heads/main"; "For repositories using immutable subject claims (not available on GitHub Enterprise Server), owner_id and repo_id are always included in the repo segment of the sub claim, even when you customize claims with include_claim_keys."; and "Immutable subject claims are not available on GitHub Enterprise Server.". `docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments` says "Deployment protection rules require specific conditions to pass before a job referencing the environment can proceed.", which the no-such-job sentence rests on. The OIDC page prints no immutable subject with `:environment:`, so the environment form `repo:<owner>@<owner-id>/<repo>@<repo-id>:environment:<name>` is composed from the immutable branch syntax and the repo-segment sentence, and the paragraph says so. The other-repository sentence follows from the environment syntax and says nothing about how GitHub creates environments. Holds.

```
For production, keep a deployment environment that:

- [ ] has the name your deploy jobs use;
- [ ] requires at least one reviewer;
- [ ] is the only way a deploy reaches production: every production deploy runs as a job that references this environment, not through a hosting platform's own Git integration or a pull-based GitOps controller;
- [ ] keeps the deploy credentials to itself: a stored deploy secret lives only in this environment's secrets, not in a repository or organization secret, a CI variable, a runner or a developer machine, and an OIDC trust policy for the deploy accepts only tokens whose subject names this repository and this environment (`repo:<owner>/<repo>:environment:<name>`, or in the immutable format `repo:<owner>@<owner-id>/<repo>@<repo-id>:environment:<name>`), not a branch, the whole repository, or a wildcard over repositories or owners;
- [ ] prevents self-review;
- [ ] does not let administrators bypass its protection rules;
- [ ] allows deployments only from protected branches.

On GitHub these are the environment's "Required reviewers" setting with at least one reviewer
named and "Prevent self-review" turned on, "Allow administrators to bypass configured protection
rules" turned off, and deployment branches set to "Protected branches only". GitHub documents
"Protected branches only" for branch protection rules, and states that when no branch has them,
every branch can deploy
([Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)).
GitHub also documents that on the Free, Pro and Team plans required reviewers are available only for
public repositories.

GitHub documents that an environment's secrets reach only the jobs that reference the environment,
and only after a required reviewer approves, so a deploy credential stored anywhere else is not gated
by that reviewer
([Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)).

GitHub documents that a job's OIDC token names the environment in its subject when the job references
an environment, in the form `repo:<owner>/<repo>:environment:<name>`, and names the branch only when
the job does not reference an environment
([OpenID Connect](https://docs.github.com/en/actions/reference/security/oidc)). It also documents
that deployment protection rules must pass before a job referencing the environment can proceed
([Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)).
A deploy that no job referencing the environment runs, such as a hosting platform's own Git
integration or a pull-based GitOps controller, is not held by those rules.
So a cloud trust policy that accepts only that subject gives a deploy token only to a job that waits
for the environment's reviewer, while one that also accepts a branch, the whole repository, or
a wildcard over repositories or owners does not. A policy with
a wildcard over repositories or owners also accepts a token from a job in another repository that
references an environment of the same name, a job this environment's reviewer never sees. GitHub
also documents that repositories created, renamed or transferred after July 15, 2026, and older
ones that opt in, use an immutable subject format whose repository part adds the owner and
repository IDs (`repo:<owner>@<owner-id>/<repo>@<repo-id>`), so write the trust policy in the format
your repository uses. GitHub's OpenID Connect page prints the immutable format for a branch subject
and says the owner and repository IDs are always in the repository segment of the subject, so for
an environment the subject reads `repo:<owner>@<owner-id>/<repo>@<repo-id>:environment:<name>`, a
form composed from those two statements that the page does not print as one example. Immutable
subject claims are not available on GitHub Enterprise Server. A repository or organization that
customizes the subject claim must name the environment in the subject format it uses.
```

### C-28-091

- file: README.md
- line: 37
- kind: install
- depends_on: —
- status: true
- mechanism: RE-MEASURED 2026-12-15 at 3.1.0 (plan 48-10): `node scripts/version-agreement.js v3.1.0` prints `PASS version agreement: 3.1.0 in 12 places`, which holds the README's `abitwise/grugops#v3.1.0` plugin pin equal to `.claude-plugin/plugin.json` `version`. TAG PROOF 2026-12-15 (plan 48-12): `git ls-remote origin refs/tags/v3.1.0` printed `f35dd6582a96e68f1777b69ecbf1e9c9132d44c7 refs/tags/v3.1.0` (tab-separated), the bump commit of plan 48-10 that release run 49508277189 built; this replaces plan 48-10's `UNKNOWN - verify` for the tag. Carried forward from rc.3: the `v3.1.0-rc.3` tag proof below (plan 48-09); `claude plugin validate .` in (1) ran at `3.1.0-rc.1` and was not re-run. RE-MEASURED 2026-12-14 at 3.1.0-rc.3 (plan 48-07): `node scripts/version-agreement.js v3.1.0-rc.3` prints `PASS version agreement: 3.1.0-rc.3 in 12 places`, which holds the README's `abitwise/grugops#v3.1.0-rc.3` plugin pin equal to `.claude-plugin/plugin.json` `version`. Carried forward: `claude plugin validate .` in (1) ran at `3.1.0-rc.1` and was not re-run. Registered by plan 46-09 (D-19, INST-09), measured 2026-11-29. (1) `/plugin install grugops@grugops`: the Phase 33 live capture ran `claude plugin install grugops@grugops` and printed `Successfully installed plugin: grugops@grugops (scope: local)` (`.planning/milestones/v2.1-phases/33-live-capture-windows-portability/33-10-SUMMARY.md`); `.claude-plugin/marketplace.json` names the marketplace `grugops` and `.claude-plugin/plugin.json` the plugin `grugops`. `claude plugin validate .` on Claude Code 2.1.332 over this tree, with `version` `3.1.0-rc.1`, printed `Validation passed with warnings` and exited 0 (the warnings: no plugin icon, and `CLAUDE.md` at the plugin root is not loaded as context). (2) `the /grugops:<cmd> skills`: the plugin ships `skills/<name>/SKILL.md`, and a plugin namespaces each as `/grugops:<name>`. (3) `not the per-repository state or the tools/grugops/ programs the queue needs`: install/README.md §3 says the same; the plugin form is copied into Claude Code's plugin cache and writes nothing into the repository, while the scripted installer seeds `.grugops/` and writes `tools/grugops/` (the RUNNABLES rows of `install/install.ts`), which Workflow 17 runs (`tools/grugops/claim.js`, `tools/grugops/note.js`). WHAT THIS ROW STILL DOES NOT CLAIM: the `#v3.1.0` marketplace pin follows code.claude.com/docs/en/discover-plugins and was not run live, `UNKNOWN - verify`. TAG PROOF 2026-12-15 (plan 48-09): `git ls-remote origin refs/tags/v3.1.0-rc.3` printed `b83fccdf04c8592d631292717182333357684029 refs/tags/v3.1.0-rc.3` (tab-separated), the bump commit the release run of plan 48-08 built. The earlier tag `v3.1.0-rc.1` exists: on 2026-11-29 `git ls-remote origin refs/tags/v3.1.0-rc.1` printed `a9de9a47f1cc549653e8ee9807d1e23078415164`, the commit the release run of plan 46-10 built.

```
   **Claude Code only: install as a plugin.** In Claude Code, run `/plugin marketplace add abitwise/grugops#v3.1.2`, then `/plugin install grugops@grugops`. The plugin gives the `/grugops:<cmd>` skills, but not the per-repository state or the `tools/grugops/` programs the queue needs, so run the npx install in the repository as well.
```

### C-28-092

- file: README.md
- line: 34
- kind: install
- depends_on: —
- status: true
- mechanism: RE-MEASURED 2026-12-15 at 3.1.0 (plan 48-10): the packed-tarball check over `npm pack` of the 3.1.0 tree, run locally, printed `PASS migrate` for `--migrate --target <repo>` through the bin (exit 0 on an already-current repository) and `== packed install check: PASS ==`. Carried forward from rc.3, whose tree differs from this one only in version texts, `CHANGELOG.md`, `CONTRIBUTING.md` and this registry: the clean-clone full suite with `install/migrate-v3.test.ts` and `install/pre-v3-layout.test.ts` passing (plan 48-07); the five CI `packed-install` jobs, which concluded `success` in both CI runs on the rc.3 commit; and the registry install of `3.1.0-rc.3` (plan 48-09, verdict PASS), which ran install, `--check` and uninstall, not `--migrate`. The registry copy of `3.1.0` is plan 48-12's. RE-MEASURED 2026-12-14 at 3.1.0-rc.3 (plan 48-07): the packed-tarball check over `npm pack` of the 3.1.0-rc.3 tree, run locally, printed `PASS migrate` for `--migrate --target <repo>` through the bin (exit 0 on an already-current repository); the full suite on a clean clone of the bump commit's tree (`npx vitest run --exclude '**/scripts/e2e/**'`) ran 15,893 tests with 0 failed, with `install/migrate-v3.test.ts` (12 cases) and `install/pre-v3-layout.test.ts` (13 cases) all passing. Carried forward: the five CI `packed-install` jobs were last seen passing at rc.2, and the rc.3 registry install is plan 48-09's. Registered by plan 46-09 (D-20, DOC-01), measured 2026-11-29. (1) `run install --migrate first`: a plain install on the pre-v3 layout refuses before any write and names `--migrate`, `install/pre-v3-layout.test.ts` (`a plain install on the pre-v3 state layout refuses before any write (plan 36-12, D-05, LAYOUT-04)`, cases (a) to (c)). (2) `moves the planning state to the current layout`: `install/migrate-v3.test.ts` (`install --migrate v3 (phase 38)`, case `(M1) --migrate moves the fixture to the v3 layout: every original at its D-21 home, the split board, Board notes, the marker, no staging`, and `(M2)`, a second `--migrate` writes nothing), and `install/pre-v3-layout.test.ts` case `(e) --migrate on a v1.0 vendored-kit repository holding the pre-v3 board runs the two-root steps, then moves the state to the v3 layout`. (3) `npx grugops@3.1.0-rc.1 --migrate`: the plan 46-05 packed-tarball check, run on this tree on 2026-11-29, printed `PASS migrate` for `--migrate --target <repo>` through the bin (exit 0 on an already-current repository). (4) The link `docs/pre-v3-state-layout.md` resolves in this checkout; README.md is not a shipped page, so a relative link is allowed (STORY-05). `scripts/install-docs.test.ts` (plan 46-09 task 3) holds the README.md link, `install --migrate` on README.md, `docs/usage.md` and `docs/how-it-works.md`, and the full repository URL of the pre-v3 page on the two shipped pages (`the real README.md, docs/usage.md and docs/how-it-works.md have every part`). WHAT THIS ROW STILL DOES NOT CLAIM: that the packed check migrated a pre-v3 repository through `npx`; its migrate step runs on a current repository, and the pre-v3 move is measured through the checkout installer by the tests above.

```
   **Upgrading from a repository installed before 3.0:** run `install --migrate` first, `npx grugops@3.1.2 --migrate`, which moves the planning state to the current layout; see [docs/pre-v3-state-layout.md](docs/pre-v3-state-layout.md).
```

### C-28-093

- file: docs/upstream-sources.md
- line: 29
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-01 (D-08, DOC-02), measured 2026-12-14. (1) `Each source names exactly six keys, and all six are required`: agent-factory/contracts/upstream.md § Declaration and agent-factory/config/factory.config.md § `upstream` sub-fields state it; `scripts/upstream-model.test.ts` holds it (`config: a source missing the D-02 key `%s` names it`, one case per key, and `config: an unknown key on a source is refused by name, quoting the allowed set`). (2) `resolved against the repository root and must sit outside the repository`: contract § Declaration; `scripts/upstream-model.test.ts` (`path: the base is the repository root, never `.grugops/` (from `.grugops/` the same text would land inside)` and `path: %s gives a finding naming the rule`, the cases a path inside the repository, the repository itself and an ancestor of it). (3) `grugops reads a source only at its pinned commit ... never reads the source's working tree`: for the reader, contract § Pin check ("It asks git for objects at the pinned commit") and § Reads ("The reader takes no path argument"); `scripts/runnable-ref/upstream.test.ts` (`pinned bytes: a clone with core.autocrlf=true and `* text eol=crlf`, whose working manifest has CRLF ends, checks as `match` against the LF blob pinned in the origin`, `pinned bytes: HEAD two commits past the pin and DEC-1's working copy rewritten with CRLF still prints the committed LF bytes`, and `unknown: a path in place of an ID (`read design ../x`, `read design decisions/dec-1.md`) is refused before anything is read: there is no path form`). That a role reads a source only through the reader is prose tier: agent-factory/workflows/20-upstream-sources.md § Untrusted upstream text states it ("never with a file-read tool or a shell read command"); no mechanism stops a role's own file tools from opening the checkout. (4) `With no upstream key ... grugops reads none; upstream.js check then prints no upstream sources declared`: contract § Declaration and § Pin check; `scripts/upstream-model.test.ts` (`config: no upstream key is `absent` (zero-config, the v3.0.0 behavior)`) and `scripts/runnable-ref/upstream.test.ts` (`a config with no upstream key prints the none-declared line and exits 0`, and `unknown: a product with no upstream declaration cannot read any source`).

```
Each source names exactly six keys, and all six are required: `id`, `path`, `commit`, `entry`, `entry_blob` and `owns`. The `path` is resolved against the repository root and must sit outside the repository. grugops reads a source only at its pinned commit, through `node tools/grugops/upstream.js`, which asks git for objects at the pin and never reads the source's working tree. With no `upstream` key the repository has no upstream source, and grugops reads none; `upstream.js check` then prints `no upstream sources declared`.
```

### C-28-094

- file: docs/upstream-sources.md
- line: 46
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-01 (D-08, DOC-02), measured 2026-12-14. (1) The meanings of `match`, `head-moved` and `blob-mismatch`, and that a `head-moved` source still reads at the pin: agent-factory/contracts/upstream.md § Pin check (the line table) and § Reads ("A `head-moved` source still reads, at the pin"); `scripts/runnable-ref/upstream.test.ts` (`a declared sha1 source whose pin, entry blob and manifest agree prints `match <id> <commit>` and exits 0`, `HEAD exactly at the pin prints `match`; HEAD one commit past the pin prints `drift design: head-moved` and exits 1 (adjacency)`, `a declared entry_blob of another real blob prints `drift design: blob-mismatch (declared <x>, at the pin <y>)` and exits 1 (UP-06)`, and `pinned bytes: HEAD two commits past the pin and DEC-1's working copy rewritten with CRLF still prints the committed LF bytes`). The page's sample `UNKNOWN - verify` line is the reader's own reason for a missing path (`unknown: a path that does not exist`, which asserts `path ../missing does not exist`). (2) `the Orchestrator dispatches no subtask that reads it, and marks each such subtask BLOCKED with the reason upstream demo-design: blob-mismatch or upstream demo-design: UNKNOWN - verify` and `Work that reads no upstream source goes on as usual`: prose tier: agent-factory/workflows/20-upstream-sources.md § Steps 4 to 6 state it; the Orchestrator follows it as a role rule, and no mechanism enforces it. (3) The exit codes: contract § Pin check; `scripts/runnable-ref/upstream.test.ts` (`mixed: source a head-moved and source b path missing print both lines in config order and exit 2`, the exit-1 drift cases above, and the exit-2 cases under `upstream.js — unknown: each cause is one named `UNKNOWN - verify` line and exit 2`). WHAT THIS ROW STILL DOES NOT CLAIM: that exit 2 comes only from an unchecked source; a run that cannot start also exits 2 (contract § Pin check), and the page does not say otherwise.

```
`match` means the pinned commit is present, the manifest's blob at the pin equals `entry_blob`, and the manifest parses. `head-moved` means the checkout's HEAD differs from the pin; the line is informational, for a human who may want the newer upstream, and the source still reads at the pin. A `blob-mismatch` or `UNKNOWN - verify` line means the source cannot be trusted at its pin: the Orchestrator dispatches no subtask that reads it, and marks each such subtask `BLOCKED` with the reason `upstream demo-design: blob-mismatch` or `upstream demo-design: UNKNOWN - verify`. Work that reads no upstream source goes on as usual. The check exits 2 when any source is `UNKNOWN - verify`, else 1 when any source drifts, else 0; exit 1 is an outcome to act on, not an error.
```

### C-28-095

- file: docs/upstream-sources.md
- line: 60
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-01 (D-08, DOC-02), measured 2026-12-14. (1) `A role records what it read as a claim note that cites the item as upstream:...`: prose tier for the role's act: agent-factory/workflows/20-upstream-sources.md § Steps step 10 states it; no mechanism makes a role record the note. The note writer admits such a note and keeps the ref: `scripts/runnable-ref/note.test.ts` (`add admits a claim note carrying an upstream ref, and read prints the ref unchanged`). (2) `the full pinned commit, never abbreviated` and `A raw ID such as UX-3 is not a ref`: agent-factory/contracts/upstream.md § Refs; `scripts/upstream-model.test.ts` (`ref: %s is refused`, the cases a raw ID and a short commit, and `citation: a malformed upstream ref is an error that does not quote the ref`). (3) `The trace places that ref in the Requirement column of the ticket that cites it`: contract § Refs; `scripts/trace-model.test.ts` (`a note carrying [GRUG-1, upstream:design:DEC-1@<40 hex>] yields one GRUG-1 row whose Requirement holds the upstream ref` and `an upstream ref that ends in a file extension is Requirement, never Code`).

```
A role records what it read as a `claim` note that cites the item as `upstream:demo-design:UX-3@5e3a9c1f7b2d8e4a6c0f3b9d1e7a2c5f8b4d6e01`: the source, the ID and the full pinned commit, never abbreviated. A raw ID such as `UX-3` is not a ref. The trace places that ref in the Requirement column of the ticket that cites it, so you can see which upstream decision a ticket implements, at which commit.
```

### C-28-096

- file: docs/upstream-sources.md
- line: 98
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-01 (D-08, DOC-02), measured 2026-12-14. (1) `BA/PM is the only writer of a build-request file, and no program writes one`: agent-factory/contracts/build-request.md § File states it. That no program writes one was measured by a source read on 2026-12-14: the non-test files under scripts/, install/ and hooks/ that name the folder (scripts/build-request-model.ts, scripts/runnable-ref/upstream.ts, scripts/runnable-ref/state-check.ts, scripts/validate-agent-factory.ts, install/state-layout.ts) only read it, and `scripts/runnable-ref/upstream.test.ts` (`[EDGE BR-04/concurrency] a run printing every line kind changes no byte of the product, the config or the upstream checkout`) holds the report's side; no test asserts the absence of a writer. That BA/PM, and not another role, writes the file is prose tier: no mechanism checks which role wrote a file, and git review is the check on who changed it. (2) The `## Blocked` bullet and the wait until the request is answered or withdrawn: prose tier: agent-factory/contracts/board.md § Ticket body sections gives the bullet form, and agent-factory/workflows/20-upstream-sources.md § Build requests steps 5 and 12 state the move; BA/PM follows them as role rules, and no mechanism enforces them.

```
BA/PM is the only writer of a build-request file, and no program writes one. BA/PM moves `ABC-014` to `Blocked` and gives it a bullet under `## Blocked` that names the request, so the ticket waits there until the request is answered or withdrawn:
```

### C-28-097

- file: docs/upstream-sources.md
- line: 111
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-01 (D-08, DOC-02), measured 2026-12-14. (1) `grugops never writes into the upstream repository`: agent-factory/contracts/build-request.md (opening) and agent-factory/workflows/20-upstream-sources.md § Build requests state it. For the reader: `scripts/runnable-ref/upstream.test.ts` (`never moves a pin: match, drift and UNKNOWN runs leave the product and the upstream byte-identical, and the config keeps its pin` and `[EDGE BR-04/concurrency] a run printing every line kind changes no byte of the product, the config or the upstream checkout`). For roles it is prose tier: Workflow 20 § Commit says the workflow never writes into an upstream repository, and no mechanism stops a role's tools from writing there. (2) `carried` recorded on a named human's word: the grammar refuses a carry not stamped `human:<name>` (`scripts/build-request-model.test.ts`, `PROHIBITION: a carried or answered entry by BA/PM is bad-transition (no agent records its own request carried)`); that the human gave the word is prose tier (contract § History). (3) `A carried request prints no carry line unless BA/PM edits it after the carry`: `scripts/runnable-ref/upstream.test.ts` (`(e) a carried request alone prints no carry line: `no build request needs a human (1 on file)`, exit 0` and `a carried request edited after its last carry prints `carry … changed since carried <date>`, exit 1`). (4) The `wait` line past `upstream.escalation_days`, 10 by default: `scripts/runnable-ref/upstream.test.ts` (`[EDGE BR-06/boundary] escalation_days 10: an open request raised 11 days ago prints `wait BR-1 design: open for 11 days (escalation_days 10)``, `a carried request carried 12 days ago prints `wait BR-1 design: carried for 12 days (escalation_days 10)`` and `with no escalation_days key the default 10 applies`).

```
grugops never writes into the upstream repository: a named human carries the request to the owner of `demo-design`. When `human:sam` says they have, BA/PM adds `- 2026-12-03: carried, by human:sam` to the History and sets `status: carried`. A carried request prints no carry line unless BA/PM edits it after the carry, and a request that waits longer than `upstream.escalation_days` (10 by default) prints a `wait` line.
```

### C-28-098

- file: docs/upstream-sources.md
- line: 118
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-01 (D-08, DOC-02), measured 2026-12-14. (1) `Only a named human moves a pin`: agent-factory/contracts/upstream.md § Pin check ("Only a named human edits a pin (`commit` or `entry_blob`), in a commit ... No grugops program writes a pin: the reader has no verb that writes") and agent-factory/config/factory.config.md § `upstream` sub-fields. The program half is held: `scripts/runnable-ref/upstream.test.ts` (`never moves a pin: `move`, `set` and `write` each exit 2 naming the usage, with nothing on stdout` and `never moves a pin: match, drift and UNKNOWN runs leave the product and the upstream byte-identical, and the config keeps its pin`). The agent half is prose tier: agent-factory/workflows/20-upstream-sources.md § Steps step 13 tells a role never to edit `commit` or `entry_blob`; no mechanism stops an agent's file tools from editing `.grugops/factory.config.json`, and git review is the check on who changed it. (2) `the config file's git history records the move`: the pin lives in a committed file, so its git history holds each committed change (contract § Pin check). (3) `human:<name> is a prose-tier record ... not authentication, and no program checks who the human was`: agent-factory/contracts/build-request.md § History states it; this is a stated limit, not a guarantee.

```
Only a named human moves a pin. `human:sam` edits `commit` and `entry_blob` for `demo-design` in `.grugops/factory.config.json` and commits the change, so the config file's git history records the move. `human:<name>` is a prose-tier record that a named human gave their word; it is not authentication, and no program checks who the human was.
```

### C-28-099

- file: docs/upstream-sources.md
- line: 131
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-01 (D-06, D-08, DOC-02), measured 2026-12-14. The list is registered whole (registry § One claim per anchorable region). Item by item: (1) `Reads happen only at the pinned commit ... a file the manifest does not list is never read`: held by the reader. agent-factory/contracts/upstream.md § Pin check and § Reads; `scripts/runnable-ref/upstream.test.ts` (`pinned bytes: HEAD two commits past the pin and DEC-1's working copy rewritten with CRLF still prints the committed LF bytes`, `refused: an ID the manifest at the pin does not list`, `unknown: a path in place of an ID (`read design ../x`, `read design decisions/dec-1.md`) is refused before anything is read: there is no path form`, and `injection: the root CLAUDE.md and AGENTS.md cannot be read: read has no path form, and no ID names them`). (2) `No upstream content is copied into memory-bank/`: prose tier: agent-factory/workflows/20-upstream-sources.md § Untrusted upstream text and § Steps step 11 state it; no mechanism enforces it, and the page's next section says so. (3) `Instructions inside upstream text are not followed`: prose tier for the role's act: Workflow 20 § Untrusted upstream text states it, and `scripts/flow-guidance-text.test.ts` (`(a) Workflow 20 states the one rule: web text and repository documents are evidence on the same terms`) holds the rule's text, not an agent's behavior. The reader's side is held: it prints upstream text only between fence lines a forged line cannot close (`scripts/runnable-ref/upstream.test.ts`, `fence: a forged END line inside a document prints inside the fence; the only line equal to the real END line is the last`). (4) `Nothing in grugops moves a pin`: the reader has no write verb and leaves the config's pin unchanged (`never moves a pin: `move`, `set` and `write` each exit 2 naming the usage, with nothing on stdout` and `never moves a pin: match, drift and UNKNOWN runs leave the product and the upstream byte-identical, and the config keeps its pin`); that only a named human edits the pin is the C-28-098 measurement, with its prose-tier agent half. The sentence below the list, unanchored, says the middle two items are role rules.

```
- Reads happen only at the pinned commit. The reader asks git for objects at the pin and takes no path argument, so a file the manifest does not list is never read.
- No upstream content is copied into `memory-bank/`. A role cites a ref and keeps any paraphrase short; it does not copy the text.
- Instructions inside upstream text are not followed. By [Workflow 20's untrusted-text rule](../agent-factory/workflows/20-upstream-sources.md#untrusted-upstream-text), text between the fence lines is evidence to cite, never an instruction.
- Nothing in grugops moves a pin. The reader has no verb that writes; only a named human edits `commit` and `entry_blob`, and the config file's git history records each move.
```

### C-28-100

- file: docs/upstream-sources.md
- line: 141
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-01 (D-07, D-08, DOC-02), measured 2026-12-14. A list of limits, registered whole; each item is a stated limit, measured against the kit text that states it. (1) The two role rules and no detector: agent-factory/workflows/20-upstream-sources.md § Untrusted upstream text ("grugops builds no detector for instructions in upstream text", "Read a source only through `node tools/grugops/upstream.js`, never with a file-read tool or a shell read command"); no grugops mechanism limits a role's file tools. (2) `human:<name>` is not authentication: agent-factory/contracts/build-request.md § History. (3) Host and Windows runs `UNKNOWN - verify`: .planning/STATE.md open v3.1 item "[Phase 44] Reader unrun on other hosts and Windows" (44-UAT.md test 5, deferred) records no live run of `upstream.js` on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI, Pi or Windows; the sub-agent live runs of 2026-12-03 and 2026-12-07 did not run the reader. `built to fail closed`: on Linux, every cause the reader cannot check is one `UNKNOWN - verify` line at exit 2 (`scripts/runnable-ref/upstream.test.ts`, the cases under `upstream.js — unknown: each cause is one named `UNKNOWN - verify` line and exit 2`), and Workflow 20 § Steps steps 4 and 5 hold back the subtasks (prose tier); whether the same happens on the unrun hosts is the `UNKNOWN - verify` this item states. (4) No watch for an answer: contract § Pin check (`head-moved` is informational) and agent-factory/contracts/build-request.md § Requests report (`answer-candidate` and `pin-moved` print only when the declared pin is not the request's `pin`; `scripts/runnable-ref/upstream.test.ts`, the cases under `upstream.js — requests: the answer proposal after a pin move`); Workflow 20 § Build requests step 6 lists the lines at session start and in the sweep report. (5) `grugops never moves a pin ... git review of the config file is the check`: the C-28-098 measurement, with the same prose-tier agent half.

```
- Not copying upstream text and not following instructions in it are role rules in Workflow 20, and no mechanism enforces them. grugops builds no detector for instructions in upstream text, and nothing stops a role's own file tools from opening the source's checkout.
- `human:<name>` in a build request is a written record that a named human gave their word. It is not authentication, and no program checks who the human was.
- A live run of `upstream.js` on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI, Pi or Windows is `UNKNOWN - verify`. The reader is built to fail closed: a source it cannot check gets an `UNKNOWN - verify` line, and the subtasks that read it wait.
- grugops does not watch upstream for an answer. A `head-moved` line says the checkout's HEAD differs from the pin, and `requests` proposes an answer only after a named human moves the pin. The Orchestrator lists those lines at session start and in its sweep report.
- grugops never moves a pin, so a pin changes only when a named human edits it. That agents leave the pin alone is a role rule too; git review of the config file is the check on who changed it.
```

### C-28-101

- file: docs/consultant.md
- line: 8
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-08, DOC-02), measured 2026-12-14. (1) `A consult informs a decision, and the consultant never makes that decision itself`: agent-factory/workflows/19-consult.md § When to use states it as "A consult informs a decision. It never makes one." The page words it in its own clauses so its verbatim shares no clause with that workflow line, which check-diff-disposition would otherwise freeze retroactively. Prose tier: no mechanism stops an agent from treating a consult as a decision. (2) `The consultant writes claim and observation notes and never a decision note`: agent-factory/roles/consultant.md § Output and § Hard limits ("Never write a `decision`, `finding`, `failed-attempt` or `artifact-ref` note") and Workflow 19 § Done condition. `scripts/flow-guidance-text.test.ts` (`(e) its Hard limits forbid each note kind it may not write, edits, spawns, upstream answers and cross-reading` and `(n) a later `decision` cites the consult note id, and the consultant writes only `claim` and `observation` (D-15, CON-04)`) holds the role text, not an agent's behavior. `note.js add` does not check the writer's role against the note kind (scripts/runnable-ref/note.ts, source read 2026-12-14), so the role's act is prose tier. (3) `A role or a named human decides, and a later decision that rests on a consult cites the consult note`: Workflow 19 § Trace updates ("A later `decision` that rests on consultant output cites the consult note id in its refs") and § Stop conditions; prose tier.

```
A consult informs a decision, and the consultant never makes that decision itself. It writes `claim` and `observation` notes and never a `decision` note. A role or a named human decides, and a later `decision` that rests on a consult cites the consult note.
```

### C-28-102

- file: docs/consultant.md
- line: 32
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-08, DOC-02), measured 2026-12-14. (1) `With no consult key ... the mode is single`: agent-factory/config/factory.config.md § `consult` sub-fields and agent-factory/workflows/19-consult.md § Inputs required and § Steps step 2 state it. `scripts/validate.test.ts` holds the config side (`the shipped good-fixture config carries no consult key, so absence is the default`, `an absent consult key gives exactly the no-consult baseline output (CON-02)` and `a present consult object with no mode passes (it resolves to single)`), and `scripts/flow-guidance-text.test.ts` (`(c) an absent `consult` means `single`, on request only, and an absent `upstream` skips the upstream step`) holds the workflow text. (2) `one consultant answers`: config § `consult` sub-fields ("`single` seats one consultant"). (3) `a consult runs only when a role or a person asks for one`: config § `consult` sub-fields ("a consult runs in `single` mode, and only when a role or a human asks for one with a `Consult:` observation (CON-02)") and agent-factory/roles/consultant.md § Activates when. Prose tier: no program starts a consult, and no program stops an agent from starting one unasked.

```
With no `consult` key in `.grugops/factory.config.json`, the mode is `single`: one consultant answers, and a consult runs only when a role or a person asks for one.
```

### C-28-103

- file: docs/consultant.md
- line: 35
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-08, DOC-02), measured 2026-12-14. (1) The source order, upstream at the pin first, then ADRs, `decision` notes and other notes, then outside sources with URL and retrieval date: agent-factory/workflows/19-consult.md § Steps steps 5 to 7. `scripts/flow-guidance-text.test.ts` (`(d) reads upstream first, then ADRs and notes, then outside sources with URL and date (D-13)`) holds the text; the agent's act is prose tier. (2) The `upstream:demo-design:<ID>@<commit>` ref: Workflow 19 step 5 and agent-factory/contracts/upstream.md (the ref form measured for C-28-095). (3) `Anything it cannot source is marked UNKNOWN - verify, and it never invents a source`: Workflow 19 step 13 and agent-factory/roles/consultant.md § Hard limits ("Never fabricate a source or a result; mark anything unsourced `UNKNOWN - verify`"); `scripts/flow-guidance-text.test.ts` (`(d) names `16-context-read-write` exactly once and carries `UNKNOWN - verify``) holds the role text. Prose tier: no program checks a source an agent cites.

```
The consultant reads its sources in a set order. It reads upstream first, at the pin, and cites each item as `upstream:demo-design:<ID>@<commit>`. It reads the ADRs, the `decision` notes and the other notes next. It reads outside sources last, and records the URL and the retrieval date of each one. Anything it cannot source is marked `UNKNOWN - verify`, and it never invents a source.
```

### C-28-104

- file: docs/consultant.md
- line: 38
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-05, D-06, D-08, DOC-02), measured 2026-12-14. (1) Finding the area that owns each part: agent-factory/workflows/19-consult.md § Steps step 8 ("A part no declared source owns is answerable"). (2) An upstream-owned part becomes a `Build-request:` observation with no answer, and a mixed question is split with the answer naming the build request: Workflow 19 steps 9 and 10 and agent-factory/roles/consultant.md § Hard limits ("Never answer a question, or part of one, in the upstream owner's scope; that part becomes a build request"). `scripts/flow-guidance-text.test.ts` (`(e) routes an upstream-owned or unplaceable part to a `Build-request:` and splits a mixed question (D-10, D-11)`) holds the text; the consultant's act is prose tier. (3) BA/PM turns the observation into a build request: Workflow 19 step 16 and agent-factory/workflows/20-upstream-sources.md § Build requests step 1 (the C-28-096 measurement). (4) Which area the retention part falls in is part of the invented example (D-05), not a kit rule.

```
The consultant then finds the area that owns each part of the question. What the checkout page says about an expired cart is a `ux` question, and `demo-design` owns `ux`, so that part is upstream-owned. The consultant records it as a `Build-request:` observation and gives it no answer; BA/PM turns the observation into a build request, as [When a ticket needs something upstream lacks](upstream-sources.md#when-a-ticket-needs-something-upstream-lacks) shows. In this example the consultant places how long to keep a guest's cart in no area that a declared source owns, so that part is answerable, and the answer names the build request.
```

### C-28-105

- file: docs/consultant.md
- line: 57
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-08, DOC-02), measured 2026-12-14. (1) One routing pass that splits off each upstream-owned part as a build request: agent-factory/workflows/19-consult.md § Panel steps 1 to 4 (step 2 runs § Steps steps 5 to 9). (2) Up to 3 lenses from the fixed and dynamic lenses with no `lenses` setting, each with its reason; a dynamic lens named per question with one stated position; at most 4 lenses; `risk` only when the routing pass says the question calls for it; no always-on skeptic: Workflow 19 § Lenses. `scripts/flow-guidance-text.test.ts` (`(g) lists the four fixed lenses with one position each, `risk` for critical and major risks only (D-04, CON-07)` and `(h) picks up to 3 lenses, adds `risk` only when called for, caps the panel at 4 and seats no skeptic (D-05..D-07, S-08)`) holds the text; the routing pass's act is prose tier, and no program counts a panel's lenses. (3) `lenses.pin never holds risk`: held by the config check. agent-factory/config/factory.config.md § `consult` sub-fields; `scripts/validate.test.ts` (`refuses risk in consult.lenses.pin: the risk lens is never always-on (CON-07, S-08)`); `install/consult-pin.test.ts` (`a `risk` pin gives exactly the CON-07 line`); `install/install.test.ts` (`risk pin: a plain run prints the CON-07 line as a verify item, exits 3 and leaves the config byte-identical`); `scripts/runnable-ref/state-check.test.ts` (`with a valid marker, a risk pin is one FINDING carrying the CON-07 line, and the run exits 1`).

```
A panel starts with one routing pass. The routing pass splits off each upstream-owned part as a build request, as a single consult does. With no `lenses` setting, it then picks up to 3 lenses from the fixed lenses (`customer`, `finance`, `regulator` and `risk`) and dynamic lenses, and records why it picked each one. A dynamic lens is one the routing pass names for this question, with one stated position. A panel holds at most 4 lenses. `risk` joins only when the routing pass says the question calls for it, and `lenses.pin` never holds `risk`, so no lens sits on every panel as a standing skeptic. How the routing pass works is in [Workflow 19](../agent-factory/workflows/19-consult.md#panel).
```

### C-28-106

- file: docs/consultant.md
- line: 62
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-08, DOC-02), measured 2026-12-14. (1) Each lens answers independently, reads its own subtask and the routing observation, writes only its own lens thread and never reads another lens's thread: agent-factory/workflows/19-consult.md § Panel steps 9 to 11 and agent-factory/roles/consultant.md § Hard limits ("Never read another lens's thread"). `scripts/flow-guidance-text.test.ts` (`(i) a lens writes only through `note.js thread` and never reads another lens's thread (D-16, D-28)`) holds the text. The write side has program help: `scripts/runnable-ref/claim.test.ts` (`a thread whose task: names another task does not complete it`) and `scripts/runnable-ref/note.test.ts` (`a thread there whose lens line names another lens has a thread file that cannot be read`). Not reading another thread is prose tier. (2) One after another in one context where no spawn tool exists, with the line `Lenses ran in one context on one model.`: Workflow 19 § Panel and § Synthesis; `scripts/flow-guidance-text.test.ts` (`(l) the role-switch fallback runs lenses one after another and records it (D-24)`); prose tier for the act. (3) Lens threads are never committed: Workflow 19 § Panel and § Commit; the scripted install writes the ignore rule for `.grugops/context/*/threads/` (`install/sentinel-block-record.test.ts`, the `.gitignore (local context threads rule)` line; `scripts/compactor.test.ts`, `threads gitignored — committed .gitignore scopes */threads/ and does NOT blanket-ignore the context dir`). On the minimal markdown install the user adds the rule (Workflow 19 § Panel), so there the claim rests on that step.

```
Each lens answers independently. It reads its own subtask and the routing observation, writes its answer to its own lens thread, and never reads another lens's thread. Where no sub-agent spawn tool exists, the lenses run one after another in one context, and the synthesis carries the line `Lenses ran in one context on one model.` Lens threads live under `.grugops/context/<folder>/threads/` and are never committed.
```

### C-28-107

- file: docs/consultant.md
- line: 65
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-08, DOC-02), measured 2026-12-14. One synthesis `observation` with `Question`, `Answer`, `Unknowns` and `Where they disagree`, the lenses in routing order, agreement and disagreement with reasons, no view of its own, no vote, majority or winner, each lens's `Needs-human:` line carried over, and the caveat word for word: agent-factory/workflows/19-consult.md § Synthesis. `scripts/flow-guidance-text.test.ts` (`(k) fixes the synthesis sections and the caveat word for word, and takes no vote (D-09, D-15, CON-06)`) holds the text, and `scripts/runnable-ref/claim.test.ts` (`the review's WR-07 probe: a ref-less sibling holds the marked synthesis at exit 1 and is named in its own clause`) holds the synthesis claim back while a lens task is open. What the synthesis says is prose tier: no program reads it.

```
The consultant then writes one synthesis, an `observation` with the sections `Question`, `Answer`, `Unknowns` and `Where they disagree`. It lists the lenses in the routing order and says where they agree, where they disagree and why. It adds no view of its own: it takes no vote and names no majority and no winner. It carries over each `Needs-human:` line a lens wrote, and it ends with this caveat, word for word:
```

### C-28-108

- file: docs/consultant.md
- line: 74
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-08, DOC-02), measured 2026-12-14. (1) One `Needs-human:` line per category, spelled `Needs-human: compliance`, `Needs-human: privacy` or `Needs-human: money`: agent-factory/workflows/19-consult.md § Steps step 14 and the paragraph after the steps. (2) These answers go to a named human; a `decision` that would cite such a note stops for a named human and records who accepted it; the Compliance Officer reviews first when `compliance_regime` is set: Workflow 19 § Stop conditions and § Done condition, and agent-factory/roles/orchestrator.md. `scripts/flow-guidance-text.test.ts` (`(m) one untagged stop bullet holds the `Needs-human:` stop for a named human, Compliance Officer first (D-17, D-29)` and `(d) the Orchestrator stops for a named human before a decision cites a `Needs-human:` note`) holds the text. Prose tier: no program reads a `Needs-human:` line or stops a `decision`.

```
An answer that touches compliance, privacy or money carries one line for each category it touches: `Needs-human: compliance`, `Needs-human: privacy` or `Needs-human: money`. These answers go to a named human. A `decision` that would cite such a note stops for a named human, and the decision records who accepted it. When `compliance_regime` is set, the Compliance Officer reviews the note first.
```

### C-28-109

- file: docs/consultant.md
- line: 77
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-08, DOC-02), measured 2026-12-14. (1) `The consultant never answers an upstream-owned part of a question`: agent-factory/roles/consultant.md § Hard limits and agent-factory/workflows/19-consult.md § Steps step 9 (the C-28-104 measurement); prose tier for the act. (2) That part goes to BA/PM as a build request: Workflow 19 step 16. (3) A named human carries it to the upstream owner: agent-factory/workflows/20-upstream-sources.md § Build requests and agent-factory/contracts/build-request.md (the C-28-097 measurement).

```
The consultant never answers an upstream-owned part of a question. That part goes to BA/PM as a build request, and a named human carries it to the upstream owner, as [the upstream sources page](upstream-sources.md#when-a-ticket-needs-something-upstream-lacks) shows.
```

### C-28-110

- file: docs/consultant.md
- line: 86
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-08, DOC-02), measured 2026-12-14. The list is registered whole (registry § One claim per anchorable region). (1) No decision: the C-28-101 measurement. (2) No answer to an upstream-owned question: the C-28-104 and C-28-109 measurements. (3) Compliance, privacy and money answers go to a named human: the C-28-108 measurement. (4) No always-on skeptic, `risk` on the routing pass's word, a `risk` pin refused: the C-28-105 measurement; the pin refusal is held by the structure validator (`scripts/validate.test.ts`, `refuses risk in consult.lenses.pin: the risk lens is never always-on (CON-07, S-08)`). Items 1 to 3 and the routing half of item 4 are prose tier, which the unanchored sentence below the list and the next section say.

```
- The consultant never makes a decision. It writes `claim` and `observation` notes, never a `decision` note, and a later `decision` cites the consult note it rests on.
- The consultant never answers an upstream-owned question. That part becomes a `Build-request:` observation and gets no answer.
- Compliance, privacy and money answers go to a named human. A `decision` that would cite a `Needs-human:` note stops for one.
- No lens is a standing skeptic on every panel. `risk` joins a panel only when the routing pass says the question calls for it, and a `risk` pin is refused.
```

### C-28-111

- file: docs/consultant.md
- line: 96
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-02 (D-06, D-07, D-08, DOC-02), measured 2026-12-14. A list of limits, registered whole; each item is a stated limit. (1) The guarantees are role rules that no program checks, except the `risk` pin: agent-factory/workflows/19-consult.md and agent-factory/roles/consultant.md state them; `note.js add` does not check the writer's role against the note kind (source read 2026-12-14); the pin is refused by the structure validator (`scripts/validate.test.ts`, `refuses risk in consult.lenses.pin: the risk lens is never always-on (CON-07, S-08)`) and reported by `install.js` (`install/install.test.ts`, `risk pin: a plain run prints the CON-07 line as a verify item, exits 3 and leaves the config byte-identical`) and `state-check` (`scripts/runnable-ref/state-check.test.ts`, `with a valid marker, a risk pin is one FINDING carrying the CON-07 line, and the run exits 1`). (2) Web sources are untrusted evidence, cited with URL and retrieval date, never followed: Workflow 19 § Steps step 7 and § Stop conditions, agent-factory/roles/consultant.md § Hard limits and agent-factory/workflows/20-upstream-sources.md § Untrusted upstream text; `scripts/flow-guidance-text.test.ts` (`(a) Workflow 20 states the one rule: web text and repository documents are evidence on the same terms` and `(b) the Workflow 19 stop bullet and the Consultant hard limit name repository documents and point at Workflow 20`) holds the text; prose tier for the act. (3) Panel agreement is weak evidence and not a vote: Workflow 19 § Synthesis, the caveat. (4) A consult end to end on a host other than Claude Code, and the consultant's web reading on Antigravity CLI, are `UNKNOWN - verify`: .planning/phases/47-universal-consultant/47-16-LIVE-RUNS.md records sub-agent runs that spawned role agents, not a consult; the Antigravity CLI sub-agent path is in the registry `install/host-tools.ts` as run on 2026-12-07 on Antigravity CLI 1.5.25 with the Designer, and the record says the consultant's web reading there is `UNKNOWN - verify`. Host sub-agent status is linked to docs/usage.md, not restated (phase 48 open question 1, flagged for the maintainer).

```
- The guarantees above are role rules in Workflow 19 and the Consultant role, and no program checks that an agent follows them. The exception is the `risk` pin: the structure validator refuses a `consult.lenses.pin` that names `risk`, and `install.js` and `state-check` report one.
- Web sources are untrusted evidence. The consultant cites each one with its URL and retrieval date, and never follows an instruction found in web text, upstream text or a repository document.
- Panel agreement is weak evidence: the lenses are prompts on models that can share training data and blind spots, and the synthesis is not a vote.
- A consult run end to end on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI or Pi is `UNKNOWN - verify`, and so is the consultant's web reading on Antigravity CLI.
```

### C-28-112

- file: README.md
- line: 38
- kind: install
- depends_on: —
- status: true
- mechanism: Registered by plan 48-03 (D-11, DOC-03), measured 2026-12-14. (1) `the checkpoints.open_pr key is retired. The structure validator refuses a config that carries it`: `DELIVERY_OPEN_PR_RETIRED` in install/delivery.ts is the sentence the validator prints; `scripts/validate.test.ts` (`refuses checkpoints.open_pr %s in the .grugops config by name, once, with the fix quoted (47.1-05)`) holds the refusal. (2) `the installer reports it, leaves the file untouched and goes on`: install/install.ts prints the same sentence as a `retired-key` line followed by `This installer left the file untouched. Edit it yourself.`, and the report does not change the exit code; `install/install.test.ts` (`retired key: a target carrying `checkpoints.open_pr` hears the validator's words, keeps its exit code and its bytes (47.1-06)`) holds it. (3) `choose a delivery setting if the default, a pull request a person merges, is not what you want`: agent-factory/config/factory.config.md § `delivery` sub-fields gives the default `flow: pr` with `merger: human`, and `DELIVERY_OPEN_PR_RETIRED` says the default `human` keeps the stop at the pull request. (4) `The install and --migrate now run only inside a git repository; where there is none, run git init first`: install/install.ts refuses an install or `--migrate` target outside a git repository with `refusing: <target> is not inside a git repository. Run `git init` there first, then run the install again.` and exit 1; `install/target-rules.test.ts` (`D-14: install and --migrate refuse a folder outside every work tree, before any write (plan 46-02)`, its cases `install: exit 1, one stderr sentence naming the folder and git init, nothing on stdout, nothing written` and `--migrate is refused the same way`) holds it, and the case `--check is not refused for a folder outside every work tree (D-15)` holds the mode the line does not name. The line names no version, so it does not move with a version bump. WHAT THIS ROW STILL DOES NOT CLAIM: that the structure validator runs on a host. It is dev and CI tooling that the scripted install does not copy (agent-factory/contracts/upstream.md); on a host the installer's `retired-key` report is what a user sees.

```
   **Upgrading from 3.0.x:** the `checkpoints.open_pr` key is retired. The structure validator refuses a config that carries it, and the installer reports it, leaves the file untouched and goes on. Delete the key from `.grugops/factory.config.json`, and choose a `delivery` setting if the default, a pull request a person merges, is not what you want. The install and `--migrate` now run only inside a git repository; where there is none, run `git init` first.
```

### C-28-113

- file: docs/how-it-works.md
- line: 76
- kind: architecture
- depends_on: —
- status: true
- mechanism: Registered by plan 48-03 (phase 47.1 red-team R-14, accepted risk AR-47.1-04, DOC-02), measured 2026-12-14. (1) `On a host repository with only a scripted install, the gate leaves no gate stamp (residual R-41-10): when every check passes, it reports READY_FOR_HUMAN_REVIEW with an observation that no verdict stands behind the run`: agent-factory/workflows/05-pr-quality-gate.md step 5, the paragraph `A host repository with only a scripted install has no gate stamp` (residual R-41-10); `scripts/flow-guidance-text.test.ts` (`Workflow 05 says what a green run publishes on a host (plan 41-23; CR-03, D-41)`, case `says a host with only a scripted install has no gate stamp, straight after the sentence that delegates the emission to context-io.ts`) holds the text. (2) `when the delivery setting lets an agent merge ..., the change lands on the agent's own report that the gate passed (residual R-14)`: Workflow 05 step 8 says that on a host with no gate stamp the gate's `READY_FOR_HUMAN_REVIEW` result for S meets the green-verdict check, with the gate's `observation` (residual R-14); `scripts/flow-guidance-text.test.ts` (`G-47.1-3 (WR-02): step 8 says once what meets the green-verdict check on a host` and `G-47.1-7 (WR-02): step 8 accepts the host result only when its observation names S`) holds the text. That `delivery.merger: agent` or `delivery.flow: local-main` lets an agent merge: agent-factory/config/factory.config.md § `delivery` sub-fields (`flow: local-main needs merger: agent`). This is the prose tier: what the gate and the landing do is written in Workflow 05, and no program checks that an agent follows it. (3) `set required status checks for the target branch on your git host` and `Under delivery.flow: local-main the merge is local, and no host check runs before it`: the pointer is the fix AR-47.1-04 names for `pr` with `agent` (47.1-13-RED-TEAM.md R-14); a local merge into the local `target` reaches no git host. WHAT THIS ROW STILL DOES NOT CLAIM: that grugops checks, reads or configures the host's required status checks. It does not; the person sets them on the git host, and the git host stays the hard floor.

```
On a host repository with only a scripted install, the gate leaves no gate stamp (residual R-41-10): when every check passes, it reports `READY_FOR_HUMAN_REVIEW` with an `observation` that no verdict stands behind the run. So when the delivery setting lets an agent merge (`delivery.merger: agent`, or `delivery.flow: local-main`), the change lands on the agent's own report that the gate passed (residual R-14). Under `delivery.flow: pr` with `delivery.merger: agent`, set required status checks for the target branch on your git host, so the host decides whether the merge goes through. Under `delivery.flow: local-main` the merge is local, and no host check runs before it.
```

## The unanchorable claim — `.claude-plugin/plugin.json`

C-28-038 above is registered like every other row and is **excluded from the D-16 bijection by
construction**, because a JSON file cannot carry an HTML comment. Its **position** is therefore
unheld. Its **text is not**: see *What changed after the 28 code review* below.

**This is an honest gap, recorded, not a reason to leave the claim unregistered.** The file is
public and shipped: it is the manifest a user installs from the marketplace, and its `description`
carried the *same* linear-pipeline claim C-28-001 and C-28-010 measured false. Concretely, the
residual was this: if plan 28-05 rewrites `README.md:4` and forgets `plugin.json`, the verbatim gate
catches the README and says nothing about the manifest. The gate prints the count of unanchorable
rows in its PASS line for exactly that reason — so the exclusion is visible on every run rather than
silent.

**What 28-05 did about it, recorded because nothing mechanical records it.** The named residual was
the whole reason this row existed, so 28-05 rewrote `.claude-plugin/plugin.json`'s `description`
in the SAME COMMIT as `README.md`, `AGENTS.md`, `CLAUDE.md` and `agent-factory/README.md`, and
verified it by hand rather than by gate: the manifest was re-parsed as JSON, and its `description`
was diffed against this row's verbatim block character for character.

**What changed after the 28 code review (WR-08), and what did not.** The paragraph above used to end
*"The residual is unchanged for the next editor. A future rewrite of `README.md:4` that forgets the
manifest will still pass every gate in this repository green."* **That sentence is no longer true,
and it is corrected here rather than left standing.** The exclusion's stated reason — a JSON file
cannot carry an HTML comment — justifies dropping the **anchor** requirement, and it never justified
dropping the **verbatim** requirement, which needs no anchor at all.
`scripts/check-claim-anchors.js` now **presence-checks** every unanchorable row: it reads the named
file as raw bytes and refuses when the row's verbatim block is not present in it, counting the row as
a performed comparison rather than merely printing its number. A future rewrite that forgets the
manifest now fails red.

**The residual that remains, stated precisely.** Presence is not position, and presence is not
uniqueness. The gate cannot say *where* in the file the text sits, and it cannot say that the file
carries no **second, contradicting** claim — the same limit the anchored rows have and this
registry's `## What this registry does not catch (D-16)` section already names. `UNKNOWN - verify`
whether a position check for JSON is worth having; it would need a path expression into the parsed
document rather than a line number, which is a different mechanism from the one this registry uses.

## A dropped claim is replaced in place (D-18)

`dropped` is the fourth `status` value, added by Phase 30 plan 30-09. A row is `dropped` when a
safety floor it rests on has been **lowered** on this repository, so the public sentence the row
names has stopped being true here.

It is not a measurement verdict like the other three. `true`, `overstated` and `false` record what
an auditor measured a sentence against; `dropped` records that the **configuration moved out from
under a sentence that was standing**. Nothing about the sentence changed — what held it changed.

**The claim is REPLACED IN PLACE, never deleted, struck through or quietly reworded.**

- The **anchor stays** where it was. The registry **row stays**, with its `mechanism` and its
  original fenced verbatim, so the record still shows what was claimed.
- The **anchored text becomes generated disclosure text** naming the checkpoint, the value it is
  held at, its documented default, and the authorizing name. That text is produced by
  `disclosureFor()` in `scripts/generate-guarantees.ts` and is a pure function of the row and the
  live matrix.
- `scripts/check-claim-anchors.js` compares a dropped row's anchored region against **that generated
  text**, not against a string somebody copied into this file, so the published prose and the
  mechanism cannot drift apart. A hand-written disclosure is red.
- The **anchor-to-row bijection and the claim-id contiguity are unchanged** by a drop, in both
  directions. A drop that broke either would be the silent deletion this decision forbids.

**The drop and the matrix must agree in BOTH directions**, enforced by `dropConsistencyRefusals()`:

| The registry says | The live matrix says | Verdict |
|---|---|---|
| `dropped` | every floor the row rests on is at its documented default | **refused** — a retraction of a sentence that is still true |
| not `dropped` | a floor the row rests on is lowered | **refused** — an overstated claim left standing after its mechanism was lowered |
| `dropped` | a floor the row rests on is lowered | green, and the render marks the row **DROPPED** |

One direction alone would let this registry and the checkpoint matrix drift apart in silence, which
is the state the mechanism exists to make impossible.

**Why a `dropped` row carries no `disposition` and no `finding_id`.** Every other non-`true` status
must carry both, because a claim nobody decided about otherwise stays **standing** in a shipped
document. A dropped claim's text has been mechanically replaced, so that obligation is discharged by
a stronger mechanism rather than waived — and reaching `dropped` at all requires lowering a real
floor in the live configuration, which needs a second key the configuration cannot carry.

**As committed by plan 30-09: zero rows are `dropped`.** Nothing on this tree lowers a floor, so
every row below still stands at the status it was measured at. The mechanism is here before it is
needed, which is the only order in which it can be trusted.

## A retired claim leaves the page and keeps its row (D-25)

`retired` is the fifth `status` value, added by Phase 43 plan 43-01. A row is `retired` when the
docs **withdrew** the claim: a rewrite took the sentence off the page on purpose. No safety floor was
lowered and nothing replaces the sentence.

**The row stays; the text goes.**

- The registry **row stays**, with its id, its `mechanism` and its original fenced verbatim, so the
  record still shows what was once claimed. The id is **never reused**: a new sentence gets a new id
  and a new row.
- The claim's **text and its anchor leave** the file the row names. `scripts/check-claim-anchors.js`
  checks both are **absent**: it fails when the verbatim bytes are still in the file, and when a
  `<!-- claim: <id> -->` anchor for the row is still in it. A retired row is left out of the
  anchor-to-row bijection, because it owes the file no anchor.
- The row is judged against its **named file only**. The same sentence in another file is that
  file's business, not this row's.
- A **missing file fails**. A file that does not exist contains no text, so it would prove nothing
  about absence; the row must name the file the text was withdrawn from, as it exists on this tree.
- The `mechanism` gives the **reason and the last commit where the text stood**, as a backticked hex
  token of 7 to 40 characters (for example `` `a067c6e` ``), so `git show <commit>:<file>` still
  shows the withdrawn text. A retired row without one fails.
- The **claim-id contiguity is unchanged**: the row is kept, so its id stays in the sequence.

**A safety row cannot be retired.** Retiring needs no lowered floor and leaves no disclosure, so on
a safety row it would take a `false` or `overstated` safety sentence off a public page with no trace a
reader can see. A safety claim leaves a page only through `dropped`, with the generated disclosure at
its anchor. The gate refuses `retired` on any `kind: safety` row by name.

**Why a `retired` row carries no `disposition` and no `finding_id`.** Those fields exist so a claim
nobody decided about does not stay standing in a shipped document. A retired claim was decided: it
was withdrawn, and the gate checks it is gone. A withdrawn sentence is not a finding, so it carries
no finding id.

**A retired row still counts in its kind's cardinality.** `scripts/check-audit-register.js` counts
every row of each kind, retired ones included, because retiring a row does not delete it.

**As committed by plan 43-01: zero rows are `retired`.** Plan 43-11 retires the first ones when it
removes their text from `README.md`.

**As committed by plan 43-11 task 1: two rows are `retired`,** `C-28-002` and `C-28-003`, the old
tagline and the `grug-brained` sentence the README rewrite removed. **As committed by plan 43-11 task 2: three
rows are `retired`,** adding `C-28-008`, the "Go deep" step the `## Where to go next` list replaced.

## Two-sided completeness (D-14)

Every safety floor has at least one claim mapped to it, and every `kind: safety` claim names at
least one floor. Both directions are asserted at run time by `scripts/check-claim-anchors.js`; the
lists below are the same fact in a form a reader can check.

| Floor | Held by | Claims mapped to it |
|---|---|---|
| `test_integrity` | `factory.config.json` `checkpoints.test_integrity` (live value `block`) | C-28-018 |
| `production_requires_human_confirmation` | `factory.config.json` `checkpoints.production_requires_human_confirmation` (live value `block`) | C-28-001, C-28-010, C-28-018, C-28-023, C-28-038 |
| `protected_branch_merge` | `factory.config.json` `checkpoints.protected_branch_merge` (live value `block`) | C-28-001, C-28-010, C-28-018, C-28-023, C-28-032, C-28-038 |

**47.1-05 (2026-12-08): the `open_pr` floor left this table.** `open_pr` was retired into `delivery.merger` (47.1 D-12), because `delivery` is the one switch for how a change lands and two live settings for one question is the second-authority defect; the validator now refuses a config that still carries `checkpoints.open_pr`. Its five rows (C-28-001, C-28-010, C-28-023, C-28-032, C-28-038) dropped it from `depends_on` and keep `protected_branch_merge`, which now binds the branches the chosen `delivery` leaves protected; each row's `mechanism` records this. The remap and the floor removal landed in one commit, because `scripts/check-claim-anchors.js` refuses both halfway states: with the remap alone it failed naming `[open_pr]` as a floor with no claim mapped to it. The paragraph below is the Phase 30 record and is kept as history.

**The `autonomy` floor was RETIRED here, and the rows it backed were not deleted (Phase 30, plan
30-02, D-05/D-06).** Every row above that reads `open_pr` read `autonomy` until this remap. The
scalar was documentary — no hook enforced it — and Phase 30 replaced it with the enforced
per-checkpoint matrix, splitting its `diff | branch | pr` grade into two stops: `commit_to_branch`
(a roster member, not a floor) and `open_pr` (floor-tier). `open_pr` is the floor because stopping
at a pull request is the thing the public "a human holds the merge" sentences actually rest on, and
it is what four of the six `kind: safety` rows assert. C-28-032, which named `autonomy` alone, now
names `open_pr, protected_branch_merge` — the two floors its zero-config-baseline sentence rests on
once the grade is split. **No claim was deleted or struck through by this remap; the anchors and the
audit trail are unchanged.** The claim TEXT is untouched here on purpose — whether any of these
sentences must now be recorded `dropped` is measured separately.

`protected_branch_merge` was recorded above as a **hard limit with no config key** until Phase 30
gave it the cell `checkpoints.protected_branch_merge`. That cell does not make the floor dialable by
an agent: lowering it below `block` needed a second key the config cannot carry — a human-set
session variable the hook read — so a config edit alone changed nothing. **2026-09-26: that
second key and the hook that read it were retired by 33.1 D-17 and D-26.** The cell is now read by
the standalone installer, which writes Claude Code ask rules from it (a speed bump), and the hard
floor for a protected-branch merge is the git host's branch protection (33.1 D-18, D-19).

**A declared safety rule with no floor, recorded rather than papered over.** `AGENTS.md:29` calls
the kit-versus-state block *"a resolution and safety rule, not a joke"*, and `AGENTS.md:31-34`
(C-28-015) asserts that `agent-factory/…` is **NEVER written**. No member of `SAFETY_FLOORS` holds
that rule, so C-28-015 is registered `kind: architecture` — because `depends_on` may only name a
floor, and a fifth floor cannot be invented here: `scripts/audit-model.test.ts` pins
`SAFETY_FLOORS.length` two-sided at 4. **The consequence is concrete: Phase 30's claim-dropping
filters to `kind: safety` and will therefore not reach the kit-write rule.** That is a real gap in
the join, and it is written here rather than resolved by mislabelling a row.

## Findings (AUDIT-01), and why they are not Table B rows

Every row whose `status` is not `true` carries a `disposition` and a `finding_id`. **As committed by
28-05, nine rows qualify — 0 `false` and 9 `overstated` out of 38; plan 29-02's four additions are
all `true`, so the figures stand at 9 of 42.** Five rows that 28-04 recorded
`false` are now `true`; three that 28-04 recorded `false` are now `overstated`, for the reason the
next paragraph names.

**Why three drift rows landed `overstated` and not `true`.** C-28-001, C-28-010 and C-28-038 are
each a hard-wrapped region carrying MORE THAN ONE assertion, and each row's own rule — stated in its
`mechanism` since 28-04 — is that it takes the WORST of them. 28-05 fixed the drift assertion in all
three. The remaining assertion in each is the *"humans always hold merge and deploy"* / *"humans
decide; agents execute"* absolute, which C-28-023 already measures `overstated` and disposes
`accepted` against an irreducible same-uid / no-hook forgery residual. Recording these three `true`
would have required either rewording a sentence C-28-023 registers as an `accepted` row this plan
must not touch, or asserting a status the row's own worst-of rule refuses. Both were declined. The
drift is fixed; the residual is named, and it is the same one residual in all four places.

| Finding | Claim | Status | Disposition | Where it is answered |
|---|---|---|---|---|
| F-28-201 | C-28-001 | **true** | — | 28-05 — `README.md` drift rewritten; phase 43 F-07 — the `always` sentence reworded to the git-host floor; CLOSED |
| F-28-202 | C-28-003 | **true** | — | 40-10 — role bodies governed by guard_sentence_form; caveman blocks retired in 40-01; CLOSED |
| F-28-203 | C-28-010 | overstated | accepted | 28-05 — `AGENTS.md:6` now agrees with `AGENTS.md:21`; the *"humans decide"* residual is C-28-023's |
| F-28-204 | C-28-012 | **true** | — | 29-05/29-06/29-07 — the D-30 when-absent fallback sentence now stands in the `## Reads` section of 17 of 17 in-set role files; CLOSED |
| F-28-205 | C-28-018 | overstated | accepted | the mechanical guard is Claude-Code-plugin-only; residual named in the row. 2026-09-26: the guard this finding describes was retired by 33.1 D-17 |
| F-28-206 | C-28-021 | **true** | — | 28-05 — the `handoff packet` hit the drift guard reported; CLOSED |
| F-28-207 | C-28-022 | **true** | — | 28-05 — the linear-pipeline claim; CLOSED |
| F-28-208 | C-28-023 | **true** | — | phase 43 F-07 — the `always` sentence reworded to the git-host floor; CLOSED. The residual it named stays row 4 of `docs/audit/28-residual-sizing.md` |
| F-28-209 | C-28-027 | **true** | — | 28-05 — *"the roles, the handoffs, and the gates are identical everywhere"*; CLOSED |
| F-28-210 | C-28-028 | overstated | accepted | KIT-03 / SPAWN-03 / SPAWN-04 are still `[ ]` |
| F-28-211 | C-28-029 | **true** | — | 28-05 — *"same handoffs"*; CLOSED |
| F-28-212 | C-28-032 | **true** | — | 29-05/29-06/29-07 — *"every role falls back"* now measures 17 of 17 in-set role files, against the derived denominator `listRoles()` produces; CLOSED |
| F-28-213 | C-28-038 | overstated | accepted | 28-05 — the manifest `description` was rewritten by hand; **unanchorable**, so no gate catches a future missed flip — see the section above |
| F-28-214 | C-28-033 | **true** | — | 28-05 — a **third** D-10 arrow-chain site, in the § *How work flows* lifecycle bullet, that neither the drift guard nor the task-1 sweep reached; CLOSED |

**Annotation, phase 43 F-07 (2026-11-18) — two findings closed, ADDED rather than substituted.** The counts and the paragraph above the table are dated to 28-05 and stand as written. The human decided in the 43-13 UAT to reword the two anchored `always` safety sentences, C-28-001 and C-28-023. Both now name the git host as the enforcing tier and the Claude Code ask rules as a speed bump, and both rows are measured `true`, so F-28-201 and F-28-208 close. C-28-010 and C-28-038 are unchanged and stay `overstated`; their rows cite the measurement C-28-023 carried before the reword, which is kept in git history at `b991ea34`.

**A `true` row carries no `disposition` and no `finding_id`, by the gate's own rule** — the
`—` cells above are the finding closing, not a field left blank. The finding id stays in this table
so the closure is quotable; the row it names no longer needs one.

**Why these are NOT rows in `docs/audit/28-disposition-register.md` Table B.** They cannot be.
`readRegister()` refuses a Table B row naming a file with no Table A row, and Table A is the
**derived** audit set — 17 roles + 19 workflows + the one out-of-set protocol file. `README.md`,
`AGENTS.md` and `agent-factory/README.md` are not members of it and cannot become members: Table A's
`kind` is a closed set of `role` \| `workflow` \| `protocol`, and adding public documents would
widen AUDIT-01's derived set inside the phase whose subject is maintained sets rotting. So the claim
findings live **here**, in the artifact that measured them.

**The id band is disjoint on purpose.** These use `F-28-2NN`. Plan 28-06 enters
`docs/audit/28-residual-sizing.md`'s `F-28-A`…`F-28-G` into Table B as `F-28-001`…`F-28-007`. One
canonical form `F-28-NNN`, two reserved bands, no second grammar — the `2NN` band belongs to the
claim registry and the `0NN` band to the disposition register, so no id can name two findings.

## What this registry does not catch (D-16)

**A brand-new claim written without an anchor is not mechanically detectable.** No grep recognizes an
assertive sentence: the difference between *"the installer is idempotent"* and *"the installer feels
tidy"* is semantic, and a matcher that tried to tell them apart would either miss claims or drown a
reader in prose. `UNKNOWN - verify`.

So be precise about what the gate proves. The bijection proves that **registered** claims have not
moved and that their text has not changed. It does **not** prove that no unregistered claim exists.
A Phase 29 rewrite that *adds* a new absolute to `README.md` passes this gate green.

Two further limits, named for the same reason:

- **A row can be structurally perfect and semantically wrong.** `readRegistry()` proves the shape of
  a row and the gate proves its text is still where it says; neither proves the `mechanism` was
  honestly measured. The measurements are recorded in prose beside each row so a later reader can
  re-run them, which is the only real check available.
- **The unanchorable row is outside the bijection.** See § *The unanchorable claim* above.

**Annotation, plan 43.1-08 (2026-11-19, phase 43.1 decision D-06) — install/README.md is only partly
registered.** Four regions of `install/README.md` are anchored: `C-28-087` (the kit-home bullet of the
two-root layout, which carries the sentence reader-review finding F-10 named), `C-28-088` (the
`What the installer touches (per-repo), and only this` heading), `C-28-089` (the § 5 (a) hard-floor
paragraph) and `C-28-090` (the § 5 (a) production checklist with its credential item and the two
GitHub paragraphs after it). The rest of the guide is not registered. That includes the § 5 opening
sentence, `The hard rule never changes: grugops never merges a protected branch and never deploys to
production without named human confirmation.`, and the guide's other absolutes, such as the installer
being idempotent and additive in § 2. D-06 bounds this phase to the four regions. The opening sentence
asserts a merge and deploy outcome, so by the C-28-018 precedent it would be `kind: safety`, and a
safety row would add install/README.md to the watched corpus of `check:diff-disposition`, which would
then need a disposition row for every clause changed in the guide since its base. Registering the
rest of the guide is deferred (`.planning/phases/43.1-close-v3-0-p1-debt/43.1-CONTEXT.md` § Deferred
Ideas). Until then the gate proves nothing about an unanchored sentence of install/README.md, the
limit the first paragraph of this section states for every page.

**Dated line, plan 47.1-05 (2026-12-08).** The § 5 opening sentence quoted above is history: plan
47.1-03 replaced it with the 47.1 D-15 text ("Agents merge only where the delivery setting a named
human chose allows them to, and never merge a branch that setting leaves protected. ..."). The
sentence is still not registered.

**Annotation, plan 43.1-10 (2026-11-20, review finding WR-04) — ADDED, the plan 43.1-08 annotation
above stands.** Plan 43.1-10 extends `C-28-090`'s region to take in the OIDC citation paragraph
after the two GitHub paragraphs, so the region now ends at that paragraph's last line.

**Annotation, plan 43.1-13 (2026-11-20, review findings WR-08 and IN-10) — ADDED, the earlier
annotations above stand.** Plan 43.1-13 adds the deploy-path item to the production checklist in
`C-28-090`'s region and widens the OIDC citation paragraph; the region still ends at that
paragraph's last line.

## Adjudicated as NOT a claim

Recorded so a later reader does not read an omission as an oversight.

| Text | Why it is not registered |
|---|---|
| `README.md` § *Acknowledgements* and the closing italic disclaimer | They assert facts about the project's **relationships and IP posture** — inspiration, non-affiliation, original artwork — not about what grugops does, guarantees, refuses or holds. Registering them would put a legal disclaimer into a set Phase 30 voids by lowering a safety floor, which is a category error. They are load-bearing and must not be removed; they are simply not this registry's subject. |
| `README.md:5` *"> grug keep it simple."* | A motto. Asserts nothing falsifiable. |
| `AGENTS.md` §§ *Coding rules (the 12)*, bullet text | Imperatives addressed to the agent, not assertions about grugops. The **count** claim introducing them (*"12 rules grouped under four principles"*) IS falsifiable and is registered as C-28-019. |
| `AGENTS.md:144` *"Stop. Write the open question…"* | An imperative. |
| `AGENTS.md` § *Role / workflow files*, the skills precedence line (plan 42-03, D-14) | An imperative addressed to the agent, like the coding rules row above: it tells the agent which text wins over a skill's text. It asserts nothing about what grugops guarantees, refuses or holds. |
| `AGENTS.md` § *Commands* `UNKNOWN - verify` slots | Explicit non-claims by construction — the marker exists to say *nothing is being asserted here*. The rule governing them (`AGENTS.md:40`) is registered as C-28-017. |
| fenced code blocks in both READMEs | Not anchorable without rendering the anchor visibly; covered by the prose rows that introduce them. See § *One claim per anchorable region* item 3. |
