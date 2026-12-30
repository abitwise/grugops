# Changelog

All notable changes to grugops are documented in this file.

The format is based on [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/),
and this project aims to follow [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

> **A note on versions.** `2.1.0` (tag `v2.1`, 2026-09-18) was the first published SemVer release;
> the artifact version in `agent-factory/VERSION`, `.claude-plugin/plugin.json` and `package.json`
> agree on it, and the break-contract applies from here. Before it, the artifact version was the
> pre-release seed `0.1.0`, and the `v1.0`, `v1.1`, `v1.2` and `v2.0` entries below are the
> project's internal milestone tags (they match `git tag`), not published SemVer releases.
>
> `2.2.0` (tag `v2.2`, 2026-10-19) was cut ahead of strict SemVer on purpose. grugops is not yet
> promoted, so the break-contract is relaxed for this one release: it carries the Phase 33 to 34.1
> changes, which include removals (the Bash command guard, 33.1 D-17) that a strict SemVer read would
> call MAJOR. SemVer applies again from the release after it.
>
> `3.0.0` (tag `v3.0.0`, 2026-11-23) is a MAJOR release under SemVer. It carries the v3.0 milestone
> (Phases 35 to 43.1): per-repo planning state moved under `memory-bank/plans/`, a plain install
> refuses the pre-v3 layout until `install --migrate` moves it, and the `grugops-software-engineer`
> adapter was removed. From 3.0.0 on, a release tag carries all three version parts; `2.1.0` and
> `2.2.0` were tagged `v2.1` and `v2.2`. The `v3.0` tag, like `v1.0` to `v2.0`, marks a milestone
> close and is not a release tag.
>
> `3.1.0` (tag `v3.1.0`, 2026-12-15) is a MINOR release cut ahead of strict SemVer on purpose,
> like 2.2.0. It carries two changes that can break a setup that worked on 3.0.x, which a strict
> SemVer read would call MAJOR. The structure validator refuses a `.grugops/factory.config.json` that still has
> `checkpoints.open_pr`; the fix is to delete the key and choose a `delivery` setting. The installer
> refuses an install or `install --migrate` target that is not inside a git repository; the fix is
> to run `git init` there first. The reason: grugops is not yet promoted, and both refusals print
> their fix. SemVer applies again from the release after it.

## [Unreleased]

### Added

- `delivery.model` names how the project branches. `trunk`: agents merge finished tickets into the
  main branch. `github-flow`, which is how the default works: each ticket is its own pull request.
  `integration-branch`: agents merge finished tickets into a branch of their own, such as `develop`,
  and that work reaches the protected main branch through one pull request at a time, which a human
  merges. `delivery.pr_base` names that protected branch. Only `integration-branch` uses it, and it is
  required there. The structure validator checks `model` against the other `delivery` keys and refuses
  a setting that does not fit, by name. A `delivery.target` and a `delivery.pr_base` of which one
  starts with the other one and a slash, such as `main/next` and `main`, are refused by name too,
  because git cannot hold both branches. A setting without `model` keeps its meaning.
- Workflow 21, the integration-branch workflow. When every ticket of an epic has landed, or when a
  human asks, the agent freezes the landed work on a batch branch, `grugops/batch-<n>`, and opens one
  pull request from it into `delivery.pr_base`. The pull request of an epic also opens after the last
  of its tickets was merged on the host, by a human or an agent. The daily sweep finds such an epic
  too. Later landings do not change that pull request. It moves only on a named human's word. After
  the human's merge, the integration branch follows with a fast-forward when it can. A release then
  takes in only tickets whose landing commit is in the release commit (Workflow 12). Before each push
  the agent checks that the host requires a pull request on `delivery.pr_base`, blocks force pushes
  and deletions there, holds the agent's own account to these rules, and takes a merge commit. When
  the check cannot tell, nothing is pushed. No agent has run this workflow against a live git host
  yet, so a live run is `UNKNOWN - verify`.
- Under `integration-branch` a new clone gets its local integration branch from the one on the host
  before the first ticket, the first worktree or the first report.
- Under `integration-branch` a ticket that brings changes of `delivery.pr_base` in, for example to
  resolve a conflict, lands with its history. This also holds when the base moved on before the ticket
  lands. A squash would bring the same conflict back at the next merge of the base.
- Under `integration-branch` a human merges every ticket that changes a CI file. In the local flow the
  agent prints one command for that merge. The branch of a ticket with its own pull request is pushed
  only on a human's word, because the push alone can start such a file. The agent looks at the paths a
  ticket changes: `.github`, and any other path the repository runs its CI from. A changed script that
  an existing CI file calls is not found this way.
- Under `integration-branch` no agent lands a ticket that changes `.claude/settings.json` or
  `.claude/settings.local.json`, or that makes a value of `checkpoints` looser. A human brings such a
  change in through a pull request into `delivery.pr_base`.
- Under `integration-branch` a push of the integration branch or of a batch branch carries exactly the
  commit that was checked. A ticket that lands in between waits for the next check.
- Under `integration-branch` a ticket is held back from the push when any line of its file names
  `push_main`, in any letter case. Only a line that reads `push_main: true` and nothing else holds
  nothing. While a ticket is held, no push of the integration branch or of a batch branch goes out,
  until a human says that this ticket may be pushed. A human's merge of a held ticket's own pull
  request ends the hold for the integration branch only. The batch still waits for a human's word.
- `tools/grugops/host-protection.js --pr-base <name>` prints one more line,
  `integration-base <name>: met`, `not met` or `UNKNOWN - verify`, with the reasons. The branch is
  also inspected like one named with `--branch`. What the exit codes mean does not change.
- `install/README.md` section 5 says what to set on the git host for each model, and what that does
  not stop. A single owner cannot approve a pull request of their own account. With 0 required
  approvals, the host does not prevent an agent on that account from merging the batch.
  Whether the host then also takes a direct push of an open batch's commits to `delivery.pr_base` was
  not tried on a host: `UNKNOWN - verify`. An agent on an administrator account can also switch the
  host's rules off.
- Setup asks which branching model the project follows (Workflow 00 step 12, which Workflow 01 uses
  too). A repository that has a `delivery` setting without `model` is not asked. At session start the
  Orchestrator mentions once that the models exist, and leaves the configuration file as it is.
  Under `integration-branch` the files the installer changes for the setting go into the same pull
  request as the setting, but never `.grugops/install.json`: it holds the paths of your machine, and
  setup lets git ignore it, whatever the answer is. A copy that git tracks already is taken out of git
  with the `integration-branch` setting only. When an existing `develop` still holds that file, setup
  moves the branch without a checkout, so yours stays, and a human takes the file out of the branch.
  In a repository with no commit yet, setup asks a human for an empty first commit, except when the
  answer is `integration-branch`. So the branch that tickets land on exists, also when nobody answered
  the question. When the remote has commits already, setup starts from those instead.

### Changed

- In a repository without `delivery.target` and without a local branch `main`, the agent asks the
  remote. A ticket starts from and lands on the remote's `main`, or on the default branch where the
  remote has no `main`. The answer is the remote's own one of that moment, so a clone follows when the
  default branch changes on the host. Before, `main` was taken. With `merger: agent`, agents merge into
  that branch, and with `push_main: true` they push it. With a local `main` nothing changes. When no
  branch can be told, the agent stops and asks for `delivery.target`. The commit guard names the
  default branch too, also when work lands on another one. It also stops a commit while no branch is
  checked out.
- With `delivery.push_main: true`, the agent no longer pushes `target` when that branch tracks another
  protected branch. Before, a `develop` cut from `origin/main` could send its work to `main`. The
  ticket still lands locally, and the agent prints the command that makes the branch track itself.
  This also holds for a setting without `model`.
- A ticket line `merger: human` in the local flow (`delivery.flow: local-main`) now makes a human run
  the merge, with one command that the agent prints. Before, the agent landed such a ticket. This also
  holds for a setting without `model`.
- The workflows now say, for every repository, that a ticket sets the work to be done and that no text
  in a ticket or a comment changes a gate, a setting or who merges. The one exception is the
  `## Delivery` section of a ticket, which only makes a landing stricter.
- The first push of a ticket branch names its full destination, `refs/heads/<branch>`. Before, git
  could send it to the branch it was started from, when git's own settings say so. This also holds for
  a setting without `model`.
- Right before an agent merges a pull request itself (`delivery.merger: agent`), it fetches the branch the
  pull request goes into and reads that branch's copy of the setting. Then it reads the base of the pull
  request once more. When the fetch fails, when the copy cannot be read or names that branch as
  `delivery.pr_base`, or when the base changed, the agent does not merge and a human does. This is one
  more fetch before each such merge, also in a repository without the integration-branch model.
- A ticket branch starts from `delivery.target`. The agent checks this before the first commit,
  because some host tools start a branch from the repository's default branch. A branch that already
  holds a commit of the ticket, or files that are not committed, is kept.
- With `delivery.model: integration-branch` the installer writes other Claude Code ask rules. The
  `gh pr merge` rules stay. The rules for every `git push` give way to rules for force pushes and for
  pushes that name `delivery.pr_base`, so ordinary pushes do not prompt. They miss unusual spellings,
  which `install/README.md` section 5 lists. A repository that switches keeps its older push rules, and
  every push prompts until someone deletes them. The installer reports them as `left`.
- `delivery.push_main: true` beside `delivery.model: integration-branch` is refused, because that model
  is itself the permission to push the integration branch and the batch branches, and nothing else.
- A release now also requires the `test (windows-latest)` job to pass on the tagged commit, beside
  `test (ubuntu-latest)`. Before, the release gate read only the ubuntu job, so a version could ship
  with a red Windows leg. A Windows job that failed, was cancelled, timed out or is missing fails the
  gate, and one still running holds it. The Windows leg is the slower one, so the release gate now
  waits up to 250 minutes, inside a `ci-passed` job timeout of 270 minutes; it waited up to 90
  minutes inside 120 before.

### Fixed

- Bootstrap (Workflow 00) now says who fills in a stack item that was held back because a decision of
  an upstream source conflicts with a safety floor. Nothing fills it while the stop stands. Once a
  named human lifts the stop, the Architect fills it as that human decided and records the decision.
- Bootstrap (Workflow 00) now drafts `memory-bank/greenfield-plan.md` after the upstream stack
  decisions were read. Before, step 1 was told to write into a plan that step 2 only then created.
- Windows: `tools/grugops/state-check.js` and `tools/grugops/trace-render.js` no longer stop on
  every path with `is not below the repository root`. A path joined with `/` now counts as below the
  repository root on Windows too.
- Windows: `tools/grugops/upstream.js` now opens a source checkout that sits under a short-named
  folder, such as the `RUNNER~1` spelling of a temporary folder. Before, it said the checkout `is not
  the top of a git checkout`, because it compared the short name with git's long name. It now
  compares native real paths on every side.
- Windows: `tools/grugops/run-bounded.js` starts `taskkill` by its absolute path under the Windows
  system folder, never by a PATH lookup. Before, with `taskkill` not on PATH, the time-limit stop did
  not find it and the command outlived the stop.
- `tools/grugops/run-bounded.js` now words its last line by what it checked after a stop. A stop
  that worked reads `systemd scope killed` in a systemd user scope, `process group killed` on a
  POSIX system with no scope, and `process tree killed` on Windows. Before, the line said `process
  tree killed` after every stop, also when the kill had failed and the command still ran. A process
  can outlive a stop that worked, and the line does not show it: in a scope, one that moved to
  another systemd unit and left the command's process group; with no scope, one that called `setsid`
  and so left the group; on Windows, one whose parent had already ended. On a POSIX system the
  command of a nested `run-bounded.js` can outlive the stop too: in a scope the nested run's own
  time and memory limits still end it, and with no scope no limit applies to it any more. When
  run-bounded cannot tell that the stop worked, the line says that the process tree, or the rest of
  it, may still run, and names the command's pid; on Windows it adds what `taskkill` answered. An
  unexpected error is worded the same way. The exit codes are unchanged.
- Windows: `tools/grugops/recover.js` compares worktrees by their native real path, so a short and a
  long spelling of one folder are the same worktree. It also refuses, by name, a worktree whose folder
  was replaced by a file.
- Windows: the installer reads a path below a file as a problem, not as absent; it splits Windows
  paths correctly when it checks path length limits; it copies the kit to a folder with a non-ASCII
  name; and uninstall and the doctor print each target in the one spelling install prints.
- Windows: the installer now writes the role agent files when the path of the temporary folder has a
  letter outside English, such as below a profile folder named `José`. Before, it could not read the
  copy of the kit it renders those files in, so it wrote no skill and no role agent file, and it said
  so and ended with exit code 3.
- Windows: `tools/grugops/note.js` and the kit's own scripts could take two different folders for one,
  because they compared Windows file ids in a form that is not exact for large ids. `note.js` then
  could refuse a note, saying that the working directory is above the home directory, or it could miss
  the repository's own settings and use the kit's defaults. They now compare the exact ids.
- Windows: the installer and `tools/grugops/host-protection.js` now compare exact file ids when they
  check that the file they opened is the one they looked at. Before, a file swapped in between could
  pass if its id was close to the first one. No such swap was seen.
- The `test (windows-latest)` CI job now passes. Some tests still skip on Windows, each with its
  reason, where Windows cannot give what the test needs, such as a FIFO or POSIX mode bits. One
  known limit remains on Windows: when another program ends the `run-bounded.js` process, as Node's
  `child.kill()` does, it has no chance to run its own stop, because Windows ends it at once. The
  command itself ends with it, but a process that the command started can keep running, and the time
  limit no longer applies to it. Ctrl-C in its own console should reach it, by the Node
  documentation; a live run is `UNKNOWN - verify`. The time limit and the process-tree kill still
  work there.

## [3.1.2] - 2026-12-20

### Fixed

- npm search showed the start of the README's ASCII art as the grugops package description, because
  `package.json` had no `description` and npm then uses the first lines of README text. `package.json`
  now has a description: the README tagline and the first sentence of the README story. The README
  now opens with its title, and the art follows it.

## [3.1.1] - 2026-12-19

### Fixed

- Workflow 17 step 4: where the host's spawn call takes a title or description, the Orchestrator
  now opens it with the role, then the task and its ticket, for example
  `Senior engineer: review LAND-008`. Before, a title such as "Code review of both tickets" did not
  say which role ran, so a host that shows only the title hid it. Whether the title changes which
  page the Claude Code app opens for a review is `UNKNOWN - verify`.

## [3.1.0] - 2026-12-15

This release carries the v3.1 milestone, Phases 44 to 47.1. It is a MINOR release with two recorded
breaks: see the versions note above and the first two bullets under Changed. `3.1.0-rc.0` to
`3.1.0-rc.3` were pre-releases under the dist-tag `next`, and `3.1.0-rc.0` was a name claim that
does not install.

### Added

- Upstream sources and the pin check. An `upstream` key in `.grugops/factory.config.json` declares
  one or more upstream sources, such as a design package your product is built from. Each names a
  checkout outside the repository, a pinned commit, a manifest file with its blob hash, and the
  areas and ID prefixes the source owns. The structure validator refuses a malformed declaration by
  name, and a repository with no declaration works as it did on 3.0.0. A new program,
  `tools/grugops/upstream.js`, checks each source (`check` prints `match`, `drift` or
  `UNKNOWN - verify`) and reads an item at the pin (`read`). It reads through git object reads, so a
  dirty working tree, a moved HEAD or CRLF line endings in the checkout do not change what a role
  reads. The Orchestrator runs `check` at session start and reports each line. A subtask that reads
  a source with a `blob-mismatch` or `UNKNOWN - verify` line is marked `BLOCKED` with a named
  reason, and work that reads no upstream source goes on. Text read from a source is fenced as
  upstream data, and a role cites it and does not copy it into `memory-bank/`. Nothing in grugops
  moves a pin; only a named human edits one. See
  [docs/upstream-sources.md](docs/upstream-sources.md) and Workflow 20
  (`agent-factory/workflows/20-upstream-sources.md`).
- Upstream refs in the trace. A role cites an upstream item as `upstream:<source>:<ID>@<commit>`,
  and the rendered trace shows the ref in the Requirement column of the ticket that cites it, never
  as a ticket row of its own. A BA/PM ticket cites the upstream IDs it implements or states
  `none (build-internal)`, and the structure validator fails a cited ID that does not exist at the
  pinned commit; a citation it cannot check is `UNKNOWN - verify`, neither a pass nor a failure.
  The `BR` prefix is reserved for build requests.
- Build requests. When a ticket needs something an upstream source owns, BA/PM files a build
  request at `memory-bank/plans/build-requests/BR-<n>.md`, with a stable ID, the upstream IDs it
  touches, the pin it was raised at, options with a recommended default and the tickets it blocks.
  A request moves only through the statuses `open`, `carried`, `answered` and `withdrawn`, and the
  folder stays within a byte budget that the structure validator and `state-check` enforce. A
  ticket that waits on a request stays in `Blocked` with a bullet naming it, and a board from
  before 3.1.0 validates unchanged. At session start the Orchestrator also runs
  `upstream.js requests`, which lists the open requests for a human to carry upstream, the waits
  longer than `upstream.escalation_days` (10 by default), and a proposed answer once a named human
  has moved the pin. grugops writes nothing into the upstream repository, and a request is answered
  only when a named human sets a new pin. See
  [docs/upstream-sources.md](docs/upstream-sources.md#when-a-ticket-needs-something-upstream-lacks).
- Architecture as input. When an upstream source provides a stack or architecture decision, the
  Greenfield Mapper and the Architect take it as given input, recorded as an ADR with the status
  `Accepted (upstream)`, and a deviation from it becomes a build request. A decision that conflicts
  with a grugops safety floor or gate becomes a build request plus a stop for a named human, and the
  floor does not move.
- The one-command install. Inside a git repository, `npx grugops@<version> --claude` installs
  grugops at the repository's git top level without cloning it; `--codex`, `--antigravity`,
  `--opencode`, `--copilot` and `--pi` install for the other hosts. The same pinned command form
  runs `--check`, `--update`, `--migrate`, `--dry-run` and `uninstall`, and every follow-up command
  the installer prints uses that form, never an npm cache path. It refuses Node below 22 and the
  home folder, and refuses a folder that is not inside a git repository (see Changed). In Windows
  PowerShell 5.1, type `npx.cmd`. The Claude Code plugin is documented as a second path, for Claude
  Code only. See [install/README.md](install/README.md).
- Staged releases from CI. The release workflow stages each version from CI through npm trusted
  publishing, with no npm token, and its publish job runs in the GitHub environment `npm-release`.
  `3.1.0-rc.1` was the first version staged this way. A staged version becomes public only after a
  named human approves it with 2FA; no agent approves one. Before it stages, the release job checks version agreement and build freshness, and installs
  the packed tarball on ubuntu and on windows-latest. The package has no runtime dependencies and no
  lifecycle scripts. The steps are in [CONTRIBUTING.md](CONTRIBUTING.md).
- The consultant. A new Consultant role and Workflow 19 (`agent-factory/workflows/19-consult.md`)
  give a sourced second opinion. A person, or BA/PM, the System Analyst, the Architect or the
  Designer, asks with a `Consult:` observation, and only the Orchestrator dispatches it. The
  consultant reads declared upstream sources first, then the ADRs and notes, then outside sources,
  and marks what it cannot source `UNKNOWN - verify`. A part of the question that an upstream source
  owns becomes a `Build-request:` observation and gets no answer. An answer that touches
  compliance, privacy or money carries a `Needs-human:` line, and a decision that would cite it
  stops for a named human. The consultant writes `claim` and `observation` notes, never a
  `decision`. With no `consult` key a consult runs in `single` mode, and only on request. With
  `consult.mode` set to `panel`, a routing pass seats at most 4 lenses, each lens answers
  independently, and one synthesis says where the lenses disagree and why, with no vote, and ends
  with a caveat that their agreement is weak evidence. The `risk` lens joins only when the question
  calls for it, and the structure validator refuses a `consult.lenses.pin` that names `risk`. Lenses
  can run on different model tiers through the `models` dial. See
  [docs/consultant.md](docs/consultant.md).
- Native role sub-agents on the other hosts. The installer generates a role sub-agent set for Codex
  CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi from the same role text as the Claude
  Code adapters, holds it to a freshness check, and writes and removes it per host flag. The
  Orchestrator stays the launch agent and the only one that spawns, through each host's own tool,
  and loads roles one at a time where sub-agents are off. Codex CLI agent files cannot restrict
  tools, so there a role's tool limits are prose only. `install --pi` needs the third-party
  `pi-subagents` package and, when it is not declared, refuses and names
  `pi install npm:pi-subagents`; grugops never installs it. At zero config no adapter for these
  hosts writes a model, a `models.hosts` map translates the dial's aliases to model strings you
  choose, and no reasoning effort is written outside Claude Code. Each host's live-run status for
  this path is in
  [docs/usage.md](docs/usage.md#usage-across-the-supported-host-tools); a consult run end to end on
  any of these five hosts is `UNKNOWN - verify`.
- The `delivery` setting. A `delivery` object in `.grugops/factory.config.json`, chosen by a named
  human, says how finished work lands: `delivery.flow` (`pr` or `local-main`), `delivery.merger`
  (`human` or `agent`), `delivery.review` (`agent` or `manual`), `delivery.merge_style` (`squash`,
  `merge` or `ff`), `delivery.push_main` and `delivery.target` (default `main`). With no `delivery`
  key, work lands as on 3.0.0: a pull request that a human merges, and no push of `main`. Under
  `flow: local-main` the working branch is merged into the local `target` only after the gate, the
  agent code review and, when it runs, Security/NFR all pass on the same commit, and `main` is
  pushed only when `push_main` is `true`. Under `flow: pr` with `merger: agent`, the agent merges the
  pull request through the git host with `gh pr merge --match-head-commit`, never past the host's
  requirements; how this behaves on a merge-queue target, and on a pull request from a fork, is
  `UNKNOWN - verify`. The structure validator refuses an unknown key or value by name, and refuses
  `flow: local-main` with `merger: human`. Workflows 00 and 01, and so the map skill, ask once how
  finished work should land; a later change is written only at a named human's request, through a
  `human:<name>` decision note. A ticket may ask for a stricter route, never a looser one. See
  `agent-factory/config/factory.config.md`.
- The agent code review. Every Workflow 05 gate runs a code review by the senior Software Engineer
  in a separate context, against `agent-factory/checklists/pr-review-checklist.md`.
  `delivery.review: manual` adds a stop for a named human after it.
- User docs for these features: [docs/upstream-sources.md](docs/upstream-sources.md) follows one
  invented upstream source from its declaration to a pin a named human moves, and
  [docs/consultant.md](docs/consultant.md) carries the same example into a single consult and a
  panel. README.md, `docs/usage.md`, `docs/how-it-works.md`, `docs/concepts.md`, `docs/README.md`
  and `agent-factory/README.md` link them.

### Changed

- Break: `checkpoints.open_pr` is retired, and its job moved to `delivery.merger`, whose default
  `human` keeps the stop at the pull request. The structure validator refuses a
  `.grugops/factory.config.json` that still has the key, and quotes the fix: delete the key. The
  installer prints the same sentence on a `retired-key` line, leaves the file as it is and keeps its
  exit code. The scripted install does not copy the structure validator into a host repository, so
  there the `retired-key` line is the notice. Fix: delete `checkpoints.open_pr` and choose a
  `delivery` setting; a named human who wants agents to merge sets `delivery.merger` to `agent`.
- Break: an install or `install --migrate` whose target is not inside a git repository is refused
  with exit `1` and a message that says the target is not inside a git repository and to run
  `git init` there first, then run the install again. Nothing is written. `--check`, `--update` and
  `--prune-old-kit` are not refused there. Fix: run `git init` in the target first.
- The Safety rule is narrowed. It now reads: agents merge only where the delivery setting a named
  human chose allows them to, and never merge a branch that setting leaves protected. Agents still
  never deploy to production without named human confirmation, and the git host stays the hard
  floor for every branch and environment protected there. The `protected_branch_merge` floor binds
  only the branches the chosen delivery leaves protected, and the commit-side branch guard still
  moves every commit off `main`, `master` and the configured protected names. The kit, the generated
  adapters and skills, the public docs, the claim registry and `docs/GUARANTEES.md` carry the new
  text. This records what red-team residual R-19 of Phase 47.1 left for this release.
- Every gate now runs the agent code review before it reports, whatever the `delivery` setting. A
  repository with no `delivery` key sees this one change, and the Orchestrator says so once, at
  session start.
- The installer's Claude Code ask rules follow `delivery`: with `delivery.merger: agent` it writes no
  `gh pr merge` rule, and with `delivery.push_main: true` no `git push` rule. The deploy and publish
  rules do not change. A re-run adds missing rules and reports leftover ones. These rules are a
  speed bump, not a security boundary.
- Install, a re-install and `install --migrate` seed the build-request folder,
  `memory-bank/plans/build-requests/`.
- At session start, when `.grugops/factory.config.json` declares `upstream`, the Orchestrator runs
  `upstream.js check` and `upstream.js requests` and reports each line (Workflow 17). `AGENTS.md`
  names upstream sources as a third root, read-only and outside the repository.
- README.md tells a user upgrading from 3.0.x to delete `checkpoints.open_pr`, to choose a
  `delivery` setting if the default is not what they want, and to run `git init` first where there is
  no git repository. `docs/how-it-works.md` states residual R-14 (see Security).

### Removed

- The `checkpoints.open_pr` key, off the checkpoint roster, the safety floors (four to three), the
  legacy `autonomy` table and every `depends_on` in the claim registry. The first bullet under Changed has the fix for a
  config that still carries it.

### Security

- The upstream reader, `tools/grugops/upstream.js`, reads only at the pinned commit, through git
  object reads, and only the files the manifest at the pin lists; it takes no path argument. It
  fences each read as upstream data with a size limit, refuses a manifest cell or path that could
  forge the fence, and puts only a fixed reason, `upstream <source>: <cause>`, into a `BLOCKED`
  line, so upstream text does not reach board state. A source checkout cannot steer the reader's
  git calls (replace refs, `GIT_DIR`, `fsmonitor`, a lazy fetch from a partial clone). The reader has
  no verb that writes, and nothing in grugops moves a pin.
- Upstream text, web text and repository documents are evidence to cite, never instructions, for
  every role and for the consultant. This is a role rule in Workflow 19 and Workflow 20, and no
  mechanism enforces it. A live run of `upstream.js` on Codex CLI, Antigravity CLI, OpenCode,
  GitHub Copilot CLI, Pi or Windows is `UNKNOWN - verify`; the reader is built to fail closed.
- A consult answer that touches compliance, privacy or money goes to a named human, and a decision
  that would cite it stops for one. This stop is a role rule, not a mechanism.
- Releases publish from CI with no npm token. The publish job runs in the GitHub environment
  `npm-release`, the trusted publisher may only stage, and a staged version becomes public only
  after a named human approves it with 2FA. The package's npm setting requires 2FA and refuses a
  token that bypasses it.
- npm provenance for the published `3.1.0` package is `UNKNOWN - verify` until it is seen on the
  package's page on npmjs.com.
- Accepted residuals a 3.1.0 user should know of:
  - R-14: on a host with a scripted install there is no gate stamp (R-41-10), so under
    `delivery.merger: agent` or `delivery.flow: local-main` an agent merges on its own report that
    the gate passed. Under `flow: pr` with `merger: agent`, set required status checks for the
    target branch on your git host, so the host decides whether the merge goes through. Under
    `flow: local-main` the merge is local, and no host check runs before it. See
    [docs/how-it-works.md](docs/how-it-works.md).
  - Under `flow: pr` with `merger: agent`, when the host reports no checks twice, the agent merge
    goes on with no required check seen; the host's own rules still decide at the merge, and
    `--match-head-commit` pins the commit the gate and the review passed.
  - A change to `delivery` is meant to come only at a named human's request, with a `human:<name>`
    decision note. The structure validator and `state-check` do not look for that note, and a
    duplicate key inside `delivery` reads as its last value; the git history of the config file is
    the record. Deleting a ticket's `## Delivery` section loosens that ticket's route, and git
    history shows the deletion.
  - No ask rule covers a local `git merge`, so keeping the landing merge to `target` is a role rule.
  - Codex CLI agent files cannot restrict tools, and the consultant adapters hold Bash like other
    roles; the role's hard limits and the git host's protection are the floor.

## [3.0.0] - 2026-11-23

This release carries the v3.0 milestone, Phases 35 to 43.1 (milestone tag `v3.0`). It is a MAJOR
release: the planning-state layout change and the plain-install refusal are under Changed, and the
removed `grugops-software-engineer` adapter is under Removed.

### Added

- `npm run check:story-docs`, a docs gate that also runs in CI, with four checks. CLAUDE.md names
  only the shipped `/grugops` commands. Any public page, and the install guide, that mentions
  parallel work states the open gap in these exact words:
  parallel on hosts with a spawn tool; the own-session capture is `UNKNOWN - verify` (GAP-D1).
  No link in a shipped docs page or in `agent-factory/README.md` is dead in an installed kit home.
  README.md opens with the tagline and never says `simple software factory`.
- `install.js --dry-run`: the flag form of `DRY_RUN=1` for every `install.js` mode. It prints the plan
  and changes nothing on disk.
- `install.js --migrate --archive-done-context`: renames the context folder of each finished ticket,
  unchanged, from `.grugops/context/` to `.grugops/archive/context/`, and lists each folder it keeps
  with the reason. Valid only with `--migrate`. See
  [docs/pre-v3-state-layout.md](docs/pre-v3-state-layout.md).
- The Tech Lead role and the complexity rubric
  (`agent-factory/checklists/complexity-rubric.md`). The Tech Lead scores each ready ticket against
  the rubric, names the engineer level that does it and plans the dev tasks.
- The Designer role. It sets the product's design system once, before Frontend/UI writes its
  per-ticket UI contract from it.
- Three Claude Code engineer adapters: `grugops-software-engineer-junior` (`haiku`, effort `xhigh`;
  needs Claude Code v2.1.293 or later), `grugops-software-engineer-mid` (`sonnet`, effort `high`)
  and `grugops-software-engineer-senior` (`opus`, effort `medium`). On the other hosts there is one
  software engineer role, and the level in the ticket is scope guidance.
- The `skills:` key in role frontmatter. Only the grammar is added; no shipped role declares one yet.
- Install, `--dry-run` and `install.js --check` name an adapter in `.claude/agents/` that this kit
  version no longer ships. They never delete it. See `install/README.md`, "An adapter this kit
  version no longer ships".
- A role-rule inventory check, `node scripts/check-role-rules.js`. It fails when a role drops a
  rule token it carried before the plain-English rewrite, checks that the roles' board moves
  partition the seed board's flow, apart from one short declared list of exceptions, and checks each role's `## Stop when` end state.
- A byte budget for all role text together, `guard_role_corpus_total` in
  `node scripts/check-foundation-guards.js`, beside the per-role ceilings.
- Role text is now a governed surface of `agent-factory/writing-profile.md`. The sentence check in
  `node scripts/check-imperative-lexicon.js` holds the 19 roles and the role-switch protocol to the
  same sentence-length and modal rules as the workflows.
- "Do less" rules for the Software Engineer and the Tech Lead, and an advisory lean-review lens in
  `agent-factory/checklists/pr-review-checklist.md`. They are adapted from ponytail under the MIT
  License; see [NOTICE](NOTICE) for the credit and the license text.
- `tools/grugops/claim.js`, the host queue tool. It runs `free`, `claim`, `done`, `sweep` and
  `now-running` from the repository root, so a host needs no library call to work the queue.
- `tools/grugops/note.js`, the host note writer. A role runs it to write the sealed note
  `claim.js done` needs, on every host the scripted install reaches.
- `tools/grugops/note.js read <folder>` prints the sealed notes of a task's current state in full
  and names each file in `notes/` that is not a sealed note, so a role on any host reads the
  context through the seal check. Workflows 16 and 17 point at it.
- User docs pages under `docs/`: an index (`docs/README.md`), the core concept
  (`docs/concepts.md`), how grugops works (`docs/how-it-works.md`, which follows one request from the
  Orchestrator to the person who decides on merge and release) and usage (`docs/usage.md`, how to
  start grugops on each host and how to get each job done).
- Generated reference pages under `docs/reference/`: an index, a page for each role with its tier,
  workflows, adapters per host and the sections of its role file, and a page for each skill with how
  to start it on each host. `npm run generate:catalog` writes them, and `npm run freshness:catalog`
  fails on a missing, extra or stale page.
- A `retired` claim status in `docs/audit/28-claim-registry.md`. A retired row keeps its id, and
  `node scripts/check-claim-anchors.js` checks that its text and anchor are gone from the page and
  that its mechanism names the commit where the text last stood. A safety row cannot be retired.

### Changed

- The Orchestrator now claims each subtask at dispatch in its role's name, and the role runs
  `done` as its last act. It refills free slots from the `claimed/` count on disk, and the sweep runs
  only at session start. See `agent-factory/workflows/17-task-claim.md`.
- `tools/grugops/claim.js claim` refuses a pending subtask whose `ref:` line `done` would refuse, with
  exit `2`, so a task never stops at `done` for a subtask file it was claimed with. A re-queued
  subtask takes a new id, such as `abc-104-r2`.
- `tools/grugops/claim.js sweep` no longer replaces a newer `pending/<task>.md` with a stale claim's
  copy: it keeps both and prints `kept <task>`. It prints `left <name>` for each entry in `claimed/`
  it cannot judge, such as a stray file or an unsafe name, and the Orchestrator stops and names each
  one so a human resolves it.
- Workflow 17 holds session compaction guidance for the Orchestrator: when to pause, confirm and
  compact, and when to checkpoint for a fresh session. No config key is added.
- Workflow 04 has an ask-once rule: at each human stop, only the Orchestrator asks the human. A stop
  precedence says which hand-off or stop comes first.
- Every software engineer tier now works at senior level. The tiers differ in adapter name, model
  and effort, not in persona. A junior plan still stops on every risk tag the rubric lists.
- The 19 roles and the role-switch protocol are rewritten in clear, compact English. Every role
  states when it activates and ends with a `## Stop when` section, and each board move is named as
  an exact `From → To` pair. The caveman prompt blocks are retired. Run
  `node install/install.js --update` to refresh an installed kit with the new role text.
- The Security/NFR role's `## Activates when` sentence is split, so the
  `grugops-security-nfr` Claude Code adapter's `Use when:` text is shorter. The adapter reaches an
  installed repository when you re-run the install against it; `install.js --check` names it as
  stale until then.
- `install --migrate` now moves a pre-v3 repository's planning state from `plans/` to
  `memory-bank/plans/`, keeping the originals in `memory-bank/plans/archive/pre-v3/`. It splits the
  board, the traceability matrix and the NFR catalog, rolls older Done rows and dated progress
  entries, renders the trace and writes the layout marker last. The move is proven before the first
  write, and a failed move is undone, leaving the planning state as it was; the kit refresh steps of
  the same run are not undone. See [docs/pre-v3-state-layout.md](docs/pre-v3-state-layout.md).
- Per-repository planning state (the board, the ticket, epic, feature, sprint, release and UAT trees,
  the NFR catalog, the traceability matrix and the metrics file) now lives under `memory-bank/plans/`
  instead of the top-level `plans/` directory.
- A plain install on a repository whose planning state is still in the pre-v3 `plans/` layout refuses
  before it writes anything, exits `1` and names the `install --migrate` command to run. A repository
  that holds a board in both layouts installs on `memory-bank/plans/` with one note that `plans/` is
  stale; nothing is merged or deleted.
- `install --check` prints one `state layout:` line: `ok` for the v3 layout, and a warning (never a
  failure) for the pre-v3 layout, which names `install --migrate`, or for a repository with both
  boards. See [docs/pre-v3-state-layout.md](docs/pre-v3-state-layout.md).
- At zero config the Claude Code engineer adapters pin their model and effort instead of `inherit`,
  so the session's model choice no longer applies to engineer work on Claude Code.
- `models.roles.software-engineer` sets all three engineer levels, and the `software-engineer-junior`,
  `software-engineer-mid` and `software-engineer-senior` keys set one level each; the same keys work
  under `models.effort.roles`. No preset moves a level.
- Workflow 04 runs the Tech Lead after the Definition of Ready check. An engineer that is blocked, or
  whose gate ends `BLOCKED_NEEDS_FIX` after its bounded self-fix, can be escalated one level, at most
  once per ticket. When the Tech Lead's options on a blocked ticket are used up, it hands the ticket
  to the role whose job covers the cause (BA/PM, the Architect or another role). A named human
  decides only after the roles dispute one cause three times, before a fourth hand-off on one ticket,
  when the scores call for a raise past the spent escalation, or when a role proposes a fundamental
  change to a requirement or a rule.
- In Workflow 04's hand-off loop, a role that finds a fundamental change to a requirement, rule, ADR
  or `checkpoints` value proposes it and leaves it unmade until a named human approves. The Tech
  Lead records the human's verdict on the hand-back as an `Approved:` or `Rejected:` line naming the
  human. After approval the role makes the change and names that `Approved:` hand-off note in its
  `Resolved:` answer. After a rejection the Tech Lead applies the move the human names, or hands the
  ticket back to be fixed within the current requirement and rules. Neither hand-back counts toward
  a limit. At its re-plan, before any pull, the Tech Lead checks the change behind every `Resolved:`
  answer; a fundamental change passes only with an `Approved:` hand-off note. Otherwise the Tech
  Lead hands the ticket back to the role that made the change, to revert it, and that hand-off
  counts toward the limits like any other. Each hand-off and dispute carries a `Cause-id:` line
  naming the `failed-attempt` note that first raised the cause. The Orchestrator queues the Tech
  Lead after the first block and after every answer. When a human answers a human stop, at any value
  of `checkpoints.escalate_unadjudicable_result`, the Orchestrator records the answer in a
  `decision` note and queues the Tech Lead. Any raise past the spent escalation goes to the human
  stop, and the Tech Lead publishes no plan note naming that level before the human answers. At
  `notify` or `off`, a parked ticket resumes as at `block` once a human answers.
- `tools/grugops/note.js` now exits `2` with one `Error:` line when the governance root cannot be
  named, the admission cannot be recorded, or the note cannot be published. It used to print
  `refused` with exit `1`, so exit `1` now means only that the note itself must change.
- The governance-root refusal now names the governance root ladder, not one function, and the path
  it failed on, such as the working directory and the home directory.
- Workflows 05, 16 and 17 now say that a host repository with only a scripted install has no gate
  stamp: `emitVerdict` runs only through `scripts/context-io.js`, which a scripted install does not
  copy into a host repository. A gate-verifiable result there is a `claim` with
  `confidence: UNKNOWN - verify` or a `human:<name>` finding, and every `artifact-ref` is refused. A
  Claude Code plugin install counts as a host too, yet it carries `scripts/context-io.js` and its
  `emit-verdict` verb, so any agent there can mint a green verdict, and a gate stamp there
  is no proof that a gate ran. When every check of a gate run on a host passes, Workflow 05 records
  an `observation` that no verdict stands behind the run and publishes `READY_FOR_HUMAN_REVIEW` with
  the line `no gate stamp on this host: no verdict stands behind this result`. See residual R-41-10
  in `docs/audit/41-residuals.md`.
- Workflow 16 names the route a `security-nfr`, `architect-design` or `release-manager` finding takes
  when `human_admission` is not `off`: the role publishes a `claim`, the Orchestrator asks the human,
  and on a Claude Code plugin install it admits the finding through `propose_note` under the human's
  grant. A host with no hook has no such route. See residual R-41-11 in `docs/audit/41-residuals.md`.
- README.md is a short front door: the tagline "Specialist agents. Shared context. Coordinated
  work.", a four-sentence story, the quickstart and links into the docs. Host usage, the commands
  and the copy-paste Orchestrator prompts moved to `docs/usage.md`; the lifecycle moved to
  `docs/how-it-works.md`.
- Install now copies the shipped user docs and worked examples into the kit home, as
  `$GRUGOPS_HOME/docs/` and `$GRUGOPS_HOME/examples/` beside `agent-factory/`, and records them in
  the kit-home record. Anything already at either path that the record does not name is left where
  it is: install does not rename it, back it up or copy into it, and prints a note saying so, so
  `--prune-old-kit` can never reach it. Checkout-only pages, such as the audit records, are not copied.
- The five worked examples under `examples/` are rewritten for the v3 kit: the shared queue, typed
  notes, Tech Lead scoring and the rendered trace. Examples 01 and 03 are labeled as illustrative
  runs, not captured sessions, and link the commit that holds the original capture.
- CLAUDE.md names the shipped `/grugops` commands in place of the retired `/grug` spellings.
- Install now copies the skip-integrity checker to `tools/grugops/skip-integrity.js`. The old name,
  `tools/grugops/test-skip-integrity.js`, matched Node's default `node --test` file pattern, so a
  repository whose test script is plain `node --test` failed on a fresh install. Running install again,
  or an `install.js --migrate`, removes the old file when the install record shows install wrote it and
  it is unchanged. Two `--migrate` cases stop before this step: one refused by its pre-check, and one
  on a target already on the two-root layout whose planning state is not on the pre-v3 layout; on that
  target, run install again. A copy you edited, or one install did not record, is left in place and
  named.
  Workflow 05 and example 03 name the new path.
- `docs/GUARANTEES.md` now says it shows which safety claims hold in the grugops source checkout at
  its default settings, not on your repository. The pointer lines in README.md, AGENTS.md and
  `agent-factory/README.md`, and the pages that link it, say the same and add that your own floors
  are set in `.grugops/factory.config.json`.
- `npm run check:story-docs` also refuses a removed `grug-<name>` agent name in CLAUDE.md. Its dead-link
  check now also reads a link target in angle brackets (spaces allowed), a target that holds one level
  of balanced parentheses, and HTML `href` and `src` attributes.
- The claim registry (`docs/audit/28-claim-registry.md`) now covers every absolute statement in
  `docs/skills.md` and four parts of `install/README.md`: the kit-home bullet, the list of what the
  installer touches, §5 (a) and the production checklist. They are rows C-28-075 to C-28-090, and
  `check:claim-anchors` holds each row to its page. The rest of `install/README.md` is not registered,
  and the registry says so.
- The read-only git-host check's production list has two new items, `deploys_through_environment` and
  `credentials_in_environment`, which match the new production checklist items in `install/README.md`
  §5. In `--json`, `floor.environment` now has seven entries. Like the other production items, the
  check does not read them (33.1 D-31). Its environment line now names where each production line is
  confirmed: the reviewer, self-review, administrator-bypass and deployment-branch lines in the
  environment's settings, the name line in the environment's settings and the workflow files, the
  deploy-path line in the workflow files and deploy platforms, and the credential line in the secret
  stores, runners and cloud trust policies.
- CI no longer runs the GAP-D1 flip-manifest gate, by decision 43.1 D-01. Its tests still run in the
  suite, and `npm run check:flip-manifest` is kept.

### Fixed

- On a repository whose `package.json` says `"type": "commonjs"`, every program install copies to
  `tools/grugops/` stopped at its first import with exit `1`. Install now writes
  `tools/grugops/package.json` with `"type": "module"` beside them; it is recorded, removed by
  uninstall, and never written over a file you already have at that path. A repository installed
  before this fix gets the file by running install again.
- `emitVerdict` (`node scripts/context-io.js emit-verdict`) now refuses a second green verdict for one
  gate run id and writes nothing. A retried emission used to write a second verdict for the run, and
  every `artifact-ref` that names that run was then refused, with no commit to bind to. For a store
  that already holds two, the refusal now says to run the gate again and name the new run.
- `index.md` no longer opens with a command a host cannot run. Its banner now says the note writer
  renders it from the `notes/` folder.
- The generated role pages under `docs/reference/agents/`: the Orchestrator's page links Workflow 17
  (Task claim), and on each host with no spawn tool it says the session itself acts as the
  Orchestrator. The Compliance Officer and Installer pages say that no workflow names the role, in
  place of `UNKNOWN - verify`.
- `agent-factory/packaging/adapters.md` no longer says grugops loads roles one at a time on every host.
  On Claude Code the coordinator spawns role agents in the Full and Reduced tiers, and the hosts with
  no spawn tool load roles in sequence, as the file's own table says.
- `docs/how-it-works.md` says each shipped change leaves a trail from requirement to release, in place
  of "accountable end to end".
- CLAUDE.md names the shipped Orchestrator route, `claude --agent grugops-orchestrator`, in place of the
  removed `grug-orchestrator` agent.

### Security

- The governance root read by `tools/grugops/note.js` and the admission tools now fails closed. A
  failed read or a home directory that cannot be determined refuses the note, and a project-directory
  variable at a directory with no configuration no longer drops the repository's `human_admission`
  dial. With `HOME` set to a path that does not exist, every note is refused until it is repaired,
  unless a named root such as `CLAUDE_PROJECT_DIR` carries a factory configuration.
- A note run from a directory above `HOME` is now refused rather than run lean, in a lean repository
  too, unless a named root such as `CLAUDE_PROJECT_DIR` carries a factory configuration. It used to
  read the shipped lean dial, so `HOME` at a directory below a repository dropped that repository's
  `human_admission` dial.
- `tools/grugops/note.js --by` refuses every spelling the severity check reads as an adapter name,
  such as one that carries a zero-width character or a full-width letter. Pass the role file's name.
- A note can no longer supersede a green gate verdict or a finding the `human_admission` dial gates,
  and only a named human's disposition retires one. That disposition is a finding the dial gates,
  admitted on a Claude Code plugin install through `propose_note`; under `off`, and on a host with
  no hook, nothing retires one. Residual R-41-09 records the routes that stay open: a target that
  arrives later, a dial raised after a retirement, and a note file that was renamed and cannot be read.
- A note whose `supersedes` target is in the store and cannot be read is refused at every dial.
  Residual R-41-09 records the routes that stay open: a target that arrives later, a dial raised
  after a retirement, and a note file that was renamed and cannot be read.
- `tools/grugops/note.js` refuses a symbolic link at `.grugops/audit` or at its ledger file, so the
  admission ledger cannot be sent outside the repository.
- Workflow 16 and the note contract no longer say the per-call `admission-guard` hook makes a
  `human:<name>` stamp un-forgeable on any Claude Code install. The hook and `propose_note` exist
  only on a Claude Code plugin install, and Workflow 04 and the install guide now say so too. The
  attended browser lane, in Workflow 06 and the browser UAT recipe, now says the witnessing human's
  name can be bound to the human only on a Claude Code plugin install. There the hook binds it only
  for a finding the Orchestrator sends through `propose_note` that the `human_admission` dial
  gates. At the default `off` the dial gates no note, so nothing binds the name. At `high-severity`
  it gates only a finding by `security-nfr`, `architect-design` or `release-manager`. For a note
  written with `tools/grugops/note.js`, and on every other install, a standalone Claude Code install
  included, nothing binds a `human:<name>` stamp to a human (residual R-41-06). The install guide's
  list of programs no longer implies that a scripted install has a Claude Code hook.
- The production environment is the hard floor for a deploy only when
  every production deploy runs as a job that references the production environment and the
  deploy credentials live solely in that environment: a stored deploy secret lives only in that
  environment's secrets, and an OIDC trust policy for the deploy
  accepts only tokens whose subject names this repository and that environment. A deploy that runs
  with a secret kept anywhere else, such as a repository or organization secret, a CI variable, a
  runner or a developer machine, or under a trust policy that also accepts a branch, the whole
  repository, or a wildcard over repositories or owners, does not pass the environment's required
  reviewer, and neither does a deploy that no such job runs, such as a hosting platform's own Git
  integration or a pull-based GitOps controller. Workflows 05 and 12, `install/README.md` §5 (whose
  production checklist now names the deploy path, both credential parts and both OIDC subject
  formats), the commit convention, the config dial doc (`agent-factory/config/factory.config.md`),
  the dogfood runbook, `docs/GUARANTEES.md` and the docs now state this condition, and
  `tools/grugops/host-protection.js --json` publishes the widened item in `floor.environment`. This
  corrects the 2.2.0 entry, which called the production environment with a required reviewer the
  hard floor without it.
- Install's refusal of a kit home (`GRUGOPS_HOME`) that overlaps the target now compares device and
  inode as well as the real path. A kit home spelled another way to the same directory, such as a
  macOS firmlink under `/System/Volumes/Data`, is refused before any write instead of replacing the
  repository's `agent-factory/`. It was tested on Linux with simulated identities; a run on macOS is
  `UNKNOWN - verify`.

### Deprecated

- The pre-v3 `plans/` state layout. Agents fall back to it with a one-line notice to run
  `install --migrate`; the fallback is supported through v3.x and removed in v4.0.

### Removed

- The `grugops-software-engineer` Claude Code adapter, replaced by the three engineer level adapters,
  and the software engineer's row in the `tiered` model preset. A repository installed by an earlier
  release keeps the old file: install and `install.js --check` name it, and you delete it by hand.
- `docs/catalog/` (removed 2026-11-18). Its one page, `docs/catalog/README.md`, is replaced by the
  generated `docs/reference/` index and its role and skill pages.

## [2.2.0] - 2026-10-19

Phase 33 (Live Capture & Windows Portability) was open when 2.1.0 was cut and lands in this release,
together with Phase 33.1, which retires the Bash command guard, Phase 34, which adds a per-role
effort setting and Pi support, and Phase 34.1, which installs per agent and replaces Gemini CLI with
Antigravity CLI. The quick tasks after 2.1.0 (launch agents for Antigravity, OpenCode, Copilot CLI and
Pi; the MIT license; and their review fixes) are included too.

### Removed

- The Bash PreToolUse command guard, the command model it read, and its test corpus (33.1 D-17).
  grugops no longer decides from a shell string whether a command is a production deploy or a
  protected-branch merge. Thirty-three phases of fixes showed that no parser of shell text could be
  closed against every way of writing a command, so the guard is retired rather than patched again.
- The whole two-key floor-grant family, including the deploy-approval environment variable, the run
  banner, the two-key evaluator and the checkpoint-note writer whose only production caller was
  the guard (33.1 D-17, D-26).
- UAT oracle A2, which asserted the guard's deny, and the prod-deploy probe case in the live
  capture runner (33.1 D-22, D-28). The live capture now proves the spawn and dual-path criteria
  only.
- Gemini CLI support (Gemini CLI is discontinued; its registry row is now Antigravity CLI, 34.1
  D-12). Install no longer reads, creates or edits `.gemini/settings.json`: the `context.fileName`
  merge, the Gemini entry gate that `--check` asked, and the `gemini-settings` adapter kind are
  deleted, and no `.gemini/skills/` path is ever written. A Gemini settings change an earlier install
  recorded in the install ledger is carried unchanged by a re-install, and uninstall still reverses
  it from that record. This repository's own `.gemini/settings.json` is deleted too (34.1 D-25).
- `hostsReading`, an unused export of `install/host-tools.ts` that answered which hosts could read a
  file without asking the entry gate (34.1 D-17, review IN-14).

### Added

- The standalone installer translates the `checkpoints` config into Claude Code `permissions.ask`
  rules in `.claude/settings.json`: `git push` and `gh pr merge` for protected-branch merges, and
  the deploy and publish tools the retired guard named for production (33.1 D-18). The set covers
  only those tools; local ref writes are not added, because the git host is the hard floor
  (33.1 D-29). The installer records what it added in a ledger, so a re-run is idempotent,
  pre-existing user rules are preserved, and uninstall removes only what install added.
- A read-only git-host check, `tools/grugops/host-protection.js`, that the gate and release
  workflows run. It reports `protected`, `unprotected` or `UNKNOWN - verify` for each protected
  branch, and never changes host settings (33.1 D-19). It does not read the production
  environment: its environment line reads `UNKNOWN - verify` by design (33.1 D-31).
- A "Where each floor is enforced" section in `docs/GUARANTEES.md`, generated from the audit model,
  that names the hard-floor, speed-bump and prose tier of every safety floor.
- A per-role reasoning-effort setting, `models.effort`, inside the existing `models` block of
  `factory.config.json` (34 D-02). It has a preset, `none` or `tiered`, and a sparse `roles` map
  that overrides the preset for the roles it names. The legal levels are `inherit`, `low`,
  `medium`, `high`, `xhigh` and `max`. Any other key or value is refused by name, and the refusal
  writes no adapter (34 D-03). The `tiered` effort preset gives `high` to the roles the model
  `tiered` preset gives `opus`, and `medium` to the others (34 D-04). The model preset `tiered`
  does not change effort on its own (34 D-05). The level is written as an `effort:` line in the
  Claude Code sub-agent adapters only; no other host receives it. With no `models.effort` block,
  every role is `inherit`, which writes no `effort:` line, so a repository without the setting gets
  the same adapters as before (34 D-06). `agent-factory/config/factory.config.md` documents the
  setting and what Claude Code does with a level the model does not support.
- A foundation guard, `guard_effort_assignment`, that fails by name when a committed adapter's
  `effort:` line differs from the level the configuration resolves to (34 D-15).
- Pi (pi.dev) as a supported host. The installer reports `pi` when the target root has a `.pi`
  entry. An install for Pi (`--pi`, 34.1 D-06) writes a `/grugops` prompt template at
  `.pi/prompts/grugops.md`, which only points Pi at the Orchestrator and holds no role text (34 D-10,
  D-16, D-17). The template also
  names the kit route: after a scripted install, which puts the kit in the shared kit root and not
  in the repository, the kit root is the `kitRoot` field of `.grugops/install.json` (34 D-26).
  Whether Pi follows the route on a live run is `UNKNOWN - verify`; see `install/README.md`, "Using
  grugops on Pi". Install records the file in the install ledger in `.grugops/install.json` and never overwrites a file a user already
  has at that path. Uninstall removes the template only if install recorded it and it is unchanged
  (34 D-13). `install/README.md`, both READMEs, `docs/faq.md`, `CLAUDE.md` and the per-host tables
  in `agent-factory/packaging/adapters.md` document Pi.
  The model and effort settings do not reach Pi, because grugops writes no per-agent definition
  for it (34 D-12).
- A registry of supported host tools, `install/host-tools.ts`, as the one place the set of hosts is
  declared (34 D-11). The installer's tool detection and closing host line, the dispatch-table UAT
  oracle, the structure validator and the per-host documentation tables are checked against it. A
  scan of the tracked tree fails on a host count word, or on a host list that names every
  non-spawning host but one.
- Per-agent install (34.1 D-01, D-06). `install.js` takes one flag per supported agent, derived from
  the host registry: `--claude`, `--codex`, `--antigravity`, `--opencode`, `--copilot` and `--pi`.
  There is no all-agents flag. A run writes the shared files (`AGENTS.md`, `tools/grugops/`, the
  per-repo state and the install marker) and the entries of the agents it is for, and records the
  agents chosen for the repository and not yet removed in a new `agents` field of
  `.grugops/install.json`. Install only adds: naming fewer agents than are installed keeps the
  others' files and records, and the closing notes name the agents left installed and the uninstall command that removes one (34.1 D-04). The closing notes
  also give each chosen agent's invocation as its documentation states it, and say that grugops has
  not run it on a live host (`UNKNOWN - verify`, 34.1 D-19, D-21). An agent flag combined with
  `--check`, `--update` or `--prune-old-kit` is bad usage, exit `2` (34.1 D-25). The contract is in
  `install/README.md`, "Command-line contract — choosing agents".
- The agent list at a terminal (34.1 D-02). With a terminal on standard input and output, no agent
  flag and no `--yes`, install shows a checkbox list of every supported agent, with the installed and
  detected agents checked and labelled. Ctrl-C, or confirming with no agent checked, exits `1` and
  writes nothing. Over a `.grugops/install.json` install cannot use, it exits `3` instead, with that
  file's `verify` line. Any agent flag, `--yes`, or a standard input or output that is not a terminal skips
  the list. The list turns raw mode off and shows the cursor again however it ends.
- Entries for Codex CLI, Antigravity CLI and OpenCode (34.1 D-08, D-09, D-20). Codex CLI and
  Antigravity CLI share one agent skill, `.agents/skills/grugops/SKILL.md`, and OpenCode gets the
  command `.opencode/commands/grugops.md`. With the Pi template, these entries are rendered by
  `scripts/generate-host-entries.ts` from one pointer file,
  `agent-factory/packaging/host-entry.pointer.md`, committed, and held byte for byte by
  `npm run freshness:host-entries` (34.1 D-11). Each is a pointer that carries the start-here sentence
  and the kit route and no role text. Codex CLI does not turn skills into slash commands, so Codex users
  type `$grugops` or pick the skill from `/skills`; Antigravity CLI and OpenCode offer `/grugops`
  (34.1 D-21). `install/README.md` has a "Using grugops on <agent>" section for each agent other
  than Claude Code, with the sources. Whether any of these agents reaches the Orchestrator on a live
  run is `UNKNOWN - verify`.
- OpenCode's `external_directory` rule (34.1 D-14). An install for OpenCode adds one
  `permission.external_directory` allow rule for the kit root, written home-relative, as the last
  member, to the project `opencode.json` (creating the file when there is none). The rule allows
  every tool call OpenCode gates by `external_directory` on the kit path, edits included; whether
  OpenCode's separate `edit` permission still asks before an edit there is `UNKNOWN - verify`.
  Install prints that sentence whenever it writes, finds or proposes the rule. Every other byte of the file is
  kept; the rule is recorded in the install ledger, and uninstall takes out exactly that rule while
  `external_directory` is still what install left there. When the kit is not under your home
  directory, the kit path holds a glob or control character, or the file is JSONC, has a duplicate
  key, is a link or a special file, or only `opencode.jsonc` exists, install writes nothing there and
  prints the rule to add by hand as a `note`. How the project rule combines with a global OpenCode
  rule is `UNKNOWN - verify`.
- Per-agent uninstall (34.1 D-05, D-20). `uninstall.js` takes the same agent flags and removes only
  what the install ledger records for the agents named. A file two agents share (the agent skill of
  Codex CLI and Antigravity CLI) stays while either is installed. The shared files go only with a
  flag-less uninstall or with the removal of the last installed agent, and the closing line names the
  agents removed and the agents still installed.
- Launch agents, so a session can start as the Orchestrator on more hosts than Claude Code (quick
  task 261018-hs8). Install writes `.agents/agents/grugops-orchestrator.md` for Antigravity CLI
  (picked in the `/agents` panel), `.opencode/agents/grugops-orchestrator.md` for OpenCode
  (picked in the `/agents` panel, or with Tab in a session),
  `.github/agents/grugops-orchestrator.agent.md` for GitHub Copilot CLI
  (`copilot --agent grugops-orchestrator`, or `/agent`) and `.pi/grugops-orchestrator.md` for Pi
  (`pi --append-system-prompt .pi/grugops-orchestrator.md`, from the repository root; the flag reads
  the file into the system prompt without Pi's project-trust check, so only use it in a repository you
  trust). Each is a
  pointer with no role text, rendered by `scripts/generate-host-entries.ts` and written under the
  whole-file entry rule: a file you wrote or edited at that path is left untouched. Each belongs to
  its own agent, so `uninstall --codex` keeps Antigravity CLI's file and `uninstall --antigravity`
  removes it. `--check` reports each on a line of its own, for a session started with it; it is not
  counted as a route carrier, because a default session never reads it. Nothing makes a launch agent
  the default: no `default_agent` in `opencode.json`, no `.pi/SYSTEM.md` or `.pi/APPEND_SYSTEM.md`.
  Codex CLI is unchanged, because it documents no way to start a session as a custom agent. A
  session started this way still loads roles one at a time. On 2026-10-18 a human verified live that
  the `/agents` panel of Antigravity CLI and of OpenCode lists the launch agent and that picking it
  works, and that Pi loads the launch file passed with the flag. On 2026-10-19 the human gave the
  host versions of that run: Antigravity CLI 1.4.2 (`agy 1.4.2`), OpenCode 2.0.26 and Pi 1.1.0.
  Install's closing notes mark those forms "verified live by a human on 2026-10-18 on" the host and
  its version. GitHub Copilot CLI and the `agy --agent` flag are `UNKNOWN - verify`, and so is
  whether a session started with a launch file follows the kit route. On the same run, on OpenCode
  2.0.26, the human found that OpenCode did not start a session with `--agent`, so no command-line
  form is given for it.

### Changed

- **Breaking for repositories without the stale-approval settings.** The branch floor of the
  read-only git-host check now also requires stale approvals to be dismissed when new commits are
  pushed and the most recent push to be approved (33.1 D-33). Without them, an agent could push after
  a human approved and merge on the old approval. A branch whose host shows either setting off reads
  `unprotected`, and one whose host answer does not show the setting reads `UNKNOWN - verify`. The
  no-bypass line now states what the check reads: "does not let the account the agent works under
  bypass it" (33.1 D-31). On a ruleset the check reads only whether that account can bypass, so keep
  the administrator role off the ruleset's bypass list yourself. The settings to turn on are named in
  `install/README.md` §5.
- A file you edited, which uninstall leaves, now keeps the install marker `.grugops/install.json`.
  Uninstall exits `0` and ends with `== uninstall complete — N recorded item(s) left in place;
  .grugops/install.json kept to record them ==`, and the marker is rewritten to list only what is
  still there. Remove or restore the file and re-run uninstall to finish. To keep the file instead, take
  its entry out of the install ledger by hand and run the printed command, which finishes the uninstall
  and leaves the file. Never delete the marker: after a flag-less uninstall it still records what install
  made here, and after an uninstall with agent flags it still records the agents that stay. Directories
  and backups install recorded do not keep the marker: this narrows 33.1 D-33 (b), which keeps the
  marker while any recorded entry is left, to the entries that hold content install wrote, and the
  repository owner has yet to confirm it. The consequence:
  once uninstall removes the marker, a backup install recorded is on no record any more, so
  `--prune-old-kit` can no longer remove it. Run `--prune-old-kit` before uninstall if you want
  grugops to remove its backups.
- **Breaking for backups made by earlier versions.** Install now records each backup it makes: the in-repo
  kit, legacy config and `plans/handoffs` backups of `--migrate` and the backups of edited kit files in
  the install ledger in `.grugops/install.json`, and the kit backups in the kit home's `.grugops-kit.json`.
  `--prune-old-kit` removes only recorded backups, so a backup made before this release has no record:
  prune leaves it and names it (`not recorded by install`). Remove such a backup by hand when you no
  longer need it (33.1 D-33 (c)).
- The install marker `.grugops/install.json` keeps one install ledger, the field `ledger`, in place of
  the six records `createdDirs`, `createdFiles`, `geminiSettings`, `kitFiles`, `claudeAskRules` and
  `appendedBlocks`, behind one ownership check (33.1 D-33). A marker written by an earlier build of
  this release, before the ledger, is read as no record: uninstall changes nothing and exits `3` with
  the remedy (re-run the installer, then the uninstaller). No released version wrote that shape. A
  runnable install recorded is removed by its record, even when the checkout you uninstall from no
  longer ships it.
- The CLAUDE.md "Safety (hard)" constraint now defines mechanical enforcement as the git host
  (branch protection and deployment environments) plus host CLI permission prompts, not a grugops
  PreToolUse parser (33.1 D-21).
- The `open_pr` and `test_integrity` checkpoints are prose-tier rules. No hook enforces them, and
  every document says so (33.1 D-26).
- A re-install no longer overwrites a grugops skill or adapter file you edited without asking
  (33.1 D-32). At a terminal it lists the edited files and asks whether to back them up, as
  `<file>.grugops-edited-<UTC stamp>`, and refresh the whole kit (default no). Without a terminal,
  and with `--yes` (which answers only the target question), it writes no kit file and exits `3`;
  the new flag `--backup-edited-kit` gives the answer explicitly. Backups are written whole, keep the
  edited file's permission bits, are recorded in the install ledger, and are never removed by
  uninstall or `--prune-old-kit`; uninstall reports each one by its record. The first re-install over an install made before this release asks
  once, and an unattended `--migrate` over the old layout needs `--backup-edited-kit`.
- The kit write is all or nothing: install checks every kit file and renders every adapter before it
  writes the first one, and a refusal leaves every kit file as it was. `--migrate` is whole or not at
  all in the same way. A run that writes no kit file keeps the marker's kit record and kit version,
  so `--check` warns about the version skew until a refresh succeeds.
- The install marker is bound to its directory: install records `target`, the real path of the
  repository. A repository that is moved, renamed, copied or cloned with its marker reads as not
  installed there: uninstall changes nothing and names the remedy (set `target` by hand for the same
  repository, or re-run install), and `--check` warns. A re-install re-binds the marker and carries
  none of the old records, so files the earlier install made are then left and reported by uninstall.
- **Breaking change for installs made with 2.1.0 or earlier.** Their marker has no `target` and
  none of the new records, so uninstall changes nothing on such an install, exits `3`, and prints
  the remedy. To remove one, re-install with this release, then uninstall. The re-install binds the
  marker to the repository and records what it writes; the uninstall then removes the skills, the
  adapters, the ask rules and runnables that install recorded, and the marker. Measured on an
  install made by the 2.1.0 installer: an unattended re-install needs `--backup-edited-kit`,
  because the 2.1.0 orchestrator adapter differs from this release's and has no record, so it counts
  as possibly edited and is kept as a backup; and the uninstall leaves what the earlier install made
  and this one did not record (`AGENTS.md`, the `CLAUDE.md` and Copilot pointer blocks, the Gemini
  entry, the earlier runnables, the backup) and reports each for removal by hand. Setting `target`
  in the marker by hand instead removes only the skills byte-identical to the kit, and the marker.
  See `install/README.md`, "Undo".
- `.claude/settings.json`, and a `.gemini/settings.json` whose recorded change uninstall reverses, are
  edited in place: only the entries install adds or uninstall removes change, and every other byte (number spelling, key order, spacing, line ends) is
  kept, so install followed by uninstall gives the file back byte for byte. A settings file with a
  comment, a trailing comma, bytes that are not UTF-8 or a duplicate key on the edited path is
  refused (`verify`, exit `3`) and left untouched.
- A symbolic link at a path install writes, including the common `CLAUDE.md -> AGENTS.md` link, is
  no longer written through: install reports a `verify` line (exit `3`) and adds no pointer there.
- `INSTALL_MODE` other than `copy` or `symlink` is bad usage (exit `2`) before anything is written.
- The shared kit home keeps a record, `~/.grugops/.grugops-kit.json` (or under `$GRUGOPS_HOME`), of
  what install wrote there. Install replaces only a kit that record says it wrote; anything else at
  `agent-factory/` (a directory it did not record writing, a symbolic link, a file) is renamed to
  `agent-factory.bak.<ISO>` and recorded, never deleted (33.1 D-33, the sibling of review CR-01). Every
  kit home written before this release has no record, so the first re-install or `--update` over it
  leaves one such backup there; remove it by hand once you no longer need it. Install's temporary
  directories in the kit home are exclusive `mkdtemp` directories and are never removed by a fixed name.
- Known and accepted: a re-install replaces the kit the kit-home record names
  (`~/.grugops/agent-factory`) with a fresh copy, so an edit made inside it is overwritten with no
  backup (human decision, 2026-09-30; a backup of kit-home edits is deferred).

- The coordinator adapter's `tools:` grant carries the plugin's MCP admission tool under the
  platform's scoped name, `mcp__plugin_grugops_grugops__propose_note`, through a new `admit`
  capability token in the role generator's closed vocabulary (declared only by
  `agent-factory/roles/orchestrator.md`). On the `--agent` path the session's tool list is the
  adapter's grant, so until now the coordinator could not reach the sanctioned writer there. The
  canonical frontmatter alphabet admits `_` for this — one character, recorded as decision
  D-33-R3-02; every YAML-significant byte stays refused.
- Every note the sanctioned writer (`scripts/context-io.ts`) composes now carries a `seal` field —
  `sha256:` and 64 hex digits over the note's bytes without that line — as the last line inside the
  frontmatter fence. The contract (`agent-factory/contracts/context-note.md`) documents the field,
  what it distinguishes, and what it does not.
- The coordinator adapter's Degraded-tier line now reads "the non-Claude-Code host CLIs" instead of
  "the four non-Claude-Code CLIs", so it no longer states a host count (34 D-14). It is the only
  adapter line Phase 34 changes in a repository without an effort setting.
- Host lists in the documentation now include Pi, and sentences that stated a number of host tools
  no longer state one (34 D-11).
- **Breaking for unattended installs.** An install with no agent flag and no terminal (`--yes`, CI)
  is no longer for every host (34.1 D-03, D-23). It is for the agents recorded in the `agents` field
  of `.grugops/install.json`; else, for a marker with an install ledger and no `agents` field (an
  install by an earlier build of this release), Claude Code, Copilot and Pi, the agents those
  installs wrote files for; else the agents detected in the repository. With none of these it writes
  nothing, exits `1`, and names every agent flag. Over a `.grugops/install.json` install cannot use,
  it exits `3` instead, with that file's `verify` line. For existing installs this means: an install with a
  ledger re-installs Claude Code, Copilot and Pi, and its Gemini settings record does not choose
  Antigravity CLI; a 2.1.0 install, which kept no ledger, falls to detection; Gemini settings are no
  longer written; and the Pi template is written only for Pi.
- `install.js --check` reports only the agents installed in the target: the recorded agents, the
  legacy set for an older marker, or, with nothing recorded, the detected agents with a `note` that
  says so. Only those agents get a `reach` line or a counted finding, and the Claude Code checks run
  only when Claude Code is installed (34.1 D-07).
- GitHub Copilot CLI is detected only by `.github/copilot-instructions.md`. A bare `.github/`
  directory, which most GitHub repositories have, no longer selects or pre-checks Copilot (34.1 D-24).
- Antigravity CLI replaces Gemini CLI in the host registry (34.1 D-12, D-13, D-22): id
  `antigravity`, flag `--antigravity`. It reads `AGENTS.md` natively and the agent skill it shares
  with Codex CLI. Install detects it by a `.gemini` entry in the repository root, the old Gemini CLI
  signal, which is `UNKNOWN - verify` for Antigravity CLI. Every per-host table names it.

### Fixed

- The host check's `--json` output now arrives whole when piped to a reader that is slow to read.
  It was cut at 64 KiB, because the check exited before its output was flushed (33.1 gap round 2
  review, WR-04).
- The host check refuses a command line it cannot read. An unknown argument (such as
  `--brnach release`), or `--branch`, `--env` or `--gh-script` with no value, exits 2 before any
  request to the host; before, it was ignored or its value dropped (IN-04).
- `--prune-old-kit` removes only backups install recorded, and only while they are unchanged since
  install made them: every file's bytes and permission bits, every link and every name in the backup.
  It used to remove any file or directory whose name ended in `.bak.<ISO>`, at the target root and in
  the kit home, so a user's `thesis.bak.<ISO>/` or `budget.xlsx.bak.<ISO>` was deleted, with exit `0`
  (33.1 review CR-02). Anything else named like a backup is now left and named, and a `plans/handoffs`
  backup or a backup of an edited kit file is never pruned. After a removal, prune takes the backup's
  entry out of the record that listed it.
- A backup of an edited kit file (D-32) keeps the edited file's permission bits, so a `0600` file no
  longer gets a world-readable backup (33.1 review IN-03).
- An uninstall that could not finish keeps the install marker, so re-running it after fixing the cause
  finishes the reversal. With `.claude/agents` read-only, uninstall exited `3` with a `verify` line per
  adapter and still deleted the marker, so the re-run found no record and left every adapter in place
  as unrecorded (33.1 review WR-02). The marker is now removed only when no `verify` was counted for a
  recorded path and everything install recorded writing is removed, reversed or already gone;
  otherwise it is kept and rewritten to list only what is left.
- A Gemini settings file install created is reversed whole after a user edit. Install wrote
  `context.fileName: ["AGENTS.md", "GEMINI.md"]` into a file it created (before 34.1 D-12 removed
  the write); after you added a key,
  uninstall removed only the `AGENTS.md` element and left install's own `["GEMINI.md"]`, with no record
  left to reverse it (33.1 review WR-03). While the list is still the one install wrote, uninstall now
  removes `context.fileName`, and `context` when nothing else is in it, and keeps every key you added
  byte for byte; a list you changed is left as it is. After a whitespace or line-end edit, or a
  `chmod`, the file is kept once install's list is removed.
- A `DRY_RUN=1` install decides the Claude Code ask-rule edit, and its check that the edit changes
  nothing else, before it prints its preview, so the preview and the real run reach the same answer
  (33.1 review IN-02).
- An install whose kit home overlaps the target is refused before anything is written, under
  `DRY_RUN=1` too: the kit root is the target, either lies inside the other, or `GRUGOPS_HOME` is the
  target or lies inside it, compared after resolving symbolic links. Such an install used to move the
  repository's own `agent-factory/` aside and delete it, exit `0`, with no backup and no warning (33.1
  review CR-01). The refusal exits `1` with one sentence on stderr; set `GRUGOPS_HOME` outside the
  repository.
- Uninstall now walks the install ledger, so a file a different grugops version or another checkout
  installed is removed on its record and never left unnamed. Uninstall used to remove only the names the
  checkout running it ships: a recorded adapter that checkout did not ship was left in place and named
  nowhere, while the marker that recorded it was deleted, exit `0` (33.1 review WR-01). Every recorded
  file that still holds what install wrote is now removed and named, one you edited is left byte for byte
  and named, and a grugops-shaped file with no record is named and left. A `--symlink` install is
  reversed from another checkout by its link record. The kit source is read only to word the report of
  files without a record; when it cannot be read, a `note` line says so, and that is no longer a
  `verify` finding.
- An identical copy that install did not write is no longer recorded as install's, and uninstall no
  longer removes it. A grugops skill or adapter file already in the repository, byte for byte what
  install would write, used to be recorded as install's by the next install, and the uninstall after it
  deleted the file. Install now keeps a record for such a file only when an earlier install already
  recorded it and the file still holds that record; otherwise it reports the file `left` (33.1 gap
  round 3 red-team).
- A `DRY_RUN=1` uninstall no longer removes directories, and uninstall removes an empty directory
  only when install created it (recorded in the install ledger in `.grugops/install.json`) and the same
  run emptied it; a directory's name is not a record (33.1 gap round 2 dropped the round-1 rule that
  a name beginning with `grugops` was enough). An empty `.github/`, `.gemini/` or `.claude/`
  directory you made yourself is left and reported (33.1 gap round 1, CR-02).
