# AGENTS.md — astra-dsh-compaction

## Scope

Context compaction for the Astra harness: region tracking, summarization
backends, and the compaction tool, published as
`@astra-lab-group/astra-dsh-compaction`.

Out of scope, deliberately: the session log itself (`astra-dsh-session`)
and the rewind/query strategies that consume compacted state. Those live
in the packages that depend on this one.

## Working style

- `npm run build` compiles; `npm run typecheck` checks without emitting;
  `npm test` runs the suite (the package currently ships without one —
  the script passes with no test files rather than failing CI).
- Changes go to `development`. `main` takes pull requests only; a release
  is a tag on `main` whose version matches `package.json`.
- `README.md` / `README.zh.md` stay paired: after restructuring headings,
  run `python3 scripts/check-pairing.py --write` to re-record.
