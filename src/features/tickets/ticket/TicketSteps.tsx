import type { FormEvent } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorMessage } from "@/components/feedback/Messages";
import { Form, TextField } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import { useAction } from "@/core/api/useAction";
import { formatMoment } from "@/core/dates";
import { blockTicket, moveTicket, unblockTicket } from "../data/api";
import { neighbours, STATE_NAMES, type Ticket } from "../data/ticket";
import styles from "../tickets.module.css";

/** The state, with buttons for the next step, the step back and blocking. */
export function TicketSteps({ ticket, onChange }: { ticket: Ticket; onChange: () => void }) {
  const { isBusy, error, run } = useAction();
  const { back, next } = neighbours(ticket.state);

  async function change(send: () => Promise<Ticket>) {
    await run(async () => {
      await send();
    });
    // Also after a refusal, because it can mean that this page is old.
    onChange();
  }

  function block(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = String(new FormData(event.currentTarget).get("note"));
    change(() => blockTicket(ticket, note));
  }

  return (
    <Section title="State" tone={ticket.state === "review" ? "needs" : "plain"}>
      <p role="status">
        <strong>{STATE_NAMES[ticket.state]}</strong> since {formatMoment(ticket.state_since)}
      </p>
      <div className={styles.buttons}>
        {next && (
          <Button
            variant="primary"
            disabled={isBusy}
            onClick={() => change(() => moveTicket(ticket, next))}
          >
            Move to {STATE_NAMES[next]}
          </Button>
        )}
        {back && (
          <Button disabled={isBusy} onClick={() => change(() => moveTicket(ticket, back))}>
            Back to {STATE_NAMES[back]}
          </Button>
        )}
      </div>
      {error && <ErrorMessage error={error} />}
      {ticket.block ? (
        <div className={styles.blocked}>
          <p>Blocked: {ticket.block.note}</p>
          <Button disabled={isBusy} onClick={() => change(() => unblockTicket(ticket))}>
            Unblock
          </Button>
        </div>
      ) : (
        <Form onSubmit={block}>
          <TextField label="What blocks it?" name="note" required maxLength={5000} />
          <Button type="submit" disabled={isBusy}>
            Block
          </Button>
        </Form>
      )}
    </Section>
  );
}
