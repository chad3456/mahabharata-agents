import { useState, useRef, useEffect } from "react";
import type { Character, Message } from "../types";
import "./ChatPanel.css";

interface Props {
  character: Character;
}

const SUGGESTED_QUESTIONS: Record<string, string[]> = {
  krishna: [
    "What is the true meaning of dharma?",
    "Why did you make Arjuna fight his own kin?",
    "Tell me about the Bhagavad Gita's most important teaching",
    "How should one live without attachment to results?",
  ],
  arjuna: [
    "How did you feel facing your teachers in battle?",
    "What is it like to wield the Gandiva bow?",
    "Tell me about your training under Drona",
    "Do you regret anything from the war at Kurukshetra?",
  ],
  yudhishthira: [
    "Why did you gamble away your kingdom and Draupadi?",
    "What have you learned about dharma from suffering?",
    "How do you carry the weight of all those who died in the war?",
    "Tell me about your encounter with the Yaksha at the lake",
  ],
  draupadi: [
    "What went through your mind during the Vastraharan?",
    "How do you feel about Yudhishthira wagering you in dice?",
    "Tell me about your relationship with Krishna",
    "Do you believe the war was truly justified?",
  ],
  bhishma: [
    "Do you regret taking the terrible vow of celibacy?",
    "Why did you remain silent during Draupadi's dishonor?",
    "What is your greatest wisdom for those who govern?",
    "Tell me about your final days on the bed of arrows",
  ],
  karna: [
    "How did you feel when you discovered your true parentage?",
    "Why did you remain loyal to Duryodhana despite knowing his wrongness?",
    "What was it like to give away your divine armor to Indra?",
    "Do you consider yourself greater than Arjuna?",
  ],
  duryodhana: [
    "Why did you refuse to give the Pandavas even a needle-tip of land?",
    "Tell me about your friendship with Karna",
    "Do you believe the war was your fault?",
    "How do you justify the dice game and Draupadi's dishonor?",
  ],
  drona: [
    "Tell me about Ekalavya and your demand for his thumb",
    "Why did you fight for the Kauravas when you knew their cause was unjust?",
    "Who was your greatest student?",
    "How did you feel when you created the Chakravyuha that killed Abhimanyu?",
  ],
};

export default function ChatPanel({ character }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const sendMessage = async (text?: string) => {
    const userText = text || input.trim();
    if (!userText || streaming) return;

    const userMsg: Message = { role: "user", content: userText };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setStreaming(true);
    setStreamingText("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterId: character.id,
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
          userMessage: userText,
        }),
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") break;

          try {
            const parsed = JSON.parse(data);
            if (parsed.text) {
              fullText += parsed.text;
              setStreamingText(fullText);
            }
          } catch {}
        }
      }

      setMessages([
        ...newMessages,
        { role: "assistant", content: fullText, characterId: character.id },
      ]);
      setStreamingText("");
    } catch (err) {
      console.error(err);
      setMessages([
        ...newMessages,
        { role: "assistant", content: "The message was lost in the mists of time...", characterId: character.id },
      ]);
      setStreamingText("");
    } finally {
      setStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestions = SUGGESTED_QUESTIONS[character.id] || [];

  return (
    <div
      className="chat-panel"
      style={{
        "--char-accent": character.accentColor,
        "--char-bg": character.bgColor,
      } as React.CSSProperties}
    >
      {/* Character banner */}
      <div className="chat-banner">
        <div className="chat-banner-avatar">
          <div className="cba-outer">
            <div className="cba-inner">{character.avatar}</div>
          </div>
        </div>
        <div className="chat-banner-info">
          <div className="cbi-sanskrit">{character.sanskritName}</div>
          <div className="cbi-name">{character.name}</div>
          <div className="cbi-title">{character.title}</div>
          <div className="cbi-epithet">{character.epithet}</div>
        </div>
        <div className="chat-banner-desc">
          <p>{character.description}</p>
          <p className="cbi-hint">✦ Ask any question — the spirit of {character.name} shall respond ✦</p>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.length === 0 && !streaming && (
          <div className="chat-empty">
            <div className="ce-om">ॐ</div>
            <p className="ce-text">
              The spirit of <strong>{character.name}</strong> awaits your words.
            </p>
            <div className="ce-suggestions">
              <p className="ce-sug-title">You may ask:</p>
              <div className="ce-sug-list">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    className="ce-sug-btn"
                    onClick={() => sendMessage(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`chat-message ${msg.role}`}>
            {msg.role === "assistant" && (
              <div className="msg-avatar">{character.avatar}</div>
            )}
            <div className="msg-bubble">
              {msg.role === "assistant" && (
                <div className="msg-speaker">
                  {character.name}
                </div>
              )}
              <div className="msg-text">{msg.content}</div>
            </div>
            {msg.role === "user" && (
              <div className="msg-avatar user-avatar">👤</div>
            )}
          </div>
        ))}

        {/* Streaming message */}
        {streaming && (
          <div className="chat-message assistant">
            <div className="msg-avatar">{character.avatar}</div>
            <div className="msg-bubble">
              <div className="msg-speaker">{character.name}</div>
              <div className="msg-text">
                {streamingText}
                <span className="typing-cursor">▋</span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="chat-input-area">
        <div className="cia-inner">
          <textarea
            ref={inputRef}
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Speak to ${character.name}…`}
            rows={2}
            disabled={streaming}
          />
          <button
            className="chat-send-btn"
            onClick={() => sendMessage()}
            disabled={!input.trim() || streaming}
          >
            {streaming ? "⋯" : "↑"}
          </button>
        </div>
        <p className="cia-hint">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
