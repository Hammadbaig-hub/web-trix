import "server-only";
import { lookup } from "dns/promises";
import dns from "dns";
import net from "net";
import { Agent, fetch as safeFetch } from "undici";

export type CheckStatus = "pass" | "warn" | "fail";
export type Group = "AI search" | "SEO" | "Speed" | "Security" | "Mobile & UX" | "Conversion";
export type Check = { id: string; group: Group; label: string; status: CheckStatus; detail: string; fix: string; weight: number };
export type AuditFacts = {
  title: string;
  description: string;
  platform: string;
  words: number;
  jsOnly: boolean;
  preview: string;
  schemaTypes: string[];
  aiBotsBlocked: string[];
};
export type AuditResult = {
  url: string;
  finalUrl: string;
  host: string;
  score: number;
  grade: string;
  timeMs: number;
  sizeKb: number;
  groups: { name: Group; score: number }[];
  facts: AuditFacts;
  checks: Check[];
};

function isPrivateIp(ip: string) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return isPrivateIp(v.slice(7));
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80");
}

async function assertPublic(u: URL) {
  if (!["http:", "https:"].includes(u.protocol)) throw new Error("Only http and https addresses can be checked.");
  if (u.port && !["80", "443"].includes(u.port)) throw new Error("Only standard web ports can be checked.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("That address is not public.");
  const addrs = net.isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error("That address is not public.");
}

// Every connection re-checks the IP it is about to use. This blocks DNS rebinding,
// where a hostname passes the check above and then resolves to a private address.
const guardedAgent = new Agent({
  connect: {
    lookup(hostname, options, cb) {
      dns.lookup(hostname, { all: true }, (err, found) => {
        if (err) return cb(err, "", 4);
        if (!found.length || found.some((a) => isPrivateIp(a.address))) return cb(new Error("That address is not public."), "", 4);
        // Prefer IPv4: many servers (and our own network) handle it more reliably than IPv6.
        const v4 = found.filter((a) => a.family === 4);
        const addrs = v4.length ? v4 : found;
        if ((options as { all?: boolean }).all) return (cb as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, addrs);
        cb(null, addrs[0].address, addrs[0].family);
      });
    },
  },
  connectTimeout: 10000,
  headersTimeout: 12000,
  bodyTimeout: 12000,
});

export function normalizeUrl(input: string) {
  let s = input.trim();
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    throw new Error("That doesn’t look like a website address. Try something like example.com");
  }
  if (!u.hostname.includes(".")) throw new Error("Please enter a full website address, like example.com");
  return u;
}

async function fetchPublic(start: URL, timeout = 12000) {
  let current = start;
  for (let i = 0; i < 4; i++) {
    await assertPublic(current);
    const res = await safeFetch(current, {
      dispatcher: guardedAgent,
      redirect: "manual",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; WebtrixSiteCheck/2.0; +https://webtrix.pk/free-audit)", Accept: "text/html,*/*" },
      signal: AbortSignal.timeout(timeout),
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location")!, current);
      await res.body?.cancel().catch(() => undefined);
      continue;
    }
    return { res, finalUrl: current };
  }
  throw new Error("Too many redirects.");
}

async function readLimited(res: Awaited<ReturnType<typeof safeFetch>>, max = 3_000_000) {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    chunks.push(value);
    if (total > max) { await reader.cancel(); break; }
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}

/** Fetches a small side file (robots.txt, sitemap, llms.txt). Returns null when it is missing,
 *  or when the site answers with its normal HTML page instead (common on single-page apps). */
async function fetchFile(url: URL, max = 300_000) {
  try {
    const { res } = await fetchPublic(url, 6000);
    if (!res.ok) { await res.body?.cancel().catch(() => undefined); return null; }
    const type = res.headers.get("content-type") ?? "";
    const body = await readLimited(res, max);
    if (/text\/html/i.test(type) || /^\s*<(!doctype|html)/i.test(body)) return null;
    return body;
  } catch {
    return null;
  }
}

/** Does http:// send visitors to the https:// version? */
async function redirectsToHttps(host: string) {
  try {
    const u = new URL(`http://${host}/`);
    await assertPublic(u);
    const res = await safeFetch(u, { dispatcher: guardedAgent, redirect: "manual", signal: AbortSignal.timeout(6000), headers: { "User-Agent": "Mozilla/5.0 (compatible; WebtrixSiteCheck/2.0)" } });
    await res.body?.cancel().catch(() => undefined);
    const loc = res.headers.get("location") ?? "";
    return res.status >= 300 && res.status < 400 && /^https:/i.test(new URL(loc, u).href);
  } catch {
    return null; // couldn't tell
  }
}

// Reads an attribute value, honouring the quote style, so apostrophes inside "..." are kept.
const attr = (tag: string, name: string) => {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
};

function decode(s: string) {
  return s
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/\s+/g, " ").trim();
}

