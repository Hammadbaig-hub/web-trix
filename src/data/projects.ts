export type Screen = { tag: string; title: string; note: string; cells: [string, string][] };

export type Project = {
  slug: string;
  title: string;
  label: "Client project" | "Concept build";
  theme: "prime" | "tfh";
  industry: string;
  services: string[];
  summary: string;
  challenge: string;
  built: string;
  delivered: string[];
  tech: string[];
  screens: Screen[];
};

export const projects: Project[] = [
  {
    slug: "prime-associates",
    title: "Prime Associates",
    label: "Client project",
    theme: "prime",
    industry: "Construction & Real Estate",
    services: ["websites", "software", "ai"],
    summary:
      "A utility-first platform for a construction and real estate company uniting a Construction Cost Calculator, searchable Material & Labour Rates Index, Project Gallery with live progress tracking, Property Tools, 3-step Consultation Booking, Smart Assistant, and Admin Dashboard.",
    challenge:
      "Buyers and builders had to piece together spreadsheets, calls, and outdated sheets just to estimate build costs, transfer fees, or installment plans.",
    built:
      "We assembled an interactive utility platform uniting a live Construction Cost Calculator (Structure, Finishing, Electrical & Plumbing + Print Estimate), searchable Material & Labour Rates Index, filterable Project Gallery with completion bars, Installment Planner, Unit Converter, Transfer Cost Tool, 3-step Calendar Booking, Smart Assistant, and Admin Panel.",
    delivered: [
      "Interactive Construction Cost Calculator + Print Estimate",
      "Searchable Material & Labour Rates Index",
      "Project Gallery with Finish Filters & Progress Bars",
      "Installment Planner, Unit Converter & Transfer Cost Tool",
      "3-Step Consultation Booking + Smart Assistant + Admin Panel",
    ],
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Smart Assistant", "Admin Panel"],
    screens: [
      { tag: "01 · Hero & overview", title: "Engineering Smart Living Hero", note: "Full-bleed architectural hero with direct Build Your Home and Explore Properties actions plus highlights bar.", cells: [["Build Your Home", "Primary CTA"], ["Explore Properties", "Listings"], ["Smart Assistant", "24/7 Q&A"]] },
      { tag: "02 · Project gallery", title: "Ongoing Sites & For Sale Gallery", note: "Tabbed gallery with Luxury, Premium, and Standard finish filters and real-time build progress bars (85%, 62%, 18%).", cells: [["Modern Villa", "85% Complete"], ["Contemporary Home", "62% Complete"], ["Classic Residence", "18% Complete"]] },
      { tag: "03 · Cost calculator", title: "Construction Cost Calculator", note: "Itemized Structure, Finishing, and Extra Costs inputs linked to a sticky Grand Total summary with Reset & Print Estimate.", cells: [["Structure Costs", "Foundation · Slab"], ["Finishing Costs", "Tiles · Plaster"], ["Grand Total", "Print Estimate"]] },
      { tag: "04 · Consultation", title: "3-Step Book Consultation Flow", note: "Interactive calendar date picker with unavailable days disabled, time-slot selector, and instant booking confirmation.", cells: [["Step 1", "Date & Time"], ["Step 2", "Your Details"], ["Step 3", "Confirm Slot"]] },
      { tag: "05 · Smart tools hub", title: "Smart Property Calculators", note: "Dedicated hub uniting the Installment Plan calculator, Plot Size / Unit Converter, and Transfer Cost breakdown tool.", cells: [["Installment Plan", "Monthly Planner"], ["Unit Converter", "Instant Units"], ["Transfer Cost", "Full Breakdown"]] },
      { tag: "06 · Live rates index", title: "Material & Labour Rates Table", note: "Searchable live index of current construction material prices and daily trade labour rates with one-click Print Rates.", cells: [["Materials Table", "Bricks · Cement · Steel"], ["Labour Rates", "Mason · Electrician"], ["Live Search", "Print Rates"]] },
    ],
  },
  {
    slug: "tastes-from-home",
    title: "Tastes From Home",
    label: "Concept build",
    theme: "tfh",
    industry: "Food & E-commerce",
    services: ["shopify", "websites"],
    summary:
      "A warm, tactile e-commerce concept for a homemade-food brand featuring small-batch Pickles & Chutneys (200g / 500g / 1000g variants), weight-based Catering & BBQ booking, on-device Order Tracking, and multi-method Checkout.",
    challenge: "Homemade food brands frequently struggle with clunky menus and sluggish templates that kill cravings before checkout.",
    built:
      "We crafted a fast cream-and-espresso storefront featuring jar-size variant selectors (200g / 500g / 1000g) with live cart pricing for Chutneys and Pickles, order-by-weight Catering & BBQ booking, device-level Order Tracking, and a streamlined Checkout modal supporting Cash on Delivery, mobile wallets, and Bank Transfer.",
    delivered: [
      "Editorial Hero & Artisanal Brand Story",
      "Chutney & Pickle Grid with 200g / 500g / 1000g Variants",
      "Order-by-Weight Catering & BBQ Marination Flow",
      "On-Device Order Tracker & Multi-Method Checkout",
    ],
    tech: ["Storefront UX", "Variant Pricing", "Cart & Checkout", "Mobile UX"],
    screens: [
      { tag: "01 · Editorial hero", title: "Made With Love, Jar by Jar", note: "Warm home-kitchen hero with Shop Pickles & Chutneys and Book Catering / BBQ calls to action plus kitchen quote.", cells: [["Shop Jars", "Pickles & Chutneys"], ["Book Catering", "Home-style BBQ"]] },
      { tag: "02 · Store overview", title: "Two Ways to Bring Us Home", note: "Split category showcase separating jarred products and cooked-to-order catering above three craft promise cards.", cells: [["Pickles & Chutneys", "200g · 500g · 1000g"], ["Catering & BBQ", "Cooked to Order"]] },
      { tag: "03 · Product catalogue", title: "Chutney & Achaar Collections", note: "Artisanal product cards (Mango Chutney, Plum Chutney, Mango Pickle, Lasoora) with size pills, quantity steppers, and live Add to Cart.", cells: [["Mango Chutney", "200g / 500g / 1kg"], ["Aam ka Achaar", "Quick Add to Cart"]] },
      { tag: "04 · Catering service", title: "Catering & BBQ Order by Weight", note: "Custom weight stepper letting customers order home-style dishes with sourced meat, meat-free, or their own cut.", cells: [["Home-style Dishes", "Order by kg"], ["Custom Cuts", "Notes at Checkout"]] },
      { tag: "05 · Order tracking", title: "Track Your Orders Page", note: "Zero-login device order history screen letting repeat customers view active orders and past purchases cleanly.", cells: [["Current Orders", "Live Status"], ["Order History", "Saved on Device"]] },
      { tag: "06 · Checkout modal", title: "Mobile-First Checkout Flow", note: "Streamlined checkout form with WhatsApp/phone field, delivery notes, Cash on Delivery / Wallet / Bank Transfer pills, and itemized total.", cells: [["Payment Pills", "COD · Wallet · Bank"], ["Order Summary", "Review & Confirm"]] },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
