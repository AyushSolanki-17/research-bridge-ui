import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Note } from "@/components/feedback/Messages";
import { Form, TextField } from "@/components/forms/Form";
import type { Loaded } from "@/core/api/loaded";
import type { Session, SignInDetails } from "./accounts";
import styles from "./accounts.module.css";
import { SignedOutFrame } from "./SignedOutFrame";
import { CreateAccount, type Provider, Providers, Recover } from "./SignInExtras";

export type SignInMode = "sign_in" | "create" | "recover";

type SignInViewProps = {
  data: Loaded<Session>;
  /** The server's one message for a wrong email or password, or for too many tries. */
  error?: Error | undefined;
  isSaving?: boolean;
  onSignIn: (details: SignInDetails) => void;
  initialMode?: SignInMode;
  /* Each part below is hidden until there is something behind it. */
  onProvider?: ((provider: Provider) => void) | undefined;
  onUniversity?: (() => void) | undefined;
  create?: Omit<Parameters<typeof CreateAccount>[0], "countries"> & { countries?: string[] };
  onRecover?: ((email: string) => void) | undefined;
  isRecoverySent?: boolean;
  /** Set while access cannot be checked. Asks again. */
  onRetryAccess?: (() => void) | undefined;
};

const TITLES: Record<SignInMode, string> = {
  sign_in: "Sign in",
  create: "Create an account",
  recover: "Recover your password",
};

/** Email and password, the other ways in, and what to do without the password. */
export function SignInView({ data, initialMode = "sign_in", ...rest }: SignInViewProps) {
  const [mode, setMode] = useState(initialMode);
  return (
    <SignedOutFrame title={TITLES[mode]} data={data} loadingLabel="Loading…">
      {(session) => <Ways session={session} mode={mode} onMode={setMode} {...rest} />}
    </SignedOutFrame>
  );
}

type WaysProps = Omit<SignInViewProps, "data" | "initialMode"> & {
  session: Session;
  mode: SignInMode;
  onMode: (mode: SignInMode) => void;
};

function Ways({ session, mode, onMode, ...props }: WaysProps) {
  const { create, onRecover, onProvider, onRetryAccess } = props;
  if (session.mode === "personal") {
    return <Note>This app is in personal mode. There is nothing to sign in to.</Note>;
  }
  const back = (
    <Button variant="ghost" className={styles.link} onClick={() => onMode("sign_in")}>
      Back to sign in
    </Button>
  );
  if (mode === "create" && create) {
    return (
      <>
        {onProvider && <Providers onProvider={onProvider} />}
        <CreateAccount {...create} countries={create.countries ?? COUNTRIES} />
        {back}
      </>
    );
  }
  if (mode === "recover" && onRecover) {
    return (
      <>
        <Recover isSent={props.isRecoverySent ?? false} onRecover={onRecover} />
        {back}
      </>
    );
  }
  return (
    <>
      {onRetryAccess && (
        <div className={styles.down} role="alert">
          <strong>We cannot check your access right now, so projects are closed.</strong>
          <span>The sign-in service does not answer. Your work is safe.</span>
          <Button size="small" onClick={onRetryAccess}>
            Try again
          </Button>
        </div>
      )}
      {onProvider && <Providers onProvider={onProvider} />}
      <SignInForm {...props} onForgot={onRecover && (() => onMode("recover"))} />
      {create && (
        <Button variant="ghost" className={styles.link} onClick={() => onMode("create")}>
          Create an account
        </Button>
      )}
    </>
  );
}

const COUNTRIES = ["India", "Germany", "Other"];

type SignInFormProps = Pick<SignInViewProps, "error" | "isSaving" | "onSignIn" | "onUniversity"> & {
  /** Opens the recovery by email. Without it, the owner is asked. */
  onForgot: (() => void) | undefined;
};

function SignInForm({ error, isSaving, onSignIn, onUniversity, onForgot }: SignInFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgotten, setIsForgotten] = useState(false);

  function signIn(event: FormEvent) {
    event.preventDefault();
    onSignIn({ email, password });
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
        {error && <ErrorPanel error={error} />}
        <Button type="submit" variant="primary" className={styles.full} disabled={isSaving}>
          {isSaving ? "Signing in…" : "Sign in"}
        </Button>
      </Form>
      <Button
        variant="ghost"
        className={styles.link}
        aria-expanded={onForgot ? undefined : isForgotten}
        onClick={onForgot ?? (() => setIsForgotten(!isForgotten))}
      >
        Forgot your password?
      </Button>
      {onUniversity && (
        <Button variant="ghost" className={styles.link} onClick={onUniversity}>
          Use my university or company
        </Button>
      )}
      {isForgotten && !onForgot && (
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
