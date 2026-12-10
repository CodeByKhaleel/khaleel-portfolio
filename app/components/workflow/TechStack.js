import { ToolMark } from "../DataStudio";

// "Tech used in this project" logo grid. groups: [{ label, tone: "mine" | "team", items: [{ name, role, tools }] }]
export default function TechStack({ groups, eyebrow = "Stack", title = "Tech used in this project." }) {
  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">{eyebrow}</p><h2 className="section-title">{title}</h2></div>
        {groups.map((group) => (
          <div key={group.label} className="stack-group">
            <h3 className="stack-group-title"><span className={`arch-tag arch-tag--${group.tone}`}>{group.label}</span></h3>
            <ul className="stack-tiles">
              {group.items.map((item) => (
                <li key={item.name} className="stack-tile">
                  <span className="stack-tile-icons" aria-hidden="true">{item.tools.map((tool, index) => <ToolMark key={index} tool={tool} />)}</span>
                  <span className="stack-tile-text"><strong>{item.name}</strong><small>{item.role}</small></span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
