---
kind: contract
contract: board-grammar
requirement: DASH-01
---

# Contract: the board grammar (DASH-01)

This document is the authoritative schema for `memory-bank/plans/board.md` — the single source of WIP truth
in a grugops repository. The schema is written in clear professional voice because it is a trace
and safety surface: the board is what a human reads to learn where work stands, and a parser that
quietly reinterprets it reports a state nobody wrote.

The only sanctioned reader of this grammar is `scripts/board-model.ts` (compiled to
`scripts/board-model.js`). No other module parses board headings or board rows. A second reader
would be free to disagree with this one, and a disagreement between two parsers is invisible until
it has already misreported the board.

The posture here is admission, not interpretation. A small canonical form is stated below, a
document written in exactly that form is admitted, and every other byte is refused by name. The
parser is never widened once per counter-example. Refusal is loud: a refused line is reported with
its line number, so a human sees what the projector declined to read.

## Headings

A **column heading** is a level-two ATX heading whose suffix is one of exactly three forms. The
suffix count is pinned two-sided in `scripts/board-model.ts` as `HEADING_SUFFIX_COUNT`. A fourth
form is a decision recorded here first, never a bumped constant.

| Form | Shape | Column kind | Numbers carried |
|------|-------|-------------|-----------------|
| Limited | `## <Name> (WIP <live>/<limit>)` | `limited` | `claimedLive`, `limit` |
| Unlimited | `## <Name> (WIP unlimited)` | `unlimited` | none |
| Blocked | `## Blocked (visible, time-tracked)` | `blocked` | none |

```markdown
## In Development (WIP 1/3)
## Backlog (WIP unlimited)
## Blocked (visible, time-tracked)
```

Rules that bound the three forms:

- `<Name>` is whatever precedes the suffix, trimmed. Two headings whose names match remain two
  separate columns, in the order they appear on disk.
- The Blocked form admits the single name `Blocked`. A heading such as `## Stuck (visible,
  time-tracked)` opens no column.
- A level-two heading whose suffix matches none of the three forms is a **non-column heading**. It
  opens no column, it closes any column already open, and its own lines belong to a non-column
  section. `## Columns (spec §6.1)`, `## Conventions` and `## Notes (bootstrap, 2026-06-05)` are
  all non-column headings.
- A heading at level three or deeper never opens a column, and never closes one.
- The heading scan is anchored at the start of the line. An indented heading opens no column,
  because indented example boards appear inside documentation blocks in this very file's sibling,
  `memory-bank/plans/board.md`.
- A comment-blanking pre-pass runs before the heading scan, so a heading inside an HTML comment is
  invisible to this grammar. See the Comments section below.

`## Blocked (2)` is **documented non-grammar**. The pre-Phase-32 builder specification showed that
shape, so it appears in real trees. It fails every form above, so it opens no column and its rows
are reported as unparsed lines. The projector shows the refusal rather than guessing at intent.

### Two deviations from the pre-Phase-32 validator, named rather than discovered

`scripts/validate-agent-factory.ts` carried its own column parser until Phase 32. It stripped
`\s*\(WIP[^)]*\)\s*$` from a `##` line and trimmed what was left. That helper is deleted and the
validator now imports this grammar, and the two behaviour changes the swap makes are recorded here
so a reader meets each as a decision rather than as a surprise.

| Heading | The old helper saw | This grammar sees |
|---------|--------------------|-------------------|
| `## Blocked (visible, time-tracked)` | a column named `Blocked (visible, time-tracked)`, so a ticket with `column: Blocked` was reported as being in no board column | the column `Blocked` |
| `## Columns (spec §6.1)` | a phantom column named `Columns (spec §6.1)`, which a ticket could claim and pass membership | a non-column heading, opening no column |

Both are defect fixes and both change what the validator reports. The kit's own board carries both
headings, so both defects were live on every repository the kit installs. What is preserved
unchanged is the rule that motivated the old helper — exact-name equality after the suffix strip,
never a bare prefix match — and the two board-to-ticket messages the validator prints.

### Column names and ticket status

A ticket file names its column in frontmatter as `column:` and its status as `status:`. The status
is the kebab-case form of the column name, computed by `kebab()` in `scripts/board-model.ts`.
Membership is decided by exact equality of the column name after the suffix strip. A bare prefix
match is refused: the column `In` does not match the heading `## In Development (WIP 0/3)`.

### Ticket documents

A ticket lives at `memory-bank/plans/tickets/<ID>.md` and opens with a frontmatter region between two `---`
lines. The region admits exactly eight keys, and the set is closed. A ninth key is a decision
recorded here first.

| Key | Carries |
|-----|---------|
| `id` | The ticket identifier. Absent, the file name without its extension is the identity. |
| `title` | The one-line description a human reads. |
| `status` | The kebab-case form of `column`. |
| `column` | The board column the ticket claims. |
| `size` | The sizing token, under the scheme `factory.config.json` names. |
| `priority` | The priority token, under the scheme `factory.config.json` names. |
| `epic` | The epic identifier this ticket belongs to. |
| `feature` | The feature identifier this ticket belongs to. |

