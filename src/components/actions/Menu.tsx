import { type FocusEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { Button } from "./Button";
import styles from "./Menu.module.css";

const MENU_WIDTH = 220;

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

type MenuProps = {
  label: string;
  /** The name read aloud, when the label alone does not say which record it is for. */
  name?: string;
  items: MenuItem[];
};

/** A button that opens a short list of actions. Escape closes it and returns to the button. */
export function Menu({ label, name, items }: MenuProps) {
  // Where the open list stands. It is fixed to the window, so that no scrolling box cuts it off.
  const [place, setPlace] = useState<{ top: number; left: number }>();
  const isOpen = place !== undefined;
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const menuItems = () => [
    ...(list.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
  ];

  useEffect(() => {
    if (!isOpen) return;
    list.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const closeNow = () => setPlace(undefined);
    window.addEventListener("resize", closeNow);
    window.addEventListener("scroll", closeNow, true);
    return () => {
      window.removeEventListener("resize", closeNow);
      window.removeEventListener("scroll", closeNow, true);
    };
  }, [isOpen]);

  function open() {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    const left = Math.max(8, Math.min(box.left, window.innerWidth - MENU_WIDTH - 8));
    setPlace({ top: box.bottom + 4, left });
  }

  function close() {
    setPlace(undefined);
    root.current?.querySelector("button")?.focus();
  }

  function move(event: KeyboardEvent) {
    if (event.key === "Escape") {
      close();
      return;
    }
    const all = menuItems();
    const items: Element[] = all;
    const at = items.indexOf(document.activeElement ?? document.body);
    const next = nextIndex(event.key, at, all.length);
    if (next === undefined) return;
    event.preventDefault();
    all[next]?.focus();
  }

  function leave(event: FocusEvent) {
    if (!root.current?.contains(event.relatedTarget)) setPlace(undefined);
  }

  return (
    <div ref={root} className={styles.root}>
      <Button
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={name}
        onClick={() => (isOpen ? setPlace(undefined) : open())}
        onBlur={leave}
      >
        {label}
        <Icon name="chevronDown" />
      </Button>
      {isOpen && (
        <div
          ref={list}
          role="menu"
          aria-label={name ?? label}
          style={place}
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