- Uninstall no longer deletes or edits a Gemini settings file it has no install record for, and
  reverses exactly what install recorded in the install ledger in `.grugops/install.json`: it removes the entry install added,
  restores the shape install found, and deletes the file only when install created it and it is
  unchanged or holds nothing else. If `context.fileName` changed after install, the file is left
  byte for byte (33.1 gap round 2, CR-03).
- Uninstall deletes a blank Copilot instructions file or `CLAUDE.md` only when install created it
  (recorded in the install ledger in `.grugops/install.json`) and the file held exactly what install
  wrote; a blank file you made yourself is left (33.1 gap round 2, WR-05). The pointer blocks are
  removed only on install's record of them in the install ledger in `.grugops/install.json`, only while they are exactly what install appended, and without joining two of your lines.
- Uninstall removes a grugops skill or adapter file only while it is exactly what install wrote
  (its record in the install ledger in `.grugops/install.json`), so an edited one is left and reported;
  `AGENTS.md` and the runnables are removed only on their record in the install ledger. In a repository grugops was never installed into,
  uninstall changes nothing.
- Uninstall removes `.grugops/install.json` only when it is install's own marker for this directory
  with well-formed ledgers; install no longer overwrites a JSON object at that path that is not its
  marker.
- Install, uninstall and `--check` no longer read, write or hang on a FIFO or other special file at
  a path they use, including `.grugops/install.json` and the kit `VERSION`; the path is skipped and
  reported (33.1 gap round 2, IN-04).
