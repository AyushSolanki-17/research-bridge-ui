import Link from "next/link";
import { Button, ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import {
  ACTION_WORDS,
  AREA_ICONS,
  AREA_WORDS,
  type Area,
  type DecisionItem,
  KIND_ICONS,
} from "../data/today";
import styles from "./today.module.css";

/** An answer that was just given, which can still be taken back. */
export type Answered = { words: string; onUndo: () => void };

type DecisionsProps = {
  decisions: DecisionItem[];
  onAnswer: (decisionId: string, optionId: string) => void;
  answered?: Answered | undefined;
};

/** The first decision in full, and the rest as a short list, in the server's order. */
export function Decisions({ decisions, onAnswer, answered }: DecisionsProps) {
  const [first, ...rest] = decisions;
  return (
    <>
      {answered && <Saved {...answered} />}
      {first ? (
        <First first={first} total={decisions.length} onAnswer={onAnswer} />
      ) : (
        <Section title="Waiting for me">
          <Note>Nothing waits for you.</Note>
        </Section>
      )}
      {rest.length > 0 && <Then decisions={rest} />}
    </>
  );
}

function Saved({ words, onUndo }: Answered) {
  return (
    <div role="status" className={styles.saved}>
      <Icon name="circleCheck" />
      <p>{words}</p>
      <Button size="small" onClick={onUndo}>
        <Icon name="undo" size={14} />
        Undo
      </Button>
    </div>
  );
}

type FirstProps = { first: DecisionItem; total: number; onAnswer: DecisionsProps["onAnswer"] };

function First({ first, total, onAnswer }: FirstProps) {
  return (
    <Section
      title={`First, 1 of ${total}`}
      tone="needs"
      actions={
        <span className={styles.meta}>
          <Track area={first.area} />
          {first.waiting && <span>{first.waiting}</span>}
        </span>
      }
    >
      <h3 className={styles.first}>{first.title}</h3>
      <ButtonRow>
        {first.options.map((option, index) => (
          <Button
            key={option.id}
            variant={index === 0 ? "primary" : "default"}
            onClick={() => onAnswer(first.id, option.id)}
          >
            {option.label}
          </Button>
        ))}
        <ButtonLink href={first.href} variant={first.options.length > 0 ? "ghost" : "primary"}>
          {first.options.length > 0 ? "See what it tried" : ACTION_WORDS[first.kind]}
        </ButtonLink>
      </ButtonRow>
      <p className={styles.meta}>{first.detail}</p>
    </Section>
  );
}

function Then({ decisions }: { decisions: DecisionItem[] }) {
  return (
    <Section title="Then" actions={<span className={styles.meta}>{decisions.length} more</span>}>
      <Rows>
        {decisions.map((item) => (
          <Row
            key={item.id}
            title={
              <span className={styles.kindRow}>
                <Icon name={KIND_ICONS[item.kind]} size={15} />
                <Link href={item.href}>{item.title}</Link>
              </span>
            }
            detail={item.detail}
            end={
              <>
                <Track area={item.area} />
                <ButtonLink
                  href={item.href}
                  size="small"
                  aria-label={`${ACTION_WORDS[item.kind]}: ${item.title}`}
                >
                  {ACTION_WORDS[item.kind]}
                </ButtonLink>
              </>
            }
          />
        ))}
      </Rows>
    </Section>
  );
}

function Track({ area }: { area: Area }) {
  return (
    <span className={styles.track}>
      <Icon name={AREA_ICONS[area]} size={13} />
      {AREA_WORDS[area]}
    </span>
  );
}
