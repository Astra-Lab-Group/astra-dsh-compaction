# AGENTS.md — astra-dsh-util-sexp

What this repository is: a reader and writer for the data subset of
S-expressions, published as `@astra-lab-group/astra-dsh-util-sexp`.

What it is not: a Scheme implementation. Quote forms, vectors, characters and
reader macros are deliberately out of scope — see `README.md`.

Where the contract lives: `docs/design/`.

Rules that apply here:

- **The version line is this repository's.** It does not track the distribution's
  upstream release; a package reporting a version it does not have claims a
  contract it does not hold in full.
- **The licence is AGPL-3.0-or-later**, in `LICENSE`. Do not add files with a
  different licence without saying so in this file.
- **Nothing private goes in this repository.** It is public: no machine names, no
  addresses, no credential or environment-variable names that identify a host.
  The fixture in `tests/write.spec.ts` was rewritten for this reason.

The local half of this pair is `AGENTS.local.md`, which is git-ignored and holds
the identity and remote this repository is supposed to carry.
