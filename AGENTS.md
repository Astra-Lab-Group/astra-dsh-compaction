# astra-dsh-compaction

The distribution compaction provider for DeepSeek Harness: an external plugin that provides `ctx.compaction` (composition-level replacement, as the ACP adapter does), carrying the trigger policies, the closeable lossy default, the retrieval tool, and the backend contract.

## Toolchain

There is no repo-local Guix manifest: the distribution manifest is the single source.

```bash
guix shell -m ../astra-harness/.guix/manifest.scm
```

CI clones `astra-harness` beside this checkout for the same manifest and for workspace type resolution (nothing is published during development).

## Commands

```bash
corepack pnpm install
corepack pnpm run typecheck
corepack pnpm run test
```

## Layout

```
src/index.ts        the plugin: BasicCompactionEngine (ctx.compaction) + retrieval tool
src/{config,region,summarizer,types}.ts   the engine internals
docs/design/        the contract (en/zh)
test/               the engine and tool unit tests
```

## Conventions

- Contract first: behaviour changes update `docs/design/main.md` and `main.zh.md` in the same change.
- This plugin must not implement a search engine: retrieval reads the host session query.
- The lossy default is closeable; an alternative provider replaces it (one `ctx.compaction` per context).
- Never make a non-auditable backend the default (see the backend contract).
- AGPL-3.0-or-later; derived code stays attributed in `NOTICE`.

## Git

- Per-repo identity: `Alrcatraz <alrcatraz@gmx.com>`; commits signed (`commit.gpgsign=true`); tags unsigned.
- Commit messages follow conventional commits; one subject per change.
