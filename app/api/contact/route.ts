import { headers } from "next/headers";
import { redis } from "@/lib/redis";
import { decodeEmail } from "@/lib/email";

const NEEDS = ["Website", "AI agent or automation", "Mobile app", "SaaS or web app", "Something else"];
const WHENS = ["As soon as possible", "In 1–3 months", "Flexible"];

type Submission = {
  name: string;
  email: string;
  company: string;
  need: string;
  when: string;
  budget: string;
  currency: "USD" | "INR";
  details: string;
};

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });

  // honeypot: people never see this field, bots fill it in
  if (clean(body.website, 200)) return Response.json({ ok: true });

  const entry: Submission = {
    name: clean(body.name, 120),
    email: clean(body.email, 200),
    company: clean(body.company, 120),
    need: clean(body.need, 60),
    when: clean(body.when, 60),
    budget: clean(body.budget, 30),
    currency: body.currency === "INR" ? "INR" : "USD",
    details: clean(body.details, 5000),
  };

  if (!entry.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email) || !entry.details) {
    return Response.json({ error: "Name, a valid email and a note are required." }, { status: 400 });
  }
  if (!NEEDS.includes(entry.need) || !WHENS.includes(entry.when)) {
    return Response.json({ error: "Pick what you need and when." }, { status: 400 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (!redis && !resendKey) {
    // nowhere to deliver it; the form falls back to the visitor's mail app
    return Response.json({ error: "unavailable" }, { status: 503 });
  }

  if (redis) {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const hits = await redis.incr(`contact:rate:${ip}`);
    if (hits === 1) await redis.expire(`contact:rate:${ip}`, 60 * 60);
    if (hits > 5) {
      return Response.json({ error: "Too many messages. Try email instead." }, { status: 429 });
    }
    await redis.lpush("contact:submissions", JSON.stringify({ ...entry, at: new Date().toISOString() }));
  }

  if (resendKey) {
    const text = [
      `From: ${entry.name} <${entry.email}>${entry.company ? ` · ${entry.company}` : ""}`,
      `Need: ${entry.need}`,
      `When: ${entry.when}`,
      `Budget: ${entry.budget ? `${entry.currency} ${entry.budget}` : "—"}`,
      "",
      entry.details,
    ].join("\n");
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
        to: process.env.CONTACT_TO ?? decodeEmail(),
        reply_to: entry.email,
        subject: `New project: ${entry.need} from ${entry.name}`,
        text,
      }),
    });
    if (!res.ok && !redis) return Response.json({ error: "unavailable" }, { status: 503 });
  }

  return Response.json({ ok: true });
}
