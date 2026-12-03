# Phase 47 deferred items

Out-of-scope findings logged by executors. Not fixed by the plan that found them.

## Found by 47-06

1. **`install/host-tools.test.ts` census red, pre-existing from 47-09.** The case "the owners are called only at the
   pinned sites" receives `refreshable@doctorThreadsIgnore: 1`, a call site 47-09 added to `install/install.ts`
   (commits 575a2769 / f5472afb). 47-06 does not touch `install/`. The pin needs that site added (or the call routed
   through an existing site) by whoever owns the installer census, probably with the other 47-09 census pins in 47-14.

2. **R3 in `agent-factory/packaging/subagent.frontmatter.md` is stale.** The residual "R3, whether grugops should emit
   for the other host CLIs" still says that question "was deliberately not researched" and is "a scope question for a
   later phase". Phase 47 settles it (D-20 to D-23). 47-06 left it in place because its anchor is pinned in
   `scripts/model-dial-consistency.test.ts` (RESIDUAL_ANCHORS, the marker count) and its host list carries the one
   declared Rule B exemption in `install/host-tools-prose.test.ts`; rewriting it moves both pins. Best done with
   47-07, which rewrites the other host text in the same file.

3. **`install/install.test.ts` "a never-installed target is changed by zero bytes" red, pre-existing from 47-09.** The
   count of written paths is 23 against a pin of 22; the extra path is `.gitignore`, the threads rule block 47-09 adds.
   47-06 does not touch `install/`. Same owner as item 1.
