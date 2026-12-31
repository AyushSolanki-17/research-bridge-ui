import { useEffect, useSyncExternalStore } from "react";
import { Button } from "@/components/actions/Button";
import { cx } from "@/components/cx";
import styles from "./Notices.module.css";
import { type Notice, useNotices } from "./noticeList";

const LEAVES_AFTER_MS = 5000;

/** Shows the open popups in the corner. */
export function Notices() {
  const list = useNotices();
  const notices = useSyncExternalStore(list.subscribe, list.read, list.read);
  return (
    // Always on the page, because a screen reader only announces what changes inside it.
    <div className={styles.corner} role="status">
      {notices.map((notice) => (
        <NoticeCard key={notice.id} notice={notice} onClose={list.close} />
      ))}
    </div>
  );
}

function NoticeCard({ notice, onClose }: { notice: Notice; onClose: (id: number) => void }) {
  const { id, title, text, isError } = notice;
  useEffect(() => {
    if (isError) return undefined;
    const timer = setTimeout(() => onClose(id), LEAVES_AFTER_MS);
    return () => clearTimeout(timer);
  }, [id, isError, onClose]);

  return (
    <div
      className={cx(styles.notice, isError && styles.error)}
      role={isError ? "alert" : undefined}
    >
      <div>
        <strong>{title}</strong>
        {text && <p>{text}</p>}
      </div>
      <Button size="small" onClick={() => onClose(id)} aria-label={`Close: ${title}`}>
        Close
      </Button>
    </div>
  );
}
