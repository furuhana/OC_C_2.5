# REASONING_AUDIT

## 1. 本次运行概览

- 使用的运行文件：`scratch/runs/run-001.answers.json` 和 `scratch/runs/run-001.character.json`
- 最新运行判断：`scratch/runs/` 中只有 `run-001.character.json`，因此使用 `run-001`
- planned answers 数量：14
- 实际 askedQuestionIds 数量：7
- 产生 Clue 数量：15
- 最终 Conclusion 数量：8

8 个 Conclusion：

| Conclusion | value | confidence | warnings |
| --- | --- | --- | --- |
| name | 暂名-365 | high | 无 |
| age | 成年，带长期经验感 | high | 无 |
| appearance | 有长期生活痕迹，克制安静的第一印象，保留私人痕迹 | high | 无 |
| outfit | 实用型日常装束，适应主要生活空间，便于重复动作 | high | 无 |
| weapon | 轻应急物，非正式武器 | medium | 武器或应急物线索不足；证据偏薄 |
| ability | 异常感知存在，异能未完全确认 | medium | 异能线索不足；证据偏薄 |
| specialty | 精细分类与重复操作，经验化处理 | medium | 特长线索不足；证据偏薄 |
| jobs | 表：公开接单者 / 里：隐秘委托处理者 | high | 无 |

按 confidence 分类：

- high：name、age、appearance、outfit、jobs
- medium：weapon、ability、specialty
- low：无
- conflict：无

有 warnings 的 Conclusion：

- weapon：缺少危险线索；证据可用但仍偏薄
- ability：缺少异常影响线索；证据可用但仍偏薄
- specialty：缺少他人需求线索；证据可用但仍偏薄

prompt 状态：

- finalPrompt：只包含 appearance 与 outfit，未写入带 warning 的 weapon / ability / specialty
- negativePrompt：仍为占位文本“避免项占位”
- shortPrompt：包含 name / jobs / specialty，其中 specialty 虽有 warning 仍被写入 shortPrompt

---

## 2. 问题选择过程

### identity-001

问题：问题：他如何被他人认识？

选择原因：种子问题，priority 最高，用于建立公开身份、社会语感和基础识别。

支持结论：name、jobs

回答：她对外接修破损旧物，留下的收据只写一个很短的名字；熟客说她说话慢，但每一句都像已经称过重量。

产生线索：

- clue-1-1 / 她对外接修破损旧物，并用收据维持公开收入 / identity / strong / 公开身份线索、公开谋生线索、社会语感线索
- clue-1-2 / 熟客记得她说话很慢，语气克制，像在称量每一句话 / personality / strong / 气质线索、第一印象线索
- clue-1-3 / 她使用一个适合写在收据角落里的短名 / identity / medium / 阶段线索、社会语感线索

诊断：这是有效生活证据，但 `clue-1-3` 把“短名”直接当作姓名依据，导致姓名派生只能得到“暂名-365”一类机械值，缺少命名风格规则。

### place-001

问题：问题：他最常停留在哪类空间？

选择原因：种子问题，补充主要空间，服务 outfit、appearance、jobs。

支持结论：outfit、appearance、jobs

回答：她长期待在一间夹在桥下和旧仓之间的小修复间，墙上挂着防潮布，桌边总有碎屑和被编号的小抽屉。

产生线索：

- clue-2-1 / 她长期待在桥下和旧仓之间的小修复间 / place / strong / 主要空间线索、生活转化线索
- clue-2-2 / 修复间墙上挂防潮布，桌边有碎屑和编号小抽屉 / place / medium / 外观偏好线索、生活转化线索

诊断：空间线索具体、有环境痕迹，质量较高。但它被 weapon 选为“生活转化线索”，比 `clue-5-1` 更不贴近应急物，说明 evidence 选择只按 tag 先后，不按结论相关性排序。

### routine-001

问题：问题：他每天重复最多的动作是什么？

选择原因：种子问题，用于支撑 specialty、outfit、appearance。

支持结论：specialty、outfit、appearance

回答：她每天都会把回收来的裂片按声音和触感分堆，再用细线标记裂口方向，动作重复到闭眼也不会放错。

产生线索：

- clue-3-1 / 她每天把回收来的裂片按声音和触感分堆 / routine / strong / 重复动作线索、做事方式线索
- clue-3-2 / 她会用细线标记裂口方向，动作熟练到闭眼也不会放错 / habit / strong / 经验感线索、技能来源线索

诊断：这是本次最强的能力来源线索之一，能支撑特长。但缺少“别人为什么需要这项能力”，导致 specialty 被标为 medium 是合理的。