A key outside that set is refused by name rather than ignored, because ignoring an unknown key
gives a document a second place to hide a value. A key written twice is refused, a region that
never closes is refused, and the remaining two refusals are told apart by what is wrong with the
line. A **control character** inside the region — a C0 byte other than the tab and the newline, or
DEL — is refused as `control-character`. Any other line that is not `key: value` or `key:` is
refused as `unrecognized-line`, **a tab anywhere in the line included**: after the colon, indenting
the line, inside the value or trailing it. A tab is refused because its rendered width is
renderer-dependent, so an indentation-significant region carrying one means different things to two
readers looking at the same bytes — not because nobody writes one. The body beneath the region is
the ticket's prose and is never interpreted.

A document is normalized before the grammar reads it, and exactly two things are normalized: a
single leading byte-order mark is removed, and Windows line endings are folded. Neither is
content — both are what an editor wrote around the document — and the same one authority does it
for board documents and ticket documents alike, so the projector and the structure validator cannot
disagree about what a document's first line is. A **second** byte-order mark is content: a document
carrying one is not a Windows save, and it is refused by the rules above rather than normalized
again.

The reader of this class is `parseTicketDocument` in `scripts/board-model.ts`. It is a different
document class from the kit adapter frontmatter that `scripts/canonical-frontmatter.ts` admits, and
the two key sets are deliberately separate: the adapter schema is the authority for a spawn grant,
and a ticket carries no grant.

The structure validator reads tickets through that one reader, and reports a refused document by
its refusal code without evaluating its column or its status: a value read out of a document the
grammar refused is a guess, and a guess is not a thing to validate a board against. So a ticket
carrying no frontmatter region — which an earlier validator read anyway, taking whatever `column:`
line it found in the prose — is now an error naming `no-opening-delimiter`, and a ticket whose
region names one key twice is an error naming `duplicate-key`, where both once passed silently.

`docs/initial/agent_factory_builder_spec_v2.md` shows a ticket template that disagrees with this
grammar, and agents read it. Its § 6.1 example — introduced as "carries a status line in its front
matter" — is a fence of six bare key lines with **no `---` delimiters**, and it is **documented
non-grammar** in exactly the sense the `## Blocked (2)` heading is. A ticket written in that shape
opens no frontmatter region, so it is refused by name as `no-opening-delimiter`, and since the
structure validator reads tickets through this one grammar that refusal is an error rather than a
warning. What to write instead: the same six key lines, between an opening `---` line and a closing
one, at the top of the file. The specification carries a pointer to this contract beside the
example; this paragraph is the authority it points at.

### Ticket body sections

The eight keys above stay the closed set, and no key is added for ticket detail. Detail that does
not belong on the board row goes in the ticket body, under one of four level-two headings:

- `## Blocked` holds a blocked ticket's reasons, one bullet per reason. Each bullet gives the date,
  who raised it, the reason and the owner who can clear it, for example
  `- 2026-10-21, raised by Software Engineer: waiting on ADR-0007 (owner: Architect/Design)`.
  A ticket waiting on a build request has the bullet
  `- 2026-12-01, raised by BA/PM: waiting on build request BR-3 (owner: human carrier)`.
  A ticket held by a deviation or a floor conflict also has a human-stop bullet, owned by a named
  human. BA/PM writes it on the hand-off and names the role that recorded the observation as its
  raiser. One example is
  `- 2026-12-01, raised by Architect/Design: deviation from upstream DEC-12 (owner: named human)`.
  It names no build request, and only a named human clears it (Workflow 20).
  `agent-factory/contracts/build-request.md` states the forms of a build request.
- `## Board notes` holds text that used to sit in a board row's trailer, copied verbatim.
- `## Upstream` holds exactly the one line `none (build-internal)` when the repository declares
  `upstream` and the ticket implements no upstream ID. A ticket that implements an upstream ID
  cites it on its BA/PM ticket note instead (Workflow 03 step 8). A repository with no `upstream`
  key needs no `## Upstream` section.
- `## Delivery` holds one or more of the four lines `flow: pr`, `merger: human`,
  `review: manual` and `push_main: false`, each at most once. It makes this ticket's landing
  stricter than the project `delivery` setting, key by key, and never looser (D-14). BA/PM may add
  it when writing the ticket, the Tech Lead when planning it, or a named human at any time. Only a
  named human removes the section or a line of it. The structure validator refuses any other
  line. Workflows 04 and 05 apply the section: Workflow 04 before it opens a pull request,
  Workflow 05 before its manual-review step and its landing. Both read the section on `target`
  and on the working branch, as Workflow 05 step 7 says. A working branch that removes a line of
  it, or its heading, never lands by agent (Workflow 05 step 8). Write the heading exactly as
  `## Delivery`. The validator also reads a near-miss spelling, such as `## delivery` or
  `## Delivery ##`, as this section, and refuses the spelling.
  Under `delivery.model: integration-branch` the four lines act as follows. `review: manual` acts as
  always. `merger: human` makes a named human merge the ticket, in the local flow too (Workflow 05
  step 8). `flow: pr` gives the ticket its own pull request into the
  integration branch and never into `pr_base`, after the same base checks (Workflow 05 step 8).
  `push_main: false` alone lands the ticket and holds the push. While the integration branch holds
  that landing and the remote one does not, two branches are not pushed: the integration branch,
  and a later ticket branch that carries the landing. A batch branch that carries the landing is not
  pushed either, also when the remote integration branch holds it. The hold lasts until a named
  human says that this ticket may be pushed. That word covers this landing only: a ticket that lands
  again is held again. To skip one push would be hollow, because the next push carries the ticket. A ticket with both `flow: pr` and `push_main: false` waits until a named
  human merges its pull request or releases the hold. That merge ends the hold for the integration
  branch only. The batch into `pr_base` still waits until a named human says that this ticket may be
  pushed.
  Under this model `Done` means that the ticket landed on the integration branch and was accepted in
  UAT. It does not say that the ticket is released or on `pr_base`: the release check (Workflow 12
  step 1) and the batch report answer that.

