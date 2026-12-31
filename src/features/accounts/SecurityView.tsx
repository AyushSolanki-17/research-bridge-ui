import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Form, TextField } from "@/components/ui/Form";
import { LoadedView } from "@/components/ui/LoadedView";
import { ErrorMessage, Note } from "@/components/ui/Messages";
import { PageHeader, Section } from "@/components/ui/Page";
import { Row, Rows } from "@/components/ui/Rows";
import { Tag } from "@/components/ui/Tag";
import { formatMoment } from "@/lib/dates";
import type { Loaded } from "@/lib/useLoaded";
import type { PasswordChange, SecurityData, SignedInSession } from "./accounts";
import styles from "./accounts.module.css";

type SecurityViewProps = {
  data: Loaded<SecurityData>;
  passwordError?: Error | undefined;
  isPasswordChanged?: boolean;
  onChangePassword: (change: PasswordChange) => void;
  onSignOutOthers: () => void;
};

/** The person's password and the places where they are signed in. */
export function SecurityView({ data, ...rest }: SecurityViewProps) {
  return (
    <>
      <PageHeader title="Security" />
      <LoadedView data={data} label="Loading your sessions…">
        {(value) => <Security data={value} {...rest} />}
      </LoadedView>
    </>
  );
}

type SecurityProps = Omit<SecurityViewProps, "data"> & { data: SecurityData };

function Security({ data, onSignOutOthers, ...password }: SecurityProps) {
  if (data.mode === "personal") {
    return (
      <EmptyState title="There is no sign-in in personal mode">
        Only you use this app, so there is no password and nothing to sign out of.
      </EmptyState>
    );
  }
  const hasOthers = data.sessions.some((session) => !session.current);
  return (
    <>
      <Password {...password} />
      <Section title="Where you are signed in">
        {data.sessions.length === 0 ? (
          <Note>No session is listed.</Note>
        ) : (
          <Rows>
            {data.sessions.map((session) => (
              <SessionRow key={session.id} session={session} />
            ))}
          </Rows>
        )}
        <Button disabled={!hasOthers} onClick={onSignOutOthers}>
          Sign out everywhere else
        </Button>
      </Section>
    </>
  );
}

function SessionRow({ session }: { session: SignedInSession }) {
  return (
    <Row
      title={`Signed in ${formatMoment(session.created_at)}`}
      detail={`Last used ${formatMoment(session.last_seen_at)} · ends ${formatMoment(
        session.expires_at,
      )}`}
      end={session.current && <Tag tone="solid">This one</Tag>}
    />
  );
}

type PasswordProps = Pick<
  SecurityViewProps,
  "passwordError" | "isPasswordChanged" | "onChangePassword"
>;

function Password({ passwordError, isPasswordChanged, onChangePassword }: PasswordProps) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");

  function change(event: FormEvent) {
    event.preventDefault();
    onChangePassword({ old: current, new: next });
  }

  return (
    <Section title="Change your password">
      <Form onSubmit={change} className={styles.narrow}>
        <TextField
          label="Current password"
          type="password"
          autoComplete="current-password"
          required
          value={current}
          onChange={(event) => setCurrent(event.target.value)}
        />
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          required
          hint="At least 12 characters. Every other session is signed out."
          value={next}
          onChange={(event) => setNext(event.target.value)}
        />
        {passwordError && <ErrorMessage error={passwordError} />}
        <p role="status">{isPasswordChanged && "Your password is changed."}</p>
        <Button type="submit">Change password</Button>
      </Form>
    </Section>
  );
}
