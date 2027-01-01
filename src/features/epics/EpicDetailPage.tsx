"use client";

import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { PartOff } from "@/components/layout/PartOff";
import { LinkedRecords } from "@/components/records/LinkedRecords";
import { toLinkGroups, useDeleteLink, useLinks } from "@/components/records/useLinks";
import { joinLoaded } from "@/core/api/loaded";
import { recordAddress } from "@/core/recordAddress";
import { useProject } from "@/features/projects";
import type { EpicRecord } from "./data/epic";
import { useEpic, useEpics, useUpdateEpic } from "./data/queries";
import { EditEpicDialog, StopEpicDialog } from "./EpicActionDialogs";
import { type EpicPage as EpicPageData, EpicView } from "./EpicView";
import type { Epic } from "./epics";

type TicketState = Epic["tickets_by_sprint"][number]["tickets"][number]["state"];

const VALID_TICKET_STATES: ReadonlySet<string> = new Set<TicketState>([
  "todo",
  "in_progress",
  "review",
  "done",
]);

function ticketStateOf(state: string): TicketState {
  return VALID_TICKET_STATES.has(state) ? (state as TicketState) : "todo";
}

function buildEpicPage(projectId: string, item: EpicRecord): EpicPageData {
  const base = `/projects/${projectId}`;
  return {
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
          state: ticketStateOf(ticket.state),
        })),
      })),
    },
    questions: [],
    decisions: [],
    boardHref: `${base}/board`,
    addTicketHref: `${base}/tickets`,
    ticketHrefs: recordAddress(projectId, "ticket", "") ?? `${base}/tickets/`,
    sprintHrefs: `${base}/sprints`,
    outcomeHrefs: {
      question: recordAddress(projectId, "question", "") ?? `${base}/questions/`,
      decision: recordAddress(projectId, "decision", "") ?? `${base}/decisions/`,
      paper: recordAddress(projectId, "paper", "") ?? `${base}/papers/`,
      experiment: recordAddress(projectId, "experiment", "") ?? `${base}/experiments/`,
      claim: recordAddress(projectId, "claim", "") ?? `${base}/claims/`,
    },
  };
}

/** Page: one epic with edit/stop actions, tickets grouped by sprint, outcomes and links. */
export function EpicDetailPage({ projectId, epicId }: { projectId: string; epicId: string }) {
  const project = useProject(projectId);
  const epic = useEpic(epicId);
  const epics = useEpics(projectId);
  const update = useUpdateEpic(projectId, epicId);
  const links = useLinks("epic", epicId);
  const removeLink = useDeleteLink();
  const [dialog, setDialog] = useState<"edit" | "stop">();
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
  if (epics.status === "ready" && !epics.value.some((item) => item.id === epicId)) {
    return (
      <EmptyState title="This epic is not in this project">
        Open it from its own project instead.
      </EmptyState>
    );
  }
  const data =
    joined.status === "ready"
      ? { status: "ready" as const, value: buildEpicPage(projectId, joined.value.epic) }
      : joined;
  const crumbs = [
    ...(project.status === "ready" ? [{ label: project.value.name, href: base }] : []),
    { label: "Epics", href: `${base}/epics` },
  ];
  const linkGroups = links.status === "ready" ? toLinkGroups(projectId, links.value.groups) : [];
  const updateError = update.error instanceof Error ? update.error : null;

  return (
    <>
      <EpicView data={data} crumbs={crumbs} />
      {joined.status === "ready" && (
        <>
          <div>
            <Button onClick={() => setDialog("edit")}>Edit epic</Button>
            {joined.value.epic.state !== "stopped" && (
              <Button variant="danger" onClick={() => setDialog("stop")}>
                Stop epic
              </Button>
            )}
          </div>
          <LinkedRecords groups={linkGroups} onRemove={(linkId) => removeLink.mutate(linkId)} />
        </>
      )}
      {dialog === "edit" && joined.status === "ready" && (
        <EditEpicDialog
          initial={joined.value.epic}
          isPending={update.isPending}
          error={updateError}
          onSave={(body) =>
            update.mutate(
              { ...body, version: joined.value.epic.version },
              { onSuccess: () => setDialog(undefined) },
            )
          }
          onClose={() => setDialog(undefined)}
        />
      )}
      {dialog === "stop" && joined.status === "ready" && (
        <StopEpicDialog
          isPending={update.isPending}
          error={updateError}
          onSave={(reason) =>
            update.mutate(
              { stopped: true, stopped_reason: reason, version: joined.value.epic.version },
              { onSuccess: () => setDialog(undefined) },
            )
          }
          onClose={() => setDialog(undefined)}
        />
      )}
    </>
  );
}
