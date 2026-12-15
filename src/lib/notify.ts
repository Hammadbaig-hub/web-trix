import "server-only";
import type { Lead } from "./store";
import { site } from "@/data/site";

// Instant alerts for every new lead. Each channel is optional and switched on by its env vars:
// - Telegram: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID (several chat ids can be comma-separated)
// - Webhook:  LEAD_WEBHOOK_URL (Slack, Discord, Make, n8n or Zapier incoming webhook)
// A failing alert never blocks or breaks the visitor's form submission.

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const scoreIcon = { hot: "🔥 HOT", warm: "🟠 WARM", cool: "🔵 COOL" } as const;

function digits(phone?: string) {
  let d = (phone ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0") && d.length === 11) d = "92" + d.slice(1); // Pakistani local format 03xx…
  return d.length >= 10 ? d : "";
}

function telegramMessage(lead: Lead) {
  const lines = [
    `<b>${scoreIcon[lead.score]} · New ${lead.type === "audit" ? "fix-plan request" : "project brief"}</b>`,
    `Ref <code>${esc(lead.ref)}</code>`,
    "",
    `👤 <b>${esc(lead.name)}</b>${lead.company ? ` · ${esc(lead.company)}` : ""}${lead.country ? ` · ${esc(lead.country)}` : ""}`,
    `✉️ ${esc(lead.email)}`,
    lead.phone ? `📞 ${esc(lead.phone)}${lead.contactPref ? ` (prefers ${esc(lead.contactPref)})` : ""}` : "",
    lead.services.length ? `🧩 ${esc(lead.services.join(", "))}` : "",
    lead.budget || lead.timeline ? `💰 ${esc(lead.budget ?? "—")} · ⏱ ${esc(lead.timeline ?? "—")}` : "",
    lead.auditUrl ? `🌐 ${esc(lead.auditUrl)}${lead.auditScore != null ? ` · score ${lead.auditScore}/100` : ""}` : "",
    lead.details ? `\n📝 ${esc(lead.details.slice(0, 700))}${lead.details.length > 700 ? "…" : ""}` : "",
    lead.source ? `\n<i>Source: ${esc(lead.source)}</i>` : "",
  ];
  return lines.filter((l) => l !== "").join("\n");
}

async function sendTelegram(text: string, buttons: { text: string; url: string }[]) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chats = (process.env.TELEGRAM_CHAT_ID ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!token || !chats.length) return { ok: false, reason: "Telegram is not set up (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID missing)." };
  const results = await Promise.all(
    chats.map(async (chat_id) => {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id,
          text,
          parse_mode: "HTML",
          link_preview_options: { is_disabled: true },
          reply_markup: buttons.length ? { inline_keyboard: [buttons] } : undefined,
        }),
        signal: AbortSignal.timeout(6000),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string };
      return data.ok ? "" : data.description || `HTTP ${res.status}`;
    })
  );
  const failed = results.filter(Boolean);
  return failed.length ? { ok: false, reason: `Telegram refused: ${failed.join("; ")}` } : { ok: true, reason: "" };
}

async function sendWebhook(lead: Lead) {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return;
  const text = `New ${lead.type} lead ${lead.ref} (${lead.score.toUpperCase()}): ${lead.name} <${lead.email}> · ${lead.services.join(", ") || "n/a"} · ${lead.budget ?? ""} ${lead.timeline ?? ""}${lead.auditUrl ? " · " + lead.auditUrl : ""}`;
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, content: text, lead }),
    signal: AbortSignal.timeout(5000),
  });
}

function leadButtons(lead: Lead) {
  const buttons = [{ text: "Open dashboard", url: `${site.url}/admin` }];
  const wa = digits(lead.phone);
  if (wa) buttons.push({ text: "WhatsApp them", url: `https://wa.me/${wa}?text=${encodeURIComponent(`Hi ${lead.name.split(" ")[0]}, this is Webtrix about your request ${lead.ref}.`)}` });
  return buttons;
}

export async function notifyNewLead(lead: Lead) {
  const jobs = await Promise.allSettled([
    sendTelegram(telegramMessage(lead), leadButtons(lead)).then((r) => { if (!r.ok && !r.reason.includes("not set up")) throw new Error(r.reason); }),
    sendWebhook(lead),
  ]);
  for (const j of jobs) if (j.status === "rejected") console.error("Lead alert failed:", j.reason instanceof Error ? j.reason.message : j.reason);
}

/** Sends a sample alert so the owner can confirm Telegram works. */
export async function sendTestAlert() {
  return sendTelegram(
    `<b>✅ Webtrix alerts are working</b>\nNew leads from ${esc(site.url.replace(/^https?:\/\//, ""))} will arrive here instantly.`,
    [{ text: "Open dashboard", url: `${site.url}/admin` }]
  );
}
