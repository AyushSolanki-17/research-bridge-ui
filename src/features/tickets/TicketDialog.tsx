import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Form } from "@/components/ui/Form";
import { ErrorMessage } from "@/components/ui/Messages";
import type { Project } from "@/features/projects/project";
import type { Sprint } from "@/features/sprints/sprint";
import { useAction } from "@/lib/useAction";
import { changeTicket, createTicket, type TicketFilter } from "./api";
import { readDetails, TicketFields } from "./TicketFields";
import type { Ticket } from "./ticket";

export type TicketDialogProps = {
  project: Project;
  sprints: Sprint[];
  /** The ticket to edit. Without one, a new ticket is added. */
  ticket?: Ticket;
  /** What the board shows. A new ticket starts with it, so that it appears there. */
  filter?: TicketFilter;
  onClose: () => void;
  /** Called after saving, and after a refusal, because the ticket may have changed. */
  onSaved: () => void;
};

/** A window to write a new ticket or edit one. What was typed stays when the server refuses. */
export function TicketDialog(props: TicketDialogProps) {
  const { project, ticket, onClose, onSaved } = props;
  const { isBusy, error, run } = useAction();
  // The version that the person started from, also when the page behind loads a newer one.
  const [version] = useState(ticket?.version ?? 0);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const isSaved = await run(async () => {
      const details = await readDetails(form, project.id);
      if (ticket) await changeTicket(ticket.id, version, details);
      else await createTicket(project.id, details);
    });
    onSaved();
    if (isSaved) onClose();
  }

  return (
    <Dialog title={ticket ? `Edit ${ticket.key}` : "New ticket"} onClose={onClose}>
      <Form onSubmit={save}>
        <TicketFields {...props} />
        {error && <ErrorMessage error={error} />}
        <Button type="submit" variant="primary" disabled={isBusy}>
          {ticket ? "Save ticket" : "Add ticket"}
        </Button>
      </Form>
    </Dialog>
  );
}
