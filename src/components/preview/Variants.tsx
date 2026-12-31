import { usePathname } from "next/navigation";
import { type ReactNode, useContext, useEffect, useState } from "react";
import { Button } from "@/components/actions/Button";
import { FrameContext } from "@/components/layout/frameContext";
import styles from "./Preview.module.css";
import { previewFrame } from "./previewFrame";

/** A screen with its states: choose one, and light or dark. */
export function Variants({ variants }: { variants: Record<string, ReactNode> }) {
  const names = Object.keys(variants);
  const [chosen, setChosen] = useState(names[0] ?? "");
  const [isDark, setIsDark] = useState(false);
  // Screens get their data in the browser, so dates are written as the person sees them.
  const [isShown, setIsShown] = useState(false);
  useEffect(() => setIsShown(true), []);
  // The frame around the screen is the one the design draws there.
  const frame = useContext(FrameContext);
  const screen = usePathname()?.replace("/preview/", "") ?? "";
  useEffect(() => {
    frame?.setOverride(previewFrame(screen, isDark));
    return () => frame?.setOverride(null);
  }, [frame, screen, isDark]);
  return (
    <div className={`${isDark ? "dark" : "light"} ${styles.screen}`}>
      <div role="toolbar" aria-label="Preview" className={styles.toolbar}>
        {names.map((name) => (
          <Button
            key={name}
            size="small"
            variant={name === chosen ? "primary" : "default"}
            aria-pressed={name === chosen}
            onClick={() => setChosen(name)}
          >
            {name}
          </Button>
        ))}
        <Button size="small" aria-pressed={isDark} onClick={() => setIsDark(!isDark)}>
          Dark
        </Button>
      </div>
      {isShown && <div key={chosen}>{variants[chosen]}</div>}
    </div>
  );
}
