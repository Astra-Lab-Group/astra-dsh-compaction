# astra-dsh-util-sexp

[English](README.md) | 中文

[![License](https://img.shields.io/badge/license-AGPL--3.0--or--later-blue.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/Astra-Lab-Group/astra-dsh-util-sexp)](https://github.com/Astra-Lab-Group/astra-dsh-util-sexp)
[![GitHub last commit](https://img.shields.io/github/last-commit/Astra-Lab-Group/astra-dsh-util-sexp)](https://github.com/Astra-Lab-Group/astra-dsh-util-sexp)
[![Star history](https://api.star-history.com/svg?repos=Astra-Lab-Group/astra-dsh-util-sexp&type=Date)](https://star-history.com/#Astra-Lab-Group/astra-dsh-util-sexp&Date)

## 描述

读写 S-expression 的数据子集：列表、符号、字符串、数字与布尔值。它是 Astra Harness
配置文档所采用的形式，存在的理由是让消费方能够携带 Scheme 形态的文档，而不必随身
携带 Scheme 解释器。

引号形式、向量、字符、reader 宏与块注释被刻意排除；边界写在
[docs/design/sexp.md](docs/design/sexp.md)。

## 快速开始

```bash
npm install @astra-lab-group/astra-dsh-util-sexp
```

## 用法

```ts
import { readAll, writeAll, sym, str } from '@astra-lab-group/astra-dsh-util-sexp'

const forms = [['connection', ['id', sym('local')], ['url', str('http://127.0.0.1:9901')]]
const text = writeAll(forms)   // (connection (id local) (url "http://127.0.0.1:9901"))
const back = readAll(text)     // 同一个结构
```

读与写是对称的。完整表面 —— `head`、`textOf`、`isSymbol`、`isString` —— 见
[docs/design/sexp.md](docs/design/sexp.md)。

## 开发

```bash
npm install
npm test
npm run build
```

## 参与贡献

向 `development` 提交 pull request；`main` 只接受 pull request。合并前两条分支跑同一套检查。

## 许可证

AGPL-3.0-or-later —— 见 [LICENSE](LICENSE)。
