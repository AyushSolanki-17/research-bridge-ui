import { type FormEvent, useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { Choice, TextAreaField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import { type AgentPlaces, ago } from "./agents";
import styles from "./agents.module.css";
import type { QuestionDetail } from "./task";

type AnswerSectionProps = {
  detail: QuestionDetail;
  places: AgentPlaces;
  isAnswered: boolean;
  now: Date;
  onAnswer: (questionId: string, answer: string) => void;
  onTakeBack: (questionId: string) => void;
};

/** A suggested answer, or the person's own words, which win over the choice. */
export function AnswerSection(props: AnswerSectionProps) {
  const { detail, places, isAnswered, now, onAnswer, onTakeBack } = props;
  const [chosen, setChosen] = useState("");
  const [words, setWords] = useState("");
  const answer = words.trim() || (detail.options.find((item) => item.id === chosen)?.label ?? "");
  if (isAnswered) return <Saved detail={detail} now={now} places={places} />;

  function send(event: FormEvent) {
    event.preventDefault();
    if (answer) onAnswer(detail.question.id, answer);
  }

  return (
    <Section title="My answer" tone="needs">
      <form className={styles.answer} onSubmit={send}>
        {detail.options.map((option) => (
          <Choice
            key={option.id}
            type="radio"
            name="answer"
            checked={chosen === option.id}
            onChange={() => setChosen(option.id)}
            label={
              <span className={styles.stacked}>
                <b>{option.label}</b>
                <small>{option.detail}</small>
              </span>
            }
          />
        ))}
        <TextAreaField
          label="Or say something else"
          rows={2}
          placeholder="Your words go to the agent as you write them"
          value={words}
          onChange={(event) => setWords(event.target.value)}
        />
        <ButtonRow>
          <Button type="submit" variant="primary" disabled={!answer}>
            <Icon name="send" size={15} />
            Send answer
          </Button>
          <ButtonLink href={places.activity}>Open what it did</ButtonLink>
          <Button onClick={() => onTakeBack(detail.question.id)}>
            <Icon name="undo" size={15} />
            Take the task back
          </Button>
        </ButtonRow>
      </form>
    </Section>
  );
}

function Saved({ detail, places, now }: Pick<AnswerSectionProps, "detail" | "places" | "now">) {
  const seen = detail.last_seen_at ? ` It was last seen ${ago(detail.last_seen_at, now)}.` : "";
  return (
    <div role="status" className={`${styles.note} ${styles.good} ${styles.banner}`}>
      <div>
        <b>Answer saved</b>
        <span>
          {`${detail.agent} reads it when it next checks in.${seen} If its terminal is closed, open it and say “Continue ${detail.ticket_key}”.`}
        </span>
        <ButtonLink href={places.queue} size="small">
          Back to the queue
        </ButtonLink>
      </div>
    </div>
  );
}
