import { existsSync } from "node:fs";
import { join } from "node:path";
import LegacyPage from "../../components/LegacyPage";
import WorkflowBoard from "../../components/WorkflowBoard";
import WorkflowHero from "../../components/WorkflowHero";
import WorkflowDesignCards from "../../components/workflow/WorkflowDesignCards";
import WorkflowArchitecture from "../../components/workflow/WorkflowArchitecture";
import WorkflowStack from "../../components/workflow/WorkflowStack";
import WorkflowRoles from "../../components/workflow/WorkflowRoles";
import { createRouteMetadata } from "../../seo";
import { portalCount } from "../../stats";

export const metadata = createRouteMetadata({
  title: "Turning Repetitive Submissions into Repeatable Workflows",
  description: "Student data from MongoDB transformed into each portal's format, filled by configurable Playwright browser automation, with human checkpoints for OTP and CAPTCHA.",
  path: "/projects/repeatable-workflows/",
});

// The "Watch demo" button only appears once both media files are committed.
const hasDemoVideo = ["demo.mp4", "poster.jpg"].every((file) => existsSync(join(process.cwd(), "public", "media", file)));

export default function RepeatableWorkflowsPage() {
  return (
    <LegacyPage
      pageKey="repeatableWorkflows"
      interactiveHero={<WorkflowHero portalCount={portalCount} />}
      interactiveSlot={<WorkflowBoard portalCount={portalCount} />}
      extraSlots={{
        WORKFLOW_DESIGN: <WorkflowDesignCards hasVideo={hasDemoVideo} portalCount={portalCount} />,
        WORKFLOW_ARCH: <WorkflowArchitecture />,
        WORKFLOW_STACK: <WorkflowStack />,
        WORKFLOW_ROLES: <WorkflowRoles />,
      }}
    />
  );
}
