import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { Rows } from "@/components/data/Rows";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { PageHeader, Section } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import type { Project } from "@/features/projects";
import type { Sprint, SprintDetails } from "../data/sprint";
import { SprintDialog } from "./SprintDialog";
import { SprintRow } from "./SprintRow";
import { SprintStages } from "./SprintStages";

type SprintsActions = {
  isBusy: boolean;
  /** Adds a sprint, or changes the one with this ID. */
  onSave: (details: SprintDetails, id?: string) => Promise<unknown>;
  onOrder: (id: string, order: number) => void;
};

type ProjectSprints = { project: Project; sprints: Sprint[] };

/** View: which sprints can start, in stages and as a list. */
export function SprintsView({
  data,
  ...actions
}: SprintsActions & { data: Loaded<ProjectSprints> }) {
  return (
    <LoadedView
      data={data}
      label="Loading the sprints…"
      errorTitle="We could not load the sprints"
      wayOut={{ label: "Open your projects", href: "/projects" }}
    >
      {(value) => <ReadySprints {...value} {...actions} />}
    </LoadedView>
  );
}

function ReadySprints({
  project,
  sprints,
  isBusy,
  onSave,
  onOrder,
}: ProjectSprints & SprintsActions) {
  const [edited, setEdited] = useState<Sprint | "new">();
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
              onOrder={(order) => onOrder(sprint.id, order)}
              onEdit={() => setEdited(sprint)}
            />
          ))}
        </Rows>
      </Section>
      {edited && (
        <SprintDialog
          sprint={edited === "new" ? undefined : edited}
          onSave={onSave}
          onClose={() => setEdited(undefined)}
        />
      )}
    </>
  );
}
