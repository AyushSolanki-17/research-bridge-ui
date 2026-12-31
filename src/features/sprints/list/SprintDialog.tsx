import { TextAreaField, TextField } from "@/components/forms/Form";
import { FormDialog } from "@/components/forms/SaveForm";
import { useSaveForm } from "@/components/forms/useSaveForm";
import { type Sprint, type SprintDetails, sprintFormSchema } from "../data/sprint";

type SprintDialogProps = {
  /** The sprint to edit. Without one, a new sprint is added. */
  sprint: Sprint | undefined;
  onSave: (details: SprintDetails, id?: string) => Promise<unknown>;
  onClose: () => void;
};

export function SprintDialog({ sprint, onSave, onClose }: SprintDialogProps) {
  const form = useSaveForm({
    schema: sprintFormSchema,
    startValues: { title: sprint?.title ?? "", goal: sprint?.goal ?? "" },
    onSave: async (details) => {
      await onSave(details, sprint?.id);
      onClose();
    },
  });
  return (
    <FormDialog
      title={sprint ? "Edit sprint" : "New sprint"}
      action={sprint ? "Save sprint" : "Add sprint"}
      errorTitle="We could not save the sprint"
      form={form}
      onClose={onClose}
    >
      <TextField label="Title" required maxLength={200} {...form.field("title")} />
      <TextAreaField label="Goal (optional)" rows={3} maxLength={5000} {...form.field("goal")} />
    </FormDialog>
  );
}
