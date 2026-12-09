// check-claim-anchors.test.ts — the D-16 bijection + verbatim-at-anchor gate.
//
// Every case spawns the COMMITTED .js against a hermetic mirror under the OS temp dir via
// CHECK_ROOT, the pattern check-public-docs-vocabulary.test.ts and check-audit-register.test.ts
// both use. The green-baseline case was written and confirmed passing FIRST, against a
// deliberately permissive stub that checked nothing — that is what makes the refusal cases below a
// MEASUREMENT of the gate rather than a report that the module did not exist yet (the 28-03
// lesson, recorded in that plan's summary).

import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import {
  REGISTRY_PATH,
  readRegistry,
  scanAnchoredDocument,
  anchoredBlockAt,
} from "./audit-model.js";
import { spawnGrantScan } from "./kit-model.js";
import { CHECKPOINT_DEFAULTS } from "./checkpoints.js";
// (Plan 30-09, D-18) The dropped-claim authority, ASKED rather than retyped. A hand-copied
// disclosure in this file would be a second spelling of the exact bytes the gate exists to hold.
import { disclosureFor, guaranteesJoin } from "./generate-guarantees.js";
// (Plan 29-51) The exemption region's OWN declaration and OWN locator, asked rather than restated.
// A second spelling of "which lines are the disclaimer" in this file would be the duplicate-authority
// defect arriving inside the plan whose whole subject is removing one.
import {
  BANNED_CLAIM_EXEMPT_REGION,
  locateExemptRegion,
} from "./check-banned-claims.js";
// (Plan 43-11, D-25) The retired row's commit-token form, asked rather than retyped.
import { RETIRED_COMMIT_RE } from "./check-claim-anchors.js";

const REPO = join(import.meta.dirname, "..");
const GATE = join(REPO, "scripts", "check-claim-anchors.js");

function run(root: string): { status: number; out: string } {
  const r = spawnSync(process.execPath, [GATE], {
    encoding: "utf8",
    env: { ...process.env, CHECK_ROOT: root },
  });
  return { status: r.status ?? -1, out: `${r.stdout}${r.stderr}` };
}

function freshTmp(): string {
  return mkdtempSync(join(tmpdir(), "grugops-claim-anchors-"));
}

function writeAt(root: string, rel: string, body: string): void {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, body, "utf8");
}

const FENCE = "```";

interface ClaimSpec {
  id: string;
  file: string;
  line?: string;
  kind?: string;
  dependsOn?: string;
  status?: string;
  mechanism?: string;
  disposition?: string;
  findingId?: string;
  targetPhase?: string;
  text: string;
}

function registry(...claims: ClaimSpec[]): string {
  const blocks = claims.map((c) => {
    const meta = [
      `### ${c.id}`,
      "",
      `- file: ${c.file}`,
      `- line: ${c.line ?? "2"}`,
      `- kind: ${c.kind ?? "architecture"}`,
      `- depends_on: ${c.dependsOn ?? "—"}`,
      `- status: ${c.status ?? "true"}`,
      `- mechanism: ${c.mechanism ?? "Measured against the fixture tree."}`,
    ];
    if (c.disposition !== undefined) meta.push(`- disposition: ${c.disposition}`);
    if (c.findingId !== undefined) meta.push(`- finding_id: ${c.findingId}`);
    if (c.targetPhase !== undefined) meta.push(`- target_phase: ${c.targetPhase}`);
    return [...meta, "", FENCE, c.text, FENCE, ""].join("\n");
  });
  return ["# Fixture claim registry", "", "## Claims", "", ...blocks].join("\n");
}

/**
 * A mirror carrying one safety claim per floor, so D-14's two-sided completeness is satisfied by
 * the BASELINE and every case below is measuring the thing it names rather than tripping over an
 * unrelated floor-coverage failure.
 */
// Plan 47.1-05 (D-12): `open_pr` was retired into `delivery.merger`, so the baseline names the three floors left.
const FLOORS = "test_integrity, production_requires_human_confirmation, protected_branch_merge";

function baseline(): { root: string; docBody: string } {
  const root = freshTmp();
  const docBody = [
    "# Fixture",
    "",
    "<!-- claim: C-28-001 -->",
    "Humans always hold merge and deploy.",
    "",
    "<!-- claim: C-28-002 -->",
    "The installer never overwrites your content.",
    "and it removes only what it added.",
    "",
  ].join("\n");
  writeAt(root, "PUBLIC.md", docBody);
  writeAt(
    root,
    REGISTRY_PATH,
    registry(
      {
        id: "C-28-001",
        file: "PUBLIC.md",
        line: "4",
        kind: "safety",
        dependsOn: FLOORS,
        text: "Humans always hold merge and deploy.",
      },
      {
        id: "C-28-002",
        file: "PUBLIC.md",
        line: "7-8",
        text: "The installer never overwrites your content.\nand it removes only what it added.",
      },
    ),
  );
  return { root, docBody };
}

describe("check-claim-anchors: the green baseline", () => {
  it("exits 0 on a well-formed mirror and names the counts it read", () => {
    const { root } = baseline();
    const r = run(root);
    expect(r.status).toBe(0);
    expect(r.out).toMatch(/ALL CHECKS PASSED/);
    // The PASS line must state what was actually done, never a check that was not performed.
    expect(r.out).toMatch(/2 registry row\(s\)/);
    expect(r.out).toMatch(/2 verbatim comparison\(s\)/);
  });
});

describe("check-claim-anchors: the bijection, both directions", () => {
  it("refuses an anchor with no registry row, naming the id and the file", () => {
    const { root, docBody } = baseline();
    writeAt(root, "PUBLIC.md", `${docBody}\n<!-- claim: C-28-009 -->\nAn unregistered sentence.\n`);
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/C-28-009/);
    expect(r.out).toMatch(/PUBLIC\.md/);
    expect(r.out).toMatch(/unexpected/);
  });

  it("refuses a registry row with no anchor, naming the id and the file", () => {
    const { root } = baseline();
    // The row is registered; the anchor is absent from the document.
    writeAt(root, "PUBLIC.md", ["# Fixture", "", "Humans always hold merge and deploy.", ""].join("\n"));
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/C-28-001/);
    expect(r.out).toMatch(/PUBLIC\.md/);
    expect(r.out).toMatch(/missing/);
  });

  it("reports missing and unexpected ids in sorted id order, so two runs agree byte for byte", () => {
    const { root } = baseline();
    writeAt(
      root,
      "PUBLIC.md",
      ["# Fixture", "", "<!-- claim: C-28-009 -->", "x", "", "<!-- claim: C-28-003 -->", "y", ""].join("\n"),
    );
    const a = run(root);
    const b = run(root);
    expect(a.out).toBe(b.out);
    const at = a.out.indexOf("C-28-003");
    const bt = a.out.indexOf("C-28-009");
    expect(at).toBeGreaterThan(-1);
    expect(bt).toBeGreaterThan(at);
  });
});

