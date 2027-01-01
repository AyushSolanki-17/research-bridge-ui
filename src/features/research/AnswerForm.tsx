import { useState } from "react";
import { Choice, ChoiceGroup, TextAreaField } from "@/components/forms/Form";
import type { Linked } from "./research";
import { type Saved, SubmitForm } from "./SubmitForm";

type AnswerFormProps = {
  /** The evidence and runs that can be named behind the answer. */
  choices: Pick<Linked, "id" | "title">[];
  /** What is ticked when the form opens. */
  start?: string[];
  onSave: (answer: string, behind: string[]) => Saved;
  onDone: () => void;
};

export function AnswerForm({ choices, start = [], onSave, onDone }: AnswerFormProps) {
  const [answer, setAnswer] = useState("");
  const [behind, setBehind] = useState(() =>
    start.filter((id) => choices.some((choice) => choice.id === id)),
  );

  function toggle(id: string, isChosen: boolean) {
    setBehind(isChosen ? [...behind, id] : behind.filter((other) => other !== id));
  }

  return (
    <SubmitForm
      confirm="Save answer"
      missing={() => (answer.trim() ? undefined : "Write the answer first.")}
      onSubmit={() => onSave(answer.trim(), behind)}
      onDone={onDone}
    >
      <TextAreaField
        label="Answer"
        rows={3}
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
      />
      {choices.length > 0 && (
        <ChoiceGroup legend="Behind it">
          {choices.map((choice) => (
            <Choice
              key={choice.id}
              type="checkbox"
              label={choice.title}
              checked={behind.includes(choice.id)}
              onChange={(event) => toggle(choice.id, event.target.checked)}
            />
          ))}
        </ChoiceGroup>
      )}
    </SubmitForm>
  );
}
