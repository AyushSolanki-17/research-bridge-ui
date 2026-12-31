"use client";

import { type FormEvent, useCallback, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Tag } from "@/components/data/Tag";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorMessage, Loading } from "@/components/feedback/Messages";
import { Form } from "@/components/forms/Form";
import { PageHeader } from "@/components/layout/Page";
import { useAction } from "@/core/api/useAction";
import { useLoaded } from "@/core/api/useLoaded";
import { changeProject, fetchProject } from "../data/api";
import { KIND_NAMES, type Project } from "../data/project";
import { ProjectFields, readProjectFields } from "../ProjectFields";
import { Milestones } from "./Milestones";
import { ProjectTiles } from "./ProjectTiles";

/** One project: its goal, what it is for, and its milestones. */
export function ProjectView({ projectId }: { projectId: string }) {
  const load = useCallback((signal: AbortSignal) => fetchProject(projectId, signal), [projectId]);
  const { state, replace } = useLoaded(load);
  const [isEditing, setIsEditing] = useState(false);
  if (state.status === "loading") return <Loading>Loading the project…</Loading>;
  if (state.status === "failed") return <ErrorMessage error={state.error} />;
  const project = state.value;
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
      <Milestones project={project} onChange={replace} />
      {isEditing && (
        <Dialog title="Edit project" onClose={() => setIsEditing(false)}>
          <ProjectForm project={project} onChange={replace} onSaved={() => setIsEditing(false)} />
        </Dialog>
      )}
    </>
  );
}

type ProjectFormProps = {
  project: Project;
  onChange: (project: Project) => void;
  onSaved: () => void;
};

function ProjectForm({ project, onChange, onSaved }: ProjectFormProps) {
  const { isBusy, error, run } = useAction();

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = readProjectFields(new FormData(event.currentTarget));
    const isSaved = await run(async () => onChange(await changeProject(project.id, details)));
    if (isSaved) onSaved();
  }

  return (
    <Form onSubmit={save}>
      <ProjectFields project={project} />
      {error && <ErrorMessage error={error} />}
      <Button type="submit" variant="primary" disabled={isBusy}>
        Save project
      </Button>
    </Form>
  );
}
