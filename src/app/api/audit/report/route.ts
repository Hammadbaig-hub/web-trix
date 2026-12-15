import { z } from "zod";
import { aiReport } from "@/lib/audit-report";
import type { AuditResult } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

// Accepts the result of a check the visitor just ran, and returns an AI-written report.
// The shape is validated and sizes are capped so this can't be used as a general AI endpoint.
const text = (max: number) => z.string().max(max);
const resultSchema = z.object({
  url: text(400), finalUrl: text(400), host: text(255),
  score: z.number().min(0).max(100), grade: text(2), timeMs: z.number().min(0).max(120_000), sizeKb: z.number().min(0).max(100_000),
  groups: z.array(z.object({ name: text(30), score: z.number().min(0).max(100) })).max(10),
  facts: z.object({
    title: text(200), description: text(400), platform: text(60), words: z.number().min(0), jsOnly: z.boolean(),
    preview: text(400), schemaTypes: z.array(text(60)).max(15), aiBotsBlocked: z.array(text(40)).max(12),
  }),
  checks: z.array(z.object({
    id: text(30), group: text(30), label: text(100), status: z.enum(["pass", "warn", "fail"]), detail: text(400), fix: text(300), weight: z.number().min(0).max(20),
  })).max(40),
});

export async function POST(req: Request) {
  if (!(await rateLimit("audit-ai:" + clientIp(req), 8, 10 * 60_000))) {
    return Response.json({ ok: false, error: "Too many requests. Please wait a few minutes." }, { status: 429 });
  }
  let parsed;
  try {
    parsed = resultSchema.safeParse((await req.json()).result);
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  if (!parsed.success) return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  const report = await aiReport(parsed.data as AuditResult);
  return Response.json({ ok: true, report });
}
