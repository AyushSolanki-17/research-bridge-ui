"use client";

import { type FormEvent, useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Form } from "@/components/ui/Form";
import { ErrorMessage, Loading } from "@/components/ui/Messages";
import { PageHeader } from "@/components/ui/Page";
import { Tag } from "@/components/ui/Tag";
import { useAction } from "@/lib/useAction";
import { useLoaded } from "@/lib/useLoaded";
import { changeProject, fetchProject } from "./api";
import { Milestones } from "./Milestones";
import { ProjectFields, readProjectFields } from "./ProjectFields";
import { ProjectTiles } from "./ProjectTiles";
import { KIND_NAMES, type Project } from "./project";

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
