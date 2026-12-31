import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { KeyFacts } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { TextAreaField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import { usageFacts } from "@/core/usage";
import { checksHeadline, type Decision, type ReviewData, type ReviewPlaces } from "./reviews";
import styles from "./reviews.module.css";

type DecisionPanelProps = {
  review: ReviewData;
  places: ReviewPlaces;
  onReview: (decision: Decision) => void;
};

export function DecisionPanel({ review, places, onReview }: DecisionPanelProps) {
  return (
    <>
      <YourDecision review={review} onReview={onReview} />
      {review.suggestion && (
        <Section title={`${review.attempt.agent} suggests a decision record`}>
          <p>“{review.suggestion.title}”</p>
          <Link href={review.suggestion.href}>Read it</Link>
        </Section>
      )}
      <Also review={review} places={places} />
    </>
  );
}

/** What is wrong, in words, beside the two buttons. */
function Warnings({ review }: { review: ReviewData }) {
  const checks = checksHeadline(review.attempt.checks);
  const isClean = checks.isClean && review.warnings.length === 0;
  return (
    <div className={`${styles.note} ${isClean ? styles.good : styles.bad}`}>
      <Icon name={isClean ? "circleCheck" : "warning"} size={16} />
      <div>
        <b>{checks.text}</b>
        {review.warnings.map((warning) => (
          <p key={warning.id}>
            {warning.text} {warning.href && <Link href={warning.href}>See it</Link>}
          </p>
        ))}
      </div>
    </div>
  );
}

function YourDecision({ review, onReview }: Omit<DecisionPanelProps, "places">) {
  const [comment, setComment] = useState("");
  const [isMissing, setIsMissing] = useState(false);
  const isClean = checksHeadline(review.attempt.checks).isClean && review.warnings.length === 0;
  const decide = (decision: Decision["decision"]) =>
    onReview({ decision, comment: comment.trim(), version: review.version });

  function sendBack(event: FormEvent) {
    event.preventDefault();
    if (!comment.trim()) {
      setIsMissing(true);
      return;
    }
    decide("send_back");
  }

  return (
    <Section title="Your decision" tone="needs">
      <Warnings review={review} />
      <form className={styles.form} onSubmit={sendBack} noValidate>
        <TextAreaField
          label="Comment for the agent"
          rows={4}
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            setIsMissing(false);
          }}
        />
        {isMissing && <p role="alert">Write a comment, so that the agent knows what to change.</p>}
        <ButtonRow>
          <Button type="submit">
            <Icon name="undo" size={15} />
            Send back
          </Button>
          <Button variant={isClean ? "primary" : "default"} onClick={() => decide("approve")}>
            <Icon name="check" size={15} />
            {isClean ? "Approve" : "Approve anyway"}
          </Button>
        </ButtonRow>
      </form>
      <p className={styles.small}>Approving marks the ticket Done. Only a person can do this.</p>
    </Section>
  );
}

const DOCS = {
  updated: ["Updated", "green"],
  not_updated: ["Not updated", "orange"],
  not_needed: ["Not needed", "plain"],
} as const;

function Also({ review, places }: Pick<DecisionPanelProps, "review" | "places">) {
  const [word, tone] = DOCS[review.docs];
  const earlier = review.earlier_attempts;
  return (
    <Section title="Also">
      <KeyFacts
        facts={[
          { name: "Docs", value: <Tag tone={tone}>{word}</Tag> },
          ...usageFacts(review.attempt.usage),
          {
            name: "Work record",
            value: (
              <Link href={places.record}>
                {earlier === 0
                  ? "First try"
                  : `${earlier} earlier ${earlier === 1 ? "try" : "tries"}`}
              </Link>
            ),
          },
        ]}
      />
    </Section>
  );
}
