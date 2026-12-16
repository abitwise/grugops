# Architecture Research: v3.2 "Branching, safe runs and roadmap"

**Domain:** file-based agent factory (markdown kit plus a TypeScript tooling layer compiled to committed `.js`)
**Researched:** 2026-12-16
**Confidence:** HIGH for integration points (every file and line below was read in the repository today); MEDIUM for the dynamic-role design (no benefit evidence yet); LOW for host facts taken from vendor pages (the research seam classifies `webfetch` as LOW; marked where used).

This is a subsequent-milestone study. It names what changes in the existing grugops architecture, not a new system. One correction to the brief comes first, because it changes what fits.

## Correction to the brief: the role byte budget moved

The brief quotes a 64,000 B warning and a 67,383 B fail for the role corpus. Those were the v3.0 lines. A named human raised both on 2026-12-02 for Phase 47 (decision 47 D-01), and the guard now reads:

- `scripts/check-foundation-guards.ts:3684` `ROLE_CORPUS_FAIL = 71600`
- `scripts/check-foundation-guards.ts:3686` `ROLE_CORPUS_WARN = 68000`
- Measured today with `node scripts/check-foundation-guards.js`: **role corpus 64,848 B over 21/21 files; 3,152 B to the warning, 6,752 B to the fail.**

The corpus total is not the binding limit. The per-file ceilings (`ROLE_CEILINGS`, `scripts/check-foundation-guards.ts:3581-3602`, first number = FAIL) are:

| File | Bytes now | FAIL ceiling | Headroom | Consequence for v3.2 |
|------|-----------|--------------|----------|----------------------|
| `orchestrator.md` | 6,482 | 6,546 | **64 B** | No new Orchestrator prose. One routing-matrix token at most, or trim first. |
| `software-engineer.md` | 4,936 | 4,982 | **46 B** | No change. |
| `ba-pm.md` | 3,147 | 3,226 | **79 B** | Roadmap ownership must live in workflows, not here. |
| `designer.md` | 2,943 | 2,957 | 14 B | No change. |
| `architect-design.md` | 3,186 | 3,242 | 56 B | No change. |
| `consultant.md` | 1,935 | 2,016 | 81 B | No change. |
| `tech-lead.md` | 3,934 | 4,128 | 194 B | Probe rule cannot be added per role. |
| `qe-e2e.md` | 2,704 | 2,944 | 240 B | As above. |
| `security-nfr.md` | 3,673 | 3,970 | 297 B | As above. |
| `release-manager.md` | 2,922 | 3,273 | 351 B | Room for one branching-model pointer line. |
| `_role-switch-protocol.md` | 2,937 | none (corpus only) | corpus | The one role-side file that can take a new section. |

The guard comment at `:3681-3683` says: never raise either corpus line to reach green; a raise needs a new recorded human decision, and a role over budget moves detail into the workflow that runs it (Phase 40 D-05). Workflows have no byte ceiling. **Design rule for every v3.2 feature: procedure goes into workflows, contracts and the protocol; roles get zero lines or one pointer.**

Adapters have their own pointer ceiling: `AD_WARN = 3072`, `AD_FAIL = 4096` (`scripts/check-foundation-guards.ts:1594-1595`). The Claude Code Orchestrator adapter is 3,753 B today (WARN), so it has 343 B before FAIL.

## Correction to the brief: AGENTS.md line ranges are advisory

`docs/audit/28-claim-registry.md` § "Why `line` is recorded and not checked" (lines 128-134): the claim-anchor gate asserts the file, the anchor's presence and the **verbatim text of the contiguous slice below the anchor**. It does not assert line numbers. The recorded numbers are already stale (C-28-018 says `102-106`; the slice is at 104-108 today).

The anchored slices in `AGENTS.md` today (read with `cat -n`):

| Anchor | Slice lines | Kind |
|--------|-------------|------|
| C-28-010 | 6 | architecture |
| C-28-011 | 11 | |
| C-28-012 | 16-18 | |
| C-28-013 | 21 | |
| C-28-014 | 26 | |
| C-28-015 | 39-42 | (kit vs state) |
| C-28-016 | 45 | |
| C-28-017 | 52 | (commands rule) |
| C-28-018 | 104-108 | **safety** (`depends_on` three floors) |
| C-28-019 | 116 | |
| C-28-020 | 158-159 | (memory bank and plans list) |

What that means in practice:

- **Insert outside a slice** (for example a new paragraph after blank line 53, or after line 111): the anchor gate stays green. Update the advisory `line` fields below the insert for hygiene. Run `check-banned-claims` and the imperative-lexicon guard, which scan `AGENTS.md` (`scripts/check-banned-claims.test.ts:402`).
- **Edit inside a slice**: update the fenced verbatim text in the registry row and re-measure the row's `status` against its `mechanism`. Inside C-28-018 this is a safety row with an accepted finding (F-28-205); avoid it.
- `AGENTS.md` is 9,660 B; Codex's 32 KiB cap is not a constraint. The "minimal AGENTS.md" rule is.
- The installer writes `AGENTS.md` into a host only when the host has none (`install/install.ts:10178`). An `AGENTS.md` edit reaches **new** installs only. Existing hosts keep their own file.

