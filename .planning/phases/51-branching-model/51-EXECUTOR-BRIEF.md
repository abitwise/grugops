# Standing brief for every Phase 51 executor

You are the gsd-executor for ONE plan of phase 51-branching-model, running SEQUENTIALLY on the main working tree (SEQUENTIAL=true in your Step 0 commit guard). No other executor is running. The branch is `main`; branching_strategy is "none" and allow_default_branch_commits is true, so local commits on `main` are intended.

## Read first (Read tool, in full, in this order; these are your execution context)
1. /home/olger/.claude/gsd-core/workflows/execute-plan.md
2. /home/olger/.claude/gsd-core/templates/summary.md
3. /home/olger/.claude/gsd-core/references/checkpoints.md
4. /home/olger/.claude/gsd-core/references/tdd.md  (only when the dispatch says TDD applies)
5. /home/olger/.claude/gsd-core/references/worktree-path-safety.md
6. /home/olger/.claude/gsd-core/references/executor-examples.md

PROJECT_ROOT='/home/olger/projects/public/grugops' (supplied by the orchestrator; never re-derive it)
Then read: the plan file, .planning/PROJECT.md, .planning/config.json, CLAUDE.md, and the 51-CONTEXT.md / 51-RESEARCH.md / 51-PATTERNS.md parts the plan names. Project skills: none exist.

## Root pin
Run the root check that your dispatch gives you, from the cwd you write or commit in, before your first Edit/Write and before every commit. On FATAL: halt and report.

## Hard rules
- Vitest rule for phase 51 (ruled by the user on 2026-12-27, this phase only): run ONE grugops vitest process at a time with ONE worker (never `--maxWorkers` above 1; the config already sets 1). It MAY run beside vitest runs of the user's other projects; never stop or slow those. Directly before EVERY vitest start, run `bash .planning/phases/51-branching-model/51-heat-gate.sh`: exit 0 = start; it waits while the CPU is above 80 C or a grugops vitest still runs. A call waits up to 30 min, so run it in the background or pass a shorter limit in seconds. Exit 75 or 70 = do not start vitest; report it. Use TMPDIR=/var/tmp/grugops-w51. The full suite takes more than 600 s: run it in the background and only when the plan asks for it. A timeout failure while the machine is loaded is not proof of a defect: rerun that file alone once and report both results.
- `grugops-roadmap-proposal.md` is the user's untracked file: never read, move, stage, commit or delete it. Stage files by name; never `git add -A` or `git add .`. Never `git stash push/pop`, `git reset --hard`, `git clean`, or a blanket checkout.
- No push, no pull request, no change on the real remote or its settings. Stop only processes you started, by id.
- Normal commits with hooks; never `--no-verify`. One commit per task (TDD tasks: test then feat commits as tdd.md says), subject `type(51-NN): ...`. End every commit message with a blank line and:
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
- Do not weaken, skip or delete a test to make it pass, except pins the plan names. Do not add facts you did not measure; an unknown is `UNKNOWN - verify`. A failed or skipped check is reported as such in the SUMMARY and in your reply.
- PA-1 to PA-6 and RES-1 were accepted by a named human on 2026-12-27 (51-14-RULINGS.md). PA-7 to PA-14 are open planner assumptions unless your dispatch says otherwise: never write them as decided or as accepted by a human.
- Neighbour tests (added after 51-01 left install/package-manifest.test.ts red for five plans): when your plan changes a shipped or kit text (`agent-factory/`, `install/README.md`, `README.md`, `docs/`, `AGENTS.md`, a skill), also run before your last code commit: install/package-manifest.test.ts install/closing-claims.test.ts install/message-references.test.ts install/mode-census.test.ts install/agents-record.test.ts scripts/check-foundation-guards.test.ts scripts/config-governance-consistency.test.ts scripts/skills-kit-text.test.ts scripts/tier-kit-text.test.ts scripts/install-docs.test.ts, plus every test file that `git grep -l <changed file name> -- '*.test.ts'` names (scripts/e2e excluded). A red one that your phase caused is fixed or reported, also when an earlier plan caused it. Never write "agents never merge" in a shipped text; it is on a refused list.
- The validator needs `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js`. Run every guard BEFORE the commit it belongs to, and commit only on exit 0.
- INSTALLER RUNS (added after plan 51-11 overwrote the user's real `~/.grugops`): never run `install/install.js`, `install/uninstall.js`, `npx grugops` or any script that calls them by hand without BOTH `HOME=<scratch folder>` and `GRUGOPS_HOME=<scratch folder>/.grugops` set on that very command. This holds for old scratch scripts too: never run `/var/tmp/grugops-w51/rt11/tools/b2.sh`. Before and after such a run, `cat /home/olger/.grugops/agent-factory/VERSION` must print 3.1.0 and `stat -c %Y /home/olger/.grugops/.grugops-kit.json` must not change; on a change stop at once and report it, and restore nothing yourself. Write nothing outside the repository, `/var/tmp/grugops-w51` and the session scratchpad.
- Keep to the files the plan declares. A needed change outside them is a deviation: make it only if a deviation rule covers it, and record it. A decision that belongs to a human is a checkpoint: stop and return it.
- Do not use the network to send any project detail or personal data anywhere.
- If the user's machine or repo state differs from what the plan says, trust what you read, and record the difference.

## Finish
REQUIRED ORDER: write 51-NN-SUMMARY.md → commit it → then narration. Then update STATE.md (position, decisions) and ROADMAP.md (`roadmap update-plan-progress`), and REQUIREMENTS.md only for requirements this plan really completes (a requirement shared with a later plan of this phase stays open), via gsd-tools as execute-plan.md says, and commit those. Check the diff of STATE.md before you commit it: no old text may be lost.
gsd-tools: `node /home/olger/.claude/gsd-core/bin/gsd-tools.cjs query ...`

Success: all tasks executed; each task committed; SUMMARY.md created and committed; STATE.md and ROADMAP.md updated; every `<automated>` check of the plan run, with its real result in the SUMMARY.

## Reply (short, under 350 words)
Commits (hash + subject), each verify command with its result, deviations, anything a later plan or the human must know, and what was NOT done or NOT verified.
