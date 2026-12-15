export type Service = {
  id: string;
  num: string;
  name: string;
  short: string;
  stack: string;
  tech: string[];
  glance: string;
  promise: string;
  outcome: string;
  revisions: string;
  timeline: string;
  included: string[];
  need: string;
  notIncluded: string;
  specific: string[];
  forWho: string[];
};

export const services: Service[] = [
  {
    id: "websites",
    num: "01",
    name: "Websites & Web Apps",
    short: "Websites",
    stack: "React.js · Next.js · Node.js",
    tech: ["React.js", "Next.js", "Node.js", "TypeScript"],
    glance: "Landing pages, business websites (up to 7 pages), full-stack web apps",
    promise: "Built to load fast, look unmistakable, and turn visits into real leads.",
    outcome: "More inbound leads and a brand people trust on first click.",
    revisions: "2 rounds on design, 1 round of minor adjustments after build.",
    timeline: "Landing page 1 to 2 weeks · Business website 2 to 4 weeks · Web app 4 to 10 weeks.",
    included: [
      "Custom responsive design and build in React.js, Next.js or Node.js for mobile, tablet and desktop.",
      "Agreed page count or screen list as written in your quote (typical business site: up to 7 pages).",
      "Contact or lead form, basic on-page SEO (titles, meta tags, headings, sitemap) and deployment to your hosting or domain.",
      "Handover of source code and a short walkthrough.",
    ],
    need: "logo, brand colours, final text and images for each page, and domain/hosting access.",
    notIncluded:
      "copywriting, photography, paid fonts or stock assets, domain and hosting fees, extra pages or features added after sign-off, ongoing maintenance.",
    specific: [
      "Once a design is approved, changing the layout or direction during development is a paid change request.",
      "Tested on current Chrome, Safari, Edge and Firefox on desktop and mobile.",
    ],
    forWho: ["New businesses launching online", "Companies with an outdated or slow site", "Startups needing a web app MVP"],
  },
  {
    id: "software",
    num: "02",
    name: "Custom Software Development",
    short: "Custom Software",
    stack: "Node.js · Python · PostgreSQL · Supabase",
    tech: ["Node.js", "Python", "PostgreSQL", "Supabase"],
    glance: "Backends & REST APIs, databases, admin panels, third-party integrations",
    promise: "Internal tools, portals, and apps tailored to your exact workflow.",
    outcome: "Replace spreadsheets and manual steps with one system your team actually uses.",
    revisions: "1 round of adjustments per milestone within the agreed specification.",
    timeline: "4 to 12+ weeks, delivered in milestones.",
    included: [
      "Written feature specification and database design before coding starts.",
      "Backend and REST API development (Node.js or Python) with PostgreSQL or Supabase.",
      "Admin panel or dashboard with the user roles listed in the quote.",
      "Named third-party API integrations.",
      "Deployment to your cloud/server, source code handover and setup documentation.",
    ],
    need: "clear workflow description, sample data, API keys for any third-party services, and one decision-maker for milestone sign-off.",
    notIncluded:
      "server, cloud or Supabase bills, paid third-party API fees, native mobile apps, features not in the signed spec, 24/7 on-call support.",
    specific: [
      "Delivered in milestones; each milestone is reviewed, approved and paid before the next begins.",
      "We are not responsible for changes, limits or downtime in third-party APIs; adapting to later API changes is billed separately.",
      "You are responsible for backups and legal compliance (privacy, industry rules) of the live data you store.",
    ],
    forWho: ["Teams running the business on spreadsheets", "Companies needing a client or staff portal", "Founders building a SaaS product"],
  },
  {
    id: "shopify",
    num: "03",
    name: "Shopify Stores",
    short: "Shopify",
    stack: "Shopify · Liquid",
    tech: ["Shopify", "Liquid", "Storefront UX"],
    glance: "Store setup, Liquid theme, up to 25 products, payments & shipping",
    promise: "Friction-free storefronts tuned for mobile speed and checkout conversion.",
    outcome: "A store that looks premium on mobile and makes checkout effortless.",
    revisions: "2 rounds on store design and layout.",
    timeline: "2 to 4 weeks.",
    included: [
      "Shopify store setup and configuration.",
      "Theme setup and custom Liquid sections as agreed in the quote.",
      "Upload of up to 25 products and 5 collections from your spreadsheet and images (larger catalogues quoted separately).",
      "Payment gateway, shipping zones, tax settings and essential pages (Home, Shop, Product, Cart, About, Contact, Policy pages with your text).",
      "Short handover walkthrough on managing orders and products.",
    ],
    need: "Shopify account access, product titles, prices, SKUs, descriptions and photos, brand assets, store policies, and an approved payment gateway account.",
    notIncluded:
      "Shopify monthly plan, paid theme licence, paid app subscriptions, transaction fees, product photography or description writing.",
    specific: [
      "Payment gateway approval is decided by the gateway provider (Shopify Payments, Stripe, PayFast, etc.), not Webtrix.",
      "Checkout customisation is limited by your Shopify plan.",
    ],
    forWho: ["Brands moving from Instagram/WhatsApp orders to a real store", "D2C product businesses", "Stores with low mobile conversion"],
  },
  {
    id: "wordpress",
    num: "04",
    name: "WordPress & WooCommerce",
    short: "WordPress",
    stack: "WordPress · WooCommerce",
    tech: ["WordPress", "WooCommerce", "PHP"],
    glance: "Custom WordPress (up to 7 pages) or WooCommerce store (up to 25 products)",
    promise: "Clean builds your team can update effortlessly without breaking layouts.",
    outcome: "A site your team edits themselves, without calling a developer for every change.",
    revisions: "2 rounds on design and layout.",
    timeline: "2 to 4 weeks.",
    included: [
      "WordPress installation and configuration on your hosting.",
      "Custom theme build or customisation for the agreed pages (up to 7 pages for a standard site).",
      "For WooCommerce stores: shop, cart, checkout, payment gateway and up to 25 products uploaded from your sheet.",
      "Blog or content structure, essential security and caching setup, and a short training session so your team can edit content.",
    ],
    need: "hosting and domain access, page text and images, product sheet (if WooCommerce), and payment gateway credentials.",
    notIncluded:
      "hosting and domain, paid plugin or theme licences, ongoing WordPress/plugin updates after launch, content writing.",
    specific: [
      "WordPress and plugins need regular updates after launch. Unless you are on a maintenance plan, updates after handover are your responsibility.",
      "Issues caused by plugins you install or update after handover are not covered under launch support.",
    ],
    forWho: ["Content-heavy businesses and blogs", "Teams that want to edit pages themselves", "Small stores on WooCommerce"],
  },
  {
    id: "ai",
    num: "05",
    name: "AI Integration",
    short: "AI Integration",
    stack: "Python · AI/ML · LLM APIs",
    tech: ["Python", "OpenAI / Claude", "RAG", "Guardrails"],
    glance: "AI chatbots, OpenAI / Claude API integration, guardrails & fallback",
    promise: "Smart assistants and search embedded right where your users need them.",
    outcome: "Customers get instant answers, and your team stops repeating the same replies.",
    revisions: "2 rounds of prompt and behaviour tuning during testing.",
    timeline: "1 to 4 weeks depending on scope.",
    included: [
      "Use-case definition and prompt/workflow design.",
      "Integration of the agreed AI provider (such as OpenAI or Claude) into your website or system.",
      "Chat widget or interface setup, connected to the knowledge documents or FAQs you supply.",
      "Basic safety guardrails, error handling and human-fallback behaviour.",
      "Deployment and documentation on how to update prompts or knowledge content.",
    ],
    need: "your own OpenAI/Anthropic (or other) API account with billing enabled, clean FAQs or documents for the assistant, and sample questions for testing.",
    notIncluded:
      "ongoing AI API token/usage bills (paid by you to the provider), training custom models from scratch, cleaning large messy datasets.",
    specific: [
      "AI models are probabilistic and can produce inaccurate answers. We add guardrails and test thoroughly, but we cannot guarantee 100% accuracy of AI outputs.",
      "Do not use the integration for medical, legal or financial decisions without human review.",
      "You must have the right to send any data you pass to the AI provider and accept that provider’s terms and privacy policy.",
    ],
    forWho: ["Businesses answering the same questions all day", "Teams with large docs nobody can search", "Products that need an AI feature"],
  },
  {
    id: "automation",
    num: "06",
    name: "Automation",
    short: "Automation",
    stack: "Python · REST APIs",
    tech: ["Python", "REST APIs", "WhatsApp Alerts"],
    glance: "Python scripts, order & WhatsApp alerts, inventory & report workflows",
    promise: "Wire up your tools so repetitive busywork runs itself while you sleep.",
    outcome: "Hours of copy-paste every week, gone.",
    revisions: "1 round of adjustments within the agreed trigger and output.",
    timeline: "3 days to 3 weeks depending on the number of workflows.",
    included: [
      "Mapping of the workflow: trigger, steps and expected output.",
      "Python scripts or REST API integrations connecting the named tools (for example store orders, spreadsheets, email or WhatsApp notifications, inventory sync or scheduled reports).",
      "Basic logging and failure alerts, deployment to your server/scheduler, and a short runbook on how to run or pause it.",
    ],
    need: "access and API keys for each connected tool, sample data, and an approved WhatsApp Business API / provider account where WhatsApp is used.",
    notIncluded: "WhatsApp/SMS per-message charges, third-party automation platform subscriptions, server hosting fees.",
    specific: [
      "Automations depend on the connected platforms staying the same. If a third-party platform changes its API, page structure or rules after delivery, updating the automation is quoted separately.",
      "For WhatsApp automation, we recommend the official WhatsApp Business API. You are responsible for template approvals and compliance with Meta’s messaging policies.",
    ],
    forWho: ["Stores processing orders by hand", "Teams building the same report every week", "Anyone copying data between tools"],
  },
  {
    id: "seo",
    num: "07",
    name: "SEO & Speed Optimization",
    short: "SEO & Speed",
    stack: "PageSpeed · Technical SEO",
    tech: ["PageSpeed 90+", "Technical SEO", "Schema.org"],
    glance: "Technical audit, on-page SEO (up to 10 pages), speed tuning (targeting 90+ PageSpeed)",
    promise: "Under-the-hood performance and structure that help customers find you first.",
    outcome: "A faster site that search engines and AI answer engines can read and recommend.",
    revisions: "1 round of adjustments after the report.",
    timeline: "1 to 2 weeks.",
    included: [
      "A technical SEO and performance audit.",
      "On-page SEO for up to 10 pages: titles, meta descriptions, headings, image alt text, internal links, sitemap, robots file and structured data where suitable.",
      "Google Search Console and basic analytics setup.",
      "Speed tuning (image and code optimisation, caching, lazy loading), targeting 90+ mobile PageSpeed on the main pages, where your platform, hosting and third-party scripts allow it.",
      "A before and after report, and 1 round of adjustments after the report.",
    ],
    need: "admin access to your website or CMS and hosting, Search Console access, and approval for content edits.",
    notIncluded: "content writing, link building, paid advertising, ongoing SEO (offered as a monthly plan), platform migration.",
    specific: [
      "We do not guarantee rankings or traffic. Search engines change their rules, and results take weeks to months.",
      "PageSpeed scores vary by device, network and testing tool. Some scores are limited by hosting or third-party scripts such as chat widgets and trackers.",
      "We report the measured results honestly, including anything we could not improve and why.",
    ],
    forWho: ["Sites that load slowly on mobile", "Businesses invisible on Google", "Anyone preparing for AI search results"],
  },
];

export const getService = (id: string) => services.find((s) => s.id === id);

export const quiz: { q: string; o: [string, string][] }[] = [
  {
    q: "What needs to happen first?",
    o: [
      ["Launch or overhaul our site", "websites"],
      ["Sell physical or digital goods online", "shopify"],
      ["Build a custom portal or calculator", "software"],
      ["Add AI or kill manual busywork", "automation"],
    ],
  },
  {
    q: "What are you working with today?",
    o: [
      ["Clean slate", "websites"],
      ["Slow site that loses visitors", "seo"],
      ["WordPress / WooCommerce store", "wordpress"],
      ["Too many spreadsheets & manual tasks", "automation"],
    ],
  },
  {
    q: "Biggest win for the business?",
    o: [
      ["More inbound leads & trust", "websites"],
      ["Smart AI assistant for customers/team", "ai"],
      ["Higher e-commerce checkout conversion", "shopify"],
      ["Custom workflows nobody else sells", "software"],
    ],
  },
];
