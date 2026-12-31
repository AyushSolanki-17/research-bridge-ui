import { type ReactNode, useId, useLayoutEffect, useRef } from "react";
import { Button } from "@/components/actions/Button";
import styles from "./Dialog.module.css";

type DialogProps = { title: string; onClose: () => void; children: ReactNode };

/**
 * A window above the page. The browser moves the focus into it, keeps it there, closes it with
 * Escape, and gives the focus back to the button that opened it.
 */
export function Dialog({ title, onClose, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const shown = dialog.current;
    shown?.showModal();
    return () => shown?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
      {/* Last, because the browser moves the focus to the first control. */}
      <Button variant="ghost" className={styles.close} onClick={onClose}>
        Close
      </Button>
    </dialog>
  );
}
