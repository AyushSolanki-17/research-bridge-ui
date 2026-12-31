import type { ReactNode } from "react";
import { Button } from "@/components/actions/Button";
import styles from "../layout/screen.module.css";
import { Dialog } from "./Dialog";

type ConfirmDialogProps = {
  /** The question, such as "Delete the milestone?". */
  title: string;
  /** What will be lost, and whether it can come back. */
  children: ReactNode;
  /** The action in words, never "OK". */
  confirm: string;
  onConfirm: () => void;
  onClose: () => void;
};

/** Asks before something is deleted. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const { title, children, confirm, onConfirm, onClose } = props;
  return (
    <Dialog title={title} onClose={onClose}>
      <p>{children}</p>
      <div className={styles.buttons}>
        <Button
          variant="danger"
          onClick={() => {
            onClose();
            onConfirm();
          }}
        >
          {confirm}
        </Button>
      </div>
    </Dialog>
  );
}
