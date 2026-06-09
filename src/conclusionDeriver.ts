import { evaluateConclusion, getRequirement } from "./confidenceEvaluator";
import type { Clue, Conclusion, ConclusionId } from "./types";

const conclusionLabels: Record<ConclusionId, string> = {
  name: "姓名",
  age: "年龄",
  appearance: "样貌特征",
  outfit: "服装 / 饰品",
  weapon: "武器 / 应急物（有 / 无）",
  ability: "异能（有 / 无）",
  specialty: "特长",
  jobs: "表职业 / 里职业"
};

const conclusionOrder: ConclusionId[] = ["name", "age", "appearance", "outfit", "weapon", "ability", "specialty", "jobs"];

const evidencePriority: Record<ConclusionId, string[]> = {
  name: ["气质线索", "社会语感线索", "称呼来源线索", "名字来源线索", "他人称呼线索"],
  age: ["阶段线索", "身体状态线索", "经验感线索"],
  appearance: ["体型线索", "第一印象线索", "外观管理线索", "稳定外观线索", "身体状态线索"],
  outfit: ["公开身份线索", "主要空间线索", "重复动作线索", "外观偏好线索", "整洁度线索", "私人物品线索", "携带方式线索"],
  weapon: ["危险线索", "压力线索", "应对线索", "随身物线索", "应急物来源线索", "生活转化线索", "主要空间线索"],
  ability: ["异常存在线索", "异常来源线索", "异常影响线索", "异常稳定线索", "异常代价线索", "异常使用线索", "误认判断线索"],
  specialty: ["重复动作线索", "做事方式线索", "技能来源线索", "他人需求线索"],
  jobs: ["公开谋生线索", "公开身份线索", "非公开活动线索", "隐藏理由线索", "隐藏认同线索"]
};

export function deriveConclusions(clues: Clue[]): Conclusion[] {
  return conclusionOrder.map((id, index) => deriveConclusion(id, clues, index));
}

function deriveConclusion(id: ConclusionId, clues: Clue[], index: number): Conclusion {
  const requirement = getRequirement(id);
  const evidenceClues = pickEvidenceClues(id, clues, requirement.requiredTags);
  const evaluation = evaluateConclusion(evidenceClues, requirement);
  const value = evaluation.hasAnyEvidence ? buildConclusionValue(id, evidenceClues, evaluation.confidence) : requirement.fallbackValue;

  return {
    id,
    label: conclusionLabels[id],
    value,
    confidence: evaluation.confidence,
    evidenceClueIds: evidenceClues.map((clue) => clue.id),
    reasoning: buildReasoning(id, value, evidenceClues, evaluation),
    rejectedClues: buildRejectedClues(clues, evidenceClues, index),
    warnings: evaluation.warnings
  };
}

function buildConclusionValue(id: ConclusionId, evidenceClues: Clue[], confidence: Conclusion["confidence"]): string {
  const tagSet = new Set(evidenceClues.flatMap((clue) => clue.tags));

  switch (id) {
    case "name":
      if (tagSet.has("名字来源线索") || tagSet.has("称呼来源线索") || tagSet.has("他人称呼线索")) return "可确定称呼";
      if (tagSet.has("社会语感线索")) return "短名倾向";
      return "未定称呼";
    case "age":
      return tagSet.has("身体状态线索") || tagSet.has("经验感线索") ? "成年，带长期经验感" : "年龄未精确";
    case "appearance":
      return buildAppearanceValue(evidenceClues);
    case "outfit":
      return buildOutfitValue(evidenceClues);
    case "weapon":
      if (confidence === "low") return "无明确武器";
      return tagSet.has("危险线索") ? "无正式武器，轻应急物倾向" : "无明确武器；可能有随身整理物";
    case "ability":
      if (confidence === "low") return "无明确异能";
      return tagSet.has("异常影响线索") ? "异常感知倾向，异能未完全确认" : "异常经验存在，异能未确认";
    case "specialty":
      return buildSpecialtyValue(evidenceClues);
    case "jobs":
      return buildJobsValue(evidenceClues);
  }
}

function buildAppearanceValue(evidenceClues: Clue[]): string {
  const categories = new Set(evidenceClues.map((clue) => clue.category));
  const parts = ["克制安静的第一印象"];
  if (categories.has("body") || categories.has("appearance")) parts.unshift("有长期生活痕迹");
  if (categories.has("memory") || categories.has("preference")) parts.push("保留私人痕迹");
  return unique(parts).join("，");
}

