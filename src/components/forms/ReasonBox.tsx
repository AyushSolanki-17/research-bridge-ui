import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { ButtonRow } from "@/components/layout/Bars";
import { Form, TextAreaField } from "./Form";
import styles from "./ReasonBox.module.css";

type ReasonBoxProps = {
  /** What the button does, such as "Drop the question". */
  confirm: string;
  onSave: (reason: string) => void;
  onCancel?: () => void;
  isSaving?: boolean;
  error?: Error | undefined;
};

/** Asks why, for a step that needs a reason. An empty reason is not sent. */
export function ReasonBox({ confirm, onSave, onCancel, isSaving, error }: ReasonBoxProps) {
  const [reason, setReason] = useState("");
  const [isMissing, setIsMissing] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!reason.trim()) {
      setIsMissing(true);
      return;
    }
    onSave(reason.trim());
  }

  return (
    <Form onSubmit={save} noValidate>
      <TextAreaField
        label="Reason"
        rows={3}
        value={reason}
        onChange={(event) => {
          setReason(event.target.value);
          setIsMissing(false);
        }}
      />
      {isMissing && (
        <p role="alert" className={styles.missing}>
          Write the reason first.
        </p>
      )}
      {error && <ErrorPanel error={error} />}
      <ButtonRow>
        <Button type="submit" variant="primary" disabled={isSaving}>
          {isSaving ? "Saving…" : confirm}
        </Button>
        {onCancel && <Button onClick={onCancel}>Cancel</Button>}
      </ButtonRow>
    </Form>
  );
}
