import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { Note } from "@/components/feedback/Messages";
import { Choice, FieldRow, TextField } from "@/components/forms/Form";
import { FormDialog, SaveForm } from "@/components/forms/SaveForm";
import { useSaveForm } from "@/components/forms/useSaveForm";
import { Section } from "@/components/layout/Page";
import { Deadline } from "../Deadline";
import {
  type Milestone,
  type MilestoneDetails,
  type MilestoneForm,
  milestoneFormSchema,
} from "../data/project";
import styles from "../projects.module.css";

export type MilestoneActions = {
  /** Adds a milestone, or changes the one with this ID. */
  onSaveMilestone: (details: MilestoneDetails, id?: string) => Promise<unknown>;
  onFinishMilestone: (id: string, done: boolean) => void;
  onDeleteMilestone: (id: string) => void;
};

type MilestonesProps = MilestoneActions & { milestones: Milestone[] };

/** The milestones of a project. Each can be finished, changed and deleted. */
export function Milestones(props: MilestonesProps) {
  const { milestones, onSaveMilestone, onFinishMilestone, onDeleteMilestone } = props;
  const [edited, setEdited] = useState<Milestone>();
  const [leaving, setLeaving] = useState<Milestone>();
  return (
    <Section title="Milestones">
      {milestones.length === 0 && <Note>No milestones yet. Add the first step below.</Note>}
      <Rows>
        {milestones.map((milestone) => (
          <MilestoneRow
            key={milestone.id}
            milestone={milestone}
            onFinish={(done) => onFinishMilestone(milestone.id, done)}
            onEdit={() => setEdited(milestone)}
            onDelete={() => setLeaving(milestone)}
          />
        ))}
      </Rows>
      <NewMilestone onSave={onSaveMilestone} />
      {edited && (
        <MilestoneDialog
          milestone={edited}
          onSave={onSaveMilestone}
          onClose={() => setEdited(undefined)}
        />
      )}
      {leaving && (
        <ConfirmDialog
          title={`Delete “${leaving.name}”?`}
          confirm="Delete milestone"
          onConfirm={() => onDeleteMilestone(leaving.id)}
          onClose={() => setLeaving(undefined)}
        >
          This cannot be undone.
        </ConfirmDialog>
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

type OnSave = MilestoneActions["onSaveMilestone"];

function detailsOf({ name, due_on }: MilestoneForm): MilestoneDetails {
  return { name, due_on: due_on || null };
}

function NewMilestone({ onSave }: { onSave: OnSave }) {
  const form = useSaveForm({
    schema: milestoneFormSchema,
    startValues: { name: "", due_on: "" },
    onSave: (values) => onSave(detailsOf(values)),
    isEmptiedAfterSaving: true,
  });
  return (
    <SaveForm
      form={form}
      action="Add milestone"
      errorTitle="We could not add the milestone"
      variant="default"
    >
      <MilestoneFields field={form.field} />
    </SaveForm>
  );
}

type MilestoneDialogProps = { milestone: Milestone; onSave: OnSave; onClose: () => void };

function MilestoneDialog({ milestone, onSave, onClose }: MilestoneDialogProps) {
  const form = useSaveForm({
    schema: milestoneFormSchema,
    startValues: { name: milestone.name, due_on: milestone.due_on ?? "" },
    onSave: async (values) => {
      await onSave(detailsOf(values), milestone.id);
      onClose();
    },
  });
  return (
    <FormDialog
      title="Edit milestone"
      action="Save milestone"
      errorTitle="We could not save the milestone"
      form={form}
      onClose={onClose}
    >
      <MilestoneFields field={form.field} />
    </FormDialog>
  );
}

type FieldOf = ReturnType<typeof useSaveForm<MilestoneForm>>["field"];

function MilestoneFields({ field }: { field: FieldOf }) {
  return (
    <FieldRow>
      <TextField label="Milestone" required maxLength={200} {...field("name")} />
      <TextField label="Due date (optional)" type="date" {...field("due_on")} />
    </FieldRow>
  );
}
