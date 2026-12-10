// "Who did what" chip rows plus the My contribution / Team contribution cards.
// rows: [{ who, tone: "mine" | "team" | "lead", items }]
export default function Ownership({ rows, mine, team }) {
  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Ownership</p><h2 className="section-title">Who did what.</h2></div>
        <div className="who-did-what" aria-label="Who did what">
          {rows.map((row) => (
            <div key={row.who} className="who-row">
              <span className={`arch-tag arch-tag--${row.tone}`}>{row.who}</span>
              <ul>{row.items.map((item) => <li key={item} className="meta-chip">{item}</li>)}</ul>
            </div>
          ))}
        </div>
        <div className="split-cards">
          <article className="detail-card"><p className="eyebrow">My contribution</p><h3>{mine.title}</h3><ul>{mine.bullets.map((b) => <li key={b}>{b}</li>)}</ul></article>
          <article className="detail-card"><p className="eyebrow">Team contribution</p><h3>{team.title}</h3><p>{team.text}</p></article>
        </div>
      </div>
    </section>
  );
}
