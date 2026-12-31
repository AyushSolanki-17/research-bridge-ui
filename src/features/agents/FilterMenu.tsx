import { Menu } from "@/components/ui/Menu";

export type FilterOption = { value: string; label: string };

type FilterMenuProps = {
  /** What is filtered, such as "State". */
  label: string;
  /** The chosen value, or "" for all. */
  value: string;
  options: FilterOption[];
  onChoose: (value: string) => void;
};

/** A small button that narrows a list to one value of one kind. */
export function FilterMenu({ label, value, options, onChoose }: FilterMenuProps) {
  const chosen = options.find((option) => option.value === value);
  const all = [{ value: "", label: `All: ${label.toLowerCase()}` }, ...options];
  return (
    <Menu
      label={chosen ? `${label}: ${chosen.label}` : label}
      items={all.map((option) => ({
        label: option.label,
        onChoose: () => onChoose(option.value),
      }))}
    />
  );
}
