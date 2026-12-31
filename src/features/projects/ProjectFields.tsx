import type { UseFormRegisterReturn } from "react-hook-form";
import { Note } from "@/components/feedback/Messages";
import { Choice, ChoiceGroup, TextAreaField, TextField } from "@/components/forms/Form";
import { KIND_NAMES, type ProjectKind } from "./data/project";

const KINDS: ProjectKind[] = ["both", "engineering", "research"];

type Field = UseFormRegisterReturn & { error: string | undefined };
type ProjectFieldsProps = { field: (name: "name" | "goal" | "kind") => Field };

/** The fields that a new and an existing project share. */
export function ProjectFields({ field }: ProjectFieldsProps) {
  const { error, ...kindField } = field("kind");
  return (
    <>
      <TextField label="Name" required maxLength={200} {...field("name")} />
      <TextAreaField label="Goal" required maxLength={5000} rows={3} {...field("goal")} />
      <ChoiceGroup legend="What it is for" error={error}>
        {KINDS.map((kind) => (
          <Choice key={kind} type="radio" value={kind} label={KIND_NAMES[kind]} {...kindField} />
        ))}
      </ChoiceGroup>
      <Note>You can change this later. A part you turn off is hidden and kept.</Note>
    </>
  );
}
