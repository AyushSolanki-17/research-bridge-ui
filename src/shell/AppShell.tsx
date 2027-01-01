"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useMemo, useState } from "react";
import { FrameContext } from "@/components/layout/frameContext";
import type { Crumb } from "@/components/layout/Page";
import { KIND_NAMES, type Project, useProject, useProjects } from "@/features/projects";
import { AppFrame, type FrameData } from "./AppFrame";
import { areaGroups, areaTitle, type PlaceGroup, railPlaces } from "./menus";
import { APP_LINKS, areaOf, projectIdOf, projectLinks } from "./navigation";
import { PreviewFrameContext } from "./previewFrameContext";
import { projectGroups } from "./projectPlaces";
import { ServerBanner } from "./ServerBanner";

/** The frame around every screen. On a phone the rail is a bar at the bottom. */
export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [crumbs, setCrumbs] = useState<Crumb[]>([]);
  const [override, setOverride] = useState<FrameData | null>(null);
  const controls = useMemo(() => ({ setCrumbs }), []);
  const frame = { path, crumbs, children };
  return (
    <FrameContext value={controls}>
      <PreviewFrameContext value={setOverride}>
        {override ? <AppFrame data={override}>{children}</AppFrame> : <OwnShell {...frame} />}
      </PreviewFrameContext>
    </FrameContext>
  );
}

function OwnShell(props: ShellProps) {
  const projectId = projectIdOf(props.path);
  if (!projectId) return <AreaShell {...props} />;
  return <ProjectShell key={projectId} projectId={projectId} {...props} />;
}

type ShellProps = { path: string; crumbs: Crumb[]; children: ReactNode };

function appData(path: string, crumbs: Crumb[], panel: FrameData["panel"]): FrameData {
  return {
    rail: railPlaces(APP_LINKS),
    area: areaOf(path),
    panel,
    current: path,
    banner: <ServerBanner />,
    topBar: { crumbs, createHref: "/projects/new" },
  };
}

/** Each project, one press away, under the menu of home and of projects. */
function openProjects(projects: Project[]): PlaceGroup[] {
  if (projects.length === 0) return [];
  const places = projects.map((project) => ({
    id: project.id,
    label: `${project.short_name} · ${project.name}`,
    icon: "folder" as const,
    href: `/projects/${project.id}`,
  }));
  return [{ name: "Projects", places }];
}

function AreaShell({ path, crumbs, children }: ShellProps) {
  const area = areaOf(path);
  const state = useProjects();
  const projects = state.status === "ready" ? state.value : [];
  const isListed = area === "home" || area === "projects";
  const groups = areaGroups(area, APP_LINKS);
  const title = areaTitle(area);
  const panel = {
    label: title,
    title,
    groups: isListed ? [...groups, ...openProjects(projects)] : groups,
  };
  return <AppFrame data={appData(path, crumbs, panel)}>{children}</AppFrame>;
}

function ProjectShell({ projectId, path, crumbs, children }: ShellProps & { projectId: string }) {
  const state = useProject(projectId);
  // The screen itself says what went wrong. The panel only needs a name.
  const project = state.status === "ready" ? state.value : undefined;
  const title = project?.name ?? "Project";
  const panel = {
    label: title,
    title,
    eyebrow: project && `${project.short_name} · ${KIND_NAMES[project.kind]}`,
    // Until the project is known, both halves may be there.
    groups: projectGroups(
      projectLinks(projectId),
      project?.parts ?? ["research", "engineering"],
      project?.uses_epics ?? true,
    ),
  };
  return <AppFrame data={appData(path, crumbs, panel)}>{children}</AppFrame>;
}
