import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { getRedis } from "./store";
import type { ProspectIssue } from "./outreach-message";

export const PROSPECT_STATUSES = ["new", "contacted", "replied", "won", "not-interested"] as const;
export type ProspectStatus = (typeof PROSPECT_STATUSES)[number];

export type Prospect = {
  id: string;
  host: string;
  url: string;
  business?: string;
  phone?: string;
  createdAt: string;
  checkedAt: string;
  contactedAt?: string;
  status: ProspectStatus;
  score: number;
  grade: string;
  platform: string;
  jsOnly: boolean;
  issues: (ProspectIssue & { label: string })[];
  notes?: string;
};

const INDEX = "wtx:prospects";
const key = (id: string) => `wtx:prospect:${id}`;
const hostKey = (host: string) => `wtx:prospect-host:${host}`;

/* Local file for development without a database. */
const FILE = path.join(process.env.DATA_DIR ?? path.join(process.cwd(), "data"), "prospects.json");
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}
async function readAll(): Promise<Prospect[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Prospect[];
  } catch {
    return [];
  }
}
async function writeAll(list: Prospect[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = FILE + "." + randomBytes(4).toString("hex");
  await fs.writeFile(tmp, JSON.stringify(list, null, 2));
  await fs.rename(tmp, FILE);
}
function assertWritable() {
  if (process.env.VERCEL) throw new Error("Database is not connected. Connect Upstash Redis to this Vercel project.");
}

/** Saves a checked site. A site that is already on the list is updated (score refreshed), not duplicated. */
export async function saveProspect(input: Omit<Prospect, "id" | "createdAt" | "status" | "checkedAt">): Promise<Prospect> {
  const now = new Date().toISOString();
  const redis = getRedis();
  if (redis) {
    const existingId = await redis.get<string>(hostKey(input.host));
    const existing = existingId ? await redis.get<Prospect>(key(existingId)) : null;
    const p: Prospect = existing
      ? { ...existing, ...input, business: input.business || existing.business, phone: input.phone || existing.phone, checkedAt: now }
      : { ...input, id: randomBytes(8).toString("hex"), createdAt: now, checkedAt: now, status: "new" };
    await redis.multi().set(key(p.id), p).set(hostKey(p.host), p.id).zadd(INDEX, { score: Date.parse(p.createdAt), member: p.id }).exec();
    return p;
  }
  assertWritable();
  return serial(async () => {
    const list = await readAll();
    const i = list.findIndex((x) => x.host === input.host);
    const p: Prospect = i >= 0
      ? { ...list[i], ...input, business: input.business || list[i].business, phone: input.phone || list[i].phone, checkedAt: now }
      : { ...input, id: randomBytes(8).toString("hex"), createdAt: now, checkedAt: now, status: "new" };
    if (i >= 0) list[i] = p;
    else list.unshift(p);
    await writeAll(list);
    return p;
  });
}

export async function listProspects(): Promise<Prospect[]> {
  const redis = getRedis();
  if (redis) {
    const ids = await redis.zrange<string[]>(INDEX, 0, -1, { rev: true });
    const out: Prospect[] = [];
    for (let i = 0; i < ids.length; i += 200) {
      const rows = await redis.mget<(Prospect | null)[]>(...ids.slice(i, i + 200).map(key));
      rows.forEach((r) => r && out.push(r));
    }
    return out;
  }
  return readAll();
}

export async function updateProspect(id: string, patch: Partial<Pick<Prospect, "status" | "notes" | "contactedAt" | "business" | "phone">>) {
  const redis = getRedis();
  if (redis) {
    const cur = await redis.get<Prospect>(key(id));
    if (!cur) return null;
    const next = { ...cur, ...patch };
    await redis.set(key(id), next);
    return next;
  }
  assertWritable();
  return serial(async () => {
    const list = await readAll();
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) return null;
    list[i] = { ...list[i], ...patch };
    await writeAll(list);
    return list[i];
  });
}

export async function deleteProspect(id: string) {
  const redis = getRedis();
  if (redis) {
    const cur = await redis.get<Prospect>(key(id));
    const tx = redis.multi().del(key(id)).zrem(INDEX, id);
    if (cur) tx.del(hostKey(cur.host));
    await tx.exec();
    return;
  }
  assertWritable();
  return serial(async () => writeAll((await readAll()).filter((x) => x.id !== id)));
}
