import Link from "next/link";
import { Button } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { Tag } from "@/components/data/Tag";
import { Note } from "@/components/feedback/Messages";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import {
  type AgentPlaces,
  ago,
  type Conflict,
  type Connection,
  isActive,
  NEXT_TASK_WORDS,
  type QueueData,
} from "./agents";
import styles from "./agents.module.css";

type QueueSideProps = {
  queue: QueueData;
  places: AgentPlaces;
  now: Date;
  onMakeWait: (conflictId: string) => void;
  onIgnore: (conflictId: string) => void;
};

/** How to hand a task over, who is connected, and tickets that may get in each other's way. */
export function QueueSide({ queue, places, now, onMakeWait, onIgnore }: QueueSideProps) {
  return (
    <>
      <Section title="Hand a task over">
        <CopyBox label="Say this in any connected agent" text={NEXT_TASK_WORDS} />
        <p className={styles.small}>
          It works the same in Claude Code, Antigravity, Codex and Cursor.
        </p>
      </Section>
      <Agents agents={queue.agents} places={places} now={now} />
      {queue.conflicts.map((conflict) => (
        <PossibleConflict
          key={conflict.id}
          conflict={conflict}
          onMakeWait={onMakeWait}
          onIgnore={onIgnore}
        />
      ))}
    </>
  );
}

function Agents({ agents, places, now }: { agents: Connection[]; places: AgentPlaces; now: Date }) {
  return (
    <Section title="Connected agents" actions={<Link href={places.connections}>All</Link>}>
      {agents.length === 0 && <Note>No agent is connected yet.</Note>}
      {agents.length > 0 && (
        <ul className={styles.connected}>
          {agents.map((agent) => (
            <li key={agent.id}>
              <span className={styles.stacked}>
                <b>{agent.agent}</b>
                <small>
                  {agent.last_used_at ? `Used ${ago(agent.last_used_at, now)}` : "Never used"}
                </small>
              </span>
              <AgentState agent={agent} now={now} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function AgentState({ agent, now }: { agent: Connection; now: Date }) {
  if (!isActive(agent, now)) return <span className={styles.small}>Quiet</span>;
  return (
    <Tag tone="blue" icon="circleDot">
      Active
    </Tag>
  );
}

type PossibleConflictProps = {
  conflict: Conflict;
  onMakeWait: (conflictId: string) => void;
  onIgnore: (conflictId: string) => void;
};

function PossibleConflict({ conflict, onMakeWait, onIgnore }: PossibleConflictProps) {
  return (
    <Section title="Possible conflict">
      <p className={styles.long}>
        {conflict.changed_by} changed <code>{conflict.file}</code>, and the text of{" "}
        {conflict.named_by} names the same file.
      </p>
      <ButtonRow>
        <Button size="small" onClick={() => onMakeWait(conflict.id)}>
          Make {conflict.named_by} wait
        </Button>
        <Button size="small" onClick={() => onIgnore(conflict.id)}>
          Ignore
        </Button>
      </ButtonRow>
    </Section>
  );
}
