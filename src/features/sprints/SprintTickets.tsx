import Link from "next/link";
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
              detail={[ticket.note, ticket.track].filter(Boolean).join(" · ")}
              end={
                <span className={screen.buttons}>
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
