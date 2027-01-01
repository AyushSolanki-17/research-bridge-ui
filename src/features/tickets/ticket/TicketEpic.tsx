import Link from "next/link";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { SelectField } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import { recordAddress } from "@/core/recordAddress";
import type { EpicChoice, Ticket } from "../data/ticket";

type TicketEpicProps = {
  ticket: Ticket;
  epics: EpicChoice[];
  isBusy: boolean;
  error: Error | null;
  onChoose: (epicId: string | null) => void;
};

/** The epic that a ticket belongs to. A ticket has at most one. */
export function TicketEpic({ ticket, epics, isBusy, error, onChoose }: TicketEpicProps) {
  return (
    <Section title="Epic">
      <SelectField
        label="Epic"
        value={ticket.epic_id ?? ""}
        disabled={isBusy}
        onChange={(event) => onChoose(event.target.value || null)}
      >
        <option value="">No epic</option>
        {epics.map((epic) => (
          <option key={epic.id} value={epic.id}>
            {epic.title}
          </option>
        ))}
      </SelectField>
      {ticket.epic_id && (
        <Link href={recordAddress(ticket.project_id, "epic", ticket.epic_id)}>Open the epic</Link>
      )}
      {error && <ErrorPanel error={error} />}
    </Section>
  );
}
