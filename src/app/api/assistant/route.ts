import { answer } from "@/lib/assistant";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!(await rateLimit("chat:" + clientIp(req), 40, 10 * 60_000))) {
    return Response.json({ text: "You’re asking faster than we can answer. Give it a minute, or send a brief and a human will reply." }, { status: 429 });
  }
  let q = "";
  try {
    q = String((await req.json()).q ?? "").slice(0, 500);
  } catch {
    return Response.json({ text: "Sorry, I didn’t catch that." }, { status: 400 });
  }
  return Response.json(answer(q));
}
