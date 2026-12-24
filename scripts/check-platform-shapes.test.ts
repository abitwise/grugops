// check-platform-shapes.test.ts — CAN THE CONTROL OBSERVE THE PROPERTY IT CLAIMS? (plan 31-36,
// `WR-31` and `IN-18`).
//
// ─────────────────────────────────────────────────────────────────────────────────────────────
// WHY THIS FILE EXISTS.
//
// `scripts/check-platform-shapes.ts`'s own header states the control's purpose: the ordinary shape
// "must NOT be refused by the not-a-regular-file clause", and "a run that refuses everything proves
// nothing". Round 7's review MEASURED the run and found the second sentence true of it: BOTH
// controls at BOTH positions were refusals — the manifest control drew a frozen-manifest deny, the
// note control drew a `destination already holds a DIFFERENT note` refusal — and the gate printed
// `not refused (correct)` for all four rows and `ALL CHECKS PASSED`. The implemented check asked
// only whether one refusal CLAUSE STRING was absent, so "the position produced its ordinary outcome"
// and "the position refused for a DIFFERENT reason" were indistinguishable.
//
// This repository has logged fourteen instances of a verification harness producing a false result.
// The standing rule from that log is to ASSERT THE HARNESS'S OWN PREMISE before reading its answer,
// and a control whose RED path has never been driven is a premise nobody has asserted. So this file
// drives the gate three ways — ordinarily, with the pre-fix staging restored behind the documented
// `GRUGOPS_PLATFORM_SHAPES_STALE_CONTROL` seam, and with the forced-absent seam — and asserts what
// each run must report.
//
// EVERY EXPECTATION IS DERIVED FROM THE MODULE'S OWN SYNTAX TREE OR FROM ITS OWN EXPORTS, NOT TYPED
// BESIDE IT. The corpus's shape names, which of them are CONTROLS, and the position labels are read
// out of `check-platform-shapes.ts` with the TypeScript parser. A hand-typed expectation is a second
// literal that drifts from the first while both stay green, which is this phase's other recorded
// failure class.
//
// THE MODULE WAS NOT IMPORTABLE UNTIL PLAN 31-43 and this header said so: it called
// `process.exit(main())` at load, so the tree was read and the artifact was spawned, and nothing
// else was possible. It now runs its CLI behind the ONE entrypoint predicate `scripts/is-entry.ts`
// owns, which is why the outcome vocabulary and the label derivation below can be ASKED of the
// committed `.js` rather than re-spelled here. That the import does not run the gate is itself
// asserted, before any answer it gives is read.
// ─────────────────────────────────────────────────────────────────────────────────────────────

import { describe, it, expect } from "vitest";
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { HOST_CAPABILITIES, hostCapabilityOrSkip, skipLine } from "./check-platform-shapes.js";

const ROOT = join(import.meta.dirname, "..");
const GATE_JS = join(ROOT, "scripts", "check-platform-shapes.js");
const GATE_TS = join(ROOT, "scripts", "check-platform-shapes.ts");
const HOOK_ENTRY_JS = join(ROOT, "hooks", "hook-entry.js");

/** The seam that restores the PRE-FIX staging, so the control's RED path is drivable. */
const STALE_CONTROL_ENV = "GRUGOPS_PLATFORM_SHAPES_STALE_CONTROL";
const FORCE_ABSENT_ENV = "GRUGOPS_PLATFORM_SHAPES_FORCE_ABSENT";

/** The wrapper's own fail-closed marker. The gate classifies on it; this file asserts it exists. */
const FAIL_CLOSED_PREFIX = "Blocked (fail-closed):";

// ── The expectations, DERIVED from the module's syntax tree ──────────────────────────────────

interface DerivedShape {
  readonly name: string;
  readonly expectsRefusal: boolean;
}

function derive(): { shapes: DerivedShape[]; positions: string[]; consts: Map<string, string> } {
  const source = ts.createSourceFile(
    "check-platform-shapes.ts",
    readFileSync(GATE_TS, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const shapes: DerivedShape[] = [];
  const positions: string[] = [];
  // A position label may be written at the call site or held in a `const NAME = "…"` above it. Both
  // are the same fact; a derivation that only accepts one spelling goes SILENTLY SHORT the day the
  // other is used, which is what the PREMISE case below exists to catch.
  const stringConsts = new Map<string, string>();
  const collectConsts = (node: ts.Node): void => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer !== undefined &&
      ts.isStringLiteral(node.initializer)
    ) {
      stringConsts.set(node.name.text, node.initializer.text);
    }
    ts.forEachChild(node, collectConsts);
  };
  collectConsts(source);
  const asLabel = (arg: ts.Expression): string | undefined => {
    if (ts.isStringLiteral(arg)) return arg.text;
    if (ts.isIdentifier(arg)) return stringConsts.get(arg.text);
    return undefined;
  };
  const walk = (node: ts.Node): void => {
    // A corpus entry: an object literal carrying BOTH `name` and `expectsNotRegularFileRefusal`.
    if (ts.isObjectLiteralExpression(node)) {
      let name: string | undefined;
      let expects: boolean | undefined;
      for (const p of node.properties) {
        if (!ts.isPropertyAssignment(p) || !ts.isIdentifier(p.name)) continue;
        if (p.name.text === "name" && ts.isStringLiteral(p.initializer)) name = p.initializer.text;
        if (p.name.text === "expectsNotRegularFileRefusal") {
          if (p.initializer.kind === ts.SyntaxKind.TrueKeyword) expects = true;
          if (p.initializer.kind === ts.SyntaxKind.FalseKeyword) expects = false;
        }
      }
      if (name !== undefined && expects !== undefined) shapes.push({ name, expectsRefusal: expects });
    }
    // A position: the string literal each `drivePosition(...)` call site names itself with.
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "drivePosition" &&
      node.arguments[0] !== undefined
    ) {
      const label = asLabel(node.arguments[0]);
      if (label !== undefined) positions.push(label);
    }
    ts.forEachChild(node, walk);
  };
  walk(source);
  return { shapes, positions, consts: stringConsts };
}

const { shapes: SHAPES, positions: POSITIONS, consts: MODULE_CONSTS } = derive();

/**
 * The two position labels, READ OUT OF THE MODULE'S OWN CONSTANTS rather than indexed out of
 * `POSITIONS` by position. An index is an ordering assumption that silently re-aims every assertion
 * below the day a third position is added or the two are reordered.
 */
const NOTE_POSITION_LABEL = MODULE_CONSTS.get("NOTE_POSITION") ?? "";
const MANIFEST_POSITION_LABEL = MODULE_CONSTS.get("MANIFEST_POSITION_LABEL") ?? "";
const CONTROL_SHAPES = SHAPES.filter((s) => !s.expectsRefusal).map((s) => s.name);
const REFUSING_SHAPES = SHAPES.filter((s) => s.expectsRefusal).map((s) => s.name);

const ORDINARY_OUTCOME = "ordinary outcome (correct)";

/** This test module's own path, for the census below — the file reads its own syntax tree. */
const THIS_FILE = fileURLToPath(import.meta.url);

/**
 * THE ONE TABLE GATING A MIRROR CASE ON A HOST CAPABILITY (plan 33-18, W-12 — WINDOWS.md row 233).
 *
 * Plan 33-05 gated the `signals-itself` MIRROR on the measured `signal-terminated child` capability:
 * on a host without POSIX signal delivery the mirror ends with a STATUS, the gate — correctly —
 * prints `NOT ORDINARY (nonzero-exit)`, and the `signalled` label is never watched. The COVERAGE
 * case below then pinned the undriven set as a two-element literal written on a host that has every
 * capability, so on windows-latest (run 35499800942) the set was `answered`, `no-answer`,
 * `signalled` against a pin of two: an incomplete fix, one arm over.
 *
 * So the gating is ONE table, read by BOTH consumers: the mirror case takes its capability and
 * position from here, and the COVERAGE case derives the labels a skipped mirror leaves unwatched
 * from the SAME `hostCapabilityOrSkip` measurement — the two cannot disagree, and no
 * platform identifier is read anywhere. A row names the mirror `kind` the module publishes, the row
 * `label` that kind produces where the capability is present, and the `capability` the module
 * declares in `HOST_CAPABILITIES`; the CENSUS case asserts all three against their authorities and
 * counts the gated mirror cases in this file's own syntax tree against the table's size.
 */
interface MirrorCapabilityGate {
  readonly kind: string;
  readonly label: string;
  readonly capability: string;
  readonly position: string;
}

const MIRROR_CAPABILITY_GATES: readonly MirrorCapabilityGate[] = Object.freeze([
  {
    kind: "signals-itself",
    label: "NOT ORDINARY (signalled)",
    capability: "signal-terminated child",
    position: "scripts/check-platform-shapes.test.ts: MIRROR signals-itself",
  },
]);

/** The table row for a mirror kind; a kind the table does not gate THROWS rather than reading as ungated. */
function mirrorGate(kind: string): MirrorCapabilityGate {
  const gate = MIRROR_CAPABILITY_GATES.find((g) => g.kind === kind);
  if (gate === undefined) {
    throw new Error(`MIRROR_CAPABILITY_GATES carries no row for the mirror kind "${kind}"`);
  }
  return gate;
}

/**
 * The labels this host cannot watch because the mirror producing them is gated on a capability the
 * host measured ABSENT — the same measurement the mirror case itself takes. Empty on a host that
 * has every capability (darwin, ubuntu); on windows-latest it is exactly `NOT ORDINARY (signalled)`.
 */
function labelsGatedByAbsentCapability(): string[] {
  return MIRROR_CAPABILITY_GATES.filter((g) => hostCapabilityOrSkip(g.capability, g.position) !== null).map(
    (g) => g.label,
  );
}

interface Run {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
  readonly driven: string[];
}

