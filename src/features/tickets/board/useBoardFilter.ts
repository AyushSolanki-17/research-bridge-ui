import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { sideSchema, type TicketFilter } from "../data/ticket";

/** Keeps the filter in the address, so that a filtered board can be kept and shared as a link. */
export function useBoardFilter(): [TicketFilter, (filter: TicketFilter) => void] {
  const address = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const text = address.toString();
  const filter = useMemo(() => readFilter(new URLSearchParams(text)), [text]);

  function choose({ side, sprint, canStart }: TicketFilter) {
    const chosen = new URLSearchParams(text);
    const values = { side, sprint, can_start: canStart ? "true" : undefined };
    for (const [name, value] of Object.entries(values)) {
      if (value) chosen.set(name, value);
      else chosen.delete(name);
    }
    router.replace(`${path}?${chosen}`, { scroll: false });
  }

  return [filter, choose];
}

/** Ignores what it does not know, because anyone can write an address. */
function readFilter(address: URLSearchParams): TicketFilter {
  const side = sideSchema.safeParse(address.get("side")).data;
  const sprint = address.get("sprint");
  return {
    ...(side && { side }),
    ...(sprint && { sprint }),
    ...(address.get("can_start") === "true" && { canStart: true }),
  };
}
