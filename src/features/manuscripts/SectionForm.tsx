import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorMessage } from "@/components/feedback/Messages";
import { Form, SelectField, TextField } from "@/components/forms/Form";
import type { Author, Section, SectionPlan } from "./manuscripts";

export type SectionChoices = { authors: Author[]; questions: { id: string; text: string }[] };

type SectionFormProps = SectionChoices & {
  section: Section;
  /** A rejected promise keeps the form open. */
  onSave: (plan: SectionPlan) => void | Promise<void>;
  onDone: () => void;
};

/** Who writes a section, by when, and for which question. */
export function SectionForm({ section, authors, questions, onSave, onDone }: SectionFormProps) {
  const [writer, setWriter] = useState(section.writer_id ?? "");
  const [due, setDue] = useState(section.due ?? "");
  const [question, setQuestion] = useState(section.question_id ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error>();

  async function save(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setError(undefined);
    try {
      await onSave({ writer_id: writer || null, due: due || null, question_id: question || null });
      onDone();
    } catch (failure) {
      setError(failure instanceof Error ? failure : new Error("We could not save this section."));
      setIsSaving(false);
    }
  }

  return (
    <Form onSubmit={save}>
      <SelectField label="Who" value={writer} onChange={(event) => setWriter(event.target.value)}>
        <option value="">Not set</option>
        {authors.map((author) => (
          <option key={author.id} value={author.id}>
            {author.name}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Due"
        type="date"
        value={due}
        onChange={(event) => setDue(event.target.value)}
      />
      <SelectField
        label="Research question"
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
      >
        <option value="">No question</option>
        {questions.map((item) => (
          <option key={item.id} value={item.id}>
            {item.text}
          </option>
        ))}
      </SelectField>
      {error && <ErrorMessage error={error} />}
      <Button type="submit" variant="primary" disabled={isSaving}>
        {isSaving ? "Saving…" : "Save section"}
      </Button>
    </Form>
  );
}