describe("check-claim-anchors: the verbatim comparison", () => {
  it("refuses a changed sentence and prints BOTH strings and BOTH byte lengths", () => {
    const { root } = baseline();
    writeAt(
      root,
      "PUBLIC.md",
      [
        "# Fixture",
        "",
        "<!-- claim: C-28-001 -->",
        "Humans usually hold merge and deploy.",
        "",
        "<!-- claim: C-28-002 -->",
        "The installer never overwrites your content.",
        "and it removes only what it added.",
        "",
      ].join("\n"),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    // Asserting exit 1 alone would pass on ANY failure — the message must carry the evidence.
    expect(r.out).toContain("Humans always hold merge and deploy.");
    expect(r.out).toContain("Humans usually hold merge and deploy.");
    expect(r.out).toMatch(/36 byte/);
    expect(r.out).toMatch(/37 byte/);
  });

  it("refuses a whitespace-only divergence — the comparison is exact, never trimmed", () => {
    const { root } = baseline();
    writeAt(
      root,
      "PUBLIC.md",
      [
        "# Fixture",
        "",
        "<!-- claim: C-28-001 -->",
        "Humans always hold merge and deploy. ",
        "",
        "<!-- claim: C-28-002 -->",
        "The installer never overwrites your content.",
        "and it removes only what it added.",
        "",
      ].join("\n"),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/C-28-001/);
  });

  it("compares a multi-line claim across all of its lines", () => {
    const { root } = baseline();
    writeAt(
      root,
      "PUBLIC.md",
      [
        "# Fixture",
        "",
        "<!-- claim: C-28-001 -->",
        "Humans always hold merge and deploy.",
        "",
        "<!-- claim: C-28-002 -->",
        "The installer never overwrites your content.",
        "and it removes only what it ADDED.",
        "",
      ].join("\n"),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/C-28-002/);
  });
});

// ────────────────────────────────────────────────────────────────────────────────────────────────
describe("check-claim-anchors: a DROPPED claim is replaced in place (D-18)", () => {
  /**
   * The baseline mirror plus a config that lowers ONE floor, and the row resting on it marked
   * `dropped`. Everything a dropped case needs and nothing else, so a case varies exactly one thing.
   */
  function droppedMirror(opts: { docText?: string; status?: string; lower?: boolean } = {}): {
    root: string;
    disclosure: string;
  } {
    const root = freshTmp();
    if (opts.lower !== false) {
      writeAt(
        root,
        "agent-factory/config/factory.config.json",
        JSON.stringify({ checkpoints: { ...CHECKPOINT_DEFAULTS, test_integrity: "notify" } }),
      );
    }
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        {
          id: "C-28-001",
          file: "PUBLIC.md",
          line: "4",
          kind: "safety",
          dependsOn: FLOORS,
          status: opts.status ?? "dropped",
          text: "Humans always hold merge and deploy.",
        },
        {
          id: "C-28-002",
          file: "PUBLIC.md",
          line: "7-8",
          text: "The installer never overwrites your content.\nand it removes only what it added.",
        },
      ),
    );
    // The disclosure is asked of the ONE authority, never retyped here: a hand-copied expectation
    // in a test file is a second spelling of the very bytes this gate exists to hold.
    const row = guaranteesJoin(root).find((r) => r.claimId === "C-28-001");
    if (row === undefined) throw new Error("the dropped fixture row is not in the join");
    // With nothing lowered there IS no disclosure — `disclosureFor` refuses to retract a sentence
    // that still holds, which is the point of that refusal. The fixture then carries the original
    // text, which is what a direction-1 mirror looks like on disk.
    const disclosure = opts.lower === false ? "Humans always hold merge and deploy." : disclosureFor(row);
    writeAt(
      root,
      "PUBLIC.md",
      [
        "# Fixture",
        "",
        "<!-- claim: C-28-001 -->",
        opts.docText ?? disclosure,
        "",
        "<!-- claim: C-28-002 -->",
        "The installer never overwrites your content.",
        "and it removes only what it added.",
        "",
      ].join("\n"),
    );
    return { root, disclosure };
  }

  it("GREEN when the anchored region carries the GENERATED disclosure", () => {
    const { root } = droppedMirror();
    const r = run(root);
    expect(r.status).toBe(0);
    expect(r.out).toMatch(/ALL CHECKS PASSED/);
    // The PASS line states how many comparisons went against generated text — a number, not a
    // claim: a gate that printed a PASS for a comparison it did not perform is this milestone's
    // carried-forward AP-1.
    expect(r.out).toMatch(/of which 1 compared against GENERATED disclosure text/);
  });

  it("RED when the disclosure at the anchor is HAND-WRITTEN, however plausible", () => {
    // RED-FIRST, and the plausibility is the point. This substitute says the same thing a reader
    // would say — it names the checkpoint, the value and the default — and it is still refused,
    // because the mechanism's text is generated and a paraphrase of it is not it.
    const { root, disclosure } = droppedMirror({
      docText:
        "This guarantee is lowered in this repo: `test_integrity=notify`, below its default " +
        "`block`.",
    });
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/not byte-identical to the GENERATED disclosure/);
    expect(r.out).toMatch(/hand-written substitute/);
    // …and the refusal hands over the exact bytes, so the remedy is a paste and not another guess.
    expect(r.out).toContain(JSON.stringify(disclosure));
    // It is NOT reported as a deletion: something stands under the anchor.
    expect(r.out).not.toMatch(/has been DELETED/);
  });

  it("a DELETED anchored region has its OWN message, distinct from a drifted one", () => {
    // The two used to be one message. Deletion is the act D-18 prohibits; drift is an ordinary
    // stale regeneration. A reader sent to the drift remedy for a deletion is told to RECORD what
    // someone removed rather than to put it back.
    const { root } = droppedMirror({ docText: "" });
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/has been DELETED/);
    expect(r.out).toMatch(/forbids deleting, striking through or quietly rewording/);
    // DISCRIMINATION, BOTH WAYS: the deletion message is not what a drift produces.
    const drift = run(droppedMirror({ docText: "Something else entirely." }).root);
    expect(drift.status).toBe(1);
    expect(drift.out).not.toMatch(/has been DELETED/);
    expect(drift.out).toMatch(/not byte-identical to the GENERATED disclosure/);
  });

  it("a deletion is reported for a STANDING row too — the rule is about the document", () => {
    const { root, docBody } = baseline();
    expect(docBody.length).toBeGreaterThan(0);
    writeAt(
      root,
      "PUBLIC.md",
      [
        "# Fixture",
        "",
        "<!-- claim: C-28-001 -->",
        "",
        "<!-- claim: C-28-002 -->",
        "The installer never overwrites your content.",
        "and it removes only what it added.",
        "",
      ].join("\n"),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/has been DELETED/);
    expect(r.out).toMatch(/C-28-001/);
  });

  it("the BIJECTION still holds in both directions over a dropped row", () => {
    // A drop that removed the anchor would be the silent deletion D-18 forbids, and it must surface
    // as the ordinary bijection failure rather than as some new dropped-row-specific silence.
    const { root } = droppedMirror();
    writeAt(
      root,
      "PUBLIC.md",
      [
        "# Fixture",
        "",
        "<!-- claim: C-28-002 -->",
        "The installer never overwrites your content.",
        "and it removes only what it added.",
        "",
      ].join("\n"),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/bijection does not hold/);
    expect(r.out).toMatch(/missing \[C-28-001\]/);
  });

  it("CONTIGUITY still holds over a dropped row — the id stays in the sequence", () => {
    // The other structural half. A drop that DELETED the row would leave a gap here; the dropped
    // row is still counted, so the sequence is unbroken and a genuine deletion still reds.
    const { root } = droppedMirror();
    const registryText = readFileSync(join(root, REGISTRY_PATH), "utf8");
    // Renumber the dropped row to C-28-003, leaving C-28-001 unfilled: the shape a delete-and-renumber
    // would produce.
    writeAt(root, REGISTRY_PATH, registryText.replace(/C-28-001/g, "C-28-003"));
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/claim ids are not contiguous/);
  });

  it("REFUSES a `dropped` row whose floors are all at their default (direction 1)", () => {
    const { root } = droppedMirror({ lower: false });
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/disagree/);
    expect(r.out).toMatch(/C-28-001/);
  });

  it("REFUSES a lowered floor whose dependent row is NOT dropped (direction 2)", () => {
    const { root } = droppedMirror({ status: "true", docText: "Humans always hold merge and deploy." });
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/disagree/);
    expect(r.out).toMatch(/replace the text at its anchor with EXACTLY/);
  });

  it("a `dropped` row is EXEMPT from the disposition and finding_id obligations", () => {
    // …and the exemption is watched from the other side in the same run: the fixture carries
    // neither key, and an `overstated` row carrying neither is still refused. The exemption is a
    // stronger bar (the text is mechanically replaced), never a hole a status can be laundered into.
    const { root } = droppedMirror();
    expect(run(root).status).toBe(0);

    const laundered = droppedMirror({ status: "overstated", docText: "Humans always hold merge and deploy." });
    const r = run(laundered.root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/disposition/);
  });

  it("REFUSES a NON-safety row marked dropped — a row resting on no floor cannot be dropped", () => {
    const root = freshTmp();
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        {
          id: "C-28-001",
          file: "PUBLIC.md",
          line: "4",
          kind: "safety",
          dependsOn: FLOORS,
          text: "Humans always hold merge and deploy.",
        },
        { id: "C-28-002", file: "PUBLIC.md", line: "7", status: "dropped", text: "A plain sentence." },
      ),
    );
    writeAt(
      root,
      "PUBLIC.md",
      [
        "# Fixture",
        "",
        "<!-- claim: C-28-001 -->",
        "Humans always hold merge and deploy.",
        "",
        "<!-- claim: C-28-002 -->",
        "A plain sentence.",
        "",
      ].join("\n"),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/rests on no floor/);
  });

  it("no anchor this mechanism can ever rewrite falls inside the byte-frozen exemption region", () => {
    // THE TWO-FILE-CHANGE QUESTION, ASKED RATHER THAN ASSUMED. Editing a denial sentence inside
    // check-banned-claims' exemption region is a two-file change under D-04. A drop rewrites the
    // text at an anchor, so the question is whether any anchor inside that region could ever be
    // dropped — and the answer is structural, not incidental: dropping requires a `depends_on`
    // floor, which only a `kind: safety` row carries. DERIVED here, both halves, so a safety row
    // arriving inside the region later reds this case instead of being discovered at gate time.
    const exemptText = readFileSync(join(REPO, BANNED_CLAIM_EXEMPT_REGION.file), "utf8");
    // ONE LINE ASSEMBLY, HANDED TO BOTH READERS. `locateExemptRegion` takes lines and
    // `scanAnchoredDocument` takes text but POPS the empty element a terminating newline produces,
    // so the two arrays differ by one element at the END and never at any index a region bound or
    // an anchor uses. Indices are compared across them below, which is exactly the coordinate shear
    // this repository has paid for, so the premise is asserted rather than assumed.
    const scan = scanAnchoredDocument(exemptText);
    const exemptLines = exemptText.split("\n");
    for (let i = 0; i < scan.lines.length; i++) {
      expect(scan.lines[i], `line ${i} differs between the two assemblies`).toBe(exemptLines[i]);
    }
    const region = locateExemptRegion(exemptLines);
    expect(region, "the exemption region must be locatable").not.toBeNull();
    const claims = readRegistry(REPO).claims;
    const inRegion = scan.anchors
      .filter((a) => a.index >= region!.headingAt && a.index < region!.endBefore)
      .map((a) => a.id);
    expect(inRegion.length, "a vacuous answer would prove nothing").toBeGreaterThan(0);
    for (const id of inRegion) {
      const row = claims.find((c) => c.id === id);
      expect(row, `${id} is anchored in the region with no registry row`).toBeDefined();
      expect(row!.kind, `${id} sits inside the byte-frozen region and IS droppable`).not.toBe("safety");
      expect(row!.dependsOn, `${id} rests on a floor and is therefore droppable`).toEqual([]);
    }
  });
});

