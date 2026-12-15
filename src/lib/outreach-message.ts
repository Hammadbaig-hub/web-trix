// Writes the first outreach message for a prospect from their real website-check results.
// Shared by the server and the admin page (no server-only imports).

export type Lang = "en" | "ur";
export type ProspectIssue = { id: string; status: "warn" | "fail" };
export type MessageInput = { host: string; business?: string; score: number; jsOnly: boolean; issues: ProspectIssue[] };

// Plain-language problems, in priority order of what a business owner cares about.
// Minor technical items (llms.txt, favicon, language tag…) are left out of messages on purpose.
const phrases: Record<string, { en: string; ur: string }> = {
  index: { en: "your site is telling Google NOT to show it in search results", ur: "aap ki site Google ko keh rahi hai ke usay search mein na dikhaye" },
  https: { en: "the site isn't secure, so browsers show visitors a “Not secure” warning", ur: "site secure nahi hai, browser visitors ko “Not secure” warning dikhata hai" },
  rendered: { en: "your homepage looks almost empty to Google’s crawlers and AI assistants like ChatGPT, because the content only appears after JavaScript runs", ur: "Google aur ChatGPT jaise AI ko aap ka homepage takreeban khali nazar aata hai, kyun ke content sirf JavaScript ke baad load hota hai" },
  rendered_thin: { en: "the homepage has very little text, so Google and ChatGPT can’t tell what you offer", ur: "homepage par text bohat kam hai, is liye Google aur ChatGPT ko samajh nahi aata aap kya offer karte hain" },
  viewport: { en: "it doesn’t fit properly on mobile phones, where most of your customers are", ur: "site mobile par theek fit nahi hoti, jab ke zyada customers mobile se aate hain" },
  contact: { en: "visitors don’t get an easy tap-to-call or WhatsApp button, so some enquiries are lost", ur: "visitors ke liye call ya WhatsApp ka asaan button nahi, is se enquiries zaya hoti hain" },
  time: { en: "the site responds slowly, and many visitors leave before it loads", ur: "site slow respond karti hai, bohat se log load hone se pehle chale jate hain" },
  aibots: { en: "AI assistants like ChatGPT are blocked from reading your site, so they can’t recommend you", ur: "ChatGPT jaise AI ko aap ki site parhne se block kiya hua hai, is liye woh aap ko recommend nahi kar sakte" },
  schema: { en: "Google and AI assistants can’t read your business details (name, location, services)", ur: "Google aur AI aap ke business ki details (naam, location, services) parh nahi sakte" },
  title: { en: "your Google listing title is missing or gets cut off", ur: "Google listing ka title missing hai ya kat jata hai" },
  desc: { en: "your Google description is missing or gets cut off, so fewer people click", ur: "Google description missing hai ya kat jati hai, is liye kam log click karte hain" },
  size: { en: "the page is heavy, which makes it slow on phones", ur: "page bhari hai, is liye mobile par slow chalta hai" },
  scripts: { en: "too many add-on scripts slow the site down", ur: "zyada scripts ki wajah se site slow hai" },
  images: { en: "images aren’t optimised, so pages load slowly on mobile data", ur: "images optimise nahi, mobile data par pages slow load hote hain" },
  mixed: { en: "some files load insecurely, which can trigger browser warnings", ur: "kuch files insecure tareeqe se load hoti hain, browser warning aa sakti hai" },
  og: { en: "links shared on WhatsApp and Facebook show without a proper preview image", ur: "WhatsApp aur Facebook par link share karne se sahi preview image nahi aati" },
  h1: { en: "the page has no clear main heading for Google", ur: "page par Google ke liye clear main heading nahi" },
  sitemap: { en: "Google has no sitemap to discover all your pages", ur: "Google ke liye sitemap nahi, is liye saare pages jaldi nazar nahi aate" },
  redirect: { en: "the old http:// address doesn’t forward to the secure version", ur: "purana http:// address secure version par redirect nahi hota" },
  blocking: { en: "scripts delay the page from appearing", ur: "scripts page ko dikhne mein der karwate hain" },
  compress: { en: "files aren’t compressed, so pages load slower", ur: "files compress nahi, is liye pages slow load hote hain" },
  headers: { en: "it’s missing basic security protections", ur: "basic security protections missing hain" },
  alt: { en: "images have no descriptions, which hurts Google image search", ur: "images ki descriptions nahi, Google image search mein nuqsan hota hai" },
};
const order = Object.keys(phrases);

export function topProblems(input: MessageInput, lang: Lang, max = 3) {
  return input.issues
    .map((i) => (i.id === "rendered" && !input.jsOnly ? { ...i, id: "rendered_thin" } : i))
    .filter((i) => phrases[i.id])
    .sort((a, b) => (a.status === b.status ? 0 : a.status === "fail" ? -1 : 1) || order.indexOf(a.id) - order.indexOf(b.id))
    .slice(0, max)
    .map((i) => phrases[i.id][lang]);
}

export function writeMessage(input: MessageInput, lang: Lang, sender: string, siteUrl: string) {
  const me = sender.trim();
  const who = input.business?.trim();
  const problems = topProblems(input, lang);
  const checkLink = `${siteUrl}/free-audit`;

  if (lang === "ur") {
    const hello = `Assalam o Alaikum${who ? ` ${who} team` : ""}! ${me ? `Main ${me} hoon, Webtrix se.` : "Hum Webtrix se baat kar rahe hain."}`;
    if (!problems.length) {
      return `${hello}\n\nMaine aap ki website ${input.host} ka free check kiya, score ${input.score}/100 aya. Mashallah site achi halat mein hai.\n\nAgar aap WhatsApp orders, bookings ya follow-ups automate karna chahein to hum madad kar sakte hain. Kya main kuch ideas share karoon?`;
    }
    return `${hello}\n\nMaine aap ki website ${input.host} ka free check kiya, score ${input.score}/100 aya. Kuch cheezain shayad aap ke customers kam kar rahi hain:\n${problems.map((p) => `• ${p}`).join("\n")}\n\nYe sab fixed price par theek ho sakti hain. Kya main aap ko free full report bhej doon? Aap khud bhi check kar sakte hain: ${checkLink}`;
  }

  const hello = `Hi${who ? ` ${who} team` : ""}, ${me ? `this is ${me} from Webtrix` : "this is the team at Webtrix"}.`;
  if (!problems.length) {
    return `${hello}\n\nI ran a free check on ${input.host} and it scored ${input.score}/100. Nice work, it’s in good shape.\n\nIf you ever want to automate WhatsApp orders, bookings or follow-ups, we can help. Would you like a few ideas?`;
  }
  return `${hello}\n\nI ran a free check on ${input.host} and it scored ${input.score}/100. A few things are probably costing you customers:\n${problems.map((p) => `• ${p}`).join("\n")}\n\nAll of these can be fixed at a fixed price. Would you like the full report, free? You can also run the check yourself: ${checkLink}`;
}
