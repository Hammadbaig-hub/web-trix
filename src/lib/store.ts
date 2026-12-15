import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { Redis } from "@upstash/redis";

// Lead storage.
// - On Vercel (and anywhere Upstash Redis env vars are set): Upstash Redis.
// - On your own computer without those vars: a local JSON file in ./data.

export type LeadStatus = "new" | "contacted" | "proposal" | "won" | "lost";
export type LeadType = "brief" | "audit";

export type Lead = {
  id: string;
  ref: string;
  type: LeadType;
  createdAt: string;
  status: LeadStatus;
  score: "hot" | "warm" | "cool";
  name: string;
  email: string;
  phone?: string;
  company?: string;
  country?: string;
  contactPref?: string;
  services: string[];
  details?: string;
  refUrl?: string;
  budget?: string;
  timeline?: string;
  source?: string;
  auditUrl?: string;
  auditScore?: number;
  notes?: string;
};

/* ---------------- Redis ---------------- */

let redisClient: Redis | null | undefined;
export function getRedis(): Redis | null {
  if (redisClient !== undefined) return redisClient;
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  redisClient = url && token ? new Redis({ url, token }) : null;
  return redisClient;
}

const INDEX = "wtx:leads"; // sorted set: member = lead id, score = created time
const leadKey = (id: string) => `wtx:lead:${id}`;

/* ---------------- Local file (development only) ---------------- */

const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "leads.json");

let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

async function readFile(): Promise<Lead[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Lead[];
  } catch {
    return [];
  }
}

async function writeFile(leads: Lead[]) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = FILE + "." + randomBytes(4).toString("hex");
  await fs.writeFile(tmp, JSON.stringify(leads, null, 2));
  await fs.rename(tmp, FILE);
}

function assertWritableHost() {
  if (process.env.VERCEL) {
    throw new Error("Lead database is not connected. Connect Upstash Redis to this Vercel project.");
  }
}

/* ---------------- Public API ---------------- */

export function makeRef() {
  return "WTX-" + randomBytes(2).toString("hex").toUpperCase() + "-" + String(Date.now()).slice(-3);
}

export function scoreLead(budget?: string, timeline?: string): Lead["score"] {
  let s = 0;
  if (budget === "$5,000+") s += 3;
  else if (budget === "$1,500 to $5,000") s += 2;
  else if (budget === "$500 to $1,500") s += 1;
  if (timeline === "As soon as possible" || timeline === "Within 1 month") s += 2;
  else if (timeline === "1 to 3 months") s += 1;
  return s >= 4 ? "hot" : s >= 2 ? "warm" : "cool";
}

export async function addLead(input: Omit<Lead, "id" | "ref" | "createdAt" | "status" | "score"> & { score?: Lead["score"] }) {
  const now = Date.now();
  const lead: Lead = {
    ...input,
    id: randomBytes(8).toString("hex"),
    ref: makeRef(),
    createdAt: new Date(now).toISOString(),
    status: "new",
    score: input.score ?? scoreLead(input.budget, input.timeline),
  };
  const redis = getRedis();
  if (redis) {
    await redis.multi().set(leadKey(lead.id), lead).zadd(INDEX, { score: now, member: lead.id }).exec();
    return lead;
  }
  assertWritableHost();
  return serial(async () => {
    const leads = await readFile();
    leads.unshift(lead);
    await writeFile(leads);
    return lead;
  });
}

export async function listLeads(): Promise<Lead[]> {
  const redis = getRedis();
  if (redis) {
    const ids = await redis.zrange<string[]>(INDEX, 0, -1, { rev: true });
    if (!ids.length) return [];
    const leads: Lead[] = [];
    for (let i = 0; i < ids.length; i += 200) {
      const chunk = ids.slice(i, i + 200);
      const rows = await redis.mget<(Lead | null)[]>(...chunk.map(leadKey));
      rows.forEach((r) => r && leads.push(r));
    }
    return leads;
  }
  return readFile();
}

export async function loadDashboard() {
  return { leads: await listLeads(), now: Date.now() };
}

export async function updateLead(id: string, patch: Partial<Pick<Lead, "status" | "notes">>) {
  const redis = getRedis();
  if (redis) {
    const cur = await redis.get<Lead>(leadKey(id));
    if (!cur) return null;
    const next = { ...cur, ...patch };
    await redis.set(leadKey(id), next);
    return next;
  }
  assertWritableHost();
  return serial(async () => {
    const leads = await readFile();
    const i = leads.findIndex((l) => l.id === id);
    if (i === -1) return null;
    leads[i] = { ...leads[i], ...patch };
    await writeFile(leads);
    return leads[i];
  });
}

export async function deleteLead(id: string) {
  const redis = getRedis();
  if (redis) {
    await redis.multi().del(leadKey(id)).zrem(INDEX, id).exec();
    return;
  }
  assertWritableHost();
  return serial(async () => {
    const leads = await readFile();
    await writeFile(leads.filter((l) => l.id !== id));
  });
}
