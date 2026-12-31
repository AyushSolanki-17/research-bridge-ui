import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Form, SelectField, TextAreaField, TextField } from "@/components/ui/Form";
import { ErrorMessage, Warning } from "@/components/ui/Messages";

export type NewNote = { text: string; page: string | null; link_id: string | null };

type NoteFormProps = {
  /** The questions and tickets that a note can belong to. */
  targets: { id: string; label: string }[];
  /** A rejected promise keeps the words. */
  onSave: (note: NewNote) => void | Promise<void>;
};

export function NoteForm({ targets, onSave }: NoteFormProps) {
  const [text, setText] = useState("");
  const [page, setPage] = useState("");
  const [link, setLink] = useState("");
  const [isMissing, setIsMissing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error>();

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return setIsMissing(true);
    setIsSaving(true);
    setError(undefined);
    try {
      await onSave({ text: text.trim(), page: page.trim() || null, link_id: link || null });
      setText("");
      setPage("");
      setLink("");
    } catch (failure) {
      setError(failure instanceof Error ? failure : new Error("We could not save this note."));
    }
    setIsSaving(false);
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
      <SelectField label="Link to" value={link} onChange={(event) => setLink(event.target.value)}>
        <option value="">Nothing</option>
        {targets.map((target) => (
          <option key={target.id} value={target.id}>
            {target.label}
          </option>
        ))}
      </SelectField>
      {isMissing && <Warning>Write the note first.</Warning>}
      {error && <ErrorMessage error={error} />}
      <Button type="submit" variant="primary" disabled={isSaving}>
        {isSaving ? "Saving…" : "Save"}
      </Button>
    </Form>
  );
}
