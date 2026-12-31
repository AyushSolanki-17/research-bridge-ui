import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Note } from "@/components/ui/Messages";
import { Section } from "@/components/ui/Page";
import { Row, Rows } from "@/components/ui/Rows";
import { StateTag } from "@/components/ui/StateTag";
import screen from "@/components/ui/screen.module.css";
import type { SprintTicket } from "./plan";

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
