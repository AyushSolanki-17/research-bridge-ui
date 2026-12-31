"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorMessage, Loading, Note } from "@/components/feedback/Messages";
import { PageHeader } from "@/components/layout/Page";
import { STATES, type Ticket } from "../data/ticket";
import { TicketDialog } from "../TicketDialog";
import styles from "../tickets.module.css";
import { BoardColumn, type Place } from "./BoardColumn";
import { BoardFilter, readFilter } from "./BoardFilter";
import { useBoard } from "./useBoard";
import { useDrag } from "./useDrag";

/** The tickets of a project in four columns. */
export function BoardView({ projectId }: { projectId: string }) {
  const address = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const filter = readFilter(new URLSearchParams(address.toString()));
  const board = useBoard(projectId, filter);
  const drag = useDrag(board.tickets, (ticket, place) => board.move({ ticket, ...place }));
  const [isAdding, setIsAdding] = useState(false);

  if (board.frame.status === "loading") return <Loading>Loading the board…</Loading>;
  if (board.frame.status === "failed") return <ErrorMessage error={board.frame.error} />;
  const { project, sprints } = board.frame.value;

  function choose(name: string, value: string) {
    const chosen = new URLSearchParams(address.toString());
    if (value) chosen.set(name, value);
    else chosen.delete(name);
    router.replace(`${path}?${chosen}`, { scroll: false });
  }

  const move = (ticket: Ticket, place: Place) =>
    board.move({ ticket, ...place }, { keepFocus: true });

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
      <BoardFilter project={project} sprints={sprints} filter={filter} onChoose={choose} />
      {board.error && <ErrorMessage error={board.error} />}
      <p role="status" className={styles.news}>
        {board.news}
      </p>
      {board.state.status === "loading" && <Loading>Loading the tickets…</Loading>}
      {board.state.status === "failed" && <ErrorMessage error={board.state.error} />}
      {board.state.status === "ready" && board.tickets.length === 0 && (
        <Note>No tickets here. Add one, or show other tickets.</Note>
      )}
      <div className={styles.board}>
        {STATES.map((state) => (
          <BoardColumn
            key={state}
            state={state}
            tickets={board.tickets.filter((ticket) => ticket.state === state)}
            showReason={project.parts.includes("research")}
            isBusy={board.isBusy}
            target={drag.target?.to === state ? drag.target : undefined}
            onDragStart={drag.start}
            onDragOver={drag.aim}
            onDragEnd={drag.end}
            onDrop={drag.drop}
            onMove={move}
          />
        ))}
      </div>
      {isAdding && (
        <TicketDialog
          project={project}
          sprints={sprints}
          filter={filter}
          onClose={() => setIsAdding(false)}
          onSaved={board.reload}
        />
      )}
    </>
  );
}
