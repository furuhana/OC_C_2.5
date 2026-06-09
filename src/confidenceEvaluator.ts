import type { Clue, ConclusionId, Confidence } from "./types";

export type ConclusionRequirement = {
  id: ConclusionId;
  requiredTags: string[];
  fallbackValue: string;
  insufficientWarning: string;
  minEvidenceCount: number;
  minStrongEvidenceCount: number;
};

export type ConclusionEvaluation = {
  confidence: Confidence;
  missingTags: string[];
  satisfiedTags: string[];
  warnings: string[];
  hasAnyEvidence: boolean;
  hasEnoughEvidence: boolean;
  readyForConclusion: boolean;
};

export const conclusionRequirements: ConclusionRequirement[] = [
  requirement("name", ["气质线索", "阶段线索", "社会语感线索"], "证据不足", "姓名线索不足。", 3, 2),
  requirement("age", ["阶段线索", "身体状态线索", "经验感线索"], "证据不足", "年龄线索不足。", 3, 2),
  requirement("appearance", ["体型线索", "第一印象线索", "外观管理线索", "稳定外观线索"], "证据不足", "样貌线索不足。", 4, 2),
  requirement("outfit", ["公开身份线索", "主要空间线索", "重复动作线索", "外观偏好线索"], "证据不足", "服装和饰品线索不足。", 4, 2),
  requirement("weapon", ["危险线索", "应对线索", "生活转化线索"], "无明确武器", "武器或应急物线索不足。", 3, 1),
  requirement("ability", ["异常存在线索", "异常来源线索", "异常影响线索"], "无明确异能", "异能线索不足。", 3, 1),
  requirement("specialty", ["重复动作线索", "他人需求线索", "做事方式线索", "技能来源线索"], "证据不足", "特长线索不足。", 4, 2),
  requirement("jobs", ["公开谋生线索", "非公开活动线索", "隐藏理由线索"], "无明确里职业", "表职业或里职业线索不足。", 3, 2)
];

export function evaluateConclusion(clues: Clue[], requirementItem: ConclusionRequirement): ConclusionEvaluation {
  const satisfiedTags = getSatisfiedTags(clues, requirementItem.requiredTags);
  const missingTags = requirementItem.requiredTags.filter((tag) => !satisfiedTags.includes(tag));
  const strongCount = clues.filter((clue) => clue.weight === "strong").length;
  const hasAnyEvidence = clues.length > 0;
  const hasEnoughEvidence = missingTags.length === 0;
  const warnings = buildWarnings(requirementItem, clues, missingTags, strongCount);
  const domainWarnings = buildDomainWarnings(requirementItem, clues);
  const allWarnings = [...warnings, ...domainWarnings];
  const readyForConclusion = hasEnoughEvidence && allWarnings.length === 0;
  const confidence = capConfidence(
    requirementItem,
    clues,
    getConfidence(requirementItem, clues, satisfiedTags.length, missingTags.length, strongCount)
  );

  return {
    confidence,
    missingTags,
    satisfiedTags,
    warnings: allWarnings,
    hasAnyEvidence,
    hasEnoughEvidence,
    readyForConclusion
  };
}

export function evaluateConfidence(clues: Clue[], requiredTags: string[]): Confidence {
  const syntheticRequirement = requirement("name", requiredTags, "证据不足", "线索不足。", requiredTags.length, 2);
  return evaluateConclusion(clues, syntheticRequirement).confidence;
}

export function getMissingTags(clues: Clue[], requiredTags: string[]): string[] {
  return requiredTags.filter((tag) => !clues.some((clue) => clue.tags.includes(tag)));
}

export function getRequirement(id: ConclusionId): ConclusionRequirement {
  return conclusionRequirements.find((item) => item.id === id)!;
}

export function hasAnyEvidence(clues: Clue[], conclusionId: ConclusionId): boolean {
  return pickRequirementClues(clues, conclusionId).length > 0;
}

