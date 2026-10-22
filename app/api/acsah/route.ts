import { headers } from "next/headers";
import { GoogleGenAI } from "@google/genai";
import { acsahSystemPrompt } from "@/lib/acsah";
import { redis } from "@/lib/redis";

type ChatMessage = { role: "user" | "assistant"; content: string };

const MAX_MESSAGES = 20;
const MAX_CHARS = 2000;
// per visitor, per 10 minutes; keeps a free-tier key from being drained
const RATE_LIMIT = 20;
// tried in order; GEMINI_MODEL, when set, goes first
const MODELS = [
  ...(process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : []),
  "gemini-3.5-flash",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-3.8-flash",
];

function parseMessages(body: unknown): ChatMessage[] | null {
  const list = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(list) || list.length === 0 || list.length > MAX_MESSAGES) return null;
  const messages: ChatMessage[] = [];
  for (const m of list) {
    const role = (m as ChatMessage)?.role;
    const content = (m as ChatMessage)?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim().slice(0, MAX_CHARS);
    if (!text) return null;
    messages.push({ role, content: text });
  }
  return messages.at(-1)?.role === "user" ? messages : null;
}

export async function POST(req: Request) {
  const messages = parseMessages(await req.json().catch(() => null));
  if (!messages) return Response.json({ error: "Invalid conversation." }, { status: 400 });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "not-connected" }, { status: 503 });

  if (redis) {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const key = `acsah:rate:${ip}`;
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, 600);
    if (count > RATE_LIMIT) {
      return Response.json(
        { error: "You've asked a lot in a short time. Give it a few minutes and try again." },
        { status: 429 },
      );
    }
  }

  const ai = new GoogleGenAI({ apiKey });
  const request = {
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    config: {
      systemInstruction: acsahSystemPrompt(),
      maxOutputTokens: 1024,
      temperature: 0.4,
    },
  };

  // Free-tier models are often busy ("high demand"); try the next one until a reply starts
  let chunks: AsyncIterator<{ text?: string }> | null = null;
  let first: IteratorResult<{ text?: string }> | null = null;
  for (const model of MODELS) {
    try {
      const stream = await ai.models.generateContentStream({ model, ...request });
      const iterator = stream[Symbol.asyncIterator]();
      first = await iterator.next();
      chunks = iterator;
      break;
    } catch {
      // busy, retired or rate-limited: fall through to the next model
    }
  }
  if (!chunks || !first) {
    return Response.json({ error: "Acsah is busy right now. Please try again in a moment." }, { status: 503 });
  }
  const stream = chunks;
  const opening = first;

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!opening.done && opening.value.text) controller.enqueue(encoder.encode(opening.value.text));
        for (let next = await stream.next(); !next.done; next = await stream.next()) {
          if (next.value.text) controller.enqueue(encoder.encode(next.value.text));
        }
      } catch {
        controller.enqueue(encoder.encode("\n\nSorry, I lost my train of thought. Please ask again."));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}
