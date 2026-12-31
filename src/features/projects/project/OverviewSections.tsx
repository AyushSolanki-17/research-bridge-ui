import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import { StateTag } from "@/components/records/StateTag";
import type { AgentSummary, Item, SprintSummary, Waiting } from "../data/overview";
import styles from "../projects.module.css";

/** A short list of records of one kind. */
export function ItemSection({ title, items }: { title: string; items: Item[] }) {
  return (
    <Section title={title}>
      {items.length === 0 && <Note>Nothing here yet.</Note>}
      <Rows>
        {items.map((item) => (
          <Row
            key={item.id}
            title={<Link href={item.href}>{item.title}</Link>}
            detail={item.detail}
            end={item.state && <StateTag {...item.state} />}
          />
        ))}
      </Rows>
    </Section>
  );
}

export function WaitingList({ waiting }: { waiting: Waiting[] }) {
  return (
    <Section title="Waiting for me" tone={waiting.length > 0 ? "needs" : "plain"}>
      {waiting.length === 0 && <Note>Nothing waits for you.</Note>}
      <Rows>
        {waiting.map((entry) => (
          <Row
            key={entry.id}
            title={<Link href={entry.href}>{entry.title}</Link>}
            detail={entry.detail}
            end={
              <>
                <Tag icon={entry.side === "research" ? "flask" : "code"}>
                  {entry.side === "research" ? "Research" : "Engineering"}
                </Tag>
                <ButtonLink size="small" href={entry.href}>
                  {entry.action}
                </ButtonLink>
              </>
            }
          />
        ))}
      </Rows>
    </Section>
  );
}

export function SprintProgress({ sprint }: { sprint: SprintSummary | null }) {
  if (!sprint) {
    return (
      <Section title="Sprint">
        <Note>No sprint is running.</Note>
      </Section>
    );
  }
  const { done, in_review, in_progress, todo } = sprint.counts;
  const words = `${done} done, ${in_review} in review, ${in_progress} in progress, ${todo} to do`;
  const parts = [
    { name: "done", size: done, style: styles.barDone },
    { name: "review", size: in_review, style: styles.review },
    { name: "going", size: in_progress, style: styles.going },
    { name: "todo", size: todo, style: undefined },
  ];
  return (
    <Section
      title={`Sprint: ${sprint.title}`}
      actions={<Link href={sprint.href}>Open sprint</Link>}
    >
      <p className={styles.question}>
        <StateTag kind="sprint" state={sprint.state} />
        <span className={styles.quiet}>{sprint.detail}</span>
      </p>
      <div className={styles.bar} aria-hidden="true">
        {parts.map((part) => (
          <span key={part.name} className={part.style} style={{ flex: part.size }} />
        ))}
      </div>
      <p>{words}</p>
    </Section>
  );
}

const AGENT_TAGS = {
  working: (
    <Tag tone="blue" icon="loader">
      Working
    </Tag>
  ),
  waiting: (
    <Tag tone="waiting" icon="circleQuestion">
      Waiting for me
    </Tag>
  ),
  idle: <Tag>Idle</Tag>,
};

export function AgentList({ agents }: { agents: AgentSummary[] }) {
  return (
    <Section title="Agents">
      {agents.length === 0 && <Note>No agent has worked here yet.</Note>}
      <Rows>
        {agents.map((agent) => (
          <Row
            key={agent.id}
            title={agent.name}
            detail={agent.model}
            end={AGENT_TAGS[agent.state]}
          />
        ))}
      </Rows>
    </Section>
  );
}
