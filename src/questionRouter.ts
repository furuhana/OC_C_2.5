import { getRequirement, isReadyForConclusion, pickRequirementClues, evaluateConclusion } from "./confidenceEvaluator";
import type { Clue, ConclusionId, Question, QuestionAnswer, QuestionGroup, RoutingLog } from "./types";

type RouteResult = {
  selectedAnswers: QuestionAnswer[];
  routingLog: RoutingLog;
};

const seedQuestionIds = ["identity-001", "place-001", "routine-001", "memory-001", "risk-001"];
const coreConclusionIds: ConclusionId[] = ["name", "age", "appearance", "outfit", "weapon", "ability", "specialty", "jobs"];

const groupFollowupTargets: Partial<Record<QuestionGroup, ConclusionId[]>> = {
  relationship: ["specialty"],
  anomaly: ["ability"],
  risk: ["weapon"],
  memory: ["weapon", "ability", "jobs"],
  appearance: ["appearance"],
  hiddenLayer: ["jobs"],
  place: ["outfit", "jobs"],
  routine: ["specialty", "outfit"],
  preference: ["outfit"],
  derivationCheck: coreConclusionIds
};

export function routeQuestions(
  questions: Question[],
  plannedAnswers: Record<string, QuestionAnswer>,
  clues: Clue[]
): RouteResult {
  const selectedAnswers: QuestionAnswer[] = [];
  const routingLog: RoutingLog = {
    askedQuestionIds: [],
    skippedQuestionIds: [],
    skipReasons: {},
    jumpReasons: [],
    stopReasons: []
  };

  const pendingGroups: QuestionGroup[] = [];
  const protectedGroups = new Map<QuestionGroup, number>();
  const orderedQuestions = [...questions].sort((a, b) => b.priority - a.priority);

  for (const question of orderedQuestions) {
    if (shouldStop(clues, routingLog)) break;

    const isSeed = seedQuestionIds.includes(question.id);
    const isJumpTarget = pendingGroups.includes(question.group);
    if (!isSeed && !isJumpTarget) continue;

    const isProtectedFollowup = (protectedGroups.get(question.group) ?? 0) > 0 && groupNeedsFollowup(question.group, clues);
    const skipReason = getSkipReason(question, clues, routingLog, isProtectedFollowup);
    if (skipReason) {
      routingLog.skippedQuestionIds.push(question.id);
      routingLog.skipReasons[question.id] = skipReason;
      continue;
    }

    const answer = plannedAnswers[question.id];
    if (!answer) {
      routingLog.skippedQuestionIds.push(question.id);
      routingLog.skipReasons[question.id] = "没有抽象回答占位。";
      continue;
    }

    selectedAnswers.push(answer);
    routingLog.askedQuestionIds.push(question.id);

    for (const output of answer.clueOutputs ?? []) {
      clues.push({
        id: `route-clue-${clues.length + 1}`,
        text: output.text,
        sourceQuestion: question.text,
        category: output.category,
        weight: output.weight,
        tags: output.tags
      });
    }

    if (isProtectedFollowup) {
      protectedGroups.set(question.group, Math.max(0, (protectedGroups.get(question.group) ?? 0) - 1));
    }

    if (answer.jumpToGroups?.length) {
      for (const group of answer.jumpToGroups) {
        if (!pendingGroups.includes(group)) pendingGroups.push(group);
        if (groupNeedsFollowup(group, clues)) protectedGroups.set(group, Math.max(protectedGroups.get(group) ?? 0, 1));
      }
      routingLog.jumpReasons.push(`${question.id} -> ${answer.jumpToGroups.join(", ")}`);
    }
  }

  if (routingLog.stopReasons.length === 0) {
    routingLog.stopReasons.push("候选问题遍历完成，进入结论派生。");
  }

  return { selectedAnswers, routingLog };
}

function getSkipReason(
  question: Question,
  clues: Clue[],
  routingLog: RoutingLog,
  isProtectedFollowup: boolean
): string | null {
  if (routingLog.askedQuestionIds.includes(question.id) || routingLog.skippedQuestionIds.includes(question.id)) {
    return "问题已经处理。";
  }

  if (question.skipWhen?.some((rule) => rule.includes("模板化"))) return "问题可能导致模板化结论。";

  const readyAlready = question.supportsConclusions.every((id) => isReadyForConclusion(clues, id));
  if (readyAlready) return "相关结论已达到 readyForConclusion。";

  if (!isProtectedFollowup) {
    const hasSomeEvidenceButNotReady = question.supportsConclusions.some((id) => hasEvidenceButNeedsFollowup(clues, id));
    if (hasSomeEvidenceButNotReady) return null;
  }

  if (isProtectedFollowup) return null;

  return null;
}

function shouldStop(clues: Clue[], routingLog: RoutingLog): boolean {
  const readyCount = coreConclusionIds.filter((id) => isReadyForConclusion(clues, id)).length;
  if (routingLog.askedQuestionIds.length >= 8 && readyCount >= 6 && !hasCriticalFollowupNeed(clues)) {
    routingLog.stopReasons.push("大部分核心结论已达到 readyForConclusion，进入结论派生。");
    return true;
  }
  return false;
}

function groupNeedsFollowup(group: QuestionGroup, clues: Clue[]): boolean {
  const targets = groupFollowupTargets[group] ?? [];
  return targets.some((id) => !isReadyForConclusion(clues, id));
}

function hasCriticalFollowupNeed(clues: Clue[]): boolean {
  return ["weapon", "ability", "specialty", "jobs", "outfit"].some((id) => hasEvidenceButNeedsFollowup(clues, id as ConclusionId));
}

function hasEvidenceButNeedsFollowup(clues: Clue[], conclusionId: ConclusionId): boolean {
  const requirement = getRequirement(conclusionId);
  const evidenceClues = pickRequirementClues(clues, conclusionId);
  const evaluation = evaluateConclusion(evidenceClues, requirement);
  return evaluation.hasAnyEvidence && !evaluation.readyForConclusion;
}
