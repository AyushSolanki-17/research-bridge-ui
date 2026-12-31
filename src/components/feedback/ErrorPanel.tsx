import { Button } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { describeError } from "@/core/errors/errorGuide";
import styles from "./ErrorPanel.module.css";

type ErrorPanelProps = {
  error: Error;
  /** What did not work, such as "We could not load the references". */
  title?: string | undefined;
  /** Tries the same thing again. Leave it out in a form, where the save button does that. */
  onRetry?: (() => void) | undefined;
};

/** Says what went wrong where it happened, and what to do. Everything around it keeps working. */
export function ErrorPanel({ error, title, onRetry }: ErrorPanelProps) {
  const words = describeError(error, title);
  return (
    <div role="alert" className={styles.panel}>
      {words.title && <strong>{words.title}</strong>}
      <p>{words.text}</p>
      {onRetry && words.canRetry && (
        <div>
          <Button size="small" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
      {words.requestId && <ErrorDetails requestId={words.requestId} />}
    </div>
  );
}

/** Closed at first, because only the person who looks for the cause needs it. */
export function ErrorDetails({ requestId }: { requestId: string }) {
  return (
    <details>
      <summary>Details</summary>
      <CopyBox label="Request ID" text={requestId} />
    </details>
  );
}
