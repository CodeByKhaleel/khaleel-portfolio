import { formatDate } from "./progress";

const DOC_LABELS = {
  "architecture.md": ["Architecture", "How the layers and schemas fit together"],
  "engineering-build-log.md": ["Engineering build log", "Decisions, troubleshooting and lessons"],
  "data-dictionary.md": ["Data dictionary", "Columns and meanings for each dataset"],
  "data-quality-rules.md": ["Data quality rules", "What Silver checks and why"],
  "design-decisions.md": ["Design decisions", "Choices made and alternatives considered"],
};
const ORDER = Object.keys(DOC_LABELS);

// Links only to docs that exist in the repo; build log and gallery stay hidden until there is content.
export default function LakehouseDocs({ docs, buildLog, gallery }) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const sortedDocs = [...docs].sort((a, b) => ORDER.indexOf(a.name) - ORDER.indexOf(b.name));
  const logDoc = docs.find((d) => d.name === "engineering-build-log.md");
  if (!sortedDocs.length && !buildLog.length && !gallery.length) return null;

  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Documentation</p><h2 className="section-title">Read how it’s built.</h2></div>

        {sortedDocs.length > 0 && (
          <ul className="lh-docs">
            {sortedDocs.map((doc) => (
              <li key={doc.name}>
                <a href={doc.url} target="_blank" rel="noreferrer">
                  <strong>{DOC_LABELS[doc.name][0]} <span aria-hidden="true">↗</span></strong>
                  <small>{DOC_LABELS[doc.name][1]}</small>
                  <code>docs/{doc.name}</code>
                </a>
              </li>
            ))}
          </ul>
        )}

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
