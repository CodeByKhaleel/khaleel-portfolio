import { formatDate } from "./progress";

// Build log and gallery stay hidden until there is content. Doc links are not shown.
export default function LakehouseDocs({ docs, buildLog, gallery }) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const logDoc = docs.find((d) => d.name === "engineering-build-log.md");
  if (!buildLog.length && !gallery.length) return null;

  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Documentation</p><h2 className="section-title">Read how it’s built.</h2></div>

        {buildLog.length > 0 && logDoc && (
          <article className="detail-card lh-buildlog">
            <p className="eyebrow">Build log</p>
            <h3>Latest entries</h3>
            <ol>
              {buildLog.map((entry) => (
                <li key={`${entry.date}-${entry.title}`}>
                  <time dateTime={entry.date}>{formatDate(entry.date)}</time>
                  <strong>{entry.title}</strong>
                  {entry.excerpt && <p>{entry.excerpt}</p>}
                </li>
              ))}
            </ol>
            <a className="text-link" href={logDoc.url} target="_blank" rel="noreferrer">Read the full log ↗</a>
          </article>
        )}

        {gallery.length > 0 && (
          <div className="lh-gallery">
            <h3>Screenshots</h3>
            <div className="lh-gallery-grid">
              {gallery.map((shot) => (
                <figure key={shot.file}>
                  <img src={`${basePath}/projects/lakehouse/${shot.file}`} alt={shot.alt || shot.caption} loading="lazy" />
                  <figcaption>{shot.caption}</figcaption>
                </figure>
              ))}
            </div>
            <p className="lh-note">Screenshots exclude account and workspace details.</p>
          </div>
        )}
      </div>
    </section>
  );
}
