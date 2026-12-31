/** Connecting an agent: its command, what it may do and whether it has called. */

import type { Permission } from "./agents";

export type Setup = {
  agent: "claude-code" | "antigravity" | "codex" | "cursor";
  /** A command for a terminal, when the agent has one. */
  command: string | null;
  /** A settings file to add to, when there is no command. */
  file: string | null;
  /** What goes into the file, or what to do after the command. */
  text: string;
  checked_on: string;
  last_called_at: string | null;
  computer: string | null;
};

export const AGENT_NAMES: Record<Setup["agent"], string> = {
  "claude-code": "Claude Code",
  antigravity: "Antigravity",
  codex: "Codex",
  cursor: "Cursor",
};

export type ProjectChoice = { id: string; label: string };

export type ConnectData = { setups: Setup[]; projects: ProjectChoice[] };

export type Grant = { permissions: Permission[]; projects_id: string };
