import type { UseFormRegisterReturn } from "react-hook-form";
import {
  Choice,
  ChoiceGroup,
  FieldRow,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/Form";
import type { Project } from "@/features/projects";
import type { Sprint } from "@/features/sprints";
import { PRIORITY_NAMES, prioritySchema, SIDE_NAMES, sidesOf } from "./data/ticket";
import type { TicketForm } from "./data/ticketForm";

type TicketFieldsProps = {
  project: Project;
  sprints: Sprint[];
  field: (name: keyof TicketForm) => UseFormRegisterReturn & { error: string | undefined };
};

export function TicketFields({ project, sprints, field }: TicketFieldsProps) {
  const key = `${project.short_name}-1`;
  return (
    <>
      <TextField label="Title" required maxLength={200} {...field("title")} />
      <SideField project={project} field={field} />
      {project.parts.includes("research") && (
        <TextField label="Reason (optional)" maxLength={5000} {...field("reason")} />
      )}
      <TextAreaField label="Checks, one on each line" rows={3} {...field("checks")} />
      <TextAreaField
        label="Description (optional)"
        rows={4}
        maxLength={20000}
        {...field("description")}
      />
      <PlanFields sprints={sprints} field={field} />
      <TextField
        label="Needs these tickets first (optional)"
        placeholder={`${key}, ${project.short_name}-2`}
        {...field("needs")}
      />
      <TextField label="Part of ticket (optional)" placeholder={key} {...field("parent")} />
    </>
  );
}

function SideField({ project, field }: Pick<TicketFieldsProps, "project" | "field">) {
  const { error, ...side } = field("side");
  return (
    <ChoiceGroup legend="Side" error={error}>
      {sidesOf(project).map((name) => (
        <Choice key={name} type="radio" value={name} label={SIDE_NAMES[name]} {...side} />
      ))}
    </ChoiceGroup>
  );
}

function PlanFields({ sprints, field }: Pick<TicketFieldsProps, "sprints" | "field">) {
  return (
    <FieldRow>
      <SelectField label="Priority" {...field("priority")}>
        {prioritySchema.options.map((priority) => (
          <option key={priority} value={priority}>
            {PRIORITY_NAMES[priority]}
          </option>
        ))}
      </SelectField>
      <SelectField label="Sprint" {...field("sprint")}>
        <option value="">No sprint</option>
        {sprints.map((sprint) => (
          <option key={sprint.id} value={sprint.id}>
            {sprint.title}
          </option>
        ))}
      </SelectField>
    </FieldRow>
  );
}