function runGate(extraEnv: Record<string, string>): Run {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (k.startsWith("GRUGOPS_") || k.startsWith("CLAUDE_") || v === undefined) continue;
    env[k] = v;
  }
  const r = spawnSync(process.execPath, [GATE_JS], {
    encoding: "utf8",
    env: { ...env, ...extraEnv },
    timeout: 180_000,
  });
  const stdout = r.stdout ?? "";
  // The DRIVEN block: every line between the header and the blank line that ends it.
  const lines = stdout.split("\n");
  const start = lines.findIndex((l) => l.startsWith("DRIVEN ("));
  const driven: string[] = [];
  if (start >= 0) {
    for (const l of lines.slice(start + 1)) {
      if (!l.startsWith("  ")) break;
      driven.push(l);
    }
  }
  return { status: r.status, stdout, stderr: r.stderr ?? "", driven };
}

/**
 * The SHAPE-CORPUS rows naming a given shape — the ones a derived position label opens.
 *
 * The DRIVEN block also carries the exit-contract rows and the directory-identity row, and a bare
 * substring match over the whole block picks them up (`R-31-19-03 directory identity` contains
 * `directory`). Anchoring on the derived position labels is what keeps the denominator the corpus's
 * own rather than the block's.
 */
function corpusRows(run: Run): string[] {
  return run.driven.filter((l) => POSITIONS.some((p) => l.startsWith(`  ${p} `)));
}

function rowsFor(run: Run, shape: string): string[] {
  return corpusRows(run).filter((l) => l.includes(shape));
}

/** The SKIPPED SHAPES rows naming a given shape at a corpus position (plan 33-05). */
function skipsFor(run: Run, shape: string): string[] {
  return run.stdout
    .split("\n")
    .filter((l) => l.trim().startsWith(`shape="${shape}"`))
    .filter((l) => POSITIONS.some((p) => l.includes(`position="${p}"`)));
}

describe("31-36 WR-31 — the CONTROL rows can observe the property they claim", () => {
  it("PREMISE: the corpus, its CONTROLS and the positions were actually derived from the module", () => {
    // A derivation that silently went short makes every count below trivially satisfiable. This is
    // the "derive the element count independently of the loop that consumes it" floor.
    expect(SHAPES.length, "no corpus shapes were derived from check-platform-shapes.ts").toBeGreaterThan(3);
    expect(CONTROL_SHAPES.length, "no CONTROL shape was derived").toBeGreaterThan(1);
    expect(REFUSING_SHAPES.length, "no refusal-expecting shape was derived").toBeGreaterThan(1);
    expect(POSITIONS.length, "no drivePosition call site was derived").toBeGreaterThan(1);
    expect(CONTROL_SHAPES.length + REFUSING_SHAPES.length).toBe(SHAPES.length);
  });

  it("PREMISE: the fail-closed marker the gate classifies on exists in the committed wrapper", () => {
    // The manifest position's verdict classifier distinguishes "the wrapper answered with the
    // DECIDER's decision" from "the wrapper refused with its own fail-closed deny". If the marker it
    // reads is absent from the artifact, the classifier can never see the fail-closed arm and the
    // control's assertion is vacuous. The classifier's own premise, asserted before its answer.
    expect(readFileSync(HOOK_ENTRY_JS, "utf8")).toContain(FAIL_CLOSED_PREFIX);
  });

  it("the ordinary run reports an ORDINARY OUTCOME for every CONTROL row, at every position", () => {
    const run = runGate({});
    expect(run.status, `the gate exited ${String(run.status)}:\n${run.stdout}`).toBe(0);
    const controlRows = corpusRows(run).filter((l) => CONTROL_SHAPES.some((s) => l.includes(s)));
    // Derived both ways: one row per CONTROL shape per position, from two independent derivations.
    expect(
      controlRows.length,
      `expected ${String(CONTROL_SHAPES.length)} CONTROL shapes x ${String(POSITIONS.length)} ` +
        `positions of CONTROL rows; the DRIVEN block held ${String(controlRows.length)}:\n` +
        run.driven.join("\n"),
    ).toBe(CONTROL_SHAPES.length * POSITIONS.length);
    for (const row of controlRows) {
      expect(
        row.trimEnd().endsWith(ORDINARY_OUTCOME),
        `a CONTROL row did not report its position's ordinary outcome: "${row.trim()}". A control ` +
          "scored by the ABSENCE of one refusal clause cannot tell an ordinary outcome from a " +
          "refusal for a different reason.",
      ).toBe(true);
    }
  });

  it("CONTROL: the refusal-expecting rows are unmoved — every one is a named refusal", () => {
    // EVERY REFUSING SHAPE IS ACCOUNTED FOR AT EVERY POSITION: driven as a named refusal, or
    // recorded as a skip. The first spelling of this case demanded a driven row per position and
    // was red on windows-latest (run 35394268365), where the FIFO is legitimately skipped at both
    // positions; a skip is the platform's answer, and a row that is neither driven nor skipped is
    // the silent shortfall this case exists to catch (plan 33-05, T-33-25).
    const run = runGate({});
    for (const shape of REFUSING_SHAPES) {
      const rows = rowsFor(run, shape);
      const skips = skipsFor(run, shape);
      expect(
        rows.length + skips.length,
        `the shape "${shape}" was neither driven nor skipped at every position (driven ${String(rows.length)}, skipped ${String(skips.length)})`,
      ).toBe(POSITIONS.length);
      for (const row of rows) {
        expect(row.trimEnd().endsWith("named refusal"), `"${row.trim()}"`).toBe(true);
      }
    }
  });

  it("CONTROL (the other arm, driven through the seam): a refusing shape this platform cannot stage is accounted for by its skips", () => {
    const shape = REFUSING_SHAPES.find((s) => s === "FIFO") ?? (REFUSING_SHAPES[0] as string);
    const run = runGate({ [FORCE_ABSENT_ENV]: shape });
    expect(rowsFor(run, shape)).toEqual([]);
    expect(skipsFor(run, shape).length).toBe(POSITIONS.length);
    // …and the other refusing shapes are still driven, so the seam moved exactly one shape.
    for (const other of REFUSING_SHAPES.filter((s) => s !== shape)) {
      expect(rowsFor(run, other).length).toBe(POSITIONS.length);
    }
  });

  it("the CONTROL can report RED: the pre-fix staging turns the gate red, naming both verdicts", () => {
    // A control whose red path was never driven is the same unmeasured premise this file exists to
    // close. The seam restores EXACTLY the staging the review measured: an empty regular file at
    // each position, so the ordinary outcome is unreachable at both.
    const run = runGate({ [STALE_CONTROL_ENV]: "1" });
    expect(
      run.status,
      `the gate exited ${String(run.status)} with the pre-fix staging restored. A control that ` +
        `cannot report red has not been fixed.\n${run.stdout}`,
    ).toBe(1);
    expect(run.stdout).toContain("A corpus in which every shape is refused has measured nothing");
    for (const position of POSITIONS) {
      expect(
        run.stdout,
        `no CONTROL failure was reported at "${position}" under the pre-fix staging`,
      ).toContain(`${position} / `);
    }
    // The message names the MEASURED verdict and the EXPECTED one, per the class this closes.
    //
    // THE NOTE POSITION'S EXPECTED OUTCOME CHANGED IN PLAN 31-43 (`WR-41`), DELIBERATELY. It read
    // `expected write` until round 9, and `write` was unreachable at this position: the ordinary
    // staging plants exactly the bytes the writer would write, so every ordinary drive takes
    // `writeNoteFile`'s decided identical-bytes NO-OP branch. The expectation now names the outcome
    // the staging actually produces, and the driver reports it from the target's own state.
    expect(run.stdout).toMatch(/verdict=refuse, expected identical-no-op/);
    expect(run.stdout).toMatch(/verdict=fail-closed, expected answered/);
  });
});

