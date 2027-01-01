"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Section } from "@/components/layout/Page";
import { restoreProject } from "../data/api";
import { useProjects, useProjectsByState } from "../data/queries";
import { ProjectsView } from "./ProjectsView";

/** Page: every active project, plus deleted projects with a Restore action. */
export function ProjectsPage() {
  const projects = useProjects();
  const deleted = useProjectsByState("deleted");
  const queries = useQueryClient();
  const restore = useMutation({
    mutationFn: (projectId: string) => restoreProject(projectId),
    onSuccess: () => {
      void queries.invalidateQueries({ queryKey: ["projects", "list"] });
    },
    meta: { errorTitle: "We could not restore the project" },
  });

  return (
    <>
      <ProjectsView data={projects} />
      {deleted.status === "ready" && deleted.value.length > 0 && (
        <Section title="Deleted projects" count={deleted.value.length}>
          <Rows>
            {deleted.value.map((project) => (
              <Row
                key={project.id}
                title={project.name}
                detail={`${project.short_name} · deleted`}
                end={
                  <Button
                    size="small"
                    disabled={restore.isPending}
                    onClick={() => restore.mutate(project.id)}
                  >
                    Restore
                  </Button>
                }
              />
            ))}
          </Rows>
        </Section>
      )}
    </>
  );
}
