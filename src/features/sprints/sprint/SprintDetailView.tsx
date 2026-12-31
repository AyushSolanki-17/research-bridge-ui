import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import { type PathStep, StepPath } from "@/components/layout/StepPath";
import screen from "@/components/layout/screen.module.css";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import { formatDay } from "@/core/dates";
import type { SprintDetail } from "../data/plan";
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
            <StateTag kind="sprint" state={sprint.state} />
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
              <ButtonLink href={agentHref}>
                <Icon name="agent" size={15} />
                Give to an agent
              </ButtonLink>
              <ButtonLink href={finishHref} variant="primary">
                Finish sprint
              </ButtonLink>
            </>
          )
        }
      />
      <Split aside={<SprintDetailSide sprint={sprint} />}>
        <SprintTickets tickets={sprint.tickets} />
      </Split>
    </>
  );
}