### memory-001

问题：问题：他长期不愿丢掉的东西是什么类型？

选择原因：由 `place-001 -> memory` jump 进入 memory 组；同时 memory-001 本身 priority 最高。

支持结论：outfit、weapon、ability

回答：她保留着一块烧黑边缘的镜面碎片，说那是她第一次明白某些破损会留下声音的夜晚。

产生线索：

- clue-4-1 / 她保留一块烧黑边缘的镜面碎片 / memory / medium / 外观管理线索、生活转化线索
- clue-4-2 / 她第一次明白某些破损会留下声音 / anomaly / strong / 异常存在线索、异常来源线索

诊断：这条回答同时承担私人物、异常来源和视觉物件，信息密度高。问题是 `clue-4-2` 只有“异常存在/来源”，没有异常影响、代价、主动使用，因此 ability 应继续追问，而不是大量 anomaly 问题被跳过。

### memory-002

问题：问题：这件东西最初有什么用途？

选择原因：memory 组仍在 pendingGroups 中；用于补足 weapon、specialty 的生活转化线索。

支持结论：weapon、specialty

回答：她随身带一个扁铁盒，里面通常只有线卷、纸签和那块镜面碎片，不像正式武器，更像应急整理工具。

产生线索：

- clue-5-1 / 她随身带扁铁盒，里面有线卷、纸签和镜面碎片 / memory / strong / 生活转化线索、外观偏好线索
- clue-5-2 / 扁铁盒不像正式武器，更像应急整理工具 / risk / medium / 应对线索

诊断：`clue-5-2` 太像结论，它直接否定正式武器并给出“应急整理工具”。这在离线样本层面已经接近最终结论，不是纯生活证据。更理想的回答应只描述携带、使用场景、危险应对，不直接说“不像正式武器”。

### memory-004

问题：问题：它是贴身携带、固定收藏、偶尔接触，还是被隐藏？

选择原因：memory 组仍在 pendingGroups 中；用于补足携带方式、隐藏层、jobs。

支持结论：outfit、weapon、jobs

回答：她夜里会接少数匿名委托，因为有些破损物能暴露谎言，也能保护不该被追问的人。

产生线索：

- clue-6-1 / 她夜里会接少数匿名委托 / hiddenLayer / strong / 非公开活动线索
- clue-6-2 / 她隐藏这些委托是为了保护不该被追问的人 / hiddenLayer / strong / 隐藏理由线索

诊断：这条回答明显偏离原问题“物品携带方式”，变成隐藏活动问题。线索质量高，但 question-answer 对齐失败，说明 mock answer 并没有严格服从 questionBank。

### appearance-001

问题：问题：别人第一眼最容易注意到他什么？

选择原因：由 `identity-001 -> appearance` jump 进入 appearance 组；用于补足第一印象和样貌。

支持结论：appearance、name

回答：她身形偏瘦，肩背因为长期伏案有些紧，指腹有细小旧伤，眼下常有睡眠不足的阴影。

产生线索：

- clue-7-1 / 她身形偏瘦，肩背因为长期伏案有些紧 / body / strong / 体型线索、身体状态线索
- clue-7-2 / 她指腹有细小旧伤，眼下常有睡眠不足的阴影 / body / medium / 稳定外观线索、身体状态线索

诊断：这是合格的身体和外观线索。它能支撑 appearance 和 age，但仍不能精确年龄，只能支撑“成年/长期经验感”。

---

## 3. 跳题过程

本次 skippedQuestionIds 共 37 个。

