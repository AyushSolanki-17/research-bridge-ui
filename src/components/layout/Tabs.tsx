import { type KeyboardEvent, type ReactNode, useId, useState } from "react";
import { cx } from "@/components/cx";
import styles from "./Tabs.module.css";

export type Tab = { id: string; label: string; count?: number; content: ReactNode };

/** Where an arrow, Home or End key moves from one tab. Other keys give nothing. */
function nextIndex(key: string, index: number, size: number): number | undefined {
  const moves: Record<string, number> = {
    ArrowRight: (index + 1) % size,
    ArrowLeft: (index - 1 + size) % size,
    Home: 0,
    End: size - 1,
  };
  return moves[key];
}

type TabsProps = {
  label: string;
  tabs: Tab[];
  /** Hears which tab was opened. */
  onChoose?: (id: string) => void;
};

/** Parts that nobody needs at the same time, in one place. Arrow keys move between the tabs. */
export function Tabs({ label, tabs, onChoose }: TabsProps) {
  const [chosen, setChosen] = useState(tabs[0]?.id ?? "");
  const base = useId();
  const open = tabs.find((tab) => tab.id === chosen) ?? tabs[0];

  function choose(id: string) {
    setChosen(id);
    onChoose?.(id);
  }

  function move(event: KeyboardEvent, index: number) {
    const tab = tabs[nextIndex(event.key, index, tabs.length) ?? -1];
    if (!tab) return;
    event.preventDefault();
    choose(tab.id);
    document.getElementById(`${base}-${tab.id}`)?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label={label} className={styles.list}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            id={`${base}-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={tab === open}
            aria-controls={`${base}-panel`}
            tabIndex={tab === open ? 0 : -1}
            className={cx(styles.tab, tab === open && styles.chosen)}
            onClick={() => choose(tab.id)}
            onKeyDown={(event) => move(event, index)}
          >
            {tab.label}
            {tab.count !== undefined && <span className={styles.count}> {tab.count}</span>}
          </button>
        ))}
      </div>
      {open && (
        <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-${open.id}`}>
          {open.content}
        </div>
      )}
    </div>
  );
}
