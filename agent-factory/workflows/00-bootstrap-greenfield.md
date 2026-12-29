---
kind: workflow
order: 0
cadence: both
---
# Workflow: Bootstrap greenfield

## When to use
When you have a new idea and an empty (or near-empty) repo and want the factory to stand up the project plane from scratch. grug start with idea, not with bloat. Shape the idea, write the substrate, then cut the first safe tickets. The work flows idea -> Orchestrator -> Greenfield Mapper -> AGENTS.md Scribe -> BA/PM -> System Analyst -> Architect/Design -> initial tickets. Tell the Orchestrator: "Plan this idea as greenfield: `<idea>`. Record the product, system, and architecture work as verified context, draft epics, first tickets, and seed the board."

## Agents involved
- Greenfield Mapper — shapes the raw idea into a plan (`memory-bank/greenfield-plan.md`); no board move.
- AGENTS.md Scribe — writes the root `AGENTS.md` substrate; no board move.
- BA/PM — defines product, breaks the idea into epics, sizes and prioritizes the first tickets.
- System Analyst — clarifies behavior where the design is unclear.
- Architect/Design — sets the structure, records ADRs, seeds the NFR files and their index.

Each role reads the shared verified context before it works. Each role records its results as typed notes (decision / finding / artifact-ref, with trace ids on refs) per `agent-factory/workflows/16-context-read-write.md`. Roles activate via the role-switch protocol (`agent-factory/roles/_role-switch-protocol.md`): one window, drop prior context; the shared verified context is the memory.

## Inputs required
- A raw idea or business request — the thing to stand up.
- `.grugops/factory.config.json` for `mode` / `cadence` / `default_stack` (present after bootstrap; the kit ships it).
- An empty (or near-empty) repo and `memory-bank/00-index.md` for orientation.
- `upstream` in `.grugops/factory.config.json`; a source whose `owns.areas` lists `architecture` decides the stack items it names (Workflow 20).

