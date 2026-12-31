"use client";

import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/useLoaded";
import { Looks, Profile } from "./PreferenceSections";
import type { Preferences, PreferencesData } from "./settings";

type PreferencesViewProps = {
  data: Loaded<PreferencesData>;
  onSave: (preferences: Preferences) => void;
};

/** A person's name and time zone, and how the app looks for them. */
export function PreferencesView({ data, onSave }: PreferencesViewProps) {
  const formId = useId();
  return (
    <>
      <PageHeader
        title="Profile and preferences"
        actions={
          data.status === "ready" && (
            <Button type="submit" form={formId} variant="primary">
              Save
            </Button>
          )
        }
      />
      <LoadedView data={data} label="Loading your preferences…">
        {(value) => <PreferencesForm id={formId} data={value} onSave={onSave} />}
      </LoadedView>
    </>
  );
}

type PreferencesFormProps = {
  id: string;
  data: PreferencesData;
  onSave: (preferences: Preferences) => void;
};

function PreferencesForm({ id, data, onSave }: PreferencesFormProps) {
  const [preferences, setPreferences] = useState(data.preferences);
  const change = (part: Partial<Preferences>) => setPreferences({ ...preferences, ...part });

  function save(event: FormEvent) {
    event.preventDefault();
    onSave(preferences);
  }

  return (
    <form id={id} onSubmit={save}>
      <Profile preferences={preferences} timeZones={data.time_zones} onChange={change} />
      <Looks preferences={preferences} onChange={change} />
    </form>
  );
}
