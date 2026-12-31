"use client";

import { useEffect, useState } from "react";
import { Note, Warning } from "@/components/feedback/Messages";
import { Choice, ChoiceGroup } from "@/components/forms/Form";
import { PageHeader, Section } from "@/components/layout/Page";
import styles from "./appearance.module.css";
import { DEFAULT_THEME, loadTheme, MODES, PALETTES, saveTheme, type Theme } from "./data/theme";

/** Chooses the colours of the app. */
export function AppearanceView() {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [isKept, setIsKept] = useState(true);
  // The server does not know the saved choice, so it is read after the first picture.
  useEffect(() => setTheme(loadTheme()), []);

  function choose(change: Partial<Theme>) {
    const next = { ...theme, ...change };
    setTheme(next);
    setIsKept(saveTheme(next));
  }

  return (
    <>
      <PageHeader title="Appearance" summary="A change shows at once." />
      {!isKept && (
        <Warning>This browser does not allow saving. The choice lasts until you reload.</Warning>
      )}
      <Section title="Colours">
        <ChoiceGroup legend="Colour set">
          {PALETTES.map((palette) => (
            <Choice
              key={palette.id}
              type="radio"
              name="palette"
              checked={theme.palette === palette.id}
              onChange={() => choose({ palette: palette.id })}
              label={
                <span className={styles.option}>
                  <span className={`pal-${palette.id} ${styles.swatch}`} aria-hidden="true">
                    <span className="navd" />
                    <span className={styles.mark} />
                  </span>
                  {palette.name}
                </span>
              }
            />
          ))}
        </ChoiceGroup>
        <ChoiceGroup legend="Light or dark">
          {MODES.map((mode) => (
            <Choice
              key={mode.id}
              type="radio"
              name="mode"
              label={mode.name}
              checked={theme.mode === mode.id}
              onChange={() => choose({ mode: mode.id })}
            />
          ))}
        </ChoiceGroup>
        <Note>The choice is kept in this browser.</Note>
      </Section>
    </>
  );
}
