"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { FieldRow, Form, SelectField, TextAreaField, TextField } from "@/components/forms/Form";

type PlanExperimentDialogProps = {
  hypotheses: { id: string; text: string }[];
  isPending: boolean;
  error: Error | null;
  onSave: (body: {
    title: string;
    goal?: string;
    method?: string;
    hypothesis_id: string | null;
    measures: { name: string; unit?: string; better?: string }[];
    data?: { name: string; version?: string; place?: string }[];
  }) => void;
  onClose: () => void;
};

/** Dialog: plans a new experiment with a hypothesis, at least one measure, and optional data. */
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
  const [measureName, setMeasureName] = useState("");
  const [measureUnit, setMeasureUnit] = useState("");
  const [measureBetter, setMeasureBetter] = useState("higher");
  const [dataName, setDataName] = useState("");
  const [missing, setMissing] = useState("");

  function save(event: FormEvent) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanMeasure = measureName.trim();
    const cleanGoal = goal.trim();
    const cleanMethod = method.trim();
    const cleanUnit = measureUnit.trim();
    const cleanData = dataName.trim();
    if (!cleanTitle) return setMissing("Give the experiment a title first.");
    if (!cleanMeasure) return setMissing("Add at least one measure so it can start.");
    setMissing("");
    onSave({
      title: cleanTitle,
      goal: cleanGoal,
      method: cleanMethod,
      hypothesis_id: hypothesisId || null,
      measures: [{ name: cleanMeasure, unit: cleanUnit, better: measureBetter }],
      ...(cleanData ? { data: [{ name: cleanData }] } : {}),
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
            setMissing("");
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
          label="Hypothesis"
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
        <FieldRow>
          <TextField
            label="Measure"
            value={measureName}
            placeholder="e.g. Accuracy"
            onChange={(event) => {
              setMeasureName(event.target.value);
              setMissing("");
            }}
          />
          <TextField
            label="Unit (optional)"
            value={measureUnit}
            placeholder="e.g. %"
            onChange={(event) => setMeasureUnit(event.target.value)}
          />
        </FieldRow>
        <SelectField
          label="Better direction"
          value={measureBetter}
          onChange={(event) => setMeasureBetter(event.target.value)}
        >
          <option value="higher">Higher is better</option>
          <option value="lower">Lower is better</option>
        </SelectField>
        <TextField
          label="Dataset (optional)"
          value={dataName}
          onChange={(event) => setDataName(event.target.value)}
        />
        {missing && <Warning>{missing}</Warning>}
        {error && <ErrorPanel error={error} />}
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Saving…" : "Save experiment"}
        </Button>
      </Form>
    </Dialog>
  );
}
