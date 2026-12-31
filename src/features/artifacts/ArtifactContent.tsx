import { Section } from "@/components/layout/Page";
import type { Content } from "./artifacts";
import styles from "./artifacts.module.css";

export function ArtifactContent({ name, content }: { name: string; content: Content }) {
  return (
    <Section title="Content" isTitleHidden>
      {content.type === "page" && (
        <>
          <p className={styles.small}>
            This page was made by an agent. It runs in a closed frame: it cannot see your account,
            your other work or the internet.
          </p>
          {/* Never add allow-same-origin: with scripts, the page could then take off its own frame. */}
          <iframe
            className={styles.frame}
            title={name}
            src={content.address}
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
          />
        </>
      )}
      {content.type === "text" && <pre className={styles.text}>{content.text}</pre>}
      {content.type === "none" && <p>{content.reason}</p>}
    </Section>
  );
}

type ComparisonProps = {
  comparison: { version: number; before: string; after: string };
  version: number;
};

/** Two versions as their written text, side by side. Nothing in them is run. */
export function Comparison({ comparison, version }: ComparisonProps) {
  return (
    <Section title="Compare">
      <div className={styles.pair}>
        <div>
          <h3>{`Version ${comparison.version}`}</h3>
          <pre className={styles.text}>{comparison.before}</pre>
        </div>
        <div>
          <h3>{`Version ${version}`}</h3>
          <pre className={styles.text}>{comparison.after}</pre>
        </div>
      </div>
    </Section>
  );
}
