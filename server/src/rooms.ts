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

export const rooms: Record<string, Room> = {
  hastinapura: {
    id: "hastinapura",
    name: "Hastinapura Sabha",
    sanskritName: "हस्तिनापुर सभा",
    description: "The royal assembly hall of the Kuru kingdom — where the infamous dice game was played and Draupadi was dishonored",
    ambiance: "Grand marble pillars, golden torches, the weight of destiny in every stone",
    bgGradient: "linear-gradient(135deg, #2d1b00 0%, #5c3d00 40%, #8b6914 70%, #c8950a 100%)",
    accentColor: "#FFD700",
    icon: "🏛️",
  },
  kurukshetra: {
    id: "kurukshetra",
    name: "Kurukshetra",
    sanskritName: "कुरुक्षेत्र",
    description: "The sacred battlefield where the eighteen-day Mahabharata war was fought — the field of dharma",
    ambiance: "Dust-filled plains, the clash of armies, divine weapons illuminating the sky",
    bgGradient: "linear-gradient(135deg, #1a0a00 0%, #5c2000 40%, #8b3a00 70%, #cc5500 100%)",
    accentColor: "#FF6B35",
    icon: "⚔️",
  },
  dwarka: {
    id: "dwarka",
    name: "Dwarka",
    sanskritName: "द्वारका",
    description: "Krishna's divine golden city built by Vishwakarma, rising from the sea — the jewel of the western ocean",
    ambiance: "Ocean breezes, the sound of conches, divine fragrance, peacock calls in lotus gardens",
    bgGradient: "linear-gradient(135deg, #000033 0%, #001a66 40%, #003399 70%, #0055cc 100%)",
    accentColor: "#64B5F6",
    icon: "🌊",
  },
  indraprastha: {
    id: "indraprastha",
    name: "Indraprastha",
    sanskritName: "इन्द्रप्रस्थ",
    description: "The magnificent palace built by Maya the architect for the Pandavas — the hall of illusions where Duryodhana was humiliated",
    ambiance: "Crystal floors that look like water, walls of precious gems, the Maya Sabha's magical architecture",
    bgGradient: "linear-gradient(135deg, #001a00 0%, #003300 40%, #1a5c1a 70%, #2d8c2d 100%)",
    accentColor: "#81C784",
    icon: "💎",
  },
};