function buildOutfitValue(evidenceClues: Clue[]): string {
  const categories = new Set(evidenceClues.map((clue) => clue.category));
  const parts = ["实用型日常装束"];
  if (categories.has("place")) parts.push("适应主要生活空间");
  if (categories.has("routine") || categories.has("habit")) parts.push("便于重复动作");
  if (categories.has("preference") || categories.has("memory")) parts.push("带低调收纳细节");
  return unique(parts).join("，");
}

function buildSpecialtyValue(evidenceClues: Clue[]): string {
  const categories = new Set(evidenceClues.map((clue) => clue.category));
  const parts = ["精细分类与重复操作"];
  if (categories.has("relationship")) parts.push("判断他人需求");
  if (categories.has("memory") || categories.has("habit")) parts.push("经验化处理");
  return unique(parts).join("，");
}

function buildJobsValue(evidenceClues: Clue[]): string {
  const hasHiddenLayer = evidenceClues.some((clue) => clue.category === "hiddenLayer");
  const hasPublicLife = evidenceClues.some((clue) => clue.category === "identity" || clue.category === "job" || clue.category === "life");
  const surface = hasPublicLife ? "公开接单者" : "表职业未精确";
  const hidden = hasHiddenLayer ? "隐秘委托处理者" : "无明确里职业 / 未发现";
  return `表：${surface} / 里：${hidden}`;
}

function buildReasoning(
  id: ConclusionId,
  value: string,
  evidenceClues: Clue[],
  evaluation: ReturnType<typeof evaluateConclusion>
): string[] {
  const categoryList = Array.from(new Set(evidenceClues.map((clue) => clue.category))).join("、") || "无";
  const base = `将 ${evidenceClues.length} 条线索归入 ${categoryList} 类，满足 ${evaluation.satisfiedTags.length} 个最低标签，派生为“${value}”。`;
  const gap = evaluation.missingTags.length > 0 ? `仍缺少：${evaluation.missingTags.join("、")}。` : "最低线索要求已覆盖。";
  const ready = evaluation.readyForConclusion ? "该结论已达到停止补问标准。" : "该结论未达到停止补问标准。";
  const guard = `${conclusionLabels[id]} 不直接复述答案，而是由相关 evidence、标签覆盖和可信度共同转译。`;
  return [base, gap, ready, guard];
}

function pickEvidenceClues(id: ConclusionId, clues: Clue[], requiredTags: string[]): Clue[] {
  const sortedClues = [...clues].sort((a, b) => clueScore(id, b) - clueScore(id, a));
  const picked: Clue[] = [];

  for (const tag of prioritizedTags(id, requiredTags)) {
    const match = sortedClues.find((clue) => clue.tags.includes(tag) && !picked.includes(clue));
    if (match) picked.push(match);
  }

  return picked.sort((a, b) => clueScore(id, b) - clueScore(id, a));
}

function prioritizedTags(id: ConclusionId, requiredTags: string[]): string[] {
  const priority = evidencePriority[id];
  return [...requiredTags].sort((a, b) => priorityIndex(priority, a) - priorityIndex(priority, b));
}

function clueScore(id: ConclusionId, clue: Clue): number {
  const priority = evidencePriority[id];
  const tagScore = Math.max(0, ...clue.tags.map((tag) => priority.length - priorityIndex(priority, tag)));
  const weightScore = clue.weight === "strong" ? 3 : clue.weight === "medium" ? 2 : 1;
  const categoryScore = categoryBonus(id, clue);
  return tagScore * 10 + weightScore + categoryScore;
}

function priorityIndex(priority: string[], tag: string): number {
  const index = priority.indexOf(tag);
  return index === -1 ? priority.length + 10 : index;
}

function categoryBonus(id: ConclusionId, clue: Clue): number {
  if (id === "weapon" && (clue.category === "risk" || clue.category === "memory")) return 5;
  if (id === "ability" && clue.category === "anomaly") return 5;
  if (id === "specialty" && (clue.category === "routine" || clue.category === "habit" || clue.category === "relationship")) return 5;
  if (id === "outfit" && (clue.category === "identity" || clue.category === "place" || clue.category === "routine" || clue.category === "memory")) return 5;
  if (id === "name" && (clue.category === "identity" || clue.category === "personality")) return 5;
  return 0;
}

function buildRejectedClues(clues: Clue[], evidenceClues: Clue[], index: number): Conclusion["rejectedClues"] {
  const rejected = clues.find((clue) => !evidenceClues.includes(clue));
  if (!rejected) return [];
  return [
    {
      clueId: rejected.id,
      text: rejected.text,
      reason: `未覆盖当前结论 ${letter(index)} 的最低线索要求，或相关性低于已采用线索。`
    }
  ];
}

function unique(items: string[]): string[] {
  return Array.from(new Set(items));
}

function letter(index: number): string {
  return String.fromCharCode(65 + index);
}
