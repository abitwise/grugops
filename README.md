```text
          ____ ______ __  ______ ____  ____  _____       (
         / __ `/ ___/ / / / __ `/ __ \/ __ \/ ___/      )\
    ____/ /_/ / /  / /_/ / /_/ / /_/ / /_/ (__  )    ( /  )
   /____\__, /_/   \__,_/\__, /\____/ .___/____/      /   (
       /____/           /____/     /_/              (  /\  )
                                                     \/  \/
```

<!-- claim: C-28-069 -->
# grugops — Specialist agents. Shared context. Coordinated work.

<!-- claim: C-28-070 -->
grugops gives the coding agent you already use a team of specialist roles for software delivery. One Orchestrator splits each request into subtasks on a shared queue and claims each one for a role agent, which does one job within hard limits and publishes what it found as notes to a shared verified context. A quality gate checks the work and makes a recommendation, and the workflows land a change only as the delivery setting a named human chose allows and leave every production deploy to a person. The roles, workflows, board and trace are plain markdown files you can read and diff.

## Quickstart

<!-- claim: C-28-004 -->
grugops version `3.1.0`.

<!-- claim: C-28-005 -->
1. **Install** — inside the repository you want grugops in, run one pinned command (Node 22+). It installs at the repository's git top level, without cloning grugops, with an idempotent, additive and reversible installer:

   ```bash
   npx grugops@3.1.0 --claude
   # other agents: --codex --antigravity --opencode --copilot --pi (any mix, one flag each)
   ```

   In Windows PowerShell 5.1, type `npx.cmd grugops@3.1.0 --claude`. The shared kit lands in `~/.grugops`; your repository gets only per-repo state. Settings live in `.grugops/factory.config.json`; every field is described in `<kit>/config/factory.config.md` (`~/.grugops/agent-factory/config/factory.config.md` by default), and the installer's closing notes print that path. To install from a checkout instead (contributors, offline use), see [install/README.md](install/README.md).

<!-- claim: C-28-006 -->
   The installer never overwrites or deletes your content; re-running it is safe, and `npx grugops@3.1.0 uninstall --claude` removes only what was added. Add `--dry-run` to any of these commands to preview the changes first.

<!-- claim: C-28-092 -->
   **Upgrading from a repository installed before 3.0:** run `install --migrate` first, `npx grugops@3.1.0 --migrate`, which moves the planning state to the current layout; see [docs/pre-v3-state-layout.md](docs/pre-v3-state-layout.md).

<!-- claim: C-28-112 -->
   **Upgrading from 3.0.x:** the `checkpoints.open_pr` key is retired. The structure validator refuses a config that carries it, and the installer reports it, leaves the file untouched and goes on. Delete the key from `.grugops/factory.config.json`, and choose a `delivery` setting if the default, a pull request a person merges, is not what you want. The install and `--migrate` now run only inside a git repository; where there is none, run `git init` first.

<!-- claim: C-28-091 -->
   **Claude Code only: install as a plugin.** In Claude Code, run `/plugin marketplace add abitwise/grugops#v3.1.0`, then `/plugin install grugops@grugops`. The plugin gives the `/grugops:<cmd>` skills, but not the per-repository state or the `tools/grugops/` programs the queue needs, so run the npx install in the repository as well.

2. **Drive it** — start a session in your coding agent; what to type on each host is the start table in [docs/usage.md](docs/usage.md#start-a-session), and every flag is in [install/README.md](install/README.md).

## How it works

- [You make a request](docs/how-it-works.md#you-make-a-request) in the coding agent you already use.
- [The Orchestrator splits it](docs/how-it-works.md#the-orchestrator-splits-the-request) into subtasks on a [shared queue](docs/how-it-works.md#the-queue-and-claims).
- [Role agents do one job each and publish notes](docs/how-it-works.md#role-agents-publish-notes) to the shared verified context.
- [A gate checks the work](docs/how-it-works.md#the-gate-recommends) and makes a recommendation.
- [The delivery setting you choose decides who merges](docs/how-it-works.md#who-merges-and-who-deploys), and a person confirms each production deploy.

## Where to go next

- [The core concept](docs/concepts.md): the ideas behind the kit.
- [How grugops works](docs/how-it-works.md): one request, step by step.
- [Usage](docs/usage.md): start a session and get each job done.
- [Upstream sources](docs/upstream-sources.md): read an upstream design source at a pinned commit, and ask it for what it lacks.
- [The consultant](docs/consultant.md): ask for a second opinion from one consultant or a panel of lenses.
- [Reference](docs/reference/README.md): every role, workflow and skill.
- [Install guide](install/README.md): every installer flag.
- [All docs](docs/README.md): the docs index.

## Safety guarantees

<!-- generated: guarantees-pointer -->
Which safety claims hold in the grugops source checkout at its default settings: [`docs/GUARANTEES.md`](docs/GUARANTEES.md). Your own floors are set in `.grugops/factory.config.json`.

## Changelog

<!-- claim: C-28-009 -->
The release history lives in [`CHANGELOG.md`](CHANGELOG.md) and follows Keep a Changelog.

## Acknowledgements

grugops is inspired by **The Grug Brained Developer** (https://grugbrain.dev) by Carson Gross —
the philosophy of fighting complexity with simplicity. grugops is an independent project and is
not affiliated with or endorsed by the author; we simply stand in that lineage. Thank you, grug.

---

_grugops is an independent, open-source developer tool. "grugops" uses "grug" in the
software-culture sense (the grug-brained-developer philosophy). grugops is **not affiliated
with, endorsed by, or connected to** the "Grug" children's book series by Ted Prior or its
publishers. All grugops artwork is original._
