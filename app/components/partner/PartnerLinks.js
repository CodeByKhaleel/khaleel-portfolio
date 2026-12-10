// The public sample dashboard (PulseOps, a retail mockup of this dashboard). The Vercel link
// is unchanged; the custom-domain button appears only once `links.partnerDashboardCustom`
// is set in content.json.
const LIVE_URL = "https://retail-ops-dashboard-9faf.vercel.app/";

export default function PartnerLinks({ customUrl }) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return (
    <section className="section section--compact" id="live-mockup">
      <div className="container project-showcase-card">
        <a className="project-showcase-media" href={LIVE_URL} target="_blank" rel="noreferrer"><img src={`${basePath}/images/partner-priority-dashboard-preview.png`} alt="Preview of the Retail Operations Dashboard mockup using sample data" loading="lazy" /><span>Open live dashboard ↗</span></a>
        <div className="project-showcase-copy">
          <p className="eyebrow">Live mockup · Sample data</p>
          <h2 className="section-title">Explore the live dashboard</h2>
          <p>PulseOps, the Retail Operations Dashboard, is a public mockup of this partner dashboard, adapted to a retail setting with sample data instead of workplace records.</p>
          <p>It explores dashboard design, API architecture, filtering, analytics, chart-driven insights, and fulfillment workflows.</p>
          <div className="button-row">
            <a className="button" href={LIVE_URL} target="_blank" rel="noreferrer">Open live dashboard ↗</a>
            {customUrl ? <a className="button button--secondary" href={customUrl} target="_blank" rel="noreferrer">Live sample (custom domain) ↗</a> : null}
          </div>
          <p className="pd-sample-label"><span aria-hidden="true">●</span> Sample data, no real company data</p>
        </div>
      </div>
    </section>
  );
}
