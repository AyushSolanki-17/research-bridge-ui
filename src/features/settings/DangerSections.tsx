import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { Form, TextField } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import type { ProjectSettings } from "./settings";

type ArchiveSectionProps = {
  settings: ProjectSettings;
  onArchive: () => void;
  onUnarchive: () => void;
};

export function ArchiveSection({ settings, onArchive, onUnarchive }: ArchiveSectionProps) {
  const isArchived = settings.state === "archived";
  return (
    <Section title="Archive">
      <p>Hides the project from your lists. You can bring it back at any time.</p>
      <div>
        <Button onClick={isArchived ? onUnarchive : onArchive}>
          {isArchived ? "Bring the project back" : "Archive project"}
        </Button>
      </div>
    </Section>
  );
}

type RestoreSectionProps = {
  onRestore: () => void;
};

export function RestoreSection({ onRestore }: RestoreSectionProps) {
  return (
    <Section title="Restore">
      <p>This project is marked deleted. You can restore it within 30 days.</p>
      <div>
        <Button variant="primary" onClick={onRestore}>
          Restore project
        </Button>
      </div>
    </Section>
  );
}

type DeleteSectionProps = {
  settings: ProjectSettings;
  onDelete: (shortName: string) => void;
};

/** Deleting asks for the short name again, so that it cannot happen by accident. */
export function DeleteSection({ settings, onDelete }: DeleteSectionProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [typed, setTyped] = useState("");
  const matches = typed.toUpperCase() === settings.short_name;

  function close() {
    setIsAsking(false);
    setTyped("");
  }

  function remove(event: FormEvent) {
    event.preventDefault();
    if (!matches) return;
    onDelete(settings.short_name);
    close();
  }

  return (
    <Section title="Delete">
      <p>
        Moves it to Deleted for 30 days. You can recover it until then. After that it is gone for
        good.
      </p>
      <div>
        <Button variant="danger" onClick={() => setIsAsking(true)}>
          Delete project
        </Button>
      </div>
      {isAsking && (
        <Dialog title={`Delete ${settings.name}?`} onClose={close}>
          <Form onSubmit={remove}>
            <TextField
              label={`Type ${settings.short_name} to delete`}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
            />
            <Button type="submit" variant="danger" disabled={!matches}>
              Delete for 30 days
            </Button>
          </Form>
        </Dialog>
      )}
    </Section>
  );
}
