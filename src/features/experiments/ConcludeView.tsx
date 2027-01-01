"use client";

import { type FormEvent, useId, useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Choice, ChoiceGroup, SelectField, TextAreaField } from "@/components/forms/Form";
import { ButtonRow } from "@/components/layout/Bars";
import { type Crumb, PageHeader, Section, Split } from "@/components/layout/Page";
import { StateTag } from "@/components/records/StateTag";
import { STATE_LOOKS } from "@/components/records/states";
import type { Loaded } from "@/core/api/loaded";
import {
  type Conclusion,
  type Experiment,
  type HypothesisState,
  isRepeatable,
  nameOfRun,
  numbersOf,
  type Outcome,
  type Run,
} from "./experiments";
import styles from "./experiments.module.css";
import { type LabelledResult, Results } from "./Results";

export type ConcludePage = {
  experiment: Experiment;
  hypothesis?: { text: string; state: HypothesisState };
  runs: Run[];
  results: LabelledResult[];
};

/** Where to go once the conclusion is saved. There is no answer link without a question. */
export type NextSteps = { claimHref: string; answerHref?: string; ideaHref: string };

type ConcludeViewProps = {
  data: Loaded<ConcludePage>;
  crumbs?: Crumb[];
  backHref: string;
  next: NextSteps;
  /** A rejected promise keeps the form with its words. */
  onSave: (conclusion: Conclusion) => void | Promise<void>;
};

/** Where the person writes what an experiment showed. Nothing is chosen for them. */
export function ConcludeView({ data, ...rest }: ConcludeViewProps) {
  return (
    <LoadedView data={data} label="Loading the experiment…">
      {(page) => <ReadyConclude page={page} {...rest} />}
    </LoadedView>
  );
}

const WHAT_IT_MEANS: Record<Outcome, string> = {
  supports: "Supports the hypothesis",
  does_not_support: "Does not support it",
  unclear: "Unclear",
  failed: "Failed: the experiment did not work",
};

type ReadyProps = Omit<ConcludeViewProps, "data"> & { page: ConcludePage };

