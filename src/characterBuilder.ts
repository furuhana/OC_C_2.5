import { extractClues } from "./clueExtractor";
import { deriveConclusions } from "./conclusionDeriver";
import { buildFinalPrompt, buildNegativePrompt, buildShortPrompt, buildSummary } from "./promptBuilder";
import { questionBank } from "./questionBank";
import { routeQuestions } from "./questionRouter";
import type { Character, Clue, QuestionAnswer } from "./types";

export type CharacterBuildInput = {
  id: string;
  createdAt: string;
  plannedAnswers: Record<string, QuestionAnswer>;
};

export function buildCharacterFromAnswers(input: CharacterBuildInput): Character {
  const routedClues: Clue[] = [];
  const routed = routeQuestions(questionBank, input.plannedAnswers, routedClues);
  const extractedClues = extractClues(routed.selectedAnswers, questionBank);
  const conclusions = deriveConclusions(extractedClues);

  return {
    id: input.id,
    summary: buildSummary(conclusions, extractedClues),
    conclusions,
    clues: extractedClues,
    finalPrompt: buildFinalPrompt(conclusions, extractedClues),
    negativePrompt: buildNegativePrompt(conclusions),
    shortPrompt: buildShortPrompt(conclusions, extractedClues),
    createdAt: input.createdAt,
    routingLog: routed.routingLog
  };
}

export function answersArrayToRecord(answers: QuestionAnswer[]): Record<string, QuestionAnswer> {
  return Object.fromEntries(answers.map((answer) => [answer.questionId, answer]));
}
