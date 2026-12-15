import type { Metadata } from "next";
import { Suspense } from "react";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { loadDashboard } from "@/lib/store";
import { LoginForm, Dashboard } from "./ui";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

async function Gate() {
  if (!adminConfigured()) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white p-8">
        <h1 className="font-display text-2xl font-bold">Set up your admin password</h1>
        <p className="mt-3 text-sm text-muted">Create a file named <code className="rounded bg-soft px-1.5 py-0.5">.env.local</code> in the project folder with this line, then restart the server:</p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-ink p-4 text-sm text-white">ADMIN_PASSWORD=choose-a-long-password</pre>
        <p className="mt-3 text-xs text-muted">Use at least 8 characters.</p>
      </div>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;
  const { leads, now } = await loadDashboard();
  return <Dashboard leads={leads} now={now} />;
}

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-paper">
      <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
        <div className="px-4 py-10 sm:px-8"><Gate /></div>
      </Suspense>
    </div>
  );
}
