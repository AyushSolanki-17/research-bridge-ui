"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { BackupData } from "@/features/accounts/accounts";
import { BackupView } from "@/features/accounts/BackupView";

const LAST = {
  at: "2026-12-19T21:14:00Z",
  size: "1.2 GB",
  path: "~/.research-bridge/backups/2026-12-19.dump",
};

const BACKUPS = [
  {
    id: "b1",
    at: "2026-12-19T21:14:00Z",
    size: "1.2 GB",
    contains: "Everything",
    newer: "3 tickets and 2 runs",
  },
  { id: "b2", at: "2026-12-05T20:02:00Z", size: "1.1 GB", contains: "Everything" },
];

export default function BackupPreview() {
  const [last, setLast] = useState("");
  const [automatic, setAutomatic] = useState({
    is_weekly: true,
    folder: "~/.research-bridge/backups",
    includes_pdfs: false,
  });
  const view = (value: BackupData) => <BackupView data={{ status: "ready", value }} />;
  return (
    <>
      <Variants
        variants={{
          Ready: (
            <BackupView
              data={{
                status: "ready",
                value: {
                  is_only_on_this_computer: true,
                  last_backup: LAST,
                  backups: BACKUPS,
                  automatic,
                },
              }}
              onBackUp={() => setLast("Back up now")}
              onRestore={(id, saveFirst) => setLast(`Restore ${id}, copy first: ${saveFirst}`)}
              onChangeAutomatic={setAutomatic}
            />
          ),
          "Server today": view({ last_backup: LAST }),
          "No backup yet": view({ last_backup: null }),
          "Not known": view({}),
          "Long text": view({ last_backup: { ...LAST, path: LONG_TEXT } }),
          Loading: <BackupView data={LOADING} />,
          Error: <BackupView data={FAILED} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
