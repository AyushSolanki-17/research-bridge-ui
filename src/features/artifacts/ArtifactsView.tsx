import { ButtonLink } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import type { Loaded } from "@/core/api/useLoaded";
import { ArtifactTable } from "./ArtifactTable";
import {
  type ArtifactFilters,
  type ArtifactList,
  type ArtifactPlaces,
  KIND_NAMES,
} from "./artifacts";
import styles from "./artifacts.module.css";
import { OutdatedNotes } from "./OutdatedNotes";

export type ListActions = {
  onFilter: (filters: ArtifactFilters) => void;
  onPage: (offset: number) => void;
  onStillRight: (artifactId: string) => void;
};

type ArtifactsViewProps = ListActions & {
  data: Loaded<ArtifactList>;
  filters: ArtifactFilters;
  places: ArtifactPlaces;
};

/** Every artifact of a project, in folders by kind. */
export function ArtifactsView({ data, places, ...rest }: ArtifactsViewProps) {
  return (
    <>
      <PageHeader
        title="Artifacts"
        summary="Everything people and agents wrote for this project, in one place"
        actions={
          <>
            <ButtonLink href={places.templates}>
              <Icon name="templates" size={15} />
              Templates
            </ButtonLink>
            <ButtonLink href={places.add} variant="primary">
              <Icon name="plus" size={15} />
              Add
            </ButtonLink>
          </>
        }
      />
      <LoadedView data={data} label="Loading the artifacts…">
        {(list) => <Listing list={list} places={places} {...rest} />}
      </LoadedView>
    </>
  );
}

type ListingProps = Omit<ArtifactsViewProps, "data"> & { list: ArtifactList };

function Listing({ list, filters, places, onFilter, onPage, onStillRight }: ListingProps) {
  return (
    <div className={styles.folders}>
      <Folders list={list} filters={filters} onFilter={onFilter} />
      <div className={styles.listing}>
        <ArtifactTable
          list={list}
          filters={filters}
          places={places}
          onFilter={onFilter}
          onPage={onPage}
        />
        <OutdatedNotes artifacts={list.artifacts} places={places} onStillRight={onStillRight} />
      </div>
    </div>
  );
}

type FoldersProps = {
  list: ArtifactList;
  filters: ArtifactFilters;
  onFilter: (filters: ArtifactFilters) => void;
};

function Folders({ list, filters, onFilter }: FoldersProps) {
  const all = list.folders.reduce((total, folder) => total + folder.count, 0);
  const folders = [
    { kind: "", name: "All", count: all },
    ...list.folders.map(({ kind, count }) => ({ kind, name: KIND_NAMES[kind].folder, count })),
  ];
  return (
    <nav className={styles.folderList} aria-label="Folders">
      <h2>Folders</h2>
      <ul>
        {folders.map((folder) => (
          <li key={folder.name}>
            <button
              type="button"
              aria-pressed={filters.kind === folder.kind}
              onClick={() => onFilter({ ...filters, kind: folder.kind })}
            >
              <span className={screen.track}>
                <Icon name="folder" size={14} />
                {folder.name}
              </span>
              <span>{folder.count}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