| questionId | question text | skip reason | 是否合理 | 可能补强 |
| --- | --- | --- | --- | --- |
| memory-003 | 问题：现在它对他意味着什么？ | 没有抽象回答占位。 | 合理但暴露 plannedAnswers 不完整 | name、ability、jobs |
| memory-005 | 问题：他过去哪段经历仍然影响现在？ | 相关结论已有足够线索。 | 不完全合理，age/specialty/jobs 仍可更稳 | age、specialty、jobs |
| memory-006 | 问题：那段经历留下了什么习惯？ | 相关结论已有足够线索。 | 不合理，specialty 仍缺他人需求但这里可补技能来源 | specialty、outfit |
| risk-001 | 问题：他的生活中是否有持续压力？ | 相关结论已有足够线索。 | 不合理，weapon 明确缺危险线索 | weapon、jobs、age |
| memory-007 | 问题：那段经历让他靠近什么？ | 相关结论已有足够线索。 | 不合理，ability 仍缺异常影响 | specialty、ability |
| memory-008 | 问题：那段经历让他回避什么？ | 相关结论已有足够线索。 | 不合理，可补危险/回避动机 | weapon、jobs |
| memory-009 | 问题：他是否把私人记忆展示给别人看？ | 相关结论已有足够线索。 | 基本合理 | name、outfit |
| appearance-002 | 问题：他的身体状态更像长期活动、长期静态、长期负重、长期精细操作还是长期防备？ | 相关结论已有足够线索。 | 基本合理，但可细化年龄和特长 | age、appearance、specialty |
| memory-010 | 问题：私人记忆更适合成为随身物、动作习惯、隐藏线索还是设计元素来源？ | 相关结论已有足够线索。 | 不完全合理，weapon 仍偏薄 | outfit、weapon、jobs、specialty |
| appearance-003 | 问题：他是否管理自己的外表？ | 相关结论已有足够线索。 | 合理 | appearance、outfit |
| appearance-004 | 问题：他的外表是整洁、随性、疲惫、锋利、温和、压抑还是明亮？ | 相关结论已有足够线索。 | 合理 | appearance、name |
| appearance-005 | 问题：他是否想隐藏自己的存在感？ | 相关结论已有足够线索。 | 可跳过 | appearance、jobs |
| appearance-006 | 问题：他是否想让别人注意到自己的身体优势？ | 相关结论已有足够线索。 | 可跳过 | appearance、name |
| anomaly-001 | 问题：他是否接触过超出常理的现象？ | 相关结论已有足够线索。 | 不合理，ability 只有一条异常 clue | ability |
| appearance-007 | 问题：他的脸部给人什么第一印象？ | 相关结论已有足够线索。 | 合理 | appearance、name |
| anomaly-002 | 问题：这种异常是来自自身、物品、空间、记忆、重复动作、关系、代价还是环境？ | 相关结论已有足够线索。 | 不合理，异常来源虽有但仍缺影响/使用/代价 | ability、jobs |
| appearance-008 | 问题：他的眼神状态更稳定、游离、观察、疲惫、专注还是回避？ | 相关结论已有足够线索。 | 可跳过 | appearance、specialty |
| relationship-001 | 问题：他最常和哪类人接触？ | 相关结论已有足够线索。 | 不合理，specialty 明确缺他人需求线索 | jobs、specialty |
| anomaly-003 | 问题：异常是否稳定存在？ | 相关结论已有足够线索。 | 不合理 | ability |
| appearance-009 | 问题：他的发型是否受生活习惯影响？ | 相关结论已有足够线索。 | 合理 | appearance、outfit |
| relationship-002 | 问题：别人通常因为什么需要他？ | 相关结论已有足够线索。 | 不合理，这是 specialty 缺口的直接补问 | specialty、jobs |
| anomaly-004 | 问题：异常是否会影响他的日常选择？ | 相关结论已有足够线索。 | 不合理，这是 ability 缺口的直接补问 | ability、outfit |
| appearance-010 | 问题：他的姿势是否来自日常动作？ | 相关结论已有足够线索。 | 可跳过 | appearance、specialty |
| relationship-003 | 问题：他是否被某些人长期依赖？ | 相关结论已有足够线索。 | 不完全合理 | specialty、name |
| anomaly-005 | 问题：异常是否需要隐藏？ | 相关结论已有足够线索。 | 不完全合理 | ability、jobs |
| relationship-004 | 问题：他是否亏欠某个人或某类人？ | 相关结论已有足够线索。 | 可跳过 | jobs、weapon、ability |
| anomaly-006 | 问题：异常是否需要媒介？ | 相关结论已有足够线索。 | 不合理，可补 ability/weapon | ability、weapon |
| relationship-005 | 问题：他是否有想保护的对象或关系？ | 相关结论已有足够线索。 | 不完全合理，可补 weapon 动机 | weapon、jobs |
| anomaly-007 | 问题：异常更像能力、经验、工具效果、环境残留还是误认？ | 相关结论已有足够线索。 | 不合理，可防止硬凑异能 | ability |
| relationship-006 | 问题：他是否会主动帮助别人？ | 相关结论已有足够线索。 | 不完全合理 | specialty、name |
| anomaly-008 | 问题：他是否主动使用异常？ | 相关结论已有足够线索。 | 不合理 | ability、jobs |
| relationship-007 | 问题：他是否习惯保持距离？ | 相关结论已有足够线索。 | 可跳过 | name、appearance |
| anomaly-009 | 问题：异常是否有代价？ | 相关结论已有足够线索。 | 不合理 | ability、appearance |
| relationship-008 | 问题：他是否拥有一个改变生活方向的重要关系？ | 相关结论已有足够线索。 | 可跳过 | age、jobs、ability |
| anomaly-010 | 问题：如果没有明确异常，是否只有特殊经验或误认感？ | 相关结论已有足够线索。 | 不合理，可决定 ability 是否降级 | ability |
| relationship-009 | 问题：他是否因为某段关系获得某种技能、物品或秘密？ | 相关结论已有足够线索。 | 不完全合理 | specialty、weapon、jobs |
| relationship-010 | 问题：他的人际关系是否让他需要隐藏另一层身份？ | 相关结论已有足够线索。 | 可跳过 | jobs、ability |

