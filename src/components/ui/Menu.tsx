import { type FocusEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import styles from "./Menu.module.css";

export type MenuItem = { label: string; onChoose: () => void };

/** The item that an arrow, Home or End key moves to. Other keys give nothing. */
function nextIndex(key: string, index: number, size: number): number | undefined {
  const moves: Record<string, number> = {
    ArrowDown: (index + 1) % size,
    ArrowUp: (index - 1 + size) % size,
    Home: 0,
    End: size - 1,
  };
  return moves[key];
}

/** A button that opens a short list of actions. Escape closes it and returns to the button. */
export function Menu({ label, items }: { label: string; items: MenuItem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const menuItems = () => [
    ...(list.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
  ];

  useEffect(() => {
    if (isOpen) list.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [isOpen]);

  function close() {
    setIsOpen(false);
    root.current?.querySelector("button")?.focus();
  }

  function move(event: KeyboardEvent) {
    if (event.key === "Escape") {
      close();
      return;
    }
    const all = menuItems();
    const at = all.findIndex((item) => item === document.activeElement);
    const next = nextIndex(event.key, at, all.length);
    if (next === undefined) return;
    event.preventDefault();
    all[next]?.focus();
  }

  function leave(event: FocusEvent) {
    if (!root.current?.contains(event.relatedTarget)) setIsOpen(false);
  }

  return (
    <div ref={root} className={styles.root}>
      <Button
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        onBlur={leave}
      >
        {label}
        <Icon name="chevronDown" />
      </Button>
      {isOpen && (
        <div
          ref={list}
          role="menu"
          aria-label={label}
          className={styles.menu}
          onKeyDown={move}
          onBlur={leave}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={styles.item}
              onClick={() => {
                close();
                item.onChoose();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
