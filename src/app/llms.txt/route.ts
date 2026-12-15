import { services } from "@/data/services";
import { projects } from "@/data/projects";
import { posts } from "@/data/posts";
import { site } from "@/data/site";

// /llms.txt: a short, clean summary of Webtrix for AI assistants (see llmstxt.org).
export function GET() {
  const u = site.url;
  const phones = site.phones.map((p) => p.label).join(" or ");
  const body = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `AI-accelerated, human-engineered: we use AI to move faster on routine work; engineers own architecture, security, performance and every line that ships. Every project gets a fixed written quote, weekly live previews, 100% code ownership and 14-day bug-fix support. Contact: ${site.email}, phone ${phones}.`,
    "",
    "## Services",
    ...services.map((s) => `- [${s.name}](${u}/services/${s.id}): ${s.promise}`),
    "",
    "## Work",
    ...projects.map((p) => `- [${p.title}](${u}/work/${p.slug}): ${p.summary}`),
    "",
    "## Start here",
    `- [Start a project](${u}/contact): short brief, reply within one business day`,
    `- [Free website check](${u}/free-audit): instant speed, SEO, security and AI-search score`,
    `- [How pricing works](${u}/pricing)`,
    `- [Project terms](${u}/terms)`,
    "",
    "## Insights",
    ...posts.map((p) => `- [${p.title}](${u}/blog/${p.slug})`),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
