/** Made-up settings for the preview pages. */

import { SAMPLE_KEY } from "@/features/keys/samples";
import type { PreferencesData, ProjectSettings } from "./settings";

export const SAMPLE_SETTINGS: ProjectSettings = {
  name: "Long documents with less memory",
  short_name: "LDM",
  kind: "both",
  uses_epics: true,
  state: "active",
  repositories: [
    { id: "r1", name: "ldm-code", detail: "GitHub · read and write" },
    { id: "r2", name: "ldm-paper", detail: "GitHub · read only" },
  ],
  keys: [SAMPLE_KEY],
  server_address: "http://localhost:8000",
};

export const SAMPLE_PREFERENCES: PreferencesData = {
  preferences: {
    name: "Asha Rao",
    time_zone: "Asia/Kolkata",
    palette: "graphite",
    mode: "system",
    is_compact: false,
    has_less_movement: false,
  },
  time_zones: ["Asia/Kolkata", "Europe/Berlin", "America/New_York"],
};
