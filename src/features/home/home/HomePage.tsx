"use client";

import { useRouter } from "next/navigation";
import { useProjects } from "@/features/projects";
import { StartView } from "@/features/start";
import { useHome } from "../data/queries";
import { HomeView } from "./HomeView";

/** Page: the first page of the app. Shows first start when there are no projects yet. */
export function HomePage() {
  const router = useRouter();
  const projects = useProjects();
  const home = useHome();
  if (projects.status === "ready" && projects.value.length === 0) {
    return <StartView onChoose={(kind) => router.push(`/projects/new?kind=${kind}`)} />;
  }
  return <HomeView data={home} />;
}
