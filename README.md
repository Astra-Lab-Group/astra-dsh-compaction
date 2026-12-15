---
description: "The distribution compaction provider for Astra Harness: a `ctx.compaction` engine with trigger policies, a closeable lossy default, and a retrieval tool over the shared session query."
kind: "package-reference"
---

# astra-dsh-compaction

English | [中文](README.zh.md)

## Summary


The distribution compaction provider for Astra Harness: a `ctx.compaction` engine with trigger policies, a closeable lossy default, and a retrieval tool over the shared session query.

The toolchain is the distribution manifest: `guix shell -m ../astra-harness/.guix/manifest.scm`.

See `docs/design/` for the contract (English and Chinese).
## Table of Contents

## Upstream compatibility

`@astra-lab-group/astra-dsh-compaction` is this harness's replacement for the
upstream compaction provider. Each harness release locks the upstream version
it was last synced from — this one is `0.2.2-rc.3`, the version the in-tree
package still carries — and this package declares the upstream range it has
been verified against: **`>=0.2.2-rc.3 <=0.2.2-rc.5`**, the whole `0.2.2-rc`
line. Dependency edges pin the base release (`0.2.2-rc.3`), so one copy of
each upstream package resolves in the tree. The `0.2.3-alpha` line is outside
the range, so the range moves only when a harness release re-syncs and
re-verifies it.

## Dev Note

Developed in-tree: build and test with the repository's standard workflow (`pnpm run build`, `pnpm run test`); see the root README and AGENTS.md for the loop.

## Model Experience

### Request context and condition

#### What the model sees

The session surface after compaction: the backend's summary in its own notation, replacing the shadowed nodes it was computed from. `ctx.compaction` decides when that swap happens, and the summary's wording is data-dependent — this package owns its shape, not its words.

#### Token effect

Capped by design: the summary replaces shadowed nodes, trading a longer history for a bounded one, and the trigger policy decides when that trade happens.

#### KV Cache effect

Replacing earlier request tokens invalidates reuse from the first shadowed node onward; a session that already carries summaries from an earlier backend keeps them, and that switch point is where the prefix stops being reusable.

## Known Limitations and Deferred Work

- **Lossy by default** — the default backend discards detail the summary does not carry; a lossless digest lives in the companion lcm package.
- **One backend active at a time** — several may be loaded so a settings surface can name the active one, but only the active backend produces new summaries.
