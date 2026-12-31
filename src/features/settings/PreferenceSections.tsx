import type { ReactNode } from "react";
import { Choice, ChoiceGroup, FieldRow, SelectField, TextField } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import { MODES, PALETTES } from "@/features/appearance/data/theme";
import type { Preferences } from "./settings";
import styles from "./settings.module.css";

type SectionProps = {
  preferences: Preferences;
  onChange: (part: Partial<Preferences>) => void;
};

export function Profile({
  preferences,
  onChange,
  timeZones,
}: SectionProps & {
  timeZones: string[];
}) {
  return (
    <Section title="Profile">
      <FieldRow>
        <TextField
          label="Name"
          required
          value={preferences.name}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <SelectField
          label="Time zone"
          value={preferences.time_zone}
          onChange={(event) => onChange({ time_zone: event.target.value })}
        >
          {timeZones.map((zone) => (
            <option key={zone}>{zone}</option>
          ))}
        </SelectField>
      </FieldRow>
    </Section>
  );
}

export function Looks({ preferences, onChange }: SectionProps) {
  return (
    <Section title="How it looks">
      <ChoiceGroup legend="Colours">
        {PALETTES.map((palette) => (
          <Choice
            key={palette.id}
            type="radio"
            name="palette"
            checked={preferences.palette === palette.id}
            onChange={() => onChange({ palette: palette.id })}
            label={<Swatch palette={palette.id}>{palette.name}</Swatch>}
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
            checked={preferences.mode === mode.id}
            onChange={() => onChange({ mode: mode.id })}
          />
        ))}
      </ChoiceGroup>
      <ChoiceGroup legend="Space">
        <Choice
          type="radio"
          name="space"
          label="Comfortable"
          checked={!preferences.is_compact}
          onChange={() => onChange({ is_compact: false })}
        />
        <Choice
          type="radio"
          name="space"
          label="Compact for boards, tables and lists"
          checked={preferences.is_compact}
          onChange={() => onChange({ is_compact: true })}
        />
      </ChoiceGroup>
      <Choice
        type="checkbox"
        isSwitch
        checked={preferences.has_less_movement}
        onChange={(event) => onChange({ has_less_movement: event.target.checked })}
        label={
          <>
            Reduce movement
            <span className={styles.quiet}>Follows your computer until you change it.</span>
          </>
        }
      />
    </Section>
  );
}

/** The colours of one set, beside its name. */
function Swatch({ palette, children }: { palette: string; children: ReactNode }) {
  return (
    <span className={styles.option}>
      <span className={`pal-${palette} ${styles.swatch}`} aria-hidden="true">
        <span className="navd" />
        <span className={styles.mark} />
      </span>
      {children}
    </span>
  );
}
