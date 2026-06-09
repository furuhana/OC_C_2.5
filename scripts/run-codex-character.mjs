import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const root = process.cwd();
const runsDir = resolve(root, "scratch", "runs");
const inputPath = findLatestAnswersPath(runsDir);
const runId = inputPath.match(/run-\d+/)?.[0] ?? "run-001";
const outputPath = resolve(runsDir, `${runId}.character.json`);
const outDir = resolve(root, "work", "codex-character-dist");

if (!existsSync(inputPath)) {
  throw new Error(`Missing input file: ${inputPath}`);
}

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
    resolve(root, "src", "characterBuilder.ts"),
    resolve(root, "src", "questionBank.ts"),
    resolve(root, "src", "questionRouter.ts"),
    resolve(root, "src", "clueExtractor.ts"),
    resolve(root, "src", "conclusionDeriver.ts"),
    resolve(root, "src", "confidenceEvaluator.ts"),
    resolve(root, "src", "promptBuilder.ts"),
    resolve(root, "src", "traceResolver.ts")
  ],
  { stdio: "pipe" }
);

const payload = JSON.parse(readFileSync(inputPath, "utf8"));
const answers = Array.isArray(payload) ? payload : payload.answers;
if (!Array.isArray(answers)) {
  throw new Error("Input must be a QuestionAnswer[] or an object with answers: QuestionAnswer[].");
}

for (const answer of answers) {
  if (!answer.questionId || typeof answer.answer !== "string") {
    throw new Error("Every answer must include questionId and answer.");
  }
  if (!Array.isArray(answer.clueOutputs) || answer.clueOutputs.length === 0) {
    throw new Error(`Answer ${answer.questionId} must include at least one clueOutput.`);
  }
}

const require = createRequire(import.meta.url);
const { answersArrayToRecord, buildCharacterFromAnswers } = require(resolve(outDir, "characterBuilder.js"));
const { promptsAreGenerated } = require(resolve(outDir, "promptBuilder.js"));
const { questionBank } = require(resolve(outDir, "questionBank.js"));
const qualityWarnings = validateAndNormalizeAnswers(answers, questionBank);

const character = buildCharacterFromAnswers({
  id: payload.id ?? `codex-offline-${runId}`,
  createdAt: payload.createdAt ?? new Date().toISOString(),
  plannedAnswers: answersArrayToRecord(answers)
});

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(character, null, 2)}\n`, "utf8");

const lowConclusions = character.conclusions.filter((conclusion) => conclusion.confidence === "low");
const warningConclusions = character.conclusions.filter((conclusion) => conclusion.warnings.length > 0);

console.log("run-codex-character: ok");
console.log(`askedQuestionIds: ${character.routingLog.askedQuestionIds.join(", ")}`);
console.log(`skippedQuestionIds: ${character.routingLog.skippedQuestionIds.join(", ")}`);
console.log(`jumpReasons: ${character.routingLog.jumpReasons.join(" | ")}`);
console.log(`stopReasons: ${character.routingLog.stopReasons.join(" | ")}`);
console.log(`clues: ${character.clues.length}`);
for (const conclusion of character.conclusions) {
  console.log(`${conclusion.id}: ${conclusion.value} / ${conclusion.confidence} / evidence=${conclusion.evidenceClueIds.length}`);
}
console.log(`lowConfidence: ${lowConclusions.map((conclusion) => conclusion.id).join(", ") || "none"}`);
console.log(`warnings: ${warningConclusions.map((conclusion) => conclusion.id).join(", ") || "none"}`);
console.log(`qualityWarnings: ${qualityWarnings.length}`);
for (const warning of qualityWarnings) console.log(`qualityWarning: ${warning}`);
console.log(`promptsGenerated: ${promptsAreGenerated(character) ? "yes" : "no"}`);
console.log(`output: ${outputPath}`);

function findLatestAnswersPath(directory) {
  const candidates = readdirSync(directory)
    .map((name) => {
      const match = name.match(/^run-(\d+)\.answers\.json$/);
      return match ? { name, number: Number(match[1]) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.number - a.number);

  if (candidates.length === 0) {
    throw new Error(`Missing input file in: ${directory}`);
  }

  return resolve(directory, candidates[0].name);
}

function validateAndNormalizeAnswers(answers, questions) {
  const warnings = [];
  const questionById = new Map(questions.map((question) => [question.id, question]));

  for (const answer of answers) {
    const question = questionById.get(answer.questionId);
    if (!question) {
      warnings.push(`${answer.questionId}: question not found.`);
      continue;
    }

    const answerText = answer.answer ?? "";
    if (isLikelyOffQuestion(question.text, answerText)) {
      warnings.push(`${answer.questionId}: answer may not address the question text.`);
    }

    for (const clue of answer.clueOutputs ?? []) {
      if (isConclusionLikeClue(clue.text)) {
        clue.weight = "weak";
        warnings.push(`${answer.questionId}: conclusion-like clue downgraded: ${clue.text}`);
      }

      const beforeTags = clue.tags.join("|");
      clue.tags = normalizeTags(clue, clue.tags);
      if (clue.tags.join("|") !== beforeTags) {
        warnings.push(`${answer.questionId}: mismatched tags normalized for clue: ${clue.text}`);
      }
    }
  }

  return warnings;
}

function isLikelyOffQuestion(questionText, answerText) {
  if (questionText.includes("贴身携带") && answerText.includes("委托")) return true;
  if (questionText.includes("最初有什么用途") && (answerText.includes("武器") || answerText.includes("应急"))) return true;
  return false;
}

function isConclusionLikeClue(text) {
  return ["非正式武器", "应急物", "异能确认", "服装结论", "里职业结论"].some((term) => text.includes(term));
}

function normalizeTags(clue, tags) {
  let normalized = [...tags];
  if (clue.text.includes("名")) normalized = normalized.filter((tag) => tag !== "阶段线索");
  if (clue.category === "memory") normalized = normalized.filter((tag) => tag !== "外观管理线索");
  if (clue.category === "memory" && !normalized.includes("私人物品线索")) normalized.push("私人物品线索");
  if (clue.text.includes("随身") && !normalized.includes("随身物线索")) normalized.push("随身物线索");
  if (clue.text.includes("危险") && !normalized.includes("危险线索")) normalized.push("危险线索");
  if (clue.text.includes("需要") && !normalized.includes("他人需求线索")) normalized.push("他人需求线索");
  return normalized;
}