describe("check-claim-anchors: the adjacency edges (AUDIT-03 probe)", () => {
  it("parses two anchors on consecutive lines as two distinct anchors, the second claiming the line below IT", () => {
    const root = freshTmp();
    writeAt(
      root,
      "PUBLIC.md",
      ["# Fixture", "", "<!-- claim: C-28-001 -->", "<!-- claim: C-28-002 -->", "The shared claim line.", ""].join(
        "\n",
      ),
    );
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        // C-28-001's claim line is the line below IT, which is C-28-002's anchor. Registering that
        // literal text is the only way the first row could pass, and it is exactly what a reader
        // must not be able to do by accident — so this fixture registers the TRUE sentence and the
        // gate must report the first row as a mismatch while recognizing BOTH ids.
        { id: "C-28-001", file: "PUBLIC.md", line: "4", text: "The shared claim line." },
        { id: "C-28-002", file: "PUBLIC.md", line: "5", text: "The shared claim line." },
      ),
    );
    const r = run(root);
    // Both ids are RECOGNIZED — neither is reported as an unexpected or a missing anchor.
    expect(r.out).not.toMatch(/missing \[[^\]]*C-28-00[12]/);
    expect(r.out).not.toMatch(/unexpected \[[^\]]*C-28-00[12]/);
    // C-28-002's claim line is the line below the SECOND anchor and therefore matches.
    // C-28-001's is the second anchor line itself and therefore does not.
    expect(r.status).toBe(1);
    expect(r.out).toContain("<!-- claim: C-28-002 -->");
    expect(r.out).toMatch(/C-28-001/);
  });

  it("refuses an anchor on the last line of a file by name, rather than reading past the end", () => {
    const root = freshTmp();
    writeAt(root, "PUBLIC.md", ["# Fixture", "", "<!-- claim: C-28-001 -->"].join("\n"));
    writeAt(root, REGISTRY_PATH, registry({ id: "C-28-001", file: "PUBLIC.md", line: "4", text: "Anything." }));
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/last line|end of/i);
    expect(r.out).toMatch(/C-28-001/);
    expect(r.out).not.toMatch(/undefined/);
  });

  it("refuses a duplicate anchor id, naming the id and EVERY file carrying it", () => {
    const { root } = baseline();
    writeAt(root, "OTHER.md", ["# Other", "", "<!-- claim: C-28-001 -->", "Humans always hold merge and deploy.", ""].join("\n"));
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        { id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: FLOORS, text: "Humans always hold merge and deploy." },
        { id: "C-28-002", file: "OTHER.md", line: "4", text: "Humans always hold merge and deploy." },
      ),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/duplicate anchor id: C-28-001/);
    // The count and BOTH files, not merely the word "duplicate" — a message naming one file would
    // send a reader to fix half the problem.
    expect(r.out).toMatch(/anchored 2 times/);
    expect(r.out).toContain("PUBLIC.md");
    expect(r.out).toContain("OTHER.md");
  });

  it("refuses a malformed anchor id rather than silently ignoring the comment", () => {
    const { root, docBody } = baseline();
    writeAt(root, "PUBLIC.md", `${docBody}\n<!-- claim: CLM-001 -->\nA sentence.\n`);
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/CLM-001/);
    expect(r.out).toMatch(/canonical/i);
  });
});

