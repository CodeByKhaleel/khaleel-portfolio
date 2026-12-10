import Link from "next/link";

// The public sample dashboard. The existing link is unchanged; the custom-domain button
// appears only once `links.partnerDashboardCustom` is set in content.json.
export default function PartnerLinks({ customUrl }) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return (
    <section className="section section--compact">
      <div className="container project-showcase-card">
        <Link className="project-showcase-media" href="/projects/retail-operations-dashboard/"><img src={`${basePath}/images/partner-priority-dashboard-preview.png`} alt="Retail Operations Dashboard mockup using sample data" loading="lazy" /><span>View the mockup →</span></Link>
        <div className="project-showcase-copy">
          <p className="eyebrow">Interactive mockup · Sample data</p>
          <h2 className="section-title">Explore the dashboard in a retail setting</h2>
          <p>The Retail Operations Dashboard is a public mockup of this partner dashboard concept, adapted with sample retail data instead of workplace records.</p>
          <div className="button-row">
            <Link className="button" href="/projects/retail-operations-dashboard/">View the mockup →</Link>
            {customUrl ? <a className="button button--secondary" href={customUrl} target="_blank" rel="noreferrer">Live sample (custom domain) ↗</a> : null}
          </div>
          <p className="pd-sample-label"><span aria-hidden="true">●</span> Sample data, no real company data</p>
        </div>
      </div>
    </section>
  );
}
