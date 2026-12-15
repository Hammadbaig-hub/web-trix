import "server-only";
import { getRedis } from "./store";

// Fixed-window limiter to slow down spam and abuse.
// Shared across all servers when Upstash Redis is connected; in-memory otherwise.
const hits = new Map<string, number[]>();

function memoryLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) {
    hits.set(key, arr);
    return false;
  }
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return true;
}

export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return memoryLimit(key, limit, windowMs);
  try {
    const bucket = `wtx:rl:${key}:${Math.floor(Date.now() / windowMs)}`;
    const [count] = await redis.multi().incr(bucket).pexpire(bucket, windowMs).exec<[number, number]>();
    return count <= limit;
  } catch (err) {
    console.error("Rate limit check failed, falling back to memory", err);
    return memoryLimit(key, limit, windowMs);
  }
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}
