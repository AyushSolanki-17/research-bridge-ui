"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/actions/Button";
import { FilterMenu } from "@/components/actions/FilterMenu";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import { StepPath } from "@/components/layout/StepPath";
import { STATE_LOOKS } from "@/components/records/states";
import type { Loaded } from "@/core/api/useLoaded";
import { type AgentPlaces, handOutSteps, type QueueData, type Task } from "./agents";
import styles from "./agents.module.css";
import { QueueSide } from "./QueueSide";
import { QueueTable } from "./QueueTable";
import { WaitingForMe } from "./WaitingForMe";

export type QueueActions = {
  onQueueAgain: (taskId: string) => void;
  onMakeWait: (conflictId: string) => void;
  onIgnore: (conflictId: string) => void;
};

type QueueViewProps = QueueActions & {
  data: Loaded<QueueData>;
  places: AgentPlaces;
  now?: Date;
};

/** What waits for the person, and every task that an agent has or may take. */
export function QueueView({ data, places, now = new Date(), ...actions }: QueueViewProps) {
  return (
    <>
      <PageHeader
        title="Agent queue"
        way={<StepPath label="Hand out work" steps={handOutSteps(places)} current={2} />}
        crumbs={[{ label: "Agents" }, { label: "Queue" }]}
        summary="Your agents take tasks from here. Research Bridge never starts a program on your computer."
        actions={
          <>
            <ButtonLink href={places.connect}>
              <Icon name="plug" size={15} />
              Connect an agent
            </ButtonLink>
            <ButtonLink href={places.newTask} variant="primary">
              <Icon name="plus" size={15} />
              Queue a task
            </ButtonLink>
          </>
        }
      />
      <LoadedView data={data} label="Loading the queue…">
        {(queue) => <Queue queue={queue} places={places} now={now} {...actions} />}
      </LoadedView>
    </>
  );
}

const STATE_OPTIONS = Object.entries(STATE_LOOKS.agentTask).map(([value, [label]]) => ({
  value,
  label,
}));

type Filters = { state: string; agent: string; project: string };

function matches(task: Task, filters: Filters): boolean {
  if (filters.state && task.state !== filters.state) return false;
  if (filters.agent && task.agent !== filters.agent) return false;
  return !filters.project || task.ticket.project === filters.project;
}

function optionsOf(values: (string | null)[]) {
  const unique = [...new Set(values.filter((value): value is string => Boolean(value)))];
  return unique.map((value) => ({ value, label: value }));
}

type QueueProps = QueueActions & { queue: QueueData; places: AgentPlaces; now: Date };

/** Holds the filters. What waits for the person stays above them and is never filtered. */
function Queue({ queue, places, now, onQueueAgain, onMakeWait, onIgnore }: QueueProps) {
  const [filters, setFilters] = useState<Filters>({ state: "", agent: "", project: "" });
  const shown = queue.tasks.filter((task) => matches(task, filters));
  const choose = (part: Partial<Filters>) => setFilters({ ...filters, ...part });
  return (
    <>
      <WaitingForMe tasks={queue.tasks} places={places} now={now} />
      {queue.tasks.length > 0 && (
        <TaskFilters tasks={queue.tasks} shown={shown.length} filters={filters} onChoose={choose} />
      )}
      <Split
        aside={
          <QueueSide
            queue={queue}
            places={places}
            now={now}
            onMakeWait={onMakeWait}
            onIgnore={onIgnore}
          />
        }
      >
        {queue.tasks.length === 0 && (
          <EmptyState
            title="The queue is empty"
            action={
              <ButtonLink href={places.newTask}>
                <Icon name="plus" size={15} />
                Queue a task
              </ButtonLink>
            }
          >
            Choose a ticket or a sprint, and one of your agents can take it.
          </EmptyState>
        )}
        {queue.tasks.length > 0 && shown.length === 0 && (
          <p className={styles.line}>No task matches these filters.</p>
        )}
        {shown.length > 0 && (
          <QueueTable tasks={shown} places={places} now={now} onQueueAgain={onQueueAgain} />
        )}
        {queue.tasks.length > 0 && (
          <p className={styles.line}>
            A task with no news is marked after 2 hours. Nothing is lost: its commits and notes stay
            with the task.
          </p>
        )}
      </Split>
    </>
  );
}

type TaskFiltersProps = {
  tasks: Task[];
  shown: number;
  filters: Filters;
  onChoose: (part: Partial<Filters>) => void;
};

function TaskFilters({ tasks, shown, filters, onChoose }: TaskFiltersProps) {
  return (
    <div className={styles.filters}>
      <FilterMenu
        name="State"
        chosen={filters.state || undefined}
        choices={STATE_OPTIONS}
        onChoose={(state) => onChoose({ state: state ?? "" })}
      />
      <FilterMenu
        name="Agent"
        chosen={filters.agent || undefined}
        choices={optionsOf(tasks.map((task) => task.agent))}
        onChoose={(agent) => onChoose({ agent: agent ?? "" })}
      />
      <FilterMenu
        name="Project"
        chosen={filters.project || undefined}
        choices={optionsOf(tasks.map((task) => task.ticket.project))}
        onChoose={(project) => onChoose({ project: project ?? "" })}
      />
      <span className={styles.total}>{`${shown} of ${tasks.length} tasks`}</span>
    </div>
  );
}
