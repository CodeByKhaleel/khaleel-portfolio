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

const CONFIG_SAMPLE = `{
  "portal": "northbridge-example",
  "steps": [
    {
      "page": "//h2[contains(.,'Personal details')]",
      "fields": [
        { "xpath": "//input[@name='givenName']",
          "source": "first_name", "transform": "title_case" },
        { "xpath": "//input[@name='dob']",
          "source": "dob", "transform": "date:DD/MM/YYYY" },
        { "xpath": "//select[@id='nationality']",
          "source": "country", "transform": "country_name" }
      ]
    },
    {
      "page": "//h2[contains(.,'Verification')]",
      "checkpoint": "otp"
    },
    {
      "page": "//h2[contains(.,'Visa history')]",
      "when": { "source": "has_visa_refusal", "equals": "Yes" },
      "fields": [ "…" ]
    }
  ]
}`;

function highlight(line) {
  const parts = line.split(/("(?:[^"\\]|\\.)*")(\s*:)?/g);
  const out = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(parts[i]);
    if (parts[i + 1]) out.push(<span key={i} className={parts[i + 2] ? "workflow-config-key" : "arch-config-str"}>{parts[i + 1]}</span>);
    if (parts[i + 2]) out.push(parts[i + 2]);
  }
  return out;
}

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
            <p className="arch-aside"><span className="arch-tag arch-tag--team">Teammate</span> Job queue (Celery · RabbitMQ) is part of the platform, built by a teammate.</p>
          </div>
          <figure className="arch-config">
            <figcaption><span className="mono-label">portal config · fictional sample</span></figcaption>
            <pre className="workflow-config-code arch-config-code" tabIndex={0} aria-label="Trimmed, fictional JSON portal configuration">
              {CONFIG_SAMPLE.split("\n").map((line, index) => <span key={index}>{highlight(line)}{"\n"}</span>)}
            </pre>
          </figure>
        </div>
      </div>
    </section>
  );
}
