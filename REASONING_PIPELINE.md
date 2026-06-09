# REASONING_PIPELINE

## 1. QuestionAnswer 输入

### 数据来自哪里

当前输入有三类来源：

- `src/mockGenerator.ts`：抽象 mock，用于页面初始展示和 structure test。
- `scratch/runs/run-*.answers.json`：离线 Codex run 输入。
- 页面手动导入：用户可粘贴 `Character` JSON，不是 `QuestionAnswer[]`。

### run-003 是如何生成的

`run-003` 的流程是：

1. `scripts/run-codex-character.mjs` 在 `scratch/runs` 中找到最新的 `run-*.answers.json`。
2. 编译核心 TypeScript 模块到 `work/codex-character-dist`。
3. 读取 `run-003.answers.json`。
4. 校验每个 answer 是否有 `questionId`、`answer`、至少一个 `clueOutput`。
5. 做脚本层输入质量检查和少量 tag / weight 归一化。
6. 调用 `buildCharacterFromAnswers`。
7. 输出 `scratch/runs/run-003.character.json`。

### QuestionAnswer 当前字段是什么

`QuestionAnswer` 当前字段：

```ts
{
  questionId: string;
  answer: string;
  clueOutputs?: {
    text: string;
    category: ClueCategory;
    weight: "strong" | "medium" | "weak";
    tags: string[];
  }[];
  jumpToGroups?: QuestionGroup[];
}
```

### clueOutputs 是人工 / Codex 离线提供，还是系统自动提取

当前 `clueOutputs` 是人工 / Codex 离线提供的结构化内容，不是系统从自由文本 answer 自动提取。`clueExtractor` 目前不做真正 NLP 抽取。

## 2. clueExtractor

### 它如何生成 Clue

`src/clueExtractor.ts` 接收 routed answers 和 questionBank：

- 找到 `answer.questionId` 对应的问题。
- 取 question text 作为 `sourceQuestion`。
- 遍历 `answer.clueOutputs`。
- 生成 `Clue`，id 格式为 `clue-${answerIndex + 1}-${outputIndex + 1}`。

### 它是否会校验 clue 太像结论

`clueExtractor` 本身不会校验。当前类似校验只存在于 `scripts/run-codex-character.mjs` 的临时脚本逻辑中，会识别部分“结论型 clue”并降权。

### 它是否会校验 answer 没回答 question

`clueExtractor` 本身不会校验。当前离线脚本里有非常有限的 `isLikelyOffQuestion` 检查，但不是完整通用能力。

### 它目前的弱点是什么

- 太依赖 `clueOutputs` 的质量。
- 不会从 `answer` 自由文本自动抽取 clue。
- 不会系统性判断 clue 是否像最终结论。
- 不会系统性判断 answer 是否回答了 question。
- 不会修正 tag 粒度不准的问题。

## 3. confidenceEvaluator

### 它如何计算 confidence

每个 conclusion 有一组 requirement：

- `requiredTags`
- `fallbackValue`
- `insufficientWarning`
- `minEvidenceCount`
- `minStrongEvidenceCount`

计算逻辑：

- 如果 required tags 全覆盖、证据数达标、strong 证据数达标，则初步为 high。
- 如果覆盖数达到 `requiredTags.length - 1` 且至少有 1 条 clue，则为 medium。
- 否则为 low。
- ability / weapon 有额外 cap：如果缺少关键 domain tags，high 会被降为 medium。

### 它如何计算 missingTags / satisfiedTags

- `satisfiedTags`：required tags 中，至少被一条 clue 命中的 tag。
- `missingTags`：required tags 中，没有被任何 clue 命中的 tag。

### readyForConclusion 如何计算

`readyForConclusion = hasEnoughEvidence && allWarnings.length === 0`

其中：

- `hasEnoughEvidence` 当前等于 missingTags 为空。
- `allWarnings` 包括最低证据 warnings 和 ability / weapon 的 domain warnings。

### medium 和 readyForConclusion 的区别

- medium 是“有一定证据支持，但仍缺关键标签或强证据”的可信度。
- `readyForConclusion` 是“可以停止补问”的状态。
- 一个 conclusion 可以是 medium，但不应该等同于 ready。
- 当前 router 已经使用 `isReadyForConclusion`，比早期“非 low 即足够”的逻辑更稳，但 run 数据仍说明 medium 项需要表达层谨慎处理。

## 4. questionRouter

### 它如何选择问题

`src/questionRouter.ts` 的策略：

- 问题按 priority 从高到低排序。
- 固定种子问题包括 `identity-001`、`place-001`、`routine-001`、`memory-001`、`risk-001`。
- 非种子问题只有在其 group 进入 pendingGroups 时才可能被问。
- answer 的 `jumpToGroups` 会把 group 加入 pendingGroups。
- 如果 plannedAnswers 中没有该 question 的 answer，会跳过并记录原因。

### 它如何跳题

跳题原因包括：

- 问题已经处理。
- 问题可能导致模板化结论。
- 相关 conclusion 已达到 `readyForConclusion`。
- 没有抽象回答占位。

### jump target 保护如何工作

当 answer 有 `jumpToGroups` 时：

- group 会进入 pendingGroups。
- 如果该 group 对应的目标 conclusion 仍需要补问，会在 `protectedGroups` 中保留至少一次保护。
- 保护期间，即使普通 skip 逻辑可能跳过，也允许该 group 的问题继续被问。
- 问到一次 protected follow-up 后，保护计数会减少。

### 它如何避免过早跳过

当前通过两层避免：

