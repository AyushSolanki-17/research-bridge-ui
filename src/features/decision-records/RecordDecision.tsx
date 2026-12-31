"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CopyBox } from "@/components/ui/CopyBox";
import { TextAreaField } from "@/components/ui/Form";
import { Section } from "@/components/ui/Page";
import screen from "@/components/ui/screen.module.css";
import type { DecisionRecord } from "./records";

export type RecordDecisionActions = {
  onAccept: (recordId: string, text: string) => void;
  onSendBack: (recordId: string, comment: string) => void;
  onReplace: (recordId: string) => void;
};

type RecordDecisionProps = RecordDecisionActions & { record: DecisionRecord };

/** A proposed record waits for the person. An accepted one can only be replaced. */
export function RecordDecision({ record, ...actions }: RecordDecisionProps) {
  if (record.state === "proposed") return <Waiting record={record} {...actions} />;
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
          <Button onClick={() => actions.onReplace(record.id)}>Replace it</Button>
        </>
      )}
    </Section>
  );
}

function Waiting({ record, onAccept, onSendBack }: RecordDecisionProps) {
  const [text, setText] = useState(record.text);
  const [isEditing, setIsEditing] = useState(false);
  const [comment, setComment] = useState("");
  const [isMissing, setIsMissing] = useState(false);

  function sendBack() {
    if (!comment.trim()) return setIsMissing(true);
    onSendBack(record.id, comment.trim());
  }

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
        onChange={(event) => {
          setComment(event.target.value);
          setIsMissing(false);
        }}
      />
      {isMissing && <p role="alert">Write a comment, so the agent knows what to change.</p>}
      <div className={screen.buttons}>
        <Button variant="primary" onClick={() => onAccept(record.id, text)}>
          Accept
        </Button>
        <Button onClick={sendBack}>Send back</Button>
        <Button onClick={() => setIsEditing(!isEditing)}>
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
