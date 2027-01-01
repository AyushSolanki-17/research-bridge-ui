"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/actions/Button";
import { Tag } from "@/components/data/Tag";
import { Dialog } from "@/components/feedback/Dialog";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { type Crumb, PageHeader, Section, Split } from "@/components/layout/Page";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/loaded";
import { AnswerForm } from "./AnswerForm";
import { HypothesisForm } from "./HypothesisForm";
import { QuestionForm } from "./QuestionForm";
import { About, Answer, EvidenceSoFar, Hypotheses } from "./QuestionSections";
import { LinkedRows, type PaperSummary, QuestionSides, type Stated } from "./QuestionSides";
import type {
  Decision,
  Evidence,
  Hypothesis,
  Linked,
  NewHypothesis,
  NewQuestion,
  Paths,
  Question,
} from "./research";
import type { Saved } from "./SubmitForm";

export type QuestionPage = {
  question: Question;
  hypotheses: Hypothesis[];
  evidence: Evidence[];
  allEvidenceHref?: string;
  claims: Stated[] | Linked[];
  ideas: Stated[] | Linked[];
  papers: PaperSummary;
  experiments: (Stated | Linked)[];
  tickets: (Stated | Linked)[];
  decisions: Decision[];
  /** A line about what is linked to a record, by its ID. */
  notes: Record<string, string>;
};

export type QuestionActions = {
  onEdit: (question: NewQuestion) => Saved;
  onAnswer: (answer: string, behind: string[]) => Saved;
  onDrop: (reason: string) => Saved;
  onAddHypothesis: (hypothesis: NewHypothesis) => Saved;
  onChangeHypothesis: (hypothesis: Hypothesis, changes: NewHypothesis) => Saved;
};

type QuestionViewProps = QuestionActions & {
  data: Loaded<QuestionPage>;
  paths: Paths;
  crumbs?: Crumb[];
  startAnswering?: boolean;
  /** What the answer form starts with behind it. */
  startBehind?: string[];
};

/** One research question: what is expected, what is known, and what works on it. */
export function QuestionView({ data, ...rest }: QuestionViewProps) {
  return (
    <LoadedView data={data} label="Loading the question…">
      {(page) => <ReadyQuestion page={page} {...rest} />}
    </LoadedView>
  );
}

type Open = "edit" | "answer" | "add" | Hypothesis;

type ReadyProps = QuestionActions & {
  page: QuestionPage;
  paths: Paths;
  crumbs?: Crumb[];
  startAnswering?: boolean;
  startBehind?: string[];
};

function ReadyQuestion({
  page,
  paths,
  crumbs = [],
  startAnswering = false,
  startBehind = [],
  ...actions
}: ReadyProps) {
  const [open, setOpen] = useState<Open | undefined>(startAnswering ? "answer" : undefined);
  const { question } = page;
  return (
    <>
      <PageHeader
        title={question.text}
        crumbs={crumbs}
        meta={
          <>
            <Tag tone="blue" icon="circleQuestion">
              Research question
            </Tag>
            <StateTag kind="question" state={question.state} />
          </>
        }
        actions={
          <ButtonLink variant="primary" href="/discover">
            <Icon name="compass" />
            Find papers
          </ButtonLink>
        }
      />
      <Split
        aside={
          <QuestionSides
            papers={page.papers}
            experiments={page.experiments}
            tickets={page.tickets}
            decisions={page.decisions}
            paths={paths}
          />
        }
      >
        <About question={question} onEdit={() => setOpen("edit")} />
        <Hypotheses
          hypotheses={page.hypotheses}
          notes={page.notes}
          onAdd={() => setOpen("add")}
          onChange={setOpen}
        />
        <EvidenceSoFar
          evidence={page.evidence}
          {...(page.allEvidenceHref && { allHref: page.allEvidenceHref })}
        />
        <Answer
          question={question}
          choices={behindChoices(page)}
          onWrite={() => setOpen("answer")}
          onDrop={actions.onDrop}
        />
        <Section title="Claims from this question">
          <LinkedRows records={page.claims} empty="No claims from this question yet." />
        </Section>
        <Section title="Ideas from this question">
          <LinkedRows records={page.ideas} empty="No ideas from this question yet." />
        </Section>
      </Split>
      {open && (
        <QuestionDialog
          open={open}
          page={page}
          startBehind={startBehind}
          onClose={() => setOpen(undefined)}
          {...actions}
        />
      )}
    </>
  );
}

function behindChoices({ evidence, experiments }: QuestionPage) {
  return [...evidence.map((item) => ({ id: item.id, title: item.quote })), ...experiments];
}

type DialogProps = QuestionActions & {
  open: Open;
  page: QuestionPage;
  startBehind: string[];
  onClose: () => void;
};

function QuestionDialog({ open, page, startBehind, onClose, ...actions }: DialogProps) {
  if (open === "edit") {
    return (
      <Dialog title="Edit the question" onClose={onClose}>
        <QuestionForm start={page.question} onSave={actions.onEdit} onDone={onClose} />
      </Dialog>
    );
  }
  if (open === "answer") {
    return (
      <Dialog title="Write an answer" onClose={onClose}>
        <AnswerForm
          choices={behindChoices(page)}
          start={startBehind}
          onSave={actions.onAnswer}
          onDone={onClose}
        />
      </Dialog>
    );
  }
  if (open === "add") {
    return (
      <Dialog title="Add a hypothesis" onClose={onClose}>
        <HypothesisForm onSave={actions.onAddHypothesis} onDone={onClose} />
      </Dialog>
    );
  }
  return (
    <Dialog title="Change the hypothesis" onClose={onClose}>
      <HypothesisForm
        start={open}
        onSave={(changes) => actions.onChangeHypothesis(open, changes)}
        onDone={onClose}
      />
    </Dialog>
  );
}
