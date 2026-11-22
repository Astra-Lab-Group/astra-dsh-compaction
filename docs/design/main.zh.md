# 上下文压缩

[English](compaction.md) | 中文

状态：契约。范围：本发行版的压缩提供者、其检索工具与后端扩展点。上游的 `ctx.compaction` 缝及其会话事件词汇保持不变。

## 上游提供什么

一条能力缝：`ctx.compaction`（每个上下文一个实现）、`compaction/*` 仅日志事件、通过带 `surfaceOp: replace` 的 `user/message` 完成摘要替换、`CompactionResult` 中的 shadowed 范围与序列，以及兄弟后端（`compaction-basic`、`compaction-image-offload`、`compaction-tool-result-pruner`）。其两个触发器是 token 压力与提供方确认的上下文溢出。

## 本发行版增加什么

`astra-dsh-compaction`——一个提供 `ctx.compaction` 的外部插件（与 ACP 适配器相同的组合层替换模式）。它承载有损默认实现、触发策略、检索工具与后端扩展点。上游包在树内保持原样；profile 挂载本插件而非 `@deepseek-ai/dsh-compaction-basic`。

### 触发

| 触发 | 来源 | 说明 |
|---|---|---|
| 压力 | 最近一次持久路由请求的 token 计数 | 主动；阈值可配置 |
| 上下文溢出 | 提供方自身的溢出错误 | 被动；在正常阈值以下强制做出有用的削减 |
| 消息数（可选） | 当前表面的消息数 | 当提供方按消息数而非 token 设限时启用；默认关闭 |

### 有损默认

默认后端复刻上游 `compaction-basic` 的行为：选定可压缩范围、用宿主 LLM 摘要、以摘要替换该范围。它可以**被关闭**：一旦挂载替代后端，默认实现被关闭而非静默共存——缝只有一个提供者，切换后端即切换实现。

### 检索工具

默认检索工具通过 `tools.register` 注册，回答模型的两个问题：某个位置附近被压缩掉了什么，以及被压缩范围内有哪些内容与查询匹配。它是 `ctx.sessionQuery` 之上的薄适配：本模块必须不自建搜索引擎。shadowed 序列来自压缩事件；内容来自会话存储。该工具可选（配置可禁用）。

### 后端扩展点

```ts cordis-types
interface CompactionBackend {
  /** Stable identifier shown in decision records and logs. */
  readonly id: string
  /** Declared capabilities, checked at load: a backend that is not auditable
   *  must say so, and a backend that needs the model must say so. */
  readonly capabilities: {
    readonly lossless: boolean
    readonly auditable: boolean
    readonly modelDependent: boolean
  }
  /** Produce the replacement for one selected range. */
  summarize(input: SummarizationInput, context?: BackendContext): Promise<SummaryResult>
  /** Optional additional model-facing tools (standard tools.register shape). */
  readonly tools?: readonly ToolDefinition[]
  /** Facts the decision record must carry: a prompt version, a digest, a model. */
  readonly provenance?: Readonly<Record<string, string>>
}
```

规则：

1. 后端声明自身能力；加载器拒绝需要后端未声明能力的配置。
2. 非 `auditable` 的后端绝不能被配置为默认；加载器拒绝仅以它为唯一后端启动，除非 profile 显式要求。
3. 后端的工具是附加的、标准形状的：任何后端都不得定义新的检索接口。
4. 后端失败仅在默认实现开启时回落到有损默认；否则压缩必须显式失败，而不是留下超大表面。
5. **同一时刻只有一个活跃后端。** 可以同时加载多个——设置界面因此可以点名当前活跃的那个——但只有活跃后端产生新摘要。若某会话已带有早先后端产生的摘要，它们原样保留。
6. **每条决策记录标明产出者**：后端 id、能力快照，以及后端声明的 `provenance`（提示词版本、指纹、模型 id）。记录让后来的阅读者对“正在看哪种记法”保持诚实。
7. **展开与后端无关。** 原始事件始终留在会话日志里，因此任何摘要都能通过默认检索工具按序号打开——即使写下它的后端已不再加载。*按其自身记法*阅读需要那个后端；审计其内容则从不需要。

## 非目标

- 不自建搜索引擎：检索只读 `ctx.sessionQuery`。
- 不与记忆重叠：记忆策展自己的存储；压缩只读会话日志。
- 无 UI、无审批交互、无持久规则。
- 不改变上游缝的事件或表面语义。

## 依赖

`@deepseek-ai/dsh-compaction`（仅类型）、`@deepseek-ai/dsh-llm`、`astra-dsh-session`、`@deepseek-ai/dsh-token-meter`（仅类型）、`@deepseek-ai/cordis`。本插件是外部包：自有 tsconfig、测试与 CI，经 `dsh plugin add` 挂载。

## 移除条件

当上游提供带能力声明的后端注册表与检索工具时，删除本插件并挂载上游 `compaction-basic`。
