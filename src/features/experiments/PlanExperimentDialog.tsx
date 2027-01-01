"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { Form, SelectField, TextAreaField, TextField } from "@/components/forms/Form";

type PlanExperimentDialogProps = {
  hypotheses: { id: string; text: string }[];
  isPending: boolean;
  error: Error | null;
  onSave: (body: {
    title: string;
    goal?: string;
    method?: string;
    hypothesis_id: string | null;
  }) => void;
  onClose: () => void;
};

/** Dialog: plans a new experiment linked to an optional hypothesis. */
export function PlanExperimentDialog({
  hypotheses,
  isPending,
  error,
  onSave,
  onClose,
}: PlanExperimentDialogProps) {
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [method, setMethod] = useState("");
  const [hypothesisId, setHypothesisId] = useState("");
  const [missing, setMissing] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return setMissing(true);
    onSave({
      title: title.trim(),
      ...(goal.trim() ? { goal: goal.trim() } : {}),
      ...(method.trim() ? { method: method.trim() } : {}),
      hypothesis_id: hypothesisId || null,
    });
  }

  return (
    <Dialog title="Plan an experiment" onClose={onClose}>
      <Form onSubmit={save} noValidate>
        <TextField
          label="Title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setMissing(false);
          }}
        />
        <TextAreaField
          label="Goal"
          rows={2}
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
        />
        <TextAreaField
          label="Method"
          rows={2}
          value={method}
          onChange={(event) => setMethod(event.target.value)}
        />
        <SelectField
          label="Hypothesis (optional)"
          value={hypothesisId}
          onChange={(event) => setHypothesisId(event.target.value)}
        >
          <option value="">No hypothesis</option>
          {hypotheses.map((item) => (
            <option key={item.id} value={item.id}>
              {item.text}
            </option>
          ))}
        </SelectField>
        {missing && <Warning>Give the experiment a title first.</Warning>}
        {error && <ErrorPanel error={error} />}
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Saving…" : "Save experiment"}
        </Button>
      </Form>
    </Dialog>
  );
}
