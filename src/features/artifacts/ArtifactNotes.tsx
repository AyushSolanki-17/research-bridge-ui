import { Button, ButtonLink } from "@/components/actions/Button";
import { Icon } from "@/components/icons/Icon";
import { ButtonRow } from "@/components/layout/Bars";
import type { Artifact, ArtifactPlaces } from "./artifacts";
import styles from "./artifacts.module.css";
import { OutdatedNotes } from "./OutdatedNotes";

type ArtifactNotesProps = {
  artifact: Artifact;
  places: ArtifactPlaces;
  onAccept: (artifactId: string) => void;
  onRefuse: (artifactId: string) => void;
  onStillRight: (artifactId: string) => void;
};

/** What needs the person: a suggestion to accept, a missing part, or old text. */
export function ArtifactNotes(props: ArtifactNotesProps) {
  const { artifact, places, onAccept, onRefuse, onStillRight } = props;
  return (
    <>
      {artifact.state === "proposed" && (
        <div className={`${styles.note} ${styles.warn}`}>
          <Icon name="eye" size={16} />
          <div>
            <b>A suggestion that waits for you</b>
            <span>It counts only after you accept it.</span>
            <ButtonRow>
              <Button size="small" variant="primary" onClick={() => onAccept(artifact.id)}>
                Accept
              </Button>
              <Button size="small" onClick={() => onRefuse(artifact.id)}>
                Refuse
              </Button>
            </ButtonRow>
          </div>
        </div>
      )}
      {artifact.missing_parts.length > 0 && (
        <div className={`${styles.note} ${styles.warn}`}>
          <Icon name="warning" size={16} />
          <div>
            <b>{`Missing: ${artifact.missing_parts.join(", ")}`}</b>
            <span>Its template asks for this. Ask an agent to add it, or add it yourself.</span>
            <ButtonLink href={places.newTask} size="small">
              Ask an agent to add it
            </ButtonLink>
          </div>
        </div>
      )}
      <OutdatedNotes artifacts={[artifact]} places={places} onStillRight={onStillRight} />
    </>
  );
}
