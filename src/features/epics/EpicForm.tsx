import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Form, TextAreaField, TextField } from "@/components/ui/Form";
import { ErrorMessage, Warning } from "@/components/ui/Messages";

export type NewEpic = { title: string; goal: string; done_when: string; stop_when: string };

type EpicFormProps = {
  /** A rejected promise keeps the form open with its words. */
  onSave: (epic: NewEpic) => void | Promise<void>;
  onDone: () => void;
};

export function EpicForm({ onSave, onDone }: EpicFormProps) {
  const [epic, setEpic] = useState<NewEpic>({ title: "", goal: "", done_when: "", stop_when: "" });
  const [isMissing, setIsMissing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error>();
  const set = (field: keyof NewEpic) => (event: { target: { value: string } }) => {
    setEpic({ ...epic, [field]: event.target.value });
    setIsMissing(false);
  };

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!epic.title.trim()) return setIsMissing(true);
    setIsSaving(true);
    setError(undefined);
    try {
      await onSave({ ...epic, title: epic.title.trim() });
      onDone();
    } catch (failure) {
      setError(failure instanceof Error ? failure : new Error("We could not save this epic."));
      setIsSaving(false);
    }
  }

  return (
    <Form onSubmit={save} noValidate>
      <TextField label="Name" value={epic.title} onChange={set("title")} />
      <TextAreaField label="Goal" rows={2} value={epic.goal} onChange={set("goal")} />
      <TextAreaField
        label="Done when"
        rows={2}
        value={epic.done_when}
        onChange={set("done_when")}
      />
      <TextAreaField
        label="Stop when"
        rows={2}
        value={epic.stop_when}
        onChange={set("stop_when")}
      />
      {isMissing && <Warning>Give the epic a name first.</Warning>}
      {error && <ErrorMessage error={error} />}
      <Button type="submit" variant="primary" disabled={isSaving}>
        {isSaving ? "Saving…" : "Save epic"}
      </Button>
    </Form>
  );
}
