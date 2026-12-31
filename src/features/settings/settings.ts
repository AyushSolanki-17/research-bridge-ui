/** What a person can set for one project, and for themselves. */

import type { ScriptKey } from "@/features/keys/keys";
import type { ProjectKind } from "@/features/projects/data/project";

export type Repository = { id: string; name: string; detail: string };

export type ProjectSettings = {
  name: string;
  short_name: string;
  kind: ProjectKind;
  uses_epics: boolean;
  state: "active" | "archived";
  repositories: Repository[];
  keys: ScriptKey[];
  /** The address that scripts send runs to. */
  server_address: string;
};

export type SettingsDetails = Pick<ProjectSettings, "name" | "short_name" | "kind" | "uses_epics">;

export type Preferences = {
  name: string;
  time_zone: string;
  palette: string;
  mode: "light" | "dark" | "system";
  is_compact: boolean;
  has_less_movement: boolean;
};

export type PreferencesData = { preferences: Preferences; time_zones: string[] };
