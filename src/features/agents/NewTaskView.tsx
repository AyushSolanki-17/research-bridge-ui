"use client";

import { type FormEvent, useId, useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import { StepPath } from "@/components/layout/StepPath";
import type { Loaded } from "@/core/api/useLoaded";
import { type AgentPlaces, handOutSteps } from "./agents";
import { NewTaskSide } from "./NewTaskSide";
import { type NewTask, type NewTaskData, startingTask, type WorkChoice } from "./newTask";
import { Attachments, LimitChoices, WhatFields, WhereFields, WhoTakes } from "./TaskFields";

type NewTaskViewProps = {
  data: Loaded<NewTaskData>;
  places: AgentPlaces;
  onQueue: (task: NewTask) => void;
  now?: Date;
};

/** Choose a ticket or sprint, what goes with it and who may take it. */
export function NewTaskView({ data, places, onQueue, now = new Date() }: NewTaskViewProps) {
  const formId = useId();
  const canAdd = data.status === "ready" && data.value.choices.length > 0;
  return (
    <>
      <PageHeader
        title="Queue a task"
        way={<StepPath label="Hand out work" steps={handOutSteps(places)} current={1} />}
        crumbs={[{ label: "Agents" }, { label: "Queue a task" }]}
        summary="It waits here until one of your agents takes it."
        actions={
          <>
            <ButtonLink href={places.queue}>Cancel</ButtonLink>
            {canAdd && (
              <Button type="submit" form={formId} variant="primary">
                <Icon name="plus" size={15} />
                Add to queue
              </Button>
            )}
          </>
        }
      />
      <LoadedView data={data} label="Loading what you can hand out…">
        {(value) => <Chosen id={formId} data={value} places={places} now={now} onQueue={onQueue} />}
      </LoadedView>
    </>
  );
}

type ChosenProps = {
  id: string;
  data: NewTaskData;
  places: AgentPlaces;
  now: Date;
  onQueue: (task: NewTask) => void;
};

/** Holds which work is chosen. Another choice starts the form again. */
function Chosen({ data, ...props }: ChosenProps) {
  const [choiceId, setChoiceId] = useState(data.choices[0]?.id);
  const choice = data.choices.find((item) => item.id === choiceId) ?? data.choices[0];
  if (!choice) {
    return (
      <EmptyState title="Nothing is ready to hand out">
        Add a ticket or a sprint to a project first.
      </EmptyState>
    );
  }
  return <TaskForm key={choice.id} data={data} choice={choice} onChoose={setChoiceId} {...props} />;
}

type TaskFormProps = Omit<ChosenProps, "data"> & {
  data: NewTaskData;
  choice: WorkChoice;
  onChoose: (choiceId: string) => void;
};

function TaskForm({ id, data, choice, onChoose, places, now, onQueue }: TaskFormProps) {
  const [task, setTask] = useState(() => startingTask(choice));
  const change = (part: Partial<NewTask>) => setTask({ ...task, ...part });

  function queue(event: FormEvent) {
    event.preventDefault();
    onQueue(task);
  }

  return (
    <Split aside={<NewTaskSide choice={choice} task={task} />}>
      <form id={id} onSubmit={queue}>
        <WhatFields choices={data.choices} choice={choice} onChoose={onChoose} />
        <WhereFields repositories={data.repositories} task={task} onChange={change} />
        <Attachments choice={choice} task={task} places={places} onChange={change} />
        <WhoTakes agents={data.agents} task={task} now={now} onChange={change} />
        <LimitChoices task={task} onChange={change} />
      </form>
    </Split>
  );
}
