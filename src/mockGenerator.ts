import { buildCharacterFromAnswers } from "./characterBuilder";
import type { Character, QuestionAnswer } from "./types";

type ClueOutput = NonNullable<QuestionAnswer["clueOutputs"]>[number];

type MockSeed = {
  id: string;
  createdAt: string;
  plannedAnswers: Record<string, QuestionAnswer>;
};

const seeds: MockSeed[] = [
  {
    id: "abstract-character-a",
    createdAt: "2026-06-08T14:30:00.000Z",
    plannedAnswers: {
      "identity-001": answer("identity-001", "回答 A", [
        clueOutput("线索 A1", "identity", "strong", ["公开身份线索", "社会语感线索", "气质线索"]),
        clueOutput("线索 A2", "body", "medium", ["阶段线索"])
      ]),
      "place-001": answer("place-001", "回答 B", [
        clueOutput("线索 B1", "place", "strong", ["主要空间线索", "生活转化线索"]),
        clueOutput("线索 B2", "preference", "medium", ["外观偏好线索"])
      ]),
      "routine-001": answer("routine-001", "回答 C", [
        clueOutput("线索 C1", "routine", "strong", ["重复动作线索", "做事方式线索"]),
        clueOutput("线索 C2", "habit", "medium", ["经验感线索"])
      ], ["relationship"]),
      "memory-001": answer("memory-001", "回答 D", [
        clueOutput("线索 D1", "memory", "medium", ["技能来源线索"]),
        clueOutput("线索 D2", "preference", "weak", ["外观管理线索"])
      ]),
      "risk-001": answer("risk-001", "回答 E", [
        clueOutput("线索 E1", "risk", "weak", ["危险线索"])
      ], ["risk"]),
      "relationship-001": answer("relationship-001", "回答 F", [
        clueOutput("线索 F1", "relationship", "medium", ["他人需求线索"])
      ])
    }
  },
  {
    id: "abstract-character-b",
    createdAt: "2026-06-08T15:15:00.000Z",
    plannedAnswers: {
      "identity-001": answer("identity-001", "回答 G", [
        clueOutput("线索 G1", "identity", "medium", ["公开身份线索", "社会语感线索"])
      ]),
      "place-001": answer("place-001", "回答 H", [
        clueOutput("线索 H1", "place", "medium", ["主要空间线索"])
      ]),
      "routine-001": answer("routine-001", "回答 I", [
        clueOutput("线索 I1", "routine", "medium", ["重复动作线索"])
      ]),
      "memory-001": answer("memory-001", "回答 J", [
        clueOutput("线索 J1", "memory", "weak", ["技能来源线索"])
      ]),
      "risk-001": answer("risk-001", "回答 K", [
        clueOutput("线索 K1", "risk", "weak", ["危险线索"])
      ])
    }
  }
];

export function generateMockCharacters(): Character[] {
  return seeds.map((seed) => buildCharacterFromAnswers(seed));
}

function answer(
  questionId: string,
  answerText: string,
  clueOutputs: ClueOutput[],
  jumpToGroups: QuestionAnswer["jumpToGroups"] = []
): QuestionAnswer {
  return { questionId, answer: answerText, clueOutputs, jumpToGroups };
}

function clueOutput(
  text: string,
  category: ClueOutput["category"],
  weight: ClueOutput["weight"],
  tags: string[]
): ClueOutput {
  return { text, category, weight, tags };
}
