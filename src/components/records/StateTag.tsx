import { Tag } from "@/components/data/Tag";
import { type Look, STATE_LOOKS, type StateKind } from "./states";

/** A kind of thing with one of its states, so that a wrong pair does not compile. */
export type StateOf = {
  [Kind in StateKind]: { kind: Kind; state: keyof (typeof STATE_LOOKS)[Kind] & string };
}[StateKind];

/** The state of a thing, the same everywhere. `label` says more, such as what it waits for. */
export function StateTag({ kind, state, label }: StateOf & { label?: string }) {
  const looks: Record<string, Look> = STATE_LOOKS[kind];
  const look = looks[state];
  if (!look) return <Tag tone="uncertain">{label ?? "Not known"}</Tag>;
  const [word, icon, tone = "plain"] = look;
  return (
    <Tag tone={tone} icon={icon}>
      {label ?? word}
    </Tag>
  );
}
