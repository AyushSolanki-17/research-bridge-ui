"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { Form, SelectField, TextField } from "@/components/forms/Form";

export function CreatePaperPlanDialog({
  isPending,
  error,
  onSave,
  onClose,
}: {
  isPending: boolean;
  error: Error | null;
  onSave: (body: { title: string; venue?: string }) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [missing, setMissing] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return setMissing(true);
    onSave({ title: title.trim(), ...(venue.trim() ? { venue: venue.trim() } : {}) });
  }

  return (
    <Dialog title="Create a paper plan" onClose={onClose}>
      <Form onSubmit={save} noValidate>
        <TextField
          label="Title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setMissing(false);
          }}
        />
        <TextField
          label="Venue (optional)"
          value={venue}
          onChange={(event) => setVenue(event.target.value)}
        />
        {missing && <Warning>Give the paper plan a title first.</Warning>}
        {error && <ErrorPanel error={error} />}
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Creating…" : "Create paper plan"}
        </Button>
      </Form>
    </Dialog>
  );
}

export function AddSectionDialog({
  nextOrder,
  isPending,
  error,
  onSave,
  onClose,
}: {
  nextOrder: number;
  isPending: boolean;
  error: Error | null;
  onSave: (body: { name: string; order: number }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [missing, setMissing] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setMissing(true);
    onSave({ name: name.trim(), order: nextOrder });
  }

  return (
    <Dialog title="Add a section" onClose={onClose}>
      <Form onSubmit={save} noValidate>
        <TextField
          label="Section name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setMissing(false);
          }}
        />
        {missing && <Warning>Write a section name first.</Warning>}
        {error && <ErrorPanel error={error} />}
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Adding…" : "Add section"}
        </Button>
      </Form>
    </Dialog>
  );
}

export function AddClaimToSectionDialog({
  sections,
  claims,
  isPending,
  error,
  onSave,
  onClose,
}: {
  sections: { id: string; name: string; state: string; claims: string[] }[];
  claims: { id: string; text: string }[];
  isPending: boolean;
  error: Error | null;
  onSave: (args: {
    sectionId: string;
    body: { name: string; state: string; claims: string[] };
  }) => void;
  onClose: () => void;
}) {
  const [sectionId, setSectionId] = useState(sections[0]?.id ?? "");
  const [claimId, setClaimId] = useState("");
  const [missing, setMissing] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!sectionId || !claimId) return setMissing(true);
    const section = sections.find((s) => s.id === sectionId);
    if (!section) return;
    const nextClaims = section.claims.includes(claimId)
      ? section.claims
      : [...section.claims, claimId];
    onSave({
      sectionId,
      body: { name: section.name, state: section.state, claims: nextClaims },
    });
  }

  return (
    <Dialog title="Add a claim to a section" onClose={onClose}>
      <Form onSubmit={save} noValidate>
        <SelectField
          label="Section"
          value={sectionId}
          onChange={(event) => setSectionId(event.target.value)}
        >
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {section.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Claim"
          value={claimId}
          onChange={(event) => {
            setClaimId(event.target.value);
            setMissing(false);
          }}
        >
          <option value="">Choose a claim</option>
          {claims.map((claim) => (
            <option key={claim.id} value={claim.id}>
              {claim.text}
            </option>
          ))}
        </SelectField>
        {missing && <Warning>Choose a section and a claim first.</Warning>}
        {error && <ErrorPanel error={error} />}
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Saving…" : "Add claim"}
        </Button>
      </Form>
    </Dialog>
  );
}
