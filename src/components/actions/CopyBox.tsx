import { useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { Button } from "./Button";
import styles from "./CopyBox.module.css";

const ANSWERS = {
  idle: "",
  copied: "Copied.",
  failed: "Could not copy. Select the text and copy it yourself.",
};

/** A command or key shown in full, with a button that copies it. */
export function CopyBox({ label, text }: { label: string; text: string }) {
  const [result, setResult] = useState<keyof typeof ANSWERS>("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      // The browser can forbid the clipboard. The text stays selectable.
      setResult("failed");
    }
  }

  return (
    <div className={styles.box}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        <Button size="small" onClick={copy} aria-label={`Copy: ${label}`}>
          <Icon name="copy" />
          Copy
        </Button>
      </div>
      <pre className={styles.text}>{text}</pre>
      <p role="status" className={styles.result}>
        {ANSWERS[result]}
      </p>
    </div>
  );
}
