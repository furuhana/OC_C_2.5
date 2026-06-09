import { verbalizeConclusion } from "./conclusionVerbalizer";
import type { Character, Clue, Conclusion, ConclusionId } from "./types";

const finalPromptConclusionIds: ConclusionId[] = ["appearance", "outfit", "jobs", "specialty", "weapon", "ability"];
const shortPromptConclusionIds: ConclusionId[] = ["jobs", "specialty", "weapon", "ability"];

export function buildFinalPrompt(conclusions: Conclusion[], clues: Clue[] = []): string {
  const phrases = finalPromptConclusionIds
    .map((id) => conclusions.find((conclusion) => conclusion.id === id))
    .filter((conclusion): conclusion is Conclusion => Boolean(conclusion))
    .map((conclusion) => verbalizeConclusion(null, conclusion, getSupportingClues(clues, conclusion)))
    .filter((verbalized) => verbalized.visualUse !== "exclude")
    .map((verbalized) => verbalized.promptPhrase)
    .filter((phrase): phrase is string => Boolean(phrase));

  return phrases.length > 0 ? unique(phrases).join("；") : "最终提示词占位";
}

export function buildNegativePrompt(conclusions: Conclusion[]): string {
  const excludedLabels = conclusions
    .filter((conclusion) => conclusion.confidence === "low" || conclusion.confidence === "conflict")
    .map((conclusion) => conclusion.label);

  return excludedLabels.length > 0 ? `避免加入缺少证据的内容：${excludedLabels.join("、")}` : "避免项占位";
}

export function buildShortPrompt(conclusions: Conclusion[], clues: Clue[] = []): string {
  const phrases = shortPromptConclusionIds
    .map((id) => conclusions.find((conclusion) => conclusion.id === id))
    .filter((conclusion): conclusion is Conclusion => Boolean(conclusion))
    .map((conclusion) => verbalizeConclusion(null, conclusion, getSupportingClues(clues, conclusion)))
    .filter((verbalized) => verbalized.visualUse !== "exclude")
    .map((verbalized) => verbalized.promptPhrase ?? verbalized.displayValue)
    .filter((phrase): phrase is string => Boolean(phrase));

  return phrases.length > 0 ? unique(phrases).join("，") : "结论占位";
}

export function buildSummary(conclusions: Conclusion[], clues: Clue[] = []): string {
  return buildShortPrompt(conclusions, clues);
}

export function promptsAreGenerated(character: Pick<Character, "finalPrompt" | "negativePrompt" | "shortPrompt">): boolean {
  return Boolean(character.finalPrompt && character.negativePrompt && character.shortPrompt);
}

function getSupportingClues(clues: Clue[], conclusion: Conclusion): Clue[] {
  return conclusion.evidenceClueIds
    .map((id) => clues.find((clue) => clue.id === id))
    .filter((clue): clue is Clue => Boolean(clue));
}

function unique(items: string[]): string[] {
  return Array.from(new Set(items));
}
