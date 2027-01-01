/** The home page as the server sends it. */

import { z } from "zod";
import { recordAddress } from "@/core/recordAddress";

const itemSchema = z.object({
  /** More kinds will come. Show `text`, never the kind. */
  kind: z.string(),
  project: z.object({ id: z.string(), short_name: z.string(), name: z.string() }),
  title: z.string(),
  text: z.string(),
  date: z.string(),
  /** Without one, the item opens its project. */
  ticket_id: z.string().nullable(),
});

export const homeSchema = z.object({
  needs_decision: z.array(itemSchema),
  blocked: z.array(itemSchema),
  due: z.array(itemSchema),
  recent: z.array(itemSchema),
});

export type HomeItem = z.infer<typeof itemSchema>;
export type Home = z.infer<typeof homeSchema>;

export function itemAddress({ project, ticket_id }: HomeItem): string {
  return ticket_id ? recordAddress(project.id, "ticket", ticket_id) : `/projects/${project.id}`;
}
