import { timingSafeEqual } from "node:crypto";
import { posts as builtPosts } from "@/content/posts";
import { CATEGORIES, PublishError, publishPost, readPublishedPosts, validateDraft } from "@/lib/blog/publish";
import { WRITING_GUIDE } from "@/lib/blog/voice";
import { redis } from "@/lib/redis";
import { site } from "@/lib/site";

// A small MCP server (Streamable HTTP, JSON responses) for Gemini Spark.
// The secret key in the URL is the only credential, so the address is private:
// https://gokulakrishnan.dev/api/mcp/<BLOG_MCP_KEY>

const PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26"];

const TOOLS = [
  {
    name: "get_writing_guide",
    title: "Get Gokul's writing guide",
    description: "How Gokul writes: voice, structure and format. Read it before drafting a blog post.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "list_posts",
    title: "List blog posts",
    description: "Every post on gokulakrishnan.dev/blog with its title, date, category and summary.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "publish_post",
    title: "Publish a blog post",
    description:
      "Publishes a post to gokulakrishnan.dev/blog. It goes live about a minute later. Only call this after Gokul has read the full draft and clearly said yes.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Short, sentence case, no clickbait." },
        summary: { type: "string", description: "One or two plain sentences for the blog card, under 160 characters." },
        category: { type: "string", enum: CATEGORIES },
        body: {
          type: "string",
          description: "The post in Markdown, written in Gokul's voice. ## section headings, no title heading, no HTML.",
        },
      },
      required: ["title", "summary", "category", "body"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
];

type RpcRequest = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };

const text = (value: string, isError = false) => ({ content: [{ type: "text", text: value }], isError });

function authorized(key: string) {
  const secret = process.env.BLOG_MCP_KEY;
  if (!secret || secret.length < 24) return false;
  const a = Buffer.from(key);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function callTool(name: string, args: Record<string, unknown>) {
  if (name === "get_writing_guide") return text(WRITING_GUIDE);

  if (name === "list_posts") {
    // GitHub has posts published since the last deploy; fall back to the built list
    const posts = await readPublishedPosts().catch(() => builtPosts);
    return text(posts.map((p) => `${p.date} · ${p.category} · ${p.title}\n${p.summary}\n${site.url}/blog/${p.slug}`).join("\n\n"));
  }

  if (name === "publish_post") {
    if (redis) {
      const day = new Date().toISOString().slice(0, 10);
      const hits = await redis.incr(`mcp:publish:${day}`);
      if (hits === 1) await redis.expire(`mcp:publish:${day}`, 60 * 60 * 24);
      if (hits > 5) return text("That's five posts today already. Try again tomorrow.", true);
    }
    try {
      const { url } = await publishPost(validateDraft(args));
      return text(`Published. It will be live at ${url} in about a minute, once Vercel finishes deploying.`);
    } catch (error) {
      if (error instanceof PublishError) return text(error.message, true);
      console.error("[mcp] publish failed", error);
      return text("Publishing failed on the server. Nothing was posted.", true);
    }
  }

  throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32602 });
}

async function handle(req: RpcRequest) {
  switch (req.method) {
    case "initialize": {
      const asked = String(req.params?.protocolVersion ?? "");
      return {
        protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "gokul-blog", title: "Gokul's blog", version: "1.0.0" },
        instructions: WRITING_GUIDE,
      };
    }
    case "ping":
      return {};
    case "tools/list":
      return { tools: TOOLS };
    case "tools/call": {
      const name = String(req.params?.name ?? "");
      const args = (req.params?.arguments ?? {}) as Record<string, unknown>;
      return callTool(name, args);
    }
    default:
      throw Object.assign(new Error(`Method not found: ${req.method}`), { code: -32601 });
  }
}

async function respond(message: RpcRequest) {
  // notifications get no reply
  if (message.id === undefined || message.id === null) return null;
  try {
    return { jsonrpc: "2.0", id: message.id, result: await handle(message) };
  } catch (error) {
    const { code = -32603, message: msg = "Internal error" } = error as { code?: number; message?: string };
    return { jsonrpc: "2.0", id: message.id, error: { code, message: msg } };
  }
}

export async function POST(req: Request, ctx: RouteContext<"/api/mcp/[key]">) {
  if (!authorized((await ctx.params).key)) return new Response("Not found", { status: 404 });

  const payload = (await req.json().catch(() => null)) as RpcRequest | RpcRequest[] | null;
  if (!payload || typeof payload !== "object") {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 });
  }

  const replies = (await Promise.all((Array.isArray(payload) ? payload : [payload]).map(respond))).filter(Boolean);
  if (!replies.length) return new Response(null, { status: 202 });
  return Response.json(Array.isArray(payload) ? replies : replies[0]);
}

// no server-initiated stream and no sessions to end
export async function GET(_req: Request, ctx: RouteContext<"/api/mcp/[key]">) {
  if (!authorized((await ctx.params).key)) return new Response("Not found", { status: 404 });
  return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
}
