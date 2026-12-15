import type { Metadata } from "next";
import { Suspense } from "react";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { listProspects } from "@/lib/prospects";
import { site } from "@/data/site";
import { LoginForm } from "../ui";
import { Outreach } from "./ui";

export const metadata: Metadata = { title: "Outreach", robots: { index: false, follow: false } };

async function Gate() {
  if (!adminConfigured()) return <p className="text-center text-muted">Set ADMIN_PASSWORD first (see /admin).</p>;
  if (!(await isAdmin())) return <LoginForm />;
  return <Outreach initial={await listProspects()} siteUrl={site.url} />;
}

export default function OutreachPage() {
  return (
    <div className="min-h-screen bg-paper">
      <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
        <div className="px-4 py-10 sm:px-8"><Gate /></div>
      </Suspense>
    </div>
  );
}
