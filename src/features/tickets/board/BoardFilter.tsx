import { Choice, SelectField } from "@/components/forms/Form";
import type { Project } from "@/features/projects/data/project";
import type { Sprint } from "@/features/sprints/data/sprint";
import type { TicketFilter } from "../data/api";
import { SIDE_NAMES, sidesOf } from "../data/ticket";
import styles from "../tickets.module.css";

type BoardFilterProps = {
  project: Project;
  sprints: Sprint[];
  filter: TicketFilter;
  onChoose: (name: string, value: string) => void;
};

/** Chooses which tickets are shown. */
export function BoardFilter({ project, sprints, filter, onChoose }: BoardFilterProps) {
  return (
    <div className={styles.filter}>
      <SelectField
        label="Side"
        value={filter.side ?? ""}
        onChange={(event) => onChoose("side", event.target.value)}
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
        onChange={(event) => onChoose("sprint", event.target.value)}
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
        onChange={(event) => onChoose("can_start", event.target.checked ? "true" : "")}
      />
    </div>
  );
}

/** Reads the filter from the address, so that it can be kept as a link. */
export function readFilter(address: URLSearchParams): TicketFilter {
  const side = address.get("side");
  const sprint = address.get("sprint");
  return {
    ...((side === "research" || side === "engineering" || side === "shared") && { side }),
    ...(sprint && { sprint }),
    ...(address.get("can_start") === "true" && { canStart: true }),
  };
}
