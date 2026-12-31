import type { ReactNode } from "react";
import { RequestError } from "@/core/api/request";
import styles from "./Messages.module.css";

/** Says what went wrong, with the ID that finds the request in the server's log. */
export function ErrorMessage({ error }: { error: Error }) {
  const requestId = error instanceof RequestError ? error.requestId : "";
  return (
    <div role="alert" className={styles.error}>
      <p>{error.message}</p>
      {requestId && (
        <p>
          Request ID: <code>{requestId}</code>
        </p>
      )}
    </div>
  );
}

export function Loading({ children }: { children: ReactNode }) {
  return (
    <p role="status" className={styles.quiet}>
      {children}
    </p>
  );
}

/** Nothing to show, a limit, or another thing worth knowing. */
export function Note({ children }: { children: ReactNode }) {
  return <p className={styles.quiet}>{children}</p>;
}

export function Warning({ children }: { children: ReactNode }) {
  return <p className={styles.warning}>{children}</p>;
}
