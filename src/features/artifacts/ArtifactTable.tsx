import Link from "next/link";
import { Button } from "@/components/actions/Button";
import { FilterMenu } from "@/components/actions/FilterMenu";
import { type Column, DataTable } from "@/components/data/DataTable";
import { Tag } from "@/components/data/Tag";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import screen from "@/components/layout/screen.module.css";
import { MadeBy } from "@/components/records/MadeBy";
import {
  type Artifact,
  type ArtifactFilters,
  type ArtifactList,
  type ArtifactPlaces,
  KIND_NAMES,
  PLACE_NAMES,
  stateWords,
} from "./artifacts";
import styles from "./artifacts.module.css";

type ArtifactTableProps = {
  list: ArtifactList;
  filters: ArtifactFilters;
  places: ArtifactPlaces;
  onFilter: (filters: ArtifactFilters) => void;
  onPage: (offset: number) => void;
};

function options(names: Record<string, string>) {
  return Object.entries(names).map(([value, label]) => ({ value, label }));
}

const KIND_OPTIONS = Object.entries(KIND_NAMES).map(([value, { one }]) => ({ value, label: one }));

function Filters({ list, filters, onFilter }: ArtifactTableProps) {
  return (
    <div className={styles.filters}>
      <FilterMenu
        name="Kind"
        chosen={filters.kind || undefined}
        choices={KIND_OPTIONS}
        onChoose={(kind) => onFilter({ ...filters, kind: kind ?? "" })}
      />
      <FilterMenu
        name="Lives in"
        chosen={filters.lives_in || undefined}
        choices={options(PLACE_NAMES)}
        onChoose={(lives_in) => onFilter({ ...filters, lives_in: lives_in ?? "" })}
      />
      <FilterMenu
        name="Made by"
        chosen={filters.made_by || undefined}
        choices={list.makers.map((name) => ({ value: name, label: name }))}
        onChoose={(made_by) => onFilter({ ...filters, made_by: made_by ?? "" })}
      />
      <span className={styles.total}>{list.total} artifacts</span>
    </div>
  );
}

const PLACE_ICONS = { here: "archive", github: "branch", link: "link" } as const;

function columns(places: ArtifactPlaces): Column<Artifact>[] {
  return [
    {
      heading: "Name",
      cell: (item) => (
        <span className={styles.stacked}>
          <Link href={places.artifact(item.id)}>{item.name}</Link>
          <small>{KIND_NAMES[item.kind].one}</small>
        </span>
      ),
    },
    {
      heading: "Lives in",
      cell: (item) => (
        <span className={styles.stacked}>
          <span className={screen.track}>
            <Icon name={PLACE_ICONS[item.lives_in]} size={14} />
            {PLACE_NAMES[item.lives_in]}
          </span>
          <small>{item.address ?? "Kept here, with versions"}</small>
        </span>
      ),
    },
    { heading: "Made by", cell: (item) => <MadeBy maker={item.made_by} /> },
    {
      heading: "For",
      cell: (item) => {
        const tickets = item.links.filter((link) => link.kind === "ticket");
        const [first] = tickets;
        if (!first) return "No ticket";
        if (tickets.length > 1) return `${tickets.length} tickets`;
        return <Link href={first.href}>{first.label}</Link>;
      },
    },
    {
      heading: "State",
      cell: (item) => {
        const { word, isWarning } = stateWords(item);
        return <Tag tone={isWarning ? "orange" : "plain"}>{word}</Tag>;
      },
    },
  ];
}

/** The artifacts of one page, with filters that the server applies. */
export function ArtifactTable(props: ArtifactTableProps) {
  const { list, places, onPage } = props;
  const last = list.offset + list.artifacts.length;
  return (
    <>
      <Filters {...props} />
      {list.artifacts.length === 0 && (
        <Note>No artifact matches. Add one, or change a filter.</Note>
      )}
      {list.artifacts.length > 0 && (
        <>
          <DataTable
            label="Artifacts"
            items={list.artifacts}
            columns={columns(places)}
            keyOf={(item) => item.id}
          />
          <div className={styles.filters}>
            <span className={styles.small}>{`${list.offset + 1} to ${last} of ${list.total}`}</span>
            <span className={styles.total}>
              <Button
                size="small"
                disabled={list.offset === 0}
                onClick={() => onPage(Math.max(0, list.offset - list.page_size))}
              >
                Previous
              </Button>
              <Button size="small" disabled={last >= list.total} onClick={() => onPage(last)}>
                Next
              </Button>
            </span>
          </div>
        </>
      )}
    </>
  );
}
