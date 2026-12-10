import Link from "next/link";
import GoldQuestions from "../../components/lakehouse/GoldQuestions";
import LakehouseDocs from "../../components/lakehouse/LakehouseDocs";
import LakehouseTracker from "../../components/lakehouse/LakehouseTracker";
import MedallionDiagram from "../../components/lakehouse/MedallionDiagram";
import StatusBadge from "../../components/lakehouse/StatusBadge";
import { lakehouseSummary, loadLakehouse } from "../../components/lakehouse/progress";
import TechStack from "../../components/workflow/TechStack";
import content from "../../content.json";
import { createRouteMetadata } from "../../seo";

export const metadata = createRouteMetadata({
  title: "Education Analytics Lakehouse",
  description: "An independent learning project: an end-to-end Medallion pipeline on synthetic education data with Databricks, PySpark, Delta Lake and Unity Catalog. In progress, with live status from the project repo.",
  path: "/projects/education-analytics-lakehouse/",
});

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

export default function EducationAnalyticsLakehousePage() {
  const data = loadLakehouse();
  const repoUrl = content.links?.lakehouseRepo || null;

  return (
    <main id="main">
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/projects/">Projects</Link><span aria-hidden="true">/</span><span>Independent portfolio project</span></nav>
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
            <Link className="button button--secondary" href="/projects/">All projects</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
