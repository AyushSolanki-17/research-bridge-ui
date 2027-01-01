import { type FormEvent, type ReactNode, useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Form } from "@/components/forms/Form";
import styles from "./research.module.css";

/** What a save function may return. A rejected promise keeps the form open with its words. */
export type Saved = void | Promise<void>;

type SubmitFormProps = {
  confirm: string;
  /** Says what is still missing, or nothing when the form can be saved. */
  missing: () => string | undefined;
  onSubmit: () => Saved;
  onDone: () => void;
  children: ReactNode;
};

/** A form in a dialog: it refuses missing words and stays open when saving fails. */
export function SubmitForm({ confirm, missing, onSubmit, onDone, children }: SubmitFormProps) {
  const [problem, setProblem] = useState("");
  const [error, setError] = useState<Error>();
  const [isSaving, setIsSaving] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    const found = missing() ?? "";
    setProblem(found);
    if (found) return;
    setIsSaving(true);
    setError(undefined);
    Promise.resolve()
      .then(() => onSubmit())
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
      {children}
      {problem && (
        <p role="alert" className={styles.missing}>
          {problem}
        </p>
      )}
      {error && <ErrorPanel error={error} />}
      <Button type="submit" variant="primary" className={styles.start} disabled={isSaving}>
        {isSaving ? "Saving…" : confirm}
      </Button>
    </Form>
  );
}
