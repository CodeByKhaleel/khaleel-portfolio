import LegacyPage from "../../components/LegacyPage";
import PartnerHero from "../../components/partner/PartnerHero";
import PartnerDemo from "../../components/partner/PartnerDemo";
import PartnerDesignCards from "../../components/partner/PartnerDesignCards";
import PartnerArchitecture from "../../components/partner/PartnerArchitecture";
import PartnerLinks from "../../components/partner/PartnerLinks";
import Ownership from "../../components/workflow/Ownership";
import TechStack from "../../components/workflow/TechStack";
import content from "../../content.json";
import { createRouteMetadata } from "../../seo";

export const metadata = createRouteMetadata({
  title: "Education Partner Priority Dashboard",
  description: "Hackathon-winning partner analytics: a dashboard that mines existing partner, course and search-interest data to rank education partners by priority. AI-assisted build directed by me, code generated with OpenAI Codex.",
  path: "/projects/retail-operations-dashboard/",
});

const MINE = {
  title: "Analysis, business logic and product direction",
  text: "Analysis and business decisions, scoring logic, data mining approach, dashboard design and feature direction, caching decision, iteration after feedback. Code generated with OpenAI Codex.",
  note: "Data collections provided by my senior manager.",
};

const STACK = [
  {
    label: "I worked on this",
    tone: "mine",
    items: [
      { name: "TypeScript", role: "API and data layer", tools: [{ icon: "typescript" }] },
      { name: "Node.js", role: "Server runtime", tools: [{ icon: "nodedotjs" }] },
      { name: "Express", role: "API routes", tools: [{ icon: "express" }] },
      { name: "MongoDB", role: "Aggregation pipelines", tools: [{ icon: "mongodb" }] },
      { name: "Redis", role: "Caching pre-computed summaries", tools: [{ icon: "redis" }] },
      { name: "Firebase", role: "Authentication", tools: [{ icon: "firebase" }] },
      { name: "Chart.js", role: "Dashboard charts", tools: [{ icon: "chartdotjs" }] },
      { name: "Tailwind CSS", role: "Styling", tools: [{ icon: "tailwindcss" }] },
      { name: "Vanilla JavaScript", role: "Frontend", tools: [{ icon: "javascript" }] },
      { name: "Docker", role: "Packaging", tools: [{ icon: "docker" }] },
      { name: "Jest", role: "Tests", tools: [{ icon: "jest" }] },
      { name: "OpenAI Codex", role: "AI coding assistant. Used to generate code from my specs", tools: [{ icon: "openai" }] },
    ],
  },
];

export default function RetailOperationsDashboardPage() {
  return (
    <LegacyPage
      pageKey="partnerPriorityDashboard"
      extraSlots={{
        PARTNER_HERO: <PartnerHero />,
        PARTNER_DEMO: <PartnerDemo />,
        PARTNER_DESIGN: <PartnerDesignCards />,
        PARTNER_ROLES: <Ownership eyebrow="Ownership" title="My contribution." mine={MINE} />,
        PARTNER_STACK: <TechStack groups={STACK} />,
        PARTNER_ARCH: <PartnerArchitecture />,
        PARTNER_LINKS: <PartnerLinks customUrl={content.links?.partnerDashboardCustom || null} />,
      }}
    />
  );
}
