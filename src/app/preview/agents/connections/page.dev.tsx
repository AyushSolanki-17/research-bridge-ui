"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { type ConnectionsData, ConnectionsView } from "@/features/agents/ConnectionsView";
import { SAMPLE_CONNECTED, SAMPLE_PLACES } from "@/features/agents/samples";

const long: ConnectionsData = {
  used_today: [{ agent: LONG_TEXT, calls: 3 }],
  connections: SAMPLE_CONNECTED.connections.map((item) => ({
    ...item,
    agent: LONG_TEXT,
    computer: LONG_TEXT,
  })),
};

export default function ConnectionsPreview() {
  const [done, setDone] = useState("");
  const actions = {
    onAllow: (id: string, permission: string, isAllowed: boolean) =>
      setDone(`${id}: ${permission} ${isAllowed ? "allowed" : "not allowed"}`),
    onDisconnect: (id: string) => setDone(`Disconnected: ${id}`),
    onNewToken: (id: string) => setDone(`New token: ${id}`),
  };
  const view = (data: ConnectionsData) => (
    <ConnectionsView data={{ status: "ready", value: data }} places={SAMPLE_PLACES} {...actions} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_CONNECTED),
          Empty: view({ connections: [], used_today: [] }),
          "Long text": view(long),
          Loading: <ConnectionsView data={LOADING} places={SAMPLE_PLACES} {...actions} />,
          Error: <ConnectionsView data={FAILED} places={SAMPLE_PLACES} {...actions} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
