import { useState, useRef, useEffect } from "react";
import type { Character } from "../types";
import "./AgentDebate.css";

interface Props {
  character1: Character;
  character2: Character;
}

const DEBATE_TOPICS = [
  "Was the Kurukshetra war necessary, or could it have been avoided?",
  "What is the true nature of dharma?",
  "Was Karna truly greater than Arjuna?",
  "Was the dice game Yudhishthira's greatest failure or fate's design?",
  "Who bears more responsibility for the war — the Pandavas or Kauravas?",
  "Was Bhishma's vow of celibacy a virtue or a curse upon the Kuru line?",
  "Can one be truly righteous while fighting for an unjust cause?",
  "Was Draupadi's humiliation the true beginning of the war?",
];

type TurnState = {
  speakerId: string;
  speakerName: string;
  text: string;
  complete: boolean;
};

export default function AgentDebate({ character1, character2 }: Props) {
  const [topic, setTopic] = useState(DEBATE_TOPICS[0]);
  const [customTopic, setCustomTopic] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [turns, setTurns] = useState<TurnState[]>([]);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns]);

  const startDebate = async () => {
    const finalTopic = useCustom ? customTopic.trim() : topic;
    if (!finalTopic) return;

    setTurns([]);
    setDone(false);
    setRunning(true);

    try {
      const res = await fetch("/api/agent-conversation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          character1Id: character1.id,
          character2Id: character2.id,
          topic: finalTopic,
          turns: 4,
        }),
      });

      if (!res.body) throw new Error("No stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      let currentTurn: TurnState | null = null;

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6);
          if (raw === "[DONE]") break;

          try {
            const event = JSON.parse(raw);

            if (event.type === "turn_start") {
              currentTurn = {
                speakerId: event.speaker,
                speakerName: event.speakerName,
                text: "",
                complete: false,
              };
              setTurns((prev) => [...prev, currentTurn!]);
            } else if (event.type === "text_delta" && currentTurn) {
              currentTurn.text += event.text;
              setTurns((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { ...currentTurn! };
                return updated;
              });
            } else if (event.type === "turn_end") {
              if (currentTurn) {
                currentTurn.complete = true;
                setTurns((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = { ...currentTurn!, complete: true };
                  return updated;
                });
                currentTurn = null;
              }
            } else if (event.type === "conversation_complete") {
              setDone(true);
            }
          } catch {}
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRunning(false);
    }
  };

  const getChar = (id: string) => (id === character1.id ? character1 : character2);

  return (
    <div className="agent-debate">
      {/* Header with both characters */}
      <div className="debate-header">
        <div
          className="debate-char-header left"
          style={{ "--char-accent": character1.accentColor } as React.CSSProperties}
        >
          <div className="dch-avatar">{character1.avatar}</div>
          <div className="dch-info">
            <div className="dch-sanskrit">{character1.sanskritName}</div>
            <div className="dch-name">{character1.name}</div>
            <div className="dch-title">{character1.title}</div>
          </div>
        </div>

        <div className="debate-vs-block">
          <div className="dvs-symbol">⚔️</div>
          <div className="dvs-text">DISCOURSE</div>
        </div>

        <div
          className="debate-char-header right"
          style={{ "--char-accent": character2.accentColor } as React.CSSProperties}
        >
          <div className="dch-info right-info">
            <div className="dch-sanskrit">{character2.sanskritName}</div>
            <div className="dch-name">{character2.name}</div>
            <div className="dch-title">{character2.title}</div>
          </div>
          <div className="dch-avatar">{character2.avatar}</div>
        </div>
      </div>

      {/* Topic Selection */}
      {!running && turns.length === 0 && (
        <div className="debate-setup-panel">
          <h3 className="dsp-title">✦ Choose the Topic of Discourse ✦</h3>

          <div className="dsp-topics">
            {DEBATE_TOPICS.map((t) => (
              <button
                key={t}
                className={`dsp-topic-btn ${!useCustom && topic === t ? "active" : ""}`}
                onClick={() => { setTopic(t); setUseCustom(false); }}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="dsp-custom">
            <label>
              <input
                type="checkbox"
                checked={useCustom}
                onChange={(e) => setUseCustom(e.target.checked)}
              />
              <span>Ask your own question</span>
            </label>
            {useCustom && (
              <input
                type="text"
                className="dsp-custom-input"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="What do you wish them to discuss?"
              />
            )}
          </div>

          <button
            className="dsp-begin-btn"
            onClick={startDebate}
            disabled={useCustom && !customTopic.trim()}
          >
            ॐ Begin the Divine Discourse ॐ
          </button>
        </div>
      )}

      {/* Conversation */}
      {turns.length > 0 && (
        <div className="debate-conversation">
          {!running && done && (
            <div className="dc-topic-display">
              <span className="dct-label">On the matter of</span>
              <span className="dct-topic">"{useCustom ? customTopic : topic}"</span>
            </div>
          )}

          <div className="debate-turns">
            {turns.map((turn, i) => {
              const char = getChar(turn.speakerId);
              const isLeft = turn.speakerId === character1.id;
              return (
                <div
                  key={i}
                  className={`debate-turn ${isLeft ? "left" : "right"}`}
                  style={{ "--char-accent": char.accentColor } as React.CSSProperties}
                >
                  <div className="dt-avatar">{char.avatar}</div>
                  <div className="dt-content">
                    <div className="dt-speaker">
                      {char.name}
                      <span className="dt-sanskrit">{char.sanskritName}</span>
                    </div>
                    <div className="dt-text">
                      {turn.text}
                      {!turn.complete && <span className="typing-cursor">▋</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div ref={bottomRef} />

          {done && (
            <div className="debate-done">
              <div className="dd-ornament">❋ ❋ ❋</div>
              <p>The discourse has concluded</p>
              <button
                className="dd-restart-btn"
                onClick={() => { setTurns([]); setDone(false); }}
              >
                Begin a New Discourse
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
