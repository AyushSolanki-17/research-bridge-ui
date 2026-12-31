import { type FormEvent, useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Note } from "@/components/feedback/Messages";
import { Form, TextField } from "@/components/forms/Form";
import type { Loaded } from "@/core/api/loaded";
import type { Session, SetupDetails } from "./accounts";
import styles from "./accounts.module.css";
import { SignedOutFrame } from "./SignedOutFrame";

type SetupViewProps = {
  data: Loaded<Session>;
  error?: Error | undefined;
  isSaving?: boolean;
  signInHref: string;
  onSetup: (details: SetupDetails) => void;
};

/** The first start of a shared server: the code from its terminal makes the owner. */
export function SetupView({ data, ...rest }: SetupViewProps) {
  return (
    <SignedOutFrame title="Set up the server" data={data} loadingLabel="Loading…">
      {(session) => <Setup session={session} {...rest} />}
    </SignedOutFrame>
  );
}

type SetupProps = Omit<SetupViewProps, "data"> & { session: Session };

function Setup({ session, error, isSaving, signInHref, onSetup }: SetupProps) {
  const [details, setDetails] = useState<SetupDetails>({
    setup_code: "",
    name: "",
    email: "",
    password: "",
  });

  function field(name: keyof SetupDetails) {
    return {
      name,
      value: details[name],
      required: true,
      onChange: (event: { target: { value: string } }) =>
        setDetails({ ...details, [name]: event.target.value }),
    };
  }

  function setUp(event: FormEvent) {
    event.preventDefault();
    onSetup(details);
  }

  if (!session.needs_setup) {
    return (
      <>
        <Note>This server is already set up.</Note>
        <ButtonLink href={signInHref} variant="primary">
          Sign in
        </ButtonLink>
      </>
    );
  }
  return (
    <Form onSubmit={setUp}>
      <p className={styles.muted}>
        The server printed a setup code in its terminal when it started.
      </p>
      <TextField label="Setup code" autoComplete="off" {...field("setup_code")} />
      <TextField label="Name" autoComplete="name" {...field("name")} />
      <TextField label="Email" type="email" autoComplete="username" {...field("email")} />
      <TextField
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 12 characters."
        {...field("password")}
      />
      {error && <ErrorPanel error={error} />}
      <Button type="submit" variant="primary" className={styles.full} disabled={isSaving}>
        {isSaving ? "Creating…" : "Create the owner account"}
      </Button>
    </Form>
  );
}
