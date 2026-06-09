# RUN_COMPARISON

本文件只对比 `scratch/runs` 下的离线 run 结果。当前 `run-001`、`run-002`、`run-003` 的 answers 与 character 文件都存在。

## 总表

| run | asked 数 | clue 数 | high | medium | low | warnings | 主要变化 |
| --- | ------- | ------ | ---- | ------ | --- | -------- | ---- |
| run-001 | 7 | 15 | 5 | 3 | 0 | 6 | 问题过少，jump 有记录但关键追问没真正展开；name / age 等结论偏自信。 |
| run-002 | 15 | 29 | 6 | 2 | 0 | 4 | risk / anomaly / relationship 追问明显增加，weapon / ability / specialty 改善，但 ability / weapon 过度升 high。 |
| run-003 | 16 | 31 | 4 | 4 | 0 | 6 | ability / weapon 降回 medium，name / age 保持 medium；finalPrompt 变长但仍偏短和拼接。 |

## run-001

### 问题是什么

- planned answers 有 14 个，但 router 实际只问了 7 个。
- asked：`identity-001`、`place-001`、`routine-001`、`memory-001`、`memory-002`、`memory-004`、`appearance-001`。
- `routine-001 -> relationship`、`memory-001 -> anomaly` 等 jump 被记录了，但后续关键 group 没有真正追问。
- 结果中 high 有 5 个，medium 有 3 个，没有 low。

### 推理哪里失败

- router 过早跳过大量关键追问，导致 ability、weapon、specialty 带 warnings 进入结论。
- 某些 answer 没有严格回答对应 question，例如本应问携带方式，却转向隐藏委托类信息。
- 某些 `clueOutputs` 太像最终判断，不是纯生活证据。
- evidence 选择仍可能拿泛用 tag 填补结论缺口。

### 哪些结论过度自信

- name：当时给了 high，但证据更适合支持“短名 / 化名倾向”，不是稳定姓名。
- age：当时给了 high，但证据更适合支持“成年、有经验感”，不够支持精确年龄。
- jobs：相对可用，但仍是高度概括的表/里结构。
- appearance、outfit 相比更合理，因为它们是概括性视觉结论。

### 哪些 jump 没生效

- `routine-001 -> relationship`：记录了 jump，但 relationship 组没有真正补足 specialty 的外部需求线索。
- `memory-001 -> anomaly`：记录了 jump，但 anomaly 追问没有展开，ability 缺影响、使用、代价或误认判断。
- `appearance-001 -> appearance`：记录了 jump，但由于 appearance 已相对满足，影响较小。

## run-002

### 修复了什么

- 实际 asked 从 7 增加到 15。
- clues 从 15 增加到 29。
- risk、anomaly、relationship 都进入了实际追问。
- specialty 从 medium 升到 high，说明 relationship 补问开始起作用。
- name、age 从 run-001 的 high 降到 medium，这是更合理的保守化。

### risk / anomaly / relationship 是否被追问

- risk：被追问，asked 包含 `risk-001`、`risk-002`。
- anomaly：被追问，asked 包含 `anomaly-001`、`anomaly-002`。
- relationship：被追问，asked 包含 `relationship-001`、`relationship-002`。

### weapon / ability / specialty 是否改善

- weapon：从 medium 变 high，证据数量到 3，warnings 清空。
- ability：从 medium 变 high，证据数量到 3，warnings 清空。
- specialty：从 medium 变 high，证据数量到 4，warnings 清空。

### 是否出现过度修正

是。run-002 的主要问题是过度修正：

- ability 虽然升到 high，但结论文本仍写“仍需确认”，说明 confidence 与语义谨慎程度不一致。
- weapon 升到 high，但仍在表达“未确认正式武器”，也有 confidence 偏高风险。
- 这说明补问数量增加后，标签覆盖很容易把不稳定项推成 high。

## run-003

### 修正了什么

- 实际 asked 进一步增加到 16。
- clues 增加到 31。
- ability 和 weapon 都从 high 降回 medium。
- ability / weapon 都保留 3 条 evidence，但带 domain warning，因此不再 high。
- name / age 保持 medium，没有回到 run-001 的过度自信状态。

### ability / weapon 是否降级合理

合理。

- ability 有异常相关线索，但缺少主动使用、代价或误认判断，因此 medium 比 high 更稳。
- weapon 有随身物和应对方式线索，但缺少实际使用场景或应急物来源的强确认，因此 medium 更稳。

### name / age 是否保持 medium

是。

- name：2 条 evidence，2 条 warnings，medium。
- age：2 条 evidence，2 条 warnings，medium。
- 这比 run-001 中 name / age 直接 high 更符合当前证据粒度。

### finalPrompt 是否过短

仍然偏短。

- run-001 finalPrompt 长度约 48。
- run-002 finalPrompt 长度约 80。
- run-003 finalPrompt 长度约 115。

虽然 run-003 比前两次更长，但仍主要是几个短语拼接，不够像一段完整的图像生成提示词。它缺少构图、主体姿态、视觉层次、材质、表情、环境关系等生图常用信息。

### 页面显示为什么仍然不够像“最终角色”

- 页面核心仍是 conclusion card、confidence、warnings、evidence trace，更像推理审计台。
- `conclusionVerbalizer` 已经把一部分 medium 结论转成弱表达，但展示仍围绕“结论可信度”组织。
- name / age 等不进 prompt 的结论在页面里仍以审计值呈现，角色自然感不足。
- finalPrompt / shortPrompt 不够丰满，无法承担“最终角色形象”的主表达。

## 当前最大问题优先级

当前最大问题不是单一项，而是分层问题：

1. B. 表达层问题
   - run-003 的推理比 run-001 / run-002 更稳，但页面和 prompt 仍像审计结果，不像最终角色。
2. E. promptBuilder 问题
   - finalPrompt 仍短，视觉表达不足。当前 promptBuilder 只是拼接 verbalizer phrase。
3. A. 推理链问题
   - ability / weapon 已被降级，但 clueExtractor 依赖 `clueOutputs`、router 仍依赖 planned answers，整体还没到稳定产品级。
4. C. 问题池问题
   - questionBank 数量已足够，下一步不是盲目扩展，而是评估问题质量和追问层级。
5. D. UI 问题
   - UI 偏审计，但在推理和表达稳定前，不建议把 UI 作为第一优先级。
