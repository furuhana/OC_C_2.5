import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const outDir = resolve(root, "work", "structure-test-dist");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

execFileSync(
  process.execPath,
  [
    resolve(root, "node_modules", "typescript", "lib", "tsc.js"),
    "--ignoreConfig",
    "--target",
    "ES2020",
    "--module",
    "commonjs",
    "--moduleResolution",
    "node",
    "--ignoreDeprecations",
    "6.0",
    "--esModuleInterop",
    "--skipLibCheck",
    "--strict",
    "--outDir",
    outDir,
    resolve(root, "src", "mockGenerator.ts"),
    resolve(root, "src", "characterBuilder.ts"),
    resolve(root, "src", "questionBank.ts"),
    resolve(root, "src", "questionRouter.ts"),
    resolve(root, "src", "clueExtractor.ts"),
    resolve(root, "src", "conclusionDeriver.ts"),
    resolve(root, "src", "confidenceEvaluator.ts"),
    resolve(root, "src", "promptBuilder.ts"),
    resolve(root, "src", "conclusionVerbalizer.ts"),
    resolve(root, "src", "traceResolver.ts")
  ],
  { stdio: "pipe" }
);

const require = createRequire(import.meta.url);
const { questionBank } = require(resolve(outDir, "questionBank.js"));
const { generateMockCharacters } = require(resolve(outDir, "mockGenerator.js"));
const { buildFinalPrompt, buildShortPrompt } = require(resolve(outDir, "promptBuilder.js"));
const { resolveTrace } = require(resolve(outDir, "traceResolver.js"));

const expectedGroups = [
  "identity",
  "place",
  "routine",
  "habit",
  "memory",
  "relationship",
  "risk",
  "anomaly",
  "appearance",
  "preference",
  "hiddenLayer",
  "derivationCheck"
];
const groupIdPattern = new RegExp(`^(${expectedGroups.join("|")})-\\d{3}$`);
const groupCounts = new Map();
for (const question of questionBank) {
  groupCounts.set(question.group, (groupCounts.get(question.group) ?? 0) + 1);
}

assert(questionBank.length >= 120, "questionBank should contain at least 120 questions");
assert(setEquals(new Set(questionBank.map((question) => question.group)), new Set(expectedGroups)), "questionBank should use 12 target groups");
for (const group of expectedGroups) {
  assert((groupCounts.get(group) ?? 0) >= 10, `${group} should contain at least 10 questions`);
}
assert(questionBank.every((question) => groupIdPattern.test(question.id)), "question ids should use group-001 format");
assert(questionBank.every((question) => question.text.startsWith("问题：")), "question text should stay abstract");

const characters = generateMockCharacters();
assert(characters.length >= 1, "mock generator should produce characters");

const first = characters[0];
assert(Array.isArray(first.clues) && first.clues.length > 0, "abstract answers should generate clues");
assert(first.clues.some((clue) => clue.text.startsWith("线索 A")), "问题 A / 回答 A should generate 线索 A");
assert(first.clues.every((clue) => clue.id && clue.text && clue.sourceQuestion && clue.category && clue.weight), "clues should include required fields");

assert(first.conclusions.length === 8, "conclusionDeriver should produce 8 conclusions");
assert(first.conclusions.every((conclusion) => Array.isArray(conclusion.evidenceClueIds)), "each conclusion should have evidenceClueIds field");

const nameConclusion = first.conclusions.find((conclusion) => conclusion.id === "name");
assert(Boolean(nameConclusion), "name conclusion should exist");
assert(nameConclusion.evidenceClueIds.length > 0, "线索 A should support 结论 A");

const lowConclusion = first.conclusions.find(
  (conclusion) => conclusion.confidence === "low" && conclusion.warnings.length > 0
);
assert(Boolean(lowConclusion), "insufficient evidence should produce low confidence and warnings");

const nameTrace = resolveTrace(first, "name");
assert(nameTrace && nameTrace.supportingClues.length > 0, "traceResolver should resolve evidenceClueIds");

const lowTrace = resolveTrace(first, lowConclusion.id);
assert(lowTrace && lowTrace.warnings.length > 0, "traceResolver should expose warnings for insufficient evidence");

