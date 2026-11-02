import { randomUUID } from "node:crypto";
import type { Fields } from "@/lib/blog/publish";
import { redis } from "@/lib/redis";

// Unpublished posts live in Redis (one hash), so saving a draft never touches the repo.

const KEY = "blog:drafts";

export type StoredDraft = Fields & { id: string; updatedAt: string };

export const draftsEnabled = () => redis !== null;

export async function listDrafts(): Promise<StoredDraft[]> {
  if (!redis) return [];
  const all = (await redis.hgetall<Record<string, StoredDraft>>(KEY)) ?? {};
  return Object.values(all).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getDraft(id: string) {
  return redis ? redis.hget<StoredDraft>(KEY, id) : null;
}

export async function putDraft(fields: Fields, id?: string) {
  if (!redis) throw new Error("Drafts need Redis.");
  const draft: StoredDraft = { ...fields, id: id ?? randomUUID().slice(0, 8), updatedAt: new Date().toISOString() };
  await redis.hset(KEY, { [draft.id]: draft });
  return draft.id;
}

export async function removeDraft(id: string) {
  if (redis) await redis.hdel(KEY, id);
}
