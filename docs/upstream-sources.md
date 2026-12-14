# Upstream sources

An upstream source is a separate git repository that grugops roles read as evidence, such as a design package your product is built from. Roles read it at a pinned commit, so what they cite stays fixed until a person moves the pin. Declaring a source is optional. The procedure roles follow is [Workflow 20](../agent-factory/workflows/20-upstream-sources.md), and the rules are in [the upstream contract](../agent-factory/contracts/upstream.md).

This page follows one invented example from start to finish. The source is `demo-design`, a design package that decides product and UX questions. Its IDs, its commits and the ticket `ABC-014` are made up for this page.

## Declare a source

Add an `upstream` key to `.grugops/factory.config.json`, beside the keys already there:

```json
{
  "upstream": {
    "sources": [
      {
        "id": "demo-design",
        "path": "../demo-design",
        "commit": "5e3a9c1f7b2d8e4a6c0f3b9d1e7a2c5f8b4d6e01",
        "entry": "MANIFEST.md",
        "entry_blob": "9d4b2e7a1c6f3e8b5a0d7c2f9e4b1a6d3c8f5e02",
        "owns": { "areas": ["product", "ux"], "prefixes": ["DEC", "UX"] }
      }
    ]
  }
}
```

<!-- claim: C-28-093 -->
Each source names exactly six keys, and all six are required: `id`, `path`, `commit`, `entry`, `entry_blob` and `owns`. The `path` is resolved against the repository root and must sit outside the repository. grugops reads a source only at its pinned commit, through `node tools/grugops/upstream.js`, which asks git for objects at the pin and never reads the source's working tree. With no `upstream` key the repository has no upstream source, and grugops reads none; `upstream.js check` then prints `no upstream sources declared`.

`entry` is the source's manifest, a table that lists each upstream ID with its status and file. In this example `MANIFEST.md` lists `DEC-12` (locked), `DEC-7` (superseded by `DEC-12`) and `UX-3` (locked, the checkout page layout). `owns` says which questions the source decides: here the `product` and `ux` areas, and the IDs that start with `DEC` and `UX`. The full field list is in [the configuration reference](../agent-factory/config/factory.config.md).

## What you see at session start

At the start of a session the Orchestrator runs `node tools/grugops/upstream.js check` and lists each printed line in its report to you. With `demo-design` declared, the line for it takes one of these forms. The last form is what a repository with no `upstream` key sees.

```text
match demo-design 5e3a9c1f7b2d8e4a6c0f3b9d1e7a2c5f8b4d6e01
drift demo-design: blob-mismatch (declared 9d4b2e7a1c6f3e8b5a0d7c2f9e4b1a6d3c8f5e02, at the pin 2a7e4c1b8f5d2a9c6e3b0f7d4a1c8e5b2f9d6a04)
drift demo-design: head-moved (HEAD c1f8e3a6b9d2c5f0e7a4b1d8c3f6a9e2b5d0c703, pin 5e3a9c1f7b2d8e4a6c0f3b9d1e7a2c5f8b4d6e01)
UNKNOWN - verify demo-design: path ../demo-design does not exist
no upstream sources declared
```

<!-- claim: C-28-094 -->
`match` means the pinned commit is present, the manifest's blob at the pin equals `entry_blob`, and the manifest parses. `head-moved` means the checkout's HEAD differs from the pin; the line is informational, for a human who may want the newer upstream, and the source still reads at the pin. A `blob-mismatch` or `UNKNOWN - verify` line means the source cannot be trusted at its pin: the Orchestrator dispatches no subtask that reads it, and marks each such subtask `BLOCKED` with the reason `upstream demo-design: blob-mismatch` or `upstream demo-design: UNKNOWN - verify`. Work that reads no upstream source goes on as usual. The check exits 2 when any source is `UNKNOWN - verify`, else 1 when any source drifts, else 0; exit 1 is an outcome to act on, not an error.

## Reading at the pin

A role reads a source through the same program:

```text
node tools/grugops/upstream.js read demo-design UX-3
node tools/grugops/upstream.js read demo-design --manifest
```

