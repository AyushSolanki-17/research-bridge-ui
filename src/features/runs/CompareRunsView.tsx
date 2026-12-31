import Link from "next/link";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { Menu } from "@/components/actions/Menu";
import { type Column, DataTable } from "@/components/data/DataTable";
import { Tag } from "@/components/data/Tag";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Choice } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Section } from "@/components/layout/Page";
import { Tabs } from "@/components/layout/Tabs";
import { VisuallyHidden } from "@/components/VisuallyHidden";
import type { Loaded } from "@/core/api/loaded";
import { RunChart } from "./RunChart";
import { RunState, SourceTag } from "./RunStatus";
import { type CompareData, isNotRepeatable, type Run, shortHash, withUnit } from "./runs";
import styles from "./runs.module.css";

type CompareRunsViewProps = {
  data: Loaded<CompareData>;
  /** The server answers with the settings that differ between the chosen runs. */
  onChoose: (runIds: string[]) => void;
  onExport: (runIds: string[]) => void;
  hrefOf: (run: Run) => string;
  recordHref: string;
};

/** Several runs side by side: as a table, as a chart, and by the settings that differ. */
export function CompareRunsView({ data, ...rest }: CompareRunsViewProps) {
  if (data.status !== "ready") {
    return (
      <>
        <PageHeader title="Compare runs" />
        <LoadedView data={data} label="Loading the runs…">
          {() => null}
        </LoadedView>
      </>
    );
  }
  return <Comparison data={data.value} {...rest} />;
}

type ComparisonProps = Omit<CompareRunsViewProps, "data"> & { data: CompareData };

/** The names of every result, in the order the runs first show them. */
function resultNames(runs: Run[]): string[] {
  return [...new Set(runs.flatMap((run) => run.results.map((result) => result.name)))];
}

function Comparison({ data, onChoose, onExport, hrefOf, recordHref }: ComparisonProps) {
  const valid = data.runs.filter((run) => run.state !== "not_valid");
  const [chosen, setChosen] = useState(() => data.chosen);
  const [hidden, setHidden] = useState<string[]>([]);
  const chosenRuns = valid.filter((run) => chosen.includes(run.id));
  const names = resultNames(data.runs);

  function toggle(id: string) {
    const next = chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id];
    setChosen(next);
    onChoose(next);
  }

  const columns = columnsOf({ data, names, chosen, hrefOf, toggle });
  const optional = columns.slice(1).map((column) => column.heading);
  const invalid = data.runs.filter((run) => run.state === "not_valid");
  const unsure = chosenRuns.filter(isNotRepeatable);

  return (
    <>
      <PageHeader
        title="Compare runs"
        summary={
          <span className={styles.wrap}>
            {data.title} · {chosenRuns.length} of {valid.length} valid runs chosen
          </span>
        }
        actions={
          data.runs.length > 0 && (
            <>
              <Menu
                label="Choose columns"
                items={optional.map((heading) => ({
                  label: `${hidden.includes(heading) ? "Show" : "Hide"} ${heading}`,
                  onChoose: () =>
                    setHidden((before) =>
                      before.includes(heading)
                        ? before.filter((other) => other !== heading)
                        : [...before, heading],
                    ),
                }))}
              />
              <Button onClick={() => onExport(chosenRuns.map((run) => run.id))}>
                <Icon name="download" />
                Export
              </Button>
            </>
          )
        }
      />
      {data.runs.length === 0 ? (
        <EmptyState
          title="No runs yet"
          action={
            <ButtonLink href={recordHref} variant="primary">
              Record a run
            </ButtonLink>
          }
        >
          Runs that your script sends appear here.
        </EmptyState>
      ) : (
        <>
          <Tabs
            label="Comparison"
            tabs={[
              {
                id: "runs",
                label: "Runs",
                content: (
                  <DataTable
                    label="Runs"
                    items={data.runs}
                    keyOf={(run) => run.id}
                    columns={columns.filter((column) => !hidden.includes(column.heading))}
                  />
                ),
              },
              {
                id: "chart",
                label: "Chart",
                content: (
                  <RunChart
                    runs={chosenRuns}
                    names={names}
                    hrefOf={hrefOf}
                    baseline={data.baseline}
                  />
                ),
              },
              {
                id: "differs",
                label: "What differs",
                content: <Differs runs={chosenRuns} settings={data.differing_settings} />,
              },
            ]}
          />
          {data.accuracy_note && <p className={styles.foot}>{data.accuracy_note}</p>}
          {invalid.length > 0 && (
            <p className={styles.foot}>
              Not valid, so left out of averages and the chart:{" "}
              {invalid.map((run) => `Run ${run.number}`).join(", ")}.
            </p>
          )}
          {unsure.length > 0 && (
            <div className={styles.note}>
              <span className={styles.noteTitle}>
                Do not compare {unsure.map((run) => `Run ${run.number}`).join(", ")} yet
              </span>
              <span>
                The code was not committed or no seed was recorded, so nobody can repeat it.
              </span>
              <ButtonLink href={recordHref} size="small">
                Record a new run
              </ButtonLink>
            </div>
          )}
        </>
      )}
    </>
  );
}

