"use client";

import { Button, ButtonLink } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import { StepPath } from "@/components/layout/StepPath";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import { type AgentPlaces, handOutSteps } from "./agents";
import { MessageBox, SeenList, ToldList } from "./TaskMain";
import { TaskSide } from "./TaskSide";
import { TaskStrip } from "./TaskStrip";
import type { TaskDetail } from "./task";

type TaskViewProps = {
  data: Loaded<TaskDetail>;
  places: AgentPlaces;
  onTakeBack: (taskId: string) => void;
  onMessage: (taskId: string, text: string) => void;
  now?: Date;
};

/** What one agent is doing, what the app can see for itself, and what it was given. */
export function TaskView({ data, places, now = new Date(), ...actions }: TaskViewProps) {
  return (
    <LoadedView data={data} label="Loading the task…">
      {(detail) => <Running detail={detail} places={places} now={now} {...actions} />}
    </LoadedView>
  );
}

type RunningProps = Omit<TaskViewProps, "data" | "now"> & { detail: TaskDetail; now: Date };

function Running({ detail, places, now, onTakeBack, onMessage }: RunningProps) {
  const { task } = detail;
  const who = [task.agent && `taken by ${task.agent}`, task.computer && `on ${task.computer}`];
  const summary = [task.ticket.key, task.ticket.project, who.filter(Boolean).join(" ")];
  return (
    <>
      <PageHeader
        title={task.ticket.title}
        crumbs={[{ label: "Agents", href: places.queue }, { label: task.ticket.key }]}
        way={<StepPath label="Hand out work" steps={handOutSteps(places)} current={2} />}
        meta={<StateTag kind="agentTask" state={task.state} />}
        summary={summary.filter(Boolean).join(" · ")}
        actions={
          <>
            <Button onClick={() => onTakeBack(task.id)}>
              <Icon name="undo" size={15} />
              Take it back
            </Button>
            {places.review && (
              <ButtonLink href={places.review} variant="primary">
                When it finishes: review
              </ButtonLink>
            )}
          </>
        }
      />
      <TaskStrip detail={detail} now={now} />
      <Split aside={<TaskSide detail={detail} places={places} />}>
        <ToldList progress={detail.progress} />
        <SeenList seen={detail.seen} />
        <MessageBox onSend={(text) => onMessage(task.id, text)} />
      </Split>
    </>
  );
}
