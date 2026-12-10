import LegacyPage from "./components/LegacyPage";
import { HomeApproach, HomeRecommendations } from "./components/HomeEnhancements";
import { StackTicker, PipelineConsole, ProjectShowcase } from "./components/DataStudio";
import SqlPlayground from "./components/SqlPlayground";
import CareerCardTilt from "./components/CareerCardTilt";
import { portalCount } from "./stats";

export default function HomePage() {
  return <><LegacyPage pageKey="home" homeDemo={<><StackTicker /><PipelineConsole /><SqlPlayground /></>} homeApproach={<HomeApproach />} homeProjects={<ProjectShowcase portalCount={portalCount} />} homeRecommendations={<HomeRecommendations />} /><CareerCardTilt /></>;
}
