import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorMessage, Note } from "@/components/feedback/Messages";
import { Choice, FieldRow, Form, TextField } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import { useAction } from "@/core/api/useAction";
import { Deadline } from "../Deadline";
import { addMilestone, changeMilestone, deleteMilestone } from "../data/api";
import type { Milestone, MilestoneDetails, Project } from "../data/project";
import styles from "../projects.module.css";

type MilestonesProps = { project: Project; onChange: (project: Project) => void };

/** The milestones of a project. Each can be finished, changed and deleted. */
export function Milestones({ project, onChange }: MilestonesProps) {
  const [edited, setEdited] = useState<Milestone>();
  const { isBusy, error, run } = useAction();

  const save = (change: () => Promise<Project>) => run(async () => onChange(await change()));

  function remove(milestone: Milestone) {
    const question = `Delete the milestone "${milestone.name}"? This cannot be undone.`;
    if (window.confirm(question)) save(() => deleteMilestone(project.id, milestone.id));
  }

  return (
    <Section title="Milestones">
      {project.milestones.length === 0 && <Note>No milestones yet. Add the first step below.</Note>}
      <Rows>
        {project.milestones.map((milestone) => (
          <MilestoneRow
            key={milestone.id}
            milestone={milestone}
            onFinish={(done) => save(() => changeMilestone(project.id, milestone.id, { done }))}
            onEdit={() => setEdited(milestone)}
            onDelete={() => remove(milestone)}
          />
        ))}
      </Rows>
      {error && !edited && <ErrorMessage error={error} />}
      <MilestoneForm
        // A new milestone empties the form.
        key={project.milestones.length}
        action="Add milestone"
        isBusy={isBusy}
        onSave={(details) => save(() => addMilestone(project.id, details))}
      />
      {edited && (
        <Dialog title="Edit milestone" onClose={() => setEdited(undefined)}>
          <MilestoneForm
            milestone={edited}
            action="Save milestone"
            isBusy={isBusy}
            onSave={async (details) => {
              const change = () => changeMilestone(project.id, edited.id, details);
              if (await save(change)) setEdited(undefined);
            }}
          />
          {error && <ErrorMessage error={error} />}
        </Dialog>
      )}
    </Section>
  );
}

type MilestoneRowProps = {
  milestone: Milestone;
  onFinish: (done: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
};

function MilestoneRow({ milestone, onFinish, onEdit, onDelete }: MilestoneRowProps) {
  const isDone = milestone.done_at !== null;
  return (
    <Row
      title={
        <Choice
          type="checkbox"
          checked={isDone}
          onChange={() => onFinish(!isDone)}
          label={<span className={isDone ? styles.done : undefined}>{milestone.name}</span>}
        />
      }
      end={
        <>
          <Deadline milestone={milestone} />
          <Button size="small" onClick={onEdit} aria-label={`Edit ${milestone.name}`}>
            Edit
          </Button>
          <Button size="small" onClick={onDelete} aria-label={`Delete ${milestone.name}`}>
            Delete
          </Button>
        </>
      }
    />
  );
}

type MilestoneFormProps = {
  milestone?: Milestone;
  action: string;
  isBusy: boolean;
  onSave: (details: MilestoneDetails) => void;
};

function MilestoneForm({ milestone, action, isBusy, onSave }: MilestoneFormProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSave({ name: String(form.get("name")), due_on: String(form.get("due_on")) || null });
  }
  return (
    <Form onSubmit={submit} aria-label={action}>
      <FieldRow>
        <TextField
          label="Milestone"
          name="name"
          required
          maxLength={200}
          defaultValue={milestone?.name}
        />
        <TextField
          label="Due date (optional)"
          name="due_on"
          type="date"
          defaultValue={milestone?.due_on ?? ""}
        />
      </FieldRow>
      <Button type="submit" disabled={isBusy}>
        {action}
      </Button>
    </Form>
  );
}