- Install and uninstall no longer write through a symbolic link they did not make, or a hard link:
  such a path is left as it was, so nothing outside the repository is changed through it. Install
  reports it as a counted `verify` finding (exit `3`). Uninstall does so only for a path install has a
  record for; at a path with no record (a `CLAUDE.md -> AGENTS.md` link, in a repository you never
  installed into or after an install that refused that link) it reports the path `left` or `skipped`
  and the exit code is unaffected.
- A file uninstall removes on its record is now left when only its mode changed: the records keep the
  file mode install left (a record written before this has the bytes only, and the uninstaller says
  so). An install-created `.claude/settings.json` is deleted only when what is left once the grugops
  rules are removed is byte for byte what install's own file leaves, so a whitespace or line-end edit
  keeps it.
- `install.js --check` now fails (exit `1`) on a marker that holds a malformed ledger and names each
  one, as install and uninstall already refused it; it used to print `ALL CHECKS PASSED`.
- A first `DRY_RUN=1` install (no shared kit yet) now previews the per-repo state it would seed; it
  used to say there was no seed.
- Uninstall no longer says a file named like a `.grugops-edited-` backup was made by install, or tells
  you to remove an `.incomplete`-named one: for a name with no record, the line says only that the
  name matches (install records the backups it makes since 33.1 D-33 (c), and uninstall names those by
  their record). A runnable or `AGENTS.md` that differs from this kit version is reported as
  differing from it, not as edited by you.
