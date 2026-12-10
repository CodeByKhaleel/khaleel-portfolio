import { JsonBlock } from "../workflow/jsonHighlight";

// Simplified, generic view. Names and values are fictional.
const NODES = [
  { title: "MongoDB source data", detail: "Partners, courses, search activity" },
  { title: "Aggregation pipelines", detail: "Weekly, monthly and quarterly summaries" },
  { title: "Redis cache", detail: "Pre-computed summaries, fast reads" },
  { title: "API (authenticated)", detail: "Firebase login · server-side session checks" },
  { title: "Filter engine + priority score", detail: "Country, tag, status · score 0–1" },
  { title: "Dashboard", detail: "Table, charts, rising and cooling partners" },
];

const RESPONSE_SAMPLE = `{
  "partner": "Northbridge University",
  "country": "United Kingdom",
  "tags": ["Express", "Priority"],
  "strategicScore": 0.82,
  "trend": "rising"
}`;

export default function PartnerArchitecture() {
  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Architecture</p><h2 className="section-title">How the system works.</h2><p className="lead">A simplified view, from the source collections to the dashboard.</p></div>
        <div className="arch-grid">
          <div className="arch-diagram">
            <div className="arch-legend"><span className="arch-tag arch-tag--mine">Solution directed by me, code generated with Codex</span></div>
            <ol className="arch-flow">
              {NODES.map((node) => (
                <li key={node.title} className="arch-node arch-node--mine">
                  <div><strong>{node.title}</strong><span>{node.detail}</span></div>
                </li>
              ))}
            </ol>
          </div>
          <figure className="arch-config">
            <figcaption><span className="mono-label">API response · fictional sample</span></figcaption>
            <JsonBlock text={RESPONSE_SAMPLE} label="Fictional JSON response for one partner" />
          </figure>
        </div>
      </div>
    </section>
  );
}
