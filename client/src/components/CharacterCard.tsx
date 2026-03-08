import type { Character } from "../types";
import "./CharacterCard.css";

interface Props {
  character: Character;
  onClick: () => void;
  compact?: boolean;
}

export default function CharacterCard({ character, onClick, compact = false }: Props) {
  return (
    <button
      className={`character-card ${compact ? "compact" : ""}`}
      style={{
        "--char-accent": character.accentColor,
        "--char-bg": character.bgColor,
      } as React.CSSProperties}
      onClick={onClick}
    >
      {/* Decorative top border */}
      <div className="char-top-border" />

      {/* Avatar area */}
      <div className="char-avatar-wrap">
        <div className="char-avatar-outer">
          <div className="char-avatar-inner">
            <span className="char-emoji">{character.avatar}</span>
          </div>
        </div>
        <div className="char-avatar-glow" />
      </div>

      {/* Name block */}
      <div className="char-name-block">
        <div className="char-sanskrit">{character.sanskritName}</div>
        <div className="char-name">{character.name}</div>
        <div className="char-title">{character.title}</div>
      </div>

      {!compact && (
        <>
          <div className="char-epithet">{character.epithet}</div>
          <p className="char-desc">{character.description}</p>
        </>
      )}

      {/* Talk button */}
      <div className="char-talk-btn">
        <span>Speak with {character.name} →</span>
      </div>

      {/* Corner ornaments */}
      <div className="char-corner tl">✦</div>
      <div className="char-corner tr">✦</div>
    </button>
  );
}