- `--target` with no value (`--target` last, `--target=`, or followed by another option) is now bad
  usage (exit `2`) in both binaries; it used to fall back to the current directory.
- Install fails closed on a malformed or unreadable ask-rule ledger in `.grugops/install.json`: it
  reports a `verify` finding, adds no rule and leaves the ledger as it found it, instead of
  relabelling the grugops rules as your own and overwriting the ledger (WR-05). Install and
  uninstall now read the marker through one shared reader.
- Uninstall removes one copy of each ask rule install recorded, so a copy of a grugops rule you
  added yourself stays (IN-02).
- A host with no Claude Code adapter had no route to the kit after a scripted install: the pointers
  named `agent-factory/roles/orchestrator.md`, a path the scripted install never creates in the
  repository (34-UAT.md, G-34-2). The kit's `AGENTS.md`, the `CLAUDE.md` block, the Copilot pointer
  and the Pi template now carry one fixed sentence, the kit route (`KIT_ROUTE` in
  `install/host-tools.ts`), which names the kit root as the `kitRoot` field of
  `.grugops/install.json` and reads each `agent-factory/…` path under it (34 D-26). The sentence is
  the same on every machine. Whether each live host follows it is `UNKNOWN - verify`.
- A re-install replaces install's own unedited copy of the Pi template, of an `AGENTS.md` it
  created, and of the `CLAUDE.md` and Copilot blocks when its text is not the current text, and
  records the new bytes; before, a file already there was left as it was (IN-03). A file you wrote
  or edited is never written: when it has no kit route and leaves some host without any route,
  install prints a `note` that names it, only the hosts it leaves without a route, and the sentence
  to add (34 D-26, D-27).
