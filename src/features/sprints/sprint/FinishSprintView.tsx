"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { type Column, DataTable } from "@/components/data/DataTable";
import { Row, Rows } from "@/components/data/Rows";
import { LoadedView } from "@/components/feedback/LoadedView";
import { SelectField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Section } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import { type Finishing, type SprintTicket, unfinished } from "../data/plan";

type FinishSprintViewProps = {
  data: Loaded<Finishing>;
  backHref: string;
  /** For each unfinished ticket, a sprint's ID, or "" for the backlog. */
  onFinish: (sprintId: string, moves: Record<string, string>) => void;
};

/** Ends a sprint after the person has said where each unfinished ticket goes. */
export function FinishSprintView({ data, ...rest }: FinishSprintViewProps) {
  return (
    <LoadedView data={data} label="Loading the sprint…">
      {(value) => <Finish {...value} {...rest} />}
    </LoadedView>
  );
}

/** True of every sprint that is finished. */
const ALWAYS = [
  {
    title: "Code is not merged",
    detail: "Finishing a sprint does not merge code",
    icon: "pullRequest" as const,
  },
  {
    title: "Nothing is deleted",
    detail: "Tickets, tries and results stay with the sprint",
    icon: "archive" as const,
  },
];

function Finish({
  sprint,
  targets,
  after,
  backHref,
  onFinish,
}: Finishing & Omit<FinishSprintViewProps, "data">) {
  const left = unfinished(sprint);
  const [moves, setMoves] = useState<Record<string, string>>({});
  const all = Object.fromEntries(left.map((ticket) => [ticket.id, moves[ticket.id] ?? ""]));
  const done = sprint.tickets.length - left.length;
  const columns: Column<SprintTicket>[] = [
    {
      heading: "Unfinished ticket",
      cell: (ticket) => (
        <span className={screen.stacked}>
          <Link href={ticket.href}>{`${ticket.key} · ${ticket.title}`}</Link>
          {ticket.note && <small>{ticket.note}</small>}
        </span>
      ),
    },
    { heading: "State", cell: (ticket) => <StateTag kind="ticket" state={ticket.state} /> },
    {
      heading: "Where it goes",
      cell: (ticket) => (
        <div className={screen.quietLabel}>
          <SelectField
            label={`Move ${ticket.key} to`}
            value={moves[ticket.id] ?? ""}
            onChange={(event) => setMoves({ ...moves, [ticket.id]: event.target.value })}
          >
            <option value="">Backlog</option>
            {targets.map((target) => (
              <option key={target.id} value={target.id}>
                {target.title}
              </option>
            ))}
          </SelectField>
        </div>
      ),
    },
  ];
  return (
    <>
      <PageHeader
        title={`Finish “${sprint.title}”?`}
        summary={
          left.length === 0
            ? "Every ticket is done."
            : `${done} of ${sprint.tickets.length} tickets are done. Say where the other ${left.length} go.`
        }
        actions={
          <>
            <ButtonLink href={backHref}>Not yet</ButtonLink>
            <Button
              variant="primary"
              disabled={sprint.is_agent_working}
              onClick={() => onFinish(sprint.id, all)}
            >
              Finish sprint
            </Button>
          </>
        }
      />
      {sprint.is_agent_working && (
        <p role="status" className={`${screen.note} ${screen.warn}`}>
          An agent is working on a ticket of this sprint. Wait for it, or take the task back first.
        </p>
      )}
      {left.length > 0 && (
        <DataTable
          label="Unfinished tickets"
          items={left}
          columns={columns}
          keyOf={(ticket) => ticket.id}
        />
      )}
      <Section title="What happens next">
        <Rows>
          {[...after.map((line) => ({ ...line, icon: "circlePlay" as const })), ...ALWAYS].map(
            (line) => (
              <Row
                key={line.title}
                title={
                  <span className={screen.track}>
                    <Icon name={line.icon} size={15} />
                    <b>{line.title}</b>
                  </span>
                }
                detail={line.detail}
              />
            ),
          )}
        </Rows>
      </Section>
    </>
  );
}
