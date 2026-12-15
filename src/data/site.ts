// Central business settings. Edit these values to update the whole site.
export const site = {
  name: "Webtrix",
  domain: "webtrix.pk",
  // Your public address. Set NEXT_PUBLIC_SITE_URL once your own domain is connected;
  // until then the Vercel production address is used automatically.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}` : "https://webtrix.pk"),
  tagline: "We build what runs your business.",
  description:
    "Web and software studio from Pakistan: websites, custom software, Shopify and WordPress stores, AI and automation, SEO and speed. Fast, and yours to keep.",
  email: "webtrixdevofficial@gmail.com",
  // Phone numbers: `tel` in international format (used for tap-to-call links and Google), `label` as shown.
  phones: [
    { tel: "+923001687060", label: "+92 300 168 7060" },
    { tel: "+923296377588", label: "+92 329 637 7588" },
  ],
  instagram: "https://instagram.com/webtrix.pk",
  instagramHandle: "@webtrix.pk",
  linkedin: "https://www.linkedin.com/company/webtrix-pk",
  // Add your WhatsApp number in international format without "+" (for example 923001234567)
  // to show the WhatsApp button across the site. Leave empty to hide it.
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "",
  location: "Based in Pakistan, shipping across every time zone.",
  replyPromise: "We reply within one business day",
  // Shown in the top bar and hero. Keep it honest and update it monthly.
  availability: {
    open: true,
    message: "Booking new builds now. Limited slots each month.",
  },
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Insights" },
];

export const techStack = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "Python",
  "PostgreSQL",
  "Supabase",
  "Shopify / Liquid",
  "WordPress / WooCommerce",
  "OpenAI / Claude",
  "n8n / Make / Zapier",
  "Three.js",
  "GSAP",
];

export const steps = [
  {
    num: "01",
    title: "Understand",
    head: "Unpack the real bottleneck.",
    body: "We dig into what’s costing you time or sales before writing a single line of code.",
  },
  {
    num: "02",
    title: "Plan",
    head: "Lock scope in plain English.",
    body: "Written quote, architecture, milestones, and fixed pricing agreed upfront.",
  },
  {
    num: "03",
    title: "Build",
    head: "Click real previews weekly.",
    body: "Live staging URLs every week so you watch the product come together in real time.",
  },
  {
    num: "04",
    title: "Launch",
    head: "Ship fast. Hand over the keys.",
    body: "Speed-checked, deployed, 14-day bug-fix support, and 100% ownership in your name.",
  },
];

export const promises = [
  { title: "Problem first", desc: "Cool tech is useless if it doesn’t solve the real bottleneck." },
  { title: "You own the code", desc: "Zero hostage setups. Every repo and final deliverable belongs to you." },
  { title: "Clear milestones", desc: "Weekly clickable progress links, never radio silence." },
  { title: "Fast and findable", desc: "Clean performance and technical SEO baked in from day one." },
  { title: "Confidential by default", desc: "NDA on request. Your roadmap and workflows stay strictly private." },
  { title: "One team, any time zone", desc: "Async-first updates built for founders anywhere on the map." },
];

export const principles = [
  "Solve the real thing.",
  "Ship clean, ship fast.",
  "Keep it human.",
  "Hand over the keys.",
];

export const pricingModel = [
  {
    title: "Scope-based quotes",
    body: "Fixed upfront quote tied to exact deliverables. Zero sneaky hourly bloat.",
  },
  {
    title: "50 / 50 split",
    body: "Half to lock your build slot, half right before final deployment and repo handover.",
  },
  {
    title: "Milestones for big builds",
    body: "Larger software projects split into clear milestone payments tied to live previews.",
  },
];

export const faqs: [string, string][] = [
  ["How fast can we kick off?", "Usually within a few days of approving scope and advance. Send the brief and we’ll line up dates immediately."],
  ["What if I’m not technical?", "Even better. Explain the business problem in plain English. We handle the architecture without drowning you in jargon."],
  ["Do I actually own all the code?", "100%. After full payment, you own the final deliverables made for you (custom code, designs, and content we produced)."],
  ["Can you work from our existing Figma designs?", "Yes. We build cleanly from your Figma files or handle design and engineering end-to-end."],
  ["How does pricing work?", "Clear written scope-based quotes: 50/50 for focused projects, or milestone payments (like 30% / 40% / 30%) for bigger custom builds."],
  ["Do you work with clients worldwide?", "Every day. We’re based in Pakistan and work across every time zone with clean async updates and well-timed calls."],
  ["What happens after launch?", "Every project includes 14 days of bug-fix support for issues in the delivered scope, handover docs, and optional maintenance plans."],
  ["Do you use AI to build? Why not just use an AI website builder?", "Yes, we use AI tools to move faster on routine work, and we pass that speed on to you. But every architecture decision, security check, line of code review and performance test is done by an engineer. AI builders give you a template; we give you a product built around your workflow, that you own, that is tested, and that a real team stands behind."],
];

export const universalTerms = [
  "Quote and scope. Every project starts with a written quote listing the deliverables. Anything not listed is out of scope and handled as a change request with its own quote.",
  "Payment. 50% advance to start, 50% on completion before final files and handover. Larger projects are paid in milestones (for example 30% / 40% / 30%) as stated in the quote. Late payment pauses the work. Bank and transfer fees are paid by the client.",
  "Timelines. The clock starts when we have received the advance and everything we need from you (content, access, approvals). Late feedback or missing material moves the delivery date by the same amount of time.",
  "Revision rounds. One round means one consolidated list of changes sent together, inside the agreed scope. We respond within 3 to 5 working days. New features, a new design direction or new pages are not revisions. Extra rounds are quoted.",
  "Your responsibilities. Provide accurate content and access on time, and confirm you have the rights to all text, images, logos and data you give us.",
  "Third-party costs. Domains, hosting, premium themes and plugins, app subscriptions, API usage, SMS and WhatsApp fees and payment gateway fees are paid by the client directly to the provider, ideally in the client’s own name.",
  "Ownership. After full payment, the client owns the final deliverables made for them (custom code, designs, content we produced). Third-party libraries, themes and plugins stay under their own licences. We may show the finished work in our portfolio unless you ask us not to or an NDA says otherwise.",
  "Confidentiality. We sign an NDA on request and keep your project information private.",
  "Acceptance. You have 7 days after delivery to report defects in the agreed scope. After that the work is considered accepted.",
  "Support after launch. 14 days of bug-fix support for issues in the delivered scope. It does not cover new features, content changes or third-party outages. Ongoing maintenance is available as a separate plan.",
  "Cancellation and refunds. The advance covers planning and the work already started, and is non-refundable once work has begun. If you cancel mid-project, you pay for the work completed to date. If we cannot deliver the agreed scope, we refund the unearned part of what you paid.",
  "No guarantee of business results. We deliver the agreed work with care. We do not guarantee traffic, search rankings, sales or leads, because these depend on factors outside our control.",
  "Liability. Our total liability for a project is limited to the amount you paid us for it.",
];

export const budgetOptions = ["Under $500", "$500 to $1,500", "$1,500 to $5,000", "$5,000+", "Not sure yet"];
export const timelineOptions = ["As soon as possible", "Within 1 month", "1 to 3 months", "Just exploring"];