The board grammar reads none of these sections. The structure validator reads `## Upstream` when
`upstream` is declared (upstream contract, Citation check), and reads `## Delivery` in every
ticket. Section order carries no meaning, and a ticket with none of them is admitted the same way
as one with all four.

## Rows

A **ticket row** is a top-level bullet carrying a bracketed identifier, one space, and a title.

```markdown
- [ABC-014] Asset allocation chart  (owner: Software Engineer, since: 2026-06-01)
- [ABC-016] Empty-state UI
- [DOG-001] Project scaffold  (epic: EPIC-006, size: M, P0)  — merged 2026-06-06
```

The grammar is `- [<ID>] <title>` and nothing more. Everything after the title is opaque:

- The **parenthetical** opens at the first occurrence of two spaces followed by `(`, and runs to
  its balanced closing parenthesis. Its contents become one opaque string named `meta`. Nothing
  inside `meta` is interpreted, so nested parentheses are preserved verbatim.
- Everything after the balanced close becomes a second opaque string named `trailer`. Nothing
  inside `trailer` is interpreted either.
- A row with no parenthetical is legal. Its `meta` is null and its `trailer` is empty.
- A parenthetical that never closes leaves the whole remainder as the title, with a null `meta`.
  The row stays legal, because an unclosed parenthesis is a typing slip rather than a new shape.
- The row scan is anchored at the start of the line. An indented bullet is not a ticket row.

The two-space gap is what discriminates a real parenthetical from a title that happens to contain
parentheses. A title such as `Login 500 (runtime .env not loaded)` uses one space, so the split
lands on the later two-space group. The rule was measured against 141 rows drawn from two
agent-written boards, the builder specification, and the worked examples in this repository. All
141 rows are admitted under it.

### Identifiers

An identifier opens with a capital letter, continues in capitals and digits, and ends in a hyphen
followed by digits. `ABC-014`, `DOG-001` and `EPIC-006` are identifiers. Any other bracket content
makes the line unparsed.

Where `factory.config.json` carries `id_prefix`, a ticket identifier's prefix equals that value,
and a row whose prefix differs is an unparsed line rather than a conflict. The parser holds no
dial, so the read seam passes the configured value in; with no dial value the prefix rule has
nothing to compare against and every conforming identifier is admitted. Epic and feature
identifiers are exempt, because they carry their own fixed prefixes.

Identifiers prefixed `EPIC` or `FEAT` are a **second class**. They record epics and features rather
than tickets, they are collected separately, and they are never joined against `memory-bank/plans/tickets/`.
Epic rows do not count toward a column's WIP number.

## Comments

Every `<!-- … -->` span is blanked before any heading scan or row scan runs. Blanking replaces each
character of the span with a space, so every line number survives into the reported model. A
comment that opens without closing blanks the remainder of the file, which is the fail-closed
direction: a board renders visibly empty rather than partially and confidently.

The rule exists because `memory-bank/plans/board.md` ships a documentation block carrying a structurally valid
example board, indented by four spaces. Indentation alone is not the defence. One stray left-trim
in a parser would promote that example into live state.

## Update lines

A line matching `_Updated: <YYYY-MM-DD> by <actor>` is an update entry carrying a date, an actor,
and the remaining text. An `_Updated:` line in any other shape is an unparsed line. Update entries
are their own class, so they never become rows.

## Overview and budgets

The board is an overview. It says where each ticket stands and holds no other ticket detail. The
rules below are writing and budget rules, not a grammar change. The reader admits every row shape
the Rows section admits, and the Bounds section is unchanged.

- Each ticket has one row, under the column it is in, written `- [ID] title  (owner, since)`.
  Nothing follows the parenthetical, so the row carries no trailer.
- The owner names who does the work now. It is the role when a sub-agent works the ticket, and
  `named human` when a human holds it: a manual review, a human merge or a sign-off.
- The whole board carries at most one `_Updated:` line.
- A blocked ticket's reasons go in the ticket body, and so does every other ticket detail. The
  Ticket body sections subsection names where each kind of detail goes.
- A ticket moved to Done gets its row as the first row under the Done heading. The Done column
  therefore reads newest first.
- The Done column keeps the most recent `BUDGETS.doneRows` rows. Older rows move verbatim to the
  Done archive, described in The Done archive section below.

### Budgets

Each budget is spelled once, as a key of `BUDGETS` in `install/state-layout.ts`.
`install/state-layout.test.ts` reads this table at run time, located by this heading, and compares
its rows to that object in both directions.

