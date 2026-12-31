"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { NewKey } from "@/features/keys/keys";
import { NEW_KEY } from "@/features/keys/samples";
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
    onMakeKey: (request: object) => setLast(JSON.stringify(request)),
    onRevokeKey: (id: string) => setLast(`Revoke ${id}`),
    onArchive: () => setLast("Archive"),
    onUnarchive: () => setLast("Bring back"),
    onDelete: (name: string) => setLast(`Delete ${name}`),
  };
  const view = (value: ProjectSettings, newKey?: NewKey) => (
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
          "New key": view(SAMPLE_SETTINGS, NEW_KEY),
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
