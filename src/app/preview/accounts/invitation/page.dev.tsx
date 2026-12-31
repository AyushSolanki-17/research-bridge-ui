"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { OpenInvitation, SignInDetails } from "@/features/accounts/accounts";
import { InvitationView } from "@/features/accounts/InvitationView";
import { FULL_INVITATION, SAMPLE_INVITATION } from "@/features/accounts/samples";

export default function InvitationPreview() {
  const [last, setLast] = useState("");
  const props = {
    signInHref: "/preview/accounts/sign-in",
    onAccept: (details: SignInDetails) => setLast(`Accept ${details.email}`),
  };
  const view = (value: OpenInvitation) => (
    <InvitationView {...props} data={{ status: "ready", value }} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: (
            <InvitationView
              {...props}
              data={{ status: "ready", value: FULL_INVITATION }}
              onDecline={() => setLast("Decline")}
            />
          ),
          "Server today": view(SAMPLE_INVITATION),
          Used: view({ state: "used" }),
          Ended: view({ state: "expired" }),
          Cancelled: view({ state: "cancelled" }),
          "Not valid": view({ state: "not_found" }),
          "Long text": view({ ...SAMPLE_INVITATION, name: LONG_TEXT, invited_by: LONG_TEXT }),
          Loading: <InvitationView {...props} data={LOADING} />,
          Error: <InvitationView {...props} data={FAILED} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
