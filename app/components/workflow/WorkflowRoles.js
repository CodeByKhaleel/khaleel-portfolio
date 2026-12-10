const WHO = [
  { who: "Me", tone: "mine", items: ["Data pipelines", "Config model & editor", "Conditional form logic", "Playwright improvements", "Handoffs, retries, run status", "FastAPI · Redis", "Analytics dashboards"] },
  { who: "Teammates", tone: "team", items: ["Chrome extension UI", "Celery", "RabbitMQ", "Initial browser automation", "Docker · AWS ECS Fargate", "Firebase auth", "Bitbucket Pipelines CI/CD"] },
  { who: "Manager", tone: "lead", items: ["Human-checkpoint approach", "Managed the work"] },
];

export default function WorkflowRoles() {
  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Ownership</p><h2 className="section-title">Who did what.</h2></div>
        <div className="who-did-what" aria-label="Who did what">
          {WHO.map((row) => (
            <div key={row.who} className="who-row">
              <span className={`arch-tag arch-tag--${row.tone}`}>{row.who}</span>
              <ul>{row.items.map((item) => <li key={item} className="meta-chip">{item}</li>)}</ul>
            </div>
          ))}
        </div>
        <div className="split-cards">
          <article className="detail-card"><p className="eyebrow">My contribution</p><h3>Data, configuration and automation</h3><ul>
            <li>Owned the data pipelines that transform MongoDB CRM data into portal-ready values.</li>
            <li>Designed the JSON configuration model and workflow editor, plus conditional form logic.</li>
            <li>Improved the Playwright automation: faster and more reliable, with error handling, new features, and a configurable human-like mode to reduce bot blocks.</li>
            <li>Implemented human handoffs, retries and run-status routing.</li>
            <li>Built the Python/FastAPI API pieces, Redis caching of student data, and analytics dashboards showing the project’s impact.</li>
            <li>Handled Jira tickets for improvements and bugs.</li>
          </ul></article>
          <article className="detail-card"><p className="eyebrow">Team contribution</p><h3>Clear ownership boundaries</h3><p>A teammate built the Chrome extension UI, Celery and RabbitMQ components, and initially implemented the browser automation. Teammates also built the platform’s Docker and AWS ECS Fargate deployment, Firebase authentication and Bitbucket Pipelines CI/CD. My manager proposed the human-checkpoint approach and managed the work.</p></article>
        </div>
      </div>
    </section>
  );
}