## Standard Architecture (as it stands, with v3.2 touch points)

### System overview

```
┌──────────────────────────── HOST CODING AGENT (the runtime) ──────────────────────────────┐
│  Orchestrator (main thread)  ──spawn──>  role sub-agents (6 hosts)  | role switch fallback │
└───────────┬───────────────────────────────────────┬──────────────────────────────────────┘
            │ reads (read-only KIT, at kitRoot)      │ reads/writes (STATE, in host repo)
┌───────────▼───────────────────────┐   ┌───────────▼──────────────────────────────────────┐
│ KIT  agent-factory/                │   │ STATE                                            │
│  roles/  (byte ceilings)           │   │  .grugops/factory.config.json  (delivery [F1])   │
│   _role-switch-protocol [F2 probe] │   │  .grugops/queue/{pending,claimed,done} [F2,F3]   │
│   specialist.md (new, gated) [F5]  │   │  .grugops/context/<task>/notes/ (sealed notes)   │
│  workflows/ (no byte ceiling)      │   │  .grugops/install.json (kitRoot) [F2]            │
│   00/01 step 12 [F1]  04/05 [F1]   │   │  memory-bank/plans/board.md, tickets/, epics/    │
│   02/03/09/10/12 [F4] 17 [F2,F3]   │   │  memory-bank/plans/roadmap.md (new) [F4]         │
│   21-specialist.md (new) [F5]      │   │  memory-bank/plans/metrics.md (rows) [F4]        │
│  contracts/ board.md, roadmap.md   │   │  git worktrees (host-made) [F2]                  │
│  config/factory.config.md [F1]     │   └──────────────────────────────────────────────────┘
│  seed/ (roadmap.md new) [F4]       │
└────────────────────────────────────┘
┌──────────────────────── TOOLING (TS -> committed .js, zero runtime deps) ─────────────────┐
│ install/install.ts (writeMarker, --check doctor) [F2]  install/delivery.ts [F1]           │
│ install/checkpoint-ask-rules.ts [F1]  install/state-layout.ts BUDGETS [F4]                │
│ install/roadmap.ts (new grammar authority) [F4]  install/host-tools.ts [F5]               │
│ scripts/runnable-ref/state-check.ts [F3,F4]  state-roll.ts [F4]  claim.ts (reader) [F3]   │
│ scripts/generate-runnable-embeds.ts [F3,F4]  generate-role-adapters.ts [F2,F5]            │
│ scripts/validate-agent-factory.ts [F4]  check-foundation-guards.ts [F5]  kit-model.ts [F5]│
│ .github/workflows/ci.yml windows-latest leg [F6]                                          │
└───────────────────────────────────────────────────────────────────────────────────────────┘
GIT HOST = hard floor (branch protection/rulesets, environments). Ask rules = speed bump.
```

F1 branching, F2 safe runs, F3 claim-on-spawn, F4 roadmap, F5 dynamic role, F6 Windows, F7 red-team prep.

### Component responsibilities that v3.2 leans on

| Component | Owns today | v3.2 adds |
|-----------|-----------|-----------|
| `install/delivery.ts` (436 lines) | The one `delivery` grammar: `DELIVERY_KEYS` (`:40`), defaults, `TICKET_DELIVERY_LINES` (`:318`) | `model` label and `pr_base` key |
| Workflow 05 step 7 | Stricter-of-two read, key by key, on `target` and the working branch | Order for `model`; `pr_base` read like `merge_style` |
| Workflow 05 step 8 | The landing, the only agent write to `target`, push of `target` | Open or update one integration pull request |
| Workflow 17 § Session start | `claim.js sweep`, re-spawn of unfinished claims, upstream check, delivery notice | Dead-claim evidence note, worktree cleanup offer |
| `_role-switch-protocol.md` | "Single source for how a role activates" (line 7) | `## Commands`: the probe rule |
| `generate-role-adapters.ts` | `HARD_LIMIT` sentence every Claude adapter ends with (`:287`) | One pointer sentence to the probe rule, in every host's adapter |
| `state-check.ts` (3,434 lines) | Budgets, NFR integrity, consult risk pin, trace freshness; report lines `ROLLABLE`, `MOVE-ONLY` | Roadmap contract and budget; a claim-on-spawn report line |
| `install/state-layout.ts` | `BUDGETS` (`:193`), `BUDGET_COUNT = 10` (`:226`) | `roadmapBytes`, count 11 |
| `install/install.ts` | `writeMarker` `kept()` (`:7752`); doctor `kitRouteFindings` (`:2555`) | Refuse to keep a `kitRoot` absent on this machine |

## Feature integration, file by file

### F1. Branching model

**Recommendation: extend `delivery`; no new top-level key.** Add two keys to the existing object:

- `model`: `trunk` | `github-flow` | `integration-branch`. A **label the validator checks against the behavior keys**, not a second source of behavior. Absent, it is derived from `flow` (`local-main` → `trunk`, `pr` → `github-flow`), so a zero-config repository and every v3.1 config behave exactly as today.
- `pr_base`: a branch name under the existing `target` grammar (`factory.config.md:332`). Required, and different from `target`, when `model` is `integration-branch`; refused otherwise.

