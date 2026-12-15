import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Bricolage_Grotesque, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";
import { services } from "@/data/services";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Assistant } from "@/components/Assistant";
import { LeadPopup } from "@/components/LeadPopup";
import { MobileCta } from "@/components/MobileCta";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Spotlight } from "@/components/motion/Spotlight";
import { IntroLoader } from "@/components/motion/IntroLoader";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Webtrix — We build what runs your business", template: "%s · Webtrix" },
  description: site.description,
  keywords: ["web development Pakistan", "custom software development", "Shopify store developer", "WordPress developer", "AI chatbot integration", "business automation", "SEO and speed optimization", "Next.js agency"],
  openGraph: { type: "website", siteName: "Webtrix", title: "Webtrix — We build what runs your business", description: site.description, url: site.url },
  twitter: { card: "summary_large_image", title: "Webtrix — We build what runs your business", description: site.description },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#fbfaff", width: "device-width", initialScale: 1 };

const orgLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Webtrix",
  url: site.url,
  email: site.email,
  telephone: site.phones[0].tel,
  contactPoint: site.phones.map((p) => ({ "@type": "ContactPoint", telephone: p.tel, email: site.email, contactType: "sales", areaServed: "Worldwide", availableLanguage: ["English", "Urdu"] })),
  description: site.description,
  areaServed: "Worldwide",
  address: { "@type": "PostalAddress", addressCountry: "PK" },
  sameAs: [site.instagram, site.linkedin],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Webtrix services",
    itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.promise, url: `${site.url}/services/${s.id}` } })),
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <JsonLd data={orgLd} />
        <IntroLoader />
        <ScrollProgress />
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <Assistant />
        <WhatsAppButton />
        <MobileCta />
        <LeadPopup />
        <Reveal />
        <Spotlight />
        <Suspense fallback={null}>
          <Analytics />
          <SpeedInsights />
        </Suspense>
      </body>
    </html>
  );
}
