"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { Dialog } from "@/components/feedback/Dialog";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { type Crumb, PageHeader, Section, Split } from "@/components/layout/Page";
import { Chain, type Step } from "@/components/records/Chain";
import { MadeBy } from "@/components/records/MadeBy";
import { type StateOf, StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import { formatDay } from "@/core/dates";
import { DecisionForm } from "./DecisionForm";
import { LinkedRows, type Stated } from "./QuestionSides";
import { Quote } from "./Quote";
import type { Decision, Evidence, Linked, NewDecision, Paths, Question } from "./research";
import styles from "./research.module.css";
import type { Saved } from "./SubmitForm";

export type DecisionPage = {
  decision: Decision;
  chain: Step[];
  behind: Evidence[];
  cameFrom: (Linked | Stated)[];
  /** The decision record in the code that was written from this decision. */
  record?: Linked & { state: StateOf };
  replaces?: Decision;
  replacedBy?: Decision;
  /** Something behind the decision changed after it was made. */
  changed?: { message: string; href: string };
  planHref?: string;
  questions: Pick<Question, "id" | "text">[];
};

type DecisionViewProps = {
  data: Loaded<DecisionPage>;
  paths: Paths;
  crumbs?: Crumb[];
  onReplace: (decision: NewDecision) => Saved;
};

/** One decision: why it was made, what was refused and what followed. */
export function DecisionView({ data, ...rest }: DecisionViewProps) {
  return (
    <LoadedView data={data} label="Loading the decision…">
      {(page) => <ReadyDecision page={page} {...rest} />}
    </LoadedView>
  );
}

type ReadyProps = Omit<DecisionViewProps, "data"> & { page: DecisionPage };

function ReadyDecision({ page, paths, crumbs = [], onReplace }: ReadyProps) {
  const [isReplacing, setIsReplacing] = useState(false);
  const { decision, changed } = page;
  const isInForce = decision.replaced_by === null;
  return (
    <>
      <PageHeader
        title={decision.text}
        crumbs={crumbs}
        meta={
          <>
            <Tag tone="solid" icon="signpost">
              Decision
            </Tag>
            {!isInForce && <StateTag kind="decisionRecord" state="replaced" />}
            <span className={styles.byline}>
              Decided by
              <MadeBy maker={{ by: "person", name: decision.decided_by }} />
              on {formatDay(decision.decided_on.slice(0, 10))}
            </span>
          </>
        }
        actions={
          <>
            {isInForce && (
              <Button onClick={() => setIsReplacing(true)}>
                <Icon name="refresh" />
                Replace this decision
              </Button>
            )}
            {isInForce && page.planHref && (
              <ButtonLink variant="primary" href={page.planHref}>
                <Icon name="flask" />
                Plan an experiment from it
              </ButtonLink>
            )}
          </>
        }
      />
      <div className={styles.chain}>
        <Chain steps={page.chain} current="decision" />
      </div>
      <Split aside={<Aftermath page={page} paths={paths} />}>
        {changed && (
          <div className={styles.changed}>
            <strong>
              <Icon name="octagonAlert" />
              Something changed since
            </strong>
            <span>{changed.message}</span>
            <ButtonLink size="small" className={styles.start} href={changed.href}>
              Look
            </ButtonLink>
          </div>
        )}
        <Section title="Why">
          <p className={styles.text}>{decision.reason}</p>
        </Section>
        <Section title="Refused">
          {decision.refused.length === 0 && <Note>No refused options were written.</Note>}
          <ul>
            {decision.refused.map((refused) => (
              <li key={`${refused.option}\0${refused.why}`} className={styles.refusal}>
                <span className={styles.refused}>
                  <Icon name="circleX" />
                </span>
                <div>
                  <strong>{refused.option}</strong>
                  <p>{refused.why}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="What is behind it">
          {page.behind.length === 0 && <Note>No papers or results are linked.</Note>}
          <div className={styles.quotes}>
            {page.behind.map((item) => (
              <Quote key={item.id} evidence={item} />
            ))}
          </div>
        </Section>
      </Split>
      {isReplacing && (
        <Dialog title="Replace this decision" onClose={() => setIsReplacing(false)}>
          <p className={styles.quiet}>The old decision is kept and stays visible.</p>
          <DecisionForm
            questions={page.questions}
            questionId={decision.question_id}
            onSave={onReplace}
            onDone={() => setIsReplacing(false)}
          />
        </Dialog>
      )}
    </>
  );
}

function Aftermath({ page, paths }: { page: DecisionPage; paths: Paths }) {
  const { record, replaces, replacedBy, decision } = page;
  return (
    <>
      <Section title="What came from it">
        <LinkedRows records={page.cameFrom} empty="Nothing came from it yet." />
      </Section>
      <Section title="Decision record">
        {record ? (
          <LinkedRows records={[record]} empty="" />
        ) : (
          <Note>No decision record is linked.</Note>
        )}
      </Section>
      <Section title="History">
        <Rows>
          {replaces && (
            <Row
              title={<Link href={paths.decision(replaces.id)}>Replaces “{replaces.text}”</Link>}
              detail={`${replaces.decided_by}, ${formatDay(replaces.decided_on.slice(0, 10))}`}
            />
          )}
          <Row
            title="Replaced by"
            detail={
              replacedBy ? (
                <Link href={paths.decision(replacedBy.id)}>{replacedBy.text}</Link>
              ) : (
                decision.replaced_by === null && "Nothing. This one is in force"
              )
            }
          />
        </Rows>
        <p className={styles.quiet}>
          A decision is never edited. To change it, replace it. Both stay visible.
        </p>
      </Section>
    </>
  );
}