| Constant | Value | Unit | Applies to |
|----------|-------|------|------------|
| `BUDGETS.boardBytes` | 24576 | UTF-8 bytes | the board file |
| `BUDGETS.boardRowChars` | 160 | UTF-16 code units | each ticket-row line of the board |
| `BUDGETS.boardUpdatedLines` | 1 | lines | board lines that begin `_Updated:`, outside HTML comments |
| `BUDGETS.indexEntryBytes` | 200 | UTF-8 bytes | each line of the trace index and the NFR catalog, outside HTML comments |
| `BUDGETS.ticketBytes` | 65536 | UTF-8 bytes | each `.md` file in `memory-bank/plans/tickets/` |
| `BUDGETS.nfrBytes` | 8192 | UTF-8 bytes | each `.md` file in `memory-bank/plans/nfr/` |
| `BUDGETS.buildRequestBytes` | 8192 | UTF-8 bytes | each `.md` file in `memory-bank/plans/build-requests/` |
| `BUDGETS.traceBytes` | 8192 | UTF-8 bytes | each `.md` file in `memory-bank/plans/traceability/` |
| `BUDGETS.progressBytes` | 16384 | UTF-8 bytes | `memory-bank/60-progress.md` |
| `BUDGETS.doneRows` | 20 | rows | rows under the Done heading of the board |

The trace index is `memory-bank/plans/traceability.md`, and the NFR catalog is
`memory-bank/plans/nfr-catalog.md`.

Budgets are checked by the structure validator and by `tools/grugops/state-check.js`. They are not
reader bounds. The reader never refuses a board for a budget, and the Bounds section below states
the only ceilings the reader measures.

No budget has an exemption or grandfather list. A file over budget is reported until a human splits
or trims it. Files under the archive directories, `memory-bank/plans/archive/` and
`.grugops/archive/`, are outside every budget.

### The layout marker

The layout marker is the file `memory-bank/plans/.layout`. Its valid content is exactly
`layout: v3`, with or without one trailing newline. Two normalizations run first, the same two the
Ticket documents subsection states: one leading byte-order mark is removed, and Windows line
endings are folded. Any other content is invalid, for example `layout: v4`, an empty file or a
second line. `install/state-layout.ts` spells the path once as `LAYOUT_MARKER_REL` and the content
once as `LAYOUT_MARKER_CONTENT`.

The marker decides the severity of a budget finding, and nothing else:

- With no marker, every budget finding is a warning. An absent marker is not itself a finding.
- With a marker whose content is invalid, every budget finding is a warning. The marker is
  reported by name as not recognized, and its content is never guessed at.
- With a valid marker, the structure validator reports every budget finding as an error, and
  `tools/grugops/state-check.js` exits 1.
- `tools/grugops/state-check.js` applies the same severity to its index-integrity, trace-freshness
  and move-only findings. A could-not-run is exit 2 whatever the marker says.

A fresh install carries the marker from the seed. Phase 38's `install --migrate` writes the marker
as its last step, so a migrate that stops part way leaves no marker. The marker is a severity
switch, not a security boundary.

## Sections and the line partition

Every line of a board document lands in exactly one bucket. The partition is total and disjoint,
and `scripts/board-model.test.ts` asserts both halves over counts derived independently of the
parser's own loop.

| Bucket | What lands there |
|--------|------------------|
| `columns[].rows` | A legal ticket row under a column heading. |
| `epicRows` | A legal epic or feature row under a column heading. |
| `updates` | A canonical update line, wherever it appears. |
| `preamble` | A content line before the first level-two heading. |
| `nonColumnSections[].lines` | A content line inside a non-column section. |
| `unparsed` | Anything else with content, reported by line number. |
| no bucket | A blank line, and every level-two heading line. |

The parser applies these rules in order:

- A level-two heading is never content. A column heading opens a column, and any other level-two
  heading opens a non-column section. Either one closes whatever was open before it.
- A heading at level three opens nothing, so it becomes a content line of the current section.
- A blank line is never content.
- A canonical update line is an update entry wherever it appears.
- A legal row under a column heading becomes a ticket row or an epic row.
- A legal row outside every column is an unparsed line carrying a null column.
- Every remaining content line is classed by position. Inside a non-column section it is a section
  line, before the first heading it is a preamble line, and inside a column it is unparsed.

`preamble` ends at the first level-two heading rather than at the first column heading. A document
whose only heading is `## Notes (bootstrap, 2026-06-05)` carries no columns at all, and its prose
belongs to that named section.

One shape is named here as **not yet grammar**, so a reader meets it as a decision rather than as a
defect: a bullet nested beneath a ticket row is an unparsed line. A nesting grammar was considered
and not written this phase.

## Conflicts

A conflict is a disagreement between two sources that describe the same thing. The projector
reports every conflict and resolves none. Silent resolution is how a board and a ticket file drift
apart with nobody told.

There are exactly seven kinds. The set is closed, and an eighth kind is a decision recorded here
first.

| Kind | Raised when |
|------|-------------|
| `board-vs-ticket` | A ticket file names a different column, or a status that does not match. |
| `ticket-unplaced` | A ticket file exists with no row on the board. |
| `ticket-duplicated` | One identifier carries rows under two or more headings. |
| `row-without-file` | A board row names an identifier for which the reader holds no admitted ticket document. |
| `wip-limit` | A heading's stated limit differs from the configured limit. |
| `wip-count` | A heading's claimed live number differs from the rows counted. |
| `column-missing` | A configured column has no heading on the board. |

