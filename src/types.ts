export type Confidence = "high" | "medium" | "low" | "conflict";

export type ConclusionId =
  | "name"
  | "age"
  | "appearance"
  | "outfit"
  | "weapon"
  | "ability"
  | "specialty"
  | "jobs";

export type QuestionGroup =
  | "identity"
  | "livelihood"
  | "place"
  | "routine"
  | "habit"
  | "memory"
  | "relationship"
  | "risk"
  | "combat"
  | "anomaly"
  | "appearance"
  | "preference"
  | "hiddenLayer"
  | "derivationCheck";

export type ClueCategory =
  | "life"
  | "job"
  | "place"
  | "habit"
  | "memory"
  | "relationship"
  | "risk"
  | "interest"
  | "body"
  | "personality"
  | "identity"
  | "routine"
  | "anomaly"
  | "appearance"
  | "preference"
  | "hiddenLayer"
  | "combat"
  | "derivationCheck";

export type Question = {
  id: string;
  text: string;
  group: QuestionGroup;
  purpose: string;
  priority: number;
  supportsConclusions: ConclusionId[];
  askWhen?: string[];
  skipWhen?: string[];
  producesClueCategories: ClueCategory[];
};

export type QuestionAnswer = {
  questionId: string;
  answer: string;
  clueOutputs?: {
    text: string;
    category: ClueCategory;
    weight: "strong" | "medium" | "weak";
    tags: string[];
  }[];
  jumpToGroups?: QuestionGroup[];
};

export type RoutingLog = {
  askedQuestionIds: string[];
  skippedQuestionIds: string[];
  skipReasons: Record<string, string>;
  jumpReasons: string[];
  stopReasons: string[];
};

export type Clue = {
  id: string;
  text: string;
  sourceQuestion: string;
  category: ClueCategory;
  weight: "strong" | "medium" | "weak";
  tags: string[];
};

export type Conclusion = {
  id: ConclusionId;
  label: string;
  value: string;
  confidence: Confidence;
  evidenceClueIds: string[];
  reasoning: string[];
  rejectedClues: {
    clueId?: string;
    text: string;
    reason: string;
  }[];
  warnings: string[];
};

export type Character = {
  id: string;
  summary: string;
  conclusions: Conclusion[];
  clues: Clue[];
  finalPrompt: string;
  negativePrompt: string;
  shortPrompt: string;
  createdAt: string;
  routingLog: RoutingLog;
};

export type TraceResult = {
  conclusion: Conclusion;
  supportingClues: Clue[];
  reasoning: string[];
  rejectedClues: Conclusion["rejectedClues"];
  warnings: string[];
  confidence: Confidence;
};
