import { runAudit } from "@/lib/audit";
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
    return Response.json({ ok: true, result });
  } catch (err) {
    const msg = err instanceof Error && !/fetch failed|ENOTFOUND|aborted|timeout/i.test(err.message)
      ? err.message
      : "We couldn’t reach that website. Check the address, or the site may be blocking automated checks.";
    return Response.json({ ok: false, error: msg }, { status: 422 });
  }
}
