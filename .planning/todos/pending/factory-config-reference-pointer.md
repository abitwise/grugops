---
title: Point users at the config reference from the installer notes and the README
created: 2026-12-15
severity: low
area: install/install.ts (closing notes), README.md step 1
found_during: phase 48, after the 3.1.0 release; the maintainer asked "should we add info in readme or installer about ~/.grugops/agent-factory/config/factory.config.md ?"
audit_acknowledged:
  milestone: v3.1
  at: 2026-12-15
resolves_phase: 49
---

## What

A fresh `npx grugops@3.1.0 --claude --yes` creates `.grugops/factory.config.json` in the repository, but the closing `-- notes --` block never names it or its field reference (read in the 48-12 scratch install output). The README names only `.grugops/factory.config.json`; the docs link the reference as `agent-factory/config/factory.config.md`, a path in the grugops checkout. After an npx install that file is at `~/.grugops/agent-factory/config/factory.config.md`, which the next update replaces.

## Suggested fix

1. Installer closing notes, one line: "Settings: edit `.grugops/factory.config.json`. Every field is described in `<kit>/config/factory.config.md` (replaced on update; do not edit it)." Print the resolved kit path.
2. README step 1, the same sentence beside "The shared kit lands in `~/.grugops`".

Needs a test for the installer note, a claim-registry row for the README line, and the public-docs vocabulary and banned-claims count pins moved. Ships in 3.1.1 or the next minor.
