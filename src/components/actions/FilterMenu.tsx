import { Menu } from "./Menu";

type FilterMenuProps = {
  /** What is filtered, such as "State". */
  name: string;
  choices: { value: string; label: string }[];
  chosen: string | undefined;
  onChoose: (value: string | undefined) => void;
};

/** A button that narrows a list to one value, and shows which one. */
export function FilterMenu({ name, choices, chosen, onChoose }: FilterMenuProps) {
  const current = choices.find((choice) => choice.value === chosen);
  return (
    <Menu
      label={current ? `${name}: ${current.label}` : name}
      name={`Filter by ${name.toLowerCase()}${current ? `, now ${current.label}` : ""}`}
      items={[
        { label: "All", onChoose: () => onChoose(undefined) },
        ...choices.map(({ value, label }) => ({ label, onChoose: () => onChoose(value) })),
      ]}
    />
  );
}
