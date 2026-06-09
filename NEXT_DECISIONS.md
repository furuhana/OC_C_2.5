# NEXT_DECISIONS

本文件不建议“所有东西继续开发”。当前应该选一条主线推进，否则容易同时改 router、extractor、prompt、UI、题库，最后很难判断变化来自哪里。

## 路线 A：先做 conclusionVerbalizer / 表达层

适合解决：

- 页面像审计报告。
- finalPrompt 太短。
- medium 结论无法弱表达。
- 角色不够自然。

风险：

- 可能掩盖推理不足。
- 可能把不稳定内容写得太确定。
- 如果不设严格边界，verbalizer 会把 medium 包装成 high。

适合当前状态吗：

适合。`run-003` 已把 ability / weapon 降回 medium，name / age 也保持 medium。当前最明显的用户体验问题是“看起来仍不像最终角色”。

## 路线 B：先做多角色批量离线测试

适合解决：

- 不知道系统是否稳定。
- 不知道会不会套路重复。
- 不知道不同 run 是否都能合理收敛。

风险：

- 如果表达层没做，会看到很多审计式结果。
- 分析成本上升。
- 如果输入仍依赖手写 `clueOutputs`，批量测试会混入输入制作质量问题。

适合当前状态吗：

适合，但不建议作为 P0。它更适合作为表达层初步完成后的验证步骤。

## 路线 C：先强化 clueExtractor

适合解决：

- answer 太像结论。
- clue tags 不准确。
- 过度依赖 Codex 离线生成 `clueOutputs`。

风险：

- 工作量较大。
- 可能需要更复杂规则。
- 如果现在就做自动抽取，会把项目从 MVP 推向 NLP/LLM 管线工程，范围明显变大。

适合当前状态吗：

重要，但不建议立刻作为 P0。当前可以先保留离线结构化输入，把 extractor 的问题列为 P1/P2。

## 路线 D：先优化 questionBank 质量

适合解决：

- 问题样本不够细。
- 问题缺少追问层级。
- 问题不能很好地产生中间证据。

风险：

- 容易堆问题。
- 容易变乱。
- 如果 router / extractor 不稳，问题再多也没用。

适合当前状态吗：

不建议现在优先。当前 questionBank 已有 120 个候选问题，主要问题不是数量，而是质量评估、追问命中和输入抽取。

## 路线 E：先优化 promptBuilder

适合解决：

- 生图 prompt 不够可用。
- 稳定结论没有转成画面语言。

风险：

- 如果 verbalizer 没做，promptBuilder 会承担太多职责。
- 可能把 promptBuilder 写成第二套 conclusionDeriver。
- medium / warning 的表达边界可能散落在 promptBuilder 里，后续难维护。

适合当前状态吗：

适合，但应排在 conclusionVerbalizer 后面。promptBuilder 应该消费表达层结果，而不是自己理解所有推理规则。

## Codex 推荐顺序

P0：路线 A，先做 `conclusionVerbalizer` / 表达层。

目标不是美化 UI，而是建立“high 稳定表达、medium 弱表达、low 排除”的自然语言层。完成后页面和 prompt 都能复用这层，不让 `promptBuilder` 过度承担推理职责。

P1：路线 E，优化 `promptBuilder`。

在 verbalizer 产出稳定后，把 finalPrompt 从短语拼接升级为可生图结构：主体、姿态、服装、环境、道具、氛围、禁止项。medium 只能作为弱视觉暗示。

P2：路线 B，做多角色批量离线测试。

用多个离线输入检查是否套路重复、confidence 是否稳定、prompt 是否可用。此时看到的问题更有价值，因为表达层已经不再纯审计化。

P3：路线 C，然后再考虑路线 D。

先强化 `clueExtractor` 的质量规则和输入校验，再决定是否改 questionBank。题库不应继续盲目扩展；应该根据批量测试暴露出的缺口做定向修正。

不建议当前优先做 UI。UI 偏审计是真问题，但如果表达层和 prompt 仍弱，先改 UI 会更像包装问题，而不是解决角色产出问题。
