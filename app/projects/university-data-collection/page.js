import LegacyPage from "../../components/LegacyPage";
import EtlDemo from "../../components/etl/EtlDemo";
import EtlDesignCards from "../../components/etl/EtlDesignCards";
import Ownership from "../../components/workflow/Ownership";
import { createRouteMetadata } from "../../seo";

export const metadata = createRouteMetadata({
  title: "From university websites to a standardised course database",
  description: "University-specific TypeScript and Playwright scripts extract course and intake data, transform it into one standard record, and hand it to the pipeline that loads MongoDB after people review it.",
  path: "/projects/university-data-collection/",
});

const OWNERSHIP_ROWS = [
  { who: "Me", tone: "mine", items: ["37 scripts created", "Scripts updated for 72 universities", "Team standard via shared helpers", "Fixes after Slack failure alerts", "Supported people-led review"] },
  { who: "Senior engineer", tone: "lead", items: ["Pipeline & load step", "Job scheduler", "Slack notifications", "Database setup"] },
  { who: "Team", tone: "team", items: ["Remaining scripts (186 across the team)", "Reviewers checked output before load"] },
];

const MINE = {
  title: "Extraction and transformation scripts",
  bullets: [
    "Wrote 37 university extraction scripts and updated scripts for 72 universities.",
    "Applied the team’s standard record format through shared helpers.",
    "Fixed scripts when sites changed, triggered by Slack failure alerts.",
    "Supported people-led quality review.",
  ],
};

const TEAM = {
  title: "The platform around the scripts",
  text: "A senior engineer built the pipeline, scheduler, notifications and database setup. Other team members wrote the remaining scripts (186 across the team). Reviewers checked output before load.",
};

export default function UniversityDataCollectionPage() {
  return (
    <LegacyPage
      pageKey="universityDataCollection"
      extraSlots={{
        ETL_DEMO: <EtlDemo />,
        ETL_DESIGN: <EtlDesignCards />,
        ETL_ROLES: <Ownership rows={OWNERSHIP_ROWS} mine={MINE} team={TEAM} />,
      }}
    />
  );
}
