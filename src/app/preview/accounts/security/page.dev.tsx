"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { ApiError } from "@/core/errors/ApiError";
import type { PasswordChange, SecurityData } from "@/features/accounts/accounts";
import { SecurityView } from "@/features/accounts/SecurityView";
import { FULL_SECURITY, SAMPLE_SECURITY } from "@/features/accounts/samples";
import { FAILED, LOADING } from "@/shell/preview/states";
import { Variants } from "@/shell/preview/Variants";

export default function SecurityPreview() {
  const [last, setLast] = useState("");
  const props = {
    onChangePassword: (_change: PasswordChange) => setLast("Change password"),
    onSignOutOthers: () => setLast("Sign out everywhere else"),
  };
  const view = (value: SecurityData, passwordError?: Error) => (
    <SecurityView {...props} data={{ status: "ready", value }} passwordError={passwordError} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: (
            <SecurityView
              {...props}
              data={{ status: "ready", value: FULL_SECURITY }}
              onSignOutSession={(id) => setLast(`Sign out ${id}`)}
              onManageSecondStep={() => setLast("Second step")}
            />
          ),
          "Server today": view(SAMPLE_SECURITY),
          "Wrong password": view(
            SAMPLE_SECURITY,
            new ApiError("signedOut", "That current password is not right."),
          ),
          "No other session": view({
            ...SAMPLE_SECURITY,
            sessions: SAMPLE_SECURITY.sessions.slice(0, 1),
          }),
          "Personal mode": view({ mode: "personal", sessions: [] }),
          Loading: <SecurityView {...props} data={LOADING} />,
          Error: <SecurityView {...props} data={FAILED} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
