import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CopyBox } from "@/components/ui/CopyBox";
import { Form, TextField } from "@/components/ui/Form";
import { ErrorMessage, Note } from "@/components/ui/Messages";
import type { Loaded } from "@/lib/useLoaded";
import type { Session, SignInDetails } from "./accounts";
import styles from "./accounts.module.css";
import { SignedOutFrame } from "./SignedOutFrame";

type SignInViewProps = {
  data: Loaded<Session>;
  /** The server's one message for a wrong email or password, or for too many tries. */
  error?: Error | undefined;
  isSaving?: boolean;
  onSignIn: (details: SignInDetails) => void;
};

/** Email and password, and what to do without the password. */
export function SignInView({ data, ...rest }: SignInViewProps) {
  return (
    <SignedOutFrame title="Sign in" data={data} loadingLabel="Loading…">
      {(session) => <SignIn session={session} {...rest} />}
    </SignedOutFrame>
  );
}

type SignInProps = Omit<SignInViewProps, "data"> & { session: Session };

function SignIn({ session, error, isSaving, onSignIn }: SignInProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgotten, setIsForgotten] = useState(false);

  function signIn(event: FormEvent) {
    event.preventDefault();
    onSignIn({ email, password });
  }

  if (session.mode === "personal") {
    return <Note>This app is in personal mode. There is nothing to sign in to.</Note>;
  }
  return (
    <>
      <Form onSubmit={signIn}>
        <TextField
          label="Email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && <ErrorMessage error={error} />}
        <Button type="submit" variant="primary" className={styles.full} disabled={isSaving}>
          {isSaving ? "Signing in…" : "Sign in"}
        </Button>
      </Form>
      <Button
        variant="ghost"
        className={styles.link}
        aria-expanded={isForgotten}
        onClick={() => setIsForgotten(!isForgotten)}
      >
        Forgot your password?
      </Button>
      {isForgotten && (
        <div className={styles.stack}>
          <p>
            Ask the owner of this server. The app sends no email. The owner runs this command on the
            server and sends you the link that it prints. The link works once, for 30 minutes.
          </p>
          <CopyBox label="Command for the owner" text="make reset-password email=you@example.org" />
        </div>
      )}
    </>
  );
}
