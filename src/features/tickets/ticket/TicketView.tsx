import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { KeyFacts } from "@/components/data/Rows";
import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import type { Project } from "@/features/projects";
import type { Sprint } from "@/features/sprints";
import type { Ticket, TicketWithHistory } from "../data/ticket";
import { formOf, type TicketForm } from "../data/ticketForm";
import { TicketDialog } from "../TicketDialog";
import { TicketLinks, TicketMarks } from "../TicketFacts";
import styles from "../tickets.module.css";
import { TicketHistory } from "./TicketHistory";
import { TicketRecords } from "./TicketRecords";
import { type StepActions, TicketSteps } from "./TicketSteps";

type TicketPageData = { ticket: TicketWithHistory; project: Project; sprints: Sprint[] };

type TicketViewProps = StepActions & {
  data: Loaded<TicketPageData>;
  boardHref: string;
  onSave: (form: TicketForm, ticket: Ticket) => Promise<unknown>;
};

/** View: one ticket, with its next step, what holds it up, and its history. */
export function TicketView({ data, boardHref, ...actions }: TicketViewProps) {
  return (
    <LoadedView
      data={data}
      label="Loading the ticket…"
      errorTitle="We could not load the ticket"
      wayOut={{ label: "Open the board", href: boardHref }}
    >
      {(value) => <ReadyTicket {...value} {...actions} />}
    </LoadedView>
  );
}

type ReadyTicketProps = TicketPageData & Omit<TicketViewProps, "data" | "boardHref">;

function ReadyTicket({ ticket, project, sprints, onSave, ...steps }: ReadyTicketProps) {
  // Kept as the person first saw it, also when the page behind loads a newer version.
  const [edited, setEdited] = useState<Ticket>();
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
        actions={<Button onClick={() => setEdited(ticket)}>Edit ticket</Button>}
      />
      <Split
        aside={
          <>
            <TicketDetailsPanel ticket={ticket} project={project} />
            {ticket.linked && <TicketRecords projectId={project.id} linked={ticket.linked} />}
          </>
        }
      >
        <TicketSteps ticket={ticket} {...steps} />
        <TicketWork ticket={ticket} />
        <TicketHistory lines={ticket.history} />
      </Split>
      {edited && (
        <TicketDialog
          title={`Edit ${edited.key}`}
          action="Save ticket"
          project={project}
          sprints={sprints}
          startValues={formOf(edited, project.parts.includes("research"))}
          onSave={(form) => onSave(form, edited)}
          onClose={() => setEdited(undefined)}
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
  const seen = new Map<string, number>();
  return checks.map((check) => {
    const before = seen.get(check) ?? 0;
    seen.set(check, before + 1);
    return { key: `${before} ${check}`, check };
  });
}
