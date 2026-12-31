"use client";

import {
  useChangeProject,
  useDeleteMilestone,
  useFinishMilestone,
  useProject,
  useSaveMilestone,
} from "../data/queries";
import { ProjectView } from "./ProjectView";

/** Page: one project and its milestones. */
export function ProjectPage({ projectId }: { projectId: string }) {
  const project = useProject(projectId);
  const change = useChangeProject(projectId);
  const saveMilestone = useSaveMilestone(projectId);
  const finishMilestone = useFinishMilestone(projectId);
  const deleteMilestone = useDeleteMilestone(projectId);
  return (
    <ProjectView
      data={project}
      onChange={change.mutateAsync}
      onSaveMilestone={(details, id) => saveMilestone.mutateAsync({ id, details })}
      onFinishMilestone={(id, done) => finishMilestone.mutate({ id, done })}
      onDeleteMilestone={(id) => deleteMilestone.mutate(id)}
    />
  );
}
