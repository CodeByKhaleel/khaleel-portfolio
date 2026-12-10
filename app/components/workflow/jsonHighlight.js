// Tiny JSON line highlighter: keys and string values get their own colour.
export function highlightJsonLine(line) {
  const parts = line.split(/("(?:[^"\\]|\\.)*")(\s*:)?/g);
  const out = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(parts[i]);
    if (parts[i + 1]) out.push(<span key={i} className={parts[i + 2] ? "workflow-config-key" : "arch-config-str"}>{parts[i + 1]}</span>);
    if (parts[i + 2]) out.push(parts[i + 2]);
  }
  return out;
}

export function JsonBlock({ text, className = "", label }) {
  return (
    <pre className={`workflow-config-code arch-config-code ${className}`} tabIndex={0} aria-label={label}>
      {text.split("\n").map((line, index) => <span key={index}>{highlightJsonLine(line)}{"\n"}</span>)}
    </pre>
  );
}
