import { type FormEvent, useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { KeyFacts } from "@/components/data/Rows";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Form, TextField } from "@/components/forms/Form";
import { ButtonRow } from "@/components/layout/Bars";
import type { Loaded } from "@/core/api/loaded";
import { formatDayOf, formatMoment } from "@/core/dates";
import {
  initials,
  type OpenInvitation,
  ROLE_MEANS,
  ROLE_WORDS,
  type SignInDetails,
} from "./accounts";
import styles from "./accounts.module.css";
import { SignedOutFrame } from "./SignedOutFrame";

type InvitationViewProps = {
  data: Loaded<OpenInvitation>;
  error?: Error | undefined;
  isSaving?: boolean;
  signInHref: string;
  onAccept: (details: SignInDetails) => void;
  /** Left out until an invitation can be declined. */
  onDecline?: (() => void) | undefined;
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

function Invitation(props: InvitationProps) {
  const { invitation, error, isSaving, signInHref, onAccept, onDecline } = props;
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

  const inviter = invitation.invited_by ?? "The owner";
  const sent = [
    invitation.invited_by_email,
    invitation.sent_at && `sent ${formatDayOf(invitation.sent_at)}`,
  ].filter(Boolean);
  return (
    <>
      <div className={styles.inviter}>
        <span className={styles.avatar} aria-hidden="true">
          {initials(inviter)}
        </span>
        <p className={styles.wrap}>
          <strong>{inviter}</strong> invites you, {invitation.name}, to{" "}
          {invitation.project ? "a project" : "this server"}.
          {sent.length > 0 && <span className={styles.below}>{sent.join(" · ")}</span>}
        </p>
      </div>
      {invitation.project && (
        <p className={styles.wrap}>
          <strong>{invitation.project}</strong>
        </p>
      )}
      {invitation.message && (
        <blockquote className={styles.message}>“{invitation.message}”</blockquote>
      )}
      <div className={styles.wrap}>
        <KeyFacts facts={factsOf(invitation)} />
      </div>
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
        {error && <ErrorPanel error={error} />}
        <ButtonRow>
          <Button type="submit" variant="primary" disabled={isSaving}>
            {isSaving ? "Joining…" : "Accept and open"}
          </Button>
          {onDecline && <Button onClick={onDecline}>Decline</Button>}
        </ButtonRow>
      </Form>
      <p className={styles.muted}>
        {inviter} can remove your access at any time.
        {onDecline && " Wrong address? Decline, and the invitation is deleted."}
      </p>
    </>
  );
}

function factsOf(invitation: Extract<OpenInvitation, { state: "open" }>) {
  const optional = [
    { name: "You will see", value: invitation.will_see },
    { name: "You can", value: invitation.can },
    { name: "You cannot", value: invitation.cannot },
  ].filter((fact) => fact.value);
  return [
    { name: "Your role", value: <strong>{ROLE_WORDS[invitation.role]}</strong> },
    ...(optional.length > 0
      ? optional
      : [{ name: "This role", value: ROLE_MEANS[invitation.role] }]),
    { name: "Link works until", value: formatMoment(invitation.expires_at) },
  ];
}
