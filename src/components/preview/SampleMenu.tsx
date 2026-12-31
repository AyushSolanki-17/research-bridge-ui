import type { ProjectKind } from "@/features/projects/data/project";
import { menuGroups } from "@/shell/menuGroups";
import { ProjectMenu } from "@/shell/ProjectMenu";
import { samplePlaces } from "@/shell/samples";
import styles from "./Preview.module.css";

/** The whole menu of one kind of project, as it will be when every screen exists. */
export function SampleMenu({ kind, usesEpics }: { kind: ProjectKind; usesEpics?: boolean }) {
  const parts = kind === "both" ? (["research", "engineering"] as const) : ([kind] as const);
  return (
    <nav className={styles.menu} aria-label={`Menu of a ${kind} project`}>
      <ProjectMenu
        groups={menuGroups(samplePlaces(usesEpics), [...parts])}
        path="/preview/projects/menu"
      />
    </nav>
  );
}
