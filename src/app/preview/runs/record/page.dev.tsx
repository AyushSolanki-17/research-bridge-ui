"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { KeyRequest, NewKey } from "@/features/keys/keys";
import { ENDING_KEY, NEW_KEY } from "@/features/keys/samples";
import { type ArrivedRun, RecordRunView } from "@/features/runs/RecordRunView";
import type { RecordData } from "@/features/runs/record";
import { SAMPLE_CHAIN, SAMPLE_IMPORT, SAMPLE_RECORD } from "@/features/runs/samples";

const HERE = "/preview/runs/record";

export default function RecordRunPreview() {
  const [last, setLast] = useState("");
  const [newKey, setNewKey] = useState<NewKey>();
  const [hasPreview, setHasPreview] = useState(false);
  const props = {
    newKey,
    preview: hasPreview ? SAMPLE_IMPORT : undefined,
    cancelHref: HERE,
    changeHref: HERE,
    onImportTracker: (tracker: string) => setLast(`Bring from ${tracker}`),
    addressGuideHref: HERE,
    onMakeKey: (request: KeyRequest) => setNewKey({ ...NEW_KEY, ...request }),
    onRevokeKey: (id: string) => setLast(`Cancel key ${id}`),
    onGetNotebook: (host: string) => setLast(`Notebook for ${host}`),
    onPreviewFile: (file: File) => {
      setLast(`Preview ${file.name}`);
      setHasPreview(true);
    },
    onImport: (file: File, roles: object) =>
      setLast(`Bring in ${file.name} ${JSON.stringify(roles)}`),
  };
  const view = (value: RecordData, arrived?: ArrivedRun) => (
    <RecordRunView {...props} data={{ status: "ready", value }} arrived={arrived} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view({ ...SAMPLE_RECORD, chain: SAMPLE_CHAIN }),
          "No key yet": view({ ...SAMPLE_RECORD, keys: [] }),
          "Key ends soon": view({ ...SAMPLE_RECORD, keys: [ENDING_KEY] }),
          Localhost: view({ ...SAMPLE_RECORD, server_address: "http://localhost:8000" }),
          Arrived: view(SAMPLE_RECORD, { number: 14, href: "/preview/runs/run" }),
          "Long text": view({
            ...SAMPLE_RECORD,
            title: LONG_TEXT,
            card: [{ name: LONG_TEXT, value: LONG_TEXT }],
            server_address: `https://${"long".repeat(30)}.example.org`,
            keys: [{ ...ENDING_KEY, name: LONG_TEXT }],
          }),
          Loading: <RecordRunView {...props} data={LOADING} />,
          Error: <RecordRunView {...props} data={FAILED} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
