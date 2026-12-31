import type { DragEvent } from "react";
import { cx } from "@/components/cx";
import { STATE_NAMES, type Ticket, type TicketState } from "../data/ticket";
import styles from "../tickets.module.css";
import { TicketCard } from "./TicketCard";

export type Place = { to: TicketState; before: string | null };

type BoardColumnProps = {
  state: TicketState;
  tickets: Ticket[];
  showReason: boolean;
  isBusy: boolean;
  /** Where a dragged card would land, if that is in this column. */
  target: Place | undefined;
  onDragStart: (ticket: Ticket) => void;
  onDragOver: (place: Place) => void;
  onDragEnd: () => void;
  onDrop: () => void;
  /** Moves a ticket with a button. */
  onMove: (ticket: Ticket, place: Place) => void;
};

/** One state of the board. Its tickets can be dragged, and others dropped between them. */
export function BoardColumn(props: BoardColumnProps) {
  const { state, tickets, target, onMove } = props;
  const isEndTarget = target !== undefined && target.before === null;

  function dragOver(event: DragEvent<HTMLElement>) {
    event.preventDefault(); // allows a drop here
    props.onDragOver({ to: state, before: cardBelow(event, tickets) });
  }

  return (
    <section
      className={styles.column}
      aria-label={STATE_NAMES[state]}
      onDragOver={dragOver}
      onDrop={(event) => {
        event.preventDefault();
        props.onDrop();
      }}
    >
      <h2>
        {STATE_NAMES[state]} <span className={styles.quiet}>{tickets.length}</span>
      </h2>
      <ul className={cx(styles.cards, isEndTarget && styles.dropAtEnd)}>
        {tickets.map((ticket, index) => (
          <li
            key={ticket.id}
            data-ticket={ticket.id}
            className={cx(
              styles.card,
              ticket.state === "review" && styles.waiting,
              target?.before === ticket.id && styles.dropBefore,
            )}
            draggable={!props.isBusy}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", ticket.key);
              props.onDragStart(ticket);
            }}
            onDragEnd={props.onDragEnd}
          >
            <TicketCard
              ticket={ticket}
              showReason={props.showReason}
              isBusy={props.isBusy}
              onUp={
                index > 0
                  ? () => onMove(ticket, { to: state, before: tickets[index - 1]?.id ?? null })
                  : undefined
              }
              onDown={
                index < tickets.length - 1
                  ? () => onMove(ticket, { to: state, before: tickets[index + 2]?.id ?? null })
                  : undefined
              }
              onStep={(to) => onMove(ticket, { to, before: null })}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Returns the ID of the card that would come after a card dropped at the pointer. */
function cardBelow(event: DragEvent<HTMLElement>, tickets: Ticket[]): string | null {
  const element = event.target instanceof Element ? event.target.closest("[data-ticket]") : null;
  if (!element) return null;
  const index = tickets.findIndex((ticket) => ticket.id === element.getAttribute("data-ticket"));
  const { top, height } = element.getBoundingClientRect();
  const isUpperHalf = event.clientY < top + height / 2;
  return tickets[isUpperHalf ? index : index + 1]?.id ?? null;
}
