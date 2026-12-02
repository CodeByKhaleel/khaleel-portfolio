import LegacyPage from "../components/LegacyPage";
import { createRouteMetadata } from "../seo";

export const metadata = createRouteMetadata({
  title: "Contact",
  description: "Contact Mohammed Khaleelullah by email, LinkedIn, or GitHub, or view his résumé.",
  path: "/contact/",
});

export default function ContactPage() {
  return <LegacyPage pageKey="contact" />;
}
