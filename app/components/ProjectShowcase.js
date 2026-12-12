import Link from "next/link";
import { ToolMark } from "./ToolMark";

const CARDS = [
  { tag: "Professional work", title: "Repeatable Portal Workflows", badge: "94.6% success rate", text: "A configuration-driven workflow that now covers {{portalCount}} universities without a new bot per site.", stack: [{ name: "Python", icon: "python" }, { name: "TypeScript", icon: "typescript" }, { name: "Playwright", icon: "playwright" }, { name: "JSON config", glyph: "json" }, { name: "MongoDB", icon: "mongodb" }], href: "/projects/repeatable-workflows/", wide: true, stats: [["{{portalCount}}", "universities"], ["4,907", "applications"], ["343h 11m", "runtime"]] },
  { tag: "Data collection", title: "From university websites to a standardised course database", badge: "37 scripts created", text: "Source-specific scripts feeding shared normalizers, with quality control before CRM import.", stack: [{ name: "TypeScript", icon: "typescript" }, { name: "Playwright", icon: "playwright" }, { name: "Scrapy", icon: "scrapy" }, { name: "MongoDB", icon: "mongodb" }], href: "/projects/university-data-collection/", stats: [["37", "scripts"], ["72", "universities"]] },
  { tag: "Analytics · AI-assisted build", title: "Education Partner Priority Dashboard", badge: "Won internal hackathon", text: "A dashboard that mines existing partner, course and search-interest data to rank education partners by priority and show what is changing week to week. Won an internal hackathon.", stack: [{ name: "TypeScript", icon: "typescript" }, { name: "MongoDB", icon: "mongodb" }, { name: "Redis", icon: "redis" }, { name: "Codex", icon: "openai" }], href: "/projects/retail-operations-dashboard/", stats: [["1st", "of 3 entries"], ["CRM", "analytics integrated later"]] },
  { tag: "Professional contribution", title: "Entry Requirement Monitoring", badge: "Scheduled checkpoints", text: "A Jira-driven bot that compares university updates with existing records and routes the next action.", stack: [{ name: "Python", icon: "python" }, { name: "Jira", icon: "jira" }, { name: "Scheduled bots", glyph: "bot" }, { name: "MongoDB", icon: "mongodb" }], href: "/projects/entry-requirement-monitoring/", stats: [["Jira", "ticket checkpoint"], ["Daily", "checks"]] },
];

export function ProjectShowcase({ portalCount }) {
  const fill = (value) => value.replaceAll("{{portalCount}}", String(portalCount));
  return (
    <section className="section section--compact" id="work">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Selected work</p>
          <h2 className="section-title">Four problems, four pipelines.</h2>
          <p className="lead">The headline result of each project. Open one for the problem, the decisions, and my contribution.</p>
        </div>
        <div className="showcase-grid">
          {CARDS.map((c) => (
            <Link key={c.title} href={c.href} className={`showcase-card${c.wide ? " showcase-card--wide" : ""}`}>
              <div className="showcase-top"><span className="mono-label">{c.tag}</span><span className="showcase-badge">{c.badge}</span></div>
              <h3>{c.title}</h3>
              <p>{fill(c.text)}</p>
              <dl className="showcase-stats">{c.stats.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{fill(v)}</dd></div>)}</dl>
              <div className="showcase-foot"><div className="showcase-tech"><span className="showcase-tech-label">Tech stack used</span><span className="showcase-tech-icons">{c.stack.map((tool) => <span key={tool.name} className="showcase-tech-icon" title={tool.name}><ToolMark tool={tool} /><span className="sr-only">{tool.name}</span></span>)}</span></div><span className="showcase-arrow" aria-hidden="true">→</span></div>
            </Link>
          ))}
        </div>
        <Link className="text-link all-projects-link" href="/projects/">Explore all projects →</Link>
      </div>
    </section>
  );
}