## Steps
1. Read each stack or architecture decision of a source that owns `architecture`, through the reader, per Workflow 20 (Greenfield Mapper). Skip this step when no source owns `architecture`. Apply each decision over `default_stack` item by item. Upstream decides the items it names, and `default_stack` fills only the rest. Apply no decision that conflicts with a floor. Leave the conflicting decision's stack item `UNKNOWN - verify`. Nothing fills it before a named human lifts the stop, per Workflow 20. That covers `default_stack` and the Mapper's own choice of a stack. Report each conflicting decision and its floor to the Orchestrator, which routes the conflict per Workflow 20.
2. Draft `memory-bank/greenfield-plan.md` from the raw idea and the stack of step 1 (Greenfield Mapper) — the project plan of record. Name the source and pin that gave each upstream stack item. Keep each conflicting item `UNKNOWN - verify`. Leave `memory-bank/plans/initial-plan.md` a thin stub; the greenfield plan is the planning output.
3. Write the root `AGENTS.md` (AGENTS.md Scribe). Leave the command slots at `UNKNOWN - verify` — the Scribe fills them per-project once the real commands are confirmed. Never fabricate a command here.
4. Establish the product definition (BA/PM). Record the product decisions and findings as typed notes per `agent-factory/workflows/16-context-read-write.md`.
5. Split the idea into epics and features (BA/PM).
6. Write the first epics, features and tickets to `memory-bank/plans/epics/`, `memory-bank/plans/features/` and `memory-bank/plans/tickets/` (BA/PM).
7. Clarify the behavior where the design is unclear (System Analyst). Record the clarified behavior as typed notes per Workflow 16.
8. Set the structure (Architect/Design). First fill each stack item that a floor conflict held, as Workflow 20 `## Upstream architecture` says. Record the structural decisions as typed notes per Workflow 16, and the ADRs into `memory-bank/50-decisions/`.
9. Seed the NFRs (Architect/Design). Write each NFR as its own file under `memory-bank/plans/nfr/`. Add one index line for each file to `memory-bank/plans/nfr-catalog.md`, in the form its comment shows.
10. Seed `memory-bank/plans/board.md` with the standard columns and WIP limits.
11. Confirm `.grugops/factory.config.json` is present.
12. Confirm how finished work lands (Orchestrator). When `.grugops/factory.config.json` already has a `delivery` key, skip this step and never ask again. Otherwise ask the human once the question quoted below this step, and offer three answers. (1) `github-flow`, the default: each ticket is its own pull request. (2) `trunk`: agents merge finished tickets into the main branch, without a pull request. (3) `integration-branch`: agents merge finished tickets into a branch such as `develop`. One pull request per batch, which a human merges, then brings them to the protected main branch. A human also merges each ticket that changes a CI file. Next, ask only what the chosen model leaves open, as the paragraphs below this step say. Each answer maps onto the keys in the config reference, `factory.config.md`. No answer means the default, so write nothing. Work then lands on the branch that Workflow 05 step 7 finds. Write `delivery` only from a named human's answer. Later, change it only when a named human asks in the session and gives their name. Never write or loosen `delivery` on your own initiative. Record the old and new values in a `decision` note stamped `human:<name>`, per Workflow 16. Commit the configuration change with that note. Tell the human a looser `delivery` takes effect once its commit lands on `target`. Answer 3 takes effect once the configuration is on both branches. After each write, tell the human to re-run the installer, so the Claude Code ask rules follow the setting.
   > Which branching model does this project follow?

   **After answer 1, `github-flow`.** Ask who merges: a human, the default, or an agent, where the git host allows it. Write `model: github-flow`, `flow: pr`, and `merger` as answered. When the repository's default branch is not `main`, suggest that branch as `target` and write it too.

   **After answer 2, `trunk`.** Ask whether to push the target (`push_main`, default no) and which merge style to use (`merge_style`, default squash). Suggest the repository's default branch as `target`. Write `model: trunk`, `flow: local-main`, `merger: agent`, `target` and the two answers.

   **After answer 3, `integration-branch`.** This model needs a remote. When `git remote` prints none, say so and offer the other two answers. When it prints more than one, ask the human which one is `<remote>`. The `decision` note names it, because the first landing reads it there. Then ask for the two branch names. Suggest the repository's default branch as `pr_base`, the protected branch, and `develop` as `target`, the integration branch. The human can give any other name the branch rule accepts. Look for the name before you use it, with `git show-ref --verify --quiet refs/heads/develop` and `git ls-remote --exit-code --heads <remote> refs/heads/develop`. For another name, run both with that name. Each one finds the branch when it exits `0`. Exit `2` of the second one means that the remote has no such branch. On any other exit of it the answer is not known. Say so, and write nothing yet. When either one finds the branch, tell the human that it exists, and ask whether to use it or another name. Use an existing branch only on a named human's word, and name that word in the `decision` note. Write `model: integration-branch`, `flow: local-main`, `merger: agent`, `target` and `pr_base`. Never write `push_main: true` here, because the model itself is the permission to push.

   **The suggested branch and the keys.** The paragraph on `<target>` under Workflow 05 step 7 says how to find the repository's default branch. Look for the default branch itself here, also when a `main` exists in this clone or on the remote. When this clone lacks that branch, make it as that step says for a missing `<target>` in case (1), before you write it as `target`. That holds also when the step itself finds a `main`. Without an answer there, suggest `main` when `git show-ref --verify --quiet refs/heads/main` exits `0`. Else ask the human for the name. When the suggestion breaks the `target` rule in `factory.config.md`, tell the human. Then ask the human for a branch name that meets the rule. The same rule holds for `pr_base`. Neither of the two names starts with the other one and a slash, because git cannot hold both. `model` fills no key in, so write every key named here. When the human asks for a mix that no model covers, set each `delivery` key in turn as the human says, and leave `model` out.

   **A repository with no commit yet.** `git rev-list --all --max-count=1` prints nothing there, and no branch exists. Suggest the name that `git symbolic-ref --short HEAD` prints, because the first commit goes onto that branch. The rule of Workflow 05 never takes a checked-out branch, because that can be a ticket's. Here no ticket exists yet, and a human confirms the name. A name that starts with `grugops/` is no suggestion, so ask the human for one. Your own commits go onto a working branch, and they never make the confirmed branch. So after answer 1 or 2, after a mix that no model covers, and without an answer, give the human two commands. The human runs them before your first commit. They are `git switch -c <name>` and `git commit --allow-empty -m "chore: first commit"`. Without an answer you write no setting, so suggest `main` there. Workflow 05 step 7 finds that name without a setting. When the human picks another name, write it as `target` on that human's word. When nobody runs the two commands, go on with the setup, and say that the first ticket stops. Workflow 05 step 7 then names the way out. After an answer, write the setting once `git show-ref --verify --quiet refs/heads/<name>` exits `0`. After answer 3, the setup order below makes the branch on the host.

   **The setup order after answer 3: first the host.** No ticket lands before the end of this order. The base branch exists on the host first: `git ls-remote --exit-code --heads <remote> refs/heads/<pr_base>` exits `0`. On exit `2` a human creates the branch, because an agent never pushes to `<pr_base>`. In a repository with no commit yet, commit the artifacts so far, per `## Commit`. Then give the human the command `git push <remote> <commit>:refs/heads/<pr_base>`. `<commit>` is the one your branch was cut from, or the first commit of your branch when it was cut from none. Next the human sets up the protection of `<pr_base>` on the host. Run `node tools/grugops/host-protection.js --pr-base <pr_base>`. Go on only when it prints a line that starts `integration-base <pr_base>: met`, and when its `repository` line names the repository of `<remote>`. Otherwise tell the human what the lines name, and push nothing.

   **Then the configuration.** Fetch the base with the command of Workflow 05 step 7. Choose a working branch that holds nothing the base does not need. The bootstrap's own branch is right when it was cut from the base. `git merge-base --is-ancestor refs/remotes/<remote>/<pr_base> <branch>` then exits `0`, and `git log --oneline refs/remotes/<remote>/<pr_base>..<branch>` prints only commits of this bootstrap. Otherwise cut a new one with `git switch --no-track -c grugops/<workflow>-<id> refs/remotes/<remote>/<pr_base>`. Keep the bootstrap's own branch then. Name its other commits to the human, and do not carry them into this pull request. They wait on that branch until the human says how they come over. Never use a branch that was cut from an existing `develop`. Before the commit, the human re-runs the installer on this branch. Commit the whole configuration file and its note there. Commit each file the installer changed with them, such as `.claude/settings.json` and `.grugops/install.json`. `git status --porcelain` names these files. No ticket lands the ask rules later, so they belong in this pull request. Push it with `git push <remote> <branch>:refs/heads/<branch>`. The full name matters, because a branch cut from the base may track the base, and a plain push would go there. Open a pull request from that branch into `<pr_base>`. A human merges it.

   **Last the integration branch.** After that merge, follow `## Setup` of `agent-factory/workflows/21-integration-branch.md`. It checks the host again and cuts the branch from the fetched base. It brings an existing one, such as a `develop` without this configuration, in step with the base. A later change to this model, or under it, takes the same way, `<pr_base>` first. The same section says how `target` follows.

