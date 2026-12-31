import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import styles from "./AppShell.module.css";
import type { MenuGroup } from "./menuGroups";

/** The grouped screens of one project. `path` marks the one that is open. */
export function ProjectMenu({ groups, path }: { groups: MenuGroup[]; path: string }) {
  return (
    <>
      {groups.map((group) => (
        <div key={group.name} className={styles.groupBlock}>
          <p className={styles.group}>{group.name}</p>
          {group.places.map((place) => (
            <Link
              key={place.label}
              href={place.href}
              className={styles.link}
              aria-current={place.href === path ? "page" : undefined}
            >
              {place.icon && <Icon name={place.icon} size={15} />}
              {place.label}
            </Link>
          ))}
        </div>
      ))}
    </>
  );
}
