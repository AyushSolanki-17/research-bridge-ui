"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { KeyFacts, Row, Rows } from "@/components/data/Rows";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { type Crumb, PageHeader, Section, Split } from "@/components/layout/Page";
import { LinkedRecords, type RecordGroup } from "@/components/records/LinkedRecords";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import { formatDay } from "@/core/dates";
import type { DataSource, Experiment, HypothesisState, Run } from "./experiments";
import styles from "./experiments.module.css";
import { type LabelledResult, Results } from "./Results";
import { RunList } from "./RunList";

export type ExperimentPage = {
  experiment: Experiment;
  hypothesis?: { text: string; state: HypothesisState };
  /** Where the experiment comes from, such as its question and a decision. */
  reasons: { title: string; href: string }[];
  runs: Run[];
  runNotes: Record<string, string>;
  results: LabelledResult[];
  /** Tickets, papers, claims and the epic. */
  linked: RecordGroup[];
  /** Earlier plans, newest first. */
  versions: { number: number; note?: string; day: string }[];
};

type ExperimentViewProps = {
  data: Loaded<ExperimentPage>;
  crumbs?: Crumb[];
  runHref: (run: Run) => string;
  concludeHref: string;
  recordRunHref: string;
  compareHref?: string;
  onAddLink?: () => void;
};

/** One experiment: its plan, runs, links and conclusion. */
export function ExperimentView({ data, ...rest }: ExperimentViewProps) {
  return (
    <LoadedView data={data} label="Loading the experiment…">
      {(page) => <ReadyExperiment page={page} {...rest} />}
    </LoadedView>
  );
}

type ReadyProps = Omit<ExperimentViewProps, "data"> & { page: ExperimentPage };

function ReadyExperiment({ page, crumbs = [], ...rest }: ReadyProps) {
  const { experiment, reasons } = page;
  return (
    <>
      <PageHeader
        title={experiment.title}
        crumbs={crumbs}
        summary={experiment.goal}
        meta={
          <>
            <StateTag kind="experiment" state={experiment.state} />
            <span className={styles.quiet}>Version {experiment.plan_version}</span>
          </>
        }
        actions={
          <>
            {experiment.state === "running" && (
              <ButtonLink href={rest.concludeHref}>Conclude</ButtonLink>
            )}
            <ButtonLink variant="primary" href={rest.recordRunHref}>
              <Icon name="flask" />
              Record a run
            </ButtonLink>
          </>
        }
      />
      {reasons.length > 0 && (
        <div className={styles.why}>
          <strong>Why this exists</strong>
          {reasons.map((reason) => (
            <Link key={reason.href} href={reason.href}>
              {reason.title}
            </Link>
          ))}
        </div>
      )}
      {experiment.warnings.length > 0 && (
        <div className={styles.warnings}>
          <strong>
            <Icon name="octagonAlert" />
            Check before you rely on it
          </strong>
          {experiment.warnings.map((warning) => (
            <span key={warning}>{warning}</span>
          ))}
        </div>
      )}
      <Split aside={<Sides page={page} onAddLink={rest.onAddLink} />}>
        <Plan page={page} />
        <Section
          title="Runs"
          actions={rest.compareHref && <Link href={rest.compareHref}>Compare</Link>}
        >
          <RunList runs={page.runs} hrefOf={rest.runHref} notes={page.runNotes} />
        </Section>
        <Section title="Results">
          <Results results={page.results} />
        </Section>
      </Split>
    </>
  );
}

function namesOfRuns({ based_on }: Experiment, runs: Run[]): string {
  return based_on
    .map((id) => {
      const run = runs.find((item) => item.id === id);
      return run ? `Run ${run.number}` : "a run that was not found";
    })
    .join(", ");
}

function describeData({ name, version, place }: DataSource): string {
  return [name, version && `version ${version}`, place].filter(Boolean).join(", ");
}

function Plan({ page }: { page: ExperimentPage }) {
  const { experiment, hypothesis } = page;
  const measures = experiment.measures.map(({ name, unit }) =>
    unit ? `${name} in ${unit}` : name,
  );
  return (
    <Section title="Plan">
      <KeyFacts
        facts={[
          {
            name: "Hypothesis",
            value: hypothesis ? (
              <>
                {hypothesis.text} <StateTag kind="hypothesis" state={hypothesis.state} />
              </>
            ) : (
              "None chosen"
            ),
          },
          { name: "Method", value: experiment.method || "Not written" },
          { name: "Data", value: experiment.data.map(describeData).join("; ") || "Not written" },
          {
            name: "Settings",
            value: experiment.settings ? <code>{experiment.settings}</code> : "Not written",
          },
          { name: "Measures", value: measures.join(", ") || "Not written" },
        ]}
      />
    </Section>
  );
}

function Sides({
  page,
  onAddLink,
}: {
  page: ExperimentPage;
  onAddLink?: (() => void) | undefined;
}) {
  const { experiment, runs, versions } = page;
  const isStillRunning = runs.some((run) => run.state === "running");
  return (
    <>
      <LinkedRecords title="Linked" groups={page.linked} {...(onAddLink && { onAdd: onAddLink })} />
      <Section title="Conclusion">
        {experiment.outcome && <StateTag kind="outcome" state={experiment.outcome} />}
        {experiment.conclusion && <p className={styles.text}>{experiment.conclusion}</p>}
        {experiment.based_on.length > 0 && <p>Based on {namesOfRuns(experiment, runs)}.</p>}
        {!experiment.conclusion && (
          <Note>Not written yet.{isStillRunning && " A run is still going."}</Note>
        )}
      </Section>
      <Section title="Versions">
        {versions.length === 0 && <Note>The plan has not changed.</Note>}
        <Rows>
          {versions.map((version) => (
            <Row
              key={version.number}
              title={`Version ${version.number}`}
              detail={[version.note, formatDay(version.day)].filter(Boolean).join(" · ")}
            />
          ))}
        </Rows>
      </Section>
    </>
  );
}
