# Phase 50 deferred items

## From plan 50-04

- **Node 22 `cpSync` directory copy and non-ASCII paths on Windows (out of scope for 50-04).** Node 22's C++
  directory copy (`src/node_file.cc` `CpSyncCopyDir`, v22.24.0) passes the source and destination to
  `std::filesystem` as narrow strings. Windows reads them in the ANSI code page, so a path that holds a letter
  outside ASCII lands under another name. Plan 50-04 moved the kit copy in `install/install.ts` (copyKit) onto
  Node's JS walk with a copy-everything `filter`. Two other recursive `cpSync` calls with no filter remain. Neither
  had a red in phase 50:
  - `install/install.ts` renderAdaptersInMirror (`GENERATOR_KIT_SOURCES`, source under `GRUGOPS_SRC`): a kit
    checkout whose path holds a non-ASCII letter would mirror wrongly on Windows. `UNKNOWN - verify` on a live
    Windows host.
  - `scripts/adapters-freshness.ts` (dev and CI only, checkout paths).

  **2026-12-24, plan 50-19: the installer half is closed.** The fault is real, and the temporary folder is enough to
  meet it. On windows-latest, with a temporary folder named `tmp-é-ñ`, the install without the fix ended with exit 3,
  `kit-model: cannot read kit directory ...\agent-factory\roles`, and no role agent file (windows-probe run
  51625829022, head 24734205). With the filter on that copy the same case passed (run 51626155862, head 9abdc97c).

  **Still open, by choice.** These other recursive folder copies have no filter and were left as they are. They are
  developer and CI tools, the user approved the installer only, and the gates that use them run on the Ubuntu leg
  (D-03): `scripts/adapters-freshness.ts`, `scripts/skill-twins-freshness.ts`, `scripts/catalog-freshness.ts`,
  `scripts/now-running-freshness.ts`, `scripts/context-freshness.ts` and `scripts/capture-live.ts`.

## Plan 50-08

- The marker reader's reason text (install/user-file.ts componentState, through install-marker.ts markerUnusableText)
  names the component path it read in the host's native spelling, so on Windows a doctor FAIL line over a linked
  `.grugops` names `C:\...\.grugops` inside the parentheses while its subject, since W50-T211, is spelled with `/`.
  Cosmetic: the line still names the right path and its remedy. Out of the plan's scope (no test reads that spelling);
  a later spelling pass may route the reader's paths through canonicalPathSpelling.

## Plan 50-10

- **Print-and-return skips outside the files plans 50-03 and 50-07 to 50-10 triaged (out of scope for 50-10).**
  Every plan of this phase found cases that print a platform-shape skip row and return, which counts as a pass and
  so never shows in `## Windows-only skips by name`. A crude scan at 8d9982cf (a `console.warn` or `console.log`
  within three lines before a `return`) still matches in test files no 50-0x plan owned, among them
  install/installer-special-files.test.ts (6), scripts/frontmatter.test.ts (14), install/ledger.test.ts (2),
  scripts/claim.test.ts (2), and one each in install/canonical-path, host-entries, installer-kit-home, record-truth
  and target-rules, scripts/adapters-freshness, check-nul-bytes, check-platform-shapes and
  nonblocking-reader-parity. (The same scan also matches in owned files that their plans read: agents-record,
  closing-claims, installer-cross-version, installer-prune and context-io.) Many matches may be ordinary output and not
  a skip; none was read here. `UNKNOWN - verify` which of them are silent skips on Windows. A later pass would read
  each and give the silent ones a W50 id and `ctx.skip`, as plans 50-07 to 50-10 did.

- **Closed by plans 50-13 to 50-15, seen on ci run 51307278980 (main, 8a4681f5; plan 50-16, 2026-12-23).** The census in
  scripts/check-platform-shapes.test.ts read every tracked test file outside scripts/e2e/ and found 37 such sites in 15
  files. Each now ends through `ctx.skip` with a W50 id, or is a tagged and pinned arm of a case that had already
  asserted. The census has no open list and passed on both legs of that run.

- **2026-12-24, plan 50-20: two more silent cases.** 50-VERIFICATION found them after the entry above was written
  (`scripts/check-foundation-guards.test.ts` and `scripts/kit-model.test.ts`). Plan 50-17 fixed them (W50-T262, W50-T263)
  and widened the census by two rules. Seen on ci run 51636620020 (main, bf85c80e): both cases are reported skipped on
  windows-latest, and the census passed on both legs.
  status: resolved

## Plan 50-12

