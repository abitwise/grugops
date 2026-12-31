# Phase 51: Branching model - Context

**Gathered:** 2026-12-26
**Status:** Ready for planning

<domain>
## Phase Boundary

A named human picks how the project branches: `trunk`, `github-flow` or `integration-branch`. Under `integration-branch`, agents land gated tickets on an integration branch, and that work reaches the host-protected base only through one pull request at a time that a human merges. The git host is the hard floor. The phase also closes the two bootstrap text gaps WR-10 and WR-04 (TIDY-02). GitFlow release and hotfix branches (BRANCH-F1) and GitLab mechanics (BRANCH-F2) are out.

</domain>

<decisions>
## Implementation Decisions

### Host floor for `pr_base` (BRANCH-03)
- **D-01:** Before the first push under `integration-branch`, the agent stops with a named reason unless the host shows these items on `pr_base`: a pull request is required before merging, force pushes are blocked, deletions are restricted, and the account the agent works under cannot bypass them. "Unprotected" in BRANCH-03 means that one of these items is not met. An item that cannot be read is `UNKNOWN - verify` and also stops.
- **D-02:** Missing approval items (at least one approving review, dismiss stale approvals, approve the most recent push) never stop the agent. It reports them, and says plainly that the host then does not prevent an agent on the same account from merging the pull request. A solo owner may use a required pull request with 0 approvals and merge it themselves after review.
- **D-03:** Protection without a required pull request is not enough for `integration-branch`. It fits `trunk`.
- **D-04:** `host-protection.js` keeps its strict seven-row table and its words: a base with 0 required approvals still reads `unprotected`. The smaller floor of D-01 is a separate reading of the same rows, never a second protection reader and never a reason to print `protected`. — **Reversibility:** costly — the printed verdict and exit codes are a runnable contract that Workflows 05 and 12 and `install/README.md` §5 rest on.
- **D-05:** The allowed-merge-method and required-linear-history stop of BRANCH-03 stands as written: a base that allows no merge-commit method is a named conflict and a stop.

### Batches and the integration pull request (BRANCH-04, BRANCH-05, BRANCH-07)
- **D-06:** Agents land tickets on the integration branch with the gate and the agent code review only (`delivery.review` still applies when a human sets it to `manual`). The human reviews the batch in the pull request, for example at the end of an epic or milestone.
- **D-07:** The agent pushes the integration branch after each landed ticket.
- **D-08:** A batch ends when every ticket of an epic has landed, or when a human asks. There is no config key for this.
- **D-09:** Each batch gets its own frozen branch (`grugops/batch-<n>` or similar), cut from the integration branch. The pull request to `pr_base` has that branch as its head. Later landings and pushes on the integration branch do not change it. — **Reversibility:** costly — the head-branch shape runs through Workflow 05, the find-before-create lookup, the setup docs and the tests.
- **D-10:** The batch branch moves only on a human's word. A review fix lands on the integration branch as a normal gated ticket. On the human's word the batch branch then fast-forwards to the integration branch, and the pull request body is rebuilt. Tickets landed since come along and are listed.
- **D-11:** Only one integration pull request is open at a time. When another batch is ready while one is open, the agent reports that and opens it after the human merges the current one. The human may instead ask to add it to the open one (D-10).
- **D-12:** After the human merges, the integration branch fast-forwards from the fetched base when it can. When agents landed more tickets in the meantime and a fast-forward is impossible, the branch is left as it is, that is reported, and work continues. Base changes that conflict come in through a normal gated ticket branch. The agent never merges the base into the integration branch by itself, and never resets or force-pushes.
- **D-13:** BRANCH-04, BRANCH-05 and roadmap success criterion 3 were reworded on 2026-12-26 to match D-09 to D-12, with the user's approval in this discussion.

### Push permission and ask rules (BRANCH-01, BRANCH-09)
- **D-14:** Choosing `integration-branch` is itself the permission to push the integration branch and the batch branches, and nothing else. The validator refuses `push_main: true` beside it, by name. — **Reversibility:** costly — a published config rule in host repositories.
- **D-15:** Under `integration-branch` the installer writes ask rules only for risky pushes: force pushes in their usual spellings (`--force*`, `-f`, a `+` refspec) and any push that names `pr_base`. Ordinary pushes do not prompt. The docs say these rules are a speed bump that misses unusual spellings, and that the host's pull request requirement is what stops a push to the base.
- **D-16:** The `gh pr merge` ask rules stay under `integration-branch`, although `merger: agent` normally drops them, because the agent never merges the integration pull request.

