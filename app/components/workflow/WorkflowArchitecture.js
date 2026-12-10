import { JsonBlock } from "./jsonHighlight";

// Simplified, generic view of the system. Names, URLs and XPaths are fictional.
const NODES = [
  { title: "MongoDB", detail: "CRM student data", owner: "mine" },
  { title: "Python transformers", detail: "Raw values → each portal’s format", owner: "mine" },
  { title: "API", detail: "FastAPI · Redis cache of student data", owner: "mine" },
  { title: "Chrome extension", detail: "Side panel + background worker", owner: "team" },
  { title: "Playwright runner", detail: "Attached to the user’s own Chrome", owner: "mine" },
  { title: "University portal tab", detail: "Overlay: progress · pause · missing fields", owner: "portal" },
];

const OWNER_LABEL = { mine: "My work", team: "Teammate", portal: "External site" };

// Same shape as the editor demo: sections, each with a validator XPath and steps.
const CONFIG_SAMPLE = `{
  "ref": "northbridge-university",
  "start_url": "https://apply.northbridge.example/portal/",
  "sections": [
    {
      "name": "Basic Information",
      "validator": "//h5[normalize-space()='Basic Information']",
      "steps": [
        { "field": "First Name", "handler": "type",
          "xpath": "//input[@name='firstName']",
          "source": "transform.name.firstName", "required": true },
        { "field": "Date of Birth", "handler": "datepicker",
          "xpath": "//input[@id='dob']",
          "source": "transform.dob", "date_format": "DD/MM/YYYY" }
      ]
    },
    {
      "name": "Visa history",
      "validator": "//h3[contains(.,'Visa history')]",
      "may_be_unavailable": true,
      "steps": [ "…" ]
    }
  ]
}`;

export default function WorkflowArchitecture() {
  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Architecture</p><h2 className="section-title">How the system works.</h2><p className="lead">A simplified view. Each portal is described in configuration; the same engine reads it and drives the page.</p></div>
        <div className="arch-grid">
          <div className="arch-diagram">
            <div className="arch-legend" aria-label="Legend"><span className="arch-tag arch-tag--mine">My work</span><span className="arch-tag arch-tag--team">Teammate</span></div>
            <ol className="arch-flow">
              {NODES.map((node) => (
                <li key={node.title} className={`arch-node arch-node--${node.owner}`}>
                  <div><strong>{node.title}</strong><span>{node.detail}</span></div>
                  <span className={`arch-tag arch-tag--${node.owner}`}>{OWNER_LABEL[node.owner]}</span>
                </li>
              ))}
            </ol>
            <p className="arch-aside"><span className="arch-tag arch-tag--team">Teammate</span> Also part of the platform, built by teammates: job queue (Celery · RabbitMQ), Firebase auth, Docker on AWS ECS Fargate, Bitbucket Pipelines CI/CD.</p>
          </div>
          <figure className="arch-config">
            <figcaption><span className="mono-label">portal config · fictional sample</span></figcaption>
            <JsonBlock text={CONFIG_SAMPLE} label="Trimmed, fictional JSON portal configuration" />
          </figure>
        </div>
      </div>
    </section>
  );
}