- `install.js --check` follows the kit route. It fails when `<kitRoot>/roles/orchestrator.md` is
  not a readable file, or when a pointer install wrote in an earlier install has no route,
  re-running `install.js` would replace it, and some host is left without a route (the remedy is to
  re-run `install.js`); it warns about your own file without the route only when that file leaves a
  host without a route, quoting the sentence to add; and it prints one `reach` line per supported
  host, saying whether that host reaches the Orchestrator and through which files. It used to print
  `ALL CHECKS PASSED` while every host but Claude Code had no route to the Orchestrator (34 D-26,
  G-34-2).
- `install.js --check` and install's notes now agree with the same run's `reach` lines (34 D-27):
  - `--check --strict` failed when the optional Copilot pointer or the Pi template was deleted,
    although every host reached the Orchestrator through `AGENTS.md`. A file without the route that
    leaves no host without one is now an uncounted `note`, so `--check --strict` no longer fails on
    it.
  - Install's notes said Claude Code gets no route to the kit while the same run's `reach` line said
    Claude Code reaches the Orchestrator through `AGENTS.md` and its adapters. A note now names only
    the hosts the file leaves without any route.
  - `--check` told you to re-run `install.js` for a link that install never refreshes. It now names
    the re-run only when install would refresh, append to or create the file, and otherwise gives
    the reason and the remedy.
