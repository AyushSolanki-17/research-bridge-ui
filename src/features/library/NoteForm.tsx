import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { Form, SelectField, TextAreaField, TextField } from "@/components/forms/Form";

export type NewNote = {
  text: string;
  page: string | null;
  question_id: string | null;
  ticket_id: string | null;
};

type NoteFormProps = {
  /** The questions and tickets that a note can belong to. */
  targets: { id: string; label: string; kind: "question" | "ticket" }[];
  /** A rejected promise keeps the words. */
  onSave: (note: NewNote) => void | Promise<void>;
};

type LinkIds = Pick<NewNote, "question_id" | "ticket_id">;

export function NoteForm({ targets, onSave }: NoteFormProps) {
  const [text, setText] = useState("");
  const [page, setPage] = useState("");
  const [link, setLink] = useState("");
  const [isMissing, setIsMissing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error>();

  function linkTo(id: string): LinkIds {
    const kind = targets.find((target) => target.id === id)?.kind;
    return {
      question_id: kind === "question" ? id : null,
      ticket_id: kind === "ticket" ? id : null,
    };
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return setIsMissing(true);
    setIsSaving(true);
    setError(undefined);
    Promise.resolve()
      .then(() => onSave({ text: text.trim(), page: page.trim() || null, ...linkTo(link) }))
      .then(
        () => {
          setText("");
          setPage("");
          setLink("");
          setIsSaving(false);
        },
        (failure: unknown) => {
          setError(failure instanceof Error ? failure : new Error("We could not save this note."));
          setIsSaving(false);
        },
      );
  }

  return (
    <Form onSubmit={save} noValidate>
      <TextAreaField
        label="Note"
        rows={4}
        placeholder="What did you notice?"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setIsMissing(false);
        }}
      />
      <TextField label="Page" value={page} onChange={(event) => setPage(event.target.value)} />
      {targets.length > 0 && (
        <SelectField label="Link to" value={link} onChange={(event) => setLink(event.target.value)}>
          <option value="">Nothing</option>
          {targets.map((target) => (
            <option key={target.id} value={target.id}>
              {target.label}
            </option>
          ))}
        </SelectField>
      )}
      {isMissing && <Warning>Write the note first.</Warning>}
      {error && <ErrorPanel error={error} />}
      <Button type="submit" variant="primary" disabled={isSaving}>
        {isSaving ? "Saving…" : "Save"}
      </Button>
    </Form>
  );
}
