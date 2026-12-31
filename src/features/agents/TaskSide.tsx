import Link from "next/link";
import { KeyFacts } from "@/components/data/Rows";
import { Section } from "@/components/layout/Page";
import { usageFacts } from "@/core/usage";
import type { AgentPlaces } from "./agents";
import styles from "./agents.module.css";
import type { TaskDetail } from "./task";

/** What the agent was given, what taking it back does, and what it used. */
export function TaskSide({ detail, places }: { detail: TaskDetail; places: AgentPlaces }) {
  const { task, attachments } = detail;
  return (
    <>
      <Section title="What it was given">
        <KeyFacts
          facts={[
            { name: "Goal", value: detail.goal },
            { name: "Done when", value: detail.done_when },
            { name: "Repository", value: detail.repository ?? "None" },
            { name: "Ticket", value: <Link href={detail.ticket_href}>{task.ticket.key}</Link> },
            { name: "Attached", value: `${attachments.length} attached` },
            { name: "Rules", value: detail.rules.join(". ") || "None" },
          ]}
        />
        {attachments.length > 0 && (
          <ul aria-label="Attached" className={styles.links}>
            {attachments.map((item) => (
              <li key={item.id}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        )}
        <Link href={places.activity}>Show all it can read</Link>
      </Section>
      <Section title="If you take it back">
        <p>The task returns to the queue and later reports from this try are refused.</p>
        <p className={styles.small}>
          It does not stop the program. Press Esc in its terminal for that.
        </p>
      </Section>
      <Section title="Use so far">
        <KeyFacts facts={usageFacts(detail.usage)} />
      </Section>
    </>
  );
}
