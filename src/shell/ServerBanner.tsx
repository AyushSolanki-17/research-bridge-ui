import { useQueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { isUnreachable } from "@/core/errors/ApiError";
import styles from "./ServerBanner.module.css";

/** Whether something on this screen gets no answer from the server right now. */
function useIsServerOff(): boolean {
  const cache = useQueryClient().getQueryCache();
  const read = () =>
    cache.getAll().some((query) => query.isActive() && isUnreachable(query.state.error));
  return useSyncExternalStore(
    (listener) => cache.subscribe(listener),
    read,
    () => false,
  );
}

/** One bar for the whole app while the server is off. It leaves when the server is back. */
export function ServerBanner() {
  const isOff = useIsServerOff();
  return (
    <div role="status">
      {isOff && (
        <p className={styles.banner}>
          <strong>The Research Bridge server does not answer.</strong> We check again every few
          seconds. You can keep reading what is on this page.
        </p>
      )}
    </div>
  );
}
