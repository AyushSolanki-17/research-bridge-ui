/** The home page as the server sends it. */

import { z } from "zod";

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
  const address = `/projects/${project.id}`;
  return ticket_id ? `${address}/tickets/${ticket_id}` : address;
}