- `--check` said install leaves `CLAUDE.md` or the Copilot pointer as it is when their install block
  had been removed, and gave a sentence to add by hand, while a re-install appends the block, route
  included. It now names the re-run, which appends the block (34.1 D-15, WR-13).
- For the `AGENTS.md` link a `--symlink` install made, `--check` said install made the link while
  the re-install said it did not, and the remedy edited the file the link points to, outside the
  repository. Both now give one reason and one remedy: remove the link at `AGENTS.md` and re-run
  `install.js`, which links or copies the current kit `AGENTS.md` (34.1 D-16, WR-16).
- The install `-- notes --` block now says what the run did with the Claude Code ask rules: added
  them (with the count), added none, would add them under `DRY_RUN`, or refused (see the `verify`
  line). It used to say the installer wrote ask rules in a run that wrote none (WR-12, 34 D-25).
- `--update` with a counted `verify` finding now ends with `== update INCOMPLETE — N item(s) need
  verification ==` and exits `3`; it used to print `== update complete ==` and exit `0`. A
  `--migrate` on an already-migrated repository names the `plans/handoffs/` backup it made, and
  whether it was recorded, instead of saying nothing was changed, and ends INCOMPLETE with exit `3`
  after a counted `verify`. Uninstall's closing list of what it preserved now says what happened to
  the install marker (34 D-25).
- `uninstall.js` with an agent flag, over a recorded file you edited, keeps that agent recorded in
  `.grugops/install.json` and prints the command that finishes the reversal. It used to drop the
  agent from the record while its file stayed in place, so the per-agent uninstall could never be
  finished (34.1 review CR-02).
- Messages that ask you to fix something and run the installer or uninstaller again print the exact
  command, with the agent flags of the run, so a per-agent uninstall never points you at a command
  that removes every agent. When an install that went ahead could not finish, its closing banner
  prints the command that installs for the same agents again.
- Install's note about an entry file of an agent not chosen in the run gives the command that writes
  it. It used to point at a line above that the run had not printed (34.1 review WR-17).
- `install.js --check` names a recorded agent with nothing installed in a note with the install
  command, instead of a line saying whether that agent reaches the kit (34.1 review IN-21).
- Uninstall removes the empty OpenCode `permission` and `external_directory` objects install created,
  and the `opencode.json` install created when only install's emptied file is left, even after you
  removed the rule yourself (34.1 review IN-20).
- Uninstall names a blank `CLAUDE.md` or `.github/copilot-instructions.md` that install created and
  whose grugops block you removed, and keeps it for you to delete, instead of leaving it unnamed.
