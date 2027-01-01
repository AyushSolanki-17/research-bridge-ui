import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import { type StateOf, StateTag } from "@/components/records/StateTag";
import { formatDay } from "@/core/dates";
import type { Decision, Linked, Paths } from "./research";

/** A linked record with its state, such as a running experiment. */
export type Stated = Linked & { state: StateOf };

export type PaperSummary = {
  linked: Linked[];
  screening?: {
    included: number;
    deferred: number;
    excluded: number;
    undecided: number;
    href: string;
  };
  comparison?: { detail: string; href: string };
};

/** Linked records as rows. */
export function LinkedRows({ records, empty }: { records: Stated[] | Linked[]; empty: string }) {
  if (records.length === 0) return <Note>{empty}</Note>;
  return (
    <Rows>
      {records.map((record) => (
        <Row
          key={record.id}
          title={<Link href={record.href}>{record.title}</Link>}
          detail={record.detail}
          end={"state" in record && <StateTag {...record.state} />}
        />
      ))}
    </Rows>
  );
}

function Papers({ papers }: { papers: PaperSummary }) {
  const { linked, screening, comparison } = papers;
  const isEmpty = linked.length === 0 && !screening && !comparison;
  return (
    <Section title="Papers">
      {isEmpty && <Note>No papers yet.</Note>}
      {!isEmpty && (
        <Rows>
          {screening && (
            <Row
              title={`${screening.included} included, ${screening.deferred} deferred, ${screening.excluded} excluded`}
              detail={`${screening.undecided} undecided`}
              end={
                <ButtonLink size="small" href={screening.href}>
                  Go through
                </ButtonLink>
              }
            />
          )}
          {comparison && (
            <Row
              title="Comparison table"
              detail={comparison.detail}
              end={
                <ButtonLink size="small" href={comparison.href}>
                  Open
                </ButtonLink>
              }
            />
          )}
          {linked.map((paper) => (
            <Row
              key={paper.id}
              title={<Link href={paper.href}>{paper.title}</Link>}
              detail={paper.detail}
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}

type QuestionSidesProps = {
  papers: PaperSummary;
  experiments: (Stated | Linked)[];
  tickets: (Stated | Linked)[];
  decisions: Decision[];
  paths: Paths;
};

/** What works on a question: papers, experiments, tickets and decisions. */
export function QuestionSides(props: QuestionSidesProps) {
  const { papers, experiments, tickets, decisions, paths } = props;
  return (
    <>
      <Papers papers={papers} />
      <Section title="Experiments">
        <LinkedRows records={experiments} empty="No experiments yet." />
      </Section>
      <Section title="Tickets">
        <LinkedRows records={tickets} empty="No tickets yet." />
      </Section>
      <Section title="Decisions">
        <LinkedRows
          records={decisions.map((decision) => ({
            id: decision.id,
            title: decision.text,
            href: paths.decision(decision.id),
            detail: formatDay(decision.decided_on.slice(0, 10)),
          }))}
          empty="No decisions yet."
        />
      </Section>
    </>
  );
}
