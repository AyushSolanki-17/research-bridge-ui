import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { Form, TextField } from "@/components/forms/Form";

type AddPaperFormProps = {
  /** A rejected promise keeps the form open with the DOI. */
  onAdd: (doi: string) => void | Promise<void>;
  onDone: () => void;
};

export function AddPaperForm({ onAdd, onDone }: AddPaperFormProps) {
  const [doi, setDoi] = useState("");
  const [isMissing, setIsMissing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error>();

  function save(event: FormEvent) {
    event.preventDefault();
    if (!doi.trim()) return setIsMissing(true);
    setIsSaving(true);
    setError(undefined);
    Promise.resolve()
      .then(() => onAdd(doi.trim()))
      .then(
        () => {
          onDone();
        },
        (failure: unknown) => {
          setError(failure instanceof Error ? failure : new Error("We could not add this paper."));
          setIsSaving(false);
        },
      );
  }

  return (
    <Form onSubmit={save} noValidate>
      <TextField
        label="DOI"
        hint="Your DOI is sent to OpenAlex to look up its title, authors and licence."
        value={doi}
        onChange={(event) => {
          setDoi(event.target.value);
          setIsMissing(false);
        }}
      />
      {isMissing && <Warning>Write the DOI first.</Warning>}
      {error && <ErrorPanel error={error} />}
      <Button type="submit" variant="primary" disabled={isSaving}>
        {isSaving ? "Looking it up…" : "Add to library"}
      </Button>
    </Form>
  );
}