### Setup question and field names (BRANCH-01, BRANCH-02, BRANCH-08)
- **D-17:** The protected base key is `delivery.pr_base`, under the same branch-name rule as `target`. — **Reversibility:** one-way — once shipped in 3.2.0 it is a published config key that only a migration can rename.
- **D-18:** Workflows 00 and 01 ask for the model first: `github-flow` (the default), `trunk` or `integration-branch`. They then ask only what that model leaves open: who merges for `github-flow`; push and merge style for `trunk`; the two branch names for `integration-branch`. No answer still means the default and writes nothing.
- **D-19:** Setup suggests `develop` as the integration branch. When the repository already has a `develop` branch, the agent says so and asks before using it. The name is never hard-coded.
- **D-20:** A repository with a `delivery` setting but no `model` is not asked and its file is not changed. The model is read from the keys: `flow: local-main` is `trunk`, `flow: pr` is `github-flow`. The Orchestrator mentions once that models exist and how to pick one.

### Carried constraints (from the roadmap and earlier phases, not re-asked)
- **D-21 [informational]:** `model` is a checked label over `flow`, `merger`, `target` and `push_main` in `install/delivery.ts`, the single `delivery` grammar authority. It never fills in or changes another key.
- **D-22 [informational]:** A named human alone chooses or changes `delivery`, recorded as a `human:<name>` `decision` note (47.1 D-20). A ticket may only make delivery stricter (47.1 D-14).
- **D-23 [informational]:** Claude Code starts `isolation: worktree` from the default branch, so Workflow 04 checks the merge-base against the integration branch before the first commit. The other five hosts are `UNKNOWN - verify`.
- **D-24 [informational]:** No role byte budget line is raised. New procedure goes into workflows, contracts and docs. Budget the phase like 47.1, with at least two independent red-team passes on getting agent work onto the base without a human merge.

### Second gap round (answered by the user in the planning dialog on 2026-12-28)
- **D-25:** A repository with no written `delivery.target` and no local branch `main` uses the repository's own default branch as the target, so its tickets start and land without a setting. Every reader (workflows, validator, installer, ask rules) follows one and the same rule. A written `delivery.target` always wins, and a repository that has `main` keeps today's behavior. This answers CR-01 of `51-REVIEW.md`; the user chose it over a stop that asks for the setting.
- **D-26:** When a named human merges a held ticket's own pull request into the integration branch, the hold ends for the integration branch only. The batch into `pr_base` still waits until a named human releases that ticket. All texts say the same. This answers WR-05 of `51-REVIEW.md`.
- **D-27 [informational]:** The round covers the two verification gaps G-51-01 and G-51-02, the open review findings CR-01, WR-03, WR-04, WR-05 and IN-01, and the two untested passages of `install/README.md` section 5 that `51-VALIDATION.md` names. The four `accept` threats, PA-7 to PA-17 and the deferred items are not part of it and stay open.

### Third gap round (answered by the user in the planning dialog on 2026-12-29)
- **D-28:** Without a written `delivery.target` and without a local branch `main`, a clone uses `main` when the remote has a branch `main`. The host's default branch counts only when there is no `main`, neither here nor on the remote. So every clone of a repository gives the same answer. The user chose this over the host's default branch and over a stop that asks for the setting. It settles how to read D-25 for the case W-2 of `51-SECURITY.md`; the rest of D-25 stands. The known drawback was named in the dialog: a repository that works on `develop` and keeps `main` for releases gets its tickets on `main` until someone writes `delivery.target`.
- **D-29 [informational]:** The round covers the verification gap G-51-03 (WR-07), W-2 as D-28 answers it, and the open findings WR-06, WR-08 and W-1. The `accept` threats, PA-7 to PA-20 and the deferred items R-51-45, R-51-61 and R-51-64 are not part of it and stay open. IN-02 was first part of the round. The user took it out later the same day, after three plan checks: the shipped text only asks for one word more than needed, which is the safe side, and the fix needed three git checks. IN-02 stays open. Found after that decision, and not ruled on by the user: "the safe side" holds for IN-02 only. In a few other states the shipped text releases a ticket without a new word, for example after a squash, a revert and a `--no-ff` merge of the same branch. 51-29 lists them for the human as open.

