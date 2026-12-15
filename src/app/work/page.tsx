import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { WorkGrid } from "@/components/WorkGrid";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Work",
  description: "Case studies from Webtrix: platforms, stores and tools, honestly labelled as client projects or concept builds.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHero eyebrow="Portfolio · zero fake metrics" title="Fresh off the workbench." text="Honest “Client project” and “Concept build” labels. Open any case study to inspect every screen, the problem, and what we delivered." />
      <section className="section"><div className="container-x"><WorkGrid /></div></section>
      <CtaBand />
    </>
  );
}
