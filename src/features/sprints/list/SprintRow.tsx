import Link from "next/link";
import { Button } from "@/components/actions/Button";
import { Row } from "@/components/data/Rows";
import { describeStatus, type Sprint } from "../data/sprint";

type SprintRowProps = {
  projectId: string;
  sprint: Sprint;
  isBusy: boolean;
  isLast: boolean;
  onOrder: (order: number) => void;
  onEdit: () => void;
};

export function SprintRow({ projectId, sprint, isBusy, isLast, onOrder, onEdit }: SprintRowProps) {
  return (
    <Row
      title={
        <h3>
          <Link href={`/projects/${projectId}/board?sprint=${sprint.id}`}>{sprint.title}</Link>
        </h3>
      }
      detail={
        <>
          {sprint.goal && <p>{sprint.goal}</p>}
          <p>
            <strong>{describeStatus(sprint)}</strong>. {sprint.done_count} of {sprint.ticket_count}{" "}
            tickets are done.
          </p>
        </>
      }
      end={
        <>
          <Button size="small" onClick={onEdit} aria-label={`Edit ${sprint.title}`}>
            Edit
          </Button>
          <Button
            size="small"
            disabled={isBusy || sprint.order === 1}
            onClick={() => onOrder(sprint.order - 1)}
            aria-label={`Move ${sprint.title} earlier`}
          >
            Earlier
          </Button>
          <Button
            size="small"
            disabled={isBusy || isLast}
            onClick={() => onOrder(sprint.order + 1)}
            aria-label={`Move ${sprint.title} later`}
          >
            Later
          </Button>
        </>
      }
    />
  );
}