### Fourth gap round (answered by the user in the planning dialog on 2026-12-30)
- **D-30 [informational]:** The round covers the verification gap G-51-04 (with WR-11), and the open findings W-3, WR-09, WR-10, WR-12 and WR-13. The user was shown the choice between fixing G-51-04 and accepting it as a known limit, and said to start with the fix. IN-02 (D-29), IN-03, W-4, the rest of W-2, the four `accept` threats, PA-7 to PA-21 and the deferred items R-51-45, R-51-61 and R-51-64 are not part of it and stay open. How each finding is fixed was shown as a proposal only, so a reading that the plans add is a planner's assumption and not the user's decision.
- **D-31 [informational]:** T-51-175 (an agent opens a ticket branch that was cut before the setup landed, and the person loses `.grugops/install.json`) is rated high and stays open. The user chose this on 2026-12-30, after the last plan check, over a safeguard in this round and over the rating medium. It is a rating and not an acceptance: the risk waits for a human's ruling, beside T-51-SC.

### Fifth gap round (ordered by the user on 2026-12-30)
- **D-32 [informational]:** Olger ordered a fifth gap round, above the cap of four in `ROADMAP.md`, with the reply "A, T-51-SC: accept, Olger". Choice A was put to them as "one more small round" that fixes five things: the verification gap G-51-05 (WR-14), T-51-175, WR-15, WR-16 and W-5. T-51-175 is to be fixed and is not accepted. The other choice was to close the phase and move these to the backlog. IN-02, IN-03, W-4, W-6, the rest of W-2, the threats T-51-83, T-51-13 and T-51-109, PA-7 to PA-26 and the deferred items R-51-45, R-51-61 and R-51-64 are not part of the round and stay open. How each finding is fixed was not put to the user in detail, so a reading that the plans add is a planner's assumption and not the user's decision.
- **D-33 [informational]:** Olger accepted T-51-SC by name in the same reply. It is recorded as AR-51-02 in `51-SECURITY.md`.

### Sixth gap round (ordered by the user on 2026-12-31)
- **D-34 [informational]:** The user ordered a sixth gap round, above the cap of four in `ROADMAP.md`, with the reply "A, T-51-175: accept". Choice A was put to them as "one more round" that fixes all four gaps of `51-VERIFICATION.md`: G-51-06 (T-51-175), G-51-07 (WR-18), G-51-08 (WR-17) and G-51-09 (IN-05). The message also named the rule that the round brings: "an older ticket stays in its own folder until it has landed", which replaces part of the paragraph in Workflow 05 step 7. The other choice was to accept T-51-175 by name, close the phase and move the other three gaps to the backlog. IN-02 to IN-04, W-4, W-6, the rest of W-2, the threats T-51-83, T-51-13 and T-51-109, PA-7 to PA-31 and the deferred items R-51-45, R-51-61 and R-51-64 are not part of the round and stay open. The other details of each fix were not put to the user, so a reading that the plans add is a planner's assumption and not the user's decision.
- **D-35 [informational]:** The same reply holds the words "T-51-175: accept" with no typed name. An acceptance counts only from a reply that ends with the name, so none is recorded: T-51-175 stays open, and the round is to close it with a fix. The user was told this on 2026-12-31.

### Claude's Discretion
- How the D-01 reading is exposed (a flag, extra output lines or workflow text over the printed rows) without changing the existing verdict or exit codes.
- The batch branch name format, how `<n>` is chosen, and how "every ticket of an epic has landed" is read from the state files.
- The exact ask-rule patterns, checked against Claude Code's documented matcher.
- How a ticket's `## Delivery` lines (`flow: pr`, `push_main: false`) act under `integration-branch`, as long as they only tighten.
- What the "mention once" of D-20 keys on. 47.1 D-21 is the precedent.
- TIDY-02 wording: start from the four suggested fixes in the WR-10 todo.

