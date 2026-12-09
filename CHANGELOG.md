# Changelog

All notable changes to this package are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/), and versions follow
[Semantic Versioning](https://semver.org/).

## [0.1.0-alpha.2] — 2026-12-09

### Added

- A test suite for the reader. The writer had nine cases and the reader had
  none, so the half of the contract that accepts hand-written documents was
  exercised only as the writer's inverse. It now covers atoms, the symbol and
  string distinction, numbers that must not be coerced, nesting, comments,
  comma-as-whitespace, escapes, and five syntax errors with their offsets.

### Fixed

- The reader's module docstring named another package's module path.

### Notes

- The first published version carries no provenance attestation: it was
  submitted through staged publishing by hand, and only the workflow path
  attests. This version is the first one published by the workflow.

## [0.1.0-alpha.1] — 2026-12-09

### Added

- `readAll` and `writeAll` for whole S-expression documents.
- `sym` and `str` for building nodes, `head` and `textOf` for reading them, and
  `isSymbol` / `isString` for testing them.
- `SexpSyntaxError` carrying the offset a document failed at.

### Notes

- First release of this package outside `astra-harness`. The version line is
  this repository's; it does not track the distribution's upstream release.
