import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Note } from "@/components/feedback/Messages";
import { Choice, Form, SelectField, TextField } from "@/components/forms/Form";
import type { NewAccount } from "./accounts";
import styles from "./accounts.module.css";

export const PROVIDERS = ["Google", "GitHub", "ORCID"] as const;
export type Provider = (typeof PROVIDERS)[number];

export function Providers({ onProvider }: { onProvider: (provider: Provider) => void }) {
  return (
    <>
      <div className={styles.stack}>
        {PROVIDERS.map((provider) => (
          <Button key={provider} className={styles.full} onClick={() => onProvider(provider)}>
            Continue with {provider}
          </Button>
        ))}
      </div>
      <p className={styles.muted}>or use your email</p>
    </>
  );
}

type CreateAccountProps = {
  countries: string[];
  termsHref: string;
  privacyHref: string;
  onCreate: (account: NewAccount) => void;
};

export function CreateAccount({ countries, termsHref, privacyHref, onCreate }: CreateAccountProps) {
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState(countries[0] ?? "");
  const [isAdult, setIsAdult] = useState(false);
  const [hasAccepted, setHasAccepted] = useState(false);

  function create(event: FormEvent) {
    event.preventDefault();
    onCreate({ email, country });
  }

  return (
    <Form onSubmit={create}>
      <TextField
        label="Email"
        type="email"
        autoComplete="username"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <SelectField
        label="Country"
        value={country}
        onChange={(event) => setCountry(event.target.value)}
      >
        {countries.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </SelectField>
      <p className={styles.muted}>
        Copyright law differs by country. It decides which papers AI may read for you.
      </p>
      <Choice
        type="checkbox"
        label="I am 18 or older"
        required
        checked={isAdult}
        onChange={() => setIsAdult(!isAdult)}
      />
      <Choice
        type="checkbox"
        label="I accept the terms and privacy page"
        required
        checked={hasAccepted}
        onChange={() => setHasAccepted(!hasAccepted)}
      />
      <p className={styles.muted}>
        Read the <a href={termsHref}>terms</a> and the <a href={privacyHref}>privacy page</a>.
      </p>
      <Button type="submit" variant="primary" className={styles.full}>
        Create account
      </Button>
    </Form>
  );
}

type RecoverProps = { isSent: boolean; onRecover: (email: string) => void };

export function Recover({ isSent, onRecover }: RecoverProps) {
  const [email, setEmail] = useState("");

  function send(event: FormEvent) {
    event.preventDefault();
    onRecover(email);
  }

  return (
    <>
      <p className={styles.muted}>We send a link that works for 30 minutes.</p>
      <Form onSubmit={send}>
        <TextField
          label="Email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Button type="submit" variant="primary">
          Send the link
        </Button>
      </Form>
      <div role="status">
        {isSent && (
          <Note>Check your email. If an account uses that address, a link is on its way.</Note>
        )}
      </div>
    </>
  );
}
