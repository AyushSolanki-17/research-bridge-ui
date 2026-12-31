import Link from "next/link";
import { Button, ButtonLink } from "@/components/actions/Button";
import { cx } from "@/components/cx";
import { type Column, DataTable } from "@/components/data/DataTable";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Segmented } from "@/components/forms/Segmented";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Section } from "@/components/layout/Page";
import { type PathStep, StepPath } from "@/components/layout/StepPath";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import type { PlanSprint } from "../data/plan";
import { stageName } from "../data/stages";
import styles from "../plan.module.css";

type SprintFlowViewProps = {
  data: Loaded<PlanSprint[]>;
  steps: PathStep[];
  timelineHref: string;
  agentHref: string;
  onNew: () => void;
};

const COLUMNS: Column<PlanSprint>[] = [
  { heading: "Sprint", cell: (sprint) => <Link href={sprint.href}>{sprint.title}</Link> },
  { heading: "State", cell: (sprint) => <StateTag kind="sprint" state={sprint.state} /> },
  { heading: "Needs", cell: (sprint) => sprint.needs.join(", ") || "Nothing" },
  { heading: "Frees", cell: (sprint) => sprint.frees.join(", ") || "Nothing" },
  { heading: "Tickets", cell: (sprint) => sprint.ticket_count },
];

/** Which sprints can run together and which wait, as columns and as a list. */
export function SprintFlowView(props: SprintFlowViewProps) {
  const { data, steps, timelineHref, agentHref, onNew } = props;
  return (
    <>
      <PageHeader
        title="Sprints"
        way={<StepPath label="Hand out work" steps={steps} current={0} />}
        summary="Sprints in one column can run at the same time."
        actions={
          <>
            <Segmented
              label="View"
              chosen="flow"
              items={[
                { id: "flow", label: "Flow" },
                { id: "timeline", label: "Timeline", href: timelineHref },
              ]}
            />
            <Button variant="primary" onClick={onNew}>
              <Icon name="plus" size={15} />
              New sprint
            </Button>
          </>
        }
      />
      <LoadedView data={data} label="Loading the sprints…">
        {(sprints) =>
          sprints.length === 0 ? (
            <Note>No sprints yet. Add one, then choose it in the tickets that belong to it.</Note>
          ) : (
            <>
              <Columns sprints={sprints} agentHref={agentHref} />
              <Section title="The same as a list">
                <DataTable
                  label="Sprints"
                  items={sprints}
                  columns={COLUMNS}
                  keyOf={(sprint) => sprint.id}
                />
              </Section>
            </>
          )
        }
      </LoadedView>
    </>
  );
}

function Columns({ sprints, agentHref }: { sprints: PlanSprint[]; agentHref: string }) {
  const numbers = [...new Set(sprints.map((sprint) => sprint.column))].sort((a, b) => a - b);
  return (
    <section className={styles.columns} aria-label="Order of the sprints">
      {numbers.map((number, index) => {
        const inColumn = sprints.filter((sprint) => sprint.column === number);
        return (
          <div key={number} className={styles.column}>
            {index > 0 && (
              <span className={styles.arrow}>
                <Icon name="chevronRight" />
              </span>
            )}
            <h2>{stageName(index, inColumn.length)}</h2>
            {inColumn.map((sprint) => (
              <article
                key={sprint.id}
                className={cx(styles.node, sprint.state === "started" && styles.current)}
              >
                <Link href={sprint.href}>{sprint.title}</Link>
                <StateTag
                  kind="sprint"
                  state={sprint.state}
                  {...(sprint.state === "waiting" && {
                    label: `Waiting for ${sprint.needs.join(", ")}`,
                  })}
                />
                <span>{sprint.detail}</span>
                {sprint.state === "ready" && (
                  <ButtonLink href={agentHref} size="small">
                    <Icon name="agent" size={14} />
                    Give to an agent
                  </ButtonLink>
                )}
              </article>
            ))}
          </div>
        );
      })}
    </section>
  );
}
