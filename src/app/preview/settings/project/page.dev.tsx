"use client";

import { useState } from "react";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { Note } from "@/components/ui/Messages";
import { ProjectSettingsView } from "@/features/settings/ProjectSettingsView";
import { SAMPLE_SETTINGS } from "@/features/settings/samples";
import type { ProjectSettings } from "@/features/settings/settings";

const LONG: ProjectSettings = {
  ...SAMPLE_SETTINGS,
  name: LONG_TEXT,
  repositories: [{ id: "r", name: LONG_TEXT, detail: LONG_TEXT }],
};

export default function ProjectSettingsPreview() {
  const [last, setLast] = useState("");
  const actions = {
    onSave: (details: object) => setLast(JSON.stringify(details)),
    onConnect: () => setLast("Connect"),
    onDisconnect: (id: string) => setLast(`Disconnect ${id}`),
    onMakeKey: () => setLast("Make a key"),
    onRevokeKey: (id: string) => setLast(`Revoke ${id}`),
    onArchive: () => setLast("Archive"),
    onUnarchive: () => setLast("Bring back"),
    onDelete: (name: string) => setLast(`Delete ${name}`),
  };
  const view = (value: ProjectSettings, newKey?: string) => (
    <ProjectSettingsView
      data={{ status: "ready", value }}
      {...(newKey && { newKey })}
      {...actions}
    />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_SETTINGS),
          "New key": view(SAMPLE_SETTINGS, "rb_example_key_not_real"),
          Empty: view({ ...SAMPLE_SETTINGS, repositories: [], keys: [] }),
          Archived: view({ ...SAMPLE_SETTINGS, state: "archived" }),
          "Long text": view(LONG),
          Loading: <ProjectSettingsView data={LOADING} {...actions} />,
          Error: <ProjectSettingsView data={FAILED} {...actions} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
