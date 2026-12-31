"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { Session, SignInDetails } from "@/features/accounts/accounts";
import { SignInView } from "@/features/accounts/SignInView";
import { PERSONAL_SESSION, SERVER_SESSION, TOO_MANY, WRONG } from "@/features/accounts/samples";

export default function SignInPreview() {
  const [last, setLast] = useState("");
  const onSignIn = (details: SignInDetails) => setLast(`Sign in ${details.email}`);
  const full = {
    onSignIn,
    onProvider: (provider: string) => setLast(`Sign in with ${provider}`),
    onUniversity: () => setLast("University or company"),
    onRecover: (email: string) => setLast(`Recover ${email}`),
    create: {
      termsHref: "/preview/accounts/sign-in",
      privacyHref: "/preview/accounts/sign-in",
      onCreate: (account: { email: string }) => setLast(`Create ${account.email}`),
    },
  };
  const ready = { status: "ready" as const, value: SERVER_SESSION };
  const view = (value: Session, error?: Error) => (
    <SignInView onSignIn={onSignIn} data={{ status: "ready", value }} error={error} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: <SignInView {...full} data={ready} />,
          "Create an account": (
            <SignInView {...full} key="create" data={ready} initialMode="create" />
          ),
          "Recover, sent": (
            <SignInView {...full} key="recover" data={ready} initialMode="recover" isRecoverySent />
          ),
          "Access not checked": (
            <SignInView {...full} data={ready} onRetryAccess={() => setLast("Try again")} />
          ),
          "Server today": view(SERVER_SESSION),
          "Wrong password": view(SERVER_SESSION, WRONG),
          "Too many tries": view(SERVER_SESSION, TOO_MANY),
          "Personal mode": view(PERSONAL_SESSION),
          Loading: <SignInView onSignIn={onSignIn} data={LOADING} />,
          Error: <SignInView onSignIn={onSignIn} data={FAILED} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
