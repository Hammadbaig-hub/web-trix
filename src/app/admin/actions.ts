"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";
import { checkPassword, clearAdminSession, isAdmin, setAdminSession } from "@/lib/auth";
import { deleteLead, updateLead, type LeadStatus } from "@/lib/store";

const STATUSES: LeadStatus[] = ["new", "contacted", "proposal", "won", "lost"];

export async function login(_: { error: string }, form: FormData) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!(await rateLimit("login:" + ip, 8, 15 * 60_000))) return { error: "Too many attempts. Try again in 15 minutes." };
  await new Promise((r) => setTimeout(r, 400)); // slow down guessing
  if (!checkPassword(String(form.get("password") ?? ""))) return { error: "Wrong password." };
  await setAdminSession();
  revalidatePath("/admin", "layout");
  return { error: "" };
}

export async function logout() {
  await clearAdminSession();
  revalidatePath("/admin", "layout");
}

export async function setStatus(id: string, status: string) {
  if (!(await isAdmin())) throw new Error("Not signed in");
  if (!STATUSES.includes(status as LeadStatus)) return;
  await updateLead(id, { status: status as LeadStatus });
  revalidatePath("/admin", "layout");
}

export async function saveNotes(id: string, notes: string) {
  if (!(await isAdmin())) throw new Error("Not signed in");
  await updateLead(id, { notes: notes.slice(0, 4000) });
  revalidatePath("/admin", "layout");
}

export async function removeLead(id: string) {
  if (!(await isAdmin())) throw new Error("Not signed in");
  await deleteLead(id);
  revalidatePath("/admin", "layout");
}

export async function testAlert() {
  if (!(await isAdmin())) throw new Error("Not signed in");
  const { sendTestAlert } = await import("@/lib/notify");
  try {
    const r = await sendTestAlert();
    return r.ok ? "Test alert sent. Check Telegram." : r.reason;
  } catch {
    return "Couldn’t reach Telegram. Try again in a minute.";
  }
}
