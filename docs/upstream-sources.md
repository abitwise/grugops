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
