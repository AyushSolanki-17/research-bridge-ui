import { useState } from "react";
import type { Ticket } from "../data/ticket";
import type { Place } from "./BoardColumn";

/** Follows one card that is being dragged, and moves it where it is dropped. */
export function useDrag(tickets: Ticket[], onDrop: (ticket: Ticket, place: Place) => void) {
  const [dragged, setDragged] = useState<Ticket>();
  const [target, setTarget] = useState<Place>();

  function aim(place: Place) {
    // The pointer reports many times a second. Only a new place needs a new picture.
    const isSame = target?.to === place.to && target.before === place.before;
    if (dragged && !isSame) setTarget(place);
  }

  function end() {
    setDragged(undefined);
    setTarget(undefined);
  }

  function drop() {
    end();
    if (dragged && target && !isAlreadyThere(dragged, target, tickets)) onDrop(dragged, target);
  }

  return { target, start: setDragged, aim, end, drop };
}

/** Whether the card would land where it is now. */
function isAlreadyThere(ticket: Ticket, place: Place, tickets: Ticket[]): boolean {
  if (ticket.state !== place.to) return false;
  const column = tickets.filter((other) => other.state === ticket.state);
  const index = column.findIndex((other) => other.id === ticket.id);
  return place.before === ticket.id || place.before === (column[index + 1]?.id ?? null);
}
