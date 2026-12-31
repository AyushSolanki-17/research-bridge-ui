"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useCallback } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { fetchProject, fetchProjects } from "@/features/projects/api";
import { KIND_NAMES } from "@/features/projects/project";
import { useLoaded } from "@/lib/useLoaded";
import styles from "./AppShell.module.css";
import { menuGroups } from "./menuGroups";
import {
  AREA_PLACES,
  type Area,
  areaOf,
  type Place,
  projectIdOf,
  projectPlaces,
} from "./navigation";
import { ProjectMenu } from "./ProjectMenu";

const AREAS: { area: Area; label: string; href: string; icon: IconName }[] = [
  { area: "home", label: "Home", href: "/", icon: "home" },
  { area: "projects", label: "Projects", href: "/projects", icon: "folder" },
  { area: "discover", label: "Discover", href: "/discover", icon: "compass" },
  {
    area: "settings",
    label: "Settings",
    href: "/settings/appearance",
    icon: "settings",
  },
];

/**
 * The fixed parts around every screen: a rail of areas and a panel with the screens of one area.
 * On a phone the rail is a bar at the bottom and the panel a strip at the top.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const area = areaOf(path);
  const projectId = projectIdOf(path);
  return (
    <div className={styles.app}>
      <nav className={`navd ${styles.rail}`} aria-label="Areas">
        <Link href="/" className={styles.logo} aria-label="RB — Research Bridge home">
          RB
        </Link>
        {AREAS.map((entry) => (
          <Link
            key={entry.area}
            href={entry.href}
            className={styles.railLink}
            aria-current={entry.area === area ? "true" : undefined}
          >
            <Icon name={entry.icon} size={18} />
            {entry.label}
          </Link>
        ))}
      </nav>
      {projectId ? (
        <ProjectPanel key={projectId} projectId={projectId} path={path} />
      ) : (
        <Panel title={AREA_PLACES[area].title} places={AREA_PLACES[area].places} path={path}>
          {(area === "home" || area === "projects") && <ProjectLinks />}
        </Panel>
      )}
      <main className={styles.work}>{children}</main>
    </div>
  );
}

type PanelProps = {
  title: string;
  places: Place[];
  path: string;
  children?: ReactNode;
};

function Panel({ title, places, path, children }: PanelProps) {
  return (
    <nav className={styles.panel} aria-label={title}>
      <p className={styles.panelTitle}>{title}</p>
      {places.map((place) => (
        <PanelLink key={place.href} place={place} isHere={place.href === path} />
      ))}
      {children}
    </nav>
  );
}

function PanelLink({ place, isHere }: { place: Place; isHere: boolean }) {
  return (
    <Link href={place.href} className={styles.link} aria-current={isHere ? "page" : undefined}>
      {place.icon && <Icon name={place.icon} size={15} />}
      {place.label}
    </Link>
  );
}

function ProjectPanel({ projectId, path }: { projectId: string; path: string }) {
  const load = useCallback((signal: AbortSignal) => fetchProject(projectId, signal), [projectId]);
  const { state } = useLoaded(load);
  // The screen itself says what went wrong. The panel only needs a name.
  const project = state.status === "ready" ? state.value : undefined;
  // Until the project is known, both halves may be there. Only screens that work are listed.
  const groups = menuGroups(
    projectPlaces(projectId),
    project?.parts ?? ["research", "engineering"],
  );
  return (
    <nav className={styles.panel} aria-label={project?.name ?? "Project"}>
      <p className={styles.panelTitle}>
        {project && (
          <span className={styles.eyebrow}>
            {project.short_name} · {KIND_NAMES[project.kind]}
          </span>
        )}
        {project?.name ?? "Project"}
      </p>
      <ProjectMenu groups={groups} path={path} />
    </nav>
  );
}

/** Each project, one press away. */
function ProjectLinks() {
  const { state } = useLoaded(fetchProjects);
  if (state.status !== "ready" || state.value.length === 0) return null;
  return (
    <>
      <p className={styles.group}>Open</p>
      {state.value.map((project) => (
        <Link key={project.id} href={`/projects/${project.id}`} className={styles.link}>
          {project.short_name} · {project.name}
        </Link>
      ))}
    </>
  );
}
