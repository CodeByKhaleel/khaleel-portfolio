import { Amiri, IBM_Plex_Mono, Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import Navigation from "./components/Navigation";
import SiteFooter from "./components/SiteFooter";
import CountUpMetrics from "./components/CountUpMetrics";
import MetricTooltips from "./components/MetricTooltips";
import ContactCard from "./components/ContactCard";
import CommandPalette from "./components/CommandPalette";
import { OffscreenPause, ScrollReveal, SectionBands } from "./components/PageEffects";
import { siteUrl } from "./seo";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "swap", preload: false, variable: "--font-plex-mono" });
const amiri = Amiri({ subsets: ["arabic"], weight: "700", display: "swap", preload: false, variable: "--font-amiri" });
const fontVariables = [inter.variable, manrope.variable, plexMono.variable, amiri.variable].join(" ");

const profilePageSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: "Mohammed Khaleelullah",
    jobTitle: "Data Engineer",
    description:
      "Data Engineer in Chennai focused on Python ETL, data extraction, workflow automation, and dependable data systems.",
    knowsAbout: [
      "Data engineering",
      "Automation engineering",
      "Python data pipelines",
      "ETL and data transformation",
      "Web scraping and data extraction",
      "Workflow automation",
      "Data quality and validation",
      "Backend development",
    ],
    url: `${siteUrl}/`,
    image: {
      "@type": "ImageObject",
      url: `${siteUrl}/images/khaleel-portrait-cutout-960.webp`,
      contentUrl: `${siteUrl}/images/khaleel-portrait-cutout-960.webp`,
      caption: "Mohammed Khaleelullah, Data Engineer",
    },
    sameAs: [
      "https://www.linkedin.com/in/mohammedkhaleelulah/",
      "https://github.com/CodeByKhaleel",
    ],
  },
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Mohammed Khaleelullah | Data Engineer & Automation Engineer",
    template: "%s | Mohammed Khaleelullah",
  },
  description:
    "Chennai-based Data Engineer and Automation Engineer building Python ETL, web scraping, data quality, and workflow automation systems. Explore projects or contact Mohammed Khaleelullah about an opportunity.",
  keywords: [
    "Mohammed Khaleelullah",
    "Data Engineer",
    "Data Engineer Chennai",
    "Data Engineer India",
    "Python Data Engineer",
    "Data Engineering Portfolio",
    "ETL Developer",
    "Data Pipeline Engineer",
    "Web Scraping Engineer",
    "Data Extraction Engineer",
    "Data Automation Engineer",
    "Workflow Automation Engineer",
    "Data Quality Engineer",
    "Python ETL",
    "Scrapy",
    "Playwright",
    "TypeScript",
    "Backend Developer",
  ],
  applicationName: "Mohammed Khaleelullah Portfolio",
  authors: [{ name: "Mohammed Khaleelullah" }],
  creator: "Mohammed Khaleelullah",
  openGraph: {
    type: "website",
    url: "/",
    locale: "en_IN",
    siteName: "Mohammed Khaleelullah — Data & Automation Engineer",
    title: "Mohammed Khaleelullah | Data Engineer & Automation Engineer",
    description:
      "Chennai-based Data Engineer and Automation Engineer building Python ETL, web scraping, data quality, and workflow automation systems. Explore projects or contact Mohammed Khaleelullah about an opportunity.",
    images: [
      {
        url: "/images/portfolio-social-preview.jpg",
        alt: "Mohammed Khaleelullah, Data Engineer, with Python, web scraping, ETL, automation, and backend development.",
        width: 1200,
        height: 628,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammed Khaleelullah | Data Engineer & Automation Engineer",
    description:
      "Chennai-based Data Engineer and Automation Engineer building Python ETL, web scraping, data quality, and workflow automation systems. Explore projects or contact Mohammed Khaleelullah about an opportunity.",
    images: ["/images/portfolio-social-preview.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageSchema) }}
        />
        <a className="skip-link" href="#main">Skip to content</a>
        <Navigation />
        <CountUpMetrics />
        <MetricTooltips />
        <ContactCard />
        <CommandPalette />
        <ScrollReveal />
        <SectionBands />
        <OffscreenPause />
        {children}
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
