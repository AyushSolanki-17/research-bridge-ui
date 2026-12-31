"use client";

import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { BackupData } from "@/features/accounts/accounts";
import { BackupView } from "@/features/accounts/BackupView";

const LAST = {
  at: "2026-12-19T21:14:00Z",
  size: "1.2 GB",
  path: "~/.research-bridge/backups/2026-12-19.dump",
};

export default function BackupPreview() {
  const view = (value: BackupData) => <BackupView data={{ status: "ready", value }} />;
  return (
    <Variants
      variants={{
        Ready: view({ last_backup: LAST }),
        "No backup yet": view({ last_backup: null }),
        "Not known": view({}),
        "Long text": view({ last_backup: { ...LAST, path: LONG_TEXT } }),
        Loading: <BackupView data={LOADING} />,
        Error: <BackupView data={FAILED} />,
      }}
    />
  );
}
