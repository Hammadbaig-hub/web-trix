"use server";

import { isAdmin } from "@/lib/auth";
import { runAudit } from "@/lib/audit";
import { waDigits } from "@/lib/phone";
import { PROSPECT_STATUSES, deleteProspect, saveProspect, updateProspect, type Prospect, type ProspectStatus } from "@/lib/prospects";

async function guard() {
  if (!(await isAdmin())) throw new Error("Your session expired. Please sign in again.");
}

/** Splits one pasted line into website, business name and phone.
 *  Accepts "site.com", "site.com, Business Name, 0300 1234567", tabs (from Excel/Sheets) or "|". */
function parseLine(line: string) {
  const parts = line.split(/\t|\||,/).map((s) => s.trim()).filter(Boolean);
  let url = "";
  let phone = "";
  const name: string[] = [];
  for (const p of parts) {
    if (!url && /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/\S*)?$/i.test(p)) url = p;
    else if (!phone && (p.match(/\d/g) ?? []).length >= 10 && /^[+\d\s()-]+$/.test(p)) phone = p;
    else name.push(p);
  }
  return { url, phone, business: name.join(", ").slice(0, 80) };
}

export type CheckResult = { ok: true; prospect: Prospect } | { ok: false; line: string; error: string };

export async function checkProspect(line: string): Promise<CheckResult> {
  await guard();
  const clean = line.trim().slice(0, 300);
  const { url, phone, business } = parseLine(clean);
  if (!url) return { ok: false, line: clean, error: "No website address found on this line." };
  try {
    const r = await runAudit(url);
    const rank = { fail: 0, warn: 1 } as const;
    const issues = r.checks
      .filter((c) => c.status !== "pass")
      .sort((a, b) => rank[a.status as "fail" | "warn"] - rank[b.status as "fail" | "warn"] || b.weight - a.weight)
      .map((c) => ({ id: c.id, status: c.status as "fail" | "warn", label: c.label }));
    const prospect = await saveProspect({
      host: r.host,
      url: r.finalUrl,
      business: business || undefined,
      phone: waDigits(phone) || undefined,
      score: r.score,
      grade: r.grade,
      platform: r.facts.platform,
      jsOnly: r.facts.jsOnly,
      issues,
    });
    return { ok: true, prospect };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    const friendly = /fetch failed|ENOTFOUND|aborted|timeout|EAI_AGAIN|ECONN/i.test(msg) || !msg ? "Couldn’t reach this website (it may be down or blocking checks)." : msg;
    return { ok: false, line: clean, error: friendly };
  }
}

export async function setProspectStatus(id: string, status: string) {
  await guard();
  if (!PROSPECT_STATUSES.includes(status as ProspectStatus)) return null;
  return updateProspect(id, { status: status as ProspectStatus, ...(status === "contacted" ? { contactedAt: new Date().toISOString() } : {}) });
}

export async function markContacted(id: string) {
  await guard();
  return updateProspect(id, { status: "contacted", contactedAt: new Date().toISOString() });
}

export async function saveProspectDetails(id: string, data: { notes?: string; business?: string; phone?: string }) {
  await guard();
  return updateProspect(id, {
    notes: data.notes?.slice(0, 2000),
    business: data.business?.trim().slice(0, 80) || undefined,
    phone: waDigits(data.phone) || undefined,
  });
}

export async function removeProspect(id: string) {
  await guard();
  await deleteProspect(id);
}
