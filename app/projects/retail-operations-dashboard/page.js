import RedirectPage from "../../components/RedirectPage";
import { createRouteMetadata } from "../../seo";

// Moved to the home page. vercel.json redirects this address permanently; this page is the fallback.
export const metadata = {
  ...createRouteMetadata({ title: "Education Partner Priority Dashboard", description: "This page has moved to the home page.", path: "/" }),
  robots: { index: false, follow: true },
};

export default function ProjectsRetailOperationsDashboardRedirect() {
  return <RedirectPage to="/#retail-operations-dashboard" label="this project" />;
}
