"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { PreferencesView } from "@/features/settings/PreferencesView";
import { SAMPLE_PREFERENCES } from "@/features/settings/samples";

export default function PreferencesPreview() {
  const [saved, setSaved] = useState("");
  const save = (value: object) => setSaved(JSON.stringify(value));
  const long = {
    ...SAMPLE_PREFERENCES,
    preferences: { ...SAMPLE_PREFERENCES.preferences, name: LONG_TEXT },
  };
  return (
    <>
      <Variants
        variants={{
          Ready: (
            <PreferencesView data={{ status: "ready", value: SAMPLE_PREFERENCES }} onSave={save} />
          ),
          "Long text": <PreferencesView data={{ status: "ready", value: long }} onSave={save} />,
          Loading: <PreferencesView data={LOADING} onSave={save} />,
          Error: <PreferencesView data={FAILED} onSave={save} />,
        }}
      />
      {saved && <Note>Saved: {saved}</Note>}
    </>
  );
}