export function hasEnoughEvidence(clues: Clue[], conclusionId: ConclusionId): boolean {
  const requirementItem = getRequirement(conclusionId);
  return evaluateConclusion(pickRequirementClues(clues, conclusionId), requirementItem).hasEnoughEvidence;
}

export function isReadyForConclusion(clues: Clue[], conclusionId: ConclusionId): boolean {
  const requirementItem = getRequirement(conclusionId);
  return evaluateConclusion(pickRequirementClues(clues, conclusionId), requirementItem).readyForConclusion;
}

export function hasEnoughStrongEvidence(clues: Clue[], conclusionId: ConclusionId): boolean {
  return isReadyForConclusion(clues, conclusionId);
}

export function pickRequirementClues(clues: Clue[], conclusionId: ConclusionId): Clue[] {
  const requirementItem = getRequirement(conclusionId);
  const picked: Clue[] = [];
  for (const tag of requirementItem.requiredTags) {
    const match = clues.find((clue) => clue.tags.includes(tag) && !picked.includes(clue));
    if (match) picked.push(match);
  }
  return picked;
}

function requirement(
  id: ConclusionId,
  requiredTags: string[],
  fallbackValue: string,
  insufficientWarning: string,
  minEvidenceCount: number,
  minStrongEvidenceCount: number
): ConclusionRequirement {
  return { id, requiredTags, fallbackValue, insufficientWarning, minEvidenceCount, minStrongEvidenceCount };
}

function getSatisfiedTags(clues: Clue[], requiredTags: string[]): string[] {
  return requiredTags.filter((tag) => clues.some((clue) => clue.tags.includes(tag)));
}

function getConfidence(
  requirementItem: ConclusionRequirement,
  clues: Clue[],
  coveredCount: number,
  missingCount: number,
  strongCount: number
): Confidence {
  if (missingCount === 0 && clues.length >= requirementItem.minEvidenceCount && strongCount >= requirementItem.minStrongEvidenceCount) {
    return "high";
  }
  if (coveredCount >= Math.max(1, requirementItem.requiredTags.length - 1) && clues.length >= 1) {
    return "medium";
  }
  return "low";
}

function buildWarnings(
  requirementItem: ConclusionRequirement,
  clues: Clue[],
  missingTags: string[],
  strongCount: number
): string[] {
  const warnings: string[] = [];
  if (missingTags.length > 0) warnings.push(`${requirementItem.insufficientWarning}缺少：${missingTags.join("、")}。`);
  if (clues.length > 0 && clues.length < requirementItem.minEvidenceCount) warnings.push("证据数量不足，不能停止追问。");
  if (clues.length > 0 && strongCount < requirementItem.minStrongEvidenceCount) warnings.push("强线索数量不足，不能停止追问。");
  return warnings;
}

function buildDomainWarnings(requirementItem: ConclusionRequirement, clues: Clue[]): string[] {
  const tags = new Set(clues.flatMap((clue) => clue.tags));
  if (requirementItem.id === "ability" && !hasAnyTag(tags, ["异常代价线索", "异常使用线索", "误认判断线索"])) {
    return ["异常只证明经验或感知，缺少主动使用、代价或误认判断，不能确认为高可信异能。"];
  }
  if (requirementItem.id === "weapon" && !hasAnyTag(tags, ["实际使用线索", "应急物来源线索"])) {
    return ["随身物和应对方式存在，但缺少实际使用场景，不能升级为高可信武器或应急物。"];
  }
  return [];
}

function capConfidence(requirementItem: ConclusionRequirement, clues: Clue[], confidence: Confidence): Confidence {
  if (confidence !== "high") return confidence;
  const tags = new Set(clues.flatMap((clue) => clue.tags));
  if (requirementItem.id === "ability" && !hasAnyTag(tags, ["异常代价线索", "异常使用线索", "误认判断线索"])) return "medium";
  if (requirementItem.id === "weapon" && !hasAnyTag(tags, ["实际使用线索", "应急物来源线索"])) return "medium";
  return confidence;
}

function hasAnyTag(tags: Set<string>, candidates: string[]): boolean {
  return candidates.some((tag) => tags.has(tag));
}