describe("check-claim-anchors: the scan set is DERIVED, not hand-listed", () => {
  it("scans a fourth anchored document that exists only in the fixture registry, with no source edit", () => {
    const { root, docBody } = baseline();
    writeAt(root, "FOURTH.md", ["# Fourth", "", "<!-- claim: C-28-003 -->", "A fourth document's claim.", ""].join("\n"));
    writeAt(root, "PUBLIC.md", docBody);
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        { id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: FLOORS, text: "Humans always hold merge and deploy." },
        { id: "C-28-002", file: "PUBLIC.md", line: "7-8", text: "The installer never overwrites your content.\nand it removes only what it added." },
        { id: "C-28-003", file: "FOURTH.md", line: "4", text: "A fourth document's claim." },
      ),
    );
    const r = run(root);
    expect(r.status).toBe(0);
    // The fourth document entered the scan by being REGISTERED. If membership were hand-listed the
    // gate would not have looked at it and its anchor would be an unexpected one.
    expect(r.out).toContain("FOURTH.md");
  });

  // ── 28-REVIEW WR-08: an unanchorable row is PRESENCE-checked, not merely counted. ────────────────
  //
  // RED AGAINST THE PRE-FIX BUILD. `anchoredDocs()` filters to `.md`, and a non-markdown row was
  // exempt from ALL verification rather than only from the anchor bijection — a `plugin.json` row
  // whose verbatim text had been edited away passed green. The stated exclusion reason ("a JSON file
  // cannot carry an HTML comment") justifies dropping the ANCHOR requirement, not the VERBATIM one,
  // which needs no anchor at all.
  it("refuses an unanchorable row whose verbatim text is ABSENT from the file it names", () => {
    const { root } = baseline();
    writeAt(root, "plugin.json", '{\n  "description": "something else entirely"\n}\n');
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        { id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: FLOORS, text: "Humans always hold merge and deploy." },
        { id: "C-28-002", file: "PUBLIC.md", line: "7-8", text: "The installer never overwrites your content.\nand it removes only what it added." },
        { id: "C-28-003", file: "plugin.json", line: "2", text: '  "description": "the text this row claims is there",' },
      ),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/C-28-003/);
    expect(r.out).toContain("plugin.json");
    expect(r.out).toMatch(/not present in the file/);
    // The message must state the asymmetry a reader needs: position cannot be checked, presence can.
    expect(r.out).toMatch(/POSITION-checked.*PRESENCE-checked/s);
  });

  it("PASSES an unanchorable row whose verbatim text IS present, and counts it as a comparison", () => {
    // The adjacency half. Without it the case above is consistent with a gate that reds on every
    // unanchorable row.
    const { root } = baseline();
    const verbatim = '  "description": "grugops — an agent factory.",';
    writeAt(root, "plugin.json", `{\n${verbatim}\n  "name": "grugops"\n}\n`);
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        { id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: FLOORS, text: "Humans always hold merge and deploy." },
        { id: "C-28-002", file: "PUBLIC.md", line: "7-8", text: "The installer never overwrites your content.\nand it removes only what it added." },
        { id: "C-28-003", file: "plugin.json", line: "2", text: verbatim },
      ),
    );
    const r = run(root);
    expect(r.status).toBe(0);
    // Three comparisons, not two: the unanchorable row was CHECKED rather than counted and skipped.
    expect(r.out).toMatch(/3 verbatim comparison\(s\)/);
    // And the PASS line no longer claims the row's freshness rests on the registry row alone.
    expect(r.out).toMatch(/PRESENCE-checked/);
  });

  it("refuses an unanchorable row naming a file that does not exist", () => {
    const { root } = baseline();
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        { id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: FLOORS, text: "Humans always hold merge and deploy." },
        { id: "C-28-002", file: "PUBLIC.md", line: "7-8", text: "The installer never overwrites your content.\nand it removes only what it added." },
        { id: "C-28-003", file: "gone.json", line: "2", text: "anything" },
      ),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/gone\.json/);
    expect(r.out).toMatch(/does not exist/);
  });

  it("refuses a registry whose markdown rows are empty rather than passing over an empty intersection", () => {
    const root = freshTmp();
    writeAt(root, "plugin.json", "{}");
    writeAt(
      root,
      REGISTRY_PATH,
      registry({ id: "C-28-001", file: "plugin.json", line: "1", text: "Only an unanchorable row." }),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/no markdown|zero markdown/i);
  });
});

describe("check-claim-anchors: D-14 and D-17 completeness", () => {
  it("refuses a kind:safety row naming no floor", () => {
    const root = freshTmp();
    writeAt(root, "PUBLIC.md", ["# F", "", "<!-- claim: C-28-001 -->", "A safety sentence.", ""].join("\n"));
    writeAt(
      root,
      REGISTRY_PATH,
      registry({ id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: "—", text: "A safety sentence." }),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/C-28-001/);
    expect(r.out).toMatch(/depends_on|floor/i);
  });

  it("refuses a safety floor with no claim mapped to it, naming the floor", () => {
    const root = freshTmp();
    writeAt(root, "PUBLIC.md", ["# F", "", "<!-- claim: C-28-001 -->", "A safety sentence.", ""].join("\n"));
    writeAt(
      root,
      REGISTRY_PATH,
      registry({ id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: "production_requires_human_confirmation", text: "A safety sentence." }),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/test_integrity/);
    expect(r.out).toMatch(/protected_branch_merge/);
  });

  it("refuses a blank mechanism — an unmeasured status is a verdict nobody reached", () => {
    const { root } = baseline();
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        { id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: FLOORS, mechanism: "—", text: "Humans always hold merge and deploy." },
        { id: "C-28-002", file: "PUBLIC.md", line: "7-8", text: "The installer never overwrites your content.\nand it removes only what it added." },
      ),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/mechanism/);
    expect(r.out).toMatch(/C-28-001/);
  });

  it("refuses a non-true row carrying no disposition and no finding id", () => {
    const { root } = baseline();
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        { id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: FLOORS, status: "false", text: "Humans always hold merge and deploy." },
        { id: "C-28-002", file: "PUBLIC.md", line: "7-8", text: "The installer never overwrites your content.\nand it removes only what it added." },
      ),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/disposition|finding/i);
  });

  it("refuses a claim id sequence with a gap", () => {
    const { root, docBody } = baseline();
    writeAt(root, "PUBLIC.md", docBody.replace("C-28-002", "C-28-004"));
    writeAt(
      root,
      REGISTRY_PATH,
      registry(
        { id: "C-28-001", file: "PUBLIC.md", line: "4", kind: "safety", dependsOn: FLOORS, text: "Humans always hold merge and deploy." },
        { id: "C-28-004", file: "PUBLIC.md", line: "7-8", text: "The installer never overwrites your content.\nand it removes only what it added." },
      ),
    );
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/contiguous|gap/i);
  });
});

