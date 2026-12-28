---
kind: workflow
order: 12
tier: enterprise
---
# Workflow: Release

## When to use
Run this when a ticket reaches `Ready to Release` and a release must be cut. Release is an enterprise workflow — it runs whenever `mode=enterprise`, and is optional in lean. grug cut release, not corner — but grug never push the big red button alone. The flow: `Ready to Release -> Release Manager -> approval gate -> deploy plan -> (human-confirmed) deploy -> Done`. The deploy gate here is prose. It states who must approve and that the production action is human-confirmed. The mechanical tiers sit outside this workflow. The git host's production deployment environment, with a required reviewer, is the hard floor only when the deploy credentials live solely in that environment. That means a stored deploy secret lives only in its secrets. It also means an OIDC trust policy accepts only tokens whose subject names this repository and that environment. The floor also holds only while every production deploy runs as a job that references that environment. A secret held anywhere else (a repository or organization secret, a CI variable, a runner, a developer machine) can deploy without that reviewer. So can a deploy under a trust policy that also accepts a branch, the whole repository, or a wildcard over repositories or owners. So can a deploy that no such job runs, such as a hosting platform's own Git integration or a pull-based GitOps controller. The installer's Claude Code ask rules are a speed bump in front of it. Step 6 checks the host read-only.

## Agents involved
- Release Manager — sets the version, compiles the changelog and release notes, and confirms the deploy/rollback/DR plans. Release Manager attaches the evidence, works the readiness checklist, records the named approval, and writes the release record. The Release Manager prepares the release and requires approval; it never deploys prod itself.

Each role reads the shared verified context before it works. Each role records its results as typed notes (decision / finding / artifact-ref, with trace ids on refs) per `agent-factory/workflows/16-context-read-write.md`. Roles activate via the role-switch protocol (`agent-factory/roles/_role-switch-protocol.md`): one window, drop prior context; the shared verified context is the memory.

## Inputs required
- The implementation, QE, security/NFR, and UAT results for the tickets going into the release. These gate results prove the work is ready, and are read from the shared verified context per Workflow 16.
- `memory-bank/plans/nfr-catalog.md` — the NFR index. Each line names one NFR file under `memory-bank/plans/nfr/`, which holds the target and the evidence to attach.
- `memory-bank/plans/traceability.md` — the trace index. Each line links one ticket's rendered trace file under `memory-bank/plans/traceability/`.
- `agent-factory/checklists/release-readiness-checklist.md` — the enterprise readiness gate this workflow works through.
- `.grugops/factory.config.json` for `mode`, `environments`, and `production_requires_human_confirmation`.
- `tools/grugops/host-protection.js` — the read-only git-host check the installer materializes. It reports on the protected branches and does not report on the production environment (33.1 D-31).

