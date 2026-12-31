import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { DataTable } from "@/components/data/DataTable";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Form, TextField } from "@/components/forms/Form";
import { PageHeader, Section } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import { formatDayOf, formatMoment } from "@/core/dates";
import type { AccessEntry, PasswordChange, SecurityData, SignedInSession } from "./accounts";
import styles from "./accounts.module.css";

type SecurityViewProps = {
  data: Loaded<SecurityData>;
  passwordError?: Error | undefined;
  isPasswordChanged?: boolean;
  onChangePassword: (change: PasswordChange) => void;
  onSignOutOthers: () => void;
  /* Hidden until there is something behind them. */
  onSignOutSession?: ((id: string) => void) | undefined;
  onManageSecondStep?: (() => void) | undefined;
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

function Security(props: SecurityProps) {
  const { data, onSignOutOthers, onSignOutSession } = props;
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
      <SigningIn {...props} />
      <Section title="Where you are signed in">
        {data.sessions.length === 0 ? (
          <Note>No session is listed.</Note>
        ) : (
          <Rows>
            {data.sessions.map((session) => (
              <SessionRow key={session.id} session={session} onSignOut={onSignOutSession} />
            ))}
          </Rows>
        )}
        <Button disabled={!hasOthers} onClick={onSignOutOthers}>
          Sign out everywhere else
        </Button>
      </Section>
      {data.access_log && <AccessLog entries={data.access_log} />}
    </>
  );
}

type SessionRowProps = {
  session: SignedInSession;
  onSignOut: ((id: string) => void) | undefined;
};

function SessionRow({ session, onSignOut }: SessionRowProps) {
  const signedIn = `Signed in ${formatMoment(session.created_at)}`;
  const facts = [
    session.place,
    session.device && signedIn,
    `Last used ${formatMoment(session.last_seen_at)}`,
    `ends ${formatMoment(session.expires_at)}`,
  ].filter(Boolean);
  return (
    <Row
      title={<span className={styles.wrap}>{session.device ?? signedIn}</span>}
      detail={facts.join(" · ")}
      end={
        session.current ? (
          <Tag tone="solid">This one</Tag>
        ) : (
          onSignOut && (
            <Button
              size="small"
              aria-label={`Sign out ${session.device ?? signedIn}`}
              onClick={() => onSignOut(session.id)}
            >
              Sign out
            </Button>
          )
        )
      }
    />
  );
}

function AccessLog({ entries }: { entries: AccessEntry[] }) {
  return (
    <Section title="Access log">
      {entries.length === 0 ? (
        <Note>Nothing is logged yet.</Note>
      ) : (
        <DataTable
          label="Access log"
          items={entries}
          keyOf={(entry) => entry.id}
          columns={[
            { heading: "When", cell: (entry) => formatMoment(entry.at) },
            { heading: "What", cell: (entry) => entry.what },
            { heading: "From", cell: (entry) => entry.from },
          ]}
        />
      )}
    </Section>
  );
}

/** The password, with its form behind "Change", and the second step. */
function SigningIn(props: SecurityProps) {
  const { data, passwordError, isPasswordChanged, onChangePassword, onManageSecondStep } = props;
  const [isChanging, setIsChanging] = useState(passwordError !== undefined);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");

  function change(event: FormEvent) {
    event.preventDefault();
    onChangePassword({ old: current, new: next });
  }

  return (
    <Section title="Signing in">
      <Rows>
        <Row
          title="Password"
          detail={
            data.password_changed_at
              ? `Changed ${formatDayOf(data.password_changed_at)}`
              : "Used to sign in"
          }
          end={
            <Button
              size="small"
              aria-expanded={isChanging}
              onClick={() => setIsChanging(!isChanging)}
            >
              Change
            </Button>
          }
        />
        {data.second_step && (
          <Row
            title="Second step"
            detail={`${data.second_step.label} · ${data.second_step.is_on ? "On" : "Off"}`}
            end={
              onManageSecondStep && (
                <Button size="small" onClick={onManageSecondStep}>
                  Manage
                </Button>
              )
            }
          />
        )}
      </Rows>
      {isChanging && (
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
          {passwordError && <ErrorPanel error={passwordError} />}
          <Button type="submit">Change password</Button>
        </Form>
      )}
      <p role="status">{isPasswordChanged && "Your password is changed."}</p>
    </Section>
  );
}
