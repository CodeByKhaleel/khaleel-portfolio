// Small pieces shared by the hero and the demo.
export const TAG_TONE = { Express: "express", Priority: "priority", "At risk": "risk" };

export function sparkPath(series, width = 120, height = 32, pad = 3) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const step = (width - pad * 2) / (series.length - 1);
  return series.map((v, i) => `${i ? "L" : "M"}${(pad + i * step).toFixed(1)} ${(height - pad - ((v - min) / (max - min || 1)) * (height - pad * 2)).toFixed(1)}`).join(" ");
}

export function TagPill({ tag }) {
  return <span className={`pd-tag pd-tag--${TAG_TONE[tag] || "plain"}`}>{tag}</span>;
}
