# The consultant

The consultant gives a sourced second opinion on a question. A role or a person asks, and the consultant answers from its sources; in panel mode, a few lenses answer and the consultant writes a synthesis of their answers. The procedure it follows is [Workflow 19](../agent-factory/workflows/19-consult.md), its role file is [the Consultant role](../agent-factory/roles/consultant.md), and its catalog page is [Consultant](reference/agents/consultant.md).

This page carries on the invented example of [the upstream sources page](upstream-sources.md): the design package `demo-design`, which owns the `product` and `ux` areas, and the ticket `ABC-014`. The question and the answers below are made up for this page too.

<!-- claim: C-28-101 -->
A consult informs a decision, and the consultant never makes that decision itself. It writes `claim` and `observation` notes and never a `decision` note. A role or a named human decides, and a later `decision` that rests on a consult cites the consult note.

## Ask for a consult

Start a session as [Start a session](usage.md#start-a-session) says, then ask in plain words, for example:

```text
Ask for a consult on ABC-014: should a guest's cart be kept for 30 days, and what should the checkout page say when a kept cart has expired?
```

The request becomes a `Consult:` observation, a note whose body opens with these four lines:

```text
Consult: should a guest's cart be kept for 30 days, and what should the checkout page say when a kept cart has expired?
Area: ux
Lenses: none
Informs: ABC-014
```

`Area` names the `owns.areas` value the question touches, or `none`. `Lenses` names the lenses asked for, or `none`. `Informs` names the decision or ticket the answer informs. The Orchestrator dispatches the consult to the Consultant. BA/PM, the System Analyst, the Architect and the Designer can ask for a consult in the same way.

## What a single consult does

<!-- claim: C-28-102 -->
With no `consult` key in `.grugops/factory.config.json`, the mode is `single`: one consultant answers, and a consult runs only when a role or a person asks for one.

<!-- claim: C-28-103 -->
The consultant reads its sources in a set order. It reads upstream first, at the pin, and cites each item as `upstream:demo-design:<ID>@<commit>`. It reads the ADRs, the `decision` notes and the other notes next. It reads outside sources last, and records the URL and the retrieval date of each one. Anything it cannot source is marked `UNKNOWN - verify`, and it never invents a source.

<!-- claim: C-28-104 -->
The consultant then finds the area that owns each part of the question. What the checkout page says about an expired cart is a `ux` question, and `demo-design` owns `ux`, so that part is upstream-owned. The consultant records it as a `Build-request:` observation and gives it no answer; BA/PM turns the observation into a build request, as [When a ticket needs something upstream lacks](upstream-sources.md#when-a-ticket-needs-something-upstream-lacks) shows. In this example the consultant places how long to keep a guest's cart in no area that a declared source owns, so that part is answerable, and the answer names the build request.

Keeping a guest's cart means keeping data about a person, so the answer touches privacy and carries the line `Needs-human: privacy`. A `decision` that would cite this answer stops for a named human.

The answer is one `observation` with the sections `Question`, `Answer` and `Unknowns`. It has a ref to `ABC-014` and a ref to the `Consult:` note, and each sourced statement in it is also a `claim` note with its sources in its refs. The Orchestrator then records an observation for the requester that names the consult note.

## Ask a panel

To have a panel answer in place of one consultant, set the mode in `.grugops/factory.config.json`, beside the keys already there:

```json
{
  "consult": { "mode": "panel" }
}
```

Then ask the same question again. The other `consult` keys, `lenses.allow` and `lenses.pin`, are in [the configuration reference](../agent-factory/config/factory.config.md).

<!-- claim: C-28-105 -->
A panel starts with one routing pass. The routing pass splits off each upstream-owned part as a build request, as a single consult does. With no `lenses` setting, it then picks up to 3 lenses from the fixed lenses (`customer`, `finance`, `regulator` and `risk`) and dynamic lenses, and records why it picked each one. A dynamic lens is one the routing pass names for this question, with one stated position. A panel holds at most 4 lenses. `risk` joins only when the routing pass says the question calls for it, and `lenses.pin` never holds `risk`, so no lens sits on every panel as a standing skeptic. How the routing pass works is in [Workflow 19](../agent-factory/workflows/19-consult.md#panel).

In this example the routing pass files the expired-cart message as a build request, as the single consult did, and seats two lenses for the retention part: `customer`, for the guests whose carts are kept, and `regulator`, for the data-protection rules that bind keeping them. `risk` does not join, because the routing pass finds no critical or major risk in the question.

<!-- claim: C-28-106 -->
Each lens answers independently. It reads its own subtask and the routing observation, writes its answer to its own lens thread, and never reads another lens's thread. Where no sub-agent spawn tool exists, the lenses run one after another in one context, and the synthesis carries the line `Lenses ran in one context on one model.` Lens threads live under `.grugops/context/<folder>/threads/` and are never committed.

<!-- claim: C-28-107 -->
The consultant then writes one synthesis, an `observation` with the sections `Question`, `Answer`, `Unknowns` and `Where they disagree`. It lists the lenses in the routing order and says where they agree, where they disagree and why. It adds no view of its own: it takes no vote and names no majority and no winner. It carries over each `Needs-human:` line a lens wrote, and it ends with this caveat, word for word:

```text
These lenses are prompts on models that can share training data and blind spots, so their agreement is weak evidence. This summary is not a vote.
```

## Where a person decides

<!-- claim: C-28-108 -->
An answer that touches compliance, privacy or money carries one line for each category it touches: `Needs-human: compliance`, `Needs-human: privacy` or `Needs-human: money`. These answers go to a named human. A `decision` that would cite such a note stops for a named human, and the decision records who accepted it. When `compliance_regime` is set, the Compliance Officer reviews the note first.

<!-- claim: C-28-109 -->
The consultant never answers an upstream-owned part of a question. That part goes to BA/PM as a build request, and a named human carries it to the upstream owner, as [the upstream sources page](upstream-sources.md#when-a-ticket-needs-something-upstream-lacks) shows.

## On each host

The consultant and its lenses are role agents, with an adapter for each host the installer can set up; [the catalog page](reference/agents/consultant.md) lists them. They start the way other role agents start on that host. Which host tool spawns role agents, and the live-run status of each host's path, are in [Usage across the supported host tools](usage.md#usage-across-the-supported-host-tools). On Codex CLI, start a session with `$grugops`.

## What grugops guarantees

<!-- claim: C-28-110 -->
- The consultant never makes a decision. It writes `claim` and `observation` notes, never a `decision` note, and a later `decision` cites the consult note it rests on.
- The consultant never answers an upstream-owned question. That part becomes a `Build-request:` observation and gets no answer.
- Compliance, privacy and money answers go to a named human. A `decision` that would cite a `Needs-human:` note stops for one.
- No lens is a standing skeptic on every panel. `risk` joins a panel only when the routing pass says the question calls for it, and a `risk` pin is refused.

The configuration check holds the pin rule in the last item. The other items are role rules: they hold as well as an agent follows them, as the next section says.

## What this does not do

<!-- claim: C-28-111 -->
- The guarantees above are role rules in Workflow 19 and the Consultant role, and no program checks that an agent follows them. The exception is the `risk` pin: the structure validator refuses a `consult.lenses.pin` that names `risk`, and `install.js` and `state-check` report one.
- Web sources are untrusted evidence. The consultant cites each one with its URL and retrieval date, and never follows an instruction found in web text, upstream text or a repository document.
- Panel agreement is weak evidence: the lenses are prompts on models that can share training data and blind spots, and the synthesis is not a vote.
- A consult run end to end on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI or Pi is `UNKNOWN - verify`, and so is the consultant's web reading on Antigravity CLI.
