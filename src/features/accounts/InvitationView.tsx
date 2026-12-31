import { type FormEvent, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Form, TextField } from "@/components/ui/Form";
import { ErrorMessage } from "@/components/ui/Messages";
import { KeyFacts } from "@/components/ui/Rows";
import { formatMoment } from "@/lib/dates";
import type { Loaded } from "@/lib/useLoaded";
import { type OpenInvitation, ROLE_MEANS, ROLE_WORDS, type SignInDetails } from "./accounts";
import styles from "./accounts.module.css";
import { SignedOutFrame } from "./SignedOutFrame";

type InvitationViewProps = {
  data: Loaded<OpenInvitation>;
  error?: Error | undefined;
  isSaving?: boolean;
  signInHref: string;
  onAccept: (details: SignInDetails) => void;
};

/** What an invitation link opens: who invites, the role, and a new password. */
export function InvitationView({ data, ...rest }: InvitationViewProps) {
  return (
    <SignedOutFrame title="Invitation" data={data} loadingLabel="Opening the invitation…">
      {(invitation) => <Invitation invitation={invitation} {...rest} />}
    </SignedOutFrame>
  );
}

const DEAD_LINKS = {
  used: [
    "This link has already been used.",
    "An invitation works once. If it was you, sign in. If not, ask the owner for a new link.",
  ],
  expired: ["This invitation has ended.", "A link works for 7 days. Ask the owner for a new one."],
  cancelled: [
    "This invitation was cancelled.",
    "The owner took it back. Ask them if you still need access.",
  ],
  not_found: [
    "This link is not valid.",
    "Check that you copied all of it, or ask the owner for a new one.",
  ],
};

type InvitationProps = Omit<InvitationViewProps, "data"> & { invitation: OpenInvitation };

function Invitation({ invitation, error, isSaving, signInHref, onAccept }: InvitationProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (invitation.state !== "open") {
    const [title, text] = DEAD_LINKS[invitation.state];
    return (
      <>
        <p>
          <strong>{title}</strong>
        </p>
        <p>{text}</p>
        <ButtonLink href={signInHref}>Sign in</ButtonLink>
      </>
    );
  }

  function accept(event: FormEvent) {
    event.preventDefault();
    onAccept({ email, password });
  }

  return (
    <>
      <p className={styles.wrap}>
        <strong>{invitation.invited_by ?? "The owner"}</strong> invites you, {invitation.name}, to
        this server.
      </p>
      <KeyFacts
        facts={[
          { name: "Your role", value: <strong>{ROLE_WORDS[invitation.role]}</strong> },
          { name: "This role", value: ROLE_MEANS[invitation.role] },
          { name: "Link works until", value: formatMoment(invitation.expires_at) },
        ]}
      />
      <Form onSubmit={accept}>
        <TextField
          label="Email"
          type="email"
          autoComplete="username"
          required
          hint="You sign in with it."
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="Choose a password"
          type="password"
          autoComplete="new-password"
          required
          hint="At least 12 characters."
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && <ErrorMessage error={error} />}
        <Button type="submit" variant="primary" disabled={isSaving}>
          {isSaving ? "Joining…" : "Accept and open"}
        </Button>
      </Form>
    </>
  );
}