特别检查结论：存在“证据达到 medium 就被视为足够”的过早跳过。`hasEnoughStrongEvidence` 实际判断是 `evaluateConfidence(...) !== "low"`，函数名暗示 strong evidence，但实现接受 medium。这导致 ability、weapon、specialty 还带 warnings 时，对应组的问题已经被大量跳过。

---

## 4. jumpReasons 是否真正生效

| jumpReason | 来源 | 目标 group | 后续是否追问 | 诊断 |
| --- | --- | --- | --- | --- |
| identity-001 -> appearance | identity-001 的回答 jumpToGroups | appearance | 是，追问了 appearance-001 | 生效，但 appearance 后续问题大多因“已有足够线索”跳过 |
| place-001 -> memory | place-001 的回答 jumpToGroups | memory | 是，追问了 memory-001、memory-002、memory-004 | 生效，memory 成为主要补线索来源 |
| routine-001 -> relationship | routine-001 的回答 jumpToGroups | relationship | 否，relationship-001 到 relationship-010 全部跳过 | 未真正驱动追问，导致 specialty 缺“他人需求线索” |
| memory-001 -> anomaly, memory | memory-001 的回答 jumpToGroups | anomaly、memory | memory 继续追问；anomaly 未追问 | anomaly 未真正追问，导致 ability 缺“异常影响线索” |
| appearance-001 -> appearance | appearance-001 的回答 jumpToGroups | appearance | 否，appearance 后续问题全部跳过 | 对当前结论影响较小，因为 appearance 已较稳 |

结论：jumpReasons 被记录了，但没有足够强的优先权突破 skip 逻辑。jump 不是“追问承诺”，只是把 group 放入 pendingGroups；之后仍会被 `相关结论已有足够线索` 拦截。

---

## 5. Clue 质量检查

| Clue | 是否生活证据 | 是否像最终结论 | 主要问题 | 支持的 Conclusion |
| --- | --- | --- | --- | --- |
| clue-1-1：她对外接修破损旧物，并用收据维持公开收入 / identity / strong / 公开身份线索、公开谋生线索、社会语感线索 | 是 | 略像表职业 | 可支撑 jobs，但不该直接生成具体职业名 | name、outfit、jobs |
| clue-1-2：熟客记得她说话很慢，语气克制，像在称量每一句话 / personality / strong / 气质线索、第一印象线索 | 是 | 否 | 质量高，但不能直接生成姓名 | name、appearance |
| clue-1-3：她使用一个适合写在收据角落里的短名 / identity / medium / 阶段线索、社会语感线索 | 是 | 接近姓名线索 | “阶段线索”tag 不准确，短名不是年龄阶段 | name、age |
| clue-2-1：她长期待在桥下和旧仓之间的小修复间 / place / strong / 主要空间线索、生活转化线索 | 是 | 否 | 被 weapon 误选为生活转化证据，相关性不如 clue-5-1 | outfit、weapon |
| clue-2-2：修复间墙上挂防潮布，桌边有碎屑和编号小抽屉 / place / medium / 外观偏好线索、生活转化线索 | 是 | 否 | “外观偏好线索”略牵强，更像环境痕迹 | outfit |
| clue-3-1：她每天把回收来的裂片按声音和触感分堆 / routine / strong / 重复动作线索、做事方式线索 | 是 | 否 | 质量高 | outfit、specialty |
| clue-3-2：她会用细线标记裂口方向，动作熟练到闭眼也不会放错 / habit / strong / 经验感线索、技能来源线索 | 是 | 否 | 质量高 | age、specialty |
| clue-4-1：她保留一块烧黑边缘的镜面碎片 / memory / medium / 外观管理线索、生活转化线索 | 是 | 否 | “外观管理线索”不准确，更像私人物品/记忆物 | appearance |
| clue-4-2：她第一次明白某些破损会留下声音 / anomaly / strong / 异常存在线索、异常来源线索 | 是 | 接近 ability 来源 | 缺少影响、代价、可控性 | ability |
| clue-5-1：她随身带扁铁盒，里面有线卷、纸签和镜面碎片 / memory / strong / 生活转化线索、外观偏好线索 | 是 | 否 | 应是 weapon/outfit 更相关 evidence，但未被 weapon 选中 | 未被当前 conclusion evidence 使用 |
| clue-5-2：扁铁盒不像正式武器，更像应急整理工具 / risk / medium / 应对线索 | 不完全是 | 是，直接给出“非正式武器/应急工具” | 太像最终结论；weight 可降为 weak 或改写输入 | weapon |
| clue-6-1：她夜里会接少数匿名委托 / hiddenLayer / strong / 非公开活动线索 | 是 | 略像里职业 | 质量可用，但回答和 memory-004 问题不对齐 | jobs |
| clue-6-2：她隐藏这些委托是为了保护不该被追问的人 / hiddenLayer / strong / 隐藏理由线索 | 是 | 否 | 质量高 | jobs |
| clue-7-1：她身形偏瘦，肩背因为长期伏案有些紧 / body / strong / 体型线索、身体状态线索 | 是 | 否 | 质量高 | age、appearance |
| clue-7-2：她指腹有细小旧伤，眼下常有睡眠不足的阴影 / body / medium / 稳定外观线索、身体状态线索 | 是 | 否 | 质量高 | appearance |

