import type { Room } from "../types";
import "./RoomSelector.css";

interface Props {
  rooms: Room[];
  onSelectRoom: (room: Room) => void;
}

export default function RoomSelector({ rooms, onSelectRoom }: Props) {
  return (
    <div className="room-selector">
      <div className="room-selector-header">
        <div className="rs-ornament">✦ ✦ ✦</div>
        <h2 className="rs-title">Choose Your Realm</h2>
        <p className="rs-subtitle">Enter the sacred spaces of the Mahabharata</p>
        <div className="rs-ornament">✦ ✦ ✦</div>
      </div>

      <div className="rooms-grid">
        {rooms.map((room) => (
          <button
            key={room.id}
            className="room-card"
            style={{ "--room-gradient": room.bgGradient, "--room-accent": room.accentColor } as React.CSSProperties}
            onClick={() => onSelectRoom(room)}
          >
            <div className="room-card-inner">
              <div className="room-icon">{room.icon}</div>
              <div className="room-names">
                <div className="room-sanskrit">{room.sanskritName}</div>
                <div className="room-english">{room.name}</div>
              </div>
              <p className="room-desc">{room.description}</p>
              <p className="room-ambiance">"{room.ambiance}"</p>
              <div className="room-enter">
                <span>Enter →</span>
              </div>
            </div>
            <div className="room-card-glow" />
          </button>
        ))}
      </div>

      <div className="rs-footer">
        <p>सत्यमेव जयते · Truth alone triumphs</p>
      </div>
    </div>
  );
}
