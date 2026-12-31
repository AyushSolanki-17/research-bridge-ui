import { useMemo, useState } from "react";
import { Button } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { PageHeader } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import type { Project } from "@/features/projects";
import type { Sprint } from "@/features/sprints";
import { STATES, type Ticket, type TicketFilter, type TicketMove } from "../data/ticket";
import { newTicketForm, type TicketForm } from "../data/ticketForm";
import { TicketDialog } from "../TicketDialog";
import styles from "../tickets.module.css";
import { BoardColumn, type Place } from "./BoardColumn";
import { BoardFilter } from "./BoardFilter";
import { useDrag } from "./useDrag";
import { useKeepFocus } from "./useKeepFocus";

type Frame = { project: Project; sprints: Sprint[] };

type BoardProps = {
  tickets: Loaded<Ticket[]>;
  filter: TicketFilter;
  isMoving: boolean;
  onFilter: (filter: TicketFilter) => void;
  onMove: (move: TicketMove) => void;
  onSave: (form: TicketForm) => Promise<unknown>;
};

/** View: the tickets of a project in four columns. */
export function BoardView({ frame, ...board }: BoardProps & { frame: Loaded<Frame> }) {
  return (
    <LoadedView
      data={frame}
      label="Loading the board…"
      errorTitle="We could not load the board"
      wayOut={{ label: "Open your projects", href: "/projects" }}
    >
      {(value) => <Board {...value} {...board} />}
    </LoadedView>
  );
}

function Board({ project, sprints, filter, onFilter, onSave, ...board }: Frame & BoardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const hasReason = project.parts.includes("research");
  return (
    <>
      <PageHeader
        title="Board"
        crumbs={[
          { label: "Projects", href: "/projects" },
          { label: project.short_name, href: `/projects/${project.id}` },
        ]}
        actions={
          <Button variant="primary" onClick={() => setIsAdding(true)}>
            New ticket
          </Button>
        }
      />
      <BoardFilter project={project} sprints={sprints} filter={filter} onChoose={onFilter} />
      <LoadedView
        data={board.tickets}
        label="Loading the tickets…"
        errorTitle="We could not load the tickets"
      >
        {(tickets) => <Columns {...board} tickets={tickets} showReason={hasReason} />}
      </LoadedView>
      {isAdding && (
        <TicketDialog
          title="New ticket"
          action="Add ticket"
          project={project}
          sprints={sprints}
          startValues={newTicketForm(filter, hasReason)}
          onSave={onSave}
          onClose={() => setIsAdding(false)}
        />
      )}
    </>
  );
}

type ColumnsProps = Pick<BoardProps, "isMoving" | "onMove"> & {
  tickets: Ticket[];
  showReason: boolean;
};

function Columns({ tickets, showReason, isMoving, onMove }: ColumnsProps) {
  const drag = useDrag(tickets, (ticket, place) => onMove({ ticket, ...place }));
  const keepFocusOn = useKeepFocus(tickets, isMoving);
  const byState = useMemo(() => Map.groupBy(tickets, (ticket) => ticket.state), [tickets]);

  function moveWithButton(ticket: Ticket, place: Place) {
    keepFocusOn(ticket.id);
    onMove({ ticket, ...place });
  }

  return (
    <>
      {tickets.length === 0 && <Note>No tickets here. Add one, or show other tickets.</Note>}
      {/* On a phone it scrolls sideways, which also has to work with the arrow keys. */}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a part that scrolls must take the focus */}
      <section className={styles.board} aria-label="Columns" tabIndex={0}>
        {STATES.map((state) => (
          <BoardColumn
            key={state}
            state={state}
            tickets={byState.get(state) ?? []}
            showReason={showReason}
            isBusy={isMoving}
            target={drag.target?.to === state ? drag.target : undefined}
            onDragStart={drag.start}
            onDragOver={drag.aim}
            onDragEnd={drag.end}
            onDrop={drag.drop}
            onMove={moveWithButton}
          />
        ))}
      </section>
    </>
  );
}
