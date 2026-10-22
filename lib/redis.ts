import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

// null when env vars are missing, so local dev works without a database
export const redis = url && token ? new Redis({ url, token }) : null;

export const VISITOR_COOKIE = "gk_vid";
