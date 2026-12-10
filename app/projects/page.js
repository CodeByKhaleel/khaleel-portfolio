import LegacyPage from "../components/LegacyPage";
import { createRouteMetadata } from "../seo";
import { lakehouseSummary } from "../components/lakehouse/progress";

export const metadata = createRouteMetadata({
  title: "Data Engineering Projects",
  description: "Explore Mohammed Khaleelullah's projects in Python, web scraping, ETL workflows, automation, and backend development.",
  path: "/projects/",
});

export default function ProjectsPage() {
  return <LegacyPage pageKey="projects" tokens={{ lakehouseSummary: lakehouseSummary() }} />;
}