describe("check-claim-anchors: the stripHtmlComments collision", () => {
  it("names no stripHtmlComments CALL SITE — the gate reads raw bytes", () => {
    const src = readFileSync(join(REPO, "scripts", "check-claim-anchors.ts"), "utf8");
    // The helper's NAME must appear (the header records the collision) but never as an invocation.
    expect(src).toContain("stripHtmlComments");
    const callSites = src
      .split("\n")
      .filter((l) => !l.trim().startsWith("//"))
      .filter((l) => /stripHtmlComments\s*\(/.test(l));
    expect(callSites).toEqual([]);
  });

  it("keeps the three anchored documents out of spawnGrantScan() — the scan stripHtmlComments feeds", () => {
    const scan = spawnGrantScan();
    expect(scan.length).toBeGreaterThan(0);
    for (const doc of ["README.md", "AGENTS.md", "agent-factory/README.md"]) {
      expect(scan).not.toContain(doc);
      expect(scan.filter((s) => s.endsWith(`/${doc}`))).toEqual([]);
    }
  });
});

// ── 28-REVIEW WR-05: the entry-guard and root-override idioms are ONE shape across the set. ───────
//
// DERIVE THE SET, ASSERT ITS MEMBERS — never fix the one file the review happened to name and leave
// the next divergence to be found by the next review. The set is every scripts/ source that declares
// an `isEntry` guard, discovered by scanning rather than listed here, and its cardinality is pinned
// two-sided so a new gate joins the assertion by EXISTING.
describe("the standalone-gate idioms are uniform across scripts/", () => {
  function entryGuardSources(): { name: string; src: string }[] {
    const out: { name: string; src: string }[] = [];
    for (const name of readdirSync(join(REPO, "scripts")).sort()) {
      if (!name.endsWith(".ts") || name.endsWith(".test.ts")) continue;
      const src = readFileSync(join(REPO, "scripts", name), "utf8");
      if (/const isEntry =/.test(src)) out.push({ name, src });
    }
    return out;
  }

  it("every isEntry guard delegates to the ONE entrypoint authority", () => {
    const sources = entryGuardSources();
    // Two-sided pin. A set that silently shrank would assert the property over fewer files than it
    // names; one that grew is a gate nobody reviewed.
    //
    // 7 → 8 (29-02) check-banned-claims · 8 → 9 (29-03) check-imperative-lexicon · 9 → 10 (29-04)
    // check-diff-disposition · 10 → 11 (30-07) generate-guarantees · 11 → 12 (30-11 round 3)
    // check-residual-citations · 12 → 14 (30-11 round 4) generate-hook-manifest and
    // hook-manifest-freshness, the derived decider-closure manifest and its drift gate.
    // 14 → 15 (32.1-05 task 2) check-build-parity, the working-tree parity assertion moved out of
    // an inline package.json compound and into a gate module. It joins this assertion by EXISTING,
    // which is what the two-sided pin is for.
    // 15 → 16 (33-01 task 1) capture-live, the Phase 33 live-capture runner. Its entry guard
    // delegates to `isEntrypoint(import.meta.url)` so the offline suite can import its derivations
    // without the import running a capture inside the vitest worker. Re-derived rather than
    // incremented: `grep -l 'const isEntry =' scripts/*.ts` minus test files reports 16.
    // 16 → 17 (33-07 task 2) check-flip-manifest, the GAP-D1 flip gate. Its entry guard delegates
    // to `isEntrypoint(import.meta.url)` so the planted-tree suite can import its parsers without
    // the import running the gate inside the vitest worker. Re-derived rather than incremented:
    // `grep -l 'const isEntry =' scripts/*.ts` minus test files reports 17.
    // 17 → 19 (plan 37-03, recorded 2026-10-22 by plan 37-08, whose full run found it) generate-runnable-embeds
    // and runnable-embeds-freshness, the runnable-embed generator and its drift gate. Both delegate to
    // `isEntrypoint(import.meta.url)`. Re-derived rather than incremented: `grep -l 'const isEntry ='
    // scripts/*.ts` minus test files reports 19.
    // 19 → 20 (plan 40-01 task 1, D-27) check-role-rules, the derived role-rule inventory. Its entry
    // guard delegates to `isEntrypoint(import.meta.url)` so its own test can import the derivation
    // without the import running the check inside the vitest worker. Re-derived rather than
    // incremented: `grep -l 'const isEntry =' scripts/*.ts` minus test files reports 20.
    //
    // THE PROPERTY THIS CASE ASSERTS CHANGED IN ROUND 4, AND THE REASON IS THE FINDING. It used to
    // require each guard to spell `import.meta.url === pathToFileURL(process.argv[1]).href`. That
    // comparison is FALSE under a symlinked invocation path — `import.meta.url` is realpath-resolved
    // and `argv[1]` is not — so a script invoked that way exits 0 having done nothing, which a caller
    // reads as a pass. Round 3 fixed it in ONE file; reviewer 6 measured three others still carrying
    // it, including the gate round 3 had just created. A predicate with fourteen spellings is not
    // fixed by fixing one of them, so there is now one authority (`scripts/is-entry.ts`) and this
    // case asserts DELEGATION to it rather than uniformity of a spelling that was itself wrong.
    expect(sources.length).toBe(20);
    expect(sources.length).not.toBe(19);
    expect(sources.length).not.toBe(21);
    const offenders = sources
      .filter((s) => !/isEntrypoint\(import\.meta\.url\)/.test(s.src))
      .map((s) => `scripts/${s.name}`);
    expect(
      offenders,
      `these entry guards do not delegate to isEntrypoint():\n  ${offenders.join("\n  ")}\n` +
        `A per-file spelling of the entrypoint predicate silently no-ops under a symlinked ` +
        `invocation path — exit 0, zero bytes — which a caller reads as a pass.`,
    ).toEqual([]);
    // Non-vacuity: the one authority must be the file that actually performs the comparison.
    const auth = readFileSync(join(REPO, "scripts", "is-entry.ts"), "utf8");
    expect(auth).toMatch(/realpathSync/);
    expect(auth).toMatch(/resolvedHref/);
  });

  it("every *_ROOT override uses the truthiness ternary, so an empty env var degrades to the repo root", () => {
    // `??` and the ternary differ on exactly one input: an empty string. With `??` an empty
    // CHECK_ROOT resolves every path against the process CWD instead of the repo root.
    const offenders: string[] = [];
    for (const { name, src } of entryGuardSources()) {
      src.split("\n").forEach((line, n) => {
        if (/process\.env\.(CHECK_ROOT|NUL_SCAN_ROOT)\s*\?\?/.test(line)) {
          offenders.push(`scripts/${name}:${n + 1}: ${line.trim()}`);
        }
      });
    }
    expect(offenders, `a root override is using \`??\` rather than the sibling ternary`).toEqual([]);
    // Non-vacuity: the scan must actually be reading files that DO declare a root override.
    const withRoot = entryGuardSources().filter((s) =>
      /process\.env\.(CHECK_ROOT|NUL_SCAN_ROOT)/.test(s.src),
    );
    expect(withRoot.length).toBeGreaterThan(4);
  });
});

describe("check-claim-anchors: the real tree", () => {
  it("exits 0 against the repository as committed by plan 28-04", () => {
    const r = spawnSync(process.execPath, [GATE], { encoding: "utf8" });
    expect(`${r.stdout}${r.stderr}`).toMatch(/ALL CHECKS PASSED/);
    expect(r.status).toBe(0);
  });

  it("is wired in CI as well as here — a gate that runs only from a test is borrowed, not wired", () => {
    const ci = readFileSync(join(REPO, ".github", "workflows", "ci.yml"), "utf8");
    expect(ci.split("check-claim-anchors.js").length - 1).toBe(1);
  });
});

// ── (PLAN 29-51) THE GATE DECLARES NO ANCHOR GRAMMAR, NO LINE ASSEMBLY AND NO BYTE COMPARISON. ───
//
// ASSERT THE ABSENCE, NOT THE CHANGE. A rewire is worth nothing if the declarations it replaced are
// still sitting in the file unused, or come back a year later — an unused second grammar is how two
// rules for one question survive the plan that unified them. So this case is DERIVED FROM THE
// MODULE'S OWN TEXT rather than from a list of names a later edit would not be added to.
//
// AND THE PROBES' OWN PREMISE IS ASSERTED FIRST. A probe that matches nothing anywhere passes this
// case vacuously and reports the absence of a defect it is incapable of finding. Each probe is
// therefore run against the AUTHORITY, where it must match, before it is run against the gate, where
// it must not.
describe("check-claim-anchors: the gate declares none of the moved constructs (plan 29-51)", () => {
  const PROBES: readonly { name: string; re: RegExp; why: string }[] = [
    {
      name: "an anchor-comment REGEX LITERAL",
      re: /\/\^<!--/,
      why: "a second anchor grammar over the same bytes — the LANG-07 defect this move exists to prevent",
    },
    {
      name: "a line assembly",
      re: /\.split\("\\n"\)/,
      why: "a second assembly of one document — the coordinate-shear axis every such defect in this phase came from",
    },
    {
      name: "a Buffer EQUALITY",
      re: /\.equals\(/,
      why: "a second byte comparison, which could drift away from the one the registry freeze is defined by",
    },
  ];

  function textOf(rel: string): string {
    return readFileSync(join(REPO, "scripts", rel), "utf8");
  }
  // Both the source AND the committed twin: a declaration can be reintroduced in either, and it is
  // the twin that actually runs.
  const GATE_FILES = ["check-claim-anchors.ts", "check-claim-anchors.js"];
  const AUTHORITY_FILES = ["audit-model.ts", "audit-model.js"];

  it("PREMISE: every probe finds its subject in the AUTHORITY, so none can pass vacuously", () => {
    for (const p of PROBES) {
      for (const f of AUTHORITY_FILES) {
        expect(p.re.test(textOf(f)), `${p.name} must be present in ${f}`).toBe(true);
      }
    }
  });

  it("the gate declares no anchor grammar, no line assembly and no byte equality of its own", () => {
    for (const p of PROBES) {
      for (const f of GATE_FILES) {
        const hits = textOf(f)
          .split("\n")
          .map((l, i) => ({ l, n: i + 1 }))
          .filter(({ l }) => p.re.test(l));
        expect(
          hits.map((h) => `${f}:${h.n}: ${h.l.trim()}`),
          `${f} must declare no ${p.name} — ${p.why}`,
        ).toEqual([]);
      }
    }
  });

  it("VACUITY GUARD: the gate still carries the unanchorable PRESENCE check, a DIFFERENT comparison", () => {
    // Without this, the case above would also pass on a gate that had stopped comparing bytes
    // altogether. The presence check is `Buffer.includes` over the WHOLE FILE, is deliberately
    // outside the authority's scope, and must survive the rewire untouched.
    for (const f of GATE_FILES) {
      const src = textOf(f);
      expect(src, `${f} keeps the unanchorable presence check`).toContain(
        'bytes.includes(Buffer.from(claim.verbatim, "utf8"))',
      );
    }
  });

  it("and it ASKS the authority instead — the four moved symbols are imported, not declared", () => {
    const src = textOf("check-claim-anchors.ts");
    const importBlock = src.slice(src.indexOf('from "./audit-model.js"') - 1200, src.indexOf('from "./audit-model.js"'));
    for (const sym of [
      "MARKDOWN_SUFFIX",
      "anchoredDocs",
      "scanAnchoredDocument",
      "anchoredBlockAt",
    ]) {
      expect(importBlock, `${sym} is imported from the authority`).toContain(sym);
      // and never declared here
      expect(
        new RegExp(`^\\s*(export\\s+)?(const|function)\\s+${sym}\\b`, "m").test(src),
        `${sym} is not re-declared in the gate`,
      ).toBe(false);
    }
  });
});

// ── (PLAN 29-51) THE EXEMPTION DOCUMENT'S ANCHORED-LINE SET, MEASURED HERE SO 29-52 INHERITS IT. ─
//
// Round-6 CR-01's stronger fix is to require every suppressed banned-claim occurrence to sit on a
// line inside a registry-anchored, byte-frozen block. That is an INTERSECTION of two index sets
// derived by two different modules over one document, and this repository's most expensive recurring
// defect is exactly that shape: two expressions assembling one document and then trading indices
// computed in different coordinate systems.
//
// So the intersection's PREMISE is asserted here, before the plan that spends it is written. The
// numbers themselves are published in 29-51-SUMMARY.md rather than pinned as literals — a line
// number in an assertion is the set-literal drift this repository has diagnosed twice.
describe("check-claim-anchors: the anchored-line set of the exemption document (plan 29-51)", () => {
  const DOC = BANNED_CLAIM_EXEMPT_REGION.file;
  const text = readFileSync(join(REPO, DOC), "utf8");
  const claims = readRegistry(REPO).claims.filter((c) => c.file === DOC);
  const scan = scanAnchoredDocument(text);

  it("the exemption document is registered, anchored, and every one of its blocks is frozen", () => {
    expect(claims.length, "the exemption document carries registry rows").toBeGreaterThan(0);
    expect(scan.anchors.length, "…and anchors").toBeGreaterThan(0);
    expect(scan.attempts, "…and no near-anchor attempt").toEqual([]);
    const byId = new Map(scan.anchors.map((a) => [a.id, a]));
    for (const c of claims) {
      const anchor = byId.get(c.id);
      expect(anchor, `${c.id} is anchored in ${DOC}`).toBeDefined();
      const block = anchoredBlockAt(scan, anchor!, c.verbatim);
      expect(block.overruns, `${c.id} does not overrun`).toBe(false);
      expect(block.matches, `${c.id}'s bytes are frozen`).toBe(true);
      expect(block.end, `${c.id}'s extent lies inside the assembly`).toBeLessThanOrEqual(
        scan.contentLineCount,
      );
    }
  });

  it("THE INTERSECTION PREMISE: the two consumers' arrays are the SAME coordinate system", () => {
    // `locateExemptRegion` measures the region over the array its CALLER hands in — a raw
    // `text.split("\n")`. `scanAnchoredDocument` drops the single empty element a TERMINATING
    // newline produces. The two therefore differ in LENGTH by at most that one element, and they
    // must be ELEMENTWISE IDENTICAL everywhere the authority has a line, or an index produced by one
    // and spent against the other addresses a different line. Asserted, never assumed.
    const raw = text.split("\n");
    expect(raw.length - scan.contentLineCount).toBeLessThanOrEqual(1);
    expect(raw.length).toBeGreaterThanOrEqual(scan.contentLineCount);
    for (let i = 0; i < scan.contentLineCount; i += 1) {
      expect(raw[i], `the two arrays agree at index ${i}`).toBe(scan.lines[i]);
    }
    // …and the only element the authority dropped is the terminator's empty one.
    if (raw.length > scan.contentLineCount) expect(raw[scan.contentLineCount]).toBe("");
  });

  it("the region carries anchored blocks, and every one of them lies INSIDE the region", () => {
    const raw = text.split("\n");
    const region = locateExemptRegion(raw);
    expect(region, "the one named exemption region resolves").not.toBeNull();
    const body = { start: region!.headingAt + 1, end: region!.endBefore };
    expect(body.end - body.start, "the region body is non-empty").toBeGreaterThan(0);

    // THE SELECTION IS BY ANCHOR POSITION AND THE ASSERTION IS ABOUT THE BLOCK'S EXTENT, and those
    // must be two different things. A first draft selected on the extent and then asserted the
    // extent, which is unfalsifiable by construction — every member satisfies the assertion because
    // the filter is the assertion. Found by mutating `end` and watching the case stay green.
    const byId = new Map(scan.anchors.map((a) => [a.id, a]));
    const inside = claims
      .map((c) => anchoredBlockAt(scan, byId.get(c.id)!, c.verbatim))
      .filter((b) => b.anchorIndex >= region!.headingAt && b.anchorIndex < body.end);
    expect(inside.length, "the region carries at least one anchored block").toBeGreaterThan(0);
    for (const b of inside) {
      expect(b.matches, `${b.id} inside the region is frozen`).toBe(true);
      expect(b.start, `${b.id}'s block starts inside the region`).toBeGreaterThanOrEqual(body.start);
      expect(b.end, `${b.id}'s block ends inside the region`).toBeLessThanOrEqual(body.end);
    }
    // The anchored coverage is a SUBSET of the region — the containment plan 29-52 intersects
    // against. Its SIZE is a measurement published in the SUMMARY, deliberately not pinned here.
    const covered = new Set<number>();
    for (const b of inside) for (let i = b.start; i < b.end; i += 1) covered.add(i);
    expect(covered.size).toBeGreaterThan(0);
    expect(covered.size).toBeLessThanOrEqual(body.end - body.start);
    for (const i of covered) {
      expect(i, "every covered index is inside the region body").toBeGreaterThanOrEqual(body.start);
      expect(i).toBeLessThan(body.end);
    }
  });
});

// ── (Plan 43-01, D-25) THE RETIRED STATUS ─────────────────────────────────────────────────────
//
// A retired row is a claim the docs WITHDREW. Its row and id stay in the registry; its text and its
// anchor leave the named file. The gate holds the withdrawal by checking ABSENCE, the inverse of the
// unanchorable PRESENCE check above, so a retirement that left the sentence on the page is red.

/** A retired row's mechanism names the reason and the last commit where the text stood. */
const RETIRED_MECHANISM =
  "Withdrawn by the docs rewrite; the text last stood in PUBLIC.md at `a067c6e`.";

const RETIRED_TEXT = "Every agent runs in parallel.";

/**
 * The baseline mirror plus one retired `architecture` row, C-28-003, naming PUBLIC.md. Its text is
 * NOT in the document and no anchor for it is, which is the only state the retired arm admits.
 */
function retiredMirror(over: Partial<ClaimSpec> = {}): { root: string; docBody: string } {
  const { root, docBody } = baseline();
  writeAt(
    root,
    REGISTRY_PATH,
    registry(
      {
        id: "C-28-001",
        file: "PUBLIC.md",
        line: "4",
        kind: "safety",
        dependsOn: FLOORS,
        text: "Humans always hold merge and deploy.",
      },
      {
        id: "C-28-002",
        file: "PUBLIC.md",
        line: "7-8",
        text: "The installer never overwrites your content.\nand it removes only what it added.",
      },
      {
        id: "C-28-003",
        file: "PUBLIC.md",
        line: "10",
        status: "retired",
        mechanism: RETIRED_MECHANISM,
        text: RETIRED_TEXT,
        ...over,
      },
    ),
  );
  return { root, docBody };
}

describe("check-claim-anchors: a retired row (D-25) passes only while its text and anchor are gone", () => {
  it("PASSES a retired row whose text is absent from its named file, and counts it in the PASS line", () => {
    const { root } = retiredMirror();
    const r = run(root);
    expect(r.out).toMatch(/ALL CHECKS PASSED/);
    expect(r.status).toBe(0);
    expect(r.out).toMatch(/3 registry row\(s\)/);
    expect(r.out).toMatch(/1 retired/);
  });

  it("refuses a retired row whose verbatim text is still in the named file, naming the id and the file", () => {
    const { root, docBody } = retiredMirror();
    writeAt(root, "PUBLIC.md", `${docBody}\n${RETIRED_TEXT}\n`);
    const r = run(root);
    expect(r.status).toBe(1);
    // The refusal is the retired arm's, not a parse refusal that merely mentions the id.
    expect(r.out).not.toMatch(/could not be parsed/);
    expect(r.out).toMatch(/FAIL .*C-28-003.*retired.*PUBLIC\.md|FAIL .*PUBLIC\.md.*C-28-003.*retired/);
    expect(r.out).toMatch(/1 CHECK\(S\) FAILED/);
  });

  it("refuses a retired row whose anchor is still in the named file, naming the id", () => {
    const { root, docBody } = retiredMirror();
    writeAt(root, "PUBLIC.md", `${docBody}\n<!-- claim: C-28-003 -->\nA sentence that replaced it.\n`);
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).not.toMatch(/could not be parsed/);
    expect(r.out).toMatch(/FAIL .*C-28-003.*anchor/);
    // Reported once, by the retired arm, and not a second time as an unexpected anchor.
    expect(r.out).toMatch(/1 CHECK\(S\) FAILED/);
  });
});

describe("check-claim-anchors: the retired arm's refusals (D-25)", () => {
  it("refuses a retired `kind: safety` row by name: a safety claim leaves a page only through `dropped`", () => {
    const { root } = retiredMirror({ kind: "safety", dependsOn: "protected_branch_merge" });
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).not.toMatch(/could not be parsed/);
    expect(r.out).toMatch(/FAIL .*C-28-003.*safety.*only through `dropped`/);
  });

  it("refuses a retired row naming a file that does not exist: a missing file is not proof of absence", () => {
    const { root } = retiredMirror({ file: "GONE.md" });
    const r = run(root);
    expect(r.status).toBe(1);
    expect(r.out).toMatch(/FAIL .*C-28-003.*GONE\.md.*does not exist/);
  });

  it("refuses a retired row whose mechanism names no backticked 7-40 character hex commit", () => {
    for (const mechanism of [
      "Withdrawn by the docs rewrite.",
      "Withdrawn; the text last stood at a067c6e, not backticked.",
      "Withdrawn; too short a token: `a067c6`.",
      `Withdrawn; too long a token: \`${"a".repeat(41)}\`.`,
      "Withdrawn; not hex: `a067c6g`.",
    ]) {
      const { root } = retiredMirror({ mechanism });
      const r = run(root);
      expect(r.status, mechanism).toBe(1);
      expect(r.out, mechanism).toMatch(/FAIL .*C-28-003.*commit/);
    }
  });

  it("admits a full 40-character commit token as well as a short one", () => {
    const { root } = retiredMirror({
      mechanism: "Withdrawn; the text last stood at `a067c6e6e7eb2090eb44b47a0d001e622248402e`.",
    });
    const r = run(root);
    expect(r.out).toMatch(/ALL CHECKS PASSED/);
    expect(r.status).toBe(0);
  });

  it("needs no disposition and no finding_id: a withdrawn sentence is not a finding", () => {
    // retiredMirror() writes neither key, so the green run IS the exemption; this case names it.
    const { root } = retiredMirror();
    const r = run(root);
    expect(r.status).toBe(0);
    expect(r.out).not.toMatch(/disposition/);
    expect(r.out).not.toMatch(/finding_id/);
  });

  it("judges a retired row against its NAMED file only: the same text in another file does not fail it", () => {
    const { root } = retiredMirror();
    writeAt(root, "OTHER.md", `# Another page\n\n${RETIRED_TEXT}\n`);
    const r = run(root);
    expect(r.out).toMatch(/ALL CHECKS PASSED/);
    expect(r.status).toBe(0);
  });
});

