import LegacyPage from "./components/LegacyPage";
import { HomeApproach, HomeRecommendations } from "./components/HomeEnhancements";
import { StackTicker, PipelineConsole, ProjectShowcase } from "./components/DataStudio";
import SqlPlayground from "./components/SqlPlayground";
import CareerCardTilt from "./components/CareerCardTilt";

export default function HomePage() {
  return <><LegacyPage pageKey="home" homeDemo={<><StackTicker /><PipelineConsole /><SqlPlayground /></>} homeApproach={<HomeApproach />} homeProjects={<ProjectShowcase />} homeRecommendations={<HomeRecommendations />} /><CareerCardTilt /></>;
}