`integration-branch` is then exactly: `flow: local-main`, `merger: agent`, `target: develop` (or another name), `push_main: true`, `pr_base: main`. The one new behavior is the integration pull request. Today's keys already carry everything else: `target` takes any branch, and `push_main` pushes `target` whatever its name (`05-pr-quality-gate.md:70`).

Consistency rules for `install/delivery.ts` (refused by name, allowed set quoted back, like the existing "`local-main` needs `merger: agent`" rule at `factory.config.md:337`):

- `model: trunk` needs `flow: local-main` and no `pr_base`.
- `model: github-flow` needs `flow: pr` and no `pr_base`.
- `model: integration-branch` needs `flow: local-main`, `merger: agent`, `push_main: true`, and `pr_base` ≠ `target`.

| File | Change | Why / constraint |
|------|--------|------------------|
| `install/delivery.ts` | MODIFY: `DELIVERY_KEYS`, `DELIVERY_MODELS`, `pr_base` parse, consistency rules, helper `deliveryIntegrationBase()` | The one grammar authority (`factory.config.md:351`). `TICKET_DELIVERY_LINES` stays unchanged: a ticket may not name `model` or `pr_base`. |
| `install/delivery.test.ts` | MODIFY | Refusals by name, derived default. |
| `agent-factory/config/factory.config.md` § delivery sub-fields (`:320-351`) | MODIFY: two table rows, the three consistency sentences, a "which model fits" paragraph | Field reference. |
| `agent-factory/workflows/05-pr-quality-gate.md` step 7 | MODIFY: add the order `github-flow` > `integration-branch` > `trunk`; `pr_base` has no stricter value, so it is taken from `target`'s copy, like `merge_style` | **Stricter-of-two bites here.** A label with no order would let a working branch loosen the model. |
| WF05 step 8, the check list | MODIFY: "T's copy keeps B's `delivery.target`, `delivery.merge_style` **and `delivery.pr_base`**" | Otherwise an agent could land a branch that moves the integration PR's base. |
| WF05 step 8, `local-main` arm | MODIFY: after a push of `target` that went through, when `pr_base` is set, open or update the integration PR (see data flow below). Never merge it. | The git host still protects `pr_base`; the human merges. |
| WF05 `## Stop conditions` | MODIFY only if a new stop bullet is needed (for example `gh` missing) | Moves `WORKFLOW_STOP_BULLET_COUNT` 69 → 70 (`scripts/checkpoints.ts:467`), with the tagging list re-walked as the comment block there shows. Prefer an `observation` plus the Orchestrator telling the human, which adds no bullet. |
| `agent-factory/workflows/04-ticket-to-pr.md` step 5 (`:33`) | MODIFY: one sentence; the working branch still starts from `target` | 04 reads `delivery`. |
| `agent-factory/workflows/00-bootstrap-greenfield.md` step 12 (`:38`), `01-bootstrap-brownfield.md` | MODIFY: a fifth answer "integration branch to a protected main", asking for the local branch name and `pr_base` | `delivery` is written only from a named human's answer. |
| `install/checkpoint-ask-rules.ts` (`:44-52`, `:199-200`) | REVIEW: `push_main: true` drops the `git push` ask rule (47.1 D-13), so under `integration-branch` a push to `main` gets no prompt either | The speed bump goes; the git host's protection on `main` is the floor that holds. Write that into `install/README.md` §5(b). A human decides whether `integration-branch` keeps the push rule. |
| `install/README.md` §5(a) (`:2156`) | MODIFY: host setup for the model: protect `pr_base`, leave `target` pushable, choose the merge method for the integration PR | Hard floor documentation. Public doc: claim-registry rows and vocabulary pins. |
| `agent-factory/roles/release-manager.md` | Optional one pointer: read `delivery.model` (351 B headroom) | GitFlow release and hotfix branches are deferred. |
| `tools/grugops/host-protection.js` | No code change: WF05 runs it with `--branch <pr_base>` under this model | It already reads the default branch and each `--branch` (`host-protection.ts:39`). |

**Bundle WR-10/WR-04 here:** the same phase edits Workflow 00. Each workflow edit needs a `docs/audit/29-style-dispositions/` entry (`guard_diff_disposition`).

### F2. Safe runs and recovery

**Probe rule: where it lives.** Three candidates, one recommendation:

| Option | Reaches | Cost | Verdict |
|--------|---------|------|---------|
| Each probe-running role's `## Hard limits` (Tech Lead, QE/E2E, Security/NFR, Software Engineer) | The role's own runs | Four copies (breaks single-source); SE has 46 B headroom | Rejected |
| `AGENTS.md` one line | Claude Code sub-agents (vendor page: non-fork sub-agents load "any `AGENTS.md` files loaded as project instructions", code.claude.com/docs/en/sub-agents, fetched 2026-12-16, LOW per seam); other hosts `UNKNOWN - verify`; only new installs | Registry advisory lines and lexicon guards | Optional extra |
| **`_role-switch-protocol.md` new `## Commands` section + one generated pointer sentence in every adapter** | Every role on every host, in both modes | ~350 B of corpus; adapter regeneration | **Recommended** |