const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "CCBot"];

/** Reads robots.txt and reports which agents are blocked from the whole site. */
function parseRobots(txt: string) {
  const groups: { agents: string[]; rules: string[] }[] = [];
  let cur: { agents: string[]; rules: string[] } | null = null;
  const sitemaps: string[] = [];
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === "sitemap") { sitemaps.push(val); continue; }
    if (key === "user-agent") {
      if (!cur || cur.rules.length) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
    } else if (cur && (key === "disallow" || key === "allow")) {
      cur.rules.push(`${key}:${val}`);
    }
  }
  const blocksAll = (agent: string) => {
    const g = groups.find((x) => x.agents.includes(agent.toLowerCase())) ?? groups.find((x) => x.agents.includes("*"));
    if (!g) return false;
    return g.rules.includes("disallow:/") && !g.rules.some((r) => r === "allow:/" || r === "allow:/$");
  };
  return { sitemaps, everyoneBlocked: blocksAll("*"), botsBlocked: AI_BOTS.filter(blocksAll) };
}

function detectPlatform(html: string, headers: Headers) {
  const h = (n: string) => headers.get(n) ?? "";
  if (/cdn\.shopify\.com|Shopify\.theme/i.test(html)) return "Shopify";
  if (/wp-content|wp-includes/i.test(html)) return /plugins\/woocommerce/i.test(html) ? "WordPress + WooCommerce" : "WordPress";
  if (/static\.wixstatic\.com|wix-code/i.test(html) || h("x-wix-request-id")) return "Wix";
  if (/squarespace/i.test(html)) return "Squarespace";
  if (/webflow/i.test(html)) return "Webflow";
  if (/framerusercontent|framer\.com/i.test(html)) return "Framer";
  if (/__NEXT_DATA__|\/_next\/static/i.test(html)) return "Next.js";
  if (/\/_nuxt\//i.test(html)) return "Nuxt";
  if (/data-reactroot|id=["'](root|app)["']/i.test(html) && /type=["']module["']/i.test(html)) return "React / Vite app";
  if (/ng-version/i.test(html)) return "Angular";
  return "Custom / unknown";
}

function schemaTypes(html: string) {
  const types = new Set<string>();
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (v: unknown) => {
        if (Array.isArray(v)) return v.forEach(walk);
        if (v && typeof v === "object") {
          const t = (v as Record<string, unknown>)["@type"];
          if (typeof t === "string") types.add(t);
          if (Array.isArray(t)) t.forEach((x) => typeof x === "string" && types.add(x));
          const graph = (v as Record<string, unknown>)["@graph"];
          if (graph) walk(graph);
        }
      };
      walk(JSON.parse(m[1].trim()));
    } catch {
      // ignore broken JSON-LD blocks here; they count as missing types
    }
  }
  return [...types].slice(0, 12);
}

const BUSINESS_TYPES = /Organization|Business|LocalBusiness|Store|Service|Restaurant|Corporation|RealEstate|Agent|Contractor|Professional|Person|Brand|Dentist|Physician|Clinic|School|Hotel/i;

function gradeFor(score: number) {
  return score >= 90 ? "A" : score >= 80 ? "B" : score >= 65 ? "C" : score >= 50 ? "D" : "F";
}

export async function runAudit(input: string): Promise<AuditResult> {
  const start = normalizeUrl(input);
  const t0 = Date.now();
  const { res, finalUrl } = await fetchPublic(start);
  const html = await readLimited(res);
  const timeMs = Date.now() - t0;
  const sizeKb = Math.round(Buffer.byteLength(html) / 1024);
  if (!res.ok) throw new Error(`The site answered with status ${res.status}. Check the address and try again.`);
  if (!/<html|<head|<body/i.test(html.slice(0, 5000))) throw new Error("That address didn’t return a web page. Try your homepage address.");

  const host = finalUrl.hostname;
  const origin = finalUrl.origin;
  const robotsP = fetchFile(new URL("/robots.txt", origin), 200_000);
  const llmsP = fetchFile(new URL("/llms.txt", origin), 200_000);
  const httpsRedirectP = finalUrl.protocol === "https:" ? redirectsToHttps(host) : Promise.resolve(false);

  // ---- Read the HTML ----
  const headEnd = html.search(/<\/head>/i);
  const head = headEnd > 0 ? html.slice(0, headEnd) : html.slice(0, 200_000);
  const metas = head.match(/<meta\b[^>]*>/gi) ?? [];
  const links = head.match(/<link\b[^>]*>/gi) ?? [];
  const metaBy = (key: string) => metas.find((m) => new RegExp(`(name|property)\\s*=\\s*["']${key}["']`, "i").test(m));
  const title = decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const desc = decode(attr(metaBy("description") ?? "", "content") ?? "");
  const robotsMeta = attr(metaBy("robots") ?? "", "content") ?? "";
  const xRobots = res.headers.get("x-robots-tag") ?? "";

  const bodyHtml = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html.slice(Math.max(0, headEnd));
  const visible = decode(
    bodyHtml
      .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  );
  const words = visible ? visible.split(" ").filter((w) => /[\p{L}\p{N}]/u.test(w)).length : 0;
  const scriptTags = html.match(/<script\b[^>]*>/gi) ?? [];
  const extScripts = scriptTags.filter((t) => /\bsrc\s*=/i.test(t));
  // A JavaScript-built page: almost no text, plus an empty app container or a module bundle.
  const appShell = /<div[^>]+id\s*=\s*["']?(root|app|__next|__nuxt|svelte)["']?[^>]*>\s*<\/div>/i.test(bodyHtml) || /type\s*=\s*["']?module/i.test(html) || /enable javascript/i.test(html);
  const jsOnly = words < 60 && extScripts.length > 0 && appShell;

  const h1s = (bodyHtml.match(/<h1\b/gi) ?? []).length;
  const imgs = bodyHtml.match(/<img\b[^>]*>/gi) ?? [];
  const noAlt = imgs.filter((t) => !/\balt\s*=/i.test(t)).length;
  const lazy = imgs.filter((t) => /loading\s*=\s*["']lazy/i.test(t)).length;
  const modern = /\.(webp|avif)\b|\/_next\/image|format=(webp|avif)|[?&]fm=(webp|avif)/i.test(html);
  const headScripts = (head.match(/<script\b[^>]*>/gi) ?? []).filter((t) => /\bsrc\s*=/i.test(t) && !/\b(async|defer|nomodule)\b|type\s*=\s*["']?module/i.test(t)).length;
  const types = schemaTypes(html);
  const platform = detectPlatform(html, res.headers as unknown as Headers);
  const canonical = links.find((l) => /rel\s*=\s*["']canonical["']/i.test(l));
  const icon = links.some((l) => /rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(l));
  const mixed = finalUrl.protocol === "https:" ? (bodyHtml.match(/\s(src|srcset)\s*=\s*["']http:\/\//gi) ?? []).length + (head.match(/<(script|link)[^>]*(src|href)\s*=\s*["']http:\/\/[^"']*\.(js|css)/gi) ?? []).length : 0;
  const tel = /href\s*=\s*["']tel:/i.test(html);
  const mail = /href\s*=\s*["']mailto:/i.test(html);
  const whatsapp = /wa\.me\/|api\.whatsapp\.com|whatsapp:\/\//i.test(html);
  const form = /<form\b/i.test(bodyHtml);
  const contactWays = [tel && "phone", mail && "email", whatsapp && "WhatsApp", form && "a form"].filter(Boolean) as string[];

  const [robotsTxt, llmsTxt, httpsRedirect] = await Promise.all([robotsP, llmsP, httpsRedirectP]);
  const robots = robotsTxt ? parseRobots(robotsTxt) : null;
  const sitemapUrl = robots?.sitemaps.find((u) => { try { return new URL(u).hostname.endsWith(host.replace(/^www\./, "")); } catch { return false; } });
  const sitemapTxt = await fetchFile(sitemapUrl ? new URL(sitemapUrl) : new URL("/sitemap.xml", origin), 400_000);
  const sitemapOk = !!sitemapTxt && /<(urlset|sitemapindex)\b/i.test(sitemapTxt);
  const sitemapCount = sitemapOk ? (sitemapTxt!.match(/<loc>/gi) ?? []).length : 0;

  const checks: Check[] = [];
  const add = (c: Check) => checks.push(c);

  // ---- AI search readiness ----
  add({ id: "rendered", group: "AI search", label: "Content AI assistants can read", weight: 12,
    status: words >= 150 ? "pass" : words >= 60 ? "warn" : "fail",
    detail: words >= 150
      ? `${words.toLocaleString("en")} words of real content are in the page itself. Google, ChatGPT and Perplexity can all read it.`
      : jsOnly
        ? `The page arrives almost empty (${words} words) and is filled in later by JavaScript. ChatGPT, Perplexity, Claude and most link previews do not run JavaScript, so to them your homepage is close to blank.`
        : `Only ${words} words of readable text. Search engines and AI assistants have very little to understand your business from.`,
    fix: "Render the page on the server (server-side rendering or static generation, for example with Next.js), so the content is in the HTML itself." });
  add({ id: "aibots", group: "AI search", label: "AI assistants allowed to read the site", weight: 6,
    status: !robots ? "pass" : robots.everyoneBlocked ? "fail" : robots.botsBlocked.length ? "warn" : "pass",
    detail: !robots ? "No robots.txt rules block AI assistants." : robots.everyoneBlocked ? "robots.txt blocks every crawler from the whole site, including Google." : robots.botsBlocked.length ? `robots.txt blocks: ${robots.botsBlocked.join(", ")}. Your business won’t be recommended by those assistants.` : "AI crawlers such as GPTBot, ClaudeBot and PerplexityBot are allowed.",
    fix: "Review robots.txt and allow the search crawlers of the AI assistants your customers use." });
  add({ id: "schema", group: "AI search", label: "Business details for Google & AI (structured data)", weight: 7,
    status: types.some((t) => BUSINESS_TYPES.test(t)) ? "pass" : types.length ? "warn" : "fail",
    detail: types.length ? `Found: ${types.join(", ")}.${types.some((t) => BUSINESS_TYPES.test(t)) ? " Your business is described in a machine-readable way." : " None of them describes your business itself."}` : "No structured data. Google and AI assistants have to guess your business name, location, hours and services.",
    fix: "Add JSON-LD structured data (LocalBusiness or Organization) with name, address, phone, opening hours and services." });
  add({ id: "llms", group: "AI search", label: "AI guide file (llms.txt)", weight: 2,
    status: llmsTxt ? "pass" : "warn",
    detail: llmsTxt ? "llms.txt found. AI tools get a clean summary of your site." : "No llms.txt. It’s a new, optional file that gives AI tools a short, clean summary of your business and key pages. Early adopters stand out.",
    fix: "Publish /llms.txt: a short plain-text summary of who you are, what you offer and links to your key pages." });

  // ---- SEO ----
  add({ id: "title", group: "SEO", label: "Page title", weight: 9,
    status: title.length >= 10 && title.length <= 65 ? "pass" : title ? "warn" : "fail",
    detail: title ? `“${title.slice(0, 90)}${title.length > 90 ? "…" : ""}” (${title.length} characters). ${title.length > 65 ? "Too long: Google cuts it off around 60 characters." : title.length < 10 ? "Too short to describe the page." : "Good length."}` : "No page title. This is the headline people see in Google.",
    fix: "Write a unique title of 50–60 characters: main service + location + brand." });
  add({ id: "desc", group: "SEO", label: "Meta description", weight: 7,
    status: desc.length >= 50 && desc.length <= 160 ? "pass" : desc ? "warn" : "fail",
    detail: desc ? `${desc.length} characters. ${desc.length > 160 ? "Too long: Google will cut it off mid-sentence." : desc.length < 50 ? "Too short to sell the click." : "Good."}` : "Missing. Without it, search engines pick random text for your listing.",
    fix: "Write a 120–155 character description that says what you do, for whom, and why to click." });
  add({ id: "h1", group: "SEO", label: "Main heading (H1)", weight: 6,
    status: h1s === 1 ? "pass" : h1s === 0 ? (jsOnly ? "warn" : "fail") : "warn",
    detail: h1s === 1 ? "Exactly one H1. Clear for search engines." : h1s === 0 ? (jsOnly ? "No H1 in the page as delivered. Your heading is added later by JavaScript, so crawlers that don’t run it never see it." : "No H1 heading found.") : `${h1s} H1 headings found. One clear main heading is best.`,
    fix: "Use exactly one H1 that states your main offer in plain words." });
  add({ id: "index", group: "SEO", label: "Visible to search engines", weight: 8,
    status: /noindex/i.test(robotsMeta + " " + xRobots) || robots?.everyoneBlocked ? "fail" : "pass",
    detail: /noindex/i.test(robotsMeta + " " + xRobots) ? "This page tells search engines NOT to index it." : robots?.everyoneBlocked ? "robots.txt blocks all search engines." : "Not blocked from search results.",
    fix: "Remove the noindex tag or the blanket Disallow rule." });
  add({ id: "sitemap", group: "SEO", label: "XML sitemap", weight: 4,
    status: sitemapOk ? "pass" : "warn",
    detail: sitemapOk ? `Sitemap found${sitemapCount ? ` with ${sitemapCount} link${sitemapCount === 1 ? "" : "s"}` : ""}.` : "No sitemap found at /sitemap.xml or in robots.txt. New pages take longer to appear in Google.",
    fix: "Generate /sitemap.xml automatically and list it in robots.txt and Google Search Console." });
  add({ id: "canonical", group: "SEO", label: "Canonical address", weight: 3,
    status: canonical ? "pass" : "warn",
    detail: canonical ? "Canonical link set, so duplicate addresses don’t split your ranking." : "No canonical link. Versions like ?ref= or www/non-www can compete with each other.",
    fix: "Add <link rel=\"canonical\"> pointing to the preferred address of each page." });
  const og = !!metaBy("og:title") && !!metaBy("og:image");
  add({ id: "og", group: "SEO", label: "Social & WhatsApp share preview", weight: 4,
    status: og ? "pass" : "warn",
    detail: og ? "Open Graph title and image are set. Shared links show a proper card." : "Missing share image or title. Links shared on WhatsApp, Facebook and LinkedIn will look plain.",
    fix: "Add og:title, og:description and a 1200×630 og:image." });

  // ---- Speed ----
  add({ id: "time", group: "Speed", label: "Server response time", weight: 10,
    status: timeMs < 800 ? "pass" : timeMs < 1800 ? "warn" : "fail",
    detail: `The page arrived in ${(timeMs / 1000).toFixed(2)}s from our server. ${timeMs < 800 ? "Quick." : "Slow responses delay everything else on the page."}`,
    fix: "Use page caching and a CDN, or move to faster hosting." });
  add({ id: "size", group: "Speed", label: "Page weight", weight: 5,
    status: sizeKb < 150 ? "pass" : sizeKb < 400 ? "warn" : "fail",
    detail: `The HTML document is ${sizeKb} KB${sizeKb >= 150 ? ". That is heavy; large inline code slows the first paint on phones." : "."}`,
    fix: "Remove inline bloat (page builders, inline JSON, unused CSS)." });
  add({ id: "scripts", group: "Speed", label: "Scripts loaded", weight: 6,
    status: extScripts.length <= 12 ? "pass" : extScripts.length <= 25 ? "warn" : "fail",
    detail: `${extScripts.length} external script${extScripts.length === 1 ? "" : "s"}. ${extScripts.length > 12 ? "Each one costs load time. Unused apps, trackers and widgets are common culprits." : "Lean."}`,
    fix: "Remove unused plugins/apps and load trackers after the page is interactive." });
  add({ id: "blocking", group: "Speed", label: "Render-blocking scripts", weight: 4,
    status: headScripts === 0 ? "pass" : headScripts <= 2 ? "warn" : "fail",
    detail: headScripts === 0 ? "No scripts block the first paint." : `${headScripts} script${headScripts === 1 ? "" : "s"} in the <head> load before anything is shown.`,
    fix: "Add defer or async to scripts in the head, or move them to the end of the page." });
  add({ id: "compress", group: "Speed", label: "Text compression", weight: 4,
    status: res.headers.get("content-encoding") ? "pass" : "warn",
    detail: res.headers.get("content-encoding") ? `Compressed with ${res.headers.get("content-encoding")}.` : "No compression detected. Gzip or Brotli can cut transfer size by 70%.",
    fix: "Turn on Brotli or Gzip on your server or CDN." });
  add({ id: "images", group: "Speed", label: "Image optimisation", weight: 4,
    status: imgs.length <= 3 || modern || lazy >= imgs.length / 2 ? "pass" : "warn",
    detail: imgs.length === 0 ? (jsOnly ? "Images load through JavaScript, so we couldn’t inspect them." : "No images in the page.") : `${imgs.length} images: ${lazy} lazy-loaded${modern ? ", modern formats (WebP/AVIF) in use" : ", no WebP/AVIF detected"}.`,
    fix: "Serve WebP/AVIF images in the right size and lazy-load anything below the fold." });

  // ---- Security ----
  add({ id: "https", group: "Security", label: "Secure connection (HTTPS)", weight: 12,
    status: finalUrl.protocol === "https:" ? "pass" : "fail",
    detail: finalUrl.protocol === "https:" ? "Your site loads over HTTPS." : "Your site does not use HTTPS. Browsers mark it as “Not secure”, which scares visitors away.",
    fix: "Install a free SSL certificate (Let’s Encrypt) and redirect all traffic to https." });
  if (finalUrl.protocol === "https:") {
    add({ id: "redirect", group: "Security", label: "http:// redirects to https://", weight: 4,
      status: httpsRedirect === false ? "warn" : "pass",
      detail: httpsRedirect === false ? "The insecure http:// version doesn’t redirect. Old links may open an unsafe copy of your site." : httpsRedirect ? "Visitors on http:// are sent to the secure version." : "Couldn’t test the http:// version.",
      fix: "Add a permanent (301/308) redirect from http:// to https://." });
  }
  const hsts = res.headers.get("strict-transport-security");
  add({ id: "hsts", group: "Security", label: "HTTPS enforcement (HSTS)", weight: 3,
    status: hsts ? "pass" : "warn", detail: hsts ? "HSTS is enabled." : "No HSTS header. Adding it makes browsers always use the secure version.",
    fix: "Send a Strict-Transport-Security header." });
  const secHeaders = [
    ["content-security-policy", "Content-Security-Policy"],
    ["x-content-type-options", "X-Content-Type-Options"],
    ["x-frame-options", "X-Frame-Options"],
    ["referrer-policy", "Referrer-Policy"],
  ].filter(([k]) => res.headers.get(k) || (k === "x-frame-options" && /frame-ancestors/i.test(res.headers.get("content-security-policy") ?? "")));
  add({ id: "headers", group: "Security", label: "Security headers", weight: 4,
    status: secHeaders.length >= 3 ? "pass" : secHeaders.length >= 1 ? "warn" : "fail",
    detail: secHeaders.length ? `${secHeaders.length} of 4 protective headers set (${secHeaders.map(([, n]) => n).join(", ")}).` : "None of the 4 common protective headers are set. They guard against clickjacking and content injection.",
    fix: "Add Content-Security-Policy, X-Content-Type-Options, X-Frame-Options and Referrer-Policy." });
  if (mixed > 0) {
    add({ id: "mixed", group: "Security", label: "Mixed content", weight: 4, status: "fail",
      detail: `${mixed} file${mixed === 1 ? "" : "s"} load over insecure http:// on a secure page. Browsers may block them or show warnings.`,
      fix: "Change those file links to https://." });
  }

  // ---- Mobile & UX ----
  const viewport = !!metaBy("viewport");
  add({ id: "viewport", group: "Mobile & UX", label: "Mobile-friendly viewport", weight: 8,
    status: viewport ? "pass" : "fail", detail: viewport ? "Viewport tag set for phones." : "No viewport tag. The site will look zoomed-out on phones.",
    fix: "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">." });
  add({ id: "alt", group: "Mobile & UX", label: "Image descriptions (alt text)", weight: 4,
    status: noAlt === 0 ? "pass" : noAlt <= 3 ? "warn" : "fail",
    detail: imgs.length === 0 ? (jsOnly ? "Images are added by JavaScript, so we couldn’t check them." : "No images in the page.") : `${imgs.length - noAlt} of ${imgs.length} images have alt text.`,
    fix: "Describe every meaningful image in its alt text (it also helps image search)." });
  const lang = /<html[^>]*\blang\s*=/i.test(head);
  add({ id: "lang", group: "Mobile & UX", label: "Page language set", weight: 2,
    status: lang ? "pass" : "warn", detail: lang ? "Language is declared." : "No language declared. Screen readers and translators rely on it.",
    fix: "Add lang=\"en\" (or your language) to the <html> tag." });
  add({ id: "favicon", group: "Mobile & UX", label: "Browser tab icon", weight: 2,
    status: icon ? "pass" : "warn", detail: icon ? "Favicon set: your brand shows in tabs, bookmarks and Google results." : "No favicon declared. Google shows a generic globe next to your listing.",
    fix: "Add a favicon and an apple-touch-icon." });

  // ---- Conversion ----
  add({ id: "contact", group: "Conversion", label: "Easy ways to contact you", weight: 6,
    status: contactWays.length >= 2 ? "pass" : contactWays.length === 1 ? "warn" : jsOnly ? "warn" : "fail",
    detail: contactWays.length ? `Found ${contactWays.join(", ")} on the page.${contactWays.length === 1 ? " Visitors like a choice, especially a one-tap WhatsApp or call button on mobile." : ""}` : jsOnly ? "Your contact buttons only appear after JavaScript runs, so crawlers and AI assistants can’t find how to reach you." : "No tap-to-call, WhatsApp, email link or form on the homepage. Every extra step loses enquiries.",
    fix: "Put a tap-to-call or WhatsApp button and a short enquiry form on the homepage." });

  const total = checks.reduce((a, c) => a + c.weight, 0);
  const pts = (c: Check) => (c.status === "pass" ? c.weight : c.status === "warn" ? c.weight * 0.5 : 0);
  const score = Math.round((checks.reduce((a, c) => a + pts(c), 0) / total) * 100);
  const order: Group[] = ["AI search", "SEO", "Speed", "Security", "Mobile & UX", "Conversion"];
  const groups = order.map((name) => {
    const g = checks.filter((c) => c.group === name);
    const w = g.reduce((a, c) => a + c.weight, 0);
    return { name, score: w ? Math.round((g.reduce((a, c) => a + pts(c), 0) / w) * 100) : 100 };
  });

  return {
    url: start.toString(),
    finalUrl: finalUrl.toString(),
    host,
    score,
    grade: gradeFor(score),
    timeMs,
    sizeKb,
    groups,
    facts: {
      title: title.slice(0, 160),
      description: desc.slice(0, 300),
      platform,
      words,
      jsOnly,
      preview: visible.slice(0, 320),
      schemaTypes: types,
      aiBotsBlocked: robots?.botsBlocked ?? [],
    },
    checks,
  };
}
