import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { TextField } from "@/components/forms/Form";
import { ReasonBox } from "@/components/forms/ReasonBox";
import { Icon } from "@/components/icons/Icon";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import { formatMoment } from "@/core/dates";
import type { RepeatedAnswer, Run, RunResult } from "./runs";
import { hasOpenRecount, SOURCE_WORDS } from "./runs";
import styles from "./runs.module.css";

export type Correction = { result: string; value: number; reason: string };

type RecountProps = {
  run: Run;
  repeated: RepeatedAnswer[];
  onCorrect: (correction: Correction) => void;
  onInvalidate: (reason: string) => void;
};

/** Says how the counted score differs from the sent one, and lets the person save it. */
export function Recounted({ run, repeated, onCorrect, onInvalidate }: RecountProps) {
  const recount = run.recount;
  if (!recount || recount.sent === recount.counted) return null;
  const result = run.results.find((item) => item.name === recount.name);
  const isOpen = hasOpenRecount(run);
  return (
    <Section title="We counted the score again" tone={isOpen ? "needs" : "plain"}>
      <p>
        The script sent {recount.answers} answers for {recount.documents} documents.{" "}
        {recount.repeated} documents are in there twice. Counted once each,{" "}
        {recount.name.toLowerCase()} is <strong>{recount.counted}</strong>, not {recount.sent}.
        {recount.missing > 0 && ` ${recount.missing} documents have no answer.`}
      </p>
      {repeated.length > 0 && (
        <details>
          <summary>The repeated answers</summary>
          <ul className={styles.answers}>
            {repeated.map((answer) => (
              <li key={answer.document}>
                <code>{answer.document}</code>: {answer.answers.join(", then ")}. The last one
                counts.
              </li>
            ))}
          </ul>
        </details>
      )}
      {isOpen && result && (
        <CorrectionForm
          result={result}
          value={recount.counted}
          reason={`${recount.repeated} documents were counted twice`}
          onCorrect={onCorrect}
          onInvalidate={onInvalidate}
        />
      )}
    </Section>
  );
}

type CorrectionProps = {
  result: RunResult;
  value: number;
  reason: string;
  onCorrect: (correction: Correction) => void;
  onInvalidate: (reason: string) => void;
};

function CorrectionForm({ result, value, reason, onCorrect, onInvalidate }: CorrectionProps) {
  const [text, setText] = useState(String(value));
  const [why, setWhy] = useState(reason);
  const [problem, setProblem] = useState("");
  const formId = useId();

  function save(event: FormEvent) {
    event.preventDefault();
    const number = Number(text);
    if (!text.trim() || !Number.isFinite(number)) {
      setProblem("Write the value as a number.");
    } else if (!why.trim()) {
      setProblem("Write the reason first.");
    } else {
      setProblem("");
      onCorrect({ result: result.name, value: number, reason: why.trim() });
    }
  }

  return (
    <>
      <form id={formId} onSubmit={save} noValidate className={styles.form}>
        <TextField
          label={result.name}
          inputMode="decimal"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <TextField label="Reason" value={why} onChange={(event) => setWhy(event.target.value)} />
        {problem && <p role="alert">{problem}</p>}
      </form>
      <ButtonRow>
        <Button type="submit" form={formId}>
          <Icon name="penSquare" />
          Save correction
        </Button>
        <MarkNotValid onInvalidate={onInvalidate} />
      </ButtonRow>
      <p className={styles.muted}>The old value stays, and claims that use it get a flag.</p>
    </>
  );
}

/** Asks why before a run stops counting. */
export function MarkNotValid({ onInvalidate }: { onInvalidate: (reason: string) => void }) {
  const [isAsking, setIsAsking] = useState(false);
  if (!isAsking) {
    return (
      <Button variant="danger" onClick={() => setIsAsking(true)}>
        Not valid
      </Button>
    );
  }
  return (
    <ReasonBox
      confirm="Mark as not valid"
      onSave={(reason) => {
        setIsAsking(false);
        onInvalidate(reason);
      }}
      onCancel={() => setIsAsking(false)}
    />
  );
}

/** Every replaced value, with the reason, and when the run ended. */
export function RunHistory({ run }: { run: Run }) {
  const changes = run.results.flatMap((result) =>
    result.versions.slice(1).map((version, index) => ({
      key: `${result.id}-${index}`,
      title: `${result.name} changed from ${result.versions[index]?.value} to ${version.value}`,
      detail: `${version.reason} · ${SOURCE_WORDS[version.source]} · ${formatMoment(version.at)}`,
    })),
  );
  if (changes.length === 0) return null;
  return (
    <Section title="History">
      <div className={styles.wrap}>
        <Rows>
          {changes.map((change) => (
            <Row key={change.key} title={change.title} detail={change.detail} />
          ))}
          {run.ended_at && <Row title="Finished" detail={formatMoment(run.ended_at)} />}
        </Rows>
      </div>
    </Section>
  );
}
