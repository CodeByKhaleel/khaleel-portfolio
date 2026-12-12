import { siteUrl } from "./seo";

const publicPaths = [
  "/",
  "/projects/",
  "/projects/repeatable-workflows/",
  "/projects/university-data-collection/",
  "/projects/entry-requirement-monitoring/",
  "/projects/retail-operations-dashboard/",
  "/projects/education-analytics-lakehouse/",
  "/contact/",
];

export const dynamic = "force-static";

export default function sitemap() {
  return publicPaths.map((path) => ({
    url: new URL(path, `${siteUrl}/`).toString(),
    ...(path === "/"
      ? { images: [`${siteUrl}/images/khaleel-portrait-cutout-960.webp`] }
      : {}),
  }));
}
