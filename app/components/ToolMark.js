import { TOOL_ICONS } from "./toolIcons";

// Neutral outline glyphs for the items that have no brand logo.
const GLYPHS = {
  etl: <path d="M4 7h10M10 3l4 4-4 4M20 17H10M14 13l-4 4 4 4" />,
  json: <path d="M9 4C6.5 4 7 7 7 9s-1 3-3 3c2 0 3 1 3 3s-.5 5 2 5M15 4c2.5 0 2 3 2 5s1 3 3 3c-2 0-3 1-3 3s.5 5-2 5" />,
  ai: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />,
  bot: <path d="M12 3v3M6 8h12a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7a2 2 0 012-2zM9 13v1M15 13v1M9 17h6" />,
  check: <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.500-7-10V6l7-3zM8.500 12l2.500 2.500L15.500 10" />,
  import: <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  clock: <path d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2" />,
  sheet: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  delta: <path d="M12 4L3.5 19h17L12 4zM12 10l-3.2 5.5h6.4L12 10z" />,
  catalog: <path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />,
  sql: <path d="M4 5h16v14H4zM4 10h16M9 10v9M8 7.5h.01" />,
};

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function ToolMark({ tool }) {
  if (tool.img) return <img className="tool-mark tool-mark--img" src={`${BASE_PATH}/tool-icons/${tool.img}.svg`} alt="" width="24" height="24" loading="lazy" />;
  if (tool.icon && TOOL_ICONS[tool.icon].markup) return <svg className="tool-mark" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true" dangerouslySetInnerHTML={{ __html: TOOL_ICONS[tool.icon].markup }} />;
  if (tool.icon) {
    const icon = TOOL_ICONS[tool.icon];
    const parts = icon.parts || [icon];
    return <svg className="tool-mark" viewBox="0 0 24 24" aria-hidden="true">{parts.map((part, i) => <path key={i} d={part.path} fill={part.color} />)}</svg>;
  }
  return <svg className="tool-mark tool-mark--glyph" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{GLYPHS[tool.glyph]}</g></svg>;
}
