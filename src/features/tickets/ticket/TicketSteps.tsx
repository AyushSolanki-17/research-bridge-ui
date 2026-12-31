import { z } from "zod";
import { Button } from "@/components/actions/Button";
import { TextField } from "@/components/forms/Form";
import { SaveForm } from "@/components/forms/SaveForm";
import { useSaveForm } from "@/components/forms/useSaveForm";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import { formatMoment } from "@/core/dates";
import { neighbours, STATE_NAMES, type Ticket, type TicketState } from "../data/ticket";
import styles from "../tickets.module.css";

export type StepActions = {
  isBusy: boolean;
  onMove: (ticket: Ticket, to: TicketState) => void;
  onBlock: (ticket: Ticket, note: string) => Promise<unknown>;
  onUnblock: (ticket: Ticket) => void;
};

/** The state, with buttons for the next step, the step back and blocking. */
export function TicketSteps({ ticket, ...actions }: StepActions & { ticket: Ticket }) {
  const { isBusy, onMove, onBlock, onUnblock } = actions;
  const { back, next } = neighbours(ticket.state);
  return (
    <Section title="State" tone={ticket.state === "review" ? "needs" : "plain"}>
      <p role="status">
        <strong>{STATE_NAMES[ticket.state]}</strong> since {formatMoment(ticket.state_since)}
      </p>
      <ButtonRow>
        {next && (
          <Button variant="primary" disabled={isBusy} onClick={() => onMove(ticket, next)}>
            Move to {STATE_NAMES[next]}
          </Button>
        )}
        {back && (
          <Button disabled={isBusy} onClick={() => onMove(ticket, back)}>
            Back to {STATE_NAMES[back]}
          </Button>
        )}
      </ButtonRow>
      {ticket.block ? (
        <div className={styles.blocked}>
          <p>Blocked: {ticket.block.note}</p>
          <Button disabled={isBusy} onClick={() => onUnblock(ticket)}>
            Unblock
          </Button>
        </div>
      ) : (
        <BlockForm onBlock={(note) => onBlock(ticket, note)} />
      )}
    </Section>
  );
}

const blockFormSchema = z.object({
  note: z.string().trim().min(1, "Write what blocks it.").max(5000),
});

function BlockForm({ onBlock }: { onBlock: (note: string) => Promise<unknown> }) {
  const form = useSaveForm({
    schema: blockFormSchema,
    startValues: { note: "" },
    onSave: ({ note }) => onBlock(note),
  });
  return (
    <SaveForm
      form={form}
      action="Block"
      errorTitle="We could not block the ticket"
      variant="default"
    >
      <TextField label="What blocks it?" required maxLength={5000} {...form.field("note")} />
    </SaveForm>
  );
}