## Board moves
On `memory-bank/plans/board.md`, seed the board with its columns and per-column WIP limits. BA/PM owns the `Backlog -> Ready` exit for the first epics. The System Analyst owns the `In Analysis` exit and Architect/Design owns the `In Design` exit as the first tickets walk the early columns.

## Trace updates
BA/PM publishes each first ticket's epic and feature ids as refs on a note per Workflow 16. Architect/Design publishes the ADR ids the same way. Each note names the ticket identifier among its refs. The next trace render turns those refs into each ticket's trace file and index line. Every first ticket then traces back to a product epic and an architecture decision.

## Metrics emitted
None beyond seeding. The board and metrics counters start empty; `memory-bank/plans/metrics.md` records `Throughput` and `Lead time` once real work begins.

## Stop conditions
- The idea is too vague to map — stop and request the missing clarity from the requester. Do not invent the user, the pain, or the value.
- An upstream stack decision conflicts with a floor — BA/PM files the request at step 6, per Workflow 20. Then stop for a named human before step 7.

## Done condition
The root `AGENTS.md`, the memory-bank, `memory-bank/greenfield-plan.md` and the first tickets all exist. The product, system and architecture work is recorded as typed notes in the shared verified context per Workflow 16. `memory-bank/plans/board.md` is seeded and `.grugops/factory.config.json` is present. No stack item is `UNKNOWN - verify` unless a filed build request names it. The `AGENTS.md` command slots remain `UNKNOWN - verify` until verified per-project.

## Commit
Commit the artifacts this workflow wrote per `agent-factory/_commit-convention.md` — branch guard first (never a protected branch; switch to `grugops/bootstrap-greenfield-<id>`), then `type(scope): summary`. The artifacts are the seeded board, the first tickets, the context notes recorded per Workflow 16, the memory-bank and the rendered trace files. This workflow never merges and never deploys.
