/** Zod schemas for epics. */

import { z } from "zod";

export const epicStateSchema = z.enum(["not_started", "in_progress", "done", "stopped"]);

export const epicTicketSchema = z.object({
  id: z.string(),
  key: z.string(),
  title: z.string(),
  state: z.string(),
});

export const sprintGroupSchema = z.object({
  sprint_id: z.string().nullable(),
  sprint_title: z.string(),
  tickets: z.array(epicTicketSchema),
});

export const outcomeItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  state: z.string().nullable(),
});

export const epicSchema = z.object({
  id: z.string(),
  number: z.string(),
  title: z.string(),
  goal: z.string(),
  done_when: z.string(),
  stop_when: z.string(),
  state: epicStateSchema,
  stopped_reason: z.string().nullable(),
  tickets_by_sprint: z.array(sprintGroupSchema),
  outcomes: z.record(z.string(), z.array(outcomeItemSchema)),
  version: z.number(),
});

export type EpicRecord = z.infer<typeof epicSchema>;

export type CreateEpicBody = {
  title: string;
  goal?: string;
  done_when?: string;
  stop_when?: string;
};

export type UpdateEpicBody = {
  title?: string;
  goal?: string;
  done_when?: string;
  stop_when?: string;
  stopped?: boolean;
  stopped_reason?: string | null;
  version?: number;
};