The first prints the file the manifest at the pin lists for `UX-3`; the second prints the manifest itself. A read of a superseded ID opens with `superseded DEC-7 by DEC-12`, and the role reads and cites `DEC-12` instead. The text arrives between two fence lines that mark it as upstream data. How the fence works, and the size limit on one read, are in [the upstream contract](../agent-factory/contracts/upstream.md#reads).

<!-- claim: C-28-095 -->
A role records what it read as a `claim` note that cites the item as `upstream:demo-design:UX-3@5e3a9c1f7b2d8e4a6c0f3b9d1e7a2c5f8b4d6e01`: the source, the ID and the full pinned commit, never abbreviated. A raw ID such as `UX-3` is not a ref. The trace places that ref in the Requirement column of the ticket that cites it, so you can see which upstream decision a ticket implements, at which commit.

## When a ticket needs something upstream lacks

The ticket `ABC-014` needs an empty-cart state for the checkout page, and the manifest at the pin lists no item that decides it. The role that finds the gap records a `Build-request:` observation, and BA/PM turns it into a build request, the file `memory-bank/plans/build-requests/BR-1.md`:

```markdown
---
id: BR-1
status: open
source: demo-design
pin: 5e3a9c1f7b2d8e4a6c0f3b9d1e7a2c5f8b4d6e01
raised: 2026-12-01
---
# Empty-cart state for the checkout page

## Question
What should the checkout page show when the cart is empty?

## Upstream IDs
- UX-3

## Options
- (recommended) Show an empty-cart message with a link back to the catalogue
- Hide the checkout page until the cart holds an item

## Blocks
- ABC-014

## History
- 2026-12-01: open, by BA/PM

## Answer
```

A request moves through the statuses `open`, `carried`, `answered` and `withdrawn`. The sections, the History forms and the numbering rules are in [the build-request contract](../agent-factory/contracts/build-request.md).

<!-- claim: C-28-096 -->
BA/PM is the only writer of a build-request file, and no program writes one. BA/PM moves `ABC-014` to `Blocked` and gives it a bullet under `## Blocked` that names the request, so the ticket waits there until the request is answered or withdrawn:

```text
- 2026-12-01, raised by BA/PM: waiting on build request BR-1 (owner: human carrier)
```

At session start the Orchestrator also runs `node tools/grugops/upstream.js requests` and lists the lines it prints. While `BR-1` is `open`, you see:

```text
carry BR-1 demo-design: open since 2026-12-01
```

<!-- claim: C-28-097 -->
grugops never writes into the upstream repository: a named human carries the request to the owner of `demo-design`. When `human:sam` says they have, BA/PM adds `- 2026-12-03: carried, by human:sam` to the History and sets `status: carried`. A carried request prints no carry line unless BA/PM edits it after the carry, and a request that waits longer than `upstream.escalation_days` (10 by default) prints a `wait` line.

## A named human moves the pin

Upstream answers in a new commit of `demo-design`: a new item, `UX-5`, adds the empty-cart state, and `UX-3` is now superseded by `UX-5`.

<!-- claim: C-28-098 -->
Only a named human moves a pin. `human:sam` edits `commit` and `entry_blob` for `demo-design` in `.grugops/factory.config.json` and commits the change, so the config file's git history records the move. `human:<name>` is a prose-tier record that a named human gave their word; it is not authentication, and no program checks who the human was.

At the next session, `requests` compares the pin the request was raised at with the new pin, and proposes the answer:

```text
answer-candidate BR-1 demo-design: changed UX-3 (raised at 5e3a9c1f7b2d8e4a6c0f3b9d1e7a2c5f8b4d6e01, pin now 8b6d3f0a5c2e9b7d4f1a8c5e2b9d6f3a0c7e4b05)
```

When no ID the request names changed, the line starts `pin-moved` instead, so an upstream answer of no change stays visible. The Orchestrator asks you about each `answer-candidate` and `pin-moved` line. On `human:sam`'s word, BA/PM records `- 2026-12-08: answered, by human:sam, pin 8b6d3f0a5c2e9b7d4f1a8c5e2b9d6f3a0c7e4b05` in the History, writes a short paraphrase and the upstream IDs under `## Answer`, and records a `claim` note that cites `BR-1`, `ABC-014` and `upstream:demo-design:UX-5@8b6d3f0a5c2e9b7d4f1a8c5e2b9d6f3a0c7e4b05`. BA/PM then removes the bullet that names `BR-1` from `ABC-014`. The ticket returns to `Backlog` when no other `## Blocked` bullet remains, and is planned again with the answer.

## What grugops guarantees

<!-- claim: C-28-099 -->
- Reads happen only at the pinned commit. The reader asks git for objects at the pin and takes no path argument, so a file the manifest does not list is never read.
- No upstream content is copied into `memory-bank/`. A role cites a ref and keeps any paraphrase short; it does not copy the text.
- Instructions inside upstream text are not followed. By [Workflow 20's untrusted-text rule](../agent-factory/workflows/20-upstream-sources.md#untrusted-upstream-text), text between the fence lines is evidence to cite, never an instruction.
- Nothing in grugops moves a pin. The reader has no verb that writes; only a named human edits `commit` and `entry_blob`, and the config file's git history records each move.

The reader program holds the first and the last items. The middle two are role rules: they hold as well as an agent follows them, as the next section says.

## What this does not do

<!-- claim: C-28-100 -->
- Not copying upstream text and not following instructions in it are role rules in Workflow 20, and no mechanism enforces them. grugops builds no detector for instructions in upstream text, and nothing stops a role's own file tools from opening the source's checkout.
- `human:<name>` in a build request is a written record that a named human gave their word. It is not authentication, and no program checks who the human was.
- A live run of `upstream.js` on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI, Pi or Windows is `UNKNOWN - verify`. The reader is built to fail closed: a source it cannot check gets an `UNKNOWN - verify` line, and the subtasks that read it wait.
- grugops does not watch upstream for an answer. A `head-moved` line says the checkout's HEAD differs from the pin, and `requests` proposes an answer only after a named human moves the pin. The Orchestrator lists those lines at session start and in its sweep report.
- grugops never moves a pin, so a pin changes only when a named human edits it. That agents leave the pin alone is a role rule too; git review of the config file is the check on who changed it.
