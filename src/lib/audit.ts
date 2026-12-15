import "server-only";
import { lookup } from "dns/promises";
import dns from "dns";
import net from "net";
import { Agent, fetch as safeFetch } from "undici";

export type CheckStatus = "pass" | "warn" | "fail";
export type Check = { id: string; group: "Speed" | "SEO" | "Security" | "Mobile & UX"; label: string; status: CheckStatus; detail: string; weight: number };
export type AuditResult = { url: string; finalUrl: string; score: number; timeMs: number; sizeKb: number; checks: Check[] };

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
      dns.lookup(hostname, { all: true }, (err, addrs) => {
        if (err) return cb(err, "", 4);
        if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) return cb(new Error("That address is not public."), "", 4);
        if ((options as { all?: boolean }).all) return (cb as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, addrs);
        cb(null, addrs[0].address, addrs[0].family);
      });
    },
  },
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

async function fetchPublic(start: URL) {
  let current = start;
  for (let i = 0; i < 4; i++) {
    await assertPublic(current);
    const res = await safeFetch(current, {
      dispatcher: guardedAgent,
      redirect: "manual",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; WebtrixSiteCheck/1.0)", Accept: "text/html,*/*" },
      signal: AbortSignal.timeout(12000),
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location")!, current);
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

const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1];

export async function runAudit(input: string): Promise<AuditResult> {
  const start = normalizeUrl(input);
  const t0 = Date.now();
  const { res, finalUrl } = await fetchPublic(start);
  const html = await readLimited(res);
  const timeMs = Date.now() - t0;
  const sizeKb = Math.round(Buffer.byteLength(html) / 1024);
  if (!res.ok) throw new Error(`The site answered with status ${res.status}. Check the address and try again.`);

  const head = html.slice(0, 200_000);
  const metas = head.match(/<meta\b[^>]*>/gi) ?? [];
  const metaBy = (key: string) => metas.find((m) => new RegExp(`(name|property)\\s*=\\s*["']${key}["']`, "i").test(m));
  const title = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "";
  const desc = attr(metaBy("description") ?? "", "content") ?? "";
  const h1s = (html.match(/<h1\b/gi) ?? []).length;
  const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
  const noAlt = imgs.filter((t) => !/\balt\s*=/i.test(t)).length;
  const scripts = (html.match(/<script\b[^>]*\bsrc\s*=/gi) ?? []).length;
  const robots = attr(metaBy("robots") ?? "", "content") ?? "";

  const checks: Check[] = [];
  const add = (c: Check) => checks.push(c);

  add({ id: "https", group: "Security", label: "Secure connection (HTTPS)", weight: 12,
    status: finalUrl.protocol === "https:" ? "pass" : "fail",
    detail: finalUrl.protocol === "https:" ? "Your site loads over HTTPS." : "Your site does not use HTTPS. Browsers mark it as “Not secure”, which scares visitors away." });
  const hsts = res.headers.get("strict-transport-security");
  add({ id: "hsts", group: "Security", label: "HTTPS enforcement header (HSTS)", weight: 4,
    status: hsts ? "pass" : "warn", detail: hsts ? "HSTS is enabled." : "No HSTS header. Adding it makes browsers always use the secure version." });
  add({ id: "time", group: "Speed", label: "Server response time", weight: 12,
    status: timeMs < 800 ? "pass" : timeMs < 1800 ? "warn" : "fail",
    detail: `The page HTML arrived in ${(timeMs / 1000).toFixed(2)}s from our server. ${timeMs < 800 ? "Quick." : "Slow responses delay everything else on the page. Caching or better hosting usually fixes this."}` });
  add({ id: "size", group: "Speed", label: "Page HTML weight", weight: 6,
    status: sizeKb < 150 ? "pass" : sizeKb < 400 ? "warn" : "fail",
    detail: `The HTML document is ${sizeKb} KB${sizeKb >= 150 ? ". That is heavy; large inline code slows the first paint on phones." : "."}` });
  add({ id: "scripts", group: "Speed", label: "Number of external scripts", weight: 8,
    status: scripts <= 12 ? "pass" : scripts <= 25 ? "warn" : "fail",
    detail: `${scripts} external scripts found. ${scripts > 12 ? "Each one costs load time. Unused apps, trackers and widgets are common culprits." : "Lean."}` });
  const enc = res.headers.get("content-encoding");
  add({ id: "compress", group: "Speed", label: "Text compression", weight: 5,
    status: enc ? "pass" : "warn", detail: enc ? `Compressed with ${enc}.` : "No compression detected. Gzip or Brotli can cut transfer size a lot." });
  add({ id: "title", group: "SEO", label: "Page title", weight: 10,
    status: title.length >= 10 && title.length <= 65 ? "pass" : title ? "warn" : "fail",
    detail: title ? `“${title.slice(0, 90)}” (${title.length} characters). ${title.length > 65 ? "Too long; Google may cut it off." : title.length < 10 ? "Too short to describe the page." : "Good length."}` : "No page title. This is the headline people see in Google." });
  add({ id: "desc", group: "SEO", label: "Meta description", weight: 8,
    status: desc.length >= 50 && desc.length <= 170 ? "pass" : desc ? "warn" : "fail",
    detail: desc ? `${desc.length} characters. ${desc.length > 170 ? "Too long." : desc.length < 50 ? "Too short to sell the click." : "Good."}` : "Missing. Without it, search engines pick random text for your listing." });
  add({ id: "h1", group: "SEO", label: "Main heading (H1)", weight: 6,
    status: h1s === 1 ? "pass" : h1s === 0 ? "fail" : "warn",
    detail: h1s === 1 ? "Exactly one H1. Clear for search engines." : h1s === 0 ? "No H1 heading found." : `${h1s} H1 headings found. One clear main heading is best.` });
  const ld = /application\/ld\+json/i.test(html);
  add({ id: "schema", group: "SEO", label: "Structured data (for Google & AI answers)", weight: 6,
    status: ld ? "pass" : "warn", detail: ld ? "Structured data found." : "No structured data. Adding it helps Google and AI assistants understand your business." });
  const og = !!metaBy("og:title") && !!metaBy("og:image");
  add({ id: "og", group: "SEO", label: "Social share preview", weight: 4,
    status: og ? "pass" : "warn", detail: og ? "Open Graph title and image are set." : "Missing share image or title. Links shared on WhatsApp and social media will look plain." });
  add({ id: "index", group: "SEO", label: "Visible to search engines", weight: 8,
    status: /noindex/i.test(robots) ? "fail" : "pass", detail: /noindex/i.test(robots) ? "This page tells search engines NOT to index it." : "Not blocked from search results." });
  const viewport = !!metaBy("viewport");
  add({ id: "viewport", group: "Mobile & UX", label: "Mobile-friendly viewport", weight: 8,
    status: viewport ? "pass" : "fail", detail: viewport ? "Viewport tag set for phones." : "No viewport tag. The site will look zoomed-out on phones." });
  add({ id: "alt", group: "Mobile & UX", label: "Image descriptions (alt text)", weight: 5,
    status: noAlt === 0 ? "pass" : noAlt <= 3 ? "warn" : "fail",
    detail: imgs.length === 0 ? "No images in the initial HTML." : `${imgs.length - noAlt} of ${imgs.length} images have alt text.` });
  const lang = /<html[^>]*\blang\s*=/i.test(head);
  add({ id: "lang", group: "Mobile & UX", label: "Page language set", weight: 3,
    status: lang ? "pass" : "warn", detail: lang ? "Language is declared." : "No language declared. Screen readers and translators rely on it." });

  const total = checks.reduce((a, c) => a + c.weight, 0);
  const got = checks.reduce((a, c) => a + (c.status === "pass" ? c.weight : c.status === "warn" ? c.weight * 0.5 : 0), 0);
  return { url: start.toString(), finalUrl: finalUrl.toString(), score: Math.round((got / total) * 100), timeMs, sizeKb, checks };
}
