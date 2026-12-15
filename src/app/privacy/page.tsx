import type { Metadata } from "next";
import { site } from "@/data/site";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Privacy policy", description: "How Webtrix handles the information you send us.", alternates: { canonical: "/privacy" } };

const sections: [string, string][] = [
  ["What we collect", "When you send a project brief or request a website fix plan, we collect the details you type in: your name, email, and optionally phone, company, country, project details, budget and timeline. When you run the free website check, we fetch the public homepage of the address you enter."],
  ["Why we collect it", "Only to reply to you about your project, prepare a quote, and deliver the work you ask for."],
  ["What we never do", "We never sell your details, never add you to marketing lists without asking, and never share your project information with other clients. We sign an NDA on request."],
  ["Saved progress", "The project brief form saves your progress in your own browser (local storage) so you don’t lose it. It is deleted from your browser when you submit. You can clear it at any time by clearing your browser data."],
  ["How long we keep it", "We keep enquiries for as long as needed to handle your project and our records. Ask us and we will delete your enquiry."],
  ["Your rights", `You can ask to see, correct or delete the information we hold about you. Email ${site.email}.`],
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Privacy" title="Your information, handled with care." />
      <section className="section">
        <div className="container-x max-w-3xl space-y-8">
          {sections.map(([h, p]) => (
            <div key={h}><h2 className="font-display text-xl font-bold">{h}</h2><p className="mt-2 leading-relaxed text-muted">{p}</p></div>
          ))}
          <p className="text-sm text-muted">Last updated: December 2026.</p>
        </div>
      </section>
    </>
  );
}
