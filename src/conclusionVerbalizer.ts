import type { Character, Clue, Conclusion } from "./types";

export type VerbalizedConclusion = {
  displayValue: string;
  stableDescription: string;
  tentativeDescription?: string;
  visualUse: "core" | "subtle" | "exclude";
  promptPhrase?: string;
  caution?: string;
};

export function verbalizeConclusion(
  character: Character | null,
  conclusion: Conclusion,
  supportingClues: Clue[]
): VerbalizedConclusion {
  const hasWarnings = conclusion.warnings.length > 0;
  const hasEvidence = supportingClues.length > 0;

  if (conclusion.confidence === "low" || conclusion.confidence === "conflict" || !hasEvidence) {
    return {
      displayValue: conclusion.value,
      stableDescription: "证据不足，暂不用于视觉表达。",
      visualUse: "exclude",
      caution: "低可信或冲突结论不会进入提示词。"
    };
  }

  switch (conclusion.id) {
    case "name":
      return {
        displayValue: hasWarnings ? "使用短名或化名的倾向（真实称呼未定）" : conclusion.value,
        stableDescription: "存在社会称呼或身份呈现线索。",
        tentativeDescription: hasWarnings ? "缺少真实称呼来源，不能生成具体姓名。" : undefined,
        visualUse: "exclude",
        caution: "姓名不进入生图提示词，避免把倾向写成确定姓名。"
      };
    case "age":
      return {
        displayValue: hasWarnings ? "成年，带长期经验感（不指定具体年龄）" : conclusion.value,
        stableDescription: "身体状态和经验感支持成年印象。",
        tentativeDescription: hasWarnings ? "缺少明确年龄范围，不能写具体年龄数字。" : undefined,
        visualUse: "exclude",
        caution: "年龄数字不进入生图提示词。"
      };
    case "appearance":
      return {
        displayValue: conclusion.value,
        stableDescription: conclusion.value,
        visualUse: hasWarnings ? "subtle" : "core",
        promptPhrase: conclusion.value
      };
    case "outfit":
      return {
        displayValue: conclusion.value,
        stableDescription: conclusion.value,
        visualUse: hasWarnings ? "subtle" : "core",
        promptPhrase: conclusion.value
      };
    case "weapon":
      return {
        displayValue: hasWarnings ? "无正式武器，随身应急小物倾向" : conclusion.value,
        stableDescription: "没有足够证据支持正式武器。",
        tentativeDescription: "有随身物和应对方式线索，可作为非武器化携带细节。",
        visualUse: "subtle",
        promptPhrase: "非武器化的随身实用小物，低调携带",
        caution: "只能作为弱视觉暗示，不能画成确定武器。"
      };
    case "ability":
      return {
        displayValue: hasWarnings ? "有异常感知倾向，异能未完全确认" : conclusion.value,
        stableDescription: "存在异常经验或感知线索。",
        tentativeDescription: "缺少主动使用、代价或误认判断，不能表现为确定异能。",
        visualUse: "subtle",
        promptPhrase: "细微异常感知氛围，克制的环境暗示",
        caution: "只能作为氛围暗示，不能写成确定异能或大型效果。"
      };
    case "specialty":
      return {
        displayValue: conclusion.value,
        stableDescription: conclusion.value,
        visualUse: hasWarnings ? "subtle" : "core",
        promptPhrase: "专注的手部动作，精细整理姿势"
      };
    case "jobs":
      return {
        displayValue: conclusion.value,
        stableDescription: conclusion.value,
        visualUse: hasWarnings ? "subtle" : "core",
        promptPhrase: "公开身份与隐秘活动并存的克制气质"
      };
  }
}

export function verbalizeCharacter(character: Character): VerbalizedConclusion[] {
  return character.conclusions.map((conclusion) =>
    verbalizeConclusion(character, conclusion, getSupportingClues(character.clues, conclusion))
  );
}

export function getSupportingClues(clues: Clue[], conclusion: Conclusion): Clue[] {
  return conclusion.evidenceClueIds
    .map((id) => clues.find((clue) => clue.id === id))
    .filter((clue): clue is Clue => Boolean(clue));
}
