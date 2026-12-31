import Link from "next/link";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { Note } from "@/components/feedback/Messages";
import { StateTag } from "@/components/records/StateTag";
import { formatMoment } from "@/core/dates";
import { isCorrected, nameOfRun, numbersOf, type Run } from "./experiments";

/** What a person should know about a run beyond its state. */
function Marks({ run }: { run: Run }) {
  const marks = [
    run.has_uncommitted_changes && (
      <StateTag key="code" kind="claimFlag" state="uncommitted_code" />
    ),
    run.seed === null && (
      <Tag key="seed" tone="orange" icon="octagonAlert">
        No seed
      </Tag>
    ),
    isCorrected(run) && <StateTag key="fix" kind="run" state="corrected" />,
  ].filter(Boolean);
  if (run.state === "finished" && marks.length > 0) return marks;
  return (
    <>
      <StateTag kind="run" state={run.state} />
      {marks}
    </>
  );
}

function detailOf(run: Run, note: string | undefined): string {
  if (note) return note;
  const signal = run.last_signal_at && `last signal ${formatMoment(run.last_signal_at)}`;
  if (run.state === "running" || run.state === "no_news") return signal || "No signal yet";
  return numbersOf(run) || "No numbers";
}

type RunListProps = {
  runs: Run[];
  hrefOf: (run: Run) => string;
  /** A line about a run, such as why it is not valid. */
  notes: Record<string, string>;
};

export function RunList({ runs, hrefOf, notes }: RunListProps) {
  if (runs.length === 0) return <Note>No runs yet.</Note>;
  return (
    <Rows>
      {runs.map((run) => (
        <Row
          key={run.id}
          title={<Link href={hrefOf(run)}>{nameOfRun(run)}</Link>}
          detail={detailOf(run, notes[run.id])}
          end={<Marks run={run} />}
        />
      ))}
    </Rows>
  );
}