type ColumnParts = {
  data: CompareData;
  names: string[];
  chosen: string[];
  hrefOf: (run: Run) => string;
  toggle: (id: string) => void;
};

function columnsOf({ data, names, chosen, hrefOf, toggle }: ColumnParts): Column<Run>[] {
  return [
    {
      heading: "Run",
      cell: (run) => (
        <span className={styles.runCell}>
          <Choice
            type="checkbox"
            label={<VisuallyHidden>Choose Run {run.number}</VisuallyHidden>}
            checked={run.state !== "not_valid" && chosen.includes(run.id)}
            disabled={run.state === "not_valid"}
            onChange={() => toggle(run.id)}
          />
          <Link href={hrefOf(run)}>Run {run.number}</Link>
        </span>
      ),
    },
    ...data.differing_settings.map((setting) => ({
      heading: setting,
      cell: (run: Run) => String(run.settings[setting] ?? "Not set"),
    })),
    ...names.map((name) => ({
      heading: name,
      cell: (run: Run) => <ResultCell run={run} name={name} />,
    })),
    { heading: "Seed", cell: (run) => run.seed ?? <Tag tone="orange">Not recorded</Tag> },
    { heading: "Commit", cell: (run) => <CommitCell run={run} /> },
    { heading: "Number from", cell: (run) => <SourcesCell run={run} /> },
    { heading: "State", cell: (run) => <RunState run={run} /> },
  ];
}

function ResultCell({ run, name }: { run: Run; name: string }) {
  const result = run.results.find((item) => item.name === name);
  if (result) return withUnit(result.value, result.unit);
  return (
    <span className={styles.muted}>{run.state === "running" ? "Not yet" : "Not measured"}</span>
  );
}

function CommitCell({ run }: { run: Run }) {
  if (!run.commit) return <Tag tone="orange">Not recorded</Tag>;
  if (run.has_uncommitted_changes) return <Tag tone="orange">Not committed</Tag>;
  return <code>{shortHash(run.commit.sha)}</code>;
}

/** Each kind of source among the numbers of the run, once. */
function SourcesCell({ run }: { run: Run }) {
  const sources = [...new Set(run.results.map((result) => result.source))];
  if (sources.length === 0) return <span className={styles.muted}>No numbers yet</span>;
  return (
    <span className={styles.actions}>
      {sources.map((source) => (
        <SourceTag key={source} source={source} />
      ))}
    </span>
  );
}

function Differs({ runs, settings }: { runs: Run[]; settings: string[] }) {
  if (runs.length < 2 || settings.length === 0) {
    return (
      <Section title="What differs" isTitleHidden>
        <Note>
          {runs.length < 2 ? "Choose two runs or more." : "The chosen runs have the same settings."}
        </Note>
      </Section>
    );
  }
  return (
    <DataTable
      label="What differs"
      items={settings}
      keyOf={(setting) => setting}
      columns={[
        { heading: "Setting", cell: (setting) => setting },
        ...runs.map((run) => ({
          heading: `Run ${run.number}`,
          cell: (setting: string) => String(run.settings[setting] ?? "Not set"),
        })),
      ]}
    />
  );
}
