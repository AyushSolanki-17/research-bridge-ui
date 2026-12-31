"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { TextAreaField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import type { DecisionRecord } from "./records";

export type RecordDecisionActions = {
  onAccept: (recordId: string, text: string) => void;
  onSendBack: (recordId: string, comment: string) => void;
  onReplace: (recordId: string) => void;
};

/** What the person has written while deciding, and what the two buttons do with it. */
export function useDecision(record: DecisionRecord, actions: RecordDecisionActions) {
  const [text, setText] = useState(record.text);
  const [comment, setComment] = useState("");
  const [isMissing, setIsMissing] = useState(false);
  return {
    text,
    setText,
    comment,
    isMissing,
    write: (words: string) => {
      setComment(words);
      setIsMissing(false);
    },
    accept: () => actions.onAccept(record.id, text),
    sendBack: () => {
      if (!comment.trim()) return setIsMissing(true);
      actions.onSendBack(record.id, comment.trim());
    },
  };
}

export type Decision = ReturnType<typeof useDecision>;

/** The two answers to a proposed record. */
export function DecisionButtons({ decision }: { decision: Decision }) {
  return (
    <>
      <Button onClick={decision.sendBack}>
        <Icon name="undo" size={15} />
        Send back
      </Button>
      <Button variant="primary" onClick={decision.accept}>
        <Icon name="check" size={15} />
        Accept
      </Button>
    </>
  );
}

type RecordDecisionProps = {
  record: DecisionRecord;
  decision: Decision;
  onReplace: RecordDecisionActions["onReplace"];
};

/** A proposed record waits for the person. An accepted one can only be replaced. */
export function RecordDecision({ record, decision, onReplace }: RecordDecisionProps) {
  if (record.state === "proposed") return <Waiting record={record} decision={decision} />;
  return (
    <Section title={record.state === "replaced" ? "Replaced" : "Accepted"}>
      {record.replaced_by ? (
        <p>
          It no longer counts. Read{" "}
          <Link href={record.replaced_by.href}>{record.replaced_by.label}</Link>.
        </p>
      ) : (
        <>
          <p>It cannot be edited. To change your mind, write a new one that replaces it.</p>
          <Button onClick={() => onReplace(record.id)}>
            <Icon name="repeat" size={15} />
            Replace it
          </Button>
        </>
      )}
    </Section>
  );
}

function Waiting({ record, decision }: Pick<RecordDecisionProps, "record" | "decision">) {
  const [isEditing, setIsEditing] = useState(false);
  const { text, setText, comment, write, isMissing } = decision;
  return (
    <Section title="Your decision" tone="needs">
      <p>You write the final word. Change anything that is not true before you accept.</p>
      {isEditing && (
        <TextAreaField
          label="The text"
          rows={12}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      )}
      {!record.can_write && (
        <CopyBox label="We may not write there, so add this text yourself" text={text} />
      )}
      <TextAreaField
        label="Comment for the agent"
        value={comment}
        onChange={(event) => write(event.target.value)}
      />
      {isMissing && <p role="alert">Write a comment, so the agent knows what to change.</p>}
      <div className={screen.buttons}>
        <Button onClick={() => setIsEditing(!isEditing)}>
          <Icon name="penSquare" size={15} />
          {isEditing ? "Stop editing" : "Edit the text"}
        </Button>
      </div>
      {record.can_write && record.pull_request && (
        <p className={screen.small}>
          Accepting with changed words adds one commit to pull request {record.pull_request.label}.
          It does not merge it.
        </p>
      )}
    </Section>
  );
}
