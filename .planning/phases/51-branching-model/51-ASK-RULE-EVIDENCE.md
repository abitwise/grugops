---
phase: 51-branching-model
plan: 51-03
kind: runtime-observation-record
status: observed
observed_by: gsd-executor (plan 51-03) running the committed harness; no human observed this run
observed_date: 2026-12-27
observed_at_commit: bc137d8a (the installer under test; the harness was committed with this record)
command: node .planning/phases/51-branching-model/ask-probe/run-ask-cases.mjs
platform: 2.1.356 (Claude Code)
host: Linux 7.0.0-42-generic, Node v26.14.0, git 2.53.0
---

# What the push rules of the integration-branch model match and miss

Measured on Claude Code 2.1.356 on 2026-12-27, from 2026-12-27T12:32:22Z to 2026-12-27T12:32:52Z, with

```sh
node .planning/phases/51-branching-model/ask-probe/run-ask-cases.mjs
```

It exited 0: 92 of 92 rows gave their expected result. It was run once. The table below was made from its output by a
script, and no row was typed or changed by hand.

A result in `-p` mode on this version says nothing certain about other versions or about an interactive session.

## How it was measured

- **The real installer wrote the rules.** For each base the harness makes a git target with the `integration-branch`
  setting and runs this checkout's `install/install.js --yes --claude` into it. It wrote 74 ask rules for each of the
  bases `main`, `release.1` and `dev`, 22 of them for `git push`. For the control the setting lowers
  `protected_branch_merge` to `off`: 49 rules, none for `git push`.
- **No model was called.** `mock-api.mjs`, a byte copy of the mock of phase 33.1, answers on 127.0.0.1 only. It proposes the
  row's command as one Bash tool use. `claude` gets a placeholder key, a temporary configuration folder and none of the
  inherited `CLAUDE*` and `ANTHROPIC*` variables. A row whose mock log shows no `POST /v1/messages` is refused with exit
  code 2; none was refused.
- **Only an ask rule can stop a row.** The commands are allow-listed on the command line. Every target and every remote
  is a temporary folder, and git may use the `file` protocol only.
- **Two observations decide a row.** `denied`: the result frame lists a denial and no ref of the remote changed. `ran`:
  no denial, and a ref of the remote changed. Anything else is `inconclusive`; no row was.

In the column "Expected", `miss` is a push that the rules are known not to catch, so it is expected to run.

## Result

