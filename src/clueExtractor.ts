import type { Clue, Question, QuestionAnswer } from "./types";

export function extractClues(answers: QuestionAnswer[], questions: Question[]): Clue[] {
  return answers.flatMap((answer, answerIndex) => {
    const question = questions.find((item) => item.id === answer.questionId);
    const sourceQuestion = question?.text ?? "来源问题占位";

    return (answer.clueOutputs ?? []).map((output, outputIndex): Clue => ({
      id: `clue-${answerIndex + 1}-${outputIndex + 1}`,
      text: output.text,
      sourceQuestion,
      category: output.category,
      weight: output.weight,
      tags: output.tags
    }));
  });
}
