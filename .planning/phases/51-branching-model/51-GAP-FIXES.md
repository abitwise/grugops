# Phase 51, fixes of the gap round

A named human ruled on 2026-12-27 that R-51-52 and 29 more items are fixed first (`51-14-RULINGS.md`). This record holds one row for each of these 30 items, and plans 51-15 to 51-19 write them. The planner assumptions PA-7 to PA-17 are open until a named human answers them.

The attacks run in scratch repositories with a local bare remote, on git 2.53.0, under `/var/tmp/grugops-w51/gap`. Nothing is sent to a real host. A test named with G stands in `scripts/integration-branch-git.test.ts`, with T in `scripts/flow-guidance-text.test.ts`, with I in `scripts/install-docs.test.ts`.

## Fixes

| item | severity | plan and task | test | commit | attack before the fix | attack after the fix | result |
|---|---|---|---|---|---|---|---|
| R-51-53 | low | 51-15 task 1 | G `R-51-53: the short name gives the commit of a tag`; T two cases that start with `R-51-53: ` | 7271a63d (test), 019568d0 (fix) | `a06.sh` again as `r53.sh`, beside a tag `develop`. The look for a held ticket exits 0 and prints no file. The merge base exits 0 and prints the commit of the tag. The branch check and the upstream check exit 0 although a ticket merged on the host is missing here. `git switch -C <branch> develop` exits 128 | The look exits 0 and prints the file of the held ticket. The merge base exits 0 and prints the commit of the branch. Both checks exit 1. `git switch -C <branch> refs/heads/develop` exits 0 | Closed. The upstream check keeps the short name in its first argument, because `refs/heads/develop@{upstream}` exits 128. The pushes keep it too, and git refuses them beside such a tag (exit 1) |
