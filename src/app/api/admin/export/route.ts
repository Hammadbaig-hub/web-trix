import { isAdmin } from "@/lib/auth";
import { listLeads } from "@/lib/store";

const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
  if (!(await isAdmin())) return new Response("Not signed in", { status: 401 });
  const leads = await listLeads();
  const cols = ["ref", "createdAt", "type", "status", "score", "name", "email", "phone", "company", "country", "services", "budget", "timeline", "source", "auditUrl", "auditScore", "details", "notes"] as const;
  const rows = [cols.join(","), ...leads.map((l) => cols.map((c) => cell(c === "services" ? l.services.join("; ") : l[c])).join(","))];
  return new Response(rows.join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="webtrix-leads.csv"` },
  });
}
