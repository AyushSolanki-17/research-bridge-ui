import Link from "next/link";
import { ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import { type AgentPlaces, ago, type Task } from "./agents";
import styles from "./agents.module.css";

type WaitingForMeProps = { tasks: Task[]; places: AgentPlaces; now: Date };

/** The questions of the agents. It comes first, because work stands still until it is answered. */
export function WaitingForMe({ tasks, places, now }: WaitingForMeProps) {
  const questions = tasks.flatMap((task) => task.questions.map((question) => ({ task, question })));
  return (
    <Section title="Waiting for me" tone="needs">
      {questions.length === 0 && <Note>Nothing waits for you.</Note>}
      {questions.length > 0 && (
        <Rows>
          {questions.map(({ task, question }, index) => (
            <Row
              key={question.id}
              title={
                <span className={styles.asked}>
                  <Icon name={question.is_permission ? "shieldCheck" : "chatQuestion"} size={18} />
                  <Link href={places.task(task.id)}>{question.text}</Link>
                </span>
              }
              detail={`${task.ticket.key} · ${task.agent ?? "An agent"} asked ${ago(question.asked_at, now)}`}
              end={
                <ButtonLink
                  href={places.task(task.id)}
                  size="small"
                  variant={index === 0 ? "primary" : "default"}
                  aria-label={`Answer ${task.ticket.key}`}
                >
                  Answer
                </ButtonLink>
              }
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}
