import Link from "next/link";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import { StateTag } from "@/components/records/StateTag";
import type { SprintTicket } from "../data/plan";

export function SprintTickets({ tickets }: { tickets: SprintTicket[] }) {
  return (
    <Section title="Tickets, in order">
      {tickets.length === 0 && <Note>This sprint has no tickets yet.</Note>}
      {tickets.length > 0 && (
        <Rows>
          {tickets.map((ticket, index) => (
            <Row
              key={ticket.id}
              title={
                <Link href={ticket.href}>{`${index + 1}. ${ticket.key} · ${ticket.title}`}</Link>
              }
              detail={ticket.note}
              end={
                <span className={screen.buttons}>
                  <span className={screen.track}>
                    <Icon name={ticket.track === "Research" ? "bookOpen" : "code"} size={13} />
                    {ticket.track}
                  </span>
                  <StateTag kind="ticket" state={ticket.state} />
                </span>
              }
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}
