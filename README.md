# astra-dsh-util-sexp

[![npm](https://img.shields.io/npm/v/@astra-lab-group/astra-dsh-util-sexp?label=npm)](https://www.npmjs.com/package/@astra-lab-group/astra-dsh-util-sexp)
[![licence](https://img.shields.io/badge/licence-AGPL--3.0--or--later-blue.svg)](LICENSE)

Read and write the data subset of S-expressions — the form Astra Harness uses for
its configuration documents.

读写 S-expression 的数据子集 —— Astra Harness 配置文档所用的形式。

## Why this exists / 为什么存在

The configuration single source of truth for the Astra family is Guile Scheme, and
most consumers do not need a Scheme interpreter: they need lists, symbols, strings
and numbers. This package reads and writes exactly that subset, so a registry, a
tool or a test can carry a Scheme-shaped document without shipping Guile.

Astra 家族的配置单一真源是 Guile Scheme，而多数消费方并不需要 Scheme 解释器 ——
它们需要的是列表、符号、字符串与数字。本包读写的正是这个子集，于是注册表、工具
或测试都能携带 Scheme 形态的文档，而不必随身携带 Guile。

## Quick start / 快速开始

```sh
npm install @astra-lab-group/astra-dsh-util-sexp
```

```ts
import { readAll, writeAll, sym, str } from '@astra-lab-group/astra-dsh-util-sexp'

const forms = [['connection', ['id', sym('local')], ['url', str('http://127.0.0.1:9901')]]]
const text = writeAll(forms)   // (connection (id local) (url "http://127.0.0.1:9901"))
const back = readAll(text)     // the same structure
```

读与写是对称的：写出去的文档读回来是同一个结构。

## What it deliberately does not support / 刻意不支持

Quote forms, vectors, characters, reader macros, and comments beyond `;` to the
end of a line. A document that needs them is not data any more; it should be
derived through Guile at build time instead.

引号形式、向量、字符、reader 宏，以及 `;` 行尾注释之外的注释。需要它们的文档
已不再是数据 —— 那应当在构建期由 Guile 派生。

## Development / 开发

```sh
npm install
npm test
```

The reader and the writer are the whole surface: `readAll` and `writeAll` for
whole documents, `sym` and `str` for building them, and `head` / `textOf` /
`isSymbol` / `isString` for inspecting what came back.

读与写就是全部表面：整篇文档用 `readAll` 与 `writeAll`，构造用 `sym` 与 `str`，
检视回来的内容用 `head` / `textOf` / `isSymbol` / `isString`。

## Licence / 许可证

AGPL-3.0-or-later. See [LICENSE](LICENSE).

采用 AGPL-3.0-or-later，详见 [LICENSE](LICENSE)。
