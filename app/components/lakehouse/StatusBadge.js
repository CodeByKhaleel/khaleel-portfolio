const LABEL = { implemented: "Implemented", tested: "Tested", in_progress: "In progress", planned: "Planned", not_implemented: "Not implemented" };
const ICON = { implemented: "✓", tested: "✓✓", in_progress: "◐", planned: "○", not_implemented: "–" };

export default function StatusBadge({ status, className = "" }) {
  return (
    <span className={`lh-badge lh-badge--${status} ${className}`}>
      <span aria-hidden="true">{ICON[status]}</span>{LABEL[status] || status}
    </span>
  );
}
