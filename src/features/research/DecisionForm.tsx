import { useRef, useState } from "react";
import { Button } from "@/components/actions/Button";
import { SelectField, TextAreaField, TextField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import type { NewDecision, Question, RefusedOption } from "./research";
import styles from "./research.module.css";
import { type Saved, SubmitForm } from "./SubmitForm";

type Option = RefusedOption & { key: number };

type DecisionFormProps = {
  /** The questions that the decision can belong to. */
  questions: Pick<Question, "id" | "text">[];
  questionId?: string | null;
  onSave: (decision: NewDecision) => Saved;
  onDone: () => void;
};

function missingFrom(decision: NewDecision): string | undefined {
  if (!decision.text) return "Write what you decided first.";
  if (!decision.reason) return "Write the reason first.";
  if (decision.refused.some((refused) => !refused.option || !refused.why)) {
    return "Give each refused option a name and why it was refused.";
  }
  return undefined;
}

export function DecisionForm({ questions, questionId, onSave, onDone }: DecisionFormProps) {
  const [question, setQuestion] = useState(questionId ?? "");
  const [text, setText] = useState("");
  const [reason, setReason] = useState("");
  const [options, setOptions] = useState<Option[]>([]);
  const nextKey = useRef(0);

  function read(): NewDecision {
    return {
      question_id: question || null,
      text: text.trim(),
      reason: reason.trim(),
      refused: options.map(({ option, why }) => ({ option: option.trim(), why: why.trim() })),
    };
  }

  function addOption() {
    nextKey.current += 1;
    setOptions([...options, { key: nextKey.current, option: "", why: "" }]);
  }

  function change(key: number, part: Partial<RefusedOption>) {
    setOptions(options.map((item) => (item.key === key ? { ...item, ...part } : item)));
  }

  return (
    <SubmitForm
      confirm="Record decision"
      missing={() => missingFrom(read())}
      onSubmit={() => onSave(read())}
      onDone={onDone}
    >
      <TextAreaField
        label="Decision"
        rows={2}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <TextAreaField
        label="Reason"
        rows={3}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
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
      {options.map((item, index) => (
        <fieldset key={item.key} className={styles.option}>
          <legend>Refused option {index + 1}</legend>
          <TextField
            label="Option"
            value={item.option}
            onChange={(event) => change(item.key, { option: event.target.value })}
          />
          <TextField
            label="Why it was refused"
            value={item.why}
            onChange={(event) => change(item.key, { why: event.target.value })}
          />
          <Button
            size="small"
            className={styles.start}
            onClick={() => setOptions(options.filter((other) => other.key !== item.key))}
          >
            Remove option
          </Button>
        </fieldset>
      ))}
      <Button size="small" className={styles.start} onClick={addOption}>
        <Icon name="plus" />
        Add a refused option
      </Button>
    </SubmitForm>
  );
}
