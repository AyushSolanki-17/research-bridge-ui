/** The form of a ticket: what a person types, and how it becomes what the server saves. */

import { z } from "zod";
import { wrongField } from "@/core/errors/ApiError";
import {
  findByKeys,
  prioritySchema,
  sideSchema,
  type Ticket,
  type TicketDetails,
  type TicketFilter,
} from "./ticket";

export const ticketFormSchema = z.object({
  title: z.string().trim().min(1, "Give the ticket a title.").max(200),
  /** Empty until the person chooses one. */
  side: z
    .enum(["", ...sideSchema.options], "Choose a side.")
    .refine((side): boolean => side !== "", "Choose a side."),
  /** Left out when research is off in the project. */
  reason: z.string().max(5000).optional(),
  /** One check on each line. */
  checks: z.string(),
  description: z.string().max(20000),
  priority: prioritySchema,
  sprint: z.string(),
  /** Ticket numbers, such as "RB-1, RB-2". */
  needs: z.string(),
  parent: z.string(),
});

export type TicketForm = z.infer<typeof ticketFormSchema>;

const EMPTY: TicketForm = {
  title: "",
  side: "",
  checks: "",
  description: "",
  priority: "normal",
  sprint: "",
  needs: "",
  parent: "",
};

/** A new ticket starts with what the board shows, so that it appears there. */
export function newTicketForm(filter: TicketFilter, hasReason: boolean): TicketForm {
  return {
    ...EMPTY,
    side: filter.side ?? "",
    sprint: filter.sprint ?? "",
    ...(hasReason && { reason: "" }),
  };
}

export function formOf(ticket: Ticket, hasReason: boolean): TicketForm {
  return {
    title: ticket.title,
    side: ticket.side,
    checks: ticket.checks.join("\n"),
    description: ticket.description,
    priority: ticket.priority,
    sprint: ticket.sprint?.id ?? "",
    needs: ticket.needs.map((need) => need.key).join(", "),
    parent: ticket.parent?.key ?? "",
    ...(hasReason && { reason: ticket.reason }),
  };
}

/** Whether saving needs the project's tickets, to find the ones that are named. */
export function namesTickets({ needs, parent }: TicketForm): boolean {
  return Boolean(needs.trim() || parent.trim());
}

/** Turns the form into what the server saves. Throws at the field that names an unknown ticket. */
export function detailsOf(form: TicketForm, tickets: Ticket[]): TicketDetails {
  const [parentId, ...otherParents] = findByKeys("parent", form.parent, tickets);
  if (otherParents.length > 0) {
    throw wrongField("parent", "A ticket can be part of only one other ticket.");
  }
  return {
    title: form.title,
    description: form.description.trim(),
    side: form.side || "shared",
    checks: form.checks
      .split("\n")
      .map((check) => check.trim())
      .filter(Boolean),
    priority: form.priority,
    ...(form.reason !== undefined && { reason: form.reason.trim() }),
    needs: findByKeys("needs", form.needs, tickets),
    parent_id: parentId ?? null,
    sprint_id: form.sprint || null,
  };
}
