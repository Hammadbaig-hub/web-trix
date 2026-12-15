import { aiAnswer, type ChatTurn } from "@/lib/ai-assistant";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!(await rateLimit("chat:" + clientIp(req), 25, 10 * 60_000))) {
    return Response.json({ text: "You’re asking faster than we can answer. Give it a minute, or send a brief and a human will reply." }, { status: 429 });
  }
  let q = "";
  let history: ChatTurn[] = [];
  try {
    const body = await req.json();
    q = String(body.q ?? "").trim().slice(0, 500);
    if (Array.isArray(body.history)) {
      history = body.history
        .filter((m: unknown): m is ChatTurn => !!m && typeof m === "object" && ((m as ChatTurn).from === "me" || (m as ChatTurn).from === "bot") && typeof (m as ChatTurn).text === "string")
        .slice(-6);
    }
  } catch {
    return Response.json({ text: "Sorry, I didn’t catch that." }, { status: 400 });
  }
  if (!q) return Response.json({ text: "Ask me anything about our services, timelines or how we work." });
  return Response.json(await aiAnswer(q, history));
}
