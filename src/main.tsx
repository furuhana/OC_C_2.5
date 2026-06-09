import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { generateMockCharacters } from "./mockGenerator";
import { getSupportingClues, verbalizeConclusion } from "./conclusionVerbalizer";
import { resolveTrace } from "./traceResolver";
import type { Character, Clue, Conclusion, ConclusionId, TraceResult } from "./types";
import "./styles.css";

function App() {
  const defaultCharacters = useMemo(() => generateMockCharacters(), []);
  const [characters, setCharacters] = useState<Character[]>(defaultCharacters);
  const [selectedId, setSelectedId] = useState(defaultCharacters[0].id);
  const [activeConclusionId, setActiveConclusionId] = useState<ConclusionId | null>(null);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const lastAutoLoadedSignature = useRef("");
  const selectedCharacter = characters.find((character) => character.id === selectedId) ?? characters[0];
  const activeTrace = activeConclusionId ? resolveTrace(selectedCharacter, activeConclusionId) : null;

  useEffect(() => {
    let cancelled = false;

    async function loadLatestCharacter() {
      try {
        const response = await fetch("/__codex/latest-character", { cache: "no-store" });
        if (!response.ok) return;

        const characterJson = await response.text();
        const parsed = JSON.parse(characterJson) as Character;
        validateCharacter(parsed);

        const signature = characterJson;
        if (cancelled || signature === lastAutoLoadedSignature.current) return;

        lastAutoLoadedSignature.current = signature;
        upsertCharacter(parsed);
      } catch {
        // The local file is optional in dev mode. Manual import remains available.
      }
    }

    void loadLatestCharacter();
    const intervalId = window.setInterval(loadLatestCharacter, 2500);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  function importCharacterJson() {
    try {
      const parsed = JSON.parse(importText) as Character;
      validateCharacter(parsed);
      upsertCharacter(parsed);
      setImportText("");
      setImportError("");
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "导入失败。");
    }
  }

  function upsertCharacter(character: Character) {
    setCharacters((current) => {
      const withoutDuplicate = current.filter((item) => item.id !== character.id);
      return [...withoutDuplicate, character];
    });
    setSelectedId(character.id);
  }

  return (
    <div className="app">
      <aside className="sidebar" aria-label="角色列表">
        <div className="brand">
          <p className="eyebrow">OC Discovery MVP</p>
          <h1>线索可追溯的角色发现器</h1>
        </div>
        <div className="characterList">
          {characters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              active={character.id === selectedCharacter.id}
              onSelect={() => setSelectedId(character.id)}
            />
          ))}
        </div>
        <div className="importPanel">
          <label htmlFor="character-json">导入 Character JSON</label>
          <textarea
            id="character-json"
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
            placeholder="粘贴 run-001.character.json"
            rows={7}
          />
          <button type="button" onClick={importCharacterJson}>
            导入
          </button>
          {importError ? <p className="inlineWarning">{importError}</p> : null}
        </div>
      </aside>

      <main className="main">
        <header className="pageHeader">
          <div>
            <p className="eyebrow">当前角色</p>
            <h2>{getConclusionValue(selectedCharacter, "name")}</h2>
          </div>
          <p>{selectedCharacter.summary}</p>
        </header>

        <section className="conclusionGrid" aria-label="八个最终结论">
          {selectedCharacter.conclusions.map((conclusion) => (
            <ConclusionCard
              key={conclusion.id}
              conclusion={conclusion}
              clues={selectedCharacter.clues}
              onInspect={() => setActiveConclusionId(conclusion.id)}
            />
          ))}
        </section>

        <PromptPanel character={selectedCharacter} />

        <details className="jsonPanel">
          <summary>Raw JSON</summary>
          <pre>{JSON.stringify(selectedCharacter, null, 2)}</pre>
        </details>
      </main>

      {activeTrace ? <EvidenceModal trace={activeTrace} onClose={() => setActiveConclusionId(null)} /> : null}
    </div>
  );
}

function validateCharacter(character: Character) {
  if (!character || typeof character !== "object") throw new Error("JSON 不是 Character 对象。");
  if (!character.id) throw new Error("Character 缺少 id。");
  if (!Array.isArray(character.clues)) throw new Error("Character 缺少 clues。");
  if (!Array.isArray(character.conclusions) || character.conclusions.length !== 8) {
    throw new Error("Character 必须包含 8 个 conclusions。");
  }
  for (const conclusion of character.conclusions) {
    if (!Array.isArray(conclusion.evidenceClueIds)) {
      throw new Error(`${conclusion.id} 缺少 evidenceClueIds。`);
    }
  }
}

function CharacterCard({ character, active, onSelect }: { character: Character; active: boolean; onSelect: () => void }) {
  return (
    <button className={`characterCard ${active ? "active" : ""}`} type="button" onClick={onSelect}>
      <span className="characterName">{getConclusionValue(character, "name")}</span>
      <span className="characterMeta">{getConclusionValue(character, "age")}</span>
      <span className="characterJobs">{getConclusionValue(character, "jobs")}</span>
      <span className="characterSummary">{character.summary}</span>
    </button>
  );
}

