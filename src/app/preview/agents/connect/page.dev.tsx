"use client";

import { useState } from "react";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { ConnectView } from "@/features/agents/ConnectView";
import type { ConnectData } from "@/features/agents/connect";
import { SAMPLE_CONNECT, SAMPLE_PLACES } from "@/features/agents/samples";

const long: ConnectData = {
  projects: [{ id: "long", label: LONG_TEXT }],
  setups: SAMPLE_CONNECT.setups.map((setup) => ({
    ...setup,
    command: setup.command && `${setup.command}?project=${LONG_TEXT}`,
    text: LONG_TEXT,
    computer: LONG_TEXT,
  })),
};

export default function ConnectPreview() {
  const [token, setToken] = useState("");
  const view = (data: ConnectData) => (
    <ConnectView
      data={{ status: "ready", value: data }}
      places={SAMPLE_PLACES}
      newToken={token}
      onMakeToken={(agent) => setToken(`made-up-token-for-${agent}`)}
    />
  );
  return (
    <Variants
      variants={{
        Ready: view(SAMPLE_CONNECT),
        Empty: view({ projects: [], setups: [] }),
        "Long text": view(long),
        Loading: (
          <ConnectView data={LOADING} places={SAMPLE_PLACES} onMakeToken={() => setToken("")} />
        ),
        Error: (
          <ConnectView data={FAILED} places={SAMPLE_PLACES} onMakeToken={() => setToken("")} />
        ),
      }}
    />
  );
}
