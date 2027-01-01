"use client";

import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Note, Warning } from "@/components/feedback/Messages";
import { Form, SelectField, TextField } from "@/components/forms/Form";
import { apiPath, request } from "@/core/api/request";
import { allowedTargetsFrom, type RecordKind } from "@/core/recordLinks";
import { useCreateLink } from "./useLinks";

const simpleRecordSchema = z.object({
  id: z.string(),
  text: z.string().optional(),
  title: z.string().nullable().optional(),
  key: z.string().optional(),
  name: z.string().optional(),
});

const manuscriptOptionSchema = z.object({
  sections: z.array(z.object({ id: z.string(), name: z.string() })),
});

type LinkOption = { id: string; label: string };

const KIND_LABELS: Record<RecordKind, string> = {
  question: "Research question",
  hypothesis: "Hypothesis",
  decision: "Decision",
  paper: "Paper",
  experiment: "Experiment",
  run: "Run",
  claim: "Claim",
  ticket: "Ticket",
  epic: "Epic",
  artifact: "Artifact",
  section: "Section",
  idea: "Idea",
  course: "Course",
};

const KIND_ENDPOINTS: Partial<Record<RecordKind, string>> = {
  question: "questions",
  hypothesis: "hypotheses",
  decision: "decisions",
  paper: "papers",
  experiment: "experiments",
  claim: "claims",
  ticket: "tickets",
};

function labelOf(item: z.infer<typeof simpleRecordSchema>): string {
  if (item.key && item.title) return `${item.key} · ${item.title}`;
  return item.title ?? item.text ?? item.name ?? item.id;
}

async function fetchOptions(projectId: string, kind: RecordKind): Promise<LinkOption[]> {
  if (kind === "section") {
    const manuscripts = await request(apiPath`/projects/${projectId}/manuscripts`, {
      schema: z.array(manuscriptOptionSchema),
    });
    return manuscripts.flatMap((m) => m.sections.map((s) => ({ id: s.id, label: s.name })));
  }
  const endpoint = KIND_ENDPOINTS[kind];
  if (!endpoint) return [];
  const items = await request(apiPath`/projects/${projectId}/${endpoint}`, {
    schema: z.array(simpleRecordSchema),
  });
  return items.map((item) => ({ id: item.id, label: labelOf(item) }));
}

type AddLinkDialogProps = {
  projectId: string;
  fromKind: RecordKind;
  fromId: string;
  onClose: () => void;
};

/** Dialog: links the open record to another record picked by name, using server-allowed pairs. */
export function AddLinkDialog({ projectId, fromKind, fromId, onClose }: AddLinkDialogProps) {
  const allowed = allowedTargetsFrom(fromKind);
  const [toKind, setToKind] = useState<RecordKind | undefined>(allowed[0]);
  const [toId, setToId] = useState("");
  const [meaning, setMeaning] = useState("");
  const [missing, setMissing] = useState(false);
  const create = useCreateLink(projectId);

  const options = useQuery({
    queryKey: ["link-options", projectId, toKind],
    queryFn: () => (toKind ? fetchOptions(projectId, toKind) : Promise.resolve([])),
    enabled: Boolean(toKind),
  });

  if (allowed.length === 0 || !toKind) {
    return (
      <Dialog title="Add a link" onClose={onClose}>
        <Note>No outgoing links are allowed from this kind of record.</Note>
      </Dialog>
    );
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!toKind || !toId) return setMissing(true);
    create.mutate(
      {
        from_kind: fromKind,
        from_id: fromId,
        to_kind: toKind,
        to_id: toId,
        ...(meaning.trim() ? { meaning: meaning.trim() } : {}),
      },
      { onSuccess: onClose },
    );
  }

  const choices = (options.data ?? []).filter((opt) => !(toKind === fromKind && opt.id === fromId));
  const emptyOptionLabel = options.isLoading
    ? "Loading…"
    : `Choose a ${KIND_LABELS[toKind].toLowerCase()}`;
  const placeholder =
    !options.isLoading && choices.length === 0
      ? `No ${KIND_LABELS[toKind].toLowerCase()}s yet`
      : emptyOptionLabel;

  return (
    <Dialog title="Add a link" onClose={onClose}>
      <Form onSubmit={save} noValidate>
        <SelectField
          label="Record kind"
          value={toKind}
          onChange={(event) => {
            setToKind(event.target.value as RecordKind);
            setToId("");
            setMissing(false);
          }}
        >
          {allowed.map((kind) => (
            <option key={kind} value={kind}>
              {KIND_LABELS[kind]}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Record"
          value={toId}
          disabled={options.isLoading || choices.length === 0}
          onChange={(event) => {
            setToId(event.target.value);
            setMissing(false);
          }}
        >
          <option value="">{placeholder}</option>
          {choices.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Meaning (optional)"
          value={meaning}
          onChange={(event) => setMeaning(event.target.value)}
        />
        {missing && <Warning>Choose a record first.</Warning>}
        {options.error instanceof Error && <ErrorPanel error={options.error} />}
        {create.error instanceof Error && <ErrorPanel error={create.error} />}
        <Button type="submit" variant="primary" disabled={create.isPending || choices.length === 0}>
          {create.isPending ? "Linking…" : "Add link"}
        </Button>
      </Form>
    </Dialog>
  );
}
