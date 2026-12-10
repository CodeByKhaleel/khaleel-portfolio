import Link from "next/link";
import { PARTNERS, TRENDS } from "./data";
import { TAG_TONE, TagPill, sparkPath } from "./ui";

const HERO_ROWS = ["Northbridge University", "Lakeview College", "Harbor Institute"].map((name) => PARTNERS.find((p) => p.name === name));
export default function PartnerHero() {
  const spark = TRENDS.Weekly.rising.series;
  return (
    <section className="page-hero workflow-hero">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/projects/">Projects</Link><span aria-hidden="true">/</span><span>Hackathon winner</span></nav>
        <div className="workflow-hero-grid">
          <div className="workflow-hero-copy">
            <p className="eyebrow">Analytics · Data mining · AI-assisted build</p>
            <h1>Education Partner Priority Dashboard</h1>
            <p className="pd-hero-sub">Hackathon-winning partner analytics</p>
            <p className="lead">The data to decide which partners to prioritise already existed, but only as raw collections. I worked out what to mine and how to score it, directed Codex to build it, and the dashboard won the hackathon.</p>
            <div className="meta-strip">
              <span className="meta-chip"><strong>My role</strong> Analysis, business logic and product direction</span>
              <span className="meta-chip"><strong>Result</strong> Won internal hackathon (3 entrants)</span>
              <span className="meta-chip"><strong>Built with</strong> AI-assisted (OpenAI Codex)</span>
              <span className="meta-chip"><strong>Later</strong> Analytics integrated into the internal CRM</span>
            </div>
          </div>

          <div className="portal-demo pd-preview" aria-label="Fictional preview of the partner priority table">
            <div className="portal-demo-head">
              <div><span className="portal-demo-kicker">PARTNER PRIORITY · SAMPLE DATA</span><strong>Top partners this week</strong></div>
              <span className="portal-demo-status portal-demo-status--done">FICTIONAL</span>
            </div>
            <table className="pd-mini-table">
              <thead><tr><th scope="col">Partner</th><th scope="col">Tags</th><th scope="col">Score</th></tr></thead>
              <tbody>
                {HERO_ROWS.map((p, i) => (
                  <tr key={p.name}>
                    <th scope="row">{p.name}<small>{p.country}</small><span className="pd-tags pd-tags--inline" aria-hidden="true">{p.tags.filter((t) => TAG_TONE[t]).map((t) => <TagPill key={t} tag={t} />)}</span></th>
                    <td><span className="pd-tags">{p.tags.filter((t) => TAG_TONE[t]).map((t) => <TagPill key={t} tag={t} />)}</span></td>
                    <td>
                      <span className="pd-score"><b>{p.score.toFixed(2)}</b><span className="pd-bar" aria-hidden="true"><i style={{ width: `${p.score * 100}%`, animationDelay: `${i * 140}ms` }} /></span></span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pd-spark-row">
              <div><span className="portal-card-label">SEARCH INTEREST · NORTHBRIDGE</span><strong className="pd-rising">▲ rising</strong></div>
              <svg className="pd-spark" viewBox="0 0 120 32" role="img" aria-label="Sample sparkline trending up">
                <path d={sparkPath(spark)} pathLength="1" />
              </svg>
            </div>
            <p className="portal-demo-caption">Fictional partners and scores. The real dashboard ran internally on company data.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