function ReadyConclude({ page, crumbs = [], backHref, next, onSave }: ReadyProps) {
  const { experiment, hypothesis, runs } = page;
  const usable = runs
    .filter((run) => run.state !== "not_valid" && run.state !== "running")
    .toSorted((first, second) => first.number - second.number);
  const running = runs.filter((run) => run.state === "running");
  const formId = useId();
  const [outcome, setOutcome] = useState<Outcome>();
  const [words, setWords] = useState("");
  const [state, setState] = useState<HypothesisState | "">("");
  const [basedOn, setBasedOn] = useState(() => usable.filter(isRepeatable).map((run) => run.id));
  const [problem, setProblem] = useState("");
  const [error, setError] = useState<Error>();
  const [progress, setProgress] = useState<"writing" | "saving" | "saved">("writing");

  function save(event: FormEvent) {
    event.preventDefault();
    if (!outcome) return setProblem("Choose an outcome first.");
    if (!words.trim()) return setProblem("Write the conclusion first.");
    setProblem("");
    setError(undefined);
    setProgress("saving");
    Promise.resolve()
      .then(() =>
        onSave({
          outcome,
          conclusion: words.trim(),
          based_on: basedOn,
          ...(state && { hypothesis_state: state }),
        }),
      )
      .then(
        () => setProgress("saved"),
        (failure: unknown) => {
          setError(failure instanceof Error ? failure : new Error("We could not save this."));
          setProgress("writing");
        },
      );
  }

  const header = (
    <PageHeader
      title={`Conclude “${experiment.title}”`}
      crumbs={crumbs}
      summary="You decide. AI does not fill this in for you."
      actions={
        progress !== "saved" && (
          <>
            <ButtonLink href={backHref}>Not yet</ButtonLink>
            <Button type="submit" form={formId} variant="primary" disabled={progress === "saving"}>
              {progress === "saving" ? "Saving…" : "Save conclusion"}
            </Button>
          </>
        )
      }
    />
  );

  if (progress === "saved" && outcome) {
    return (
      <>
        {header}
        <Saved outcome={outcome} words={words} results={page.results} next={next} />
      </>
    );
  }

  return (
    <>
      {header}
      {running.length > 0 && (
        <div className={styles.warnings}>
          <strong>{running.map((run) => `Run ${run.number}`).join(", ")} still going</strong>
          <span>You can conclude now and add it later, or wait.</span>
        </div>
      )}
      <form id={formId} onSubmit={save} noValidate>
        {problem && (
          <p role="alert" className={styles.problem}>
            {problem}
          </p>
        )}
        {error && <ErrorPanel error={error} />}
        <Split aside={<BasedOn runs={usable} chosen={basedOn} onChange={setBasedOn} />}>
          <Section title="Results">
            <Results results={page.results} />
          </Section>
          <Section title="Outcome">
            <div className={styles.outcomes}>
              <ChoiceGroup legend="What did it show?">
                {Object.keys(STATE_LOOKS.outcome).map((key) => (
                  <Choice
                    key={key}
                    type="radio"
                    name="outcome"
                    label={WHAT_IT_MEANS[key as Outcome]}
                    checked={outcome === key}
                    onChange={() => setOutcome(key as Outcome)}
                  />
                ))}
              </ChoiceGroup>
            </div>
          </Section>
          <Section title="Conclusion">
            <TextAreaField
              label="In my words"
              rows={3}
              value={words}
              onChange={(event) => setWords(event.target.value)}
            />
          </Section>
          {hypothesis && (
            <Section title="Does the hypothesis change?">
              <p className={styles.text}>“{hypothesis.text}”</p>
              <div className={styles.change}>
                <StateTag kind="hypothesis" state={hypothesis.state} />
                <SelectField
                  label="New state"
                  value={state}
                  onChange={(event) => setState(event.target.value as HypothesisState | "")}
                >
                  <option value="">No change</option>
                  {Object.entries(STATE_LOOKS.hypothesis)
                    .filter(([value]) => value !== hypothesis.state)
                    .map(([value, [word]]) => (
                      <option key={value} value={value}>
                        {word}
                      </option>
                    ))}
                </SelectField>
              </div>
            </Section>
          )}
        </Split>
      </form>
    </>
  );
}

type BasedOnProps = { runs: Run[]; chosen: string[]; onChange: (chosen: string[]) => void };

function BasedOn({ runs, chosen, onChange }: BasedOnProps) {
  return (
    <Section title="Based on">
      {runs.length === 0 && <Note>No runs to rest it on.</Note>}
      {runs.map((run) => (
        <Choice
          key={run.id}
          type="checkbox"
          checked={chosen.includes(run.id)}
          onChange={(event) =>
            onChange(
              event.target.checked ? [...chosen, run.id] : chosen.filter((id) => id !== run.id),
            )
          }
          label={
            <>
              {nameOfRun(run)}
              <br />
              <span className={styles.quiet}>{describeRun(run)}</span>
            </>
          }
        />
      ))}
    </Section>
  );
}

function describeRun(run: Run): string {
  const missing = [
    run.state !== "finished" && STATE_LOOKS.run[run.state][0],
    run.commit === null && "No commit",
    run.has_uncommitted_changes && "Uncommitted code",
    run.seed === null && "No seed",
  ].filter(Boolean);
  return [numbersOf(run), ...missing].filter(Boolean).join(" · ");
}

type SavedProps = {
  outcome: Outcome;
  words: string;
  results: LabelledResult[];
  next: NextSteps;
};

function Saved({ outcome, words, results, next }: SavedProps) {
  return (
    <>
      <Section title="Conclusion saved">
        <StateTag kind="outcome" state={outcome} />
        <p className={styles.text}>{words}</p>
        <Results results={results} />
      </Section>
      <Section title="What next?">
        <ButtonRow>
          <ButtonLink variant="primary" href={next.claimHref}>
            Write a claim
          </ButtonLink>
          {next.answerHref && <ButtonLink href={next.answerHref}>Answer the question</ButtonLink>}
          <ButtonLink href={next.ideaHref}>Keep an idea</ButtonLink>
        </ButtonRow>
      </Section>
    </>
  );
}
