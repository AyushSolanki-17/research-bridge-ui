"use client";

import { useRouter } from "next/navigation";
import { useProjects, useProjectsByState } from "@/features/projects";
import { StartView } from "@/features/start";
import { useHome } from "../data/queries";
import { HomeView } from "./HomeView";

/** Page: the first page of the app. Shows first start only when there are no active or archived projects. */
export function HomePage() {
  const router = useRouter();
  const projects = useProjects();
  const archived = useProjectsByState("archived");
  const home = useHome();
  const hasNoProjects =
    projects.status === "ready" &&
    projects.value.length === 0 &&
    archived.status === "ready" &&
    archived.value.length === 0;
  if (hasNoProjects) {
    return <StartView onChoose={(kind) => router.push(`/projects/new?kind=${kind}`)} />;
  }
  return <HomeView data={home} />;
}