- `readyForConclusion` 必须无 missingTags 且无 warnings，不能只看 medium。
- 如果某 conclusion 有部分证据但还没 ready，`hasEvidenceButNeedsFollowup` 会让相关问题继续有机会被问。

### 当前还有什么风险

- 仍依赖 plannedAnswers。如果某个问题没有 answer，占位缺失会导致无法真正追问。
- group 级 jump 比 conclusion 缺口更粗，可能问到同组但不够命中的问题。
- `shouldStop` 在 asked >= 8 且 readyCount >= 6 时可能停止；如果剩余两个正好是关键能力项，仍需谨慎。
- router 不能自己判断自然语言 answer 质量。

## 5. conclusionDeriver

### 它如何从 Clue 生成 8 个 Conclusion

`deriveConclusions` 固定生成 8 个 conclusion：

- name
- age
- appearance
- outfit
- weapon
- ability
- specialty
- jobs

每个 conclusion 会：

1. 读取对应 requirement。
2. 按 evidence priority 选择 required tags 对应的 clue。
3. 调用 `evaluateConclusion`。
4. 如果有 evidence，用规则生成 value；否则使用 fallback。
5. 生成 reasoning、rejectedClues、warnings。

### evidence 相关性排序如何工作

排序由 `clueScore` 决定：

- tag 在该 conclusion 的 `evidencePriority` 中越靠前，分越高。
- strong > medium > weak。
- 某些 category 对特定 conclusion 有 bonus，例如 anomaly 对 ability、risk / memory 对 weapon。

### 每个 Conclusion 的最低证据要求是什么

| Conclusion | requiredTags | minEvidenceCount | minStrongEvidenceCount |
| --- | --- | --- | --- |
| name | 气质线索、阶段线索、社会语感线索 | 3 | 2 |
| age | 阶段线索、身体状态线索、经验感线索 | 3 | 2 |
| appearance | 体型线索、第一印象线索、外观管理线索、稳定外观线索 | 4 | 2 |
| outfit | 公开身份线索、主要空间线索、重复动作线索、外观偏好线索 | 4 | 2 |
| weapon | 危险线索、应对线索、生活转化线索 | 3 | 1 |
| ability | 异常存在线索、异常来源线索、异常影响线索 | 3 | 1 |
| specialty | 重复动作线索、他人需求线索、做事方式线索、技能来源线索 | 4 | 2 |
| jobs | 公开谋生线索、非公开活动线索、隐藏理由线索 | 3 | 2 |

### 当前是否还会硬凑

仍有硬凑风险，但比 run-001 低：

- name / age 这种非视觉、语义性强的结论仍容易被标签覆盖推到 medium。
- ability / weapon 已有 domain cap，但只要输入 clue tags 写得过满，仍可能偏高。
- conclusion value 是规则模板，不是真正的自然角色表达。

## 6. promptBuilder

### finalPrompt 如何生成

`buildFinalPrompt` 只取这些 conclusion：

- appearance
- outfit
- jobs
- specialty
- weapon
- ability

流程：

1. 找到对应 conclusion。
2. 调用 `verbalizeConclusion`。
3. 排除 `visualUse === "exclude"` 的项。
4. 取 `promptPhrase`。
5. 去重后用 `；` 拼接。

### shortPrompt 如何生成

`buildShortPrompt` 只取这些 conclusion：

- jobs
- specialty
- weapon
- ability

流程类似 finalPrompt，但用 `，` 拼接，并允许 fallback 到 `displayValue`。

### high / medium / warning 如何进入或不进入 prompt

- low / conflict / 没有 evidence：`conclusionVerbalizer` 返回 `visualUse: "exclude"`，不会进 prompt。
- name / age：即使 medium，也 `exclude`，避免生成具体姓名和年龄数字。
- appearance / outfit / specialty / jobs：有 warning 时会变成 `subtle`，但仍可能进入 prompt。
- weapon / ability：当前 medium 时以弱视觉暗示进入 prompt，例如“非武器化随身小物”“细微异常氛围”。

### 当前 prompt 是否足够适合生图

还不够。

当前 prompt 更像“结论短语集合”，不是完整画面指令。它缺少：

- 主体构图
- 姿态
- 表情
- 环境前后景
- 服装材质和层次
- 光线和色彩
- 道具与角色动作的关系
- medium 结论的弱表达边界

## 7. traceResolver

### i 浮窗如何解析 evidenceClueIds

`resolveTrace(character, conclusionId)`：

1. 找到对应 conclusion。
2. 遍历 `conclusion.evidenceClueIds`。
3. 在 `character.clues` 中查找同 id clue。
4. 返回 supportingClues、reasoning、rejectedClues、warnings、confidence。

### 解析失败时如何处理

- 如果找不到 conclusion，返回 `null`。
- 如果某些 evidence id 找不到对应 clue，会在 warnings 中加入“证据链缺少线索”。
- 如果 `evidenceClueIds` 为空，会在 warnings 中加入“当前结论没有 evidenceClueIds，必须保持低可信或警告状态”。

## 8. 当前推理链最大薄弱环节

按严重程度排序：

1. `clueExtractor` 不是自动抽取器，只是搬运 `clueOutputs`。输入质量决定上限。
2. 表达层仍临时。`conclusionVerbalizer` 和 `promptBuilder` 能防止部分过度确认，但无法自然生成最终角色。
3. conclusion value 仍是规则模板，特别是 name / age / weapon / ability 的语义边界需要更细。
4. router 仍依赖 planned answers，不是真实用户问答流程。
5. questionBank 未做质量评估，当前只是候选问题池。
6. 批量多角色稳定性未知。
