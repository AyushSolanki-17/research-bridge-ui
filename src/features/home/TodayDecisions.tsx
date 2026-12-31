import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Note } from "@/components/ui/Messages";
import { Section } from "@/components/ui/Page";
import { Row, Rows } from "@/components/ui/Rows";
import { ACTION_WORDS, AREA_WORDS, type DecisionItem } from "./today";
import styles from "./today.module.css";

type DecisionsProps = {
  decisions: DecisionItem[];
  onAnswer: (decisionId: string, optionId: string) => void;
};

/** The first decision in full, and the rest as a short list, in the server's order. */
export function Decisions({ decisions, onAnswer }: DecisionsProps) {
  const [first, ...rest] = decisions;
  if (!first) {
    return (
      <Section title="Waiting for me">
        <Note>Nothing waits for you.</Note>
      </Section>
    );
  }
  return (
    <>
      <First first={first} total={decisions.length} onAnswer={onAnswer} />
      {rest.length > 0 && <Then decisions={rest} />}
    </>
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
          {[AREA_WORDS[first.area], first.waiting].filter(Boolean).join(" · ")}
        </span>
      }
    >
      <h3 className={styles.first}>{first.title}</h3>
      <div className={styles.buttons}>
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
      </div>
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
            title={<Link href={item.href}>{item.title}</Link>}
            detail={item.detail}
            end={
              <>
                <span className={styles.meta}>{AREA_WORDS[item.area]}</span>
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
