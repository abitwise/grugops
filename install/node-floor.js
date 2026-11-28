// install/node-floor.ts — THE ONE NODE FLOOR (phase 46, plan 46-04, D-16).
//
// Imported FIRST by the three entries: install/grugops.ts (the npm bin), install/install.ts and
// install/uninstall.ts. ESM links the whole static graph first, then runs module bodies in import
// order, so this body runs before any sibling module body. On Node older than 22 it prints one
// plain sentence and exits 1, instead of a TypeError from code that needs Node 22.
//
// SYNTAX LIMIT: this module uses only syntax Node 14 parses (no logical assignment operators, no
// class static blocks, no regex `v` flag) and imports nothing. A parse error anywhere in the static graph
// comes before any module body runs (46-RESEARCH E5), so new syntax here would hide the sentence.
//
// The check is also a pure exported function, so a test on Node 22+ can pin the wording and the
// version comparison.
//
// Clear professional voice: this is a user-facing refusal.
/** The lowest Node.js major version grugops runs on. */
export const NODE_FLOOR_MAJOR = 22;
/**
 * nodeFloorProblem: the refusal sentence for a Node.js version below the floor, or null when the
 * version is at or above it. It compares the numeric major version (the part before the first
 * `.`), so `22.0.0-nightly20250101` counts as 22. It fails closed: an empty or unparseable version
 * gets the refusal, never null.
 */
export function nodeFloorProblem(version) {
    const text = String(version);
    const major = Number(text.split(".")[0]);
    if (text !== "" && Number.isFinite(major) && major >= NODE_FLOOR_MAJOR)
        return null;
    return ("grugops needs Node.js " +
        NODE_FLOOR_MAJOR +
        " or later; this is Node.js " +
        (text === "" ? "unknown" : text) +
        ". Install Node.js " +
        NODE_FLOOR_MAJOR +
        " or later and run the command again. Nothing was written.");
}
const problem = nodeFloorProblem(process.versions.node);
if (problem !== null) {
    process.stderr.write(problem + "\n");
    process.exit(1);
}
