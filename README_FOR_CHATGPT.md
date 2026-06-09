# README_FOR_CHATGPT.md

这是一份给另一个 ChatGPT 的项目交接说明，不是普通用户 README。

## 1. 项目目标

本项目是一个“线索可追溯的 OC 角色发现器”MVP。

核心逻辑不是直接填写角色字段，也不是随机生成角色设定，而是：

`问题答案 -> Clue 线索 -> 8 个 Conclusion 结论 -> 点击 i 查看证据链`

最终页面只展示角色列表、8 个最终结论、证据链按钮、提示词区域和折叠 Raw JSON。结论必须由线索证明，不能凭空生成。

## 2. 当前完成状态

已完成：

- 页面结构
- 左侧角色列表
- 右侧 8 个结论卡片
- i 证据链浮窗
- Raw JSON 折叠
- `questionBank`
- `questionRouter`
- `clueExtractor`
- `conclusionDeriver`
- `confidenceEvaluator`
- `traceResolver`
- `structure test`
- 防污染检查

未完成：

- 真实 AI 接入
- 真实角色内容生成
- 真实动态问答
- 真实内容质量评估
- 用户输入控制变量
- 生图提示词优化

## 3. 技术栈与运行方式

技术栈：

- Vite
- React
- TypeScript
- npm

安装依赖：

```bash
npm install
```

启动本地开发：

```bash
npm run dev
```

运行结构测试：

```bash
npm run test:structure
```

构建：

```bash
npm run build
```

## 4. 文件结构

关键文件路径和职责：

- `src/types.ts`
  - 核心 TypeScript 类型定义。
- `src/questionBank.ts`
  - 候选问题池。当前有 40 个抽象问题，8 个问题组，每组 5 个。
- `src/questionRouter.ts`
  - 跳题路由。负责选择种子问题、跳过已覆盖问题、记录 jump 和 stop。
- `src/clueExtractor.ts`
  - 从抽象 `QuestionAnswer` 中生成 `Clue[]`。
- `src/conclusionDeriver.ts`
  - 从 `Clue[]` 派生 8 个 `Conclusion`。
- `src/confidenceEvaluator.ts`
  - 定义 8 个结论的最低线索要求，并判断 `high / medium / low / conflict`。
- `src/traceResolver.ts`
  - 根据 `Conclusion.evidenceClueIds` 找到对应 `Clue`，提供给 i 浮窗展示。
- `src/mockGenerator.ts`
  - 当前 mock 数据流入口。用抽象 `plannedAnswers` 串联路由、线索提取和结论派生。
- `src/main.tsx`
  - 页面组件入口。包含左侧角色列表、右侧结论卡片、i 浮窗、提示词区、Raw JSON 折叠区。
- `src/styles.css`
  - 页面样式。
- `scripts/structure-test.mjs`
  - 最小结构测试脚本。
- `README.md`
  - 当前项目 README。
- `README_FOR_CHATGPT.md`
  - 本交接文档。

当前没有 `app`、`components`、`lib`、`data`、`test`、`tests`、`mock`、`mocks` 目录。

## 5. 当前核心数据结构

当前实际类型位于 `src/types.ts`。

```ts
export type Confidence = "high" | "medium" | "low" | "conflict";

export type ConclusionId =
  | "name"
  | "age"
  | "appearance"
  | "outfit"
  | "weapon"
  | "ability"
  | "specialty"
  | "jobs";

export type QuestionGroup =
  | "identity"
  | "livelihood"
  | "place"
  | "routine"
  | "habit"
  | "memory"
  | "relationship"
  | "risk"
  | "combat"
  | "anomaly"
  | "appearance"
  | "preference"
  | "hiddenLayer";

export type Question = {
  id: string;
  text: string;
  group: QuestionGroup;
  purpose: string;
  priority: number;
  supportsConclusions: ConclusionId[];
  askWhen?: string[];
  skipWhen?: string[];
  producesClueCategories: ClueCategory[];
};

export type RoutingLog = {
  askedQuestionIds: string[];
  skippedQuestionIds: string[];
  skipReasons: Record<string, string>;
  jumpReasons: string[];
  stopReasons: string[];
};

export type Clue = {
  id: string;
  text: string;
  sourceQuestion: string;
  category: ClueCategory;
  weight: "strong" | "medium" | "weak";
  tags: string[];
};

export type Conclusion = {
  id: ConclusionId;
  label: string;
  value: string;
  confidence: Confidence;
  evidenceClueIds: string[];
  reasoning: string[];
  rejectedClues: {
    clueId?: string;
    text: string;
    reason: string;
  }[];
  warnings: string[];
};

export type Character = {
  id: string;
  summary: string;
  conclusions: Conclusion[];
  clues: Clue[];
  finalPrompt: string;
  negativePrompt: string;
  shortPrompt: string;
  createdAt: string;
  routingLog: RoutingLog;
};
```

和最初需求的差异：

- `Clue.category` 被扩展为 `ClueCategory`，支持更多内部抽象分类。
- `Clue` 增加了 `tags`，用于最低线索要求和可信度判断。
- `Character` 增加了 `routingLog`，用于记录 asked / skipped / jump / stop。
- 新增了 `QuestionAnswer` 和 `TraceResult`，用于 mock 流程和 i 浮窗解析。
- `QuestionGroup` 当前类型包含更多候选组名，但 `questionBank` 实际只使用 8 组：`identity / place / routine / memory / relationship / risk / anomaly / appearance`。

## 6. 当前数据流

当前页面没有“生成角色”按钮，角色由 mock 数据预生成。

数据流如下：

