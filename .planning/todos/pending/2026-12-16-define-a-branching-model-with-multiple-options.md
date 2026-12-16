---
created: 2026-12-16T06:02:51.839Z
title: Define a branching model with multiple options
area: general
severity: medium
files:
  - agent-factory/config/factory.config.md:320-349 (delivery sub-fields)
  - agent-factory/workflows/ (Workflows 04 and 05 read `delivery`)
  - install/README.md §5 (git-host setup checklist)
  - install/fixtures/pre-v3-chess/progress.md:29-84 (a user asked to "set it as branching model"; the config could not carry it)
found_during: after the v3.1 close, 2026-12-16; raised by the maintainer
resolves_phase: 51
---

## Problem

grugops has no branching-model knowledge. The `delivery` setting (v3.1, phase 47.1) says how finished work lands: `flow` (`pr` or `local-main`), `merger`, `review`, `merge_style`, `push_main` and `target`. Work branches are always `grugops/<workflow>-<id>`. Nothing names a branching model such as trunk-based, GitHub flow, GitFlow (`develop` plus release branches) or release branches, and no role knows how the local branch relates to the branch the git host protects.

The maintainer's concrete case (2026-12-16): the current delivery setting is fine, but with branch protection on in GitHub and `flow: local-main` (agents integrate to local `main` without pull requests), there is no easy way to get that work to GitHub as a pull request. `push_main: true` pushes `target`, which a protected `main` rejects. The maintainer suggested a `develop` branch, or a differently named integration branch locally, that then goes to the protected GitHub `main` through a pull request.

`target` already accepts any branch name, so `target: develop` lands work locally on `develop`. But no setting or workflow step then pushes `develop` and opens or proposes the `develop` → `main` pull request, and the kit says nothing about which model the project follows.

An earlier dogfood project hit the same gap: its owner said "everything merges to main in this project, set it as branching model", and the Orchestrator recorded that the config could not carry it (`install/fixtures/pre-v3-chess/progress.md`).

## Solution

TBD. Shape it in discussion. Candidate directions:

- Add a branching-model setting, or extend `delivery`, with named options such as `trunk` (today's `local-main` to `main`), `github-flow` (today's `pr`), `integration-branch` (land locally on `develop` or another named branch, then one pull request from it to the protected host branch) and `gitflow` (`develop`, release and hotfix branches).
- Separate the local landing branch from the host's protected branch, for example `target` plus an upstream branch that the integration branch goes to by pull request, and say who opens that pull request (agent or named human) and when (per ticket, per batch, per release).
- Teach the Release Manager and Workflows 04, 05 and the release workflow the model: branch names, where work lands, how releases and hotfixes are cut.
- Keep the git host as the hard floor: the protected branch is still changed only by a pull request a human, or the delivery setting a human chose, allows.
- Check host facts against vendor docs before options rest on them (GitHub rulesets, `gh pr create` from a pushed branch).
