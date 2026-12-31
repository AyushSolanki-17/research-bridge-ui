"use client";

import { useState } from "react";
import { FAILED, LOADING } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { Note } from "@/components/ui/Messages";
import type { Session, SignInDetails } from "@/features/accounts/accounts";
import { SignInView } from "@/features/accounts/SignInView";
import { PERSONAL_SESSION, SERVER_SESSION, TOO_MANY, WRONG } from "@/features/accounts/samples";

export default function SignInPreview() {
  const [last, setLast] = useState("");
  const onSignIn = (details: SignInDetails) => setLast(`Sign in ${details.email}`);
  const view = (value: Session, error?: Error) => (
    <SignInView onSignIn={onSignIn} data={{ status: "ready", value }} error={error} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SERVER_SESSION),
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
