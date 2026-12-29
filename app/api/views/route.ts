import { userAgent } from "next/server";
import { views } from "@/lib/views";

export async function GET() {
  return Response.json({ views: await views() });
}

/** A new visit. Search engines and other bots see the number without adding to it. */
export async function POST(request: Request) {
  return Response.json({ views: await views({ add: !userAgent(request).isBot }) });
}
