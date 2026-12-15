import type { Metadata } from "next";
import { AuditTool } from "@/components/AuditTool";

export const metadata: Metadata = {
  title: "Free website check",
  description: "Free instant website check: score your site on speed basics, security and SEO structure in about 10 seconds. No sign-up.",
  alternates: { canonical: "/free-audit" },
};

export default function FreeAuditPage() {
  return (
    <section className="grid-bg relative min-h-[70vh] overflow-hidden">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-lavender/50 blur-3xl" />
      <div className="container-x relative py-16 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="badge">Free · no sign-up · ~10 seconds</span>
          <h1 className="title-display mt-6 text-[clamp(2.5rem,6vw,4.5rem)]">Is your website losing you customers?</h1>
          <p className="lead mx-auto mt-6 max-w-2xl">Get an instant score for speed basics, security and SEO structure, with plain-English explanations of what to fix.</p>
        </div>
        <div className="mt-12"><AuditTool /></div>
      </div>
    </section>
  );
}