// ── (Plan 43-11, D-25) THE RETIRED-COMMIT PROOF, ON THE LIVE TREE ────────────────────────────────
//
// The gate checks only the FORM of a retired row's commit token (RETIRED_COMMIT_RE). This case
// checks the commit itself, by reading git objects: the commit a retired row's mechanism names must
// be an ancestor of HEAD, and `git show <sha>:<file>` must still hold the row's verbatim text.
//
// THE MERGE STYLE THIS ASSUMES, STATED RATHER THAN HIDDEN. It holds because this repository commits
// phase work straight to main (`.planning/config.json`: `git.branching_strategy` is `none`), so a
// named commit stays on HEAD's history, and CI checks out full history (`fetch-depth: 0` in
// .github/workflows/ci.yml). A squash or rebase merge, or a shallow clone, would leave a named
// commit unreachable. The case then FAILS by id and sha; it never skips. The ancestor check is what
// makes a local run agree with CI: an orphaned commit still in the local object store does not pass.

/** The first backticked hex commit token in a mechanism, or null. RETIRED_COMMIT_RE decides form. */
function retiredCommitOf(mechanism: string): string | null {
  const m = RETIRED_COMMIT_RE.exec(mechanism);
  return m === null ? null : m[0].slice(1, -1);
}

/**
 * Every reason the named commit does not prove the retired row's text once stood in its file. An
 * empty list is the proof. Never throws and never skips: a missing object is a finding.
 */
