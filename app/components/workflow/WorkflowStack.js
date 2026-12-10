import { ToolMark } from "../DataStudio";

// Not shown on purpose: Docker, AWS, Bitbucket and Firebase were also part of the wider
// environment, but ownership has not been confirmed, so they are kept out of the tiles.
const MINE = [
  { name: "Python 3.11 + FastAPI", role: "API", tools: [{ icon: "python" }, { icon: "fastapi" }] },
  { name: "Redis", role: "Caching student data", tools: [{ icon: "redis" }] },
  { name: "MongoDB + pymongo", role: "CRM data source", tools: [{ icon: "mongodb" }] },
  { name: "Data pipeline", role: "Complete ownership · Python transformers", tools: [{ glyph: "etl" }] },
  { name: "Node.js + Playwright", role: "Browser automation: speed, reliability, error handling, features, human-like mode", tools: [{ icon: "nodedotjs" }, { icon: "playwright" }] },
  { name: "Jira", role: "Tickets for improvements and bugs", tools: [{ icon: "jira" }] },
  { name: "Analytics dashboards", role: "Showcasing the project’s impact", tools: [{ glyph: "chart" }] },
];

const TEAM = [
  { name: "Chrome extension (Manifest V3)", role: "Side panel and background worker UI", tools: [{ icon: "googlechrome" }] },
  { name: "Celery", role: "Task processing", tools: [{ icon: "celery" }] },
  { name: "RabbitMQ", role: "Message queue", tools: [{ icon: "rabbitmq" }] },
];

function Tiles({ items }) {
  return (
    <ul className="stack-tiles">
      {items.map((item) => (
        <li key={item.name} className="stack-tile">
          <span className="stack-tile-icons" aria-hidden="true">{item.tools.map((tool, index) => <ToolMark key={index} tool={tool} />)}</span>
          <span className="stack-tile-text"><strong>{item.name}</strong><small>{item.role}</small></span>
        </li>
      ))}
    </ul>
  );
}

export default function WorkflowStack() {
  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Stack</p><h2 className="section-title">Tech used in this project.</h2></div>
        <div className="stack-group">
          <h3 className="stack-group-title"><span className="arch-tag arch-tag--mine">I worked on this</span></h3>
          <Tiles items={MINE} />
        </div>
        <div className="stack-group">
          <h3 className="stack-group-title"><span className="arch-tag arch-tag--team">Part of the platform (built by teammates)</span></h3>
          <Tiles items={TEAM} />
        </div>
      </div>
    </section>
  );
}
