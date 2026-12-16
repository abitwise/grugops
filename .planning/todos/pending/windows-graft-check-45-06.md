---
title: Run the 45-06 graft-protection check on Windows git when Windows support is added
created: 2026-11-27
severity: low
area: scripts/upstream-git.ts
found_during: phase 45 UAT test 5 (skipped by Olger: "currently skipping windows support, i will add it later.")
audit_acknowledged:
  milestone: v3.1
  at: 2026-12-15
resolves_phase: 50
---

## What

`upstreamGitDescends` runs `git merge-base` with `GIT_GRAFT_FILE` set to `os.devNull` (`\\.\nul` on Windows) and `GIT_NO_REPLACE_OBJECTS=1`, so a local graft file or replace ref cannot fake ancestry. This ran on Linux only (45-06-SUMMARY `UNKNOWN - verify`, research A6).

## Check

On Windows with git and Node 22+, in a checkout of the repo:

```
npm ci
npx vitest run scripts/upstream-git.test.ts -t "grafts file"
```

Pass: "descends: a .git/info/grafts file cutting the parent still gives descendant; plain git is fooled" is green. Its control first proves Windows git honors the graft file. The case is not skipped on win32. Record the result against 45-UAT test 5.
