import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { TextField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import { ReportedByAgent } from "@/components/records/ReportedByAgent";
import { formatMoment } from "@/core/dates";
import styles from "./agents.module.css";
import type { Progress, Seen } from "./task";

export function ToldList({ progress }: { progress: Progress[] }) {
  return (
    <Section title="What the agent told us" actions={<ReportedByAgent />}>
      {progress.length === 0 && <Note>It has not said anything yet.</Note>}
      {progress.length > 0 && (
        <Rows>
          {progress.map((item) => (
            <Row
              key={item.id}
              title={
                <span className={screen.track}>
                  <Icon name="message" size={14} />
                  {item.text}
                </span>
              }
              detail={formatMoment(item.at)}
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}

export function SeenList({ seen }: { seen: Seen[] }) {
  return (
    <Section title="What we can see ourselves">
      {seen.length === 0 && <Note>Nothing has arrived from the repository yet.</Note>}
      {seen.length > 0 && (
        <Rows>
          {seen.map((item) => (
            <Row
              key={item.id}
              title={
                <span className={screen.track}>
                  <Icon name={item.source === "From GitHub" ? "commit" : "listChecks"} size={14} />
                  <Link href={item.href}>{item.title}</Link>
                </span>
              }
              detail={item.detail}
              end={<span className={styles.small}>{item.source}</span>}
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}

export function MessageBox({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState("");

  function send(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  }

  return (
    <Section title="Tell the agent something">
      <form className={styles.message} onSubmit={send}>
        <TextField
          label="Message to the agent"
          placeholder="For example: keep the menu open on a wide screen"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Button type="submit" disabled={!text.trim()}>
          <Icon name="send" size={15} />
          Leave message
        </Button>
      </form>
      <p className={styles.small}>
        It reads this the next time it reports. If its terminal is closed, it will not see it.
      </p>
    </Section>
  );
}
