import { Button, ButtonLink } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import { MadeBy } from "@/components/records/MadeBy";
import type { Loaded } from "@/core/api/useLoaded";
import { formatMoment } from "@/core/dates";
import { ArtifactContent, Comparison } from "./ArtifactContent";
import { ArtifactNotes } from "./ArtifactNotes";
import { ArtifactSide } from "./ArtifactSide";
import { type ArtifactDetail, type ArtifactPlaces, KIND_NAMES, type Readers } from "./artifacts";

export type ArtifactActions = {
  onDownload: (artifactId: string) => void;
  onSaveToGithub: (artifactId: string) => void;
  onAccept: (artifactId: string) => void;
  onRefuse: (artifactId: string) => void;
  onStillRight: (artifactId: string) => void;
  onCompare: (artifactId: string, version: number) => void;
  onReaders: (artifactId: string, readers: Readers) => void;
};

type ArtifactViewProps = ArtifactActions & {
  data: Loaded<ArtifactDetail>;
  places: ArtifactPlaces & { ideas?: string; claim?: string };
  /** The text of an older version and of this one, after the person asks to compare. */
  comparison?: { version: number; before: string; after: string } | undefined;
};

/** One artifact: what it holds, where it belongs, its versions and who may read it. */
export function ArtifactView({ data, ...rest }: ArtifactViewProps) {
  return (
    <LoadedView data={data} label="Loading the artifact…">
      {(detail) => <Opened detail={detail} {...rest} />}
    </LoadedView>
  );
}

type OpenedProps = Omit<ArtifactViewProps, "data"> & { detail: ArtifactDetail };

function summary({ artifact }: ArtifactDetail): string {
  const latest = artifact.versions.find((item) => item.number === artifact.version);
  const parts = [
    KIND_NAMES[artifact.kind].one,
    latest && `version ${artifact.version} of ${artifact.versions.length}`,
    latest && formatMoment(latest.saved_at),
  ];
  return parts.filter(Boolean).join(" · ");
}

function Opened({ detail, places, comparison, ...actions }: OpenedProps) {
  const { artifact, content } = detail;
  return (
    <>
      <PageHeader
        title={artifact.name}
        crumbs={[{ label: "Artifacts", href: places.list }, { label: artifact.name }]}
        meta={<MadeBy maker={artifact.made_by} />}
        summary={summary(detail)}
        actions={
          <>
            <Button onClick={() => actions.onDownload(artifact.id)}>
              <Icon name="download" size={15} />
              Download
            </Button>
            <Button onClick={() => actions.onSaveToGithub(artifact.id)}>
              <Icon name="branch" size={15} />
              Save to GitHub
            </Button>
            {places.ideas && (
              <ButtonLink href={places.ideas}>
                <Icon name="bulb" size={15} />
                Find ideas in it
              </ButtonLink>
            )}
            {places.claim && (
              <ButtonLink href={places.claim} variant="primary">
                <Icon name="scale" size={15} />
                Use in a claim
              </ButtonLink>
            )}
          </>
        }
      />
      <Split aside={<ArtifactSide detail={detail} {...actions} />}>
        <ArtifactNotes artifact={artifact} places={places} {...actions} />
        <ArtifactContent name={artifact.name} content={content} />
        {comparison && <Comparison comparison={comparison} version={artifact.version} />}
      </Split>
    </>
  );
}
