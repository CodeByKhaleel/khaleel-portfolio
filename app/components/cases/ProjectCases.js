import { existsSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import LegacyPage from "../LegacyPage";
import WorkflowBoard from "../WorkflowBoard";
import WorkflowHero from "../WorkflowHero";
import EntryMonitoringFlow from "../EntryMonitoringFlow";
import WorkflowDesignCards from "../workflow/WorkflowDesignCards";
import WorkflowArchitecture from "../workflow/WorkflowArchitecture";
import WorkflowRoles from "../workflow/WorkflowRoles";
import Ownership from "../workflow/Ownership";
import TechStack from "../workflow/TechStack";
import EtlDemo from "../etl/EtlDemo";
import EtlDesignCards from "../etl/EtlDesignCards";
import PartnerHero from "../partner/PartnerHero";
import PartnerDemo from "../partner/PartnerDemo";
import PartnerDesignCards from "../partner/PartnerDesignCards";
import PartnerArchitecture from "../partner/PartnerArchitecture";
import PartnerLinks from "../partner/PartnerLinks";
import GoldQuestions from "../lakehouse/GoldQuestions";
import LakehouseDocs from "../lakehouse/LakehouseDocs";
import LakehouseTracker from "../lakehouse/LakehouseTracker";
import MedallionDiagram from "../lakehouse/MedallionDiagram";
import StatusBadge from "../lakehouse/StatusBadge";
import { lakehouseSummary, loadLakehouse } from "../lakehouse/progress";
import content from "../../content.json";
import { portalCount } from "../../stats";

// The full case studies. They render on the home page as project chapters (embedded) and are the
// single source for that content. Moved unchanged from the former /projects/<slug>/ pages.

// The "Watch demo" button only appears once both media files are committed.
const hasDemoVideo = ["demo.mp4", "poster.jpg"].every((file) => existsSync(join(process.cwd(), "public", "media", file)));

export function RepeatableWorkflowsCase({ embedded = false }) {
  return (
    <LegacyPage
      pageKey="repeatableWorkflows"
      embedded={embedded}
      idPrefix={embedded ? "rw-" : ""}
      interactiveHero={<WorkflowHero portalCount={portalCount} />}
      interactiveSlot={<WorkflowBoard portalCount={portalCount} />}
      extraSlots={{
        WORKFLOW_DESIGN: <WorkflowDesignCards hasVideo={hasDemoVideo} />,
        WORKFLOW_ARCH: <WorkflowArchitecture />,
        WORKFLOW_ROLES: <WorkflowRoles />,
      }}
    />
  );
}

const ETL_OWNERSHIP_ROWS = [
  { who: "Me", tone: "mine", items: ["37 scripts created", "Scripts updated for 72 universities", "Team standard via shared helpers", "Fixes after Slack failure alerts", "Supported people-led review"] },
  { who: "Senior engineer", tone: "lead", items: ["Pipeline & load step", "Job scheduler", "Slack notifications", "Database setup"] },
  { who: "Team", tone: "team", items: ["Remaining scripts (186 across the team)", "Reviewers checked output before load"] },
];

const ETL_MINE = {
  title: "Extraction and transformation scripts",
  bullets: [
    "Wrote 37 university extraction scripts and updated scripts for 72 universities.",
    "Applied the team’s standard record format through shared helpers.",
    "Fixed scripts when sites changed, triggered by Slack failure alerts.",
    "Supported people-led quality review.",
  ],
};

const ETL_TEAM = {
  title: "The platform around the scripts",
  text: "A senior engineer built the pipeline, scheduler, notifications and database setup. Other team members wrote the remaining scripts (186 across the team). Reviewers checked output before load.",
};

export function UniversityDataCollectionCase({ embedded = false }) {
  return (
    <LegacyPage
      pageKey="universityDataCollection"
      embedded={embedded}
      idPrefix={embedded ? "udc-" : ""}
      extraSlots={{
        ETL_DEMO: <EtlDemo />,
        ETL_DESIGN: <EtlDesignCards />,
        ETL_ROLES: <Ownership rows={ETL_OWNERSHIP_ROWS} mine={ETL_MINE} team={ETL_TEAM} />,
      }}
    />
  );
}

const PARTNER_MINE = {
  title: "Analysis, business logic and product direction",
  text: "Analysis and business decisions, scoring logic, data mining approach, dashboard design and feature direction, caching decision, iteration after feedback. Code generated with OpenAI Codex.",
  note: "Data collections provided by my senior manager.",
};

export function PartnerDashboardCase({ embedded = false }) {
  return (
    <LegacyPage
      pageKey="partnerPriorityDashboard"
      embedded={embedded}
      idPrefix={embedded ? "pd-" : ""}
      extraSlots={{
        PARTNER_HERO: <PartnerHero />,
        PARTNER_DEMO: <PartnerDemo />,
        PARTNER_DESIGN: <PartnerDesignCards />,
        PARTNER_ROLES: <Ownership eyebrow="Ownership" title="My contribution." mine={PARTNER_MINE} />,
        PARTNER_ARCH: <PartnerArchitecture />,
        PARTNER_LINKS: <PartnerLinks customUrl={content.links?.partnerDashboardCustom || null} />,
      }}
    />
  );
}

export function EntryMonitoringCase({ embedded = false }) {
  return <LegacyPage pageKey="entryRequirementMonitoring" embedded={embedded} idPrefix={embedded ? "erm-" : ""} entryMonitoringFlow={<EntryMonitoringFlow />} />;
}

const STACK = [
  {
    label: "I use these in this project",
    tone: "mine",
    items: [
      { name: "Python", role: "Notebook and pipeline code", tools: [{ icon: "python" }] },
      { name: "PySpark / Apache Spark", role: "Reading CSVs, transforming and aggregating DataFrames", tools: [{ icon: "apachespark" }] },
      { name: "Databricks (Free Edition)", role: "Workspace where the notebooks and jobs run", tools: [{ icon: "databricks" }] },
      { name: "Delta Lake", role: "Table format for every layer", tools: [{ glyph: "delta" }] },
      { name: "Unity Catalog", role: "Catalog and bronze, silver, gold schemas", tools: [{ glyph: "catalog" }] },
      { name: "SQL", role: "Querying and checking the tables", tools: [{ glyph: "sql" }] },
      { name: "Git and GitHub", role: "Version control and the public repo", tools: [{ icon: "git" }, { icon: "github" }] },
    ],
  },
];

export function LakehouseCase({ embedded = false }) {
  const Wrapper = embedded ? "div" : "main";
  const data = loadLakehouse();
  const repoUrl = content.links?.lakehouseRepo || null;

  return (
    <Wrapper id={embedded ? undefined : "main"}>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/#projects">Projects</Link><span aria-hidden="true">/</span><span>Independent portfolio project</span></nav>
          <p className="eyebrow">Independent portfolio project · Learning in public</p>
          <h1 className="lh-title">Education Analytics Lakehouse <span className="tag tag--outline">In Progress</span></h1>
          <p className="lh-hero-sub">Building modern data engineering skills.</p>
          <p className="lead">I’m learning the modern lakehouse stack hands-on, Databricks, PySpark, Delta Lake and Unity Catalog, by building an end-to-end Medallion pipeline on synthetic education data. It’s a learning project, not a production deployment, and I’m adding to it every week.</p>
          <div className="meta-strip">
            <span className="meta-chip"><strong>Why</strong> To practise modern data engineering tools I wanted to learn beyond my day-to-day work.</span>
            <span className="meta-chip"><strong>Platform</strong> Databricks Free Edition · Unity Catalog</span>
            <span className="meta-chip"><strong>Data</strong> 4 synthetic CSV datasets, 300 rows each</span>
          </div>
          <div className="lh-hero-status" aria-label="Layer status">
            {["bronze", "silver", "gold"].map((layer) => <span key={layer}><b>{layer[0].toUpperCase() + layer.slice(1)}</b><StatusBadge status={data.layers[layer]} /></span>)}
          </div>
          <div className="button-row">
            <a className="button" href="#progress">See progress</a>
            {repoUrl && <a className="button button--secondary" href={repoUrl} target="_blank" rel="noreferrer">View the repo ↗</a>}
          </div>
        </div>
      </section>

      <section className="section section--compact">
        <div className="container story-grid">
          <aside className="story-aside"><span className="mono-label">The data</span><h2 className="section-title" style={{ fontSize: "1.65rem" }}>Synthetic, and messy on purpose.</h2></aside>
          <div className="prose">
            <p>Four synthetic CSV datasets, applications, students, courses and universities, 300 rows each, stored in the repo under <code>data/sample/</code>. They contain intentionally introduced data-quality issues so the Silver layer has real problems to solve.</p>
            <p>Ingestion is Spark DataFrame reads of the CSV files and Delta table writes. There is no streaming or incremental ingestion in this project.</p>
          </div>
        </div>
      </section>

      <LakehouseTracker data={data} repoUrl={repoUrl} />
      <MedallionDiagram layers={data.layers} statusOf={data.statusOf} />
      <GoldQuestions />
      <TechStack groups={STACK} />
      <LakehouseDocs docs={data.docs} buildLog={data.buildLog} gallery={data.gallery} />

      <section className="section section--compact">
        <div className="container callout">
          <p className="eyebrow">Status</p>
          <h2 className="section-title">Still being built, and honest about it.</h2>
          <p>{lakehouseSummary(data.layers)}. Every item on this page shows its real status, and the page refreshes from the repo as the work moves forward.</p>
          <div className="button-row">
            {repoUrl && <a className="button button--sand" href={repoUrl} target="_blank" rel="noreferrer">Follow along on GitHub ↗</a>}
            <Link className="button button--secondary" href="/#projects">All projects</Link>
          </div>
        </div>
      </section>
    </Wrapper>
  );
}
