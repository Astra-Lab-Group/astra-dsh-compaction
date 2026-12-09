# astra-dsh-util-sexp

English | [中文](README.zh.md)

[![License](https://img.shields.io/badge/license-AGPL--3.0--or--later-blue.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/Astra-Lab-Group/astra-dsh-util-sexp)](https://github.com/Astra-Lab-Group/astra-dsh-util-sexp)
[![GitHub last commit](https://img.shields.io/github/last-commit/Astra-Lab-Group/astra-dsh-util-sexp)](https://github.com/Astra-Lab-Group/astra-dsh-util-sexp)
[![Star history](https://api.star-history.com/svg?repos=Astra-Lab-Group/astra-dsh-util-sexp&type=Date)](https://star-history.com/#Astra-Lab-Group/astra-dsh-util-sexp&Date)

## Description

Reads and writes the data subset of S-expressions: lists, symbols, strings,
numbers and booleans. It is the form Astra Harness uses for its configuration
documents, and it exists so a consumer can carry a Scheme-shaped document
without shipping a Scheme interpreter.

Quote forms, vectors, characters, reader macros and block comments are
deliberately unsupported; the boundary is written in
[docs/design/sexp.md](docs/design/sexp.md).

## Quick Start

```bash
npm install @astra-lab-group/astra-dsh-util-sexp
```

## Usage

```ts
import { readAll, writeAll, sym, str } from '@astra-lab-group/astra-dsh-util-sexp'

const forms = [['connection', ['id', sym('local')], ['url', str('http://127.0.0.1:9901')]]
const text = writeAll(forms)   // (connection (id local) (url "http://127.0.0.1:9901"))
const back = readAll(text)     // the same structure
```

Reading and writing are symmetric. For the full surface - `head`, `textOf`,
`isSymbol`, `isString` - see [docs/design/sexp.md](docs/design/sexp.md).

## Development

```bash
npm install
npm test
npm run build
```

## Contributing

Open a pull request against `development`; `main` accepts pull requests only.
Both branches run the same checks before a merge.

## Licence

AGPL-3.0-or-later - see [LICENSE](LICENSE).