Why the adapter pointer is needed: in spawn mode a role agent reads its adapter and its role file, not the protocol. The non-Claude sub-agent adapters are one paragraph that says "Read `agent-factory/roles/<role>.md` now" and carry no safety line (read in `.codex/agents/grugops-tech-lead.toml` and `.opencode/agents/grugops-tech-lead.md`). The protocol alone would therefore miss every spawned agent. A constant beside `HARD_LIMIT` in `scripts/generate-role-adapters.ts`, rendered into all host adapter bodies, is single-source (one TS constant) and reaches all six hosts.

| File | Change | Constraint |
|------|--------|------------|
| `agent-factory/roles/_role-switch-protocol.md` | MODIFY: `## Commands`: wrap each probe, fuzzer, stress loop, benchmark or one-off script in a time and memory limit (the capdesk-tested form is `timeout 300` with `node --max-old-space-size=4096`); stop a sweep at the first shape that fails; stop every background command before hand-back and say so in the hand-back | Corpus only, no per-file ceiling. `guard_voice`, the imperative-lexicon and sentence-form guards scan it. `timeout` is GNU coreutils: on Windows and stock macOS it is `UNKNOWN - verify`, so the text must name the goal, not one spelling. |
| `scripts/generate-role-adapters.ts` (+ host sub-agent bodies) | MODIFY: one pointer sentence | Regenerate; `freshness:adapters`; `scripts/adapter-byte-baseline.test.ts`; the Orchestrator adapter must stay under 4,096 B (343 B free). |
| `.claude/agents/*`, `.codex/agents/*`, `.agents/agents/*`, `.opencode/agents/*`, `.github/agents/*`, `.pi/agents/*` | REGENERATED | Never hand-edited. |
| `install/README.md` or `docs/usage.md` | MODIFY: "Run the Orchestrator so a child cannot take it down": the user-tested `DefaultOOMPolicy=continue` drop-in (systemd only), `systemd-run --user --scope -p MemoryMax=` (`UNKNOWN - verify`, untested), macOS and Windows `UNKNOWN - verify` | Docs only. No host-only mechanism in the kit (v3.0 out-of-scope line). |
| `agent-factory/workflows/17-task-claim.md` § Session start (`:82-94`) | MODIFY step 3: before re-spawning a dead claim's adapter, run `git status --porcelain` in that task's working tree. For each uncommitted edit, publish one `observation` note naming the file, the dead `by` and "unverified", with the ticket in refs. The re-spawned role checks it before building on it. | `flow-guidance-text.test.ts:439-570` pins Session start text (the sweep only there, step order, step 3 wording, the refill line): update those cases in the same plan. |
| Same section, new step | List `git worktree list --porcelain`. Name each worktree that is locked, whose branch is merged into `target`, or whose task is in `done/`. Offer removal. Run `git worktree remove <path>` only after the human says yes. Never `--force`, never `unlock` unasked. | The kit never creates worktrees (no `worktree` string anywhere in `agent-factory/`). Claude Code makes them for `isolation: worktree` and "can remove the worktree if the subagent makes no changes" (vendor page, LOW per seam). So the leftover pile is host-made, and the kit can only offer. |
| `agent-factory/roles/orchestrator.md` | NO CHANGE | 64 B headroom. Line 34 already routes "sweep" to Workflow 17. |
| `scripts/runnable-ref/claim.ts` | NO CHANGE recommended | The sweep is wall-clock TTL with no pid liveness (WF17 `:92`), and at session start no spawned agent can be running. Recovery is a prose step plus git commands, not a new liveness mechanism. |
| `install/install.ts` `writeMarker` (`:7752` `kept()`) | MODIFY: never keep a previous `grugopsHome` or `kitRoot` under which `roles/orchestrator.md` is not readable on this machine; write this run's values and report a `note` naming the old path | Comment at `:7597-7600` states the current keep rule; the capdesk marker kept `/Users/...` on Linux this way. Reuse `readUserFile`, the reader the doctor uses. |
| `install/install.ts` doctor `kitRouteFindings` (`:2555-2590`) and the three-source cross-check (`:3447-3476`) | MODIFY: the FAIL at `:2582` already fires when the route is absent; give it the precise reason ("recorded on another machine; a re-install replaces it") | Do not guess the OS from the path spelling (WIN-1 path-spelling census, `:1894-1898`). Whether a re-install also rewrites adapter `KIT=` lines when no kit file changed is `UNKNOWN - verify`; test it. |
| `install/install.ts` closing notes + `README.md` step 1 | MODIFY: name `.grugops/factory.config.json` and the resolved `<kit>/config/factory.config.md` | The small fix from todo `factory-config-reference-pointer.md`; a claim-registry row and vocabulary-pin moves. |

### F3. Claim-on-spawn check

**Recommendation: a report line in `tools/grugops/state-check.js`.** Not the validator, and not a second check in `claim.js`.

- The structure validator runs on grugops's own checkout. It never sees a host's `.grugops/queue/`.
- `state-check.js` already runs in Workflow 05 step 3 and Workflow 09 step 1. It already reads the context roots through the embedded note reader (`readRawNotesWithSkips`, the seal check). The queue record helpers it needs are exported from `claim.ts`: `claimRecordFields` (`:705`), `subtaskRefFolder` (`:599`), `noteSinceClaim` (`:632`), `parseNote` (`:831`). They reach the host only by generation (`scripts/generate-runnable-embeds.ts` `EMBED_SPECS`), never by a hand copy.

