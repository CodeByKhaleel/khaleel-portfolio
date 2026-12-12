import LegacyPage from "./components/LegacyPage";
import { HomeApproach, HomeRecommendations } from "./components/HomeEnhancements";
import { PipelineConsole, ProjectShowcase } from "./components/DataStudio";
import SqlPlayground from "./components/SqlPlayground";
import CareerCardTilt from "./components/CareerCardTilt";
import { portalCount } from "./stats";

export default function HomePage() {
  return <><LegacyPage pageKey="home" homeDemo={<><PipelineConsole /><SqlPlayground /></>} homeApproach={<HomeApproach />} homeProjects={<ProjectShowcase portalCount={portalCount} />} homeRecommendations={<HomeRecommendations />} /><CareerCardTilt /></>;
}