The conflict order is total and deterministic: kind in the order this table lists them, then ticket
identifier, then column, then the line the conflict was derived from. A committed golden whose
order depended on a filesystem listing would fail on another machine for a reason nobody could act
on.

Every conflict carries the same payload: a `kind`, an optional `ticketId`, an optional `column`, an
`expected` value, an `actual` value, and a `source` naming where the expectation came from.

A duplicated row renders under both headings, and the conflict names both. A row with no ticket
file still renders. The projector never hides a line in order to report a conflict about it.

**A conflict that depends on a complete listing is not raised while that listing is not `ok`.**
`row-without-file` and `ticket-unplaced` both assert something about every file in `memory-bank/plans/tickets/`,
so neither is derived unless the tickets source read cleanly. `ticket-unplaced` also needs the
`boardArchive` source to be `ok`, for the reason The Done archive section gives. A conflict derived
from a listing that failed is an assertion about a filesystem nobody read. The badge reports the one thing that is true:
the listing failed. The other five kinds are unaffected — each is a claim about a document that was
read, or about the board and the dial alone.

**The projector never asserts absence about a file it read.** `row-without-file` is raised when a
board row names an identifier the reader could not join a ticket document to — which covers four
different facts, and the conflict's `actual` states which one it is. The presence question is
answered from exactly three sets the reader measured: the identifiers admitted documents declared,
the file stems those same documents came from, and the stems of the entries the reader read and
could not admit.

### The presence table

One row per answer the reader can reach, and the sentence `actual` states for it. This table is the
authority the projector's presence sentences are compared against, in both directions, by
`scripts/board-model.test.ts` — it is read at run time and located by this heading, so a row that
drifts from the code reds rather than being caught by eye.

| What the reader measured about the row's identifier | `actual` says |
|---|---|
| A document declares it. | Nothing — this is not a conflict, and no `row-without-file` is raised. |
| A file of that stem was admitted under a **different** declared identifier, **and that file is the one joined under it**. | `memory-bank/plans/tickets/<id>.md exists and declares the identifier <other>, so it is joined under that identifier and not this one` |
| A file of that stem declares a **different** identifier but **lost the duplicate-identifier contest** for it, so it is joined under nothing. | `memory-bank/plans/tickets/<id>.md exists and declares the identifier <other>, which memory-bank/plans/tickets/<winner>.md claimed first, so it is joined under no identifier` |
| A file of that stem exists and the ticket grammar refused it. | `memory-bank/plans/tickets/<id>.md exists and the reader could not admit it (<code>)` |
| The identifier is in none of the three measured sets. | `no ticket file carries that identifier` |

The last sentence is the only one that asserts a negative, and it is reachable only by falling off
the end of all three lookups — never as the answer a missing measurement happens to produce. A
document the grammar refused also appears in `readErrors` with its path and its refusal code, and a
document admitted under another identifier appears in `tickets[]` under that identifier, so every
fact these sentences state is one a consumer can check for itself. The projector may say it could
not read something; it may not say something is not there when it is.

A file name and a declared identifier are two different facts, so both are published: every record
in `tickets[]` carries `stem`, the file's name under `memory-bank/plans/tickets/` without its extension, beside
the `id` the document declares. They agree for every well-formed ticket. The day they disagree the
board says so under both identifiers: the row's identifier raises `row-without-file` naming what the
file declares, and the declared identifier raises `ticket-unplaced` because no row names it.

**A listed entry whose name leaves no stem is refused by name.** A file named exactly `.md` ends in
the ticket extension and leaves nothing in front of it, so its fallback identity would be an
identifier of zero characters — one no board row can name and no `id_prefix` can admit. It is
reported in `readErrors` under the code `empty-stem` and counted in the refused half of the walk's
partition, rather than admitted under the empty identifier or skipped in silence. Every listed `.md`
entry lands in exactly one half; there is no third outcome.

**Two ticket files claiming one identifier are reported by name, and the identifier is joined
once.** Ticket identifiers are unique, so a second file claiming one is a disagreement between two
documents rather than between a document and the board. It appears in `readErrors` with the code
`duplicate-id`, naming both files and saying which of the two is joined: the first by file name, a
rule that does not move with the order a filesystem lists a directory in. Neither file is modified
and neither is hidden. No conflict is invented for the second file — one identifier produces one
`board-vs-ticket` entry and one `ticket-unplaced` entry, never two identical ones, because every
derivation that consumes the ticket population reads the identifier once.

`ticket-unplaced` stays silent for a refused document. A refused document's identifier is the file's
stem rather than something the document stated, so reporting it as an unplaced ticket would be the
same false claim in the other direction — an assertion that a document nobody could read is a ticket.
Its refusal is reported once, in `readErrors`, where it is true.

Unparsed lines are not conflicts. They are a parser outcome rather than a disagreement between two
sources, so they live in `unparsed[]` and the renderer counts them per column.

### The column set

The board's headings decide which columns exist and in what order. `agent-factory/config/factory.config.json`
supplies the expected limit per column under `wip_limits`. A heading whose limit differs from that
dial raises `wip-limit`, and a dial column with no heading raises `column-missing`. A heading column
absent from the dial is legal, because an unlimited column and the Blocked column carry no limit.

