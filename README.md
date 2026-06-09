# 线索可追溯的 OC 角色发现器 MVP

这是一个用于验证“候选问题池 -> 跳题路由 -> 线索提取 -> 结论派生 -> 关联展示”的前端 MVP。当前版本不接真实 AI，也不包含具体角色样例。

## 模块

- `src/questionBank.ts`：候选问题池，只包含抽象问题。
- `src/questionRouter.ts`：选择种子问题，记录 asked / skipped / jump / stop。
- `src/clueExtractor.ts`：把抽象回答整理成 `Clue[]`。
- `src/conclusionDeriver.ts`：把 `Clue[]` 派生成 8 个 `Conclusion`。
- `src/confidenceEvaluator.ts`：按最低线索要求判断可信度。
- `src/traceResolver.ts`：根据 `evidenceClueIds` 解析 i 浮窗证据链。
- `src/mockGenerator.ts`：串联当前 mock 数据流。

## 当前数据流

1. 从 `questionBank` 读取候选问题。
2. `questionRouter` 选择少量种子问题，并根据抽象回答中的跳转组记录 jump。
3. `clueExtractor` 从抽象回答中生成线索。
4. `conclusionDeriver` 根据最低线索要求生成 8 个结论。
5. 页面展示左侧角色列表和右侧 8 个结论。
6. 点击 i 时，`traceResolver` 返回当前结论、支持线索、推导过程、降权线索、warnings、confidence。

## 当前 mock 范围

mock 数据只使用抽象占位符，例如 `问题 A`、`回答 A`、`线索 A`、`结论 A`、`推导步骤 A`、`降权线索 A`。

当前 mock 只验证结构能力：

- `Clue` 能通过 `evidenceClueIds` 关联到 `Conclusion`。
- i 浮窗能展示 evidence。
- 没有足够线索的结论会显示低可信或 warning。
- Raw JSON 默认折叠，并包含 `routingLog`。

## 运行

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

## 无污染检查

检查范围应覆盖 `src`、`README.md`、mock 文件和构建产物。项目自有内容不应包含具体角色故事、具体职业、具体地点、具体服装、具体武器、具体异能、具体人物关系样例。

## 后续接入真实 AI

下一轮可将 `src/mockGenerator.ts` 中的抽象 `plannedAnswers` 替换为真实 AI 追问结果，同时保留 `QuestionAnswer -> Clue[] -> Conclusion[] -> TraceResult` 的数据边界。本轮不接入真实 AI。
