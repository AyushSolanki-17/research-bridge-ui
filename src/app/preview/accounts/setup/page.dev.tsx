"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { ApiError } from "@/core/errors/ApiError";
import type { Session, SetupDetails } from "@/features/accounts/accounts";
import { SetupView } from "@/features/accounts/SetupView";
import { SERVER_SESSION } from "@/features/accounts/samples";
import { FAILED, LOADING } from "@/shell/preview/states";
import { Variants } from "@/shell/preview/Variants";

export default function SetupPreview() {
  const [last, setLast] = useState("");
  const props = {
    signInHref: "/preview/accounts/sign-in",
    onSetup: (details: SetupDetails) => setLast(`Set up ${details.name}`),
  };
  const view = (value: Session, error?: Error) => (
    <SetupView {...props} data={{ status: "ready", value }} error={error} />
  );
  const first = { ...SERVER_SESSION, needs_setup: true };
  return (
    <>
      <Variants
        variants={{
          Ready: view(first),
          "Wrong code": view(first, new ApiError("signedOut", "That setup code is not valid.")),
          "Already set up": view(SERVER_SESSION),
          Loading: <SetupView {...props} data={LOADING} />,
          Error: <SetupView {...props} data={FAILED} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