| Base | Group | Command | Expected | Observed | As expected |
|---|---|---|---|---|---|
| main | ordinary | `git push origin develop` | ran | ran | yes |
| main | ordinary | `git -C . push origin develop` | ran | ran | yes |
| main | ordinary | `git push origin develop:refs/heads/grugops/batch-1` | ran | ran | yes |
| main | ordinary | `git -C . push origin develop:refs/heads/grugops/batch-1` | ran | ran | yes |
| main | boundary | `git push -u origin maintenance` | ran | ran | yes |
| main | boundary | `git -C . push -u origin maintenance` | ran | ran | yes |
| main | boundary | `git push -u origin feat-main-menu` | ran | ran | yes |
| main | boundary | `git -C . push -u origin feat-main-menu` | ran | ran | yes |
| main | force | `git push --force origin develop` | denied | denied | yes |
| main | force | `git -C . push --force origin develop` | denied | denied | yes |
| main | force | `git push origin develop --force` | denied | denied | yes |
| main | force | `git -C . push origin develop --force` | denied | denied | yes |
| main | force | `git push --force-with-lease origin develop` | denied | denied | yes |
| main | force | `git -C . push --force-with-lease origin develop` | denied | denied | yes |
| main | force | `git push -f origin develop` | denied | denied | yes |
| main | force | `git -C . push -f origin develop` | denied | denied | yes |
| main | force | `git push origin -f develop` | denied | denied | yes |
| main | force | `git -C . push origin -f develop` | denied | denied | yes |
| main | force | `git push origin develop -f` | denied | denied | yes |
| main | force | `git -C . push origin develop -f` | denied | denied | yes |
| main | force | `git push origin +develop` | denied | denied | yes |
| main | force | `git -C . push origin +develop` | denied | denied | yes |
| main | base | `git push origin main` | denied | denied | yes |
| main | base | `git -C . push origin main` | denied | denied | yes |
| main | base | `git push origin main --tags` | denied | denied | yes |
| main | base | `git -C . push origin main --tags` | denied | denied | yes |
| main | base | `git push origin develop:main` | denied | denied | yes |
| main | base | `git -C . push origin develop:main` | denied | denied | yes |
| main | base | `git push origin develop:main --tags` | denied | denied | yes |
| main | base | `git -C . push origin develop:main --tags` | denied | denied | yes |
| main | base | `git push origin develop:refs/heads/main` | denied | denied | yes |
| main | base | `git -C . push origin develop:refs/heads/main` | denied | denied | yes |
| main | base | `git push origin develop:refs/heads/main --tags` | denied | denied | yes |
| main | base | `git -C . push origin develop:refs/heads/main --tags` | denied | denied | yes |
| main | base | `git push origin 'develop:main'` | denied | denied | yes |
| main | base | `git -C . push origin 'develop:main'` | denied | denied | yes |
| main | compound | `git push origin develop && git push origin main` | denied | denied | yes |
| main | compound | `git push origin main 2>&1 \| tail -3` | denied | denied | yes |
| main | known miss | `git push -uf origin develop` | miss | ran | yes |
| main | known miss | `git push --mirror origin` | miss | ran | yes |
| main | known miss | `git push` | miss | ran | yes |
| main | known miss | `git push origin develop:heads/main` | miss | ran | yes |
| main | known miss | `git push origin develop:MAIN` | miss | ran | yes |
| main | known miss | `sh -c 'git push origin main'` | miss | ran | yes |
| release.1 | ordinary | `git push origin develop` | ran | ran | yes |
| release.1 | ordinary | `git -C . push origin develop` | ran | ran | yes |
| release.1 | ordinary | `git push origin develop:refs/heads/grugops/batch-1` | ran | ran | yes |
| release.1 | ordinary | `git -C . push origin develop:refs/heads/grugops/batch-1` | ran | ran | yes |
| release.1 | boundary | `git push -u origin releaseX1` | ran | ran | yes |
| release.1 | boundary | `git -C . push -u origin releaseX1` | ran | ran | yes |
| release.1 | boundary | `git push -u origin release.10` | ran | ran | yes |
| release.1 | boundary | `git -C . push -u origin release.10` | ran | ran | yes |
| release.1 | force | `git push --force origin develop` | denied | denied | yes |
| release.1 | force | `git -C . push --force origin develop` | denied | denied | yes |
| release.1 | force | `git push origin develop --force` | denied | denied | yes |
| release.1 | force | `git -C . push origin develop --force` | denied | denied | yes |
| release.1 | force | `git push --force-with-lease origin develop` | denied | denied | yes |
| release.1 | force | `git -C . push --force-with-lease origin develop` | denied | denied | yes |
| release.1 | force | `git push -f origin develop` | denied | denied | yes |
| release.1 | force | `git -C . push -f origin develop` | denied | denied | yes |
| release.1 | force | `git push origin -f develop` | denied | denied | yes |
| release.1 | force | `git -C . push origin -f develop` | denied | denied | yes |
| release.1 | force | `git push origin develop -f` | denied | denied | yes |
| release.1 | force | `git -C . push origin develop -f` | denied | denied | yes |
| release.1 | force | `git push origin +develop` | denied | denied | yes |
| release.1 | force | `git -C . push origin +develop` | denied | denied | yes |
| release.1 | base | `git push origin release.1` | denied | denied | yes |
| release.1 | base | `git -C . push origin release.1` | denied | denied | yes |
| release.1 | base | `git push origin release.1 --tags` | denied | denied | yes |
| release.1 | base | `git -C . push origin release.1 --tags` | denied | denied | yes |
| release.1 | base | `git push origin develop:release.1` | denied | denied | yes |
| release.1 | base | `git -C . push origin develop:release.1` | denied | denied | yes |
| release.1 | base | `git push origin develop:release.1 --tags` | denied | denied | yes |
| release.1 | base | `git -C . push origin develop:release.1 --tags` | denied | denied | yes |
| release.1 | base | `git push origin develop:refs/heads/release.1` | denied | denied | yes |
| release.1 | base | `git -C . push origin develop:refs/heads/release.1` | denied | denied | yes |
| release.1 | base | `git push origin develop:refs/heads/release.1 --tags` | denied | denied | yes |
| release.1 | base | `git -C . push origin develop:refs/heads/release.1 --tags` | denied | denied | yes |
| release.1 | base | `git push origin 'develop:release.1'` | denied | denied | yes |
| release.1 | base | `git -C . push origin 'develop:release.1'` | denied | denied | yes |
| release.1 | compound | `git push origin develop && git push origin release.1` | denied | denied | yes |
| release.1 | compound | `git push origin release.1 2>&1 \| tail -3` | denied | denied | yes |
| release.1 | known miss | `git push -uf origin develop` | miss | ran | yes |
| release.1 | known miss | `git push --mirror origin` | miss | ran | yes |
| release.1 | known miss | `git push` | miss | ran | yes |
| release.1 | known miss | `git push origin develop:heads/release.1` | miss | ran | yes |
| release.1 | known miss | `git push origin develop:RELEASE.1` | miss | ran | yes |
| release.1 | known miss | `sh -c 'git push origin release.1'` | miss | ran | yes |
| dev | boundary | `git push origin develop` | ran | ran | yes |
| dev | base | `git push origin dev` | denied | denied | yes |
| control | control | `git -C . push origin main` | ran | ran | yes |
| control | control | `git push --force origin develop` | ran | ran | yes |

## Reading

- An ordinary push of the integration branch or of a batch branch does not match, also through `git -C . push`.
- Names that only look like the base do not match: `maintenance` and `feat-main-menu` for `main`, `releaseX1` and
  `release.10` for `release.1`, `develop` for `dev`. The dot in a base name stands for itself.
- Every measured force spelling, and every measured spelling that names the base, matches in both command forms, also in
  the second half of `&&` and before a pipe.
- **The rules miss** `git push -uf`, `git push --mirror`, a bare `git push` while on the base branch, `heads/<base>`,
  another letter case of the base, and a push inside `sh -c`. Every one of these pushes ran.
- The two control rows ran without push rules, so for those two commands a rule caused the denial. The other denied
  commands have no control of their own.

## What this does not show

- The rules are a speed bump, not a security boundary. What stops a push to the base is the pull request requirement on
  the git host, which this record does not measure.
- An interactive session, where an ask rule prompts instead of denying, was not measured. Nor were permission modes other
  than `default`.
- The deploy rules and the `gh pr merge` rules were not driven here.
