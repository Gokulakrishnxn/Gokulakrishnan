import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { redis } from "@/lib/redis";

// One owner, one password (ADMIN_PASSWORD). A signed cookie keeps the session for two weeks;
// changing the password signs every session out.

const COOKIE = "gk_admin";
const DAYS = 14;
const MAX_TRIES = 5;

function password() {
  const value = process.env.ADMIN_PASSWORD;
  return value && value.length >= 12 ? value : null;
}

export const adminEnabled = () => password() !== null;

function sign(value: string) {
  return createHmac("sha256", `gk-admin:${password()}`).update(value).digest("base64url");
}

function same(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export async function isAdmin() {
  if (!adminEnabled()) return false;
  const [expires, signature] = (await cookies()).get(COOKIE)?.value.split(".") ?? [];
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return same(signature, sign(expires));
}

// for pages behind the login: send anyone else to the login form
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

export async function signIn(input: string): Promise<string | null> {
  const secret = password();
  if (!secret) return "The dashboard isn't set up.";

  // five tries per address every 15 minutes
  if (redis) {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const key = `admin:login:${ip}`;
    const tries = await redis.incr(key);
    if (tries === 1) await redis.expire(key, 15 * 60);
    if (tries > MAX_TRIES) return "Too many tries. Wait 15 minutes.";
  }
  if (!same(input, secret)) return "That's not the password.";

  const expires = String(Date.now() + DAYS * 86_400_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: DAYS * 86_400,
  });
  return null;
}

export async function signOut() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}
