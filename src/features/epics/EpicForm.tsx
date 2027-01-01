import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { Form, SelectField, TextAreaField, TextField } from "@/components/forms/Form";
import type { Reasons } from "./epics";

export type NewEpic = {
  title: string;
  goal: string;
  done_when: string;
  stop_when: string;
  question_id: string | null;
  decision_id: string | null;
};

const EMPTY: NewEpic = {
  title: "",
  goal: "",
  done_when: "",
  stop_when: "",
  question_id: null,
  decision_id: null,
};

type EpicFormProps = Reasons & {
  /** A rejected promise keeps the form open with its words. */
  onSave: (epic: NewEpic) => void | Promise<void>;
  onDone: () => void;
};

export function EpicForm({ questions, decisions, onSave, onDone }: EpicFormProps) {
  const [epic, setEpic] = useState<NewEpic>(EMPTY);
  const [isMissing, setIsMissing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error>();
  const set = (field: keyof NewEpic) => (event: { target: { value: string } }) => {
    setEpic({ ...epic, [field]: event.target.value });
    setIsMissing(false);
  };

  function save(event: FormEvent) {
    event.preventDefault();
    if (!epic.title.trim()) return setIsMissing(true);
    setIsSaving(true);
    setError(undefined);
    Promise.resolve()
      .then(() => onSave({ ...epic, title: epic.title.trim() }))
      .then(
        () => {
          onDone();
        },
        (failure: unknown) => {
          setError(failure instanceof Error ? failure : new Error("We could not save this epic."));
          setIsSaving(false);
        },
      );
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
      {questions.length > 0 && (
        <SelectField
          label="Research question"
          value={epic.question_id ?? ""}
          onChange={(event) => setEpic({ ...epic, question_id: event.target.value || null })}
        >
          <option value="">No question</option>
          {questions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </SelectField>
      )}
      {decisions.length > 0 && (
        <SelectField
          label="Decision"
          value={epic.decision_id ?? ""}
          onChange={(event) => setEpic({ ...epic, decision_id: event.target.value || null })}
        >
          <option value="">No decision</option>
          {decisions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </SelectField>
      )}
      {isMissing && <Warning>Give the epic a name first.</Warning>}
      {error && <ErrorPanel error={error} />}
      <Button type="submit" variant="primary" disabled={isSaving}>
        {isSaving ? "Saving…" : "Save epic"}
      </Button>
    </Form>
  );
}
