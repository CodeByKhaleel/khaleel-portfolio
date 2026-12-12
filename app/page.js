import LegacyPage from "./components/LegacyPage";
import { HomeApproach, HomeRecommendations } from "./components/HomeEnhancements";
import { PipelineConsole } from "./components/DataStudio";
import ProjectChapters from "./components/projects/ProjectChapters";
import SqlPlayground from "./components/SqlPlayground";
import CareerCardTilt from "./components/CareerCardTilt";
import { portalCount } from "./stats";

export default function HomePage() {
  return <><LegacyPage pageKey="home" homeDemo={<><PipelineConsole /><SqlPlayground /></>} homeApproach={<HomeApproach />} homeProjects={<ProjectChapters />} homeRecommendations={<HomeRecommendations />} /><CareerCardTilt /></>;
}