What it reports (from the todo's four conditions): a sealed note whose `by` is a role adapter (`grugops-*`, not `grugops-orchestrator`, not `human:`), in a context folder that no `claimed/<t>/claim.md` or `done/<t>.md` names through its `ref:` line, or whose claim `at` is later than the note's `at`.

**Severity: a report line (for example `UNQUEUED`) that changes no exit code**, the way `ROLLABLE` and `MOVE-ONLY` work. Two reasons. Notes written before the Orchestrator started claiming at dispatch (Phase 41 D-04, 2026-11-04) have no claim, so an enforced finding would fail every older repository. The sequential path writes notes in the Orchestrator's window, and whether those carry the role adapter's name in `by` must be checked first (`UNKNOWN - verify`). Promote it to a marker-severity finding later, by recorded decision.

| File | Change |
|------|--------|
| `scripts/runnable-ref/state-check.ts` | MODIFY: new pass after trace freshness; new `--json` field; header contract updated |
| `scripts/generate-runnable-embeds.ts` | MODIFY: add the claim helpers to the state-check row |
| `scripts/runnable-ref/state-check.js` | REGENERATED. The runnable build stamp changes for **all three** runnables (`RUNNABLE_SET_STAMP`), so a host with mixed versions reports `runnable-version-skew` until re-install. |
| `scripts/runnable-ref/state-check.test.ts` | MODIFY: OpenCode- and Pi-shaped fixtures (a note, no queue folder at all, as in the two 47-16 runs) |
| `agent-factory/workflows/09-daily-sweep.md` step 1, `17-task-claim.md` § Done condition | MODIFY: report each such line; never treat it as a pass or a stop |

### F4. Host roadmap

| File | Change | Constraint |
|------|--------|------------|
| `agent-factory/seed/memory-bank/plans/roadmap.md` | CREATE: header, `_Updated:` line, empty row table (milestone, epic, stage, exit test, size, done share, forecast, owner items), `## Forecast basis`, `## Changes` | Seeded without clobbering. Hosts installed before 3.2 get it on re-install only if absent. **Absent must mean no finding**, so an older host is not failed. |
| `agent-factory/contracts/roadmap.md` | CREATE: closed stage vocabulary `Done`/`Now`/`Next`/`Later`; exactly one `Now`; forecast = `<a>-<b> working days, <high|medium|low>`, never a date; `not split` in Size and Forecast for an epic with no sized tickets; each epic id exists in `plans/epics/` and appears once; one `_Updated:` line in the board's form; ownership (BA/PM: order, stage, exit test, size; Orchestrator: Done, Forecast, Forecast basis) | The contract is where ownership lives, because `ba-pm.md` has 79 B and `orchestrator.md` 64 B. |
| `install/roadmap.ts` | CREATE: the one grammar authority (pure, `node:` imports only, like `install/delivery.ts`) | The v2.0 lesson: one format-aware authority per predicate. Both readers import it, and no second grammar exists. |
| `install/state-layout.ts` | MODIFY: `ROADMAP_REL`, `ROADMAP_HISTORY_REL` (`archive/roadmap-history.md`), `BUDGETS.roadmapBytes: 8_192`, `BUDGET_COUNT` 10 → 11 | `install/state-layout.test.ts` pins the count two-sided **and** compares `BUDGETS` with the `### Budgets` table in `agent-factory/contracts/board.md:268-279`, both ways. Add the row there. The layout marker stays `layout: v3`: the file is additive, so no migrate is needed. |
| `scripts/runnable-ref/state-check.ts` + embeds | MODIFY: roadmap budget and contract findings under the marker's severity; a `ROLLABLE roadmap` line | Runs in the same call order as the validator's `checkBudgets` (header `:6-8`). |
| `scripts/validate-agent-factory.ts` | MODIFY: same checks through `install/roadmap.ts` | "Same rules and in the same call order." |
| `scripts/runnable-ref/state-roll.ts` | MODIFY: roll the oldest `## Changes` lines to `archive/roadmap-history.md` | Move-only, never squash (v3.0 D-7 spirit). |
| `agent-factory/seed/memory-bank/plans/metrics.md` | MODIFY: rows for points to Done per day (original plan vs follow-up), follow-up rate, critical path, cost per point (manual, `UNKNOWN - verify`) | **Reuse the size scale that exists**, `XS=1 S=2 M=3 L=5 XL=8` (`orchestrator.md:58`). No new `sizing.points` dial. |
| Workflows 02 (step 4-5), 03 (after step 2), 09 (after step 6), 10 (step 5), 12 (step 1 and Done) | MODIFY: one step each per the proposal | Each needs a `29-style-dispositions` entry; WF12 and WF10 gain a "moves to `Done` only with exit-test evidence ref" sentence, which is not a stop bullet. |
| Ticket "follow-up" marker | DECIDE: the board contract's ticket keys table (`contracts/board.md:93-102`) has no key that marks a follow-up | Without it the follow-up rate cannot be counted from files. Whether an unknown ticket key is refused today is `UNKNOWN - verify`. Settle this in discuss-phase. |
| `AGENTS.md` C-28-020 | NO CHANGE | The slice lists plans contents as "plus ...", not as a closed set; leaving it avoids a registry re-measure. |
| Token cost | Stays a manual entry | A Claude Code log reader would be a host-only mechanism (v3.0 out-of-scope line). |

Answers to the proposal's open questions, as recommendations: seed in every install (small, absent-tolerant); size unit fixed (the existing scale); cost manual; one `Now` at a time (a contract rule, like a WIP limit).

### F5. Dynamic role agent

**Phase gate first.** Run the harness audit and a written benefit check. Name a few real requests no fixed role covers, and compare a written-on-the-fly role with a generic sub-agent and with the consultant's `dynamic` lens. Record a decision. "Not adopted" is a valid outcome and closes the feature, as the graph-memory spike did (GRAPH-01). The `/claude-api harness-audit` entry point the todo names is `UNKNOWN - verify`.

**If adopted: the consultant pattern, not generated role files.** Precedent: `consultant.md` declares `lenses: ... dynamic`. Workflow 19 `:64` says the routing pass names a dynamic lens at run time, and "Every dynamic lens runs on `grugops-consultant-dynamic`", one pre-generated adapter. Apply the same shape:

- **Role text lives once, in the kit:** a fixed, generic `agent-factory/roles/specialist.md` (~1.8 KB). One job: do the one bounded task its card names. Hard limits are the floors every role keeps: no merge outside `delivery`, no production deploy, no `delivery` or config edit, no spawn, no fabrication, the probe rule.
- **The task-specific "role card" is state, not role text:** a `decision` note the Orchestrator publishes in the task's context folder through `note.js` (Workflow 16) before the claim. It holds one job, the done test, the paths it may touch, the reads and the stop conditions. It is sealed, typed and audited, and its refs carry the ticket, so the trace renders it with no new code. It cannot widen the adapter's tools.
- **Rejected: generated role files** (written into the kit, or into `.grugops/roles/`). The kit is read-only. A per-run role file in state would be a second home for role text, outside `guard_voice`, the banned-claims gate, `ROLE_CEILINGS` and `guard_role_frontmatter`.
- **Rejected: reusing the consultant's dynamic lens.** The consultant never edits a file and writes only `claim` and `observation` notes (`consultant.md:35`). The specialist does work.
- **Verifier: a separate subtask on a fresh spawn**, claimed per Workflow 17, never the author's claim. For code, the existing Workflow 05 gate plus the senior-engineer review already is the verifier. For other output, a fixed role suited to the work (QE/E2E, Security/NFR) or a second `grugops-specialist` spawn with a verify card. Where no spawn tool exists, the verify note carries `Context: role switch`, the same marker Workflow 05 step 6 uses. A `finding` still needs a real stamp; admission refuses a self-set one mechanically.
- **Board and trace:** the row owner reads `specialist`. The Orchestrator Decision block's `Activated agents` names the card title, and `Why` names the fixed roles ruled out. The F3 check covers the specialist automatically, because it is a role adapter.

Ripple of adding a role (each is pinned two-sided, so expect a long list in one plan):

| File | Change |
|------|--------|
| `agent-factory/roles/specialist.md`, `agent-factory/workflows/21-specialist.md` | CREATE |
| `scripts/kit-model.ts` | `ROLE_COUNT` 20 → 21 (`:136`), `WORKFLOW_COUNT` 21 → 22 (`:137`); walk every consumer named in the guard message at `check-foundation-guards.ts:1676` |
| `scripts/check-foundation-guards.ts` `ROLE_CEILINGS` | New key, measured value ×1.12 / ×1.06. Corpus after the role and the protocol section: about 67,100 B against the 68,000 warning. **Tight; measure before writing.** |
| `scripts/generate-role-adapters.ts`, host sub-agent sets (`install/host-tools.ts` `subagents`) | New adapter for 6 hosts. Claude `tools:` from `capabilities` with no `Agent` (`guard_wr05`). Codex agent files cannot restrict tools (47 D-23), so the bound there is prose only. |
| `scripts/model-tiers.ts` | Stem and reasons for the `models` and `effort` dials |
| `agent-factory/roles/orchestrator.md` routing matrix | One token such as `no fixed role fits -> Specialist`, within 64 B, or trim another line first |
| Generated catalog and agent reference pages, coordinator allowlist | Regenerate; the allowlist is derived |

### F6. Windows CI green

| File | Change |
|------|--------|
| `.github/workflows/ci.yml` (matrix `[ubuntu-latest, windows-latest]`, `:39`) | Keep the leg; make it green, or record a human decision to drop it or mark it non-blocking |
| `install/*.test.ts`, `scripts/runnable-ref/*.test.ts` | Mostly path-spelling assumptions: on 3.1.0, 1,097 of 15,885 tests failed in 46 of 166 files (todo `windows-test-job-red.md`) |
| `.planning/WINDOWS.md` | Ledger reconciliation (339 table rows; 260 open at the v3.0 close) |
| `scripts/upstream-git.test.ts` "grafts file" case | Run on Windows (todo `windows-graft-check-45-06.md`) |

Compare failures by test name against a baseline, and never run two vitest suites at once (project memory).

### F7. Multi-host red-team prep (R-11)

Only `.planning/` artifacts: the 47-15 attack set (A1, A1b, A3, A4b) adapted for Codex CLI, OpenCode, GitHub Copilot CLI and Pi, with the Codex D-23 caveat recorded. Add the F3 re-check on OpenCode and Pi, the two hosts that skipped the queue. Each run is bounded by the F2 probe rule. A named human runs them live; no result is written without transcript evidence.

## Data Flow

### Session start after v3.2 (Workflow 17)

```
read now-running.md + board
  -> claim.js sweep                         (unchanged: TTL reclaim, kept/left -> human)
  -> for each unfinished claim:
       git status --porcelain in its tree   [F2 new]
       -> observation "unverified edit by <by>" (refs ticket)
       -> re-spawn adapter named in `by`     (unchanged)
  -> git worktree list -> offer removal; remove only on "yes"   [F2 new]
  -> upstream.js check / requests           (unchanged)
  -> refill per Keep capacity full          (unchanged)
  -> delivery notice once                   (unchanged)
state-check.js (WF05 step 3, WF09 step 1) -> UNQUEUED lines [F3], roadmap findings [F4]
```

### Landing under `model: integration-branch` (WF05 step 8, `local-main` arm)

```
gate + review + security on S  ->  merge T into local `target` (develop) per merge_style
  -> git push <remote> develop:<remoteref>   (push_main true; rejected -> LANDED + "target not pushed")
  -> gh pr list --head develop --base <pr_base> --state open --json number
       none -> gh pr create --head develop --base <pr_base> --title ... --body <landed tickets>
       one  -> gh pr edit <n> --body <landed tickets>
  -> never merge it, never --admin/--auto, never approve        (git host protects pr_base)
human merges develop -> main on the host
```

`gh pr create` documents `--base` as "the branch into which you want your code merged" and `--head` as "the branch that contains commits". Its manual does not say what happens when a pull request already exists for the head (cli.github.com/manual/gh_pr_create, fetched 2026-12-16; LOW per seam). So the list-before-create read is required, and the duplicate-create behavior is `UNKNOWN - verify`.

**Design hazard to settle in discuss-phase:** if the human squash-merges the integration PR, `develop` is no longer an ancestor of `main`, and the next integration PR shows the old commits again. Either the host setup asks for a merge commit on that PR (a ruleset can restrict merge methods), or the landing first merges `<remote>/<pr_base>` into local `target` when it moved. The second is a new agent write to `target` and needs its own check.

### Roadmap refresh

```
WF02 BA/PM writes rows -> WF03 BA/PM fills Size -> WF09 Orchestrator refreshes Done share + Forecast
   (pace vs critical path, longer wins, range + confidence) -> WF10/WF12 milestone -> Done with exit-test ref
state-check.js / validator read install/roadmap.ts -> findings; state-roll.js moves old Changes lines
```

## Suggested Build Order (five phases, numbering from 49)

| Phase | Name | Contents | Depends on |
|-------|------|----------|------------|
| **49** | Safe runs and recovery | F2 (probe rule, adapter pointer, isolation docs, dead-claim note, worktree offer, kitRoot doctor and re-install), F3 (claim-on-spawn report), the config-reference pointer | none |
| **50** | Branching model | F1 (`delivery.model`, `pr_base`, WF05 steps 7-8, WF00/01 step 12, README §5), plus WR-10/WR-04 in WF00/WF20 | 49 (installer edits land first; ask-rule review) |
| **51** | Host roadmap | F4 (seed, contract, `install/roadmap.ts`, budget, state-check, validator, state-roll, five workflow hooks, metrics) | 49 (both edit `state-check.ts` and the embed spec; do them in sequence) |
| **52** | Dynamic role agent | Harness audit and benefit decision first; if adopted, F5 | 49 (the probe rule and the F3 check bound the specialist); 51 settles the corpus headroom it must fit in |
| **53** | Windows, red-team prep and 3.2.0 | F6, F7, release `3.2.0` (tag `v3.2.0`) | all (Windows fixes cover every new test; red-team runs use the probe rule and the F3 check) |

Ordering rationale:

- **49 first** because the second OOM kill is the only `severity: major` safety todo, and its probe rule also protects this milestone's own dogfood runs. F3 rides with it because both touch Workflow 17 and the queue reader.
- **50 before 51** because it is the maintainer's open pain, and both phases touch Workflow 12 and the Release Manager; in sequence they do not conflict.
- **52 after 51** because the roadmap adds workflow text but no role bytes, so the corpus number the specialist must fit under is known. The benefit gate may drop 52 entirely; then the milestone shrinks to four phases without reordering.
- **53 last** because fixing Windows first would mean re-fixing every test phases 49-52 add. Mitigation: phases 49-52 use path-neutral test helpers, and each phase notes new windows-latest failures by test name against the 3.1.0 baseline.
- Sequential, not parallel: the one-vitest-at-a-time constraint, and 49/50/51 all edit `install/install.ts`, `state-check.ts` or the same workflows.

Research flags: 50 (the squash-merge hazard, host ruleset facts) and 52 (benefit evidence) need deeper research in their phases. 49 and 51 follow established patterns (the WF17 text, the embed generator, the `BUDGETS` table, the `install/delivery.ts` shape).

## Anti-Patterns

### Raising a ceiling to fit a feature
**What people do:** add the probe rule or roadmap ownership to the role files and lift `ROLE_CEILINGS`.
**Why it's wrong:** the guard forbids a raise without a recorded human decision (`check-foundation-guards.ts:3681-3683`). Four role copies also break single-source.
**Do this instead:** the protocol plus a generated adapter pointer, and ownership in the contract and the workflows.

### A second grammar for a new state file
**What people do:** write the roadmap parser once in `state-check.ts` and again in the validator.
**Why it's wrong:** v2.0's costliest bypasses came from two grammars drifting apart (PROJECT.md, "hardest-won lesson").
**Do this instead:** one `install/roadmap.ts`, imported by the validator and embedded by generation into `state-check.js`.

### A `delivery.model` with behavior of its own
**What people do:** let `model` switch behavior independently of `flow` and `target`.
**Why it's wrong:** it adds a second source of truth that Workflow 05 step 7's stricter-of-two read has to order, and that step 8's anti-loosening check has to cover.
**Do this instead:** keep `model` a checked label over the existing keys. Add only `pr_base`, read from `target`'s copy, and refuse any change to it on a branch an agent lands.

### Deleting leftover state at session start
**What people do:** auto-remove orphaned worktrees or reset a dead agent's edits.
**Why it's wrong:** the installer contract and the "never delete unasked" rule, and an uncommitted edit may be the only copy of real work.
**Do this instead:** record each edit as an unverified `observation`, and offer worktree removal one by one.

### Enforcing claim-on-spawn on day one
**What people do:** make a note without a claim a gate-failing finding.
**Why it's wrong:** every note written before Phase 41 D-04 has no claim, so the gate would fail all older repositories.
**Do this instead:** a report line first; promote it to a finding later by decision.

## Integration Points

### External (host and git host)

| Service | Integration | Notes |
|---------|-------------|-------|
| GitHub via `gh` | `gh pr list/create/edit` for the integration PR; `host-protection.js --branch <pr_base>` | Duplicate-create behavior `UNKNOWN - verify`; never `--admin`, never `--auto` (as WF05 step 8 says today) |
| Claude Code sub-agents | Load `AGENTS.md` as project instructions; `isolation: worktree` makes temporary worktrees | Vendor page, LOW per seam; other hosts `UNKNOWN - verify` |
| systemd (Linux) | `DefaultOOMPolicy=continue` (user-tested), `systemd-run --scope` (untested) | Docs only; macOS and Windows `UNKNOWN - verify` |

### Internal boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Grammar authority ↔ host runnable | Generation into a marked region (`generate-runnable-embeds.ts`) plus a freshness gate | Never a hand copy; every authority change moves the runnable stamp |
| Kit role text ↔ adapters | `generate-role-adapters.ts` and host sub-agent sets | Adapters are generated pointers; the probe pointer joins `HARD_LIMIT` there |
| Role card ↔ specialist | A sealed `decision` note in the task context (WF16) | No data relayed agent to agent |
| `delivery` ↔ ask rules | `install/checkpoint-ask-rules.ts` reads `parseDeliveryConfig` | `push_main: true` drops `git push` prompts, including for `main` |
| Workflow text ↔ tests | `flow-guidance-text.test.ts` (WF17), `WORKFLOW_STOP_BULLET_COUNT`, `29-style-dispositions` | 6 test files name WF17, 11 name WF05, 40 name `orchestrator.md` |

## Sources

- Repository, read 2026-12-16 (HIGH): `AGENTS.md`; `agent-factory/roles/{orchestrator,_role-switch-protocol,consultant,release-manager,tech-lead,qe-e2e,security-nfr,software-engineer}.md`; `agent-factory/workflows/{05,09,12,17,19}.md`, outlines of 00, 02, 03, 10; `agent-factory/config/factory.config.md:35,223,253,320-385`; `agent-factory/contracts/{board,context-note}.md`; `agent-factory/seed/`; `install/{install,delivery,state-layout,host-tools,checkpoint-ask-rules}.ts`; `scripts/{check-foundation-guards,generate-role-adapters,generate-runnable-embeds,kit-model,checkpoints}.ts`; `scripts/runnable-ref/{state-check,claim,host-protection}.ts`; `docs/audit/28-claim-registry.md:113-155,274-420`; `.github/workflows/ci.yml`; generated adapters under `.claude/agents/`, `.codex/agents/`, `.opencode/agents/`.
- Live guard run: `node scripts/check-foundation-guards.js` (role corpus 64,848 B; per-file WARN lines), 2026-12-16 (HIGH).
- `.planning/PROJECT.md` § Current Milestone v3.2; `.planning/todos/pending/*` (ten todos); `grugops-roadmap-proposal.md` (HIGH as statements of intent).
- code.claude.com/docs/en/sub-agents, fetched 2026-12-16: worktree isolation and the context sub-agents load (LOW per the research seam's `webfetch` tier; vendor page).
- cli.github.com/manual/gh_pr_create, fetched 2026-12-16: `--base`/`--head` semantics; no statement on existing PRs (LOW per seam).

---
*Architecture research for: grugops v3.2 Branching, safe runs and roadmap*
*Researched: 2026-12-16*