### WIP counting

A limited heading states a live number and a limit. The live number is compared to the rows counted
under that heading, and a disagreement raises `wip-count`. Nothing is corrected. The renderer shows
the claimed number, the counted number and the limit together, so a human sees which one to fix.

Epic rows are a separate class, so they never count toward a column's WIP number.

## Staleness

Reading a source produces one of three outcomes, and the three are distinct.

| Outcome | Meaning |
|---------|---------|
| `ok` | The source was read cleanly, and the value is current. |
| `stale` | The source could not be read cleanly, so the previous good value is carried. |
| `unavailable` | The source is absent. The arm carries no value at all. |

The joined sources are `board`, `tickets`, `queue`, `context`, `traceability`, `config` and,
seventh, `boardArchive`. Each carries its own `readAt` timestamp and its own `stale` record, which
names a reason and the time of the last good read. Staleness is per source, so a missing queue
directory never hides a fresh board.

The header shows one badge naming every stale source and the age of its last good read. The
`--json` document carries the same per-source fields, so a pipeline sees what a terminal reader
sees.

**Absent is a legitimate state, and unreadable is stale.** A repository with no `.grugops/`
directory has no queue, which renders as "no queue" with no badge. An empty `memory-bank/plans/tickets/`
directory is an empty ticket list. A file that existed at the previous read and is now missing is
stale, as is a permission error and a torn read. In each of those cases the previous good value is
carried, and the badge says so. A directory the projector cannot list is stale for the same reason:
only a directory that does not exist is absent.

**A torn read and a file that will not decode are different findings.** A torn read is a statement
about a WRITER: the file changed between the two stats that bracket the read, so no read of it is
trustworthy. A file whose bytes are not valid UTF-8 is `unreadable`, not torn, because nobody
modified it — the bytes arrived and the content cannot be used. It is reported on the first read and
not re-read, since the bytes will not decode differently on a second attempt.

**Every path the projector reads is resolved to its real location and asserted inside the repository
root before it is opened, and a path that resolves outside the root is refused and reported rather
than read.** Resolution follows every link in the path, so a linked directory and a linked file are
the same question. A link whose target is inside the root is read normally, and a path that does not
exist is absent rather than refused.

**The projector arms its filesystem watches against the same resolved root it reads against, and it
opens no watch on a directory that resolves outside that root.** The live view's low-latency path is
bounded by the rule its reads are bounded by, so a linked directory that leaves the tree is refused
once rather than refused for reading and watched for changes. A watch yields names rather than
content, so nothing crosses the boundary either way; the rule covers both verbs because a reader
comparing them finds one answer.

**The watch rule is about the directory a handle would be opened on, at directory granularity.** A
directory is left unwatched when it resolves outside the root, and so is every directory reached
through it — resolution follows the whole chain, so a link one level up takes its descendants with
it. A refused ENTRY inside an ordinary directory is a different fact: a single ticket file, claimed
task or context task that leaves the tree is reported as that source's own refusal and leaves the
directory holding it watched, along with every other directory. The two facts are separate because
one escaping entry is not evidence about the directory holding it, and treating it as evidence takes
the live path away from readable directories nobody planted anything in.

**A directory refused for CONTAINMENT carries no watch record.** A watch record states that a
directory's watch failed and will be re-armed on the next poll tick. A directory refused under
`OUTSIDE-ROOT` will not be re-armed for as long as the refusal stands, and the reader already reports
that refusal against the source it belongs to, so a record here would publish a promise the projector
cannot keep on every frame and in every emitted document, and would put one finding twice into the
list a consumer reads. A failure recorded before such a refusal begins is therefore dropped when the
refusal begins, and a containment condition that clears re-arms the directory on the next tick and
leaves nothing behind. A directory the containment authority could not RESOLVE — an `EACCES` on an
ancestor, an `ELOOP`, an `unreadable` path — is a different fact: nothing else reports it, it can
clear, and it carries a watch record naming its code until it does.

**A refusal names the entry path and the destination it resolved to, and never quotes the content of
a file outside the root.** The refusal appears as a read error against the one source it belongs to,
which is stale for as long as the refusal stands; the other sources are unaffected. The rule is over
PATHS: a hard link created inside the repository to a file whose other name is outside it is a path
inside the root and is read, which the projector records rather than claims to prevent.

**Every claimed task the queue's listing hands the reader becomes either a row or a named read
error.** A task directory with no claim record, a record with no timestamp, a record carrying more
than one timestamp, and an entry whose name the reader will not walk are each reported with their
own code rather than skipped in silence. None of the four makes the queue stale: the reader obtained
what was there and refused it by name, which is a finding about a record rather than about a read.

**Every entry the shared context's listing hands the reader becomes either a task row or a named read
error, and the count reconciles.** An entry whose name the reader will not walk and an entry that is
not a directory are each reported with their own code rather than skipped, so the number of entries
listed equals the number of rows plus the number of reported findings. Neither makes the context
stale, for the reason the queue's rule states. The one deliberate silence is an entry that has gone
away between the listing and the inspection, which resolves itself on the next read.

There is no empty-board output state distinct from zero rows under real headings. A board whose
columns are all empty renders its columns with zero counts. A board that could not be read is stale
or unavailable, and the reader is told which of the two it is.