- **Printed skips without a W50 id in the green run (out of scope for 50-12; extends the plan 50-10 entry above).** The
  `test (windows-latest)` job log of ci run 51058299991 (job 157647743100, read with `gh run view --job 157647743100
  --log`) has 116 printed `SKIPPED` lines; 65 carry a W50 id and 51 do not. The ones without an id come from files the
  plan 50-10 entry names: install/installer-special-files.test.ts (`special-files ...` positions), install/ledger.test.ts
  (treeRecord, readKitHomeRecord and backupContentRecord FIFO arms), scripts/claim.test.ts (three FIFO positions),
  install/record-truth.test.ts (three L1 pointer rows), install/host-entries.test.ts (a FIFO Pi settings file),
  install/installer-kit-home.test.ts (a FIFO kit-home record), scripts/nonblocking-reader-parity.test.ts (FIFO and unix
  socket), scripts/check-platform-shapes.test.ts (MIRROR signals-itself), scripts/check-nul-bytes.test.ts (a control
  byte in a name), scripts/frontmatter.test.ts (`loader rejects` cells), and install/install.test.ts:10686 (B2 end-to-end on a case-insensitive temporary filesystem).
  One is confirmed a silent pass: the three L1 pointer cases at install/record-truth.test.ts:453-457 print the skip and
  return, so the JSON report counts them `passed` (WINDOWS.md row 321 stays open for this). Which of the others are a
  whole case returning (a silent pass) and which are one arm of a case that still asserts is `UNKNOWN - verify`. A later
  pass would read each and give a silent one a W50 id and `ctx.skip`, as plans 50-07 to 50-10 did.

- **Closed by plans 50-13 to 50-15, seen on ci run 51307278980 (main, 8a4681f5; plan 50-16, 2026-12-23).** The Windows job
  log (job 158497065200), read with `50-probe-report.mjs --log` against the Ubuntu log, has 97 Windows-only printed
  skip rows and none without a W50 id. The 43 cases that were silent passes in run 51058299991 are reported skipped by
  name. The `loader rejects` lines are printed by both legs, so they are not Windows-only (W50-T252).

- **2026-12-24, plan 50-20: two more silent cases.** 50-VERIFICATION found them after the entry above was written
  (`scripts/check-foundation-guards.test.ts` and `scripts/kit-model.test.ts`). Plan 50-17 fixed them (W50-T262, W50-T263)
  and widened the census by two rules. Seen on ci run 51636620020 (main, bf85c80e): both cases are reported skipped on
  windows-latest, and the census passed on both legs.
  status: resolved

## Plan 50-18

- **The recorded Windows residual "an outside stop of run-bounded leaves its command running" is doubtful (out of scope
  for 50-18).** In windows-probe run 51623453604 a command that had survived the stop was gone right after run-bounded
  exited. The libuv source in Node v22.24.0 gives the reason (deps/uv/src/win/process.c, `uv__init_global_job_handle`):
  a child that is not detached is put in a job object that ends it when its parent exits, however the parent ends;
  processes that child starts are not in that job. So an outside stop would end the command itself and could leave
  what it started. That case was never measured: the two SIGTERM cases failed in plan 50-03 on the missing exit code, before
  their check on the child. `UNKNOWN - verify` on windows-latest. The claim stands in the run-bounded.ts header,
  docs/usage.md, CHANGELOG.md, W50-T184, W50-T185 and
  .planning/todos/pending/windows-run-bounded-external-stop.md. A named human decided that residual, so this plan
  changed none of them.
  - **2026-12-25:** measured by plan 50-23 in windows-probe 51716637629 at e649bb1e: the command itself ends, and a detached process that
    it started still runs. The texts now say so. The human's decision stays as recorded (human item 4 of 50-VERIFICATION.md).
  status: resolved (plan 50-23)

## Plan 50-20

- **An intermittent Windows red, probably a product fault: two different folders can count as one (out of scope for 50-20,
  which writes evidence only).** The case `CONTROL: with HOME naming a regular file the dial holds, as it does today` in
  `scripts/runnable-ref/note-read-sites.test.ts` failed in the Windows leg of the scratch ci run 51609233501 (2c015249).
  It passed in the other eight full Windows legs read since 53c338c1, the closing run 51636620020 included.
  - **Seen:** note.js refused with exit 2 where the case expects 1, because "the working directory is above the home
    directory". It was not: the two paths in the message are in sibling temporary folders.
  - **Read in the code:** `isAboveHome` (scripts/context-io.ts, embedded in note.ts) answers that only on an equal path or
    an equal `dev:ino`. The paths differ, so the `dev:ino` texts were equal. `directoryIdentity` makes that text from
    `statSync(dir)`, which gives the file id as a plain number. A Windows file id has 64 bits and a plain number is exact
    only to 2^53, so two folders made one after the other can round to the same id.
  - **Not measured:** the ids of that run were not printed, so the rounding is inferred. `UNKNOWN - verify` on
    windows-latest, for example by comparing `statSync(dir)` with `statSync(dir, { bigint: true })` over many new folders.
  - **Why it matters:** the release gate now needs this leg, so the red can stop a release. In the failed run the kit
    refused, which is the safe side. By the same code, an equal id further up the walk would end the search and could give
    the kit's lean settings in place of the repository's own.
  - **Candidate fix:** `{ bigint: true }` in `directoryIdentity`, and a look at the other places that compare `ino`
    (install/user-file.ts, scripts/runnable-ref/host-protection.ts).
  - **2026-12-24:** fixed by plan 50-21 as W50-T269, commit ed1a2ae9.
  status: resolved (plan 50-21)
