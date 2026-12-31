import Link from "next/link";
import { Button, ButtonLink } from "@/components/actions/Button";
import { type Column, DataTable } from "@/components/data/DataTable";
import { StateTag } from "@/components/records/StateTag";
import { type AgentPlaces, ago, since, type Task, type TaskState } from "./agents";
import styles from "./agents.module.css";

type QueueTableProps = {
  tasks: Task[];
  places: AgentPlaces;
  now: Date;
  onQueueAgain: (taskId: string) => void;
};

function Stacked({ first, second }: { first: React.ReactNode; second?: React.ReactNode }) {
  return (
    <span className={styles.stacked}>
      <span>{first}</span>
      {second && <small>{second}</small>}
    </span>
  );
}

function agentCell(task: Task) {
  if (task.state !== "queued") {
    return <Stacked first={task.agent ?? "Not known"} second={task.computer} />;
  }
  if (task.agent) return <Stacked first={task.agent} second="Asked for by name" />;
  return <Stacked first="First that asks" second="Nobody yet" />;
}

function lastWordCell(task: Task, now: Date) {
  if (task.state === "queued") {
    const waiting = task.queued_at ? `Waiting ${since(task.queued_at, now)}` : "Not taken yet";
    return <Stacked first={waiting} />;
  }
  const when = task.last_seen_at ? ago(task.last_seen_at, now) : "Never";
  return <Stacked first={when} second={task.last_word} />;
}

const NEXT_STEPS: Record<Exclude<TaskState, "no_news">, string> = {
  queued: "Hand it over",
  taken: "Open",
  asking: "Answer",
  in_review: "Review",
  approved: "Record",
  sent_back: "Open",
};

function nextStep(task: Task, places: AgentPlaces, onQueueAgain: (taskId: string) => void) {
  if (task.state === "no_news") {
    return (
      <Button
        size="small"
        aria-label={`Queue again: ${task.ticket.key}`}
        onClick={() => onQueueAgain(task.id)}
      >
        Queue again
      </Button>
    );
  }
  const word = NEXT_STEPS[task.state];
  const href = task.state === "queued" ? places.newTask : places.task(task.id);
  return (
    <ButtonLink href={href} size="small" aria-label={`${word}: ${task.ticket.key}`}>
      {word}
    </ButtonLink>
  );
}

/** Every task, with its state, who has it and the one next step. */
export function QueueTable({ tasks, places, now, onQueueAgain }: QueueTableProps) {
  const columns: Column<Task>[] = [
    {
      heading: "Task",
      cell: (task) => (
        <Stacked
          first={
            <Link href={places.task(task.id)} className={styles.title}>
              {task.ticket.title}
            </Link>
          }
          second={`${task.ticket.key} · ${task.ticket.project}`}
        />
      ),
    },
    {
      heading: "State",
      cell: (task) => (
        <Stacked
          first={
            <span className={styles.whole}>
              <StateTag kind="agentTask" state={task.state} />
            </span>
          }
          second={task.attempts > 1 && `Attempt ${task.attempts}`}
        />
      ),
    },
    { heading: "Agent", cell: agentCell },
    { heading: "Last word from it", cell: (task) => lastWordCell(task, now) },
    {
      heading: "Next step",
      isHeadingHidden: true,
      cell: (task) => nextStep(task, places, onQueueAgain),
    },
  ];
  return <DataTable label="Tasks" items={tasks} columns={columns} keyOf={(task) => task.id} />;
}
