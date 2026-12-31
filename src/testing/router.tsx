import { useSyncExternalStore } from "react";

/**
 * Stands in for the Next.js router in tests. It keeps one address, and every screen that reads it
 * is drawn again when it changes.
 */
let address = new URL("http://localhost:3000/");
const listeners = new Set<() => void>();

export function goTo(path: string): void {
  address = new URL(path, address);
  for (const listener of listeners) listener();
}

export function useAddress(): URL {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => address,
  );
}

export const router = { push: goTo, replace: goTo };
