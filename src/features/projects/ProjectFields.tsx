import { Note } from "@/components/feedback/Messages";
import { Choice, ChoiceGroup, TextAreaField, TextField } from "@/components/forms/Form";
import { KIND_NAMES, type ProjectDetails, type ProjectKind } from "./data/project";

const KINDS: ProjectKind[] = ["both", "engineering", "research"];

/** The fields that a new and an existing project share. */
export function ProjectFields({ project }: { project?: ProjectDetails }) {
  return (
    <>
      <TextField label="Name" name="name" required maxLength={200} defaultValue={project?.name} />
      <TextAreaField
        label="Goal"
        name="goal"
        required
        maxLength={5000}
        rows={3}
        defaultValue={project?.goal}
      />
      <ChoiceGroup legend="What it is for">
        {KINDS.map((kind) => (
          <Choice
            key={kind}
            type="radio"
            name="kind"
            value={kind}
            label={KIND_NAMES[kind]}
            defaultChecked={kind === (project?.kind ?? "both")}
          />
        ))}
      </ChoiceGroup>
      <Note>You can change this later. A part you turn off is hidden and kept.</Note>
    </>
  );
}

/** Reads the fields above from their form. */
export function readProjectFields(form: FormData): ProjectDetails {
  const kind = KINDS.find((known) => known === form.get("kind")) ?? "both";
  return { name: String(form.get("name")), goal: String(form.get("goal")), kind };
}
