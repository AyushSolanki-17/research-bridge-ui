import { useState } from "react";
import { SelectField, TextAreaField } from "@/components/forms/Form";
import { STATE_LOOKS } from "@/components/records/states";
import type { HypothesisState, NewHypothesis } from "./research";
import { type Saved, SubmitForm } from "./SubmitForm";

type HypothesisFormProps = {
  /** The hypothesis that is changed. Left out for a new one, which is untested. */
  start?: NewHypothesis;
  onSave: (hypothesis: NewHypothesis) => Saved;
  onDone: () => void;
};

export function HypothesisForm({ start, onSave, onDone }: HypothesisFormProps) {
  const [text, setText] = useState(start?.text ?? "");
  const [state, setState] = useState<HypothesisState>(start?.state ?? "untested");

  return (
    <SubmitForm
      confirm="Save hypothesis"
      missing={() => (text.trim() ? undefined : "Write the hypothesis first.")}
      onSubmit={() => onSave({ text: text.trim(), state })}
      onDone={onDone}
    >
      <TextAreaField
        label="Hypothesis"
        rows={2}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {start && (
        <SelectField
          label="State"
          value={state}
          onChange={(event) => setState(event.target.value as HypothesisState)}
        >
          {Object.entries(STATE_LOOKS.hypothesis).map(([value, [word]]) => (
            <option key={value} value={value}>
              {word}
            </option>
          ))}
        </SelectField>
      )}
    </SubmitForm>
  );
}
