import LegacyPage from "../../components/LegacyPage";
import PartnerHero from "../../components/partner/PartnerHero";
import PartnerDemo from "../../components/partner/PartnerDemo";
import PartnerDesignCards from "../../components/partner/PartnerDesignCards";
import PartnerArchitecture from "../../components/partner/PartnerArchitecture";
import PartnerLinks from "../../components/partner/PartnerLinks";
import Ownership from "../../components/workflow/Ownership";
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

export default function RetailOperationsDashboardPage() {
  return (
    <LegacyPage
      pageKey="partnerPriorityDashboard"
      extraSlots={{
        PARTNER_HERO: <PartnerHero />,
        PARTNER_DEMO: <PartnerDemo />,
        PARTNER_DESIGN: <PartnerDesignCards />,
        PARTNER_ROLES: <Ownership eyebrow="Ownership" title="My contribution." mine={MINE} />,
        PARTNER_ARCH: <PartnerArchitecture />,
        PARTNER_LINKS: <PartnerLinks customUrl={content.links?.partnerDashboardCustom || null} />,
      }}
    />
  );
}
