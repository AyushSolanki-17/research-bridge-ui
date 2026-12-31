import { useEffect, useRef } from "react";
import type { Ticket } from "../data/ticket";

/** The ID of the link on a card, which takes the focus after a button moved the card. */
export const cardLinkId = (ticketId: string) => `ticket-${ticketId}`;

/**
 * Keeps the keyboard on a card that a button moves. In its new column the card is a new element, so
 * the browser alone would lose the focus. Returns a function that names the card.
 */
export function useKeepFocus(tickets: Ticket[], isMoving: boolean): (ticketId: string) => void {
  const kept = useRef<string>(undefined);

  // biome-ignore lint/correctness/useExhaustiveDependencies: each new list can hold the card as a new element
  useEffect(() => {
    if (!kept.current) return;
    const link = document.getElementById(cardLinkId(kept.current));
    // A card that no longer fits the filter is gone, so the keyboard starts at the top again.
    (link ?? document.querySelector("h1"))?.focus();
    if (!isMoving) kept.current = undefined;
  }, [tickets, isMoving]);

  return (ticketId) => {
    kept.current = ticketId;
  };
}
