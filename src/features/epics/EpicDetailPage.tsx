"use client";

import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useEpic } from "./data/queries";
import { type EpicPage as EpicPageData, EpicView } from "./EpicView";

/** Page: one epic with its tickets grouped by sprint and outcomes. */
export function EpicDetailPage({ projectId, epicId }: { projectId: string; epicId: string }) {
  const project = useProject(projectId);
  const epic = useEpic(epicId);
  const joined = joinLoaded({ project, epic });
  const base = `/projects/${projectId}`;

  if (project.status === "ready" && project.value.uses_epics === false) {
    return (
      <PartOff
        title="Epics"
        description="Epics group tickets across several sprints."
        settingsHref={`${base}/settings`}
      />
    );
  }

  const data =
    joined.status === "ready"
      ? (() => {
          const item = joined.value.epic;
          return {
            status: "ready" as const,
            value: {
              epic: {
                ...item,
                question_id: null,
                decision_id: null,
                tickets_by_sprint: item.tickets_by_sprint.map((group) => ({
                  sprint_id: group.sprint_id,
                  sprint_title: group.sprint_title,
                  tickets: group.tickets.map((ticket) => ({
                    id: ticket.id,
                    key: ticket.key,
                    title: ticket.title,
                    state: "todo" as const,
                  })),
                })),
              },
              questions: [],
              decisions: [],
              boardHref: `${base}/board`,
              addTicketHref: `${base}/tickets`,
              ticketHrefs: `${base}/tickets/`,
              sprintHrefs: `${base}/sprints`,
              outcomeHrefs: {
                question: `${base}/questions/`,
                decision: `${base}/decisions/`,
                paper: `${base}/papers/`,
                experiment: `${base}/experiments/`,
                claim: `${base}/claims/`,
              },
            } satisfies EpicPageData,
          };
        })()
      : joined;

  const crumbs =
    project.status === "ready"
      ? [
          { label: project.value.name, href: base },
          { label: "Epics", href: `${base}/epics` },
        ]
      : [{ label: "Epics", href: `${base}/epics` }];

  return <EpicView data={data} crumbs={crumbs} />;
}
