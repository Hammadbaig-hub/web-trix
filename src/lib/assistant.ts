import { services } from "@/data/services";
import { faqs, universalTerms, site } from "@/data/site";

// A fast, private, on-site assistant that answers from Webtrix's own content.
// No external AI service and no cost. It hands over to a human for anything specific.
export type Reply = { text: string; links?: { href: string; label: string }[] };

type Doc = { keys: string[]; reply: Reply; intent?: boolean; service?: string; solo?: boolean };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%\s]/g, " ");

const docs: Doc[] = [
  ...services.map<Doc>((s) => ({
    service: s.name,
    keys: [s.name, s.short, s.id, ...s.tech, s.glance, ...(s.id === "ai" ? ["chatbot", "chat bot", "assistant", "gpt", "llm"] : [])].map(norm),
    reply: {
      text: `${s.name}: ${s.promise} Typical timeline: ${s.timeline} Included: ${s.included.slice(0, 2).join(" ")}`,
      links: [{ href: `/services/${s.id}`, label: `See ${s.short} scope` }, { href: `/contact?service=${s.id}`, label: "Start a brief" }],
    },
  })),
  ...faqs.map<Doc>(([q, a]) => ({ keys: [norm(q)], reply: { text: a } })),
  { intent: true, keys: ["price", "cost", "pricing", "budget", "how much", "quote", "rate", "charges", "fee"].map(norm), reply: { text: "Every project gets a fixed, written, scope-based quote, so there are no surprise hourly bills. Focused projects are paid 50% to start and 50% before handover. Bigger builds use milestones such as 30/40/30. Share your idea in the brief and you get a clear quote within one business day.", links: [{ href: "/pricing", label: "How pricing works" }, { href: "/contact", label: "Get my quote" }] } },
  { intent: true, keys: ["time", "timeline", "how long", "fast", "deadline", "weeks", "days"].map(norm), reply: { text: "Rough timelines: landing page 1–2 weeks, business website 2–4 weeks, Shopify or WordPress store 2–4 weeks, AI integration 1–4 weeks, automation 3 days–3 weeks, custom software 4–12+ weeks in milestones. The clock starts once the advance and your content are in.", links: [{ href: "/pricing#planner", label: "Plan my project" }] } },
  { intent: true, keys: ["refund", "cancel", "cancellation", "money back"].map(norm), reply: { text: universalTerms[10] } },
  { intent: true, keys: ["revision", "changes", "edit", "rounds"].map(norm), reply: { text: universalTerms[3] } },
  { intent: true, keys: ["support", "maintenance", "after launch", "bug", "warranty"].map(norm), reply: { text: universalTerms[9] } },
  { intent: true, keys: ["nda", "confidential", "private", "secret"].map(norm), reply: { text: universalTerms[7] } },
  { intent: true, keys: ["own", "ownership", "code", "repo", "source"].map(norm), reply: { text: universalTerms[6] } },
  { intent: true, keys: ["audit", "check", "slow", "speed", "seo", "google", "rank"].map(norm), reply: { text: "Want to see where your current site stands? Our free instant website check tests speed basics, security and SEO structure in under a minute.", links: [{ href: "/free-audit", label: "Run free website check" }, { href: "/services/seo", label: "SEO & Speed service" }] } },
  { intent: true, keys: ["portfolio", "work", "projects", "examples", "case study", "clients"].map(norm), reply: { text: "Have a look at Prime Associates (a construction and real estate platform with calculators, booking and an admin panel) and Tastes From Home (a food e-commerce concept). We label client projects and concept builds honestly.", links: [{ href: "/work", label: "See our work" }] } },
  { intent: true, keys: ["contact", "email", "call", "talk", "human", "whatsapp", "phone", "meet"].map(norm), reply: { text: `You can reach a real person at ${site.email} or Instagram ${site.instagramHandle}. ${site.replyPromise}.`, links: [{ href: "/contact", label: "Send a brief" }] } },
  { intent: true, solo: true, keys: ["ai builder", "website builder", "builder", "wix", "agi", "generated", "made with ai", "use ai"].map(norm), reply: { text: faqs[faqs.length - 1][1], links: [{ href: "/blog/ai-website-builder-vs-custom-development", label: "Read: AI builders vs. a team" }] } },
  { intent: true, keys: ["where", "location", "pakistan", "country", "timezone", "worldwide"].map(norm), reply: { text: faqs[5][1] } },
];

const STOP = new Set(["the", "a", "an", "is", "are", "do", "does", "you", "your", "i", "my", "me", "we", "us", "can", "what", "how", "to", "of", "for", "and", "or", "in", "on", "it", "this", "that", "be", "with", "will", "would", "should", "about", "get", "have", "need"]);
const stem = (w: string) => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w);
const tokens = (s: string) => norm(s).split(/\s+/).filter((w) => w && !STOP.has(w)).map(stem);

// Scores each topic by whole-word matches. A key phrase counts only when all its
// words appear in the question, so "own" never matches inside "down".
export function answer(question: string): Reply {
  const q = new Set(tokens(question));
  if (/^\s*(hi|hello|hey|salam|assalam|aoa|good (morning|evening|afternoon))\b/i.test(question)) return greeting;
  if (!q.size) return fallback;
  const scored = docs.map((d) => {
    let s = 0;
    for (const key of d.keys) {
      const kw = tokens(key);
      if (!kw.length) continue;
      const hits = kw.filter((w) => q.has(w)).length;
      if (hits === kw.length) s += 2 + kw.length; // whole phrase present
      else if (kw.length > 2) s += hits * 0.5; // partial match on longer phrases (FAQ questions)
    }
    return { d, s };
  });
  const best = (pick: (d: Doc) => boolean) => scored.filter((x) => pick(x.d)).sort((a, b) => b.s - a.s)[0];
  const svc = best((d) => !!d.service);
  const intent = best((d) => !!d.intent);
  const other = best((d) => !d.service && !d.intent);

  // A question that names a service AND asks about price, time, refunds… gets both answers.
  if (svc && svc.s >= 3 && intent && intent.s >= 3 && !intent.d.solo) {
    const name = svc.d.service!;
    const links = [...(svc.d.reply.links ?? []).slice(0, 1), ...(intent.d.reply.links ?? []).slice(0, 1)];
    return { text: `${name}: ${svc.d.reply.text.split(": ").slice(1).join(": ").split(" Included:")[0]} ${intent.d.reply.text}`, links };
  }
  const top = [svc, intent && { ...intent, s: intent.s * 2 }, other].filter((x): x is { d: Doc; s: number } => !!x).sort((a, b) => b.s - a.s)[0];
  return top && top.s >= 3 ? top.d.reply : fallback;
}

const greeting: Reply = {
  text: "Hello! Ask me about our services, timelines, pricing, ownership or how we work. Or tell me what you want to build.",
  links: [{ href: "/services", label: "Browse services" }, { href: "/contact", label: "Start a brief" }],
};

const fallback: Reply = {
  text: "Good question. That one deserves a real answer from our team rather than a guess. Drop it into a quick brief and a human replies within one business day.",
  links: [{ href: "/contact", label: "Ask the team" }, { href: "/services", label: "Browse services" }],
};
