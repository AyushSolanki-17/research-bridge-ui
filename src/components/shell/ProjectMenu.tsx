import styles from "./AppShell.module.css";
import type { PlaceGroup } from "./menus";
import { PlaceLink } from "./PlaceLink";

type ProjectMenuProps = {
  groups: PlaceGroup[];
  /** Marks the one that is open: its address, or its id. */
  path: string;
};

/** The grouped places of a side menu. */
export function ProjectMenu({ groups, path }: ProjectMenuProps) {
  return (
    <>
      {groups.map((group) => (
        <div key={group.name ?? "first"} className={styles.groupBlock}>
          {group.name && <p className={styles.group}>{group.name}</p>}
          {group.places.map((place) => (
            <PlaceLink
              key={place.id}
              place={place}
              className={styles.link}
              countClass={styles.count}
              iconSize={15}
              current={place.href === path || place.id === path ? "page" : undefined}
            />
          ))}
        </div>
      ))}
    </>
  );
}
