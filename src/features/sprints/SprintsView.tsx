"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorMessage, Loading, Note } from "@/components/ui/Messages";
import { PageHeader, Section } from "@/components/ui/Page";
import { Rows } from "@/components/ui/Rows";
import { fetchProject } from "@/features/projects/api";
import { useAction } from "@/lib/useAction";
import { useLoaded } from "@/lib/useLoaded";
import { changeSprint, createSprint, fetchSprints } from "./api";
import { SprintForm } from "./SprintForm";
import { SprintRow } from "./SprintRow";
import { SprintStages } from "./SprintStages";
import type { Sprint, SprintDetails } from "./sprint";

/** Which sprints can start, in stages and as a list. */
export function SprintsView({ projectId }: { projectId: string }) {
  const load = useCallback(
    async (signal?: AbortSignal) => {
      const [project, sprints] = await Promise.all([
        fetchProject(projectId, signal),
        fetchSprints(projectId, signal),
      ]);
      return { project, sprints };
    },
    [projectId],
  );
  const { state, reload } = useLoaded(load);
  const { isBusy, error, run } = useAction();
  const [edited, setEdited] = useState<Sprint | "new">();
  if (state.status === "loading") return <Loading>Loading the sprints…</Loading>;
  if (state.status === "failed") return <ErrorMessage error={state.error} />;
  const { project, sprints } = state.value;

  async function save(send: () => Promise<Sprint>) {
    const isSaved = await run(async () => {
      await send();
    });
    if (isSaved) setEdited(undefined);
    reload();
  }

  const saveDetails = (details: SprintDetails) =>
    save(() =>
      edited && edited !== "new"
        ? changeSprint(edited.id, details)
        : createSprint(project.id, details),
    );

  return (
    <>
      <PageHeader
        title="Sprints"
        crumbs={[
          { label: "Projects", href: "/projects" },
          { label: project.short_name, href: `/projects/${project.id}` },
        ]}
        summary="Sprints in one stage can run at the same time."
        actions={
          <Button variant="primary" onClick={() => setEdited("new")}>
            New sprint
          </Button>
        }
      />
      {error && !edited && <ErrorMessage error={error} />}
      {sprints.length === 0 ? (
        <Note>No sprints yet. Add one, then choose it in the tickets that belong to it.</Note>
      ) : (
        <SprintStages projectId={project.id} sprints={sprints} />
      )}
      <Section title="The same as a list">
        <Rows>
          {sprints.map((sprint) => (
            <SprintRow
              key={sprint.id}
              projectId={project.id}
              sprint={sprint}
              isBusy={isBusy}
              isLast={sprint.order === sprints.length}
              onOrder={(order) => save(() => changeSprint(sprint.id, { order }))}
              onEdit={() => setEdited(sprint)}
            />
          ))}
        </Rows>
      </Section>
      {edited && (
        <Dialog
          title={edited === "new" ? "New sprint" : "Edit sprint"}
          onClose={() => setEdited(undefined)}
        >
          <SprintForm
            sprint={edited === "new" ? undefined : edited}
            isBusy={isBusy}
            onSave={saveDetails}
          />
          {error && <ErrorMessage error={error} />}
        </Dialog>
      )}
    </>
  );
}
