import Ownership from "./Ownership";

const WHO = [
  { who: "Me", tone: "mine", items: ["Data pipelines", "Config model & editor", "Conditional form logic", "Playwright improvements", "Handoffs, retries, run status", "FastAPI · Redis", "Analytics dashboards"] },
  { who: "Teammates", tone: "team", items: ["Chrome extension UI", "Celery", "RabbitMQ", "Initial browser automation", "Docker · AWS ECS Fargate", "Firebase auth", "Bitbucket Pipelines CI/CD"] },
  { who: "Manager", tone: "lead", items: ["Human-checkpoint approach", "Managed the work"] },
];

const MINE = {
  title: "Data, configuration and automation",
  bullets: [
    "Owned the data pipelines that transform MongoDB CRM data into portal-ready values.",
    "Designed the JSON configuration model and workflow editor, plus conditional form logic.",
    "Improved the Playwright automation: faster and more reliable, with error handling, new features, and a configurable human-like mode to reduce bot blocks.",
    "Implemented human handoffs, retries and run-status routing.",
    "Built the Python/FastAPI API pieces, Redis caching of student data, and analytics dashboards showing the project’s impact.",
    "Handled Jira tickets for improvements and bugs.",
  ],
};

const TEAM = {
  title: "Clear ownership boundaries",
  text: "A teammate built the Chrome extension UI, Celery and RabbitMQ components, and initially implemented the browser automation. Teammates also built the platform’s Docker and AWS ECS Fargate deployment, Firebase authentication and Bitbucket Pipelines CI/CD. My manager proposed the human-checkpoint approach and managed the work.",
};

export default function WorkflowRoles() {
  return <Ownership rows={WHO} mine={MINE} team={TEAM} />;
}
