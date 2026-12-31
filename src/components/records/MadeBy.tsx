import { Icon } from "@/components/icons/Icon";
import styles from "./MadeBy.module.css";

/** Who or what made something: a person, an agent with its model, a script, or AI. */
export type Maker =
  | { by: "person"; name: string }
  | { by: "agent"; name: string; model: string }
  | { by: "script"; name: string }
  | { by: "ai"; model: string };

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

const WORDS = {
  agent: (maker: { name: string; model: string }) => `Agent ${maker.name} · ${maker.model}`,
  script: (maker: { name: string }) => `Script ${maker.name}`,
  ai: (maker: { model: string }) => `Made by AI · ${maker.model}`,
};

const ICONS = { agent: "agent", script: "code", ai: "sparkles" } as const;

function describe(maker: Exclude<Maker, { by: "person" }>): string {
  if (maker.by === "agent") return WORDS.agent(maker);
  if (maker.by === "script") return WORDS.script(maker);
  return WORDS.ai(maker);
}

export function MadeBy({ maker }: { maker: Maker }) {
  return (
    <span className={styles.maker}>
      {maker.by === "person" ? (
        <>
          <span className={styles.avatar} aria-hidden="true">
            {initialsOf(maker.name)}
          </span>
          {maker.name}
        </>
      ) : (
        <>
          <Icon name={ICONS[maker.by]} />
          {describe(maker)}
        </>
      )}
    </span>
  );
}
