export interface Character {
  id: string;
  name: string;
  sanskritName: string;
  title: string;
  room: string;
  avatar: string;
  accentColor: string;
  bgColor: string;
  description: string;
  epithet: string;
}

export interface Room {
  id: string;
  name: string;
  sanskritName: string;
  description: string;
  ambiance: string;
  bgGradient: string;
  accentColor: string;
  icon: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  characterId?: string;
}

export interface ConversationTurn {
  speaker: string;
  speakerName: string;
  text: string;
}
