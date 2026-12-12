import { EntryMonitoringCase, LakehouseCase, PartnerDashboardCase, RepeatableWorkflowsCase, UniversityDataCollectionCase } from "../cases/ProjectCases";
import ChapterTransitions from "./ChapterTransitions";

export const PROJECT_CHAPTERS = [
  { slug: "repeatable-workflows", short: "Portal workflows", title: "Turning Repetitive Submissions into Repeatable Workflows", Case: RepeatableWorkflowsCase },
  { slug: "university-data-collection", short: "University data", title: "From university websites to a standardised course database", Case: UniversityDataCollectionCase },
  { slug: "retail-operations-dashboard", short: "Partner dashboard", title: "Education Partner Priority Dashboard", Case: PartnerDashboardCase },
  { slug: "entry-requirement-monitoring", short: "Requirement monitoring", title: "University Entry Requirement Monitoring", Case: EntryMonitoringCase },
  { slug: "education-analytics-lakehouse", short: "Analytics lakehouse", title: "Education Analytics Lakehouse", Case: LakehouseCase },
];

const pad = (n) => String(n).padStart(2, "0");

// Every project's full case study, one after another on the home page. Each one is a chapter:
// it opens as it scrolls in and closes as it scrolls out, then the next one opens.
export default function ProjectChapters() {
  const total = pad(PROJECT_CHAPTERS.length);
  return (
    <ChapterTransitions>
      <div className="container section-heading chapters-intro">
        <p className="eyebrow">Selected work</p>
        <h2 className="section-title">Five projects, start to finish.</h2>
        <p className="lead">Each full case study is right here. Keep scrolling: when one project ends it closes, and the next one opens.</p>
      </div>
      <nav className="chapters-nav" aria-label="Projects">
        <ol>
          {PROJECT_CHAPTERS.map((project, i) => (
            <li key={project.slug}>
              <a href={`#${project.slug}`} data-chapter-link="">
                <span className="chapters-nav-num">{pad(i + 1)}</span>
                <span className="chapters-nav-label">{project.short}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {PROJECT_CHAPTERS.map(({ slug, short, title, Case }, i) => (
        <article key={slug} className="chapter" id={slug} data-chapter="" aria-label={`Project ${i + 1} of ${PROJECT_CHAPTERS.length}: ${title}`}>
          <div className="chapter-surface">
            <p className="chapter-tag container"><span className="chapter-count">{pad(i + 1)} / {total}</span>{short}</p>
            <Case embedded />
          </div>
        </article>
      ))}
    </ChapterTransitions>
  );
}
