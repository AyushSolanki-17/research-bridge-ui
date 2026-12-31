import { FormDialog } from "@/components/forms/SaveForm";
import { useSaveForm } from "@/components/forms/useSaveForm";
import type { Project } from "@/features/projects";
import type { Sprint } from "@/features/sprints";
import { type TicketForm, ticketFormSchema } from "./data/ticketForm";
import { TicketFields } from "./TicketFields";

type TicketDialogProps = {
  title: string;
  /** What the button says. */
  action: string;
  project: Project;
  sprints: Sprint[];
  startValues: TicketForm;
  onSave: (form: TicketForm) => Promise<unknown>;
  onClose: () => void;
};

/** A window to write a new ticket or edit one. What was typed stays when the server refuses. */
export function TicketDialog(props: TicketDialogProps) {
  const { title, action, project, sprints, startValues, onSave, onClose } = props;
  const form = useSaveForm({
    schema: ticketFormSchema,
    startValues,
    onSave: async (values) => {
      await onSave(values);
      onClose();
    },
  });
  return (
    <FormDialog
      title={title}
      action={action}
      errorTitle="We could not save the ticket"
      form={form}
      onClose={onClose}
    >
      <TicketFields project={project} sprints={sprints} field={form.field} />
    </FormDialog>
  );
}
