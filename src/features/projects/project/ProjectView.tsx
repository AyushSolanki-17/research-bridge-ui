import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { Tag } from "@/components/data/Tag";
import { LoadedView } from "@/components/feedback/LoadedView";
import { FormDialog } from "@/components/forms/SaveForm";
import { useSaveForm } from "@/components/forms/useSaveForm";
import { PageHeader } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import { KIND_NAMES, type Project, type ProjectDetails, projectFormSchema } from "../data/project";
import { ProjectFields } from "../ProjectFields";
import { type MilestoneActions, Milestones } from "./Milestones";
import { ProjectTiles } from "./ProjectTiles";

type ProjectActions = MilestoneActions & {
  onChange: (details: ProjectDetails) => Promise<unknown>;
};

/** View: one project, with its goal, what it is for, and its milestones. */
export function ProjectView({ data, ...actions }: ProjectActions & { data: Loaded<Project> }) {
  return (
    <LoadedView
      data={data}
      label="Loading the project…"
      errorTitle="We could not load the project"
      wayOut={{ label: "Open your projects", href: "/projects" }}
    >
      {(project) => <ReadyProject project={project} {...actions} />}
    </LoadedView>
  );
}

function ReadyProject({
  project,
  onChange,
  ...milestoneActions
}: ProjectActions & { project: Project }) {
  const [isEditing, setIsEditing] = useState(false);
  return (
    <>
      <PageHeader
        title={project.name}
        crumbs={[{ label: "Projects", href: "/projects" }, { label: project.short_name }]}
        meta={<Tag tone="solid">{KIND_NAMES[project.kind]}</Tag>}
        summary={project.goal}
        actions={<Button onClick={() => setIsEditing(true)}>Edit project</Button>}
      />
      <ProjectTiles project={project} />
      <Milestones milestones={project.milestones} {...milestoneActions} />
      {isEditing && (
        <ProjectDialog project={project} onChange={onChange} onClose={() => setIsEditing(false)} />
      )}
    </>
  );
}

type ProjectDialogProps = {
  project: Project;
  onChange: ProjectActions["onChange"];
  onClose: () => void;
};

function ProjectDialog({ project, onChange, onClose }: ProjectDialogProps) {
  const { name, goal, kind } = project;
  const form = useSaveForm({
    schema: projectFormSchema,
    startValues: { name, goal, kind },
    onSave: async (details) => {
      await onChange(details);
      onClose();
    },
  });
  return (
    <FormDialog
      title="Edit project"
      action="Save project"
      errorTitle="We could not save the project"
      form={form}
      onClose={onClose}
    >
      <ProjectFields field={form.field} />
    </FormDialog>
  );
}