## Control characters on the way out

**Board content is untrusted input to a terminal emulator, and both output channels are held to that
rule.** A title, a meta, a file path quoted back in a refusal and the repository root taken from the
command line all reach a terminal that acts on control introducers. Every C0 code point, every C1
code point and DEL are removed from the plain frame's cells, from the `--json` document, and from
every diagnostic on the error channel. The C1 range is named explicitly because the 8-bit CSI and
OSC introducers are acted on by common terminals in UTF-8 mode and are not escaped by JSON
serialization, so a document that was serialized and not sanitized carries them verbatim.

**The guarantee about the `--json` document is about what a consumer RECOVERS, not about the bytes
on the wire.** A value read back from one parse of a published document carries no C0 code point, no
C1 code point and no DEL — in every string value and in every object key, at every depth. Keys are
named because a key in that document can be content-derived: the per-column limits the dial records
are keyed by column name.

The values are cleaned before the document is serialized, and that ordering is the guarantee. An
earlier version of this paragraph described the input as an already-escaped sequence and the removal
as a pass over the serialized text. That description was true of the bytes and false of the parse: a JSON
serializer escapes the C0 range into six printable characters and leaves the C1 range raw, so a pass
over the serialized text removes exactly what the serializer did not escape and leaves exactly what
it did. The two are complementary, and a raw escape byte typed into an ordinary ticket title
survived as a real control code point in whatever a consumer parsed. Cleaning before serialization
has the property the other ordering cannot have: it never meets an escaped form, so it can never
alter one.

A removal pass over the serialized text is still applied afterwards, as the backstop on the line
boundary — one document per line is the projector's structure and never content's — and removal
never touches JSON structure, since no structural character is a control character.

What this does not do is follow a value a consumer re-encodes. A sequence that was already text in
the input — somebody typed a backslash, a `u` and four hex digits into a title — is a value the
consumer asked for, and it comes back unchanged rather than being decoded into the code point it
spells. A consumer that serializes a recovered value again with its own serializer and decodes that
result is manufacturing a control character downstream of this guarantee, and a consumer that prints
board content to a terminal sanitizes it for the same reason the projector does.

## Bounds

A large board degrades visibly. It is never refused, and no row is ever dropped.

Two ceilings are measured on every parse, each in a stated unit:

| Ceiling | Unit | Value |
|---------|------|-------|
| Board size | UTF-8 bytes of the input as given | 1,048,576 |
| Longest line | UTF-16 code units | 65,536 |

Passing either ceiling sets `bounds.exceeded`, and the header reports the measured size. A byte
count and a code-unit count disagree on any board carrying characters outside Latin-1, so each
number states its own unit: the header rounds the board size to bytes and prints the longest line as
a grouped count of characters. The snapshot carries both numbers unrounded.

Three opaque strings are held to a cap of 1,024 UTF-16 code units: a row's `meta`, a row's
`trailer`, and an update entry's `text` together with its `actor`. A string held at its cap ends in
a single-character ellipsis, and the record carrying it sets `truncated`. A cut lands before a
surrogate pair rather than between its halves, so no lone surrogate reaches a terminal.

A row's title is not capped. The title is what identifies the row to a human, and the long line
measured in the corpus was a parenthetical rather than a title.

These four numbers are decisions rather than tuning knobs. Raising one to accommodate a board that
grew is the move this contract refuses. The board is trimmed or split instead, and the projector's
job is to make the growth visible.

### The directory listing

A fifth bound sits below the four parse ceilings above and applies to directories rather than to a
document: every directory the projector lists is bounded at 10,000 entries, and the source whose
listing hit the bound is stale with the reason `bounded`.

**Which entries survive the bound is decided by name.** The entries are sorted before the bound is
applied, so a directory carrying more than 10,000 entries yields the first 10,000 by name — the
same entries on every machine, whatever order a filesystem happens to list them in. Two machines
reading one tree therefore report the same ticket set and the same conflicts. Applying the bound
first and sorting afterwards would make the order stable and leave the membership a function of the
filesystem, which is a difference nothing on the screen would show.

### The WIP number

A heading's WIP numbers are read as base-ten integers from an anchored digits-only shape. A heading
whose number is not a base-ten integer fails the heading form, so it opens no column and its rows
become unparsed lines. The number is never rounded, and it is never coerced to zero. A refusal a
reader can see beats a number nobody wrote.

## The Done archive

The Done archive is the file `memory-bank/plans/archive/board-done.md`. It holds the Done rows the
board no longer keeps. It is a board-grammar document, and its only column heading is
`## Done (WIP unlimited)`.

Rows arrive in the archive only through `tools/grugops/state-roll.js`, copied verbatim. The archive
reads newest first: a roll puts the rows it moves above the rows already there, in the order the
board held them. No agent edits the archive by hand.

A ticket whose Done row is archived stays placed by these rules:

- The projector reads the archive as a seventh source named `boardArchive`, with the same
  `parseBoard` grammar it reads the board with.
- Archive rows are placements for `ticket-unplaced` only. A ticket whose only row is in the archive
  raises no `ticket-unplaced`.
- A ticket with a row on the board and a row in the archive is `ticket-duplicated`. A roll that
  copied a row and did not remove it is therefore visible.
