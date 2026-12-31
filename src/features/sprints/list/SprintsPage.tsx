"use client";

import { joinLoaded } from "@/core/api/loaded";
import { useProject } from "@/features/projects";
import { useOrderSprint, useSaveSprint, useSprints } from "../data/queries";
import { SprintsView } from "./SprintsView";

/** Page: the sprints of one project. */
export function SprintsPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const sprints = useSprints(projectId);
  const save = useSaveSprint(projectId);
  const order = useOrderSprint(projectId);
  return (
    <SprintsView
      data={joinLoaded({ project, sprints })}
      isBusy={order.isPending}
      onSave={(details, id) => save.mutateAsync({ id, details })}
      onOrder={(id, place) => order.mutate({ id, order: place })}
    />
  );
}
