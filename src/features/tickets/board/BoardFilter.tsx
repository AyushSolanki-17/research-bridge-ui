import { Choice, SelectField } from "@/components/forms/Form";
import type { Project } from "@/features/projects";
import type { Sprint } from "@/features/sprints";
import { SIDE_NAMES, sideSchema, sidesOf, type TicketFilter } from "../data/ticket";
import styles from "../tickets.module.css";

type BoardFilterProps = {
  project: Project;
  sprints: Sprint[];
  filter: TicketFilter;
  /** Gets the whole new filter. */
  onChoose: (filter: TicketFilter) => void;
};

/** Chooses which tickets are shown. */
export function BoardFilter({ project, sprints, filter, onChoose }: BoardFilterProps) {
  const { side: _side, ...withoutSide } = filter;
  const { sprint: _sprint, ...withoutSprint } = filter;
  const { canStart: _canStart, ...withoutCanStart } = filter;
  return (
    <div className={styles.filter}>
      <SelectField
        label="Side"
        value={filter.side ?? ""}
        onChange={(event) => {
          const side = sideSchema.safeParse(event.target.value).data;
          onChoose({ ...withoutSide, ...(side && { side }) });
        }}
      >
        <option value="">All sides</option>
        {sidesOf(project).map((side) => (
          <option key={side} value={side}>
            {SIDE_NAMES[side]}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Sprint"
        value={filter.sprint ?? ""}
        onChange={({ target: { value: sprint } }) =>
          onChoose({ ...withoutSprint, ...(sprint && { sprint }) })
        }
      >
        <option value="">All sprints</option>
        {sprints.map((sprint) => (
          <option key={sprint.id} value={sprint.id}>
            {sprint.title}
          </option>
        ))}
      </SelectField>
      <Choice
        type="checkbox"
        label="Only what can start now"
        checked={filter.canStart ?? false}
        onChange={(event) =>
          onChoose({ ...withoutCanStart, ...(event.target.checked && { canStart: true }) })
        }
      />
    </div>
  );
}
