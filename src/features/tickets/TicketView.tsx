"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorMessage, Loading } from "@/components/ui/Messages";
import { PageHeader, Section, Split } from "@/components/ui/Page";
import { KeyFacts } from "@/components/ui/Rows";
import { fetchProject } from "@/features/projects/api";
import type { Project } from "@/features/projects/project";
import { fetchSprints } from "@/features/sprints/api";
import { useLoaded } from "@/lib/useLoaded";
import { fetchTicket } from "./api";
import { TicketDialog } from "./TicketDialog";
import { TicketLinks, TicketMarks } from "./TicketFacts";
import { TicketHistory } from "./TicketHistory";
import { type TicketLinked, TicketRecords } from "./TicketRecords";
import { TicketSteps } from "./TicketSteps";
import type { TicketWithHistory } from "./ticket";
import styles from "./tickets.module.css";

type TicketViewProps = {
  projectId: string;
  ticketId: string;
  /** Left out until the server's records are connected. */
  linked?: TicketLinked;
};

/** One ticket: what it is, its next step, what holds it up, and its history. */
export function TicketView({ projectId, ticketId, linked }: TicketViewProps) {
  const load = useCallback(
    async (signal?: AbortSignal) => {
      const [ticket, project, sprints] = await Promise.all([
        fetchTicket(ticketId, signal),
        fetchProject(projectId, signal),
        fetchSprints(projectId, signal),
      ]);
      // A changed address could show a ticket with another project's links and sprints.
      if (ticket.project_id !== project.id) {
        throw new Error("There is no such ticket in this project. Check the address.");
      }
      return { ticket, project, sprints };
    },
    [ticketId, projectId],
  );
  const { state, reload } = useLoaded(load);
  const [isEditing, setIsEditing] = useState(false);
  if (state.status === "loading") return <Loading>Loading the ticket…</Loading>;
  if (state.status === "failed") return <ErrorMessage error={state.error} />;
  const { ticket, project, sprints } = state.value;
  return (
    <>
      <PageHeader
        title={ticket.title}
        crumbs={[
          { label: project.short_name, href: `/projects/${project.id}` },
          { label: "Board", href: `/projects/${project.id}/board` },
          { label: ticket.key },
        ]}
        meta={<TicketMarks ticket={ticket} />}
        actions={<Button onClick={() => setIsEditing(true)}>Edit ticket</Button>}
      />
      <Split
        aside={
          <>
            <TicketDetailsPanel ticket={ticket} project={project} />
            {linked && <TicketRecords linked={linked} />}
          </>
        }
      >
        <TicketSteps ticket={ticket} onChange={reload} />
        <TicketWork ticket={ticket} />
        <TicketHistory lines={ticket.history} />
      </Split>
      {isEditing && (
        <TicketDialog
          project={project}
          sprints={sprints}
          ticket={ticket}
          onClose={() => setIsEditing(false)}
          onSaved={reload}
        />
      )}
    </>
  );
}

/** What to do, and how to know that it is done. */
function TicketWork({ ticket }: { ticket: TicketWithHistory }) {
  return (
    <Section title="What to do">
      {ticket.description && <p className={styles.description}>{ticket.description}</p>}
      <h3>Checks</h3>
      {ticket.checks.length === 0 ? (
        <p>None yet. It needs one before it can start.</p>
      ) : (
        <ul className={styles.checks}>
          {numberRepeats(ticket.checks).map(({ key, check }) => (
            <li key={key}>{check}</li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function TicketDetailsPanel({ ticket, project }: { ticket: TicketWithHistory; project: Project }) {
  const facts = [
    ...(project.parts.includes("research")
      ? [{ name: "Reason", value: ticket.reason || "No reason yet" }]
      : []),
    ...(ticket.sprint
      ? [
          {
            name: "Sprint",
            value: (
              <Link href={`/projects/${project.id}/board?sprint=${ticket.sprint.id}`}>
                {ticket.sprint.title}
              </Link>
            ),
          },
        ]
      : []),
    ...linkFacts(ticket, project.id),
  ];
  return (
    <Section title="Details">
      <KeyFacts facts={facts} />
    </Section>
  );
}

function linkFacts(ticket: TicketWithHistory, projectId: string) {
  const groups = [
    { name: "Needs first", links: ticket.needs },
    { name: "Part of", links: ticket.parent ? [ticket.parent] : [] },
    { name: "Subtasks", links: ticket.subtasks },
  ];
  return groups
    .filter((group) => group.links.length > 0)
    .map(({ name, links }) => ({
      name,
      value: <TicketLinks projectId={projectId} links={links} />,
    }));
}

/** Two checks can have the same words, and React needs a different key for each line. */
function numberRepeats(checks: string[]) {
  return checks.map((check, index) => {
    const before = checks.slice(0, index).filter((other) => other === check).length;
    return { key: `${before} ${check}`, check };
  });
}
