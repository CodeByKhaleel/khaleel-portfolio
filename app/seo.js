export const siteUrl = "https://www.mohammed-khaleelullah.in";
const personName = "Mohammed Khaleelullah";
const siteName = `${personName} — Data & Automation Engineer`;
const socialImage = "/images/portfolio-social-preview.jpg";
const socialImageAlt = "Mohammed Khaleelullah, Data Engineer, with Python, web scraping, ETL, automation, and backend development.";

export function createRouteMetadata({ title, description, path }) {
  const shareTitle = `${title} | ${personName}`;
  return {
    title,
    description,
    keywords: [
      "Mohammed Khaleelullah",
      "Data Engineer",
      "Data Engineering",
      "Python",
      "ETL",
      "Data Pipelines",
      "Web Scraping",
      "Data Extraction",
      "Workflow Automation",
      "Automation Engineer",
      "Backend Development",
    ],
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      url: path,
      locale: "en_IN",
      siteName,
      title: shareTitle,
      description,
      images: [{ url: socialImage, alt: socialImageAlt, width: 1200, height: 628 }],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [socialImage],
    },
  };
}