### Folded Todos
- **`2026-12-16-define-a-branching-model-with-multiple-options.md`** ("Define a branching model with multiple options"): the maintainer's case, `flow: local-main` with a protected GitHub `main`, has no route to a pull request. This is the core of the phase.
- **`wr10-bootstrap-unknown-stack-item.md`** ("Give the bootstrap UNKNOWN - verify stack item an owner after the floor stop lifts"): this is TIDY-02, in the same Workflow 00 text.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and research
- `.planning/REQUIREMENTS.md` § Branching model, § Small fixes — BRANCH-01 to BRANCH-09 and TIDY-02
- `.planning/ROADMAP.md` § Phase 51 — goal, success criteria, notes and research flags. Its "Decide in discuss-phase" items are settled by D-09 and D-17
- `.planning/research/PITFALLS.md` Pitfalls 1 to 5 — paths to the base without a human merge, the blind stricter read, squash hazard, moving head, worktree base
- `.planning/research/ARCHITECTURE.md` § F1 — file-by-file touch list. Its `push_main: true` for `integration-branch` is overruled by D-14
- `.planning/research/FEATURES.md` § F1 — GitHub facts and expected behavior per model. Its `host_branch` name is overruled by D-17, and its `develop` pull request head by D-09
- `.planning/todos/pending/2026-12-16-define-a-branching-model-with-multiple-options.md` — the original problem
- `.planning/todos/pending/wr10-bootstrap-unknown-stack-item.md` — suggested fixes for TIDY-02
- `.planning/milestones/v3.1-phases/47.1-configurable-fast-flow-to-local-main/47.1-CONTEXT.md` — the `delivery` decisions this phase extends

### Code and kit text
- `install/delivery.ts` — the `delivery` grammar, defaults, fail-closed predicates and ticket lines
- `install/checkpoint-ask-rules.ts` — the ask-rule table and its delivery gates
- `scripts/runnable-ref/host-protection.ts` — the seven-row branch floor and its evidence rules
- `agent-factory/config/factory.config.md` § delivery sub-fields — the config reference
- `agent-factory/workflows/05-pr-quality-gate.md` steps 3, 7 and 8 — host check, stricter read, landing
- `agent-factory/workflows/04-ticket-to-pr.md` step 5 — branch creation and push
- `agent-factory/workflows/00-bootstrap-greenfield.md` steps 1, 2 and 12, and `agent-factory/workflows/01-bootstrap-brownfield.md` — setup question and TIDY-02
- `agent-factory/workflows/20-upstream-sources.md` lines 69 to 81 — floor conflicts and lifting the stop
- `agent-factory/_commit-convention.md` — the branch guard and protected set
- `agent-factory/contracts/board.md` § Ticket body sections — the ticket `## Delivery` section
- `install/README.md` §5 (a) and (b) — git-host checklist, solo-owner cost, ask rules

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `deliveryTargetProblem` in `install/delivery.ts`: the branch-name rule `pr_base` reuses.
- `parseDeliveryConfig` cross-key check (`local-main` with a human merger): the pattern for the model mismatch refusals.
- `rulesToWrite` in `install/checkpoint-ask-rules.ts`: already chooses rows from the parsed `delivery`.
- `host-protection.js --branch <name>`: already reads any named branch, and its unmet rows print separately. It does not read merge methods or linear history yet.

### Established Patterns
- Fail closed: an absent or invalid `delivery` reads as the default posture. New predicates follow this.
- The existing `git push` row matches every push, and Claude Code ask rules beat allow rules. D-15 therefore needs narrower rows in place of the broad one.
- A re-run of the installer adds ask rules and never removes one (47.1 D-24). A repository switching to `integration-branch` keeps its old broad `git push` rule, reported as `left`, until a human removes it. The docs must say so.
- `.ts` edits need the committed `.js` rebuilt. Workflow edits need a `docs/audit/29-style-dispositions/` entry. AGENTS.md edits shift claim-registry anchors.

### Integration Points
- The branch guard's default protected set is `{ main, master }`; `pr_base` must join it when it has another name.
- Workflow 05 step 8 is the only agent write to `target`. The push, the batch branch and the pull request attach after it.
- Measured on 2026-12-26: `host-protection.js` reports grugops' own `main` as `unprotected`, because no active rule requires a pull request. The maintainer must turn that on before using `integration-branch` here.

</code_context>

<specifics>
## Specific Ideas

- The user, on solo owners: they "can set to 0 approvals needed so they will merge themselves after review", and "sometimes you want to move fast and review later for example after epic or milestone is completed".

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope.

### Reviewed Todos (not folded)
- `2026-11-29-bound-agent-probes-after-second-oom-kill.md`, `47-wf17-claim-on-spawn.md`, `factory-config-reference-pointer.md`: assigned to Phase 49.
- `47-red-team-other-hosts.md`, `dynamic-role-agent.md`, `harness-audit.md`: assigned to Phase 53.
- `windows-run-bounded-external-stop.md`: about `run-bounded`, not branching.

</deferred>

---

*Phase: 51-Branching model*
*Context gathered: 2026-12-26*
