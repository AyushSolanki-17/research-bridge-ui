import {
  Choice,
  ChoiceGroup,
  FieldRow,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/Form";
import type { Project } from "@/features/projects/data/project";
import type { Sprint } from "@/features/sprints/data/sprint";
import { fetchTickets } from "./data/api";
import {
  findByKeys,
  PRIORITY_NAMES,
  type Priority,
  SIDE_NAMES,
  type Side,
  sidesOf,
  type Ticket,
  type TicketDetails,
} from "./data/ticket";
import type { TicketDialogProps } from "./TicketDialog";

const PRIORITIES: Priority[] = ["high", "normal", "low"];

export function TicketFields({ project, sprints, ticket, filter }: TicketDialogProps) {
  const key = `${project.short_name}-1`;
  return (
    <>
      <TextField label="Title" name="title" required maxLength={200} defaultValue={ticket?.title} />
      <SideField project={project} chosen={ticket?.side ?? filter?.side} />
      {project.parts.includes("research") && (
        <TextField
          label="Reason (optional)"
          name="reason"
          maxLength={5000}
          defaultValue={ticket?.reason}
        />
      )}
      <TextAreaField
        label="Checks, one on each line"
        name="checks"
        rows={3}
        defaultValue={ticket?.checks.join("\n")}
      />
      <TextAreaField
        label="Description (optional)"
        name="description"
        rows={4}
        maxLength={20000}
        defaultValue={ticket?.description}
      />
      <PlanFields
        sprints={sprints}
        ticket={ticket}
        sprintId={ticket?.sprint?.id ?? filter?.sprint}
      />
      <TextField
        label="Needs these tickets first (optional)"
        name="needs"
        placeholder={`${key}, ${project.short_name}-2`}
        defaultValue={ticket?.needs.map((need) => need.key).join(", ")}
      />
      <TextField
        label="Part of ticket (optional)"
        name="parent"
        placeholder={key}
        defaultValue={ticket?.parent?.key}
      />
    </>
  );
}

function SideField({ project, chosen }: { project: Project; chosen: Side | undefined }) {
  return (
    <ChoiceGroup legend="Side">
      {sidesOf(project).map((side) => (
        <Choice
          key={side}
          type="radio"
          name="side"
          value={side}
          required
          label={SIDE_NAMES[side]}
          defaultChecked={side === chosen}
        />
      ))}
    </ChoiceGroup>
  );
}

type PlanFieldsProps = {
  sprints: Sprint[];
  ticket: Ticket | undefined;
  sprintId: string | undefined;
};

function PlanFields({ sprints, ticket, sprintId }: PlanFieldsProps) {
  return (
    <FieldRow>
      <SelectField label="Priority" name="priority" defaultValue={ticket?.priority ?? "normal"}>
        {PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {PRIORITY_NAMES[priority]}
          </option>
        ))}
      </SelectField>
      <SelectField label="Sprint" name="sprint" defaultValue={sprintId ?? ""}>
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

/** Reads the fields. Throws when a ticket that the person named does not exist. */
export async function readDetails(form: FormData, projectId: string): Promise<TicketDetails> {
  const read = (name: string) => String(form.get(name) ?? "").trim();
  const [needs, parents] = [read("needs"), read("parent")];
  const known = needs || parents ? await fetchTickets(projectId) : [];
  const [parentId, ...otherParents] = findByKeys(parents, known);
  if (otherParents.length > 0) throw new Error("A ticket can be part of only one other ticket.");
  const side = (Object.keys(SIDE_NAMES) as Side[]).find((name) => name === read("side"));
  return {
    title: read("title"),
    description: read("description"),
    side: side ?? "shared",
    checks: read("checks")
      .split("\n")
      .map((check) => check.trim())
      .filter(Boolean),
    priority: PRIORITIES.find((name) => name === read("priority")) ?? "normal",
    ...(form.has("reason") && { reason: read("reason") }),
    needs: findByKeys(needs, known),
    parent_id: parentId ?? null,
    sprint_id: read("sprint") || null,
  };
}
