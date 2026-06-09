import type { Character, ConclusionId, TraceResult } from "./types";

export function resolveTrace(character: Character, conclusionId: ConclusionId): TraceResult | null {
  const conclusion = character.conclusions.find((item) => item.id === conclusionId);
  if (!conclusion) return null;

  const supportingClues = conclusion.evidenceClueIds
    .map((id) => character.clues.find((clue) => clue.id === id))
    .filter((clue): clue is NonNullable<typeof clue> => Boolean(clue));

  const missingClueIds = conclusion.evidenceClueIds.filter(
    (id) => !supportingClues.some((clue) => clue.id === id)
  );
  const warnings = [...conclusion.warnings];

  if (missingClueIds.length > 0) {
    warnings.push(`证据链缺少线索：${missingClueIds.join("、")}。`);
  }

  if (conclusion.evidenceClueIds.length === 0) {
    warnings.push("当前结论没有 evidenceClueIds，必须保持低可信或警告状态。");
  }

  return {
    conclusion,
    supportingClues,
    reasoning: conclusion.reasoning,
    rejectedClues: conclusion.rejectedClues,
    warnings,
    confidence: conclusion.confidence
  };
}
