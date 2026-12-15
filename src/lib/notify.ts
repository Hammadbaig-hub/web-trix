import "server-only";
import type { Lead } from "./store";

// Optional: instant notification for every new lead.
// Set LEAD_WEBHOOK_URL to a Slack, Discord, Make, n8n or Zapier incoming webhook.
export async function notifyNewLead(lead: Lead) {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return;
  const text = `New ${lead.type} lead ${lead.ref} (${lead.score.toUpperCase()}): ${lead.name} <${lead.email}> · ${lead.services.join(", ") || "n/a"} · ${lead.budget ?? ""} ${lead.timeline ?? ""}${lead.auditUrl ? " · " + lead.auditUrl : ""}`;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, content: text, lead }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error("Lead webhook failed", err);
  }
}