问题线索重点标记：

- 太像结论：clue-5-2
- tag 不准确：clue-1-3、clue-2-2、clue-4-1
- 缺少动机：weapon 相关线索缺危险来源；ability 相关线索缺影响和代价
- 缺少私人原因：name 只有短名线索，没有命名动机；age 没有明确年龄范围
- weight 不合理：clue-5-2 更适合 weak 或需要重写为生活行为

---

## 6. 8 个 Conclusion 推导审计

### 1. 姓名

- value：暂名-365
- confidence：high
- evidenceClueIds：clue-1-2、clue-1-3、clue-1-1
- supportingClues：
  - clue-1-2：熟客记得她说话很慢，语气克制，像在称量每一句话
  - clue-1-3：她使用一个适合写在收据角落里的短名
  - clue-1-1：她对外接修破损旧物，并用收据维持公开收入
- reasoning：
  - 将 3 条线索归入 personality、identity 类，覆盖 6 个标签后，派生为“暂名-365”。
  - 最低线索要求已覆盖。
  - 姓名不直接复述答案，而是由线索类别、标签覆盖和可信度共同转译。
- rejectedClues：clue-2-1，原因是未覆盖当前结论 A 的最低线索要求
- warnings：无

审计：

- A. 不足以支撑真实姓名，只能支撑“短名/化名倾向”。
- B. 有跳太远：由气质和短名生成 `暂名-365` 是机械占位，不是自然命名。
- C. 有模板化：`暂名-数字` 是规则模板。
- D. 缺少命名风格中间层，例如音节、来源、他人称呼、是否化名。
- E. 应改写或重新追问；当前可保留为“短名化名倾向”，不应 high。
- F. 补问身份称呼类、名字来源类、他人如何称呼类问题。

### 2. 年龄

- value：成年，带长期经验感
- confidence：high
- evidenceClueIds：clue-1-3、clue-7-1、clue-3-2
- supportingClues：
  - clue-1-3：她使用一个适合写在收据角落里的短名
  - clue-7-1：她身形偏瘦，肩背因为长期伏案有些紧
  - clue-3-2：她会用细线标记裂口方向，动作熟练到闭眼也不会放错
- reasoning：覆盖 identity、body、habit 类后派生为“成年，带长期经验感”
- rejectedClues：clue-1-1
- warnings：无

审计：

- A. 可以支撑“成年/有经验感”，不能支撑更具体年龄。
- B. 没有明显跳太远，因为 value 保持克制。
- C. 有轻度模板化，但可接受。
- D. 缺少明确人生阶段、社会责任、身体恢复状态等中间层。
- E. 保留，但 confidence 应考虑 medium 而非 high。
- F. 补问人生阶段、承担责任、长期作息对身体影响。

### 3. 样貌特征

- value：有长期生活痕迹，克制安静的第一印象，保留私人痕迹
- confidence：high
- evidenceClueIds：clue-7-1、clue-1-2、clue-4-1、clue-7-2
- supportingClues：
  - clue-7-1：身形偏瘦、肩背紧
  - clue-1-2：说话慢、语气克制
  - clue-4-1：保留烧黑边缘镜面碎片
  - clue-7-2：指腹旧伤、眼下阴影
