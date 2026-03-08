import { useState, useEffect } from "react";
import type { Character, Room } from "./types";
import RoomSelector from "./components/RoomSelector";
import RoomView from "./components/RoomView";
import ChatPanel from "./components/ChatPanel";
import AgentDebate from "./components/AgentDebate";
import "./App.css";

type View = "rooms" | "room" | "chat" | "debate";

export default function App() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [debateChars, setDebateChars] = useState<[Character, Character] | null>(null);
  const [view, setView] = useState<View>("rooms");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/characters").then((r) => r.json()),
      fetch("/api/rooms").then((r) => r.json()),
    ]).then(([chars, rms]) => {
      setCharacters(chars);
      setRooms(rms);
      setLoading(false);
    });
  }, []);

  const handleSelectRoom = (room: Room) => {
    setSelectedRoom(room);
    setView("room");
  };

  const handleSelectCharacter = (char: Character) => {
    setSelectedCharacter(char);
    setView("chat");
  };

  const handleInitiateDebate = (c1: Character, c2: Character) => {
    setDebateChars([c1, c2]);
    setView("debate");
  };

  const handleBack = () => {
    if (view === "chat" || view === "debate") {
      setView("room");
      setSelectedCharacter(null);
      setDebateChars(null);
    } else if (view === "room") {
      setView("rooms");
      setSelectedRoom(null);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="om-spinner">ॐ</div>
        <p>Invoking the Sacred Epic…</p>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-ornament left">❋ ❋ ❋</div>
        <div className="header-center">
          <div className="header-om">ॐ</div>
          <h1 className="header-title">
            <span className="title-sanskrit">महाभारत</span>
            <span className="title-english">The Living Epic</span>
          </h1>
          <p className="header-tagline">Where the Heroes of Dwapar Yuga Speak Again</p>
        </div>
        <div className="header-ornament right">❋ ❋ ❋</div>
      </header>

      {/* Breadcrumb nav */}
      {view !== "rooms" && (
        <nav className="breadcrumb">
          <button className="back-btn" onClick={handleBack}>
            ← {view === "room" ? "All Realms" : selectedRoom?.name || "Back"}
          </button>
          {selectedRoom && (
            <span className="breadcrumb-path">
              <span className="bc-room">{selectedRoom.icon} {selectedRoom.name}</span>
              {(view === "chat" && selectedCharacter) && (
                <>
                  <span className="bc-sep">›</span>
                  <span className="bc-char">{selectedCharacter.avatar} {selectedCharacter.name}</span>
                </>
              )}
              {view === "debate" && debateChars && (
                <>
                  <span className="bc-sep">›</span>
                  <span className="bc-char">{debateChars[0].avatar} {debateChars[0].name} vs {debateChars[1].avatar} {debateChars[1].name}</span>
                </>
              )}
            </span>
          )}
        </nav>
      )}

      {/* Main content */}
      <main className="app-main">
        {view === "rooms" && (
          <RoomSelector rooms={rooms} onSelectRoom={handleSelectRoom} />
        )}
        {view === "room" && selectedRoom && (
          <RoomView
            room={selectedRoom}
            characters={characters.filter((c) => c.room === selectedRoom.id)}
            allCharacters={characters}
            onSelectCharacter={handleSelectCharacter}
            onInitiateDebate={handleInitiateDebate}
          />
        )}
        {view === "chat" && selectedCharacter && (
          <ChatPanel character={selectedCharacter} />
        )}
        {view === "debate" && debateChars && (
          <AgentDebate
            character1={debateChars[0]}
            character2={debateChars[1]}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <span>✦ Dharmo Rakshati Rakshitah ✦</span>
        <span className="footer-sep">·</span>
        <span>धर्मो रक्षति रक्षितः</span>
      </footer>
    </div>
  );
}
