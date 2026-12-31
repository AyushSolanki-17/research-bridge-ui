"use client";

import { useState } from "react";
import { Note } from "@/components/feedback/Messages";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import type { InvitationRequest, NewInvitation, PeopleData } from "@/features/accounts/accounts";
import { PeopleView } from "@/features/accounts/PeopleView";
import { FULL_PEOPLE, SAMPLE_PEOPLE } from "@/features/accounts/samples";

export default function PeoplePreview() {
  const [last, setLast] = useState("");
  const [newInvitation, setNewInvitation] = useState<NewInvitation>();
  const props = {
    newInvitation,
    onInvite: (request: InvitationRequest) =>
      setNewInvitation({ name: request.name, link: "https://example.org/invite/not-a-real-link" }),
    onCancelInvitation: (id: string) => setLast(`Cancel ${id}`),
    onChangeRole: (id: string, role: string) => setLast(`${id} is now ${role}`),
    onRemove: (id: string) => setLast(`Remove ${id}`),
  };
  const view = (value: PeopleData) => <PeopleView {...props} data={{ status: "ready", value }} />;
  return (
    <>
      <Variants
        variants={{
          Owner: (
            <PeopleView
              {...props}
              data={{ status: "ready", value: FULL_PEOPLE }}
              onSeeAs={(role) => setLast(`See as ${role}`)}
              links={["Share for review", "Paper plan", "Dossier", "Comments", "What changed"].map(
                (label) => ({ label, href: "/preview/accounts/people" }),
              )}
            />
          ),
          "Server today": view(SAMPLE_PEOPLE),
          "Last owner": view({
            ...SAMPLE_PEOPLE,
            people: SAMPLE_PEOPLE.people.slice(0, 1),
            invitations: [],
          }),
          Member: view({ ...SAMPLE_PEOPLE, me: { id: "p2", role: "member" }, invitations: [] }),
          "Personal mode": view({ ...SAMPLE_PEOPLE, mode: "personal" }),
          "Long text": view({
            ...SAMPLE_PEOPLE,
            people: SAMPLE_PEOPLE.people.map((person) => ({ ...person, name: LONG_TEXT })),
          }),
          Loading: <PeopleView {...props} data={LOADING} />,
          Error: <PeopleView {...props} data={FAILED} />,
        }}
      />
      {last && <Note>Asked for: {last}</Note>}
    </>
  );
}