- reasoning：覆盖 body、personality、memory 类后派生
- rejectedClues：clue-1-1
- warnings：无

审计：

- A. 足够支撑当前概括性样貌。
- B. 没有明显跳太远。
- C. 有“长期生活痕迹”模板化，但由 body 线索支持。
- D. 缺少发型、衣着管理对外观的影响，但 MVP 可接受。
- E. 保留。
- F. 如需提高质量，补问外观管理、姿势、眼神状态。

### 4. 服装 / 饰品

- value：实用型日常装束，适应主要生活空间，便于重复动作
- confidence：high
- evidenceClueIds：clue-1-1、clue-2-1、clue-3-1、clue-2-2
- supportingClues：
  - clue-1-1：公开接修破损旧物
  - clue-2-1：长期待在小修复间
  - clue-3-1：每天分堆裂片
  - clue-2-2：防潮布、碎屑、编号抽屉
- reasoning：覆盖 identity、place、routine 类后派生
- rejectedClues：clue-1-2
- warnings：无

审计：

- A. 足以支撑“实用型/适应空间/便于动作”，但不足以支撑具体服装款式。
- B. 没有跳太远，因为 value 没给具体衣物名。
- C. 有模板化，但符合当前证据颗粒度。
- D. 缺少材质、收纳方式、整洁度、饰品来源中间层。
- E. 保留。
- F. 补问衣物现实要求、活动余量、随身物固定位置。

### 5. 武器 / 应急物

- value：轻应急物，非正式武器
- confidence：medium
- evidenceClueIds：clue-5-2、clue-2-1
- supportingClues：
  - clue-5-2：扁铁盒不像正式武器，更像应急整理工具
  - clue-2-1：长期待在小修复间
- reasoning：覆盖 risk、place 类，缺少危险线索
- rejectedClues：clue-1-1
- warnings：
  - 武器或应急物线索不足。缺少：危险线索。
  - 证据可用但仍偏薄，结论应保持克制。

审计：

- A. 不足。`clue-5-2` 太像直接结论，`clue-2-1` 与应急物相关性弱。
- B. 有跳远：从空间线索推应急物不够直接。
- C. 有模板化：轻应急物/非正式武器是安全模板。
- D. 缺少危险来源、突发应对、携带原因、实际使用场景。
- E. 应降级为“无明确武器；可能有整理用随身物”，或重新追问。
- F. 补问 risk：持续压力、突发情况、是否需要随身应急物、危险是否足以支持武器。

### 6. 异能

- value：异常感知存在，异能未完全确认
- confidence：medium
- evidenceClueIds：clue-4-2
- supportingClues：
  - clue-4-2：她第一次明白某些破损会留下声音
- reasoning：覆盖 anomaly 类，缺少异常影响线索
- rejectedClues：clue-1-1
- warnings：
  - 异能线索不足。缺少：异常影响线索。
  - 证据可用但仍偏薄，结论应保持克制。

审计：

- A. 不足以支撑“异能”，只支撑“异常经验/异常感知可能”。
- B. 当前 value 已克制，但 confidence 仍偏宽松。
- C. 有模板化。
- D. 缺少稳定性、来源、影响生活、是否主动使用、代价、是否误认。
- E. 应降级为“异常经验，异能未确认”，或追问 anomaly。
- F. 补问 anomaly-003、anomaly-004、anomaly-007、anomaly-008、anomaly-010。

### 7. 特长

- value：精细分类与重复操作，经验化处理
- confidence：medium
- evidenceClueIds：clue-3-1、clue-3-2
- supportingClues：
  - clue-3-1：按声音和触感分堆
  - clue-3-2：细线标记裂口方向，熟练到闭眼不会放错
- reasoning：覆盖 routine、habit 类，缺少他人需求线索
- rejectedClues：clue-1-1
- warnings：
  - 特长线索不足。缺少：他人需求线索。
  - 证据可用但仍偏薄，结论应保持克制。

审计：

- A. 基本足够支撑特长方向，但缺少外部验证。
- B. 没有跳太远。
- C. 有概括模板，但合理。
- D. 缺少“别人为什么需要她”或“结果质量”中间层。
- E. 保留为 medium，继续追问 relationship。
- F. 补问 relationship-001、relationship-002、relationship-009。

### 8. 表职业 / 里职业

- value：表：公开接单者 / 里：隐秘委托处理者
- confidence：high
- evidenceClueIds：clue-1-1、clue-6-1、clue-6-2
- supportingClues：
  - clue-1-1：公开接修破损旧物并维持收入
  - clue-6-1：夜里接少数匿名委托
  - clue-6-2：隐藏委托是为了保护不该被追问的人