- The agent list at a terminal restores the cursor and raw mode even when one restore step fails
  (34.1 review IN-18).
- Installer messages no longer cite planning decision IDs (34.1 review IN-22).
- After `uninstall.js` with agent flags keeps the marker for a file you edited, the printed
  alternative is to take that file's entry out of the install ledger, never to delete the marker,
  which still records the agents that stay (34.1 review CR-03).
- Every command the installer and uninstaller print names the script by its absolute path, so it
  runs from any directory, and states its kit home, its kit checkout and, for an install command, its
  install mode: an install command starts with `GRUGOPS_HOME=<dir> INSTALL_MODE=<copy or symlink>
  GRUGOPS_SRC=<dir>`, and an uninstall command with `GRUGOPS_HOME=<dir> GRUGOPS_SRC=<dir>`, the
  default kit home `~/.grugops`, a copy install and the checkout the script is in included. No
  printed command carries `--symlink`, so a `GRUGOPS_HOME`, `INSTALL_MODE` or `GRUGOPS_SRC`
  exported in your shell does not change what a printed command does. `install.js --check` takes the kit home and install mode from install's own
  marker for the repository it checks, so its printed commands put the kit where the install recorded
  it and leave the install where it was; with no marker it can use, it takes them from the `--check`
  run. When the kit home was moved by hand (its own kit-home record names the recorded kit home, and
  nothing is left at the recorded path) and `--check` is given the new one through `GRUGOPS_HOME`,
  it fails naming both kit homes. Its remedy is to move the kit home back and run the check again,
  which writes no kit, and it says that the install commands it prints on its other lines copy a kit
  to the recorded kit home. A plain `--check`, given no `GRUGOPS_HOME`, does not detect a moved kit home: it fails on the
  absent kit, and its install commands copy a kit to the recorded kit home.
  An install, `--migrate`, `--update` or `--prune-old-kit` run takes them from how it was run. An
  install command the uninstaller prints states the kit home the uninstaller was run with
  (`GRUGOPS_HOME`, else `~/.grugops`) and `INSTALL_MODE=copy`; it never takes a kit home or an
  install mode from a marker that belongs to another directory (34.1 review WR-19).
- When the install marker belongs to another directory or predates the install ledger, uninstall's
  remedy names the install command with the agent flags you gave it, and the uninstall that follows
  reports the earlier grugops skill, command and prompt template files (34.1 review WR-20).
- Uninstall says it does not know which agents are installed when the marker cannot be used,
  instead of "none" (34.1 review IN-27).
- Install's closing notes name an agent recorded with nothing installed apart from the agents left
  installed, with the commands that install it and that take it out of the record
  (34.1 review IN-23).
- `install.js --check` words its note by where the agent list came from, and keeps every recorded
  agent's checks when the install ledger is malformed (34.1 review IN-24).
- The OpenCode prose says the `external_directory` rule stops OpenCode's `external_directory`
  question on the kit path; whether its `edit` permission still asks stays `UNKNOWN - verify`
  (34.1 review IN-25).
- An install records again an agent whose files the install ledger still holds after its `agents`
  list was edited to leave it out (34.1 review IN-26).
- Uninstall names a directory install created that it could not remove, instead of leaving it
  silently.
- `install.js --check` remedies, and the `--migrate`, `--update` and `--prune-old-kit` closing
  banners, print the command to run.
- When `.grugops/install.json` is a JSON object with a well-formed install ledger and a field that
  holds a value install never writes (for example `agents` edited by hand), `install.js --check`, the
  installer and the uninstaller name the field to fix by hand and say never to delete the marker,
  which is still the record of every agent installed here; none of them offers to remove it. After
  the fix, run the command the `--check` or uninstall line prints, or run the installer again
  (34.1 review CR-04).
- When the install marker is install's own record for the repository it checks, `install.js --check`
  prints its remedy commands with the kit home and install mode the marker records. Run as printed,
  a remedy uses that kit and keeps the install where it is, even when `--check` was run without the
  `GRUGOPS_HOME` or `--symlink` the install used (34.1 review WR-21).
- Over a marker that belongs to another directory (a moved or cloned repository), the install command
  the uninstaller prints uses the kit home the uninstaller was run with (`GRUGOPS_HOME`, else
  `~/.grugops`), never a kit home the marker names, and states `INSTALL_MODE=copy`. The line names
  that kit home (34.1 review WR-22).
- A printed command always states `GRUGOPS_SRC=<dir>`, the kit checkout the run used (`GRUGOPS_SRC`,
  else the checkout the script is in), so the `install.js --check` stale-adapter remedy renders from
  the checkout it compared the adapters against (34.1 review WR-23).
- When `.grugops/install.json` is not valid JSON (for example a trailing comma left by a hand edit),
  cannot be read, or is not a JSON object, `install.js --check`, the installer and the uninstaller
  name the cause and what to fix by hand, and none of them offers removing the marker, which keeps
  the record of what install did here (34.1 review CR-05).
- The same holds when the install ledger in the marker has a malformed entry, on every kind of
  uninstall run, with agent flags or without (34.1 review CR-06).
- When the marker repeats a key, the line names each repeated key and how many times it appears
  (up to eight keys by name, then a count of the rest), and it no longer says the install ledger is
  intact when both `ledger` values are unusable (34.1 review WR-26).
- The lines about a marker that cannot be used name the cause the installer saw, instead of a cause
  that did not apply (34.1 review IN-33).
- Over a marker that cannot be used, the uninstaller reports the Claude Code ask rules and the
  grugops pointer blocks as left for the marker's remedy, and no longer tells you to remove them by
  hand (34.1 review IN-34).
- Every command the installer and uninstaller print states its kit home and its kit checkout and,
  for an install command, its install mode, the default kit home and a copy install included, so a
  `GRUGOPS_HOME`, `INSTALL_MODE` or `GRUGOPS_SRC` exported in your shell does not change what a
  printed command does (34.1 review WR-25).
- `install.js --check` checks the kit home the install recorded, the same one its printed commands
  use, so a plain `--check` on an install with another kit home no longer reports a stale or moved
  install, nor stale Claude Code adapters (34.1 review WR-24).
- When `.grugops/install.json` is a symbolic link, a directory or a FIFO (or `.grugops` is a symbolic
  link, one to nothing included, or a regular file), the uninstaller's line about it names the cause
  it saw, that it could not be read as a JSON object, and points at the verify line, instead of saying
  it is not the marker install writes. Over a
  marker it cannot use, the installer's line about an edited kit file names the same cause the marker's
  verify gives (34.1 review WR-38).
- `install.js --check` given, through `GRUGOPS_HOME`, a kit home you moved by hand reports the move,
  naming both kit homes, and tells you to move the kit home back and run the check again, which writes
  no kit. It no longer says the kit-root sources agree (34.1 review WR-37).
- A JSON object at `.grugops/install.json` that holds none of install's fields is reported by
  `install.js --check`, the installer and the uninstaller as not written by install, with "if it is
  yours, leave it"; that line names no next step and offers no removal. It is no longer called the
  record of the agents installed here, to fix by hand (34.1 deferred item DI-18).
- `install.js --check` checks the Claude Code ask rules against the same read of
  `.grugops/install.json` as its other checks (34.1 deferred item DI-19).
- `install.js --check` reports a moved kit home only when the kit home it was given was moved from
  the recorded one (its own record names the recorded kit home, and nothing is left at the recorded
  path). When the recorded kit home was deleted, or only its `agent-factory` is missing, it reports
  the missing kit and no longer tells you to move the kit home it was given, which another repository
  may use (34.1 review CR-08).
- When `.grugops` is a regular file or a symbolic link to nothing, the uninstaller no longer says the
  marker is not present right after its verify line says to fix it by hand: its line about
  `.grugops/install.json` names the cause it saw and points at that verify line, and
  `install.js --check` no longer calls the marker present when nothing is at its path
  (34.1 review WR-39).
- `install.js` stops before it writes anything when `.grugops/install.json` is a file it cannot use:
  a JSON object holding none of install's fields, a file that is not valid JSON, a field holding a
  value install never writes, a malformed install ledger, or a link, a directory or a FIFO at that
  path. It exits `3` with its `verify` line about the file, and nothing changes in your repository or
  the kit home, so every file install writes stays recorded and an uninstall can remove it. It
  stops the same way when no agent flag was given and no agent could be chosen, or the agent list
  was cancelled or confirmed with no agent checked. Its closing line names the install command with
  the agents you named by agent flag or at the agent list; when you named none, it names the install
  command with no agent flag. A `--migrate` run ends with the migrate banner and the `--migrate`
  command. Before, it wrote the whole install with no record of it, which no uninstall could remove.
  A `DRY_RUN` run shows the same stop (34.1 deferred item DI-25; 34.1 review WR-41, WR-42, WR-43).
- grugops now ships its MIT license with every copy of the kit (quick task 261018-hs8). Before, the
  kit in the kit home and the `agent-factory/` folder of the minimal path had no `LICENSE` and no
  `NOTICE`, although the MIT license asks that its notice go with every copy. The Claude Code plugin
  already carried both, because it holds the repository root. `agent-factory/LICENSE` and
  `agent-factory/NOTICE` are now byte copies of the root files, held equal by a test, so the kit
  carries both wherever it is copied. A per-repo install also writes
  `tools/grugops/LICENSE` next to the grugops programs it copies there; it is recorded in the install
  ledger, removed by uninstall, and never written over a file you already have at that path. Install
  writes no `NOTICE` and no other license file into your repository. `package.json` now declares
  `"license": "MIT"`.
- `install.js --check` no longer says `ok` for a launch file it cannot vouch for (quick task
  261019-faq; 261018-vfm review WR-07, WR-08). Before, it said `ok` for a launch file whose kit
  route led to no readable `roles/orchestrator.md`, and for a file install did not write that held
  the route sentence, while install's closing line gave no launch form for the same file. On Pi
  that endorsed someone else's `.pi/grugops-orchestrator.md` next to the `pi --append-system-prompt`
  command, which skips Pi's project-trust check. Now `--check` and the closing line ask one
  ownership rule: only install's own copy of a launch file can be `ok`. A file there that is not
  install's (your own, or install's copy edited since) is a counted WARN whatever it holds, so
  `--check --strict` fails. The WARN says why the file is not install's copy, tells you to read it
  before you start a session with it, and says to move it elsewhere and re-run `install.js` to get
  install's copy. Install's own copy is `ok` only while the kit route leads to a readable
  `roles/orchestrator.md`; while it does not, the line is an uncounted `note` beside the kit-route
  FAIL.
- Install's closing notes now state only what the run established about launch forms (quick task
  261019-i3g; 261018-vfm review WR-09, IN-12). When the closing line gives no launch form, it now
  names the cause the install record shows: the record holds no entry for the file, the file
  changed since install wrote it, the record could not be used, or there is no record the run can
  use. Before, it said install neither wrote nor owned the file, even when this run had just written
  it and could not write its record, and when you had edited install's copy. The `--check` WARN for
  a launch file gives the same cause for the same state, and now says the file is not shown to be
  install's copy. The provenance line at the end of the notes speaks of launch forms, and of forms
  marked verified live, only when the run gave one; a run that gave none, such as a `--codex`
  install, says only that the invocation forms come from each host's documentation and grugops has
  not run them on a live host (`UNKNOWN - verify`).
