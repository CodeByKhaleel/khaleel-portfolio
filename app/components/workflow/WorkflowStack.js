import TechStack from "./TechStack";

const MINE = [
  { name: "Python 3.11 + FastAPI", role: "API", tools: [{ icon: "python" }, { icon: "fastapi" }] },
  { name: "Redis", role: "Caching student data", tools: [{ icon: "redis" }] },
  { name: "MongoDB + pymongo", role: "CRM data source", tools: [{ icon: "mongodb" }] },
  { name: "Python data pipeline", role: "Complete ownership · transformers from MongoDB records to each portal’s format", tools: [{ icon: "python" }, { glyph: "etl" }] },
  { name: "Node.js + Playwright", role: "Browser automation: speed, reliability, error handling, features, human-like mode", tools: [{ icon: "nodedotjs" }, { icon: "playwright" }] },
  { name: "Jira", role: "Tickets for improvements and bugs", tools: [{ icon: "jira" }] },
  { name: "Analytics dashboards", role: "Showcasing the project’s impact", tools: [{ glyph: "chart" }] },
];

const TEAM = [
  { name: "Chrome extension (Manifest V3)", role: "Side panel and background worker UI", tools: [{ icon: "googlechrome" }] },
  { name: "Celery", role: "Task processing", tools: [{ icon: "celery" }] },
  { name: "RabbitMQ", role: "Message queue", tools: [{ icon: "rabbitmq" }] },
  { name: "Docker", role: "Containerised services", tools: [{ icon: "docker" }] },
  { name: "Auth · Firebase", role: "User authentication", tools: [{ icon: "firebase" }] },
  { name: "AWS ECS Fargate", role: "Hosting · boto3, ECR", tools: [{ img: "aws" }] },
  { name: "CI/CD · Bitbucket Pipelines", role: "Build and deploy", tools: [{ icon: "bitbucket" }] },
];

export default function WorkflowStack() {
  return <TechStack groups={[{ label: "I worked on this", tone: "mine", items: MINE }, { label: "Part of the platform (built by teammates)", tone: "team", items: TEAM }]} />;
}
