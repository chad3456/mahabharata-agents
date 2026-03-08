# महाभारत — The Living Epic
### Mahabharata AI Agents

An interactive web app where Mahabharata characters are Claude AI agents that speak, debate, and respond in character.

## Characters
- **Krishna** 🦚 — The Divine Charioteer (Dwarka)
- **Arjuna** 🏹 — The Mighty Archer (Kurukshetra)
- **Yudhishthira** 👑 — The Dharmaraja (Indraprastha)
- **Draupadi** 🔥 — The Fireborn Queen (Indraprastha)
- **Bhishma** ⚔️ — The Grandsire (Hastinapura)
- **Karna** ☀️ — The Tragic Hero (Hastinapura)
- **Duryodhana** 🛡️ — The Kaurava King (Hastinapura)
- **Drona** 📿 — The Supreme Teacher (Hastinapura)

## Rooms
- 🏛️ **Hastinapura Sabha** — The royal assembly hall
- ⚔️ **Kurukshetra** — The sacred battlefield
- 🌊 **Dwarka** — Krishna's divine city
- 💎 **Indraprastha** — The Pandava palace

## Features
- **Chat** with any character — they respond in authentic character
- **Agent Discourse** — let any two characters debate a topic in real-time streaming
- Beautiful Indian palace aesthetic with Sanskrit typography

## Setup

```bash
# 1. Install dependencies
npm run install:all

# 2. Create .env in server/
cp .env.example server/.env
# Edit server/.env and add your ANTHROPIC_API_KEY

# 3. Run in development
npm run dev
# Server: http://localhost:3001
# Client: http://localhost:5173
```

## Deploy to Railway

1. Push to a GitHub repository
2. Connect to Railway
3. Set `ANTHROPIC_API_KEY` as an environment variable
4. Railway will auto-detect the Dockerfile and deploy
