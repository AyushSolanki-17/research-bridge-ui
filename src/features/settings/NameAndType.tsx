import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Choice, ChoiceGroup, FieldRow, Form, TextField } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import { KIND_NAMES, type ProjectKind } from "@/features/projects/data/project";
import type { ProjectSettings, SettingsDetails } from "./settings";
import styles from "./settings.module.css";

const KINDS: ProjectKind[] = ["engineering", "research", "both"];

type NameAndTypeProps = {
  settings: ProjectSettings;
  onSave: (details: SettingsDetails) => void;
};

export function NameAndType({ settings, onSave }: NameAndTypeProps) {
  const [kind, setKind] = useState(settings.kind);
  const [usesEpics, setUsesEpics] = useState(settings.uses_epics);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSave({
      kind,
      uses_epics: usesEpics,
      name: String(form.get("name")),
      short_name: String(form.get("short_name")).toUpperCase(),
    });
  }

  return (
    <Section title="Name and type">
      <Form onSubmit={save}>
        <FieldRow>
          <TextField label="Name" name="name" required defaultValue={settings.name} />
          <TextField
            label="Short name"
            name="short_name"
            required
            pattern="[A-Za-z]{2,5}"
            maxLength={5}
            defaultValue={settings.short_name}
          />
        </FieldRow>
        <ChoiceGroup legend="Type">
          {KINDS.map((option) => (
            <Choice
              key={option}
              type="radio"
              name="kind"
              label={option === "both" ? "Both" : KIND_NAMES[option]}
              checked={kind === option}
              onChange={() => setKind(option)}
            />
          ))}
        </ChoiceGroup>
        <p className={styles.quiet}>
          Changing the type hides screens. It never deletes their data.
        </p>
        <Choice
          type="checkbox"
          isSwitch
          checked={usesEpics}
          onChange={(event) => setUsesEpics(event.target.checked)}
          label={
            <>
              Use epics
              <span className={styles.quiet}>
                Good for work over several sprints. Small projects can leave this off.
              </span>
            </>
          }
        />
        <Button type="submit" variant="primary">
          Save
        </Button>
      </Form>
    </Section>
  );
}
