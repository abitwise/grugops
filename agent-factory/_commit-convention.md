---
kind: convention
tier: core
---
# Commit convention

Single source for HOW the factory commits its artifacts. Every workflow's `## Commit`
step references THIS file by path; nobody else restates the branch guard or the message
format. grug write the trail down — tickets, board, rendered trace files, metrics, and context notes
are only an auditable trail once they are committed. An uncommitted artifact is not proof.

## (a) Branch guard

This part is stated in **clear voice — it is a safety topic.**

Before any commit, read the current branch:

```sh
git rev-parse --abbrev-ref HEAD
```

Compare it to the **protected list**. There is no `protected_branches` key in
`.grugops/factory.config.json` today, so the DEFAULT protected set is
`{ main, master }`. If a project adds a `protected_branches` array to that config, union
those names into the default set. Add the delivery target as well: `delivery.target` in
the same config is always in the set, whatever `delivery.flow` says. Without that key it is the
branch Workflow 05 step 7 finds: `main`, or the repository's default branch where neither this
clone nor its remote has a `main`. Add the protected base in the same way: `delivery.pr_base` in
the same config, when it is set, is always in the set too, whatever its name is. Add the
repository's default branch too, also when work lands on another branch. For each remote,
`git symbolic-ref --quiet refs/remotes/<remote>/HEAD` prints its name from the copy in this
clone. The ticket's own working branch and a name that starts with `grugops/` do not count,
because a host takes the first pushed branch as its default.

A `grugops/batch-<n>` branch is a frozen copy of the integration branch, not a working branch.
Nobody commits on it. It moves only as the integration-branch workflow
(`agent-factory/workflows/21-integration-branch.md`) says.

When the command prints `HEAD` and exits `0`, no branch is checked out. Treat that like a protected
branch, because no branch would hold the commit. Only a rebase that you started on a working branch
goes on with `git rebase --continue`: it ends on that branch.

If the current branch is protected, **do NOT commit.** Create or switch to a working
branch first, named `grugops/<workflow>-<id>` (for example `grugops/idea-to-epics-ABC`,
`grugops/ticket-to-pr-ABC-001`), then commit there:

```sh
git switch -c grugops/<workflow>-<id>   # then stage and commit on this branch
```

While Workflow 17 session start step 4 calls for a fresh worktree,
never switch the main checkout's branch to meet this guard. Commit a worktree agent's records
through its worktree instead, per Workflow 17 `## Commit`.

Never commit `.grugops/install.json` or a new text of it, because it holds the paths of this
machine. Before each commit, run
`git diff --cached --name-only --diff-filter=d -- .grugops/install.json`. When it prints the name,
first do what "The installer's record" in Workflow 00 step 12 says. It prints no removal, because
some workflow steps take the file out. Before you open an existing branch in the main checkout, do
what Workflow 05 step 7 says about the installer's record.

Agents commit to a **working branch only** — never to a protected branch.

This set is the **commit side**, and it does not change with `delivery`. Every commit goes to
a working branch. The one write an agent makes to `target` is the landing merge of Workflow 05
step 8 (`agent-factory/workflows/05-pr-quality-gate.md`), and only when `delivery` allows it.
§(c) states which merges that is. The gate's records are committed on the working branch
before that merge, so they land with it (Workflow 05 step 8). From a fresh worktree, they reach the
working branch through that worktree first. Under the integration-branch model an agent also creates
the local `target` and fast-forwards it, as Workflows 05 and 21 say; neither makes a commit.
Without the model, an agent makes only a missing local branch, from its fresh remote copy, while
no `delivery.target` is written. It is the branch Workflow 05 step 7 found, or the default branch
setup looks up (Workflow 00 step 12).

## (b) Commit message format

Use the Conventional-Commits shape, consistent with this repo:

```
type(scope): summary
```

`type` is one of `feat | fix | docs | refactor | test | chore | style | perf`. `scope`
names the area (e.g. `factory`, `board`, `trace`, `ticket`, the workflow id). `summary`
is one short line in the imperative.

Examples (grug commit small, grug commit clear):

- `feat(ticket): grug cut ABC-001 ticket with acceptance criteria`
- `docs(board): grug move ABC-001 into In Review, commit rendered trace`
- `chore(metrics): grug record cycle time after the daily sweep`

Keep the format line itself precise; the caveman flavor lives only in the summary text.

## (c) Who merges and who deploys

This part is stated in **clear voice — it is a safety topic.**

**Agents merge only where the delivery setting a named human chose allows them to, and never merge a branch that setting leaves protected. Agents never deploy to production without named human confirmation. The git host is the hard floor for every branch and environment protected there.**

This is the **merge side**. The `delivery` setting in `.grugops/factory.config.json` decides
it; the commit side in §(a) stays as it is.

- With `delivery.merger: human`, the default, agents merge nothing. The factory's job ends at
  a committed working branch and a pull request, and a named human merges it.
- With `flow: pr` and `merger: agent`, an agent merges only the ticket's pull request into
  `delivery.target`. It merges through the git host, never around its rules.
- With `flow: local-main`, an agent merges only into the local `target`. It pushes `target`
  only when `delivery.push_main` is `true`.
- With `delivery.model: integration-branch`, an agent merges only into the integration branch,
  `delivery.target`: locally, or through a ticket's own pull request. The model is the permission
  to push the integration branch and the batch branches, after the checks Workflow 05 step 8 names,
  and it gives no other permission to push. An agent never merges into `delivery.pr_base` and never
  pushes it. A human always merges the pull request into it, whatever `delivery.merger` says.
- Under every setting, every other branch stays protected. The git host is the hard floor for
  every branch it protects.

Lowering `checkpoints.protected_branch_merge` drops only the speed bump and the record. It never
permits a merge or a push that `delivery` does not allow.

A named human (or a human-confirmed pipeline) deploys to production.

This is enforced by two complementary layers:

- **The commit side (this convention).** The branch guard above REDIRECTS a commit away
  from a protected branch onto a `grugops/<workflow>-<id>` working branch. A convention
  can redirect; that is why the commit-side safety lives here.
- **The push side (the git host).** Branch protection or rulesets on the protected branches
  (`main`, `master`, `release/…`) refuse a push that belongs to no pull request, a force push and a
  merge without an approving review, each where its rule is set; that is the hard floor. Whether a
  host also refuses a direct push of the commits of an open pull request that needs no approval is
  `UNKNOWN - verify`, and no grugops text gives an agent leave for one. The installer's Claude Code `git push` and
  `gh pr merge` ask rules are a speed bump in front of it, and they follow `delivery`
  (`install/README.md` §5(b)): they cover the usual spellings and are not a security boundary.
  Neither can redirect a commit onto a safe branch; both can only stop it.

For a deploy, the hard floor is the production deployment environment, and only while
every production deploy runs as a job that references it and the deploy credentials live solely in
it: a stored deploy secret lives only in its secrets, and an OIDC trust policy for the deploy
accepts only tokens whose subject names this repository and that environment.

**Hook decision (why `git commit` is governed by this convention alone):** grugops ships no
Bash hook at all; the Bash command guard earlier releases shipped was retired by 33.1 D-17. So
nothing mechanical gates `git commit`, and nothing should: a gate can only block, and the correct
behavior for a commit attempted on a protected branch is to SWITCH to a working branch and
proceed, which only this convention can do. The commit side lives in this convention's branch
guard, and the push side lives with the git host.
