import { Button, ButtonLink } from "@/components/actions/Button";
import { Icon } from "@/components/icons/Icon";
import { ButtonRow } from "@/components/layout/Bars";
import type { Artifact, ArtifactPlaces } from "./artifacts";
import styles from "./artifacts.module.css";

type OutdatedNotesProps = {
  artifacts: Artifact[];
  places: ArtifactPlaces;
  onStillRight: (artifactId: string) => void;
};

/** For each artifact that may be out of date: why, and what to do next. */
export function OutdatedNotes({ artifacts, places, onStillRight }: OutdatedNotesProps) {
  return artifacts.map((artifact) => {
    if (!artifact.may_be_outdated) return null;
    return (
      <div key={artifact.id} className={`${styles.note} ${styles.warn}`}>
        <Icon name="warning" size={16} />
        <div>
          <b>{`“${artifact.name}” may be out of date`}</b>
          <span>{artifact.may_be_outdated}</span>
          <ButtonRow>
            <ButtonLink href={places.newTask} size="small">
              Ask an agent to update it
            </ButtonLink>
            <Button size="small" onClick={() => onStillRight(artifact.id)}>
              It is still right
            </Button>
          </ButtonRow>
        </div>
      </div>
    );
  });
}
