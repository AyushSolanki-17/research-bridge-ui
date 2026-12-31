import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Note } from "@/components/feedback/Messages";
import { Form, TextField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import { formatDay, formatMoment } from "@/core/dates";
import {
  dayOf,
  daysFrom,
  KEY_DAYS,
  type KeyRequest,
  keyEnd,
  type NewKey,
  type ScriptKey,
} from "./keys";
import styles from "./keys.module.css";

export type KeySectionProps = {
  keys: ScriptKey[];
  /** The address that a script sends to. */
  serverAddress: string;
  /** A key that was just made. Its secret is shown until the person leaves. */
  newKey?: NewKey | undefined;
  error?: Error | undefined;
  onMakeKey: (request: KeyRequest) => void;
  onRevokeKey: (id: string) => void;
  title?: string;
};

/** The keys of a project: making one in place, showing it once, and cancelling one. */
export function KeySection(props: KeySectionProps) {
  const { keys, serverAddress, newKey, error, onMakeKey, onRevokeKey } = props;
  const [isMaking, setIsMaking] = useState(false);
  const [revoking, setRevoking] = useState<ScriptKey>();
  return (
    <Section title={props.title ?? "Key for scripts"}>
      <Note>A key can only add runs to this project. It cannot read anything.</Note>
      <CopyBox label="Server address" text={serverAddress} />
      {newKey && (
        <div className={styles.new}>
          <CopyBox label={`Your new key: ${newKey.name}`} text={newKey.secret} />
          <p>
            <strong>You cannot see it again.</strong> Copy it now and put it where the script reads
            it.
          </p>
        </div>
      )}
      {keys.length === 0 && !newKey && <Note>There is no key yet.</Note>}
      {keys.length > 0 && (
        <div className={styles.list}>
          <Rows>
            {keys.map((key) => (
              <KeyRow key={key.id} item={key} onRevoke={() => setRevoking(key)} />
            ))}
          </Rows>
        </div>
      )}
      {error && <ErrorPanel error={error} />}
      {isMaking ? (
        <MakeKeyForm
          onMake={(request) => {
            setIsMaking(false);
            onMakeKey(request);
          }}
          onCancel={() => setIsMaking(false)}
        />
      ) : (
        <Button size="small" onClick={() => setIsMaking(true)}>
          <Icon name="plus" />
          Make a key
        </Button>
      )}
      {revoking && (
        <Dialog title={`Cancel the key ${revoking.name}?`} onClose={() => setRevoking(undefined)}>
          <p>Scripts that use it can no longer send runs. This cannot be undone.</p>
          <Button
            variant="danger"
            onClick={() => {
              onRevokeKey(revoking.id);
              setRevoking(undefined);
            }}
          >
            Cancel the key
          </Button>
        </Dialog>
      )}
    </Section>
  );
}

function KeyRow({ item, onRevoke }: { item: ScriptKey; onRevoke: () => void }) {
  const end = keyEnd(item.ends_on, new Date());
  const used = item.last_used_at
    ? `Last used ${formatMoment(item.last_used_at)}${
        item.last_used_from ? ` from ${item.last_used_from}` : ""
      }`
    : "Never used";
  return (
    <Row
      title={item.name}
      detail={`Ends in …${item.last_four} · made by ${item.made_by} · works until ${formatDay(
        item.ends_on,
      )} · ${used}`}
      end={
        <>
          {end === "soon" && (
            <Tag tone="orange" icon="clock">
              Ends soon
            </Tag>
          )}
          {end === "ended" && (
            <Tag tone="red" icon="circleSlash">
              Ended
            </Tag>
          )}
          <Button size="small" aria-label={`Cancel key ${item.name}`} onClick={onRevoke}>
            Cancel key
          </Button>
        </>
      }
    />
  );
}

type MakeKeyFormProps = { onMake: (request: KeyRequest) => void; onCancel: () => void };

function MakeKeyForm({ onMake, onCancel }: MakeKeyFormProps) {
  const [name, setName] = useState("");
  const [endsOn, setEndsOn] = useState(() => daysFrom(new Date(), KEY_DAYS));
  const [problem, setProblem] = useState("");

  function make(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setProblem("Name the key first, such as the computer that uses it.");
    } else if (!endsOn || endsOn < dayOf(new Date())) {
      setProblem("Choose an end date from today on.");
    } else {
      onMake({ name: name.trim(), ends_on: endsOn });
    }
  }

  return (
    <Form onSubmit={make} noValidate>
      <TextField label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <TextField
        label="End date"
        type="date"
        min={dayOf(new Date())}
        value={endsOn}
        onChange={(event) => setEndsOn(event.target.value)}
      />
      {problem && <p role="alert">{problem}</p>}
      <ButtonRow>
        <Button type="submit" variant="primary">
          Make the key
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </ButtonRow>
    </Form>
  );
}