## Steps
1. Set the version (SemVer) and pick the scope — the tickets included in this release. Read each included ticket's rendered trace file through the trace index. Under the integration-branch model, take a ticket into the scope only after the check below.

   **The scope under the integration-branch model.** This paragraph applies when Workflow 05 step 7 says that the model is in force. The release is cut from `pr_base`, never from the integration branch. Fetch `<pr_base>` and `<target>` first, with the commands of Workflow 05 step 7, because the search below reads the remote `target`. A fetch that failed is no answer, and then no ticket goes into the scope. The search reads the local `<target>` too. When this clone has none, make it first, as Workflow 05 step 7 says. Take a release commit for which `git merge-base --is-ancestor <release-commit> refs/remotes/<remote>/<pr_base>` exits `0`, else choose another commit. This says nothing yet about any ticket. For each ticket meant for the release, find its newest landing with `git log -1 --topo-order --format=%H --diff-filter=A -G'^Landing: <ID> ' refs/heads/<target> refs/remotes/<remote>/<target> -- ':(glob).grugops/context/*/notes/*.md'`. It prints the commit that brought the ticket's newest landing note, whatever the merge style was. Then run `git merge-base --is-ancestor <landing-commit> <release-commit>`. Exit `0` means that the landing is in the release. It does not show a commit that took the work back later. Run `git log --oneline -i --grep=revert <landing-commit>..<release-commit>`, and read what each commit it prints took back. When one took back the ticket, its landing or the merge that carried it, leave the ticket out and name both. Do the same when you cannot tell. A named human then decides. A revert whose message does not use that word is not found. So `git grep -q '^Landing: <ID> <S>' <release-commit> -- ':(glob).grugops/context/*/notes/*.md'` exits `0` too, with the S of that landing, or the ticket stays out. Without such a commit, the ticket is in the scope. Exit `1` means that this landing is not shown to be in the release. It waits for the integration pull request, the ticket landed again after the batch was cut, or a human squashed the batch. Leave the ticket out and name it, or wait for the human's merge. No landing commit, or any other exit of these commands, is not an answer. Leave the ticket out until a named human says where it landed. A ticket that landed before the model was chosen has no such note. The status `Done`, the list in a pull request body and the state of the integration pull request do not replace this test.
2. Compile the changelog and the release notes from the included tickets.
3. Confirm the migration plan, the rollback plan, and the DR notes (RTO/RPO) for the `dev -> staging -> prod` path.
4. Attach the NFR, security, and compliance evidence. Read each NFR target from the file the NFR index lists. Attach the evidence in that NFR file.
5. Walk `agent-factory/checklists/release-readiness-checklist.md` end to end. Record the result.
6. Record a named human approval, then a named human confirms the production action. The step is keyed to `production_requires_human_confirmation: true`. Run `node tools/grugops/host-protection.js` before the named human confirms the production action. Record its branch verdicts in the release record, and the same as an `observation` note. The check does not report on the production environment (33.1 D-31): its environment line reads `UNKNOWN - verify` by design. The release record states that only the named human's confirmation protects the deploy. That confirmation stays mandatory whatever the check reports. Exit `2` is never read as a pass. Deploy to production happens only after a named human approves. The production action is always human-confirmed, and this workflow never deploys prod itself.

## Board moves
On `memory-bank/plans/board.md`, the Release Manager owns the `Ready to Release` exit. While the release is being cut and approved, the ticket sits in `Ready to Release`. Only after a named human approves the deploy does the ticket move to `Done`. Under the integration-branch model, `Done` still means that the ticket landed on the integration branch and passed UAT. A ticket in `Ready to Release` already meets that. The enterprise board only keeps it there until the deploy is approved. Whether a ticket is in a release is what the check in step 1 shows, never its place on the board.

## Output
The release record is written to `memory-bank/plans/releases/REL-xxxx.md`. The record holds the version, the scope, the changelog, the release notes, and the `dev -> staging -> prod` path. It also holds the migration/rollback plan, the DR notes, and the approval record. The release outcome is recorded as typed notes per Workflow 16.

## Trace updates
The Release Manager publishes the release ID (`REL-xxxx`) as a ref on the release note per Workflow 16. Each ticket in the release is named among the refs. The next trace render adds the release to each ticket's trace file and index line. Every shipped change then traces back through its UAT, test, and implementation refs to its product ticket. The enterprise definition of done is not met until each ticket's rendered trace names its release.

## Metrics emitted
Record `Lead time` in `memory-bank/plans/metrics.md` as the release clears. Report the values exactly as they stand. Never fake a passing gate, a clean release, or an approval that did not happen. Mark anything unverified `UNKNOWN - verify`.

## Stop conditions
- The `release-readiness-checklist.md` fails, or there is no named human approval — set the status to `BLOCKED` and do not deploy. The release waits for a named human; this workflow never deploys prod itself. `checkpoint: production_requires_human_confirmation`

## Done condition
The release outcome is recorded as typed notes per Workflow 16, and the release record `memory-bank/plans/releases/REL-xxxx.md` is written. The status is one of `READY_TO_RELEASE | BLOCKED | RELEASED`. A release reaches `RELEASED` only after a named human approves and confirms the production action.

## Commit
Commit the artifacts this workflow wrote per `agent-factory/_commit-convention.md` — branch guard first (never a protected branch; switch to `grugops/release-<id>`), then `type(scope): summary`. The artifacts are the release notes recorded per Workflow 16 and the `memory-bank/plans/releases/REL-xxxx.md` record with its approval entry. They also include the board move, the metric and the rendered trace files. The commit records the release; it does not deploy it — this workflow never merges and never deploys; the production action stays human-confirmed.