describe("31-36 IN-18 — the forced-absent seam skips WITHOUT constructing the shape", () => {
  it("with every shape forced absent, the positions record their skips without planting anything", () => {
    // THE OBSERVATION, MADE FROM OUTSIDE THE MODULE. `plant()` cannot take a single step without
    // `mkdtemp`ing a scratch root, so a run whose TMPDIR DOES NOT EXIST dies on the first plant it
    // performs. Pre-fix the seam called `plant(shape)` and then discarded the result, so the first
    // forced shape threw before any skip was recorded and the run reported ZERO skips. Post-fix the
    // seam never plants, so every skip is recorded and the run reports all of them — the count is
    // the proof that nothing was constructed, and it is derived from the corpus rather than typed.
    const parent = mkdtempSync(join(tmpdir(), "31-36-absent-"));
    const missing = join(parent, "there-is-no-such-directory");
    try {
      const run = runGate({
        [FORCE_ABSENT_ENV]: SHAPES.map((s) => s.name).join(","),
        TMPDIR: missing,
        TMP: missing,
        TEMP: missing,
      });
      const expected = SHAPES.length * POSITIONS.length;
      expect(
        run.stdout,
        `the run did not record ${String(expected)} skips (${String(SHAPES.length)} shapes x ` +
          `${String(POSITIONS.length)} positions). A seam that plants what it has already decided ` +
          `to skip dies before it records anything.\n${run.stdout}`,
      ).toContain(`SKIPPED SHAPES (${String(expected)}):`);
      for (const shape of SHAPES) expect(run.stdout).toContain(`shape="${shape.name}"`);
    } finally {
      rmSync(parent, { recursive: true, force: true });
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// 31-43 `WR-41` — A CONTROL THAT CANNOT OBSERVE ITS OWN EFFECT IS NOT A CONTROL.
//
// Round 8's review measured what plan 31-36's fix actually bought at the NOTE position: the driver
// set `verdict = "write"` on ANY non-throwing call, so asserting that verdict positively was
// asserting "the writer did not refuse" — which is what the clause-absence check it replaced already
// implied there. Worse, the ordinary staging plants bytes IDENTICAL to what the writer would write,
// so the drive passes through `writeNoteFile`'s decided identical-bytes NO-OP branch: nothing is
// written at the planted position, the disk is never inspected, and the row prints
// `ordinary outcome (correct)`.
//
// THE READING TAKEN BEFORE ANY OF THIS WAS CHANGED (plan 31-43, MOVEMENT 1), against the committed
// `scripts/context-io.js` at `072e542`, reproducing the module's own note-position staging:
//
//   note id     20260913T005235Z-qe-observation-7223f262      ordinary bytes 162
//   verdict     "write"                                        row printed `ordinary outcome (correct)`
//   before      size=162 ino=217606675 mtime=2026-09-13T00:52:35.370Z
//               sha256=2f60f0bbda45c28727c3f5a2d05b0976e368027def4192858d4984b5268f8c98
//   after       size=162 ino=217606675 mtime=2026-09-13T00:52:35.370Z
//               sha256=2f60f0bbda45c28727c3f5a2d05b0976e368027def4192858d4984b5268f8c98
//   changed     bytes no · size no · inode no · mtime no · ctime no
//
// So the cases below assert the two things that reading shows missing: the driver reports WHAT
// HAPPENED at the target, observed from the target's own state; and the harness reads the planted
// position itself after the drive rather than inferring its contents from the absence of a throw.
// Both are watched failing against MIRRORS whose difference from the live driver is asserted before
// any result is read.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** The seam that replaces the note position's in-child driver with a named mirror. */
const MIRROR_DRIVER_ENV = "GRUGOPS_PLATFORM_SHAPES_MIRROR_DRIVER";

/** The note position's ordinary outcome: the staging plants what the writer would write. */
const NOTE_ORDINARY_OUTCOME = "identical-no-op";

/** The harness's own read of the planted position, quoted so both users spell it once. */
const CONTENTS_CLAUSE = "the planted position does not hold the bytes that were planted there";

interface ExportProbe {
  readonly ranTheGateAtImport: boolean;
  readonly parsed: boolean;
  readonly outcomes: string[];
  readonly labels: string[];
  readonly rowLabels: string[];
  readonly ordinaryLabel: string;
  readonly namedRefusalLabel: string;
  readonly mirrorKinds: string[];
  readonly derived: Array<{
    readonly outcome: string;
    readonly asMismatch: string;
    readonly asExpected: string;
    readonly asNamedRefusal: string;
  }>;
  readonly raw: string;
}

/**
 * READ THE COMMITTED ARTIFACT'S OWN EXPORTS, IN A CHILD, AND ASSERT THE IMPORT DID NOT RUN THE GATE.
 *
 * The vocabulary and the label derivation are the two things a test must not re-spell: a hand-typed
 * copy is the "set-literal drift" class this phase has already paid for twice. They are therefore
 * read out of `scripts/check-platform-shapes.js` — the artifact CI runs, not the source vitest
 * transpiles. The import is performed in a CHILD because a module that runs its CLI at load would
 * call `process.exit` inside the vitest worker; that the import is now inert is itself the premise
 * this probe asserts first, by checking the gate's banner is absent from the child's output.
 */
function probeExports(): ExportProbe {
  const src = [
    'import { pathToFileURL } from "node:url";',
    `const m = await import(pathToFileURL(${JSON.stringify(GATE_JS)}).href);`,
    "const outcomes = Array.from(m.PLATFORM_SHAPE_OUTCOMES ?? []);",
    "console.log('PROBE ' + JSON.stringify({",
    "  outcomes,",
    "  labels: Array.from(m.CONTROL_OUTCOME_LABELS ?? []),",
    "  rowLabels: Array.from(m.ROW_LABELS ?? []),",
    "  ordinaryLabel: m.ORDINARY_OUTCOME ?? '',",
    "  namedRefusalLabel: m.CONTROL_NAMED_REFUSAL_LABEL ?? '',",
    "  mirrorKinds: Array.from(m.MIRROR_DRIVER_KINDS ?? []),",
    "  derived: typeof m.controlOutcomeLabel === 'function'",
    "    ? outcomes.map((o) => ({",
    "        outcome: o,",
    "        asMismatch: m.controlOutcomeLabel(o, '__no-position-expects-this__', false),",
    "        asExpected: m.controlOutcomeLabel(o, o, false),",
    "        asNamedRefusal: m.controlOutcomeLabel(o, o, true),",
    "      }))",
    "    : [],",
    "}));",
  ].join("\n");
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", src], {
    encoding: "utf8",
    timeout: 120_000,
  });
  const stdout = r.stdout ?? "";
  const line = stdout.split("\n").find((l) => l.startsWith("PROBE "));
  let body: Partial<ExportProbe> = {};
  let parsed = false;
  if (line !== undefined) {
    try {
      body = JSON.parse(line.slice("PROBE ".length)) as Partial<ExportProbe>;
      parsed = true;
    } catch {
      parsed = false;
    }
  }
  return {
    ranTheGateAtImport: stdout.includes("[check_platform_shapes] platform="),
    parsed,
    outcomes: body.outcomes ?? [],
    labels: body.labels ?? [],
    rowLabels: body.rowLabels ?? [],
    ordinaryLabel: body.ordinaryLabel ?? "",
    namedRefusalLabel: body.namedRefusalLabel ?? "",
    mirrorKinds: body.mirrorKinds ?? [],
    derived: body.derived ?? [],
    raw: `${stdout}${r.stderr ?? ""}`,
  };
}

/** The gate's own failure lines, which are the record beside each printed row. */
function failLines(run: Run): string[] {
  return run.stdout
    .split("\n")
    .filter((l) => l.startsWith("  FAIL  "))
    .map((l) => l.slice("  FAIL  ".length));
}

/** The two digests the gate prints when a mirror is active, so difference is asserted, not assumed. */
function mirrorDigests(run: Run): { ordinary: string; mirror: string; differ: string } {
  const grab = (label: string): string => {
    const m = new RegExp(`${label}\\s+sha256=([0-9a-f]+)`).exec(run.stdout);
    return m?.[1] ?? "";
  };
  return {
    ordinary: grab("ordinary driver"),
    mirror: grab("mirror driver"),
    differ: /differ\s+(\S+)/.exec(run.stdout)?.[1] ?? "",
  };
}

/**
 * Run the gate under a named mirror, ASSERTING THE MIRROR DIFFERS FROM THE LIVE DRIVER FIRST.
 *
 * "Watched failing" means the artifact that produced the red is known to be a different artifact
 * from the one that ships. The gate prints both digests; nothing below reads a row until they have
 * been compared here.
 */
const MIRROR_RUNS = new Map<string, Run>();

function runMirror(kind: string): Run {
  let run = MIRROR_RUNS.get(kind);
  if (run === undefined) {
    run = runGate({ [MIRROR_DRIVER_ENV]: kind });
    MIRROR_RUNS.set(kind, run);
  }
  const d = mirrorDigests(run);
  expect(d.ordinary, `the gate did not print the ordinary driver's digest:\n${run.stdout}`).toMatch(
    /^[0-9a-f]{64}$/,
  );
  expect(d.mirror, `the gate did not print the mirror driver's digest:\n${run.stdout}`).toMatch(
    /^[0-9a-f]{64}$/,
  );
  expect(
    d.mirror,
    `the mirror "${kind}" is BYTE-IDENTICAL to the live driver, so a red it produces measures ` +
      "nothing about the live artifact.",
  ).not.toBe(d.ordinary);
  expect(d.differ, `the gate did not report the two drivers as differing:\n${run.stdout}`).toBe("yes");
  return run;
}

describe("31-43 WR-41 — the note-position CONTROL observes its own effect", () => {
  it("PREMISE: the gate's outcome vocabulary is readable, and importing it does NOT run the gate", () => {
    // The position labels this block anchors on are the module's own constants, and they must be
    // the same strings `drivePosition` is called with — otherwise every row filter below selects
    // nothing and every count is trivially satisfied.
    expect(POSITIONS, "the NOTE position label was not derived from the module").toContain(
      NOTE_POSITION_LABEL,
    );
    expect(POSITIONS, "the MANIFEST position label was not derived from the module").toContain(
      MANIFEST_POSITION_LABEL,
    );
    const probe = probeExports();
    expect(
      probe.ranTheGateAtImport,
      "importing scripts/check-platform-shapes.js RAN THE GATE. A module that calls process.exit at " +
        "load cannot be asked what its own vocabulary is, so every expectation about it would have " +
        `to be a second hand-typed spelling.\n${probe.raw}`,
    ).toBe(false);
    expect(probe.parsed, `the export probe printed nothing readable:\n${probe.raw}`).toBe(true);
    expect(
      probe.outcomes.length,
      `PLATFORM_SHAPE_OUTCOMES is not exported or is empty:\n${probe.raw}`,
    ).toBeGreaterThan(3);
    expect(new Set(probe.outcomes).size, "the outcome vocabulary repeats a member").toBe(
      probe.outcomes.length,
    );
    // The two outcomes THIS finding is about: a real write and an identical-bytes no-op must be
    // DIFFERENT members, or the driver cannot report which one happened.
    expect(probe.outcomes, "the vocabulary cannot tell a write from a no-op").toContain("write");
    expect(probe.outcomes, "the vocabulary cannot tell a write from a no-op").toContain(
      NOTE_ORDINARY_OUTCOME,
    );
  });

  it("PREMISE: the note position's expected CONTROL outcome is the identical-bytes NO-OP", () => {
    // Stated by the GATE, not by this file: under the pre-fix staging the control's failure message
    // names the outcome it expected. The staging plants exactly what the writer would write, so the
    // ordinary outcome at this position IS the no-op — and a control asserting anything weaker is
    // asserting that the writer did not refuse.
    const run = runGate({ [STALE_CONTROL_ENV]: "1" });
    expect(run.status, `the gate exited ${String(run.status)}:\n${run.stdout}`).toBe(1);
    expect(run.stdout).toContain(`expected ${NOTE_ORDINARY_OUTCOME}`);
  });

  it("MIRROR: a driver that reports the write value WITHOUT WRITING turns the note CONTROL red", () => {
    const run = runMirror("reports-write-without-writing");
    expect(
      run.status,
      `the gate exited ${String(run.status)} while its note-position driver reported a write it ` +
        `never performed. That is the WR-41 reading, unfixed.\n${run.stdout}`,
    ).toBe(1);
    const named = failLines(run).filter(
      (f) => f.startsWith(`${NOTE_POSITION_LABEL} / `) && f.includes("verdict=write"),
    );
    expect(
      named.length,
      `no failure named the note position's CONTROL and the outcome the mirror reported:\n${run.stdout}`,
    ).toBeGreaterThan(0);
    expect(named.join("\n")).toContain(`expected ${NOTE_ORDINARY_OUTCOME}`);
  });

  it("MIRROR: a driver that OVERWRITES the target and reports a no-op is caught by the harness's own read", () => {
    // The driver's report and the target's state disagree, and only a read of the planted position
    // can see it. This is the case that makes the disk read load-bearing rather than decorative.
    const run = runMirror("overwrites-the-target-and-reports-a-no-op");
    expect(
      run.status,
      `the gate exited ${String(run.status)} while the target's contents disagreed with the ` +
        `driver's own report.\n${run.stdout}`,
    ).toBe(1);
    expect(
      failLines(run).some(
        (f) => f.startsWith(`${NOTE_POSITION_LABEL} / `) && f.includes(CONTENTS_CLAUSE),
      ),
      `the harness did not read the planted position after the drive:\n${run.stdout}`,
    ).toBe(true);
  });

  it("CONTROL: under a note-position mirror the MANIFEST position is untouched and still ordinary", () => {
    // WR-31's fix is genuine at the manifest position — its verdict discriminates a fail-closed
    // refusal from the decider's own answer — so it is re-driven here rather than re-designed.
    const run = runMirror("reports-write-without-writing");
    const manifestControls = corpusRows(run).filter(
      (l) => l.startsWith(`  ${MANIFEST_POSITION_LABEL} `) && CONTROL_SHAPES.some((s) => l.includes(s)),
    );
    expect(manifestControls.length, `no manifest CONTROL rows:\n${run.driven.join("\n")}`).toBe(
      CONTROL_SHAPES.length,
    );
    for (const row of manifestControls) {
      expect(row.trimEnd().endsWith(ORDINARY_OUTCOME), `"${row.trim()}"`).toBe(true);
    }
    for (const f of failLines(run)) {
      expect(
        f.startsWith(`${MANIFEST_POSITION_LABEL} / `),
        `a note-position mirror moved the MANIFEST position: "${f}"`,
      ).toBe(false);
    }
  });

  it("CONTROL: the ordinary run still exits zero with every refusal row refusing by its own clause", () => {
    const run = runGate({});
    expect(run.status, `the gate exited ${String(run.status)}:\n${run.stdout}`).toBe(0);
    expect(run.stdout).toContain("ALL CHECKS PASSED");
    for (const shape of REFUSING_SHAPES) {
      for (const row of rowsFor(run, shape)) {
        expect(row.trimEnd().endsWith("named refusal"), `"${row.trim()}"`).toBe(true);
      }
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// 31-43 `IN-20` — A RECORD NAMES THE CONDITION THAT IS TRUE.
//
// The printed label was `ordinary && !namedRefusal ? ORDINARY_OUTCOME : "REFUSED (wrong)"` — a
// two-way choice over one condition, so EVERY outcome that was not the expected one printed the
// refusal label. A crashed driver, a no-answer and a status-bearing answer all read `REFUSED
// (wrong)` in the table two verification rounds compare against: a WRONG DIAGNOSIS in the record,
// even though the failure entry beside it carried the true verdict. That is the class `D-31 (3)`
// already closed once in this repository, one module over, for a refusal MESSAGE.
//
// The label is now DERIVED from the outcome the driver reported, over the closed vocabulary Task 1
// published, with the label set's cardinality asserted against that vocabulary in BOTH directions —
// so a third outcome cannot arrive wearing a second outcome's name. Each label is driven by a case
// that produces exactly that outcome, live wherever a mirror can reach it and through the module's
// own exported derivation where no staging on this platform can.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** The label a row printed, chosen from the module's OWN published set rather than parsed by hand. */
function labelOfRow(run: Run, position: string, shape: string, rowLabels: string[]): string {
  const row = corpusRows(run).find((l) => l.startsWith(`  ${position} `) && l.includes(shape));
  if (row === undefined) return "";
  const trimmed = row.trimEnd();
  const hits = rowLabels.filter((l) => trimmed.endsWith(l));
  // Exactly one, because no published label is a suffix of another — asserted in the premise below.
  return hits.length === 1 ? (hits[0] as string) : `UNRECOGNISED("${trimmed}")`;
}

/** Every corpus row's label must agree with the failure entries recorded beside it. */
function agreementProblems(run: Run, probe: ExportProbe): string[] {
  const problems: string[] = [];
  const expected = new Set([probe.ordinaryLabel, "named refusal"]);
  const fails = failLines(run);
  for (const row of corpusRows(run)) {
    const trimmed = row.trimEnd();
    const position = POSITIONS.find((p) => trimmed.startsWith(`  ${p} `));
    if (position === undefined) continue;
    const label = probe.rowLabels.filter((l) => trimmed.endsWith(l));
    if (label.length !== 1) {
      problems.push(`a row printed a label outside the module's published set: "${trimmed}"`);
      continue;
    }
    const printed = label[0] as string;
    // "Beside it" = a failure entry opening with this row's own `position / shape:` coordinate.
    // The position-level premises (`position: …`) carry no ` / ` and are correctly excluded.
    const beside = fails.filter((f) => {
      if (!f.startsWith(`${position} / `)) return false;
      const end = f.indexOf(": ");
      if (end < 0) return false;
      return trimmed.includes(f.slice(position.length + 3, end));
    });
    if (expected.has(printed)) {
      if (beside.length > 0) {
        problems.push(`"${trimmed}" printed an EXPECTED label beside ${String(beside.length)} failure(s)`);
      }
      continue;
    }
    if (beside.length === 0) {
      problems.push(`"${trimmed}" printed "${printed}" and NO failure was recorded beside it`);
      continue;
    }
    if (printed.startsWith("NOT ORDINARY (")) {
      const outcome = printed.slice("NOT ORDINARY (".length, -1);
      if (!beside.some((f) => f.includes(`verdict=${outcome}`))) {
        problems.push(
          `"${trimmed}" printed "${printed}" and no failure beside it names verdict=${outcome}`,
        );
      }
    }
  }
  return problems;
}

describe("31-43 IN-20 — the printed label is derived from the outcome that happened", () => {
  it("PREMISE: the label set is DERIVED from the vocabulary, with its cardinality asserted both ways", () => {
    const probe = probeExports();
    expect(probe.parsed, `the export probe printed nothing readable:\n${probe.raw}`).toBe(true);
    expect(
      probe.labels.length,
      "the CONTROL label set is not the ordinary label, the refusal label and one label per outcome",
    ).toBe(probe.outcomes.length + 2);
    expect(new Set(probe.labels).size, "the label set repeats a label").toBe(probe.labels.length);
    // FORWARD: every outcome has a label of its own.
    const byOutcome = new Map(probe.derived.map((d) => [d.outcome, d.asMismatch]));
    for (const outcome of probe.outcomes) {
      const label = byOutcome.get(outcome);
      expect(label, `outcome "${outcome}" has no label`).toBeDefined();
      expect(probe.labels, `the label for "${outcome}" is not in the published label set`).toContain(
        label,
      );
      expect(label, `the label for "${outcome}" does not name it`).toContain(outcome);
    }
    // BACKWARD: every label belongs to exactly one outcome, or is one of the two fixed labels.
    for (const label of probe.labels) {
      if (label === probe.ordinaryLabel || label === probe.namedRefusalLabel) continue;
      const owners = probe.derived.filter((d) => d.asMismatch === label);
      expect(owners.length, `the label "${label}" belongs to ${String(owners.length)} outcomes`).toBe(1);
    }
    // NO PUBLISHED LABEL IS A SUFFIX OF ANOTHER. Every row assertion in this file anchors on the
    // label ENDING the row, so a label that ended another would make those assertions ambiguous.
    for (const a of probe.rowLabels) {
      for (const b of probe.rowLabels) {
        if (a === b) continue;
        expect(b.endsWith(a), `the label "${a}" is a suffix of "${b}"`).toBe(false);
      }
    }
    expect(probe.rowLabels.length, "ROW_LABELS is not the CONTROL labels plus the refusal-row labels").toBe(
      probe.labels.length + 3,
    );
  });

  it("ONE CASE PER LABEL: the module's own derivation produces exactly that label for that outcome", () => {
    // The derivation is asked, per outcome, for all three of its arms. This is the case that covers
    // every label including the ones no staging on this platform can reach; the cases below then
    // drive the reachable ones end to end, through the artifact, against a seeded mirror.
    const probe = probeExports();
    expect(probe.derived.length, "the derivation was not exported").toBe(probe.outcomes.length);
    for (const d of probe.derived) {
      expect(d.asExpected, `the ordinary arm for "${d.outcome}"`).toBe(probe.ordinaryLabel);
      expect(d.asNamedRefusal, `the named-refusal arm for "${d.outcome}"`).toBe(probe.namedRefusalLabel);
      expect(d.asMismatch, `the mismatch arm for "${d.outcome}"`).toBe(`NOT ORDINARY (${d.outcome})`);
    }
  });

  it("MIRROR: a driver that CRASHES without printing does not print the refusal label", () => {
    // The heart of IN-20: this row read `REFUSED (wrong)` before this plan, for a driver that never
    // refused anything.
    const run = runMirror("crashes-without-printing");
    const probe = probeExports();
    expect(run.status, `the gate exited ${String(run.status)}:\n${run.stdout}`).toBe(1);
    const label = labelOfRow(run, NOTE_POSITION_LABEL, CONTROL_SHAPES[0] as string, probe.rowLabels);
    expect(label, "a crashed driver was recorded as a refusal").not.toBe(probe.namedRefusalLabel);
    expect(label).toBe("NOT ORDINARY (nonzero-exit)");
  });

  it("MIRROR: a driver that exits zero and reports NOTHING is named as that", () => {
    const run = runMirror("exits-silently-without-reporting");
    const probe = probeExports();
    expect(labelOfRow(run, NOTE_POSITION_LABEL, CONTROL_SHAPES[0] as string, probe.rowLabels)).toBe(
      "NOT ORDINARY (crashed)",
    );
  });

  it("MIRROR: a driver killed by a signal is named as that, not as a refusal", (ctx) => {
    // THE PREMISE, MEASURED (plan 33-05, D-16): a driver that signals itself ends with a SIGNAL only
    // where the host delivers one. On windows-latest (run 35394268365) the same mirror ended with a
    // status and the gate — correctly — printed `NOT ORDINARY (nonzero-exit)`; this case then
    // asserted the outcome the host cannot produce. The capability is probed through the corpus, and
    // its absence is a reported skip carrying the remainder row, counted by the gate's own probe.
    // The gate is the TABLE's row, so the COVERAGE case below derives the label this skip leaves
    // unwatched from the same capability and position (plan 33-18, W-12).
    const gate = mirrorGate("signals-itself");
    const cannot = hostCapabilityOrSkip(gate.capability, gate.position);
    if (cannot !== null) {
      ctx.skip(`W50-T248: ${skipLine(cannot, "the crashed / nonzero-exit / no-write / unclassifiable MIRROR cases beside this one, which drive the same label derivation")}`);
    }
    const run = runMirror(gate.kind);
    const probe = probeExports();
    expect(labelOfRow(run, NOTE_POSITION_LABEL, CONTROL_SHAPES[0] as string, probe.rowLabels)).toBe(
      gate.label,
    );
  });

  it("MIRROR: a call that returns with NOTHING at the target is named as that", () => {
    const run = runMirror("deletes-the-target-and-reports-what-it-observed");
    const probe = probeExports();
    expect(labelOfRow(run, NOTE_POSITION_LABEL, CONTROL_SHAPES[0] as string, probe.rowLabels)).toBe(
      "NOT ORDINARY (no-write)",
    );
  });

  it("MIRROR: a token outside the vocabulary is NAMED, never mapped onto a member", () => {
    // "a third outcome cannot arrive wearing a second outcome's name", driven.
    const run = runMirror("reports-a-token-outside-the-vocabulary");
    const probe = probeExports();
    expect(labelOfRow(run, NOTE_POSITION_LABEL, CONTROL_SHAPES[0] as string, probe.rowLabels)).toBe(
      "NOT ORDINARY (unclassifiable)",
    );
  });

  it("MIRROR: a CONTROL genuinely refused by this position's own clause prints the refusal label", () => {
    const run = runMirror("reports-the-positions-own-refusal-clause");
    const probe = probeExports();
    expect(labelOfRow(run, NOTE_POSITION_LABEL, CONTROL_SHAPES[0] as string, probe.rowLabels)).toBe(
      probe.namedRefusalLabel,
    );
  });

  it("MIRROR: the two WR-41 mirrors print the outcome they produced, not the refusal label", () => {
    const probe = probeExports();
    expect(
      labelOfRow(
        runMirror("reports-write-without-writing"),
        NOTE_POSITION_LABEL,
        CONTROL_SHAPES[0] as string,
        probe.rowLabels,
      ),
    ).toBe("NOT ORDINARY (write)");
    expect(
      labelOfRow(
        runMirror("overwrites-the-target-and-reports-a-no-op"),
        NOTE_POSITION_LABEL,
        CONTROL_SHAPES[0] as string,
        probe.rowLabels,
      ),
    ).toBe("NOT ORDINARY (identical-no-op)");
  });

  it("the pre-fix staging's two CONTROL rows name the outcomes they actually produced", () => {
    const run = runGate({ [STALE_CONTROL_ENV]: "1" });
    const probe = probeExports();
    expect(labelOfRow(run, NOTE_POSITION_LABEL, CONTROL_SHAPES[0] as string, probe.rowLabels)).toBe(
      "NOT ORDINARY (refuse)",
    );
    expect(
      labelOfRow(run, MANIFEST_POSITION_LABEL, CONTROL_SHAPES[0] as string, probe.rowLabels),
    ).toBe("NOT ORDINARY (fail-closed)");
  });

  it("EVERY row's label agrees with the failure entries recorded beside it, in every run", () => {
    // The review's point was that the true verdict was ALREADY there, beside a wrong label. So the
    // two are asserted to agree: an expected label with a failure beside it, or an unexpected label
    // with none, is itself reported.
    const probe = probeExports();
    const runs: Array<[string, Run]> = [
      ["ordinary", runGate({})],
      ["stale-control", runGate({ [STALE_CONTROL_ENV]: "1" })],
      ...probe.mirrorKinds.map((k): [string, Run] => [k, runMirror(k)]),
    ];
    const problems: string[] = [];
    for (const [name, run] of runs) {
      for (const p of agreementProblems(run, probe)) problems.push(`${name}: ${p}`);
    }
    expect(problems, `a printed label disagrees with the record beside it:\n${problems.join("\n")}`).toEqual(
      [],
    );
  });

  it("COVERAGE: every label was WATCHED live except the two this platform cannot stage", () => {
    // Derive what was watched rather than asserting a hand-kept list. The two undriven labels are
    // named here so a new label that cannot be driven fails this case instead of quietly joining
    // them. `answered` is the MANIFEST position's own ordinary outcome and no note-position mirror
    // can produce it at a position that expects it to be wrong; `no-answer` needs a child that
    // produces no exit code and no signal, which no driver mirror can arrange.
    //
    // PLUS THE LABELS THIS HOST'S MEASURED CAPABILITIES REMOVE (plan 33-18, W-12): a mirror gated on
    // a capability the host lacks still RUNS below (every published kind is driven here), but the
    // label it produces there is the host's — `nonzero-exit` for a self-signalling child on
    // windows — so the gated label goes unwatched. The expected set is DERIVED from
    // MIRROR_CAPABILITY_GATES through the same `hostCapabilityOrSkip` the mirror case takes; no
    // platform is read and no list is widened by hand. Darwin/ubuntu: the two disclosed labels;
    // windows-latest: those plus exactly `NOT ORDINARY (signalled)`.
    const probe = probeExports();
    const DISCLOSED_UNDRIVEN = ["NOT ORDINARY (answered)", "NOT ORDINARY (no-answer)"];
    const gatedByAbsentCapability = labelsGatedByAbsentCapability();
    const expectedUndriven = [...DISCLOSED_UNDRIVEN, ...gatedByAbsentCapability];
    expect(new Set(expectedUndriven).size, "a gated label repeats a disclosed one").toBe(expectedUndriven.length);
    // eslint-disable-next-line no-console
    console.log(`[33-18] COVERAGE undriven set on this host: ${JSON.stringify(expectedUndriven)}`);
    const watched = new Set<string>();
    const runs = [
      runGate({}),
      runGate({ [STALE_CONTROL_ENV]: "1" }),
      ...probe.mirrorKinds.map((k) => runMirror(k)),
    ];
    for (const run of runs) {
      for (const row of corpusRows(run)) {
        const trimmed = row.trimEnd();
        for (const l of probe.rowLabels) if (trimmed.endsWith(l)) watched.add(l);
      }
    }
    const unwatched = probe.labels.filter((l) => !watched.has(l)).sort();
    expect(
      unwatched,
      "the set of labels no run produced is not the disclosed pair plus the labels this host's " +
        "measured capabilities remove. A label nobody has watched being printed is a label nobody " +
        "has watched at all.",
    ).toEqual([...expectedUndriven].sort());
  });

  it("CENSUS: MIRROR_CAPABILITY_GATES names published kinds, published labels and declared capabilities, and every gated MIRROR case in this file is a row of it", () => {
    // Derive the set, assert the count — applied to the gating table itself, so a second mirror
    // gated on a capability without a row here (or a row nobody consumes) is red rather than a
    // silent one-arm-over the next windows run finds.
    expect(MIRROR_CAPABILITY_GATES.length, "the gating table is empty").toBeGreaterThan(0);
    const probe = probeExports();
    const capabilityNames = new Set(HOST_CAPABILITIES.map((c) => c.name));
    expect(capabilityNames.size, "HOST_CAPABILITIES came back empty").toBeGreaterThan(0);
    for (const g of MIRROR_CAPABILITY_GATES) {
      expect(capabilityNames.has(g.capability), `"${g.capability}" is not a declared host capability`).toBe(true);
      expect(probe.mirrorKinds, `"${g.kind}" is not a published mirror kind`).toContain(g.kind);
      expect(probe.rowLabels, `"${g.label}" is not a published row label`).toContain(g.label);
    }
    // THE CENSUS, from this file's own syntax tree: an `it(...)` whose title opens with `MIRROR:` and
    // whose body calls `hostCapabilityOrSkip(` is a gated mirror case. Each such call must take its
    // capability from a table row (a `.capability` property access), never from a string literal —
    // a literal beside the table is the second spelling the table exists to remove.
    const source = ts.createSourceFile(THIS_FILE, readFileSync(THIS_FILE, "utf8"), ts.ScriptTarget.Latest, true);
    let gatedMirrorCases = 0;
    let mirrorCases = 0;
    const literalGates: string[] = [];
    const callsIn = (node: ts.Node): ts.CallExpression[] => {
      const out: ts.CallExpression[] = [];
      const walk = (n: ts.Node): void => {
        if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "hostCapabilityOrSkip") out.push(n);
        ts.forEachChild(n, walk);
      };
      walk(node);
      return out;
    };
    const walk = (node: ts.Node): void => {
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === "it" &&
        node.arguments[0] !== undefined &&
        ts.isStringLiteral(node.arguments[0]) &&
        node.arguments[0].text.startsWith("MIRROR:")
      ) {
        mirrorCases += 1;
        const calls = callsIn(node);
        if (calls.length > 0) gatedMirrorCases += 1;
        for (const c of calls) {
          const first = c.arguments[0];
          const fromTable =
            first !== undefined && ts.isPropertyAccessExpression(first) && first.name.text === "capability";
          if (!fromTable) literalGates.push(`line ${String(source.getLineAndCharacterOfPosition(c.getStart()).line + 1)}`);
        }
      }
      ts.forEachChild(node, walk);
    };
    walk(source);
    expect(mirrorCases, "the census found no MIRROR cases — the walk is blind").toBeGreaterThan(5);
    expect(literalGates, "a MIRROR case gates on a capability spelled beside the table").toEqual([]);
    expect(
      gatedMirrorCases,
      "the number of MIRROR cases gated on a capability is not the number of rows in MIRROR_CAPABILITY_GATES",
    ).toBe(MIRROR_CAPABILITY_GATES.length);
  });

  it("COVERAGE: every mirror kind the module publishes was driven by a case above", () => {
    // The set-literal rule applied to this file's own seams: derive the published set, assert the
    // driven set covers it. Runs last on purpose — it reads what the cases above drove.
    const probe = probeExports();
    expect(probe.mirrorKinds.length, "no mirror kinds are published").toBeGreaterThan(5);
    const undriven = probe.mirrorKinds.filter((k) => !MIRROR_RUNS.has(k));
    expect(undriven, `these published mirror kinds no case drives:\n${undriven.join("\n")}`).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// 50-13 WIN-01 — THE SILENT-SKIP CENSUS (plan 50-13, T-50-33, T-50-36).
//
// WHY. On windows-latest a whole test case could print a SKIPPED row and `return`, so the vitest
// JSON report counted it passed, with no W50 id and no 50-TRIAGE row. The green ci run 51058299991
// (job 157647743100) held 58 such printed rows without a W50 id; install/record-truth.test.ts's
// three L1 pointer cases were the confirmed one (WINDOWS.md row 321). A case that ends this way is a
// hidden pass: the report says passed, and nothing asserted the case's own behaviour. The fix is a
// real `ctx.skip` with the observed reason and a W50 id, which the report counts as skipped (D-04,
// D-05). This census reads the source of every tracked test file, so a new print-and-return turns
// the suite red on both CI legs, not only in a Windows job log nobody reads.
//
// 2026-12-24, plan 50-17: that census did not see a case that returned with no printed row. In the green
// ci run 51307278980 two such cases were counted passed on windows-latest (W50-T262, W50-T263), found by
// 50-VERIFICATION. The last two rules below are for that kind. On the code of 9bf7e1af they reported 12
// sites in 6 files; each was fixed at its site, and no file, case or helper is exempt from them.
//
// THE RULES (TypeScript AST, not a text grep; comment text never counts). There are four.
//   print-and-return  in any block, a `return` with no expression that follows, in the same block, a
//                     statement holding a call to console.log / warn / error / info or
//                     process.stdout.write / process.stderr.write whose argument text matches
//                     /skip/i, with no call to a `.skip(` member between them.
//   platform-return   an `if` whose condition text matches
//                     /process\.platform|win32|WINDOWS|isWindows|IS_WIN/i and whose then-branch is a
//                     bare `return`, or a block ending in a bare `return`, with no `.skip(` member
//                     call in the branch (the 50-07 one-line grep, widened to every spelling).
//   vacuous-return    in the body of a function given to a call that starts at `it` or `test`
//                     (`it.each(...)(...)` and `it.skipIf(...)(...)` too), a bare `return`, not inside a
//                     nested function, that stands before the first `expect(` call and before the first
//                     call to a `.skip(` member in that body. The case asserted nothing and is passed.
//   literal-skip-assertion
//                     in any block, a bare `return` that follows, in the same block, a statement holding
//                     an `expect` call on a text written in the test itself (a string, a template, or a
//                     `+` with one of those in it) that holds the word SKIP or SKIPPED, with no call to
//                     a `.skip(` member between them. The assertion is about its own text.
//   A finding is reported at its return statement's line, and all findings come out in line order. A
//   return that two rules see is counted once, under the rule named first above.
//
// THE TAG KINDS. A trailing line comment `skip-census: <kind>` after `//` on the return's own line
// says why a site of one of the first two rules is not a hidden pass. The set is closed
// (SKIP_CENSUS_TAG_KINDS):
//   partial-arm   the case asserted part of its own behaviour before this return, and the printed
//                 row names the arm it does not run, with its W50 id where Windows reaches it.
//   asserted-arm  a platform branch that asserts the platform's outcome and then returns.
// Setup premises, such as a baseline install exiting 0, are not the case's own behaviour. A tag of
// any other kind is a finding. The tagged sites are pinned per file and kind in SKIP_CENSUS_TAGGED,
// so a tag cannot pass without a reviewed edit of that constant. A tag does NOT excuse a finding of
// vacuous-return or literal-skip-assertion: both kinds say that the case asserted something before the
// return, and at such a site it did not.
//
// LIMITS (stated, not hidden). The census does not see:
//   - a return after an `expect` that checks only a premise, such as a setup step that exited 0;
//   - a return that a test reaches without passing the `expect` or `.skip(` call written above it: the
//     position in the text decides, not the control flow, so an `expect` in another branch, or in a
//     nested function that never ran, counts;
//   - a return inside a nested function, a helper, a hook such as beforeEach, or a callback passed by name;
//   - a loop whose every item was left out with `continue`, or a list that was empty;
//   - `it` or `test` under another name or given its table as a tagged template, and a print through an
//     alias (`const say = console.log`);
//   - a return with a value (a helper hands the skip to its caller).
// On the strict side, an assertion made only through a helper, or spelled `expect.soft(`, counts as no
// assertion for vacuous-return, so a return after it is a finding. A tag on any line other than the
// return's own is not read, so it suppresses nothing. The second nets are 50-probe-report.mjs `--log`
// over a CI job log (a printed skip row with no W50 id) and `--skipped-not-in` with `--triage` over the
// vitest reports (a Windows-only skip with no TRIAGE line). They see only skips that are printed or
// reported, so neither sees a case that returned in silence.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** The closed set of skip-census tag kinds (see the block header above). */
const SKIP_CENSUS_TAG_KINDS = ["partial-arm", "asserted-arm"] as const;
type SkipCensusTagKind = (typeof SKIP_CENSUS_TAG_KINDS)[number];

/**
 * The tagged sites, per file and kind. Empty at plan 50-13 (2026-12-22): no site is tagged yet.
 * Plans 50-14 and 50-15 add the tags they justify, each with a dated comment here.
 *
 * 2026-12-22, plan 50-14:
 *   scripts/frontmatter.test.ts, partial-arm: the positive probe arm of "D-52 the no-loader skip path
 *     is EXERCISED ..." (near line 11220). The case drove the absent-interpreter branch and asserted
 *     its verdict and its reason, which is the behaviour in its title, before this return.
 *   scripts/runnable-ref/state-check.test.ts, partial-arm: the absent-tag arm of "an oversized
 *     BR-1.md: ..." (near line 996). The case asserted this state-check's exit and budget line first;
 *     only the comparison with the v3.0.0 runnable is left out.
 *   scripts/runnable-ref/state-check.test.ts, asserted-arm: the win32 arm of the same case (near line
 *     1015, W50-T176). It asserts the released v3.0.0 runnable's exit 2 and its could-not-run line.
 *
 * 2026-12-22, plan 50-15:
 *   install/ledger.test.ts, partial-arm, twice (W50-T259): the FIFO arm of "readKitHomeRecord: absent,
 *     ok, unbound ..." (near line 646), after the absent, ok, unbound, malformed, link and directory
 *     records are asserted; and the FIFO arm of "backupContentRecord: a file's bytes and mode, ..."
 *     (near line 760), after the file, tree, link, hard-link, absent and behind-a-link records are.
 *   install/installer-prune.test.ts, partial-arm (W50-T205): the unreadable-at-record-time half of "a
 *     recorded backup whose content record is null is left, ..." (near line 494). The hand-made null
 *     half is asserted before this return.
 */
const SKIP_CENSUS_TAGGED: Readonly<Record<string, Readonly<Partial<Record<SkipCensusTagKind, number>>>>> = {
  "install/installer-prune.test.ts": { "partial-arm": 1 },
  "install/ledger.test.ts": { "partial-arm": 2 },
  "scripts/frontmatter.test.ts": { "partial-arm": 1 },
  "scripts/runnable-ref/state-check.test.ts": { "partial-arm": 1, "asserted-arm": 1 },
};

/**
 * The scanned set's floor. 178 files measured at 7b42e75f on 2026-12-22 (plan 50-13): every tracked
 * `*.test.ts` and `*.test-support.ts` outside scripts/e2e/. A floor, not a pin, so a later test file
 * moves nothing; a scan that came back short (a wrong pathspec, a git that answered nothing) is red.
 */
const SKIP_CENSUS_SCANNED_FLOOR = 170;

// 2026-12-22, plan 50-15: THERE IS NO OPEN LIST ANY MORE. Plan 50-13 measured 37 untagged findings in
// 15 files with this detector (the open sites of 50-SECURITY threats T-50-33 and T-50-36) and held them
// in a per-file list; plan 50-14 closed the 24 under scripts/ and plan 50-15 the 13 under install/, so
// the list is empty and is deleted. Any untagged finding in any scanned file is now red. A new site ends
// its case with ctx.skip and a W50 id; it is not tagged to pass.

interface SilentSkipFinding {
  readonly file: string;
  readonly line: number;
  readonly rule: "print-and-return" | "platform-return" | "vacuous-return" | "literal-skip-assertion";
  /** The kind text of a `skip-census:` tag on the return's own line, or null. */
  readonly tag: string | null;
}

const SKIP_PRINTERS = new Set([
  "console.log",
  "console.warn",
  "console.error",
  "console.info",
  "process.stdout.write",
  "process.stderr.write",
]);
const PLATFORM_CONDITION = /process\.platform|win32|WINDOWS|isWindows|IS_WIN/i;

function someNodeUnder(node: ts.Node, pred: (n: ts.Node) => boolean): boolean {
  let hit = false;
  const walk = (n: ts.Node): void => {
    if (hit) return;
    if (pred(n)) {
      hit = true;
      return;
    }
    ts.forEachChild(n, walk);
  };
  walk(node);
  return hit;
}

/** A call to a `.skip(` member: `ctx.skip(...)`, `it.skip(...)`, `context.skip(...)`. */
const isSkipMemberCall = (n: ts.Node): boolean =>
  ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "skip";

/** A print of a skip row: a printer call whose argument text matches /skip/i. */
const isSkipPrint = (n: ts.Node): boolean =>
  ts.isCallExpression(n) &&
  (ts.isPropertyAccessExpression(n.expression) || ts.isIdentifier(n.expression)) &&
  SKIP_PRINTERS.has(n.expression.getText()) &&
  n.arguments.some((a) => /skip/i.test(a.getText()));

/** A call to `expect` itself: `expect(...)`. `expect.soft(...)` is not one (LIMITS in the block header). */
const isExpectCall = (n: ts.Node): n is ts.CallExpression =>
  ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "expect";

/** A call that starts at `it` or `test`: `it(...)`, `it.each(...)(...)`, `test.skipIf(...)(...)`. */
function isTestCall(n: ts.Node): n is ts.CallExpression {
  if (!ts.isCallExpression(n)) return false;
  let callee: ts.Expression = n.expression;
  while (ts.isPropertyAccessExpression(callee) || ts.isCallExpression(callee)) callee = callee.expression;
  return ts.isIdentifier(callee) && (callee.text === "it" || callee.text === "test");
}

/** The text written in the test itself of a string, a template or a `+` holding one; "" for a computed value. */
function writtenText(e: ts.Expression): string {
  if (ts.isStringLiteralLike(e)) return e.text;
  if (ts.isTemplateExpression(e)) return [e.head.text, ...e.templateSpans.map((s) => s.literal.text)].join(" ");
  if (ts.isParenthesizedExpression(e)) return writtenText(e.expression);
  if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    return writtenText(e.left) + writtenText(e.right);
  }
  return "";
}

/** An `expect` on a text written in the test itself that holds the word SKIP or SKIPPED. */
const isLiteralSkipExpect = (n: ts.Node): boolean =>
  isExpectCall(n) && n.arguments[0] !== undefined && /\bSKIP(PED)?\b/.test(writtenText(n.arguments[0]));

const isBareReturn = (s: ts.Node): s is ts.ReturnStatement => ts.isReturnStatement(s) && s.expression === undefined;

/** The kind of a `skip-census:` line comment that trails `node` on its own line, or null. */
function trailingSkipCensusTag(text: string, node: ts.Node): string | null {
  const end = node.getEnd();
  const eol = text.indexOf("\n", end);
  const m = /^[ \t]*\/\/[ \t]*skip-census:[ \t]*(\S+)/.exec(text.slice(end, eol === -1 ? text.length : eol));
  return m === null ? null : (m[1] as string);
}

/** The silent-skip findings of one source text, in line order (the rules are in the block header). */
function silentSkipFindings(file: string, text: string): SilentSkipFinding[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const findings: SilentSkipFinding[] = [];
  const counted = new Set<ts.Node>();
  const lineOf = (n: ts.Node): number => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1;
  const scanBlock = (statements: ts.NodeArray<ts.Statement>): void => {
    let armed = false;
    for (const s of statements) {
      if (someNodeUnder(s, isSkipMemberCall)) armed = false;
      else if (someNodeUnder(s, isSkipPrint)) armed = true;
      if (armed && isBareReturn(s)) {
        counted.add(s);
        findings.push({ file, line: lineOf(s), rule: "print-and-return", tag: trailingSkipCensusTag(text, s) });
        armed = false;
      }
    }
  };
  const walk = (n: ts.Node): void => {
    if (ts.isBlock(n) || ts.isSourceFile(n) || ts.isModuleBlock(n) || ts.isCaseClause(n) || ts.isDefaultClause(n)) {
      scanBlock(n.statements);
    }
    if (ts.isIfStatement(n) && PLATFORM_CONDITION.test(n.expression.getText())) {
      const then = n.thenStatement;
      const last = ts.isBlock(then) ? then.statements[then.statements.length - 1] : then;
      if (last !== undefined && isBareReturn(last) && !counted.has(last) && !someNodeUnder(then, isSkipMemberCall)) {
        counted.add(last);
        findings.push({ file, line: lineOf(last), rule: "platform-return", tag: trailingSkipCensusTag(text, last) });
      }
    }
    ts.forEachChild(n, walk);
  };
  walk(sf);

  // The second pass (plan 50-17). It runs after the whole first one, so a return an older rule reports is
  // in `counted` by now and keeps that rule.
  const report = (r: ts.ReturnStatement, rule: SilentSkipFinding["rule"]): void => {
    if (counted.has(r)) return;
    counted.add(r);
    findings.push({ file, line: lineOf(r), rule, tag: trailingSkipCensusTag(text, r) });
  };
  const scanTestBody = (body: ts.Block): void => {
    const returns: ts.ReturnStatement[] = [];
    let firstCheck = Number.POSITIVE_INFINITY;
    const visit = (n: ts.Node, nested: boolean): void => {
      if (isExpectCall(n) || isSkipMemberCall(n)) firstCheck = Math.min(firstCheck, n.getStart());
      if (!nested && isBareReturn(n)) returns.push(n);
      const inside = nested || ts.isFunctionLike(n);
      ts.forEachChild(n, (c) => visit(c, inside));
    };
    visit(body, false);
    for (const r of returns) if (r.getStart() < firstCheck) report(r, "vacuous-return");
  };
  const scanLiteralAssertions = (statements: ts.NodeArray<ts.Statement>): void => {
    let armed = false;
    for (const s of statements) {
      if (someNodeUnder(s, isSkipMemberCall)) armed = false;
      else if (someNodeUnder(s, isLiteralSkipExpect)) armed = true;
      if (armed && isBareReturn(s)) {
        report(s, "literal-skip-assertion");
        armed = false;
      }
    }
  };
  const walkNewRules = (n: ts.Node): void => {
    if (isTestCall(n)) {
      for (const a of n.arguments) {
        if ((ts.isArrowFunction(a) || ts.isFunctionExpression(a)) && ts.isBlock(a.body)) scanTestBody(a.body);
      }
    }
    if (ts.isBlock(n) || ts.isSourceFile(n) || ts.isModuleBlock(n) || ts.isCaseClause(n) || ts.isDefaultClause(n)) {
      scanLiteralAssertions(n.statements);
    }
    ts.forEachChild(n, walkNewRules);
  };
  walkNewRules(sf);
  return findings.sort((a, b) => a.line - b.line);
}

/**
 * A finding no known tag accounts for: untagged, tagged with a kind outside the closed set, or of one of
 * the two plan 50-17 rules, which no tag excuses (a tag says an assertion came before the return; there
 * none did).
 */
const isUntaggedFinding = (f: SilentSkipFinding): boolean =>
  f.rule === "vacuous-return" ||
  f.rule === "literal-skip-assertion" ||
  f.tag === null ||
  !(SKIP_CENSUS_TAG_KINDS as readonly string[]).includes(f.tag);

const findingText = (f: SilentSkipFinding): string =>
  `${f.file}:${String(f.line)} ${f.rule}${f.tag === null ? "" : ` (tag ${f.tag})`}`;

/** Every tracked `*.test.ts` and `*.test-support.ts` outside scripts/e2e/, from git ls-files. */
function skipCensusScannedFiles(): string[] {
  const r = spawnSync("git", ["ls-files", "-z", "--", "*.test.ts", "*.test-support.ts"], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  if (r.status !== 0) throw new Error(`git ls-files failed (status ${String(r.status)}): ${r.stderr}`);
  return r.stdout
    .split("\0")
    .filter((f) => f !== "" && !f.startsWith("scripts/e2e/"))
    .sort();
}

let skipCensusMemo: { files: string[]; findings: SilentSkipFinding[] } | null = null;
/** The scanned set and its findings, read once for the cases below (source text only). */
function skipCensus(): { files: string[]; findings: SilentSkipFinding[] } {
  if (skipCensusMemo === null) {
    const files = skipCensusScannedFiles();
    const findings = files.flatMap((f) => silentSkipFindings(f, readFileSync(join(ROOT, f), "utf8")));
    skipCensusMemo = { files, findings };
  }
  return skipCensusMemo;
}

const SKIP_CENSUS_TIMEOUT_MS = 120_000;

describe("50-13 WIN-01 — the silent-skip census: a printed skip row ends its case through ctx.skip, never a bare return", () => {
  const synth = (body: string): SilentSkipFinding[] => silentSkipFindings("synthetic.test.ts", body);
  const DETECTOR = "the detector finds print-and-return and platform-return sites in synthetic sources";

  it(`${DETECTOR}: B1 a printed skip row then a bare return is one print-and-return finding at the return line`, () => {
    const src = [
      'it("x", () => {',
      '  const absent = probe();',
      "  if (absent !== null) {",
      '    console.warn(skipLine(absent, "the direct case"));',
      "    return;",
      "  }",
      "  expect(run()).toBe(0);",
      "});",
    ].join("\n");
    expect(synth(src)).toEqual([{ file: "synthetic.test.ts", line: 5, rule: "print-and-return", tag: null }]);
  });

  it(`${DETECTOR}: B2 a ctx.skip call before the return ends the case, so it is no finding`, () => {
    const printed = ['it("x", (ctx) => {', "  if (absent()) {", '    console.log("SKIPPED no fixture");', "    return;", "  }", "});"];
    const skipped = ['it("x", (ctx) => {', "  if (absent()) {", '    console.log("SKIPPED no fixture");', '    ctx.skip("W50-T000: SKIPPED no fixture");', "    return;", "  }", "});"];
    expect(synth(printed.join("\n")).map((f) => f.rule)).toEqual(["print-and-return"]);
    expect(synth(skipped.join("\n"))).toEqual([]);
  });

  it(`${DETECTOR}: B3 a printed row followed by continue, or by more statements and no return, is a partial arm that goes on`, () => {
    const returned = ["for (const x of xs) {", '  console.log(`SKIPPED ${x}`);', "  return;", "}"];
    const continued = ["for (const x of xs) {", '  console.log(`SKIPPED ${x}`);', "  continue;", "}"];
    const goesOn = ['it("x", () => {', '  console.warn("SKIPPED the FIFO arm");', "  expect(run()).toBe(0);", "});"];
    expect(synth(returned.join("\n")).map((f) => f.rule)).toEqual(["print-and-return"]);
    expect(synth(continued.join("\n"))).toEqual([]);
    expect(synth(goesOn.join("\n"))).toEqual([]);
  });

  it(`${DETECTOR}: B4 a platform test whose branch is a bare return is a platform-return finding; with ctx.skip it is none`, () => {
    expect(synth('it("x", () => {\n  if (process.platform === "win32") return;\n  expect(1).toBe(1);\n});')).toEqual([
      { file: "synthetic.test.ts", line: 2, rule: "platform-return", tag: null },
    ]);
    expect(synth('if (IS_WINDOWS) {\n  cleanup();\n  return;\n}').map((f) => f.rule)).toEqual(["platform-return"]);
    expect(synth('it("x", (ctx) => {\n  if (process.platform === "win32") {\n    ctx.skip("W50-T000: no FIFO");\n    return;\n  }\n});')).toEqual([]);
  });

  it(`${DETECTOR}: B5 a partial-arm or asserted-arm tag on the return's own line is a tagged finding of that kind`, () => {
    const partial = ['it("x", () => {', "  expect(a()).toBe(1);", "  if (absent()) {", '    console.log("W50-T000: SKIPPED the FIFO arm");', "    return; // skip-census: partial-arm", "  }", "});"];
    const asserted = ['it("x", () => {', '  if (process.platform === "win32") {', "    expect(run()).toBe(2);", "    return; // skip-census: asserted-arm", "  }", "});"];
    const p = synth(partial.join("\n"));
    const a = synth(asserted.join("\n"));
    expect(p).toEqual([{ file: "synthetic.test.ts", line: 5, rule: "print-and-return", tag: "partial-arm" }]);
    expect(a).toEqual([{ file: "synthetic.test.ts", line: 4, rule: "platform-return", tag: "asserted-arm" }]);
    expect([...p, ...a].filter(isUntaggedFinding)).toEqual([]);
  });

  it(`${DETECTOR}: B6 a tag naming any other kind is still an untagged finding`, () => {
    const src = ['it("x", () => {', "  if (absent()) {", '    console.log("SKIPPED x");', "    return; // skip-census: fine", "  }", "});"];
    const found = synth(src.join("\n"));
    expect(found).toEqual([{ file: "synthetic.test.ts", line: 4, rule: "print-and-return", tag: "fine" }]);
    expect(found.filter(isUntaggedFinding)).toHaveLength(1);
  });

  it(`${DETECTOR}: B7 a return with a value after a print hands the skip to the caller, so it is no finding`, () => {
    const bare = ["function stage() {", '  console.log("SKIPPED x");', "  return;", "}"];
    const withNull = ["function stage() {", '  console.log("SKIPPED x");', "  return null;", "}"];
    const withValue = ["function stage() {", '  console.log("SKIPPED x");', "  return entry;", "}"];
    expect(synth(bare.join("\n")).map((f) => f.rule)).toEqual(["print-and-return"]);
    expect(synth(withNull.join("\n"))).toEqual([]);
    expect(synth(withValue.join("\n"))).toEqual([]);
  });

  it(`${DETECTOR}: B8 process.stdout.write of a SKIP row then a bare return is a print-and-return finding`, () => {
    const src = ['it("x", () => {', "  if (absent()) {", '    process.stdout.write("SKIP no fixture on this host\\n");', "    return;", "  }", "});"];
    expect(synth(src.join("\n"))).toEqual([{ file: "synthetic.test.ts", line: 4, rule: "print-and-return", tag: null }]);
  });

  it(`${DETECTOR}: B9 a bare return before any expect or .skip call in an it or test body is one vacuous-return finding`, () => {
    const body = ["  if (readable()) return;", "  expect(run()).toBe(0);", "});"];
    const vacuous = [{ file: "synthetic.test.ts", line: 2, rule: "vacuous-return", tag: null }];
    expect(synth(['it("x", () => {', ...body].join("\n"))).toEqual(vacuous);
    expect(synth(['test("x", async function () {', ...body].join("\n"))).toEqual(vacuous);
    expect(synth(['it.each([1, 2])("x %i", (n) => {', ...body].join("\n"))).toEqual(vacuous);
    expect(synth(['it.skipIf(IS_ROOT)("x", (ctx) => {', ...body].join("\n"))).toEqual(vacuous);
    // A body with no return, and a source with no it or test call, give nothing.
    expect(synth('it("x", () => {\n  expect(run()).toBe(0);\n});')).toEqual([]);
    expect(synth("const x = 1;")).toEqual([]);
  });

  it(`${DETECTOR}: B10 a bare return after an expect or a .skip call is no finding; one directly before the first expect is`, () => {
    const before = ['it("x", (ctx) => {', "  if (a()) return;", "  expect(run()).toBe(0);", "  if (b()) return;", "});"];
    const afterExpect = ['it("x", (ctx) => {', "  expect(run()).toBe(0);", "  return;", "});"];
    const afterSkip = ['it("x", (ctx) => {', "  if (a()) {", '    ctx.skip("W50-T000: SKIPPED no fixture");', "    return;", "  }", "  expect(run()).toBe(0);", "});"];
    expect(synth(before.join("\n"))).toEqual([{ file: "synthetic.test.ts", line: 2, rule: "vacuous-return", tag: null }]);
    expect(synth(afterExpect.join("\n"))).toEqual([]);
    expect(synth(afterSkip.join("\n"))).toEqual([]);
  });

  it(`${DETECTOR}: B11 a bare return in a nested function of the body, or outside any it or test call, is no vacuous-return finding`, () => {
    const nested = ['it("x", () => {', "  const each = (n) => { if (n) return; };", "  function stop() { return; }", "  each(stop());", "  if (a()) return;", "  expect(run()).toBe(0);", "});"];
    const outside = ["function stage() {", "  if (a()) return;", "}", "beforeEach(() => {", "  if (a()) return;", "});"];
    expect(synth(nested.join("\n"))).toEqual([{ file: "synthetic.test.ts", line: 5, rule: "vacuous-return", tag: null }]);
    expect(synth(outside.join("\n"))).toEqual([]);
  });

  it(`${DETECTOR}: B12 an expect on a literal SKIPPED text and then a bare return is one literal-skip-assertion finding`, () => {
    const arm = (...inner: string[]): string => ['it("x", (ctx) => {', "  if (a()) {", ...inner, "    return;", "  }", "});"].join("\n");
    const literal = (line: number) => [{ file: "synthetic.test.ts", line, rule: "literal-skip-assertion", tag: null }];
    expect(synth(arm('    expect("SKIPPED: no fixture").toMatch(/^SKIPPED/);'))).toEqual(literal(4));
    expect(synth(arm("    expect(`SKIP ${dir} is readable`).toContain(dir);"))).toEqual(literal(4));
    expect(synth(arm('    expect("SKIPPED: " + `${dir} ` + "is readable").toMatch(/^SKIPPED/);'))).toEqual(literal(4));
    expect(synth(arm('    expect("SKIPPED: " + reason).toMatch(/^SKIPPED/);'))).toEqual(literal(4));
    // A .skip call between them, a literal without the word, and a computed value are none.
    expect(synth(arm('    expect("SKIPPED: no fixture").toMatch(/^SKIPPED/);', '    ctx.skip("W50-T000: SKIPPED no fixture");'))).toEqual([]);
    expect(synth(arm('    expect("ready").toBe("ready");'))).toEqual([]);
    expect(synth(arm("    expect(r.stdout).toContain(\"SKIPPED\");"))).toEqual([]);
  });

  it(`${DETECTOR}: B13 a return an older rule reports is counted once under that rule, no tag excuses a new rule, and findings come out in line order`, () => {
    const src = [
      'it("x", (ctx) => {',
      "  if (a()) return; // skip-census: partial-arm",
      '  if (process.platform === "win32") return;',
      "  if (b()) {",
      '    console.log("SKIPPED no fixture");',
      "    return;",
      "  }",
      "  if (c()) {",
      '    expect("SKIPPED no fixture").toMatch(/^SKIPPED/);',
      "    return; // skip-census: asserted-arm",
      "  }",
      "});",
    ];
    const found = synth(src.join("\n"));
    expect(found).toEqual([
      { file: "synthetic.test.ts", line: 2, rule: "vacuous-return", tag: "partial-arm" },
      { file: "synthetic.test.ts", line: 3, rule: "platform-return", tag: null },
      { file: "synthetic.test.ts", line: 6, rule: "print-and-return", tag: null },
      { file: "synthetic.test.ts", line: 10, rule: "literal-skip-assertion", tag: "asserted-arm" },
    ]);
    expect(found.filter(isUntaggedFinding)).toEqual(found);
  });

  it("the scanned set is derived from git ls-files, not listed, and holds at least the measured floor", () => {
    const { files } = skipCensus();
    expect(files.length, `the scanned set has ${String(files.length)} files, under the floor ${String(SKIP_CENSUS_SCANNED_FLOOR)}`).toBeGreaterThanOrEqual(
      SKIP_CENSUS_SCANNED_FLOOR,
    );
    expect(files).toContain("install/install.test.ts");
    expect(files).toContain("scripts/claim.test.ts");
    expect(files.filter((f) => f.startsWith("scripts/e2e/")), "the e2e lane is not scanned").toEqual([]);
    expect(files.filter((f) => !/\.test(-support)?\.ts$/.test(f)), "only test and test-support files are scanned").toEqual([]);
  }, SKIP_CENSUS_TIMEOUT_MS);

  it("each skip-census tag names a known kind, and the tagged sites are the counted ones", () => {
    const { findings } = skipCensus();
    const tagged = findings.filter((f) => f.tag !== null);
    const unknown = tagged.filter(isUntaggedFinding);
    expect(
      unknown.map(findingText),
      `a skip-census tag names a kind outside ${SKIP_CENSUS_TAG_KINDS.join(", ")}, or sits on a finding no tag excuses`,
    ).toEqual([]);
    const counts: Record<string, Partial<Record<SkipCensusTagKind, number>>> = {};
    for (const f of tagged) {
      const kind = f.tag as SkipCensusTagKind;
      const entry = (counts[f.file] ??= {});
      entry[kind] = (entry[kind] ?? 0) + 1;
    }
    expect(
      counts,
      `the tagged sites differ from SKIP_CENSUS_TAGGED; a tag needs a reviewed edit of that constant:\n${tagged.map(findingText).join("\n")}`,
    ).toEqual(SKIP_CENSUS_TAGGED);
  }, SKIP_CENSUS_TIMEOUT_MS);

  it("every scanned test file is free of an untagged silent-skip site", () => {
    const { findings } = skipCensus();
    expect(
      findings.filter(isUntaggedFinding).map(findingText),
      "a silent-skip site (the four rules are in the block header): end the case with ctx.skip and a W50 id (D-05)",
    ).toEqual([]);
  }, SKIP_CENSUS_TIMEOUT_MS);
});
