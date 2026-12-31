import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { LoadedView } from "@/components/ui/LoadedView";
import { PageHeader, Split } from "@/components/ui/Page";
import { StateTag } from "@/components/ui/StateTag";
import { type PathStep, StepPath } from "@/components/ui/StepPath";
import screen from "@/components/ui/screen.module.css";
import { formatDay } from "@/lib/dates";
import type { Loaded } from "@/lib/useLoaded";
import { countsOf, type SprintDetail } from "./plan";
import { SprintDetailSide } from "./SprintDetailSide";
import { SprintTickets } from "./SprintTickets";

type SprintDetailViewProps = {
  data: Loaded<SprintDetail>;
  steps: PathStep[];
  agentHref: string;
  finishHref: string;
};

/** One sprint: its tickets in order, what is left, its branches and pull requests. */
export function SprintDetailView({ data, ...rest }: SprintDetailViewProps) {
  return (
    <LoadedView data={data} label="Loading the sprint…">
      {(sprint) => <Opened sprint={sprint} {...rest} />}
    </LoadedView>
  );
}

function dates({ start, end }: SprintDetail): string {
  if (start && end) return `${formatDay(start)} to ${formatDay(end)}`;
  if (start) return `From ${formatDay(start)}`;
  return end ? `Until ${formatDay(end)}` : "No dates";
}

type OpenedProps = Omit<SprintDetailViewProps, "data"> & { sprint: SprintDetail };

function Opened({ sprint, steps, agentHref, finishHref }: OpenedProps) {
  const isFinished = sprint.dates === "finished";
  return (
    <>
      <PageHeader
        title={sprint.title}
        way={<StepPath label="Hand out work" steps={steps} current={0} />}
        meta={
          <>
            <StateTag kind="sprintDates" state={sprint.dates} />
            <span className={screen.small}>{dates(sprint)}</span>
          </>
        }
        summary={
          <>
            {sprint.goal} {sprint.epic && <Link href={sprint.epic.href}>{sprint.epic.label}</Link>}
          </>
        }
        actions={
          !isFinished && (
            <>
              <ButtonLink href={agentHref}>Give to an agent</ButtonLink>
              <ButtonLink href={finishHref} variant="primary">
                Finish sprint
              </ButtonLink>
            </>
          )
        }
      />
      <Split aside={<SprintDetailSide sprint={sprint} />}>
        <ul className={screen.counts}>
          {countsOf(sprint.tickets).map(({ label, count }) => (
            <li key={label}>
              <b>{count}</b>
              {label}
            </li>
          ))}
        </ul>
        <SprintTickets tickets={sprint.tickets} />
      </Split>
    </>
  );
}
