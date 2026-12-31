import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorMessage } from "@/components/feedback/Messages";
import { Form } from "@/components/forms/Form";
import { useAction } from "@/core/api/useAction";
import type { Project } from "@/features/projects/data/project";
import type { Sprint } from "@/features/sprints/data/sprint";
import { changeTicket, createTicket, type TicketFilter } from "./data/api";
import type { Ticket } from "./data/ticket";
import { readDetails, TicketFields } from "./TicketFields";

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