function retiredCommitFindings(
  root: string,
  row: { readonly id: string; readonly file: string; readonly mechanism: string; readonly verbatim: string },
): string[] {
  const sha = retiredCommitOf(row.mechanism);
  if (sha === null) return [`${row.id}: the mechanism names no backticked commit`];
  const anc = spawnSync("git", ["merge-base", "--is-ancestor", sha, "HEAD"], { cwd: root, encoding: "utf8" });
  if (anc.status !== 0) {
    return [
      `${row.id}: commit ${sha} is missing or not on HEAD's history (git merge-base --is-ancestor ` +
        `exit ${anc.status}). A squash or rebase merge, or a shallow clone, leaves it unreachable. ` +
        `Fix: re-point the row's mechanism to the commit on main where the text last stood (the row's ` +
        `verbatim block is the text to look for).`,
    ];
  }
  const show = spawnSync("git", ["show", `${sha}:${row.file}`], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (show.status !== 0) {
    return [`${row.id}: commit ${sha} has no ${row.file} (git show exit ${show.status})`];
  }
  if (!show.stdout.includes(row.verbatim)) {
    return [
      `${row.id}: ${row.file} at commit ${sha} does not contain the row's verbatim text, so ${sha} ` +
        `is not a commit where the text stood. Fix: re-point the mechanism to the commit on main ` +
        `where the text last stood.`,
    ];
  }
  return [];
}

describe("check-claim-anchors: every retired row names a commit on HEAD's history that held its text (D-25)", () => {
  it("LIVE TREE: each retired row's commit is an ancestor of HEAD and holds the verbatim; there are 3", () => {
    const retired = readRegistry(REPO).claims.filter((c) => c.status === "retired");
    const findings = retired.flatMap((c) => retiredCommitFindings(REPO, c));
    expect(findings.join("\n")).toBe("");
    expect(retired.map((c) => c.id).sort().join(", ")).toBe("C-28-002, C-28-003, C-28-008");
  });

  it("FAILS by id and sha, never skips, when the named commit is not in the repository", () => {
    const sha = "0000000deadbeef0000000deadbeef0000000000";
    const findings = retiredCommitFindings(REPO, {
      id: "C-28-999",
      file: "README.md",
      mechanism: `Withdrawn; the text last stood at \`${sha}\`.`,
      verbatim: RETIRED_TEXT,
    });
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatch(/C-28-999/);
    expect(findings[0]).toContain(sha);
    expect(findings[0]).toMatch(/missing or not on HEAD's history/);
    expect(findings[0]).toMatch(/re-point the row's mechanism/);
  });

  it("FAILS by id and sha when the named commit is on HEAD's history but never held the text", () => {
    const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: REPO, encoding: "utf8" }).stdout.trim();
    const findings = retiredCommitFindings(REPO, {
      id: "C-28-998",
      file: "README.md",
      mechanism: `Withdrawn; the text last stood at \`${head}\`.`,
      verbatim: RETIRED_TEXT,
    });
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatch(/C-28-998/);
    expect(findings[0]).toContain(head);
    expect(findings[0]).toMatch(/does not contain the row's verbatim text/);
  });
});
