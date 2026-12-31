import { useState } from "react";
import { TextAreaField, TextField } from "@/components/forms/Form";
import type { NewQuestion } from "./research";
import { type Saved, SubmitForm } from "./SubmitForm";

const EMPTY: NewQuestion = {
  text: "",
  scope: "",
  field: "",
  expected_output: "",
  assumptions: "",
};

type QuestionFormProps = {
  /** The question that is changed. Left out for a new one. */
  start?: NewQuestion;
  onSave: (question: NewQuestion) => Saved;
  onDone: () => void;
};

export function QuestionForm({ start = EMPTY, onSave, onDone }: QuestionFormProps) {
  const [question, setQuestion] = useState<NewQuestion>(start);
  const set = (name: keyof NewQuestion) => (event: { target: { value: string } }) =>
    setQuestion({ ...question, [name]: event.target.value });

  return (
    <SubmitForm
      confirm="Save question"
      missing={() => (question.text.trim() ? undefined : "Write the research question first.")}
      onSubmit={() =>
        onSave({
          text: question.text.trim(),
          scope: question.scope.trim(),
          field: question.field.trim(),
          expected_output: question.expected_output.trim(),
          assumptions: question.assumptions.trim(),
        })
      }
      onDone={onDone}
    >
      <TextAreaField
        label="Research question"
        rows={2}
        value={question.text}
        onChange={set("text")}
      />
      <TextField label="Scope" value={question.scope} onChange={set("scope")} />
      <TextField label="Field" value={question.field} onChange={set("field")} />
      <TextField
        label="Expected output"
        value={question.expected_output}
        onChange={set("expected_output")}
      />
      <TextAreaField
        label="Assumptions"
        rows={2}
        value={question.assumptions}
        onChange={set("assumptions")}
      />
    </SubmitForm>
  );
}
