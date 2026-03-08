import express from "express";
import cors from "cors";
import Anthropic from "@anthropic-ai/sdk";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { characters, getRoomCharacters } from "./characters.js";
import { rooms } from "./rooms.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// ─── Routes ─────────────────────────────────────────────────────────────────

app.get("/api/characters", (_req, res) => {
  const safe = Object.values(characters).map(({ systemPrompt: _sp, ...c }) => c);
  res.json(safe);
});

app.get("/api/rooms", (_req, res) => {
  res.json(Object.values(rooms));
});

app.get("/api/rooms/:roomId/characters", (req, res) => {
  const chars = getRoomCharacters(req.params.roomId).map(
    ({ systemPrompt: _sp, ...c }) => c
  );
  res.json(chars);
});

// ─── Streaming chat with a character ────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  const { characterId, messages: history, userMessage } = req.body as {
    characterId: string;
    messages: Array<{ role: "user" | "assistant"; content: string }>;
    userMessage: string;
  };

  const character = characters[characterId];
  if (!character) return res.status(404).json({ error: "Character not found" });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const msgs = [
      ...history,
      { role: "user" as const, content: userMessage },
    ];

    const stream = await client.messages.stream({
      model: "claude-opus-4-6",
      max_tokens: 1024,
      system: character.systemPrompt,
      messages: msgs,
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error(err);
    res.write(`data: ${JSON.stringify({ error: "Failed to get response" })}\n\n`);
    res.end();
  }
});

// ─── Agent-to-agent conversation ────────────────────────────────────────────
app.post("/api/agent-conversation", async (req, res) => {
  const { character1Id, character2Id, topic, turns = 3 } = req.body as {
    character1Id: string;
    character2Id: string;
    topic: string;
    turns?: number;
  };

  const c1 = characters[character1Id];
  const c2 = characters[character2Id];
  if (!c1 || !c2) return res.status(404).json({ error: "Character not found" });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const sendEvent = (data: object) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    // Build a conversation context
    const conversationHistory: Array<{ speaker: string; text: string }> = [];

    // c1 speaks first
    const openingPrompt = `You are about to have a conversation with ${c2.name} about: "${topic}".
Begin the conversation. Speak directly to ${c2.name}. Stay completely in character as ${c1.name}.
Keep your response to 3-4 sentences — this is the opening of a dialogue.`;

    sendEvent({ type: "turn_start", speaker: c1.id, speakerName: c1.name });

    const stream1 = await client.messages.stream({
      model: "claude-opus-4-6",
      max_tokens: 400,
      system: c1.systemPrompt,
      messages: [{ role: "user", content: openingPrompt }],
    });

    let c1Response = "";
    for await (const event of stream1) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        c1Response += event.delta.text;
        sendEvent({ type: "text_delta", text: event.delta.text });
      }
    }
    conversationHistory.push({ speaker: c1.name, text: c1Response });
    sendEvent({ type: "turn_end", speaker: c1.id });

    // Alternate for `turns` rounds
    for (let i = 0; i < turns; i++) {
      const isc1Turn = i % 2 === 0; // c2 goes 2nd, c1 goes 3rd, etc.
      const speaker = isc1Turn ? c2 : c1;
      const listener = isc1Turn ? c1 : c2;

      const historyText = conversationHistory
        .map((h) => `${h.speaker}: "${h.text}"`)
        .join("\n\n");

      const replyPrompt = `This is an ongoing conversation about "${topic}".

Here is what has been said so far:
${historyText}

Now respond as ${speaker.name}, speaking directly to ${listener.name}. Stay completely in character.
Keep your response to 3-4 sentences — this is part of an ongoing dialogue.`;

      sendEvent({ type: "turn_start", speaker: speaker.id, speakerName: speaker.name });

      const stream = await client.messages.stream({
        model: "claude-opus-4-6",
        max_tokens: 400,
        system: speaker.systemPrompt,
        messages: [{ role: "user", content: replyPrompt }],
      });

      let response = "";
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          response += event.delta.text;
          sendEvent({ type: "text_delta", text: event.delta.text });
        }
      }
      conversationHistory.push({ speaker: speaker.name, text: response });
      sendEvent({ type: "turn_end", speaker: speaker.id });
    }

    sendEvent({ type: "conversation_complete" });
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error(err);
    sendEvent({ type: "error", message: "Conversation failed" });
    res.end();
  }
});

// ─── Serve React app in production ──────────────────────────────────────────
if (process.env.NODE_ENV === "production") {
  const publicPath = path.join(__dirname, "..", "public");
  app.use(express.static(publicPath));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(publicPath, "index.html"));
  });
}

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(port, () => {
  console.log(`🕉️  Mahabharata Agents server running on port ${port}`);
});
