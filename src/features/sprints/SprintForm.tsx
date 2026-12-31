import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Form, TextAreaField, TextField } from "@/components/ui/Form";
import type { Sprint, SprintDetails } from "./sprint";

type SprintFormProps = {
  sprint: Sprint | undefined;
  isBusy: boolean;
  onSave: (details: SprintDetails) => void;
};

export function SprintForm({ sprint, isBusy, onSave }: SprintFormProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSave({ title: String(form.get("title")), goal: String(form.get("goal")) });
  }
  return (
    <Form onSubmit={submit}>
      <TextField label="Title" name="title" required maxLength={200} defaultValue={sprint?.title} />
      <TextAreaField
        label="Goal (optional)"
        name="goal"
        rows={3}
        maxLength={5000}
        defaultValue={sprint?.goal}
      />
      <Button type="submit" variant="primary" disabled={isBusy}>
        {sprint ? "Save sprint" : "Add sprint"}
      </Button>
    </Form>
  );
}