const mediumAbility = {
  id: "ability",
  label: "异能（有 / 无）",
  value: "异常感知倾向，异能未完全确认",
  confidence: "medium",
  evidenceClueIds: ["ability-clue"],
  reasoning: [],
  rejectedClues: [],
  warnings: ["不能确认为高可信异能。"]
};
const mediumWeapon = {
  id: "weapon",
  label: "武器 / 应急物（有 / 无）",
  value: "无正式武器，轻应急物倾向",
  confidence: "medium",
  evidenceClueIds: ["weapon-clue"],
  reasoning: [],
  rejectedClues: [],
  warnings: ["不能升级为高可信武器或应急物。"]
};
const mediumName = {
  id: "name",
  label: "姓名",
  value: "短名倾向",
  confidence: "medium",
  evidenceClueIds: ["name-clue"],
  reasoning: [],
  rejectedClues: [],
  warnings: ["缺少真实称呼来源。"]
};
const mediumAge = {
  id: "age",
  label: "年龄",
  value: "成年，带长期经验感",
  confidence: "medium",
  evidenceClueIds: ["age-clue"],
  reasoning: [],
  rejectedClues: [],
  warnings: ["缺少明确年龄范围。"]
};
const highAppearance = {
  id: "appearance",
  label: "样貌特征",
  value: "稳定外观 A",
  confidence: "high",
  evidenceClueIds: ["appearance-clue"],
  reasoning: [],
  rejectedClues: [],
  warnings: []
};
const highOutfit = {
  id: "outfit",
  label: "服装 / 饰品",
  value: "稳定服装 A",
  confidence: "high",
  evidenceClueIds: ["outfit-clue"],
  reasoning: [],
  rejectedClues: [],
  warnings: []
};
const highJobs = {
  id: "jobs",
  label: "表职业 / 里职业",
  value: "稳定身份 A",
  confidence: "high",
  evidenceClueIds: ["jobs-clue"],
  reasoning: [],
  rejectedClues: [],
  warnings: []
};
const highSpecialty = {
  id: "specialty",
  label: "特长",
  value: "稳定特长 A",
  confidence: "high",
  evidenceClueIds: ["specialty-clue"],
  reasoning: [],
  rejectedClues: [],
  warnings: []
};
const promptConclusions = [mediumName, mediumAge, highAppearance, highOutfit, mediumWeapon, mediumAbility, highSpecialty, highJobs];
const promptClues = [
  { id: "ability-clue", text: "线索 ability", sourceQuestion: "来源问题 ability", category: "anomaly", weight: "strong", tags: ["异常存在线索"] },
  { id: "weapon-clue", text: "线索 weapon", sourceQuestion: "来源问题 weapon", category: "risk", weight: "strong", tags: ["应对线索"] },
  { id: "name-clue", text: "线索 name", sourceQuestion: "来源问题 name", category: "identity", weight: "strong", tags: ["社会语感线索"] },
  { id: "age-clue", text: "线索 age", sourceQuestion: "来源问题 age", category: "body", weight: "strong", tags: ["身体状态线索"] },
  { id: "appearance-clue", text: "线索 appearance", sourceQuestion: "来源问题 appearance", category: "appearance", weight: "strong", tags: ["稳定外观线索"] },
  { id: "outfit-clue", text: "线索 outfit", sourceQuestion: "来源问题 outfit", category: "place", weight: "strong", tags: ["主要空间线索"] },
  { id: "jobs-clue", text: "线索 jobs", sourceQuestion: "来源问题 jobs", category: "identity", weight: "strong", tags: ["公开谋生线索"] },
  { id: "specialty-clue", text: "线索 specialty", sourceQuestion: "来源问题 specialty", category: "routine", weight: "strong", tags: ["重复动作线索"] }
];
const finalPrompt = buildFinalPrompt(promptConclusions, promptClues);
const shortPrompt = buildShortPrompt(promptConclusions, promptClues);
assert(!finalPrompt.includes("确定异能") && !finalPrompt.includes("明确能力效果"), "medium ability should not become confirmed ability");
assert(!finalPrompt.includes("确定武器") && !finalPrompt.includes("正式武器"), "medium weapon should not become confirmed weapon");
assert(!finalPrompt.includes("短名倾向") && !shortPrompt.includes("短名倾向"), "medium name should not enter prompts as a concrete name");
assert(!finalPrompt.match(/\b\d{2}\b/) && !shortPrompt.match(/\b\d{2}\b/), "medium age should not generate concrete age");
assert(finalPrompt.includes("专注的手部动作"), "high specialty should become action or hand detail");
assert(finalPrompt.includes("稳定外观 A") && finalPrompt.includes("稳定服装 A"), "finalPrompt should include stable appearance and outfit");

const rawJson = JSON.stringify(first);
for (const key of ["clues", "conclusions", "evidenceClueIds", "routingLog", "confidence", "warnings", "finalPrompt", "negativePrompt", "shortPrompt"]) {
  assert(rawJson.includes(`"${key}"`), `Raw JSON should contain ${key}`);
}

const mainSource = readFileSync(resolve(root, "src", "main.tsx"), "utf8");
assert(mainSource.includes('<details className="jsonPanel">'), "Raw JSON details should exist");
assert(!mainSource.includes('<details className="jsonPanel" open'), "Raw JSON should be folded by default");

assert(existsSync(outDir), "compiled test output should exist");
console.log("structure-test: ok");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function setEquals(a, b) {
  if (a.size !== b.size) return false;
  for (const item of a) {
    if (!b.has(item)) return false;
  }
  return true;
}
