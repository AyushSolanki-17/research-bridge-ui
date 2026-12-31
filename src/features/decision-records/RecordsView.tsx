import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { FilterMenu } from "@/components/actions/FilterMenu";
import { type Column, DataTable } from "@/components/data/DataTable";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/useLoaded";
import { formatDay } from "@/core/dates";
import { RecordsSide } from "./RecordsSide";
import type { RecordFilters, RecordRow } from "./records";

type RecordsViewProps = {
  data: Loaded<RecordRow[]>;
  filters: RecordFilters;
  places: { templates: string; write: string; research: string; record: (id: string) => string };
  onFilter: (filters: RecordFilters) => void;
};

/** Every decision record of a project, the newest first. */
export function RecordsView({ data, filters, places, onFilter }: RecordsViewProps) {
  return (
    <>
      <PageHeader
        title="Decision records"
        summary="Why the code is the way it is. One short file for each decision."
        actions={
          <>
            <ButtonLink href={places.templates}>
              <Icon name="templates" size={15} />
              Templates
            </ButtonLink>
            <ButtonLink href={places.write} variant="primary">
              <Icon name="plus" size={15} />
              Write one
            </ButtonLink>
          </>
        }
      />
      <LoadedView data={data} label="Loading the records…">
        {(records) => (
          <Split aside={<RecordsSide researchHref={places.research} />}>
            <Listing records={records} filters={filters} places={places} onFilter={onFilter} />
          </Split>
        )}
      </LoadedView>
    </>
  );
}

function choices(values: string[]) {
  return [...new Set(values)].map((value) => ({ value, label: value }));
}

function makerName({ made_by }: RecordRow): string {
  return made_by.by === "ai" ? made_by.model : made_by.name;
}

function matches(record: RecordRow, { state, made_by, repository }: RecordFilters): boolean {
  return (
    (!state || record.state === state) &&
    (!made_by || makerName(record) === made_by) &&
    (!repository || record.repository === repository)
  );
}

type ListingProps = Omit<RecordsViewProps, "data"> & { records: RecordRow[] };

function Listing({ records, filters, places, onFilter }: ListingProps) {
  const shown = records.filter((record) => matches(record, filters));
  return (
    <>
      <div className={screen.filters}>
        <FilterMenu
          name="State"
          chosen={filters.state || undefined}
          choices={[
            { value: "proposed", label: "Proposed" },
            { value: "accepted", label: "Accepted" },
            { value: "replaced", label: "Replaced" },
          ]}
          onChoose={(state) => onFilter({ ...filters, state: state ?? "" })}
        />
        <FilterMenu
          name="Made by"
          chosen={filters.made_by || undefined}
          choices={choices(records.map(makerName))}
          onChoose={(made_by) => onFilter({ ...filters, made_by: made_by ?? "" })}
        />
        <FilterMenu
          name="Repository"
          chosen={filters.repository || undefined}
          choices={choices(records.map((record) => record.repository))}
          onChoose={(repository) => onFilter({ ...filters, repository: repository ?? "" })}
        />
        <span className={`${screen.small} ${screen.end}`}>{shown.length} records</span>
      </div>
      {shown.length === 0 && <Note>There is no decision record to show.</Note>}
      {shown.length > 0 && (
        <DataTable
          label="Decision records"
          items={shown}
          columns={columns(places.record)}
          keyOf={(record) => record.id}
        />
      )}
    </>
  );
}

function columns(href: (id: string) => string): Column<RecordRow>[] {
  return [
    { heading: "Number", cell: (record) => <b>{record.number}</b> },
    {
      heading: "Decision",
      cell: (record) => (
        <span className={screen.stacked}>
          <Link href={href(record.id)}>{record.title}</Link>
          {record.note && <small>{record.note}</small>}
        </span>
      ),
    },
    { heading: "State", cell: (record) => <StateTag kind="decisionRecord" state={record.state} /> },
    {
      heading: "Decided",
      cell: ({ decided }) =>
        decided ? `${decided.by}, ${formatDay(decided.on)}` : "Waits for you",
    },
    { heading: "Used by", cell: (record) => record.used_by },
  ];
}
