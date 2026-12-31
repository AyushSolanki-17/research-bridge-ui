import Link from "next/link";
import { Tag } from "@/components/data/Tag";
import {
  PRIORITY_NAMES,
  SIDE_NAMES,
  type Ticket,
  type TicketLink,
  ticketAddress,
} from "./data/ticket";
import styles from "./tickets.module.css";

/** Short marks that a card and the ticket's page both show. Each one is also a word. */
export function TicketMarks({ ticket }: { ticket: Ticket }) {
  return (
    <span className={styles.marks}>
      <SideMark side={ticket.side} />
      {ticket.priority !== "normal" && (
        <Tag tone={ticket.priority === "high" ? "orange" : "plain"}>
          {PRIORITY_NAMES[ticket.priority]}
        </Tag>
      )}
      {ticket.can_start && <Tag tone="green">Can start now</Tag>}
    </span>
  );
}

export function SideMark({ side }: { side: Ticket["side"] }) {
  return <span className={`${styles.side} ${styles[side]}`}>{SIDE_NAMES[side]}</span>;
}

/** Links to other tickets of the same project. */
export function TicketLinks({ projectId, links }: { projectId: string; links: TicketLink[] }) {
  return (
    <ul>
      {links.map((link) => (
        <li key={link.id}>
          <Link href={ticketAddress({ id: link.id, project_id: projectId })}>
            {link.key} {link.title}
          </Link>
          {link.state === "done" && " (Done)"}
        </li>
      ))}
    </ul>
  );
}
