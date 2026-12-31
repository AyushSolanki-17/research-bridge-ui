import { type Column, DataTable } from "@/components/data/DataTable";
import { Tag } from "@/components/data/Tag";
import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import { MadeBy } from "@/components/records/MadeBy";
import { StateTag } from "@/components/records/StateTag";
import { WhyStrip } from "@/components/records/Trail";
import type { Loaded } from "@/core/api/useLoaded";
import {
  DecisionButtons,
  RecordDecision,
  type RecordDecisionActions,
  useDecision,
} from "./RecordDecision";
import { RecordSide } from "./RecordSide";
import type { DecisionRecord, Option } from "./records";

type RecordViewProps = RecordDecisionActions & {
  data: Loaded<DecisionRecord>;
  listHref: string;
};

/** One decision: the problem, the options, what was decided, and the person's word on it. */
export function RecordView({ data, listHref, ...actions }: RecordViewProps) {
  return (
    <LoadedView data={data} label="Loading the record…">
      {(record) => <Opened record={record} listHref={listHref} {...actions} />}
    </LoadedView>
  );
}

const COLUMNS: Column<Option>[] = [
  {
    heading: "Option",
    cell: (option) => (
      <span className={screen.stacked}>
        <b>{option.name}</b>
        {option.is_chosen && <Tag tone="green">Chosen</Tag>}
      </span>
    ),
  },
  { heading: "Good", cell: (option) => option.good },
  { heading: "Bad", cell: (option) => option.bad },
];

type OpenedProps = Omit<RecordViewProps, "data"> & { record: DecisionRecord };

function Opened({ record, listHref, ...actions }: OpenedProps) {
  const decision = useDecision(record, actions);
  const why = record.ticket ? [...record.why, record.ticket] : record.why;
  return (
    <>
      <PageHeader
        title={record.title}
        crumbs={[{ label: "Decision records", href: listHref }, { label: `${record.number}` }]}
        meta={
          <>
            <StateTag kind="decisionRecord" state={record.state} />
            <MadeBy maker={record.made_by} />
          </>
        }
        summary={`Decision record ${record.number}`}
        actions={record.state === "proposed" && <DecisionButtons decision={decision} />}
      />
      {why.length > 0 && <WhyStrip links={why} />}
      <Split
        aside={
          <>
            <RecordDecision record={record} decision={decision} onReplace={actions.onReplace} />
            <RecordSide record={record} />
          </>
        }
      >
        <Section title="The problem">
          <p>{record.problem}</p>
        </Section>
        <Section title="Options">
          <DataTable
            label="Options"
            items={record.options}
            columns={COLUMNS}
            keyOf={(option) => option.name}
          />
        </Section>
        <Section title="Decision">
          <p>{record.decision}</p>
        </Section>
        <Section title="What follows">
          <ul>
            {record.follows.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Section>
      </Split>
    </>
  );
}
