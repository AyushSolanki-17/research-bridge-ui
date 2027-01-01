import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { Form, SelectField, TextAreaField } from "@/components/forms/Form";

export type NewClaim = { text: string; question_id: string | null };

type ClaimFormProps = {
  start?: NewClaim;
  questions: { id: string; text: string }[];
  /** A rejected promise keeps the form open with its words. */
  onSave: (claim: NewClaim) => void | Promise<void>;
  onDone: () => void;
};

export function ClaimForm({ start, questions, onSave, onDone }: ClaimFormProps) {
  const [text, setText] = useState(start?.text ?? "");
  const [question, setQuestion] = useState(start?.question_id ?? "");
  const [isMissing, setIsMissing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error>();

  function save(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return setIsMissing(true);
    setIsSaving(true);
    setError(undefined);
    Promise.resolve()
      .then(() => onSave({ text: text.trim(), question_id: question || null }))
      .then(
        () => {
          onDone();
        },
        (failure: unknown) => {
          setError(failure instanceof Error ? failure : new Error("We could not save this."));
          setIsSaving(false);
        },
      );
  }

  return (
    <Form onSubmit={save} noValidate>
      <TextAreaField
        label="Claim"
        rows={3}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setIsMissing(false);
        }}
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
      {isMissing && <Warning>Write the claim first.</Warning>}
      {error && <ErrorPanel error={error} />}
      <Button type="submit" variant="primary" disabled={isSaving}>
        {isSaving ? "Saving…" : "Save claim"}
      </Button>
    </Form>
  );
}
