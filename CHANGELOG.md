# Changelog

All notable changes to this package are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/), and versions follow
[Semantic Versioning](https://semver.org/).

## [0.1.0-alpha.1] — 2026-12-09

### Added

- `readAll` and `writeAll` for whole S-expression documents.
- `sym` and `str` for building nodes, `head` and `textOf` for reading them, and
  `isSymbol` / `isString` for testing them.
- `SexpSyntaxError` carrying the offset a document failed at.

### Notes

- First release of this package outside `astra-harness`. The version line is
  this repository's; it does not track the distribution's upstream release.
