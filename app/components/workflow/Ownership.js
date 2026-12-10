// "Who did what" chip rows plus the My contribution / Team contribution cards.
// rows: [{ who, tone: "mine" | "team" | "lead", items }] (optional)
// mine: { title, bullets? , text?, note? }; team is optional: without it the card spans the row.
export default function Ownership({ rows = [], mine, team, eyebrow = "Ownership", title = "Who did what." }) {
  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">{eyebrow}</p><h2 className="section-title">{title}</h2></div>
        {rows.length > 0 && (
          <div className="who-did-what" aria-label="Who did what">
            {rows.map((row) => (
              <div key={row.who} className="who-row">
                <span className={`arch-tag arch-tag--${row.tone}`}>{row.who}</span>
                <ul>{row.items.map((item) => <li key={item} className="meta-chip">{item}</li>)}</ul>
              </div>
            ))}
          </div>
        )}
        <div className={team ? "split-cards" : "ownership-single"}>
          <article className="detail-card">
            <p className="eyebrow">My contribution</p>
            <h3>{mine.title}</h3>
            {mine.bullets && <ul>{mine.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
            {mine.text && <p>{mine.text}</p>}
            {mine.note && <p className="ownership-note">{mine.note}</p>}
          </article>
          {team && <article className="detail-card"><p className="eyebrow">Team contribution</p><h3>{team.title}</h3><p>{team.text}</p></article>}
        </div>
      </div>
    </section>
  );
}
