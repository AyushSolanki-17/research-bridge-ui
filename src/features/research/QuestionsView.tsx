"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Dialog } from "@/components/feedback/Dialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { type Crumb, PageHeader, Section } from "@/components/layout/Page";
import { MadeBy } from "@/components/records/MadeBy";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import { formatDay } from "@/core/dates";
import { DecisionForm } from "./DecisionForm";
import { QuestionForm } from "./QuestionForm";
import type { Decision, Hypothesis, NewDecision, NewQuestion, Paths, Question } from "./research";
import type { Saved } from "./SubmitForm";

export type ResearchList = {
  questions: Question[];
  hypotheses: Hypothesis[];
  decisions: Decision[];
  /** A line about what is linked to a record, by its ID. */
  notes: Record<string, string>;
};

export type QuestionsActions = {
  onAddQuestion: (question: NewQuestion) => Saved;
  onAddDecision: (decision: NewDecision) => Saved;
};

type QuestionsViewProps = QuestionsActions & {
  data: Loaded<ResearchList>;
  paths: Paths;
  crumbs?: Crumb[];
};

/** Every question, hypothesis and decision of one project. */
export function QuestionsView({ data, paths, crumbs = [], ...actions }: QuestionsViewProps) {
  const [open, setOpen] = useState<"question" | "decision">();
  const close = () => setOpen(undefined);
  return (
    <>
      <PageHeader
        title="Questions and decisions"
        crumbs={crumbs}
        actions={
          data.status === "ready" && (
            <>
              <Button onClick={() => setOpen("question")}>
                <Icon name="plus" />
                New question
              </Button>
              <Button variant="primary" onClick={() => setOpen("decision")}>
                <Icon name="plus" />
                Record a decision
              </Button>
            </>
          )
        }
      />
      <LoadedView data={data} label="Loading questions and decisions…">
        {(list) => (
          <>
            <ResearchSections list={list} paths={paths} onStart={() => setOpen("question")} />
            {open === "question" && (
              <Dialog title="New question" onClose={close}>
                <QuestionForm onSave={actions.onAddQuestion} onDone={close} />
              </Dialog>
            )}
            {open === "decision" && (
              <Dialog title="Record a decision" onClose={close}>
                <DecisionForm
                  questions={list.questions}
                  onSave={actions.onAddDecision}
                  onDone={close}
                />
              </Dialog>
            )}
          </>
        )}
      </LoadedView>
    </>
  );
}

type SectionsProps = { list: ResearchList; paths: Paths; onStart: () => void };

function ResearchSections({ list, paths, onStart }: SectionsProps) {
  const { questions, hypotheses, decisions, notes } = list;
  if (questions.length + hypotheses.length + decisions.length === 0) {
    return (
      <EmptyState
        title="No research questions yet"
        action={<Button onClick={onStart}>Write the first question</Button>}
      >
        Start with what you want to find out.
      </EmptyState>
    );
  }
  return (
    <>
      <Section title="Questions" count={questions.length}>
        {questions.length === 0 && <Note>No questions yet.</Note>}
        <Rows>
          {questions.map((question) => (
            <Row
              key={question.id}
              title={<Link href={paths.question(question.id)}>{question.text}</Link>}
              detail={questionDetail(question, notes)}
              end={<StateTag kind="question" state={question.state} />}
            />
          ))}
        </Rows>
      </Section>
      <Section title="Hypotheses" count={hypotheses.length}>
        {hypotheses.length === 0 && <Note>No hypotheses yet.</Note>}
        <Rows>
          {hypotheses.map((hypothesis) => (
            <Row
              key={hypothesis.id}
              title={<Link href={paths.question(hypothesis.question_id)}>{hypothesis.text}</Link>}
              detail={notes[hypothesis.id] ?? forQuestion(hypothesis, questions)}
              end={<StateTag kind="hypothesis" state={hypothesis.state} />}
            />
          ))}
        </Rows>
      </Section>
      <Section title="Decisions" count={decisions.length}>
        {decisions.length === 0 && <Note>No decisions yet.</Note>}
        <Rows>
          {decisions.map((decision) => (
            <Row
              key={decision.id}
              title={<Link href={paths.decision(decision.id)}>{decision.text}</Link>}
              detail={decisionDetail(decision, decisions, notes)}
              end={
                <>
                  {decision.replaced_by && <StateTag kind="decisionRecord" state="replaced" />}
                  <MadeBy maker={{ by: "person", name: decision.decided_by }} />
                  <span>{formatDay(decision.decided_on.slice(0, 10))}</span>
                </>
              }
            />
          ))}
        </Rows>
      </Section>
    </>
  );
}

function questionDetail(question: Question, notes: Record<string, string>): string | undefined {
  if (question.state === "answered") {
    return question.answer ? `Answered: ${question.answer}` : "Answered";
  }
  if (question.state === "dropped") {
    return question.dropped_because ? `Dropped: ${question.dropped_because}` : "Dropped";
  }
  return notes[question.id];
}

function forQuestion(hypothesis: Hypothesis, questions: Question[]): string | undefined {
  const question = questions.find((item) => item.id === hypothesis.question_id);
  return question && `For: ${question.text}`;
}

function decisionDetail(
  decision: Decision,
  decisions: Decision[],
  notes: Record<string, string>,
): string | undefined {
  const newer = decisions.find((item) => item.id === decision.replaced_by);
  if (newer) return `Replaced on ${formatDay(newer.decided_on.slice(0, 10))}`;
  return notes[decision.id];
}
