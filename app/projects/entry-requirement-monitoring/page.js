import RedirectPage from "../../components/RedirectPage";
import { createRouteMetadata } from "../../seo";

// Moved to the home page. vercel.json redirects this address permanently; this page is the fallback.
export const metadata = {
  ...createRouteMetadata({ title: "University Entry Requirement Monitoring", description: "This page has moved to the home page.", path: "/" }),
  robots: { index: false, follow: true },
};

export default function ProjectsEntryRequirementMonitoringRedirect() {
  return <RedirectPage to="/#entry-requirement-monitoring" label="this project" />;
}