function ConclusionCard({
  conclusion,
  clues,
  onInspect
}: {
  conclusion: Conclusion;
  clues: Clue[];
  onInspect: () => void;
}) {
  const evidence = conclusion.evidenceClueIds.map((id) => clues.find((clue) => clue.id === id)).filter(Boolean);
  const hasEvidenceProblem = conclusion.evidenceClueIds.length === 0 || evidence.length !== conclusion.evidenceClueIds.length;
  const verbalized = verbalizeConclusion(null, conclusion, getSupportingClues(clues, conclusion));

  return (
    <article className={`conclusionCard confidence-${conclusion.confidence} ${hasEvidenceProblem ? "needsEvidence" : ""}`}>
      <div className="conclusionTop">
        <div>
          <h3>{conclusion.label}</h3>
          <p>{verbalized.displayValue}</p>
        </div>
        <button className="infoButton" type="button" aria-label={`查看${conclusion.label}证据链`} onClick={onInspect}>
          i
        </button>
      </div>
      <div className="cardFooter">
        <span>{confidenceLabel(conclusion.confidence)}</span>
        <span>{hasEvidenceProblem ? "证据不足" : `${conclusion.evidenceClueIds.length} 条线索`}</span>
      </div>
      {hasEvidenceProblem ? <p className="inlineWarning">该结论缺少完整线索支撑，已标记为低可信或警告。</p> : null}
    </article>
  );
}

function PromptPanel({ character }: { character: Character }) {
  return (
    <section className="promptPanel" aria-label="最终提示词">
      <div>
        <h2>finalPrompt</h2>
        <p>{character.finalPrompt}</p>
      </div>
      <div>
        <h2>negativePrompt</h2>
        <p>{character.negativePrompt}</p>
      </div>
      <div>
        <h2>shortPrompt</h2>
        <p>{character.shortPrompt}</p>
      </div>
    </section>
  );
}

function EvidenceModal({ trace, onClose }: { trace: TraceResult; onClose: () => void }) {
  return (
    <div className="modalLayer" role="dialog" aria-modal="true" aria-labelledby="evidence-title">
      <div className="modal">
        <div className="modalHeader">
          <div>
            <p className="eyebrow">证据链</p>
            <h2 id="evidence-title">{trace.conclusion.label}</h2>
          </div>
          <button className="closeButton" type="button" onClick={onClose} aria-label="关闭证据链">
            ×
          </button>
        </div>

        <section>
          <h3>当前结论</h3>
          <p className="resultValue">{trace.conclusion.value}</p>
        </section>

        <section>
          <h3>采用线索</h3>
          {trace.supportingClues.length > 0 ? (
            <ul className="clueList">
              {trace.supportingClues.map((clue) => (
                <li key={clue.id}>
                  <span>@{clue.text}</span>
                  <small>{clue.sourceQuestion} / {clue.category} / {clue.weight}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="inlineWarning">没有采用线索。</p>
          )}
        </section>

        <section>
          <h3>推导过程</h3>
          <ol className="reasoningList">
            {trace.reasoning.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>

        <section>
          <h3>被排除 / 降权的线索</h3>
          {trace.rejectedClues.length > 0 ? (
            <ul className="rejectedList">
              {trace.rejectedClues.map((item) => (
                <li key={`${item.text}-${item.reason}`}>
                  <span>{item.text.startsWith("@") ? item.text : `@${item.text}`}</span>
                  <small>{item.reason}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p>暂无被排除或降权线索。</p>
          )}
        </section>

        <section>
          <h3>风险提示 / warnings</h3>
          {trace.warnings.length > 0 ? (
            <ul>
              {trace.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          ) : (
            <p>暂无明显风险。</p>
          )}
        </section>

        <section>
          <h3>可信度</h3>
          <p>{confidenceDescription(trace.confidence, trace.supportingClues.length)}</p>
        </section>
      </div>
    </div>
  );
}

function getConclusionValue(character: Character, id: ConclusionId): string {
  const conclusion = character.conclusions.find((item) => item.id === id);
  if (!conclusion) return "未确定";
  return verbalizeConclusion(null, conclusion, getSupportingClues(character.clues, conclusion)).displayValue;
}

function confidenceLabel(confidence: Conclusion["confidence"]): string {
  const labels = {
    high: "可信度：高",
    medium: "可信度：中",
    low: "可信度：低",
    conflict: "可信度：冲突"
  };
  return labels[confidence];
}

function confidenceDescription(confidence: Conclusion["confidence"], clueCount: number): string {
  if (confidence === "high") return `高：有 ${clueCount} 条稳定线索互相支持。`;
  if (confidence === "medium") return `中：有 ${clueCount} 条线索支持，但仍需要补充确认。`;
  if (confidence === "conflict") return "冲突：支持线索之间存在冲突，需要继续追问。";
  return `低：只有 ${clueCount} 条线索或关键线索不足。`;
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
