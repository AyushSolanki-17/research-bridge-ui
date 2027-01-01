import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { KeyFacts, Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { ReasonBox } from "@/components/forms/ReasonBox";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import { StateTag } from "@/components/records/StateTag";
import { STATE_LOOKS } from "@/components/records/states";
import { Quote } from "./Quote";
import { countStances, type Evidence, type Hypothesis, type Question } from "./research";
import styles from "./research.module.css";
import type { Saved } from "./SubmitForm";

export function About({ question, onEdit }: { question: Question; onEdit: () => void }) {
  const facts = [
    { name: "Scope", value: question.scope },
    { name: "Field", value: question.field },
    { name: "Expected output", value: question.expected_output },
    { name: "Assumptions", value: question.assumptions },
  ].map(({ name, value }) => ({ name, value: value || "Not written" }));
  return (
    <Section
      title="About it"
      actions={
        <Button size="small" onClick={onEdit}>
          Edit
        </Button>
      }
    >
      <KeyFacts facts={facts} />
    </Section>
  );
}

type HypothesesProps = {
  hypotheses: Hypothesis[];
  notes: Record<string, string>;
  onAdd: () => void;
  onChange: (hypothesis: Hypothesis) => void;
};

export function Hypotheses({ hypotheses, notes, onAdd, onChange }: HypothesesProps) {
  return (
    <Section title="Hypotheses">
      {hypotheses.length === 0 && <Note>No hypotheses yet.</Note>}
      <Rows>
        {hypotheses.map((hypothesis) => (
          <Row
            key={hypothesis.id}
            title={hypothesis.text}
            detail={notes[hypothesis.id]}
            end={
              <>
                <StateTag kind="hypothesis" state={hypothesis.state} />
                <Button
                  size="small"
                  aria-label={`Change: ${hypothesis.text}`}
                  onClick={() => onChange(hypothesis)}
                >
                  Change
                </Button>
              </>
            }
          />
        ))}
      </Rows>
      <Button size="small" className={styles.start} onClick={onAdd}>
        <Icon name="plus" />
        Add a hypothesis
      </Button>
    </Section>
  );
}

export function EvidenceSoFar({ evidence, allHref }: { evidence: Evidence[]; allHref?: string }) {
  return (
    <Section title="Evidence so far" actions={allHref && <Link href={allHref}>All evidence</Link>}>
      {evidence.length === 0 && <Note>No evidence yet.</Note>}
      {evidence.length > 0 && (
        <>
          <p className={styles.counts}>
            {countStances(evidence).map(({ stance, count }) => (
              <span key={stance}>
                <b>{count}</b> {STATE_LOOKS.proof[stance][0].toLowerCase()}
              </span>
            ))}
          </p>
          <ul className={styles.list}>
            {evidence.map((item) => (
              <li key={item.id}>
                <Quote evidence={item} />
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}

type AnswerProps = {
  question: Question;
  /** The evidence and experiments that an answer can rest on. */
  choices: { id: string; title: string }[];
  onWrite: () => void;
  onDrop: (reason: string) => Saved;
};

export function Answer({ question, choices, onWrite, onDrop }: AnswerProps) {
  if (question.state === "answered") {
    return (
      <Section title="Answer">
        <p className={styles.text}>{question.answer}</p>
        {question.answer_behind.length > 0 && (
          <>
            <h3>Behind it</h3>
            <ul className={styles.list}>
              {question.answer_behind.map((id) => (
                <li key={id} className={styles.text}>
                  {choices.find((choice) => choice.id === id)?.title ?? "Record not found"}
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>
    );
  }
  if (question.state === "dropped") {
    return (
      <Section title="Answer">
        <p className={styles.text}>Dropped: {question.dropped_because}</p>
      </Section>
    );
  }
  return (
    <Section title="Answer">
      <p className={styles.quiet}>
        Not answered yet. When you answer, choose the evidence and runs behind it.
      </p>
      <Button className={styles.start} onClick={onWrite}>
        Write an answer
      </Button>
      <Drop onDrop={onDrop} />
    </Section>
  );
}

function Drop({ onDrop }: { onDrop: (reason: string) => Saved }) {
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState<Error>();
  const [isSaving, setIsSaving] = useState(false);

  function drop(reason: string) {
    setIsSaving(true);
    setError(undefined);
    Promise.resolve()
      .then(() => onDrop(reason))
      .then(
        () => {
          setIsAsking(false);
          setIsSaving(false);
        },
        (failure: unknown) => {
          setError(
            failure instanceof Error ? failure : new Error("We could not drop the question."),
          );
          setIsSaving(false);
        },
      );
  }

  if (!isAsking) {
    return (
      <Button
        size="small"
        variant="ghost"
        className={styles.start}
        onClick={() => setIsAsking(true)}
      >
        Drop this question
      </Button>
    );
  }
  return (
    <ReasonBox
      confirm="Drop the question"
      onSave={drop}
      onCancel={() => setIsAsking(false)}
      isSaving={isSaving}
      error={error}
    />
  );
}
