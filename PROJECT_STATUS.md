# PROJECT_STATUS

## 项目目标

本项目当前目标是一个“线索可追溯的 OC 角色发现器”MVP。

核心链路是：

```text
QuestionAnswer[]
→ Clue[]
→ Conclusion[]
→ Character
→ i 证据链
→ finalPrompt / shortPrompt
```

它不是直接让模型一次性写角色，而是把回答拆成可追溯线索，再由线索派生 8 个角色结论，并通过 `evidenceClueIds` 让页面上的 `i` 浮窗能追到每个结论使用了哪些证据。

## 当前已完成

- `questionBank`：存在。当前是 120 个抽象候选问题，12 个 group，每组 10 个问题。它是候选问题池，不是已验证的高质量题库。
- `questionRouter`：存在。能选择种子问题、处理 `jumpToGroups`、记录 asked / skipped / jump / stop。
- `clueExtractor`：存在。当前主要把 `QuestionAnswer.clueOutputs` 搬运成 `Clue[]`。
- `confidenceEvaluator`：存在。按 required tags、证据数量、强证据数量、domain warning 计算 confidence 和 `readyForConclusion`。
- `conclusionDeriver`：存在。能从 `Clue[]` 派生 8 个 `Conclusion`。
- `characterBuilder`：存在。串联 router、extractor、deriver、promptBuilder，输出 `Character`。
- `promptBuilder`：存在。能生成 `finalPrompt`、`negativePrompt`、`shortPrompt`、summary。
- `traceResolver`：存在。能按 `evidenceClueIds` 解析 i 证据链。
- `conclusionVerbalizer`：存在。用于把结论转成页面展示值和 prompt phrase，但仍是规则型、早期实现。
- 离线 Codex run 脚本：存在，`scripts/run-codex-character.mjs`。
- Character JSON 导入：存在，页面可粘贴导入 `Character` JSON。
- Raw JSON：存在，页面有默认折叠的 Raw JSON 面板。
- i 证据链：存在，结论卡可打开证据链浮窗。
- 防污染检查：存在于项目约束和 structure test 的一部分，源码和 mock 仍以抽象内容为主；真实 run 内容保留在 `scratch/runs/` 和审计文档中。
- structure test：存在，`npm run test:structure`。
- build：存在，`npm run build`。

## 当前未完成 / 不稳定

- `conclusionVerbalizer` 已存在，但属于临时规则表达层，还没有形成稳定的角色化自然表达系统。
- `finalPrompt` 仍然偏弱。`run-003` 的 finalPrompt 比前两次长，但仍偏短，更像结论短语拼接，不够像可直接生图的完整视觉提示词。
- 页面展示仍然偏审计语言。结论卡、confidence、warnings、证据链对调试有用，但不像“最终角色页”。
- 还没有批量多角色测试。目前只有 `run-001`、`run-002`、`run-003` 这类少量离线 run。
- `questionBank` 只是候选问题池，还没有质量评估。数量达标不代表问题能稳定产生中间证据。
- router 仍可能过问或少问。`run-001` 明显少问；`run-003` 增加补问后更稳，但仍依赖 planned answers。
- `clueExtractor` 仍依赖 answer 提供 `clueOutputs`。系统目前没有从自由文本 answer 自动抽取 clue。
- 还没有真实用户输入流程。当前是 mock / 离线 JSON / 页面导入，不是完整交互式问答产品。
- 离线脚本里有一些输入质量校验和归一化逻辑，但它是脚本层临时实现，不是完整的推理质量系统。

## 当前运行方式

```bash
npm run dev
npm run run:codex-character
npm run test:structure
npm run build
```

- `npm run dev`：启动 Vite，本地页面会轮询最新 `scratch/runs/*.character.json`。
- `npm run run:codex-character`：读取 `scratch/runs` 中最新的 `run-*.answers.json`，生成对应 `run-*.character.json`。
- `npm run test:structure`：编译核心模块并做结构测试。
- `npm run build`：TypeScript 编译 + Vite build。

## 当前关键文件

- `src/types.ts`：定义 `QuestionAnswer`、`Clue`、`Conclusion`、`Character`、`TraceResult` 等核心数据结构。
- `src/questionBank.ts`：抽象候选问题池，生成 120 个问题。
- `src/questionRouter.ts`：按种子问题、jump group、ready 状态选择实际问题，并记录 routing log。
- `src/clueExtractor.ts`：把 routed answers 中的 `clueOutputs` 转成 `Clue[]`。
- `src/confidenceEvaluator.ts`：定义 8 类 conclusion 的最低证据要求，计算 confidence、missingTags、satisfiedTags、warnings、readyForConclusion。
- `src/conclusionDeriver.ts`：从 `Clue[]` 选择证据、排序、生成 8 个 `Conclusion`。
- `src/conclusionVerbalizer.ts`：把 conclusion 转成页面展示文本、稳定/试探描述、prompt phrase、视觉使用级别。
- `src/characterBuilder.ts`：串联完整构建流程，输出 `Character`。
- `src/promptBuilder.ts`：生成 `finalPrompt`、`negativePrompt`、`shortPrompt` 和 summary。
- `src/traceResolver.ts`：根据 conclusion 的 `evidenceClueIds` 解析支持线索、推理、被排除线索和 warnings。
- `src/main.tsx`：React 页面，包含角色列表、结论卡、JSON 导入、Raw JSON、i 证据链浮窗。
- `src/mockGenerator.ts`：抽象 mock character 生成器，用于页面初始数据和 structure test。
- `src/styles.css`：页面样式。
- `scripts/run-codex-character.mjs`：离线 run 脚本，编译核心模块、读取 answers、生成 character JSON，并输出质量统计。
- `scripts/structure-test.mjs`：结构测试脚本，验证题库规模、数据链路、Raw JSON、trace、prompt 防过度确认等。
- `vite.config.mjs`：Vite 配置，提供 `/__codex/latest-character` 读取最新 run character 的本地开发接口。
- `scratch/runs/*.answers.json`：离线输入，不属于源码产品逻辑。
- `scratch/runs/*.character.json`：离线输出，可用于页面导入和审计。
