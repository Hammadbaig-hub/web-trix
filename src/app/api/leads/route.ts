import { addLead } from "@/lib/store";
import { notifyNewLead } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { services } from "@/data/services";
import { budgetOptions, timelineOptions } from "@/data/site";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  if (!(await rateLimit("lead:" + clientIp(req), 6, 10 * 60_000))) {
    return Response.json({ ok: false, error: "Too many submissions. Please try again in a few minutes." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  // Honeypot field: real visitors never fill it.
  if (str(body.website)) return Response.json({ ok: true, ref: "WTX-OK" });

  const name = str(body.name, 120);
  const email = str(body.email, 160);
  if (!name || !EMAIL.test(email)) {
    return Response.json({ ok: false, error: "Please add your name and a valid email." }, { status: 400 });
  }
  if (body.consent !== true) {
    return Response.json({ ok: false, error: "Please agree to be contacted about your project." }, { status: 400 });
  }
  const valid = new Set(services.map((s) => s.name).concat("Not sure yet"));
  const chosen = Array.isArray(body.services) ? body.services.filter((s): s is string => typeof s === "string" && valid.has(s)) : [];
  const type = body.type === "audit" ? "audit" : "brief";

  let lead;
  try {
  lead = await addLead({
    type,
    name,
    email,
    phone: str(body.phone, 40),
    company: str(body.company, 120),
    country: str(body.country, 80),
    contactPref: str(body.contactPref, 20),
    services: chosen,
    details: str(body.details, 4000),
    refUrl: str(body.refUrl, 300),
    budget: budgetOptions.includes(str(body.budget)) ? str(body.budget) : undefined,
    timeline: timelineOptions.includes(str(body.timeline)) ? str(body.timeline) : undefined,
    source: str(body.source, 80),
    auditUrl: str(body.auditUrl, 300) || undefined,
    auditScore: typeof body.auditScore === "number" ? Math.max(0, Math.min(100, Math.round(body.auditScore))) : undefined,
  });
  } catch (err) {
    console.error("Saving lead failed", err);
    return Response.json({ ok: false, error: "We couldn’t save your brief just now. Please email us directly and we’ll reply within one business day." }, { status: 500 });
  }
  await notifyNewLead(lead);
  return Response.json({ ok: true, ref: lead.ref });
}
