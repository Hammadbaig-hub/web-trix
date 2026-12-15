import { runAudit } from "@/lib/audit";
import { rulesReport } from "@/lib/audit-report";
import { aiOn } from "@/lib/ai-assistant";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!(await rateLimit("audit:" + clientIp(req), 8, 10 * 60_000))) {
    return Response.json({ ok: false, error: "You’ve run a lot of checks. Please wait a few minutes." }, { status: 429 });
  }
  let url = "";
  try {
    url = String((await req.json()).url ?? "").slice(0, 300);
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  if (!url) return Response.json({ ok: false, error: "Enter your website address." }, { status: 400 });
  try {
    const result = await runAudit(url);
    // The built-in report arrives instantly; when AI is on, the page asks for the AI-written one next.
    return Response.json({ ok: true, result, report: rulesReport(result), ai: aiOn() });
  } catch (err) {
    const msg = err instanceof Error && !/fetch failed|ENOTFOUND|aborted|timeout/i.test(err.message)
      ? err.message
      : "We couldn’t reach that website. Check the address, or the site may be blocking automated checks.";
    return Response.json({ ok: false, error: msg }, { status: 422 });
  }
}
