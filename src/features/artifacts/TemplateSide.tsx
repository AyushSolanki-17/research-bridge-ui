import type { ReactNode } from "react";
import { Section } from "@/components/layout/Page";
import styles from "./artifacts.module.css";
import type { Template } from "./templates";

export function TemplateSide({ open, agents }: { open: Template | undefined; agents: ReactNode }) {
  return (
    <>
      {open && (
        <Section title={open.name}>
          <pre className={styles.code}>{open.text}</pre>
          {open.kind === "decision_record" && (
            <p className={styles.small}>Based on MADR, a common open format.</p>
          )}
          {open.lives_in && (
            <p className={styles.small}>
              The original is <code>{open.lives_in}</code>.
            </p>
          )}
        </Section>
      )}
      <Section title="Where templates live">
        <p>
          In <code>docs/templates</code> of your repository, so they work without us too.
        </p>
      </Section>
      <Section title="How agents use them">
        <p>
          An agent asks for the template and the guideline before it writes. This works in every
          connected agent.
        </p>
        {agents}
      </Section>
    </>
  );
}