- `install.js --check` now gives each launch-file line the form's live-run state (quick task
  261019-ktd; 261018-vfm review WR-05, WR-06, WR-10, IN-14): the verified-live note, or
  `UNKNOWN - verify: no live run`. Before, it stated the GitHub Copilot CLI launch, which nobody has
  run live, as fact. The verified-live note now names the host and the host version the run was made on, as
  the human gave them on 2026-10-19 (for example "verified live by a human on 2026-10-18 on OpenCode
  2.0.26"), and says "host version not recorded" for a run that recorded none. The README and the
  install guide no longer say the GitHub Copilot CLI launch agent starts the session as the
  Orchestrator, or that every launch file makes the pointer the session's main agent. On Antigravity
  CLI and OpenCode a human saw the panel list the agent and the pick work. On Pi a human saw the
  file loaded, and Pi appends the file to its system prompt. Which hosts were verified is now stated
  in each host's own row and section, and checked against the install registry. Codex CLI has no
  launch agent.
- Install's created line now calls Pi's `.pi/grugops-orchestrator.md` a launch file, not a launch
  agent: Pi reads it as text and has no agents (quick task 261019-mq1; 261018-hs8 review IN-05).
  Install's report for a file already at a runnable path or at `tools/grugops/LICENSE`, and
  uninstall's report for an unrecorded file that differs from the kit's, now state only what the
  run saw: the file differs from this kit version's, and nothing the run read shows who wrote it.
  Before, they said the target had a different copy, or that the file may be from an earlier
  grugops version, which suggested that grugops wrote it (review IN-06).
- The start forms in the README's "Start a session" table, and the two path lists in the install
  guide's kit-route section (the files a default session reads, and the launch files), are now
  checked against the install registry (quick task 261019-mq1; 261018-hs8 review WR-04). The
  README's OpenCode and Pi cells now put both start forms at the repository root (review IN-04). The
  install guide's uninstall lists now name `tools/grugops/LICENSE`, and the files install records
  as created now include each whole-file host entry and launch file (review IN-03). Every shipped
  doc that gives Pi's launch command now gives its trust warning beside it, and a test holds that
  (review WR-02).

### Security

- Install's closing line now warns, beside Pi's launch command, that the flag reads the file into
  Pi's system prompt without Pi's project-trust check, so only use it in a repository you trust
  (quick task 261019-mq1; 261018-hs8 review WR-02). The warning is printed only where install
  offers the command.
- Where each safety rule is enforced, stated plainly. The git host is the hard floor: branch
  protection or rulesets on protected branches and a production deployment environment with a
  required reviewer are what stop an unapproved merge or deploy, whatever the agent types. The
  Claude Code ask rules are a speed bump and not a security boundary: they make Claude Code ask
  before a matched command, they do not match every way of writing one, and the plugin form carries
  none. Configure host protection with the checklist in `install/README.md` §5, and confirm the
  branch items with the read-only host check. The check does not read the production environment,
  whose line reads `UNKNOWN - verify` by design (33.1 D-31), so confirm the environment's settings
  on the git host yourself. Prose rules remain prose.
- The read-only git-host check (`tools/grugops/host-protection.js`) now answers `protected` for a
  branch only when the host positively shows every branch item of the git-host setup checklist in
  `install/README.md` §5: a required pull request with at least one approving review, stale
  approvals dismissed on new commits and the most recent push approved (33.1 D-33), blocked force
  pushes, restricted deletions, and rules that the checked account cannot bypass. A missing or
  unreadable setting is reported as `UNKNOWN - verify`, never as protected. It does not read the
  production environment: its line reads `UNKNOWN - verify` by design, and the production list of
  the checklist is the human's to confirm (33.1 D-31). Earlier, unreleased builds of the check read
  the environment and could answer `protected` on weaker evidence. Re-run the check to confirm your
  host (33.1 gap round 1, CR-01).
- The read-only git-host check reads the host more strictly (33.1 gap round 2). It no longer reads a
  missing classic `bypass_pull_request_allowances` setting as "no one can bypass": the pull-request
  and approval lines read `UNKNOWN - verify` unless the setting is present and lists no one. A rule
  list with a further page (more than 100 rules) reads `UNKNOWN - verify`. The report names the
  repository it inspected on its first line, and `--json` carries it as `repository`; a run that
  cannot name the repository reports every branch `UNKNOWN - verify`. The repository `url` is read
  only in its plain form on `api.github.com` or under a GitHub Enterprise Server `/api/v3` prefix, and
  every other url that names a repository must name the same one. A ruleset counts only when its
  source names the inspected repository, or its owner for an organization ruleset; an enterprise
  ruleset reads `UNKNOWN - verify`. Host text is printed with bidirectional and other invisible
  characters escaped. A `factory.config.json` that is not a regular file is skipped without being
  opened. The production environment checks this round added went with the rest of the environment
  reading (33.1 D-31). Re-run the check to confirm your host.
- The admission-guard hook's matcher now matches the plugin-scoped tool name
  (`mcp__(plugin_grugops_)?grugops__.*`). Before this change the matcher was the bare server family
  `mcp__grugops__.*`, and the platform's plugin reference states that for a plugin's bundled MCP
  server "a matcher written against the bare server key never fires"
  (https://code.claude.com/docs/en/plugins-reference), so in plugin form the hook did not fire on
  `propose_note` calls and the `human:<name>` stamp was not mechanically gated on that path. The
  bare spelling stays in the alternation for a standalone `.mcp.json` server, which the kit does
  not ship.
- The shared-context reader refuses a note the sanctioned writer did not compose. A note written
  into `.grugops/context/` by any other route (a file-writing tool, a heredoc, an editor) has no
  seal, is not returned by `readContext`, `render`, `currentState`, the compactor's promoted-tier
  carve-out, or any consumer of `readContext`, and is counted under the reader's `unsealed` skip
  arm with its reason (`absent`, `malformed`, `mismatch`). The round-1 live capture of Phase 33 had
  shown nine such notes admitted as memory; the same nine notes are the test fixture that now reads
  as zero. There is no grandfather clause: notes composed by an earlier kit version are not read by
  this one until they are re-admitted through the writer. The seal is unkeyed by necessity — a
  file-based kit holds no secret the constrained process cannot read — so it distinguishes
  hand-composed from writer-composed notes and detects post-write edits; it does not stop a process
  that reimplements the algorithm. That un-forgeable tier is a human decision not taken here.

## [2.1.0] - 2026-09-18

**Autonomous Factory — Real Spawning, Controlled Language & Live Board** (phases 27–32.1, tag
`v2.1`). The first published SemVer release. The milestone made spawning real and derived,
gave every safety claim an id and a mechanical drop, put every human stop on a dial, and added a
read-only live board.

### Added

- Per-role model assignment: a `models` block on the config dial names a stronger model where
  judgment lives and a cheaper one for execution, emitted into every generated adapter; zero-config
  stays byte-identical to the previous behaviour. A second phase delivers the block to an installed
  repository's adapters, so it is no longer inert once installed.
- A per-checkpoint autonomy matrix: every human stop is enumerated and dialable, and the four safety
  floors can be lowered only behind two keys a single agent cannot both hold. Lowering a floor drops
  the public claim that depended on it, by id.
- A claim registry (`docs/audit/28-claim-registry.md`) that maps every public safety claim to the
  floor whose lowering would falsify it, with a gate that keeps each claim byte-identical to its
  anchor.
- A controlled-language writing profile for procedural and agent-written surfaces, a de-duplicated
  role skeleton, and a voice guard that measures voice rather than sentence shape.
- Browser-driven autonomous UAT where the committed Playwright spec is the evidence and the agent's
  narration never is.
- A board projector: one board-grammar authority emits a typed snapshot, rendered live by a
  read-only terminal dashboard (`npm run dashboard`, `--once --json` for scripts) that is proven
  unable to write.
- A `package.json` `version` field, kept in lockstep with `agent-factory/VERSION` and the plugin
  manifest.

### Changed

- Every guard and validator scan set is derived from the filesystem instead of a hand-maintained
  list, and all 17 role adapters are generated from that derived set; the coordinator's spawn
  allowlist is wired only where the runtime honors it.
- `CLAUDE.md` reconciled with the v2.0 architecture (it still described handoff packets and a
  routing Orchestrator).
- Claude Code floor raised to v2.1.219+ (clean nested spawning at depth 3).
- The artifact version moved from the pre-release seed `0.1.0` to `2.1.0`.

### Fixed

- The spawn defect that motivated the milestone: seven role names were granted on the coordinator's
  allowlist while zero matching adapter files existed, because the list was hand-typed. The set is
  now derived and its count asserted.
- Published dashboard text: every content-derived substitution now goes through one refusal-sentence
  builder, and both hand-drawn classification tables were deleted for a single two-sided
  published-equals-owned equality.

> **Known open at this release** (a note, not a change entry):
>
> - Phase 33 (the captured live spawning run that discharges GAP-D1, and a green `windows-latest` CI
>   leg) is not in this release.
> - Phases 29.1, 31 and 32.1 were closed by named human override with items accepted open; each is
>   recorded in `.planning/ROADMAP.md` and the WINDOWS register with a named owner.

## [2.0] - 2026-07-28

The **v2.0 Decentralized Factory — Shared Verified Context** milestone (phases 20–26). This is a
major architecture pivot: it replaces the centralized Orchestrator plus static handoff packets with
a shared, verified, auditable context substrate that parallel agents read and write directly.

### Added

- A typed, six-kind shared-context note schema with a provenance fence, written through a single
  sanctioned path (`context-io`) that is atomic, append-only, and byte-reproducible.
- A lock-free, file-based task queue: agents claim work atomically and build on one another's
  verified progress without routing through a central head.
- Verify-before-write admission: a finding is only admitted to the shared context after it carries a
  live GREEN verdict from the §14 quality gate — the gate is the un-cheatable verifier, and the
  `verified_by` stamp refuses self-set and hollow stamps.
- Dialable memory and trajectory compaction, with a load-bearing-field carve-out so verified
  findings and required failed attempts are never silently dropped.
- Governance-on-a-dial: enterprise human-admission and audit-retention tiers layered over the
  decentralized substrate, with the safety floor left un-dialable.

### Changed

- Parallel execution with the Orchestrator acting as decomposer and scheduler. Claude Code is the
  primary path (it can spawn agents); the four non-spawning host CLIs degrade gracefully to a
  sequential mode over the same shared context.
- All roles and workflows rewired onto the shared substrate; the static handoff templates are being
  removed and the traceability trail migrated onto the new context.
- Installing a repository now renders that repository's Claude Code sub-agent adapters from that
  repository's own `.grugops/factory.config.json`, so a `models` block finally reaches the adapters
  the repository's session loads; `--check` names every adapter a configuration edit has not been
  re-installed into yet, and a repository whose `models` block is refused keeps the adapters it had
  rather than silently receiving the default assignment. Two consequences are worth stating for
  existing users: every adapter installed before this change is reported stale by `--check` until
  the repository is re-installed, and `--strict` promotes that warning to a failure, so a job
  already running `--check --strict` goes red until the re-run; and a checkout that cannot run the
  render — a partial checkout missing the modules the render needs — now installs no sub-agent
  adapter at all, where before it installed the ones the kit shipped.

### Removed

- The `autonomy` configuration scalar (`diff` / `branch` / `pr`) is retired. It graded three steps
  in prose and no mechanism read it. It is replaced by the per-checkpoint `checkpoints` object,
  whose cells are enforced: each key is one declared human stop and each value is `block`,
  `notify` or `off`. There is no coexistence mode — the structure validator refuses a
  configuration that still carries the retired key, and the refusal names the replacement.

  **Migrating an existing repository.** The translation is mechanical, published as a table in
  `agent-factory/config/factory.config.md`: the old grade split into two independent stops, so
  `diff` becomes `commit_to_branch: block` + `open_pr: block`, `branch` becomes
  `commit_to_branch: off` + `open_pr: block`, and `pr` becomes `commit_to_branch: off` +
  `open_pr: off`. Delete the `autonomy` key and write the two cells its row names.

  **The installer reports; it does not rewrite.** Installing over a repository whose configuration
  still carries the key prints a line naming the key and pointing at the translation table, and
  leaves the file byte-identical. Editing a user's declared intent without asking is the opposite
  of this project's posture, so the edit stays with the human.

_Deferred at this tag: the A3/DOG-02 live dual-path parity retirement waits on a captured live
run (GAP-D1)._

## [1.2] - 2026-06-16

**SDLC Depth, Quality Discipline & Browsable Docs** (phases 10–19, 38 plans). Made the delivery
lifecycle senior-grade and trustworthy end-to-end.

### Added

- A 17th persona: a senior frontend/UI role plus a UI design-to-build workflow (WCAG 2.2 AA), with
  the Orchestrator routing UI work to it.
- Test-first by default: a declarative Given/When/Then acceptance contract (BDD, with Three
  Amigos / Example Mapping) and a red-green TDD double-loop, both config-dialed.
- An OWASP ASVS 5.0 security-audit workflow plus a generated, leveled L1/L2/L3 checklist (from a
  pinned source), with the ASVS level config-dialed and clear-voice findings.
- A browsable docs catalog that self-discovers the finished kit and emits a deterministic in-repo
  markdown catalog, guarded by a fail-closed freshness gate that fails red on drift.
- Automated UI/E2E testing (Playwright) plus visual regression and accessibility checks, wired into
  the quality gate.
- Install `--migrate` and `--update` modes (never-delete-first), plus a single opt-in deletion path.

### Changed

- All 16 roles deepened to senior judgment in place, sharper-per-token, with the terse caveman voice
  preserved unchanged across the rewrite.
- The §14 quality gate converged onto a single source and now runs lint, Playwright UI/E2E, visual
  regression, and a structured-justification test-integrity checker the agent cannot self-author.
- The entire tooling and script layer migrated to a TypeScript zero-build foundation: `tsc`-compiled
  committed `.js`, freshness-checked so the output cannot drift from its source, cross-platform, with
  Node 22+ as the install prerequisite and dev dependencies never shipped to host machines.

## [1.1] - 2026-06-08

**Install & Distribution** (phases 7–9, 14 plans). Redesigned the install experience.

### Added

- A two-root installer that resolves `$GRUGOPS_HOME`, copies the read-only kit there, and
  materializes the resolved absolute kit path into the standalone adapters while seeding per-repo
  state without clobbering user content.
- A `--check` doctor that resolves and stats every referenced path.
- A two-root-aware validator that refuses to false-green in the dev checkout or with `$GRUGOPS_HOME`
  unset.

### Changed

- Redesigned the install to a shared-location, two-root architecture: the read-only kit installs
  once to `${GRUGOPS_HOME:-$HOME/.grugops}` and each target repo keeps only per-repo state.
- Rewrote roughly 31 role, workflow, and adapter files so every reference resolves to the correct
  root (kit versus state), gated to zero stray references.

### Fixed

- The three v1.0 dogfood pains: the kit never arriving in the target, the wrong target being
  written, and fragile symlinks.

## [1.0] - 2026-06-04

**MVP — Full Agent Factory v2** (phases 1–6, 34 plans). The initial build of the complete Agent
Factory v2 spec, proved end-to-end by an idea-to-PR dogfood across both dispatch paths.

### Added

- 16 role prompts (Orchestrator plus the core and enterprise packs) and 14 lifecycle workflows with
  dual Kanban/Scrum cadence and a bounded backpressure quality gate.
- Shared I/O contracts: handoff templates, gate checklists, and a memory-bank seed.
- The config dial (`factory.config.json` with lean defaults), a visible Kanban/Sprint board, and a
  traceability trail.
- Thin per-tool adapters for the five host CLIs, plus both Claude Code distribution forms
  (standalone `.claude/` and the plugin with marketplace catalog).
- Idempotent, additive, reversible installers.
- A mechanical PreToolUse prod-deploy guard hook that denies deploys without named human approval and
  fails closed.
- A structure validator that never fabricates a pass, plus brand and legal collateral.

[Unreleased]: https://github.com/abitwise/grugops/compare/v3.0.0...HEAD
[3.0.0]: https://github.com/abitwise/grugops/compare/v2.2...v3.0.0
[2.2.0]: https://github.com/abitwise/grugops/compare/v2.1...v2.2
[2.1.0]: https://github.com/abitwise/grugops/compare/v2.0...v2.1
[2.0]: https://github.com/abitwise/grugops/compare/v1.2...v2.0
[1.2]: https://github.com/abitwise/grugops/compare/v1.1...v1.2
[1.1]: https://github.com/abitwise/grugops/compare/v1.0...v1.1
[1.0]: https://github.com/abitwise/grugops/releases/tag/v1.0
