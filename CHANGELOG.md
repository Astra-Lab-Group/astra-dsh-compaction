# Changelog

All notable changes to this package are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/), and versions follow
[Semantic Versioning](https://semver.org/).

## [0.1.0-alpha.4] — 2026-12-15

### Fixed

- The manifest declares the host range it was verified against as
  `engines.dsh` (`>=0.2.2-rc.3 <=0.2.2-rc.5`). The harness checks a plugin's
  `engines.dsh` first and falls back to its DSH peer ranges; the fork's own
  `astra-dsh-session` peer is not a DSH version, so without the declaration a
  harness on `0.2.2-rc.3` refused to mount the package.

## [0.1.0-alpha.3] — 2026-12-15

### Fixed

- Upstream dependencies pin the harness base release (`0.2.2-rc.3`) instead of
  `^0.2.3-alpha.4`, and the package declares the upstream range it is verified
  against (`>=0.2.2-rc.3 <=0.2.2-rc.5`): installing it beside a harness on
  `0.2.2-rc.3` no longer pulls a second, out-of-band copy of the upstream line.
- `CommandId` is imported from `@deepseek-ai/dsh-commands/brand`, its export on
  the `0.2.2-rc` line; the `0.2.3-alpha` layout did not carry that subpath.

## [0.1.0-alpha.1] — 2026-12-11

### Added

- First standalone release: the compaction package extracted from the
  astra-harness tree — region tracking, summarization backends, and the
  compaction tool.
