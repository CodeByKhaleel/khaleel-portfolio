import { siteUrl } from "./seo";

const publicPaths = [
  "/",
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
