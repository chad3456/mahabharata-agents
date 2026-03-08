import { useState } from "react";
import type { Character, Room } from "../types";
import CharacterCard from "./CharacterCard";
import "./RoomView.css";

interface Props {
  room: Room;
  characters: Character[];
  allCharacters: Character[];
  onSelectCharacter: (char: Character) => void;
  onInitiateDebate: (c1: Character, c2: Character) => void;
}

export default function RoomView({
  room,
  characters,
  allCharacters,
  onSelectCharacter,
  onInitiateDebate,
}: Props) {
  const [debateChar1Select, setDebateChar1Select] = useState("");
  const [debateChar2Select, setDebateChar2Select] = useState("");

  const handleStartDebate = () => {
    const c1 = allCharacters.find((c) => c.id === debateChar1Select);
    const c2 = allCharacters.find((c) => c.id === debateChar2Select);
    if (c1 && c2 && c1.id !== c2.id) {
      onInitiateDebate(c1, c2);
    }
  };

  return (
    <div
      className="room-view"
      style={{ "--room-gradient": room.bgGradient, "--room-accent": room.accentColor } as React.CSSProperties}
    >
      {/* Room Header */}
      <div className="room-view-header">
        <div className="rv-room-icon">{room.icon}</div>
        <div className="rv-room-info">
          <div className="rv-sanskrit">{room.sanskritName}</div>
          <h2 className="rv-name">{room.name}</h2>
          <p className="rv-desc">{room.description}</p>
        </div>
      </div>

      <div className="rv-separator">
        <span className="rv-sep-left" />
        <span className="rv-sep-lotus">❋ ❋ ❋</span>
        <span className="rv-sep-right" />
      </div>

      {/* Characters in this room */}
      <div className="rv-section">
        <h3 className="rv-section-title">
          <span className="rv-section-dot" style={{ background: room.accentColor }} />
          Inhabitants of this Realm
        </h3>
        {characters.length === 0 ? (
          <p className="rv-empty">No characters reside here currently</p>
        ) : (
          <div className="characters-grid">
            {characters.map((char) => (
              <CharacterCard
                key={char.id}
                character={char}
                onClick={() => onSelectCharacter(char)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Agent Debate Panel */}
      <div className="rv-section">
        <h3 className="rv-section-title">
          <span className="rv-section-dot" style={{ background: "#FF9933" }} />
          Summon a Divine Discourse
        </h3>
        <div className="debate-setup">
          <p className="debate-intro">
            Let any two souls from the epic speak to each other. Choose your witnesses:
          </p>
          <div className="debate-selects">
            <div className="debate-select-group">
              <label>First Voice</label>
              <select
                value={debateChar1Select}
                onChange={(e) => setDebateChar1Select(e.target.value)}
                className="debate-select"
              >
                <option value="">— Choose —</option>
                {allCharacters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.avatar} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="debate-vs">⚔️</div>
            <div className="debate-select-group">
              <label>Second Voice</label>
              <select
                value={debateChar2Select}
                onChange={(e) => setDebateChar2Select(e.target.value)}
                className="debate-select"
              >
                <option value="">— Choose —</option>
                {allCharacters.map((c) => (
                  <option key={c.id} value={c.id} disabled={c.id === debateChar1Select}>
                    {c.avatar} {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            className="debate-begin-btn"
            disabled={!debateChar1Select || !debateChar2Select || debateChar1Select === debateChar2Select}
            onClick={handleStartDebate}
          >
            ✦ Begin the Discourse ✦
          </button>
        </div>
      </div>
    </div>
  );
}