`页面加载`
`-> generateMockCharacters()`
`-> 读取 src/mockGenerator.ts 中的 plannedAnswers`
`-> questionRouter(questionBank, plannedAnswers, routedClues)`
`-> 生成 routingLog：askedQuestionIds / skippedQuestionIds / skipReasons / jumpReasons / stopReasons`
`-> clueExtractor(selectedAnswers, questionBank)`
`-> 生成 Clue[]`
`-> conclusionDeriver(clues)`
`-> 生成 8 个 Conclusion`
`-> 页面左侧显示角色列表，右侧显示 8 个结论卡片`
`-> 点击 i`
`-> traceResolver(character, conclusionId)`
`-> 根据 evidenceClueIds 找 supportingClues`
`-> 浮窗展示当前结论、采用线索、推导过程、降权线索、warnings、confidence`

Raw JSON 折叠区展示完整 `Character`，包括 `clues`、`conclusions`、`routingLog`、`finalPrompt`、`negativePrompt`、`shortPrompt`。

## 7. 为什么当前页面还是“结论 A / 线索 A”

这是无污染结构验证阶段的预期结果。

当前阶段故意不放任何具体职业、地点、服装、武器、异能、人物关系或角色故事样例。mock 数据只使用抽象占位符，例如：

- `问题 A`
- `回答 A`
- `线索 A`
- `结论 A`
- `推导步骤 A`
- `降权线索 A`

这样做是为了避免系统把示例内容当成生成来源，保证项目只验证“结构和证据链”，不验证题材内容。

## 8. 防污染机制

当前防污染方式：

- mock 内容全部抽象化。
- 测试内容全部抽象化。
- `README.md` 不包含具体角色样例。
- `README_FOR_CHATGPT.md` 不包含具体角色样例。
- `questionBank` 只使用抽象问题，不问直接结论，不放真实故事内容。
- `conclusionDeriver` 只输出抽象结论或 fallback，例如 `证据不足`、`无明确武器`、`无明确异能`、`无明确里职业`。

已做过的检查：

- 搜索 `src`
- 搜索 `README.md`
- 搜索 `scripts`
- 搜索 `package.json`
- 搜索 `index.html`
- 搜索 `tsconfig.json`
- 搜索 `dist`

检查目标是避免出现具体角色故事、具体职业、具体地点、具体服装、具体武器、具体异能、具体人物关系样例。

## 9. 结构测试说明

运行：

```bash
npm run test:structure
```

当前 `scripts/structure-test.mjs` 会检查：

- `questionBank` 是否存在。
- `questionBank` 是否有 40 个问题。
- `questionBank` 是否使用 8 个问题组。
- 问题文本是否保持抽象。
- mock generator 是否能生成角色。
- 抽象回答是否能生成 `Clue`。
- `Clue` 是否包含必要字段。
- `conclusionDeriver` 是否生成 8 个 `Conclusion`。
- 每个 `Conclusion` 是否有 `evidenceClueIds` 字段。
- `线索 A` 是否能支撑 `结论 A`。
- 没有足够线索时是否产生 `low confidence` 和 `warnings`。
- `traceResolver` 是否能解析 `evidenceClueIds`。
- Raw JSON 是否包含关键字段。
- Raw JSON 是否默认折叠。

已确认：

```bash
npm run test:structure
npm run build
```

均可通过。

## 10. 下一步建议

不要立即美化 UI。下一步如果接真实 AI，建议从 `src/mockGenerator.ts` 开始。

真实 AI 应接入的位置：

- 替换 `src/mockGenerator.ts` 里的 `plannedAnswers`。
- 保持输出形状为 `QuestionAnswer`。
- 后续继续复用 `questionRouter -> clueExtractor -> conclusionDeriver -> traceResolver`。

如何替换 `plannedAnswers`：

- 真实 AI 根据 `questionBank` 选择问题。
- 用户或 AI 返回抽象结构化答案。
- 把答案标准化为 `QuestionAnswer`：
  - `questionId`
  - `answer`
  - `clueOutputs`
  - `jumpToGroups`

如何让 AI 回答问题但不污染：

- 不在代码里写真实角色样例。
- prompt 中强调输出结构，不把示例内容写进项目文件。
- 示例只在运行时传入，不作为固定 mock 保存。
- AI 输出必须通过 `clueExtractor` 或等价结构转成 `Clue`。

如何让 AI 从回答中提取 Clue：

- 第一阶段可以让 AI 输出候选 `QuestionAnswer`。
- 第二阶段让 `clueExtractor` 校验和标准化为 `Clue[]`。
- 每个 `Clue` 必须有 `sourceQuestion` 和 `tags`。

如何让 `conclusionDeriver` 继续保持可追溯：

- 结论必须引用 `evidenceClueIds`。
- 证据不足时只能输出 fallback 和 warning。
- 不允许为了填满 8 个结论而生成具体内容。
- 每个结论都必须有 `reasoning` 和 `confidence`。

如何测试真实内容是否跑偏：

- 增加真实 AI 输出的结构测试。
- 增加“禁止无证据高可信结论”的测试。
- 增加“每个结论 evidenceClueIds 可解析”的测试。
- 增加防污染扫描。
- 人工抽查 i 浮窗中证据链是否真的支持结论。

## 11. 给接手 ChatGPT 的特别说明

如果你是接手讨论的 ChatGPT，请重点关注：

- 不要再加入具体角色样例污染项目。
- 不要把 UI 改回 JSON 字段平铺。
- 核心是“结论必须由线索证明”。
- 真实 AI 接入应该先从 `plannedAnswers` 替换开始。
- 下一步应该做真实 AI 问答接口，而不是继续美化 UI。
