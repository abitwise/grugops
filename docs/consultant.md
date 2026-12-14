# The consultant

The consultant gives a sourced second opinion on a question. A role or a person asks, and the consultant answers from its sources; in panel mode, a few lenses answer and the consultant writes a synthesis of their answers. The procedure it follows is [Workflow 19](../agent-factory/workflows/19-consult.md), its role file is [the Consultant role](../agent-factory/roles/consultant.md), and its catalog page is [Consultant](reference/agents/consultant.md).

This page carries on the invented example of [the upstream sources page](upstream-sources.md): the design package `demo-design`, which owns the `product` and `ux` areas, and the ticket `ABC-014`. The question and the answers below are made up for this page too.

<!-- claim: C-28-101 -->
A consult informs a decision. It never makes one. The consultant writes `claim` and `observation` notes and never a `decision` note. A role or a named human decides, and a later `decision` that rests on a consult cites the consult note.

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
