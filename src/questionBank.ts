import type { ConclusionId, Question, QuestionGroup } from "./types";

type QuestionSeed = {
  text: string;
  purpose: string;
  supportsConclusions: ConclusionId[];
  producesClueCategories: Question["producesClueCategories"];
  askWhen?: string[];
  skipWhen?: string[];
};

const groupPriority: Record<QuestionGroup, number> = {
  identity: 120,
  livelihood: 0,
  place: 115,
  routine: 110,
  habit: 95,
  memory: 105,
  relationship: 90,
  risk: 100,
  combat: 0,
  anomaly: 92,
  appearance: 98,
  preference: 86,
  hiddenLayer: 88,
  derivationCheck: 70
};

const groupSeeds: Partial<Record<QuestionGroup, QuestionSeed[]>> = {
  identity: [
    seed("问题：他如何被他人认识？", "产生他人认知线索", ["name", "jobs"], ["identity", "personality"], ["缺少社会语感线索"], ["已有足够公开身份线索"]),
    seed("问题：他对外呈现的身份来源是什么？", "产生公开身份线索", ["jobs", "outfit"], ["identity", "job"], ["缺少公开身份线索"], ["已有足够公开身份线索"]),
    seed("问题：他如何维持日常生活？", "产生公开谋生线索", ["jobs", "age"], ["identity", "life", "job"], ["缺少公开谋生线索"], ["已有足够公开谋生线索"]),
    seed("问题：他目前处在人生哪个阶段？", "产生阶段线索", ["age", "name"], ["identity", "body"], ["缺少阶段线索"], ["已有足够阶段线索"]),
    seed("问题：他是否主动管理自己的社会形象？", "产生社会形象线索", ["name", "outfit", "jobs"], ["identity", "preference"], ["缺少社会语感线索"], ["已有足够社会语感线索"]),
    seed("问题：他是否对自己的身份有所隐瞒？", "产生身份隐瞒线索", ["jobs", "ability"], ["identity", "hiddenLayer"], ["缺少隐藏层线索"], ["已有足够隐藏层线索"]),
    seed("问题：他希望别人记住他的哪一面？", "产生气质线索", ["name", "appearance"], ["identity", "personality"], ["缺少气质线索"], ["已有足够气质线索"]),
    seed("问题：他最不希望别人误解什么？", "产生身份边界线索", ["name", "jobs"], ["identity", "personality", "risk"], ["缺少身份边界线索"], ["已有足够身份边界线索"]),
    seed("问题：他的生活更稳定、漂浮、受控还是被迫维持？", "产生生活状态线索", ["age", "jobs", "appearance"], ["life", "identity", "risk"], ["缺少生活状态线索"], ["已有足够生活状态线索"]),
    seed("问题：他是否有长期重复的身份表演？", "产生身份表演线索", ["name", "jobs", "outfit"], ["identity", "routine", "hiddenLayer"], ["缺少身份表演线索"], ["已有足够身份表演线索"])
  ],
  place: [
    seed("问题：他最常停留在哪类空间？", "产生主要空间线索", ["outfit", "appearance", "jobs"], ["place", "life"], ["缺少主要空间线索"], ["已有足够主要空间线索"]),
    seed("问题：他白天更常处在公开空间还是半私密空间？", "产生公开空间线索", ["jobs", "outfit"], ["place", "identity"], ["缺少公开空间线索"], ["已有足够空间线索"]),
    seed("问题：他夜间是否会进入另一类空间？", "产生空间切换线索", ["jobs", "ability"], ["place", "hiddenLayer"], ["缺少隐藏层线索"], ["已有足够空间切换线索"]),
    seed("问题：哪类空间最能代表他的日常？", "产生日常空间线索", ["specialty", "outfit", "appearance"], ["place", "routine"], ["缺少日常空间线索"], ["已有足够日常空间线索"]),
    seed("问题：哪类空间最能暴露他的真实状态？", "产生真实状态线索", ["appearance", "jobs"], ["place", "personality", "hiddenLayer"], ["缺少真实状态线索"], ["已有足够真实状态线索"]),
    seed("问题：他在空间中更像管理者、使用者、旁观者、维护者还是躲避者？", "产生空间角色线索", ["jobs", "specialty"], ["place", "job", "personality"], ["缺少空间角色线索"], ["已有足够空间角色线索"]),
    seed("问题：这些空间对他的衣物有什么现实要求？", "产生空间衣物要求线索", ["outfit"], ["place", "preference"], ["缺少服装来源线索"], ["已有足够服装来源线索"]),
    seed("问题：这些空间对他的身体状态有什么影响？", "产生空间身体影响线索", ["age", "appearance"], ["place", "body"], ["缺少身体状态线索"], ["已有足够身体状态线索"]),
    seed("问题：这些空间是否会留下气味、磨损、湿度、灰尘、光线或声音痕迹？", "产生空间痕迹线索", ["outfit", "appearance"], ["place", "appearance"], ["缺少空间痕迹线索"], ["已有足够空间痕迹线索"]),
    seed("问题：他是否在不同空间之间切换身份？", "产生空间身份切换线索", ["jobs", "name", "outfit"], ["place", "hiddenLayer", "identity"], ["缺少身份切换线索"], ["已有足够身份切换线索"])
  ],
  routine: [
    seed("问题：他每天重复最多的动作是什么？", "产生重复动作线索", ["specialty", "outfit", "appearance"], ["routine", "habit"], ["缺少重复动作线索"], ["已有足够重复动作线索"]),
    seed("问题：哪个动作已经变成身体习惯？", "产生身体习惯线索", ["specialty", "appearance"], ["routine", "body"], ["缺少身体习惯线索"], ["已有足够身体习惯线索"]),
    seed("问题：他最常使用手、肩、背、腰、腿还是眼睛？", "产生身体使用线索", ["appearance", "outfit", "specialty"], ["routine", "body"], ["缺少身体状态线索"], ["已有足够身体使用线索"]),
    seed("问题：他做事更需要力量、耐心、速度、精度、观察还是记忆？", "产生做事方式线索", ["specialty", "name"], ["routine", "personality"], ["缺少做事方式线索"], ["已有足够做事方式线索"]),
    seed("问题：他做事是否有固定顺序？", "产生顺序线索", ["specialty", "outfit"], ["routine", "habit"], ["缺少技能来源线索"], ["已有足够顺序线索"]),
    seed("问题：他是否会反复检查某个东西？", "产生检查线索", ["specialty", "weapon"], ["routine", "risk"], ["缺少应对线索"], ["已有足够检查线索"]),
    seed("问题：他是否常常整理、记录、修补、搬运、照顾、等待、巡视或隐藏？", "产生日常行为线索", ["specialty", "jobs", "outfit"], ["routine", "habit", "job"], ["缺少日常行为线索"], ["已有足够日常行为线索"]),
    seed("问题：他的动作会让衣物哪里需要活动余量？", "产生活动余量线索", ["outfit"], ["routine", "preference"], ["缺少服装来源线索"], ["已有足够活动余量线索"]),
    seed("问题：他的动作会让衣物哪里容易磨损或变形？", "产生磨损线索", ["outfit", "appearance"], ["routine", "appearance"], ["缺少磨损线索"], ["已有足够磨损线索"]),
    seed("问题：哪个动作最适合作为最终姿势来源？", "产生姿势来源线索", ["appearance", "specialty"], ["routine", "appearance"], ["缺少姿势线索"], ["已有足够姿势线索"])
  ],
  habit: [
    seed("问题：他紧张时会做什么小动作？", "产生紧张习惯线索", ["appearance", "specialty"], ["habit", "personality"], ["缺少气质线索"], ["已有足够紧张习惯线索"]),
    seed("问题：他放松时会做什么重复动作？", "产生放松习惯线索", ["specialty", "name"], ["habit", "routine"], ["缺少习惯线索"], ["已有足够放松习惯线索"]),
    seed("问题：他是否习惯整理随身物？", "产生随身物整理线索", ["outfit", "weapon"], ["habit", "preference"], ["缺少随身物线索"], ["已有足够随身物线索"]),
    seed("问题：他是否有固定的收纳顺序？", "产生收纳顺序线索", ["outfit", "specialty"], ["habit", "routine"], ["缺少收纳线索"], ["已有足够收纳线索"]),
    seed("问题：他是否会把某件东西放在固定位置？", "产生固定位置线索", ["outfit", "weapon"], ["habit", "memory"], ["缺少生活转化线索"], ["已有足够固定位置线索"]),
    seed("问题：他是否习惯遮掩、展示、调整或保护身体某个部位？", "产生身体保护线索", ["appearance", "outfit"], ["habit", "body"], ["缺少外观管理线索"], ["已有足够身体保护线索"]),
    seed("问题：他是否会反复确认某件事已经完成？", "产生确认习惯线索", ["specialty", "weapon"], ["habit", "risk"], ["缺少应对线索"], ["已有足够确认习惯线索"]),
    seed("问题：他是否会保留某种旧习惯，即使已经没有必要？", "产生旧习惯线索", ["age", "specialty", "outfit"], ["habit", "memory"], ["缺少私人记忆线索"], ["已有足够旧习惯线索"]),
    seed("问题：他的习惯更像自我安抚、过往残留、私人仪式还是防御反应？", "产生习惯性质线索", ["name", "weapon", "specialty"], ["habit", "personality", "risk"], ["缺少习惯性质线索"], ["已有足够习惯性质线索"]),
    seed("问题：这些习惯会如何影响衣物穿法？", "产生习惯穿法线索", ["outfit"], ["habit", "preference"], ["缺少服装来源线索"], ["已有足够习惯穿法线索"])
  ],
  memory: [
    seed("问题：他长期不愿丢掉的东西是什么类型？", "产生保留物线索", ["outfit", "weapon", "ability"], ["memory", "preference"], ["缺少私人物品线索"], ["已有足够保留物线索"]),
    seed("问题：这件东西最初有什么用途？", "产生物品原用途线索", ["weapon", "specialty"], ["memory", "habit"], ["缺少生活转化线索"], ["已有足够物品用途线索"]),
    seed("问题：现在它对他意味着什么？", "产生物品意义线索", ["name", "ability", "jobs"], ["memory", "personality"], ["缺少私人动机线索"], ["已有足够物品意义线索"]),
    seed("问题：它是贴身携带、固定收藏、偶尔接触，还是被隐藏？", "产生携带方式线索", ["outfit", "weapon", "jobs"], ["memory", "hiddenLayer"], ["缺少随身物线索"], ["已有足够携带方式线索"]),
    seed("问题：他过去哪段经历仍然影响现在？", "产生过去影响线索", ["age", "specialty", "jobs"], ["memory", "life"], ["缺少经验感线索"], ["已有足够过去影响线索"]),
    seed("问题：那段经历留下了什么习惯？", "产生经历习惯线索", ["specialty", "outfit"], ["memory", "habit"], ["缺少技能来源线索"], ["已有足够经历习惯线索"]),
    seed("问题：那段经历让他靠近什么？", "产生靠近倾向线索", ["specialty", "ability"], ["memory", "interest"], ["缺少兴趣或异常线索"], ["已有足够靠近倾向线索"]),
    seed("问题：那段经历让他回避什么？", "产生回避倾向线索", ["weapon", "jobs"], ["memory", "risk"], ["缺少危险线索"], ["已有足够回避倾向线索"]),
    seed("问题：他是否把私人记忆展示给别人看？", "产生记忆展示线索", ["name", "outfit"], ["memory", "identity"], ["缺少社会语感线索"], ["已有足够记忆展示线索"]),
    seed("问题：私人记忆更适合成为随身物、动作习惯、隐藏线索还是设计元素来源？", "产生记忆转译线索", ["outfit", "weapon", "jobs", "specialty"], ["memory", "preference", "hiddenLayer"], ["缺少记忆转译线索"], ["已有足够记忆转译线索"])
  ],
  relationship: [
    seed("问题：他最常和哪类人接触？", "产生接触对象线索", ["jobs", "specialty"], ["relationship", "job"], ["缺少他人需求线索"], ["已有足够接触对象线索"]),
    seed("问题：别人通常因为什么需要他？", "产生他人需求线索", ["specialty", "jobs"], ["relationship", "job"], ["缺少他人需求线索"], ["已有足够他人需求线索"]),
    seed("问题：他是否被某些人长期依赖？", "产生长期依赖线索", ["specialty", "name"], ["relationship", "personality"], ["缺少关系强度线索"], ["已有足够长期依赖线索"]),
    seed("问题：他是否亏欠某个人或某类人？", "产生亏欠线索", ["jobs", "weapon", "ability"], ["relationship", "memory"], ["缺少私人动机线索"], ["已有足够亏欠线索"]),
    seed("问题：他是否有想保护的对象或关系？", "产生保护动机线索", ["weapon", "jobs"], ["relationship", "risk"], ["缺少危险或保护线索"], ["已有足够保护动机线索"]),
    seed("问题：他是否会主动帮助别人？", "产生主动帮助线索", ["specialty", "name"], ["relationship", "personality"], ["缺少气质线索"], ["已有足够主动帮助线索"]),
    seed("问题：他是否习惯保持距离？", "产生距离感线索", ["name", "appearance"], ["relationship", "personality"], ["缺少气质线索"], ["已有足够距离感线索"]),
    seed("问题：他是否拥有一个改变生活方向的重要关系？", "产生关系转折线索", ["age", "jobs", "ability"], ["relationship", "memory"], ["缺少阶段线索"], ["已有足够关系转折线索"]),
    seed("问题：他是否因为某段关系获得某种技能、物品或秘密？", "产生关系获得线索", ["specialty", "weapon", "jobs"], ["relationship", "hiddenLayer"], ["缺少技能来源线索"], ["已有足够关系获得线索"]),
    seed("问题：他的人际关系是否让他需要隐藏另一层身份？", "产生关系隐藏线索", ["jobs", "ability"], ["relationship", "hiddenLayer"], ["缺少隐藏层线索"], ["已有足够关系隐藏线索"])
  ],
  risk: [
    seed("问题：他的生活中是否有持续压力？", "产生持续压力线索", ["weapon", "jobs", "age"], ["risk", "life"], ["缺少危险线索"], ["已有足够压力线索"]),
    seed("问题：压力更来自环境、工作、他人、秘密、责任、身体状态还是异常？", "产生压力来源线索", ["weapon", "ability", "jobs"], ["risk", "hiddenLayer"], ["缺少压力来源线索"], ["已有足够压力来源线索"]),
    seed("问题：他通常如何避免危险？", "产生避险线索", ["weapon", "specialty"], ["risk", "routine"], ["缺少应对线索"], ["已有足够避险线索"]),
    seed("问题：他通常如何应对突发情况？", "产生突发应对线索", ["weapon", "specialty"], ["risk", "habit"], ["缺少应对线索"], ["已有足够突发应对线索"]),
    seed("问题：他更依赖身体、工具、知识、关系、经验还是预防？", "产生应对依赖线索", ["weapon", "specialty"], ["risk", "body", "relationship"], ["缺少应对依赖线索"], ["已有足够应对依赖线索"]),
    seed("问题：他是否会主动进入高风险状态？", "产生主动涉险线索", ["jobs", "weapon"], ["risk", "hiddenLayer"], ["缺少里职业线索"], ["已有足够主动涉险线索"]),
    seed("问题：他是否需要随身携带应急物？", "产生应急物需求线索", ["weapon", "outfit"], ["risk", "habit"], ["缺少应急物线索"], ["已有足够应急物线索"]),
    seed("问题：应急物更像保护、记录、约束、治疗、逃离、交换还是警示？", "产生应急物性质线索", ["weapon"], ["risk", "preference"], ["缺少应急物性质线索"], ["已有足够应急物性质线索"]),
    seed("问题：危险是否足以支持正式武器？", "产生正式武器判断线索", ["weapon"], ["risk", "derivationCheck"], ["缺少危险强度线索"], ["已有足够危险强度线索"]),
    seed("问题：如果危险不足，是否只能支持无武器或轻应急物？", "产生武器降级线索", ["weapon"], ["risk", "derivationCheck"], ["危险线索不足"], ["已有足够武器判断线索"])
  ],
  anomaly: [
    seed("问题：他是否接触过超出常理的现象？", "产生异常存在线索", ["ability"], ["anomaly"], ["缺少异常存在线索"], ["已有足够异常存在线索"]),
    seed("问题：这种异常是来自自身、物品、空间、记忆、重复动作、关系、代价还是环境？", "产生异常来源线索", ["ability", "jobs"], ["anomaly", "memory", "place"], ["缺少异常来源线索"], ["已有足够异常来源线索"]),
    seed("问题：异常是否稳定存在？", "产生异常稳定性线索", ["ability"], ["anomaly", "derivationCheck"], ["缺少异常稳定线索"], ["已有足够异常稳定线索"]),
    seed("问题：异常是否会影响他的日常选择？", "产生异常影响线索", ["ability", "outfit"], ["anomaly", "life"], ["缺少异常影响线索"], ["已有足够异常影响线索"]),
    seed("问题：异常是否需要隐藏？", "产生异常隐藏线索", ["ability", "jobs"], ["anomaly", "hiddenLayer"], ["缺少异常隐藏线索"], ["已有足够异常隐藏线索"]),
    seed("问题：异常是否需要媒介？", "产生异常媒介线索", ["ability", "weapon"], ["anomaly", "memory"], ["缺少异常媒介线索"], ["已有足够异常媒介线索"]),
    seed("问题：异常更像能力、经验、工具效果、环境残留还是误认？", "产生异常性质线索", ["ability"], ["anomaly", "derivationCheck"], ["缺少异常性质线索"], ["已有足够异常性质线索"]),
    seed("问题：他是否主动使用异常？", "产生异常使用线索", ["ability", "jobs"], ["anomaly", "routine"], ["缺少异常使用线索"], ["已有足够异常使用线索"]),
    seed("问题：异常是否有代价？", "产生异常代价线索", ["ability", "appearance"], ["anomaly", "risk"], ["缺少异常代价线索"], ["已有足够异常代价线索"]),
    seed("问题：如果没有明确异常，是否只有特殊经验或误认感？", "产生异常降级线索", ["ability"], ["anomaly", "derivationCheck"], ["异常线索不足"], ["已有足够异常判断线索"])
  ],
  appearance: [
    seed("问题：别人第一眼最容易注意到他什么？", "产生第一印象线索", ["appearance", "name"], ["appearance", "personality"], ["缺少第一印象线索"], ["已有足够第一印象线索"]),
    seed("问题：他的身体状态更像长期活动、长期静态、长期负重、长期精细操作还是长期防备？", "产生身体状态线索", ["age", "appearance", "specialty"], ["body", "appearance"], ["缺少身体状态线索"], ["已有足够身体状态线索"]),
    seed("问题：他是否管理自己的外表？", "产生外观管理线索", ["appearance", "outfit"], ["appearance", "preference"], ["缺少外观管理线索"], ["已有足够外观管理线索"]),
    seed("问题：他的外表是整洁、随性、疲惫、锋利、温和、压抑还是明亮？", "产生外观气质线索", ["appearance", "name"], ["appearance", "personality"], ["缺少气质线索"], ["已有足够外观气质线索"]),
    seed("问题：他是否想隐藏自己的存在感？", "产生存在感管理线索", ["appearance", "jobs"], ["appearance", "hiddenLayer"], ["缺少隐藏层线索"], ["已有足够存在感线索"]),
    seed("问题：他是否想让别人注意到自己的身体优势？", "产生身体优势线索", ["appearance", "name"], ["appearance", "body"], ["缺少体型线索"], ["已有足够身体优势线索"]),
    seed("问题：他的脸部给人什么第一印象？", "产生脸部印象线索", ["appearance", "name"], ["appearance", "personality"], ["缺少第一印象线索"], ["已有足够脸部印象线索"]),
    seed("问题：他的眼神状态更稳定、游离、观察、疲惫、专注还是回避？", "产生眼神状态线索", ["appearance", "specialty"], ["appearance", "body"], ["缺少稳定外观线索"], ["已有足够眼神线索"]),
    seed("问题：他的发型是否受生活习惯影响？", "产生发型习惯线索", ["appearance", "outfit"], ["appearance", "habit"], ["缺少外观管理线索"], ["已有足够发型习惯线索"]),
    seed("问题：他的姿势是否来自日常动作？", "产生姿势来源线索", ["appearance", "specialty"], ["appearance", "routine"], ["缺少姿势线索"], ["已有足够姿势线索"])
  ],
  preference: [
    seed("问题：他偏好衣物整洁还是方便？", "产生衣物偏好线索", ["outfit", "appearance"], ["preference", "appearance"], ["缺少外观偏好线索"], ["已有足够衣物偏好线索"]),
    seed("问题：他偏好稳定结构还是自由活动？", "产生结构偏好线索", ["outfit"], ["preference", "routine"], ["缺少服装来源线索"], ["已有足够结构偏好线索"]),
    seed("问题：他是否在意衣物是否贴身？", "产生贴身偏好线索", ["outfit", "appearance"], ["preference", "body"], ["缺少外观偏好线索"], ["已有足够贴身偏好线索"]),
    seed("问题：他是否会把衣物穿得规整？", "产生规整度线索", ["outfit", "name"], ["preference", "identity"], ["缺少社会语感线索"], ["已有足够规整度线索"]),
    seed("问题：他是否愿意展示体型？", "产生体型展示线索", ["appearance", "outfit"], ["preference", "body"], ["缺少体型线索"], ["已有足够体型展示线索"]),
    seed("问题：他是否倾向隐藏私人痕迹？", "产生私人痕迹线索", ["outfit", "jobs"], ["preference", "hiddenLayer"], ["缺少隐藏层线索"], ["已有足够私人痕迹线索"]),
    seed("问题：他是否偏好明显装饰？", "产生装饰偏好线索", ["outfit", "name"], ["preference"], ["缺少饰品来源线索"], ["已有足够装饰偏好线索"]),
    seed("问题：他是否偏好低调细节？", "产生低调细节线索", ["outfit", "appearance"], ["preference", "personality"], ["缺少外观偏好线索"], ["已有足够低调细节线索"]),
    seed("问题：他是否会主动选择某种材质感？", "产生材质感线索", ["outfit", "appearance"], ["preference", "appearance"], ["缺少服装来源线索"], ["已有足够材质感线索"]),
    seed("问题：他是否会因为习惯长期保留某种穿法？", "产生长期穿法线索", ["outfit", "specialty"], ["preference", "habit"], ["缺少习惯穿法线索"], ["已有足够长期穿法线索"])
  ],
  hiddenLayer: [
    seed("问题：他是否有不对外公开的活动？", "产生非公开活动线索", ["jobs", "ability"], ["hiddenLayer"], ["缺少非公开活动线索"], ["已有足够非公开活动线索"]),
    seed("问题：这层活动是为了谋生、保护、研究、逃避、偿还、寻找、记录还是修复？", "产生隐藏动机线索", ["jobs", "specialty"], ["hiddenLayer", "memory"], ["缺少隐藏理由线索"], ["已有足够隐藏动机线索"]),
    seed("问题：他为什么不公开这层活动？", "产生隐藏理由线索", ["jobs"], ["hiddenLayer", "risk"], ["缺少隐藏理由线索"], ["已有足够隐藏理由线索"]),
    seed("问题：这层活动是否改变他的作息？", "产生隐藏作息线索", ["jobs", "appearance"], ["hiddenLayer", "routine"], ["缺少非公开活动线索"], ["已有足够隐藏作息线索"]),
    seed("问题：这层活动是否需要额外空间？", "产生隐藏空间线索", ["jobs", "outfit"], ["hiddenLayer", "place"], ["缺少隐藏空间线索"], ["已有足够隐藏空间线索"]),
    seed("问题：这层活动是否需要额外工具？", "产生隐藏工具线索", ["weapon", "specialty", "jobs"], ["hiddenLayer", "habit"], ["缺少生活转化线索"], ["已有足够隐藏工具线索"]),
    seed("问题：这层活动是否带来危险？", "产生隐藏危险线索", ["weapon", "jobs"], ["hiddenLayer", "risk"], ["缺少危险线索"], ["已有足够隐藏危险线索"]),
    seed("问题：这层活动是否让他的表身份变成伪装？", "产生表里冲突线索", ["jobs", "name"], ["hiddenLayer", "identity"], ["缺少表里职业线索"], ["已有足够表里冲突线索"]),
    seed("问题：他是否真的认同这层隐藏身份？", "产生隐藏认同线索", ["jobs", "name"], ["hiddenLayer", "personality"], ["缺少气质线索"], ["已有足够隐藏认同线索"]),
    seed("问题：如果没有隐藏层，是否应该明确标记为未发现？", "产生隐藏层降级线索", ["jobs"], ["hiddenLayer", "derivationCheck"], ["隐藏层线索不足"], ["已有足够隐藏层判断线索"])
  ],
  derivationCheck: [
    seed("问题：当前结论是否有至少两条独立线索支持？", "检查独立证据数量", ["name", "age", "appearance", "outfit", "weapon", "ability", "specialty", "jobs"], ["derivationCheck"], ["进入结论派生前"], ["已有足够独立线索"]),
    seed("问题：当前结论是否只是由单一标签推出？", "检查单标签风险", ["name", "age", "appearance", "outfit", "weapon", "ability", "specialty", "jobs"], ["derivationCheck"], ["存在低可信风险"], ["已确认多标签覆盖"]),
    seed("问题：当前结论是否缺少行为线索？", "检查行为线索缺口", ["outfit", "specialty", "jobs"], ["derivationCheck", "routine"], ["缺少行为线索"], ["已有足够行为线索"]),
    seed("问题：当前结论是否缺少空间线索？", "检查空间线索缺口", ["outfit", "appearance", "jobs"], ["derivationCheck", "place"], ["缺少空间线索"], ["已有足够空间线索"]),
    seed("问题：当前结论是否缺少私人动机？", "检查私人动机缺口", ["weapon", "ability", "jobs"], ["derivationCheck", "memory"], ["缺少私人动机线索"], ["已有足够私人动机线索"]),
    seed("问题：当前结论是否和某条线索冲突？", "检查冲突线索", ["name", "age", "appearance", "outfit", "weapon", "ability", "specialty", "jobs"], ["derivationCheck", "risk"], ["存在冲突风险"], ["无明显冲突"]),
    seed("问题：当前结论是否应该降级为无明确结果？", "检查降级必要性", ["weapon", "ability", "jobs"], ["derivationCheck"], ["证据不足"], ["已有足够证据"]),
    seed("问题：当前结论是否应该只作为应急物、经验、误认或未发现？", "检查过度派生风险", ["weapon", "ability", "jobs"], ["derivationCheck"], ["存在硬凑风险"], ["结论粒度已合适"]),
    seed("问题：当前结论是否过度具体？", "检查过度具体风险", ["appearance", "outfit", "weapon", "ability"], ["derivationCheck"], ["结论过度具体"], ["结论粒度已合适"]),
    seed("问题：当前结论是否需要更多追问而不是直接生成？", "检查追问需求", ["name", "age", "appearance", "outfit", "weapon", "ability", "specialty", "jobs"], ["derivationCheck"], ["证据覆盖不足"], ["可以进入结论派生"])
  ]
};

export const questionBank: Question[] = Object.entries(groupSeeds).flatMap(([group, seeds]) =>
  seeds.map((item, index) =>
    question(
      `${group}-${String(index + 1).padStart(3, "0")}`,
      item.text,
      group as QuestionGroup,
      item.purpose,
      groupPriority[group as QuestionGroup] - index,
      item.supportsConclusions,
      item.producesClueCategories,
      item.askWhen ?? [],
      item.skipWhen ?? []
    )
  )
);

function seed(
  text: string,
  purpose: string,
  supportsConclusions: ConclusionId[],
  producesClueCategories: Question["producesClueCategories"],
  askWhen: string[] = [],
  skipWhen: string[] = []
): QuestionSeed {
  return { text, purpose, supportsConclusions, producesClueCategories, askWhen, skipWhen };
}

function question(
  id: string,
  text: string,
  group: Question["group"],
  purpose: string,
  priority: number,
  supportsConclusions: Question["supportsConclusions"],
  producesClueCategories: Question["producesClueCategories"],
  askWhen: string[] = [],
  skipWhen: string[] = []
): Question {
  return {
    id,
    text,
    group,
    purpose,
    priority,
    supportsConclusions,
    producesClueCategories,
    askWhen,
    skipWhen
  };
}
