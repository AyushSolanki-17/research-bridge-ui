"use client";

import { PartOff } from "@/components/layout/PartOff";
import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useDecisions, useQuestions } from "@/features/research";
import { useCreateEpic, useEpics } from "./data/queries";
import { type EpicList, EpicListView, type EpicRow } from "./EpicListView";

/** Page: every epic of a project. */
export function EpicsPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const epics = useEpics(projectId);
  const questions = useQuestions(projectId);
  const decisions = useDecisions(projectId);
  const create = useCreateEpic(projectId);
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

  const joined = joinLoaded({ project, epics, questions, decisions });
  const data =
    joined.status === "ready"
      ? (() => {
          const rows: EpicRow[] = joined.value.epics.map((epic) => {
            const tickets = epic.tickets_by_sprint.flatMap((group) => group.tickets);
            const done = tickets.filter((ticket) => ticket.state === "done").length;
            return {
              epic: {
                id: epic.id,
                number: epic.number,
                title: epic.title,
                goal: epic.goal,
                done_when: epic.done_when,
                stop_when: epic.stop_when,
                state: epic.state,
                stopped_reason: epic.stopped_reason,
                question_id: null,
                decision_id: null,
                tickets_by_sprint: epic.tickets_by_sprint.map((group) => ({
                  sprint_id: group.sprint_id,
                  sprint_title: group.sprint_title,
                  tickets: group.tickets.map((ticket) => ({
                    id: ticket.id,
                    key: ticket.key,
                    title: ticket.title,
                    state: "todo" as const,
                  })),
                })),
                outcomes: epic.outcomes,
                version: epic.version,
              },
              href: `${base}/epics/${epic.id}`,
              done,
              total: tickets.length,
              sprintCount: epic.tickets_by_sprint.length,
            };
          });
          return {
            status: "ready" as const,
            value: {
              usesEpics: joined.value.project.uses_epics !== false,
              settingsHref: `${base}/settings`,
              rows,
              questions: joined.value.questions.map((item) => ({
                id: item.id,
                title: item.text,
                href: `${base}/questions/${item.id}`,
              })),
              decisions: joined.value.decisions.map((item) => ({
                id: item.id,
                title: item.text,
                href: `${base}/decisions/${item.id}`,
              })),
            } satisfies EpicList,
          };
        })()
      : joined;

  const crumbs = project.status === "ready" ? [{ label: project.value.name, href: base }] : [];

  return (
    <EpicListView
      data={data}
      crumbs={crumbs}
      onAdd={async (epic) => {
        await create.mutateAsync({
          title: epic.title,
          goal: epic.goal,
          done_when: epic.done_when,
          stop_when: epic.stop_when,
        });
      }}
    />
  );
}
