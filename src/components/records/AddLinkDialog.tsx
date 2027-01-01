"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { Form, SelectField, TextField } from "@/components/forms/Form";
import { RECORD_KINDS, type RecordKind } from "@/core/recordLinks";
import { useCreateLink } from "./useLinks";

type AddLinkDialogProps = {
  projectId: string;
  fromKind: RecordKind;
  fromId: string;
  onClose: () => void;
};

/** Dialog: links the open record to another record in the same project. */
export function AddLinkDialog({ projectId, fromKind, fromId, onClose }: AddLinkDialogProps) {
  const [toKind, setToKind] = useState<RecordKind>("paper");
  const [toId, setToId] = useState("");
  const [meaning, setMeaning] = useState("");
  const [missing, setMissing] = useState(false);
  const create = useCreateLink(projectId);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!toId.trim()) return setMissing(true);
    create.mutate(
      {
        from_kind: fromKind,
        from_id: fromId,
        to_kind: toKind,
        to_id: toId.trim(),
        ...(meaning.trim() ? { meaning: meaning.trim() } : {}),
      },
      { onSuccess: onClose },
    );
  }

  return (
    <Dialog title="Add a link" onClose={onClose}>
      <Form onSubmit={save} noValidate>
        <SelectField
          label="Record kind"
          value={toKind}
          onChange={(event) => setToKind(event.target.value as RecordKind)}
        >
          {RECORD_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {kind}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Record ID"
          value={toId}
          onChange={(event) => {
            setToId(event.target.value);
            setMissing(false);
          }}
        />
        <TextField
          label="Meaning (optional)"
          value={meaning}
          onChange={(event) => setMeaning(event.target.value)}
        />
        {missing && <Warning>Enter the record ID first.</Warning>}
        {create.error instanceof Error && <ErrorPanel error={create.error} />}
        <Button type="submit" variant="primary" disabled={create.isPending}>
          {create.isPending ? "Linking…" : "Add link"}
        </Button>
      </Form>
    </Dialog>
  );
}