- reasoning：覆盖 identity、hiddenLayer 类后派生
- rejectedClues：clue-1-2
- warnings：无

审计：

- A. 足够支撑表/里结构。
- B. 没有明显跳太远，value 没硬写具体职业名。
- C. 有模板化，但方向合理。
- D. 缺少“是否认同隐藏身份”“隐藏活动是否需要额外工具/空间”。
- E. 保留。
- F. 若提升质量，补问 hiddenLayer 组，而不是 relationship 组。

---

## 7. 最低线索要求检查

| Conclusion | 已满足线索 | 缺失线索 | 当前 confidence 是否合理 | 是否应该补问 |
| --- | --- | --- | --- | --- |
| name | 气质线索、阶段线索、社会语感线索 | 真实称呼来源、命名风格、他人称呼 | 不合理，high 偏高 | 是 |
| age | 阶段线索、身体状态线索、经验感线索 | 明确年龄范围、人生阶段证据 | 不完全合理，medium 更稳 | 是 |
| appearance | 体型线索、第一印象线索、外观管理线索、稳定外观特征线索 | 发型/姿势/外观管理细节 | 合理 | 可选 |
| outfit | 公开身份线索、活动空间线索、重复动作线索、外观偏好线索 | 私人物品线索未直接进入 outfit evidence；材质/收纳/穿法不足 | 基本合理 | 可选 |
| weapon | 应对方式线索、生活转化线索 | 危险或压力线索、实际使用场景 | 合理为 medium，但应更接近 low 或降级 | 是 |
| ability | 异常存在线索、异常来源线索 | 异常影响生活、稳定性、代价、主动使用/误认判断 | medium 偏宽 | 是 |
| specialty | 重复动作线索、做事方式线索、技能来源线索 | 他人需求线索、结果验证 | medium 合理 | 是 |
| jobs | 公开谋生方式线索、非公开活动线索、隐藏理由线索 | 隐藏身份认同、活动边界 | high 合理 | 可选 |

---

## 8. 推理失败类型总结

### 问题太少

- 具体表现：questionBank 已有 120 个候选，但本次实际只问 7 个。
- 涉及文件：`src/questionRouter.ts`、`scratch/runs/run-001.answers.json`
- 应该怎么改：router 应在某些 Conclusion 仍有 warnings 时继续追问，而不是进入大面积 skip。

### answer 太空泛或越界

- 具体表现：memory-004 问携带方式，回答却转向匿名委托；memory-002 直接回答“不像正式武器，更像应急整理工具”。
- 涉及文件：`scratch/runs/run-001.answers.json`
- 应该怎么改：离线生成 answers 时校验 answer 是否回答了对应 question，并禁止直接写最终判断句。

### clueExtractor 提取线索太粗

- 具体表现：`clueOutputs` 由 answers 直接提供，extractor 没有二次拆分或校验；`clue-5-2` 直接成为结论型线索。
- 涉及文件：`src/clueExtractor.ts`、`scratch/runs/run-001.answers.json`
- 应该怎么改：增加 clue 质量规则，标记“否定正式武器/确认异能”等结论句为 weak 或 invalid。

### clue tags 不够细

- 具体表现：`短名` 被标为阶段线索；`镜面碎片` 被标为外观管理线索；空间线索被 weapon 拿去填生活转化。
- 涉及文件：`src/confidenceEvaluator.ts`、`src/conclusionDeriver.ts`
- 应该怎么改：拆分“生活转化线索”为更细的 `随身物线索`、`空间痕迹线索`、`应急物来源线索`。

### questionRouter 跳过太早

- 具体表现：risk-001、anomaly-001、relationship-002 等关键补问题被跳过。
- 涉及文件：`src/questionRouter.ts`
- 应该怎么改：skip 不应只看 related conclusion 是否非 low；应检查该 conclusion 是否仍有 missingTags 或 warnings。

### jumpReason 没有真正驱动追问

- 具体表现：`routine-001 -> relationship` 记录了，但 relationship 组没有一个问题实际被问；`memory-001 -> anomaly` 也没有问 anomaly。
- 涉及文件：`src/questionRouter.ts`
- 应该怎么改：jump target 的前 1-2 个问题应获得追问保护，除非该组对应缺口已真正满足。

### conclusionDeriver 太会硬凑

- 具体表现：name 从线索派生出 `暂名-365`；ability 用一条异常线索就给出 medium；weapon 用空间线索补生活转化。
- 涉及文件：`src/conclusionDeriver.ts`
- 应该怎么改：不同 Conclusion 应有不同证据质量门槛；name、ability、weapon 不应共享简单标签覆盖逻辑。

