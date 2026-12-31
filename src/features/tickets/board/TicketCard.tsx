import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/actions/Button";
import { Tag } from "@/components/data/Tag";
import {
  neighbours,
  STATE_NAMES,
  type Ticket,
  type TicketState,
  ticketAddress,
} from "../data/ticket";
import { TicketMarks } from "../TicketFacts";
import styles from "../tickets.module.css";
import { cardLinkId } from "./useKeepFocus";

type TicketCardProps = {
  ticket: Ticket;
  /** Shows the reason, or that there is none yet. */
  showReason: boolean;
  isBusy: boolean;
  /** Without one, the card is already at that end of its column. */
  onUp: (() => void) | undefined;
  onDown: (() => void) | undefined;
  onStep: (to: TicketState) => void;
};

/** One ticket on the board, with a button for everything that dragging can do. */
export function TicketCard({ ticket, showReason, isBusy, onUp, onDown, onStep }: TicketCardProps) {
  const openNeeds = ticket.needs.filter((need) => need.state !== "done");
  const { back, next } = neighbours(ticket.state);
  return (
    <>
      <h3 className={styles.cardTitle}>
        <Link id={cardLinkId(ticket.id)} href={ticketAddress(ticket)} draggable={false}>
          <span className={styles.key}>{ticket.key}</span> {ticket.title}
        </Link>
      </h3>
      <TicketMarks ticket={ticket} />
      {showReason && <p className={styles.quiet}>{ticket.reason || "No reason yet"}</p>}
      {ticket.block && <Tag tone="red">Blocked: {ticket.block.note}</Tag>}
      {openNeeds.length > 0 && (
        <p className={styles.quiet}>Needs {openNeeds.map((need) => need.key).join(", ")}</p>
      )}
      <div className={styles.cardButtons}>
        {back && (
          <CardButton
            label={`Move ${ticket.key} back to ${STATE_NAMES[back]}`}
            isBusy={isBusy}
            onClick={() => onStep(back)}
          >
            ← {STATE_NAMES[back]}
          </CardButton>
        )}
        <CardButton label={`Move ${ticket.key} up`} isBusy={isBusy} onClick={onUp}>
          ↑
        </CardButton>
        <CardButton label={`Move ${ticket.key} down`} isBusy={isBusy} onClick={onDown}>
          ↓
        </CardButton>
        {next && (
          <CardButton
            label={`Move ${ticket.key} to ${STATE_NAMES[next]}`}
            isBusy={isBusy}
            onClick={() => onStep(next)}
          >
            {STATE_NAMES[next]} →
          </CardButton>
        )}
      </div>
    </>
  );
}

type CardButtonProps = {
  label: string;
  isBusy: boolean;
  onClick: (() => void) | undefined;
  children: ReactNode;
};

function CardButton({ label, isBusy, onClick, children }: CardButtonProps) {
  return (
    <Button size="small" aria-label={label} disabled={isBusy || !onClick} onClick={onClick}>
      {children}
    </Button>
  );
}