- Archive rows never count toward WIP, and they never raise `column-missing`.
- `ticket-unplaced` is derived only while the archive source is `ok`. An absent archive is an empty
  archive, so it places no ticket and suppresses nothing.
- An archive that could not be read suppresses `ticket-unplaced`. The listing-completeness rule in
  the Conflicts section gives the reason: a placement nobody read cannot be denied.
- The conflict kinds stay seven.

The `boardArchive` source is published from snapshot version 3. Version 3 landed with the reader
change and the regenerated golden in one commit (plan 37-12), and the reader joins the seven sources
the Staleness section names.

## Reconciliation and non-goals

Two cross-checks are named here as **not performed this phase**, so a reader meets each as a
decision rather than as an omission. The per-ticket traceability cells — code, tests, UAT, release —
are read as opaque cells rather than joined against the ticket. And the projector states no opinion
about a ticket identifier that is well formed and absent from the trace index; the
validator already warns about that one.

**The trace index and the trace files.** `memory-bank/plans/traceability.md` is a generated index
with one line per ticket. It is a pipe table whose header is `| Ticket | Trace |`. The projector
reads it through its `Ticket` header cell, and every cell stays opaque. The per-ticket trace files
under `memory-bank/plans/traceability/` are rendered from published note refs by
`tools/grugops/trace-render.js`. The projector never opens a per-ticket trace file.

**The NFR catalog.** `memory-bank/plans/nfr-catalog.md` is an index kept by hand, with one line per
NFR file. Each line reads `- [NFR-xxx](nfr/NFR-xxx.md) <category>: <target>`.
`tools/grugops/state-check.js` checks the index against the files in `memory-bank/plans/nfr/` in
both directions. Every line points to an existing file, and every file has exactly one line.

**Which directory entries are records.** The rule covers the NFR and trace directories and the
move-only surfaces. The move-only surfaces are `.grugops/queue/done/`, `memory-bank/50-decisions/`
and their archive folders.

- An entry whose name begins with `.` is not a record. Examples are a directory keeper such as
  `.gitkeep` and operating-system metadata such as `.DS_Store`.
- No index, freshness or move-only rule reads, counts or reports an entry that is not a record.
- The byte budgets measure only `.md` files whose name does not begin with `.`. The ticket
  directory follows the same rule, so a dot-prefixed `.md` file such as `.hidden.md` is never
  measured.
- No ticket identifier, NFR identifier or decision record name begins with `.`, so the rule hides
  no record.

The seed and grugops's own tree carry `.gitkeep` keepers in these directories. The rule is stated
here for that reason, before any checker exists.

`docs/initial/agent_factory_builder_spec_v2.md` lists `web UI, dashboards, SaaS platform` among its
out-of-scope items. This contract serves a read-only terminal projector over files that already
exist on disk. It is not a web UI, not a hosted service, and not a listening socket. It opens no
port, it serves no page, and it writes no file.

`.planning/REQUIREMENTS.md` records the same boundary from the other side. A web renderer over the
published snapshot shape sits under future requirements, deliberately deferred. A write-capable
dashboard and any listening socket sit under the explicit out-of-scope exclusions for this
milestone. The builder specification's non-goal therefore stands unchanged.

That specification also shows a board example that disagrees with this grammar, and agents read it.
Its `## Blocked (2)` heading is **documented non-grammar**. The heading matches none of the three
forms, so it opens no column, and the rows beneath it become unparsed lines the renderer counts and
shows. Those rows are legal row shapes in themselves; what refuses them is the heading above them.

The refusal is loud by design. The alternative is a parser widened once per counter-example until
it admits everything and discriminates nothing.

## The published snapshot version

The snapshot document carries `schemaVersion`, and it is **3**. `scripts/board-model.ts` states the
same number once, as `SCHEMA_VERSION`, and the committed golden at
`scripts/fixtures/board-snapshot/expected-snapshot.json` carries it a third time as a measured value
rather than a typed one.

One rule governs it: **any change to the published shape moves this number and regenerates the golden
in the same commit.** An added field, a removed field, a reinterpreted one and a changed conflict
kind set are alike under it. A consumer therefore decides from the number alone whether the document
it holds is the shape it was written against, which is the only thing a version is for. "Additive"
describes what a change costs a tolerant consumer; it has never described what it costs this number.

Version 3 added the `boardArchive` source, the Done archive read with the board grammar, so a
ticket whose Done row was rolled off the board stays placed (D-15). Version 2 added `stem` to every
record in `tickets[]`, so the file a ticket came from and the identifier it declares are both
published facts. Version 1 published only the second.

## Provenance

This document is the single authority the board grammar derives from.

- `scripts/board-model.ts` is the only sanctioned reader of a board. It cites this contract in its
  header, and it states in code the shapes this document states in prose. No regular expression is
  restated here, because two spellings of one grammar is the drift class this repository has
  already paid for.
- The parse-oracle corpus derives its legal and illegal axes from the shapes named here. A legal
  axis is a shape this document admits, and an illegal axis is a shape this document refuses.
- The committed golden snapshot derives its fields from the shapes named here. A field the golden
  carries is a field this document states.

A newly admitted shape is recorded here first and implemented afterwards. A counter-example this
grammar refuses is a decision to take, never a pattern to widen.
