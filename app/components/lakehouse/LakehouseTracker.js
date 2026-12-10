import StatusBadge from "./StatusBadge";
import { LAYERS, formatDate } from "./progress";

const LAYER_INFO = {
  bronze: { schema: "education_lakehouse.bronze", role: "Ingestion. Source preserved, minimal transformation, columns kept as strings where appropriate." },
  silver: { schema: "education_lakehouse.silver", role: "Cleaning, validation and standardisation." },
  gold: { schema: "education_lakehouse.gold", role: "Business-facing aggregates." },
};

export default function LakehouseTracker({ data, repoUrl }) {
  const updated = formatDate(data.updated);
  return (
    <section className="section section--compact" id="progress">
      <div className="container">
        <div className="section-title-row section-heading">
          <div>
            <p className="eyebrow">Live progress</p>
            <h2 className="section-title">Where the pipeline stands.</h2>
            <p className="lead">Statuses come from the project repo’s progress file, refreshed on every rebuild. Nothing is marked done until it is.</p>
          </div>
          {updated && <p className="lh-updated"><span aria-hidden="true">●</span> Last updated {updated}</p>}
        </div>

        <ol className="lh-tracker" aria-label="Medallion layers">
          {LAYERS.map((layer, index) => {
            const items = data.items.filter((item) => item.layer === layer);
            return (
              <li key={layer} className={`lh-step lh-step--${data.layers[layer]}`}>
                <div className="lh-step-head">
                  <span className="lh-step-index">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{layer[0].toUpperCase() + layer.slice(1)}</h3>
                    <code>{LAYER_INFO[layer].schema}</code>
                  </div>
                  <StatusBadge status={data.layers[layer]} />
                </div>
                <p className="lh-step-role">{LAYER_INFO[layer].role}</p>
                <ul className="lh-items">
                  {items.map((item) => (
                    <li key={item.id}><span>{item.label}</span><StatusBadge status={item.status} /></li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>

        {data.commits.length > 0 && (
          <div className="lh-activity">
            <div className="lh-activity-head">
              <h3>Recent activity</h3>
              {repoUrl && <a className="text-link" href={`${repoUrl}/commits`} target="_blank" rel="noreferrer">All commits ↗</a>}
            </div>
            <ol>
              {data.commits.map((commit) => (
                <li key={`${commit.date}-${commit.message}`}>
                  <time dateTime={commit.date}>{formatDate(commit.date)}</time>
                  {commit.url ? <a href={commit.url} target="_blank" rel="noreferrer">{commit.message}</a> : <span>{commit.message}</span>}
                </li>
              ))}
            </ol>
            <p className="lh-note">Latest commit messages from the public repo, as of the last site build.</p>
          </div>
        )}
      </div>
    </section>
  );
}
