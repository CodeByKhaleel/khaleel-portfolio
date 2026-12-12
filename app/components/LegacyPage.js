import pageContent from "../content.json";
import { fillStats } from "../stats";

function withBasePath(markup) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const cleanMarkup = markup.replace(/\sdata-route="[^"]*"/g, "");
  if (!basePath) return cleanMarkup;

  return cleanMarkup
    .replace(/(href|src)="\/(?!\/)/g, `$1="${basePath}/`)
    .replace(/srcset="([^"]*)"/g, (_, list) => `srcset="${list.replace(/(^|,\s*)\/(?!\/)/g, `$1${basePath}/`)}"`);
}

export default function LegacyPage({ pageKey, embedded = false, idPrefix = "", interactiveSlot, interactiveHero, dataCollectionFlow, entryMonitoringFlow, homeDemo, homeApproach, homeProjects, homeRecommendations, extraSlots = {}, tokens = {} }) {
  let markup = pageContent[pageKey];
  if (typeof markup !== "string") return null;
  markup = fillStats(markup);
  // Several case studies share the home page, so their ids get a prefix to stay unique.
  if (idPrefix) markup = markup.replace(/\b(id|aria-describedby|aria-controls|aria-labelledby)="([^"]+)"/g, (m, attr, value) => `${attr}="${value.split(" ").map((v) => idPrefix + v).join(" ")}"`);
  // Page-specific values computed at build time, e.g. {{lakehouseSummary}}.
  markup = markup.replace(/\{\{(\w+)\}\}/g, (token, key) => (key in tokens ? String(tokens[key]).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]) : token));

  if (pageKey === "home") {
    markup = markup.replace('<section class="section section--compact section-anchor"', '<!--HOME_DEMO--><section class="section section--compact section-anchor"');
    markup = markup.replace(/<section class="section section--compact">\s*<div class="container">\s*<div class="section-title-row section-heading">[\s\S]*?<\/section>/, '<!--HOME_PROJECTS-->');
    markup = markup.replace(/<section class="section section--compact" id="approach">[\s\S]*?<\/section>/, '<!--HOME_APPROACH-->');
    markup = markup.replace(/<section class="section section--compact" id="recommendations">[\s\S]*?<\/section>/, '<!--HOME_RECOMMENDATIONS-->');
  }

  const updatedMarkup = markup.replace(
    "My work spans data extraction, ETL, quality, and automation. I’m now building toward larger-scale data engineering.",
    "I build data extraction pipelines, ETL workflows, and automation systems that turn complex data into reliable, usable information. Currently expanding into modern data platforms and large-scale data engineering.",
  );

  const slots = {
    WORKFLOW_BOARD: interactiveSlot,
    WORKFLOW_HERO: interactiveHero,
    DATA_COLLECTION_FLOW: dataCollectionFlow,
    ENTRY_MONITORING_FLOW: entryMonitoringFlow,
    HOME_DEMO: homeDemo,
    HOME_APPROACH: homeApproach,
    HOME_PROJECTS: homeProjects,
    HOME_RECOMMENDATIONS: homeRecommendations,
    ...extraSlots,
  };
  const parts = updatedMarkup.split(new RegExp(`<!--(${Object.keys(slots).join("|")})-->`));
  if (parts.length > 1) {
    const Wrapper = embedded ? "div" : "main";
    return (
      <Wrapper id={embedded ? undefined : "main"}>
        {parts.map((part, index) => {
          if (index % 2 === 1) return slots[part] ? <div key={`slot-${index}`}>{slots[part]}</div> : null;
          return part ? <div key={`markup-${index}`} dangerouslySetInnerHTML={{ __html: withBasePath(part) }} /> : null;
        })}
      </Wrapper>
    );
  }

  if (embedded) return <div dangerouslySetInnerHTML={{ __html: withBasePath(updatedMarkup) }} />;
  return <main id="main" dangerouslySetInnerHTML={{ __html: withBasePath(updatedMarkup) }} />;
}