### confidenceEvaluator 太宽松

- 具体表现：`evaluateConfidence !== low` 被当成 enough；ability 只有 1 条 clue 仍为 medium；router 因 medium 跳过后续。
- 涉及文件：`src/confidenceEvaluator.ts`、`src/questionRouter.ts`
- 应该怎么改：medium 不能用于停止追问；需要 `readyForConclusion` 和 `confidence` 分离。

### finalPrompt 写入了证据不足内容

- 具体表现：finalPrompt 当前没有写入带 warning 的 weapon/ability/specialty，这是正确的；shortPrompt 写入了带 warning 的 specialty。
- 涉及文件：`src/promptBuilder.ts`
- 应该怎么改：shortPrompt 也应过滤 low 或 warnings，或标注“不稳定”。

### UI 展示掩盖了证据不足

- 具体表现：页面显示 medium 和 warning，但如果用户只看结论卡，很容易把 `异常感知存在` 当作确定异能。
- 涉及文件：`src/main.tsx`
- 应该怎么改：不是当前优先级；后续可让 warning 更显眼，但本轮不建议先改 UI。

---

## 9. 下一步修复建议

### P0 必须先修

1. 修改 `src/questionRouter.ts`
   - 为什么改：当前跳过逻辑把 medium 当成“足够”，导致 ability、weapon、specialty 缺关键线索仍停止追问。
   - 如何验证：run 后 relationship/anomaly/risk 至少各能在对应缺口存在时追问 1 个问题；warnings 数量下降或 low/medium 更合理。

2. 修改 `src/confidenceEvaluator.ts`
   - 为什么改：confidence 和“是否可以停止追问”混在一起。
   - 如何验证：ability 只有 1 条 anomaly clue 时不再阻止 anomaly 后续追问。

3. 修改 `src/conclusionDeriver.ts`
   - 为什么改：evidence 选择只按 tag 先命中，导致 weapon 选了空间线索而非更相关的随身物线索。
   - 如何验证：weapon evidence 优先选择 risk/memory 中包含随身物或应急物来源的线索。

### P1 接着修

1. 修改 `scripts/run-codex-character.mjs` 或新增离线输入校验
   - 为什么改：answers 可能偏离 question text，或直接写最终判断。
   - 如何验证：memory-004 这类问携带方式却回答隐藏委托的输入被报告。

2. 修改 `src/clueExtractor.ts`
   - 为什么改：当前接受 clueOutputs 过于信任输入。
   - 如何验证：结论型 clue 会被标记 warning 或降权。

3. 修改 `src/promptBuilder.ts`
   - 为什么改：shortPrompt 仍写入带 warning 的 specialty。
   - 如何验证：有 warnings 的 conclusion 不进入 shortPrompt，或带“不稳定”标记。

### P2 以后修

1. 修改 `src/main.tsx`
   - 为什么改：可增强 warning 可见性。
   - 如何验证：用户在不点 i 的情况下也能看见哪些结论证据不足。

2. 优化 `src/questionBank.ts`
   - 为什么改：不是继续堆数量，而是给关键缺口问题添加更明确 askWhen。
   - 如何验证：router 能根据 missingTags 命中对应问题。

---

## 10. 最小修复方案

不超过 5 项：

1. 在 `questionRouter` 中把“可停止/可跳过”从 `confidence !== low` 改为“无 missingTags 且无 warnings 风险”。
2. 为 jump target 加保护：每个 jump group 至少允许 1 个高优先级问题被追问，除非该 group 的缺口已满足。
3. 在 `confidenceEvaluator` 中新增 `readyForConclusion`，不要复用 confidence 判断是否跳题。
4. 在 `conclusionDeriver` 的 evidence 选择中加入结论相关性排序，避免 weapon 选到泛用空间线索。
5. 在离线 run 输入校验中标记“answer 未回答 question”与“clue 太像最终结论”。

这些修复不需要接 API、不需要改 UI、不需要继续堆问题，也不需要引入真实角色样例到源码。

---

## 11. 防污染确认

本次报告只引用真实运行结果用于诊断。

确认：

- 不修改 `src` 功能代码
- 不修改 `questionBank`
- 不修改 `conclusionDeriver`
- 不修改 `clueExtractor`
- 不修改 UI
- 只新增 `REASONING_AUDIT.md`

真实运行内容只在本报告和 `scratch/runs/` 中作为审计材料出现。本报告不会把真实运行内容复制进源码、测试、mock 或 README。
