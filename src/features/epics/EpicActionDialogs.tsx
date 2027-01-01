"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { Form, TextAreaField, TextField } from "@/components/forms/Form";

/** What can be done with an epic: change it, stop it, or take it up again. */
export function EpicActions({
  isStopped,
  isPending,
  onEdit,
  onStop,
  onResume,
}: {
  isStopped: boolean;
  isPending: boolean;
  onEdit: () => void;
  onStop: () => void;
  onResume: () => void;
}) {
  return (
    <div>
      <Button onClick={onEdit}>Edit epic</Button>
      {isStopped ? (
        <Button onClick={onResume} disabled={isPending}>
          Resume epic
        </Button>
      ) : (
        <Button variant="danger" onClick={onStop}>
          Stop epic
        </Button>
      )}
    </div>
  );
}

export function EditEpicDialog({
  initial,
  isPending,
  error,
  onSave,
  onClose,
}: {
  initial: { title: string; goal: string; done_when: string; stop_when: string };
  isPending: boolean;
  error: Error | null;
  onSave: (body: { title: string; goal: string; done_when: string; stop_when: string }) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [goal, setGoal] = useState(initial.goal);
  const [doneWhen, setDoneWhen] = useState(initial.done_when);
  const [stopWhen, setStopWhen] = useState(initial.stop_when);
  const [missing, setMissing] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return setMissing(true);
    onSave({ title: title.trim(), goal, done_when: doneWhen, stop_when: stopWhen });
  }

  return (
    <Dialog title="Edit epic" onClose={onClose}>
      <Form onSubmit={save} noValidate>
        <TextField
          label="Name"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setMissing(false);
          }}
        />
        <TextAreaField
          label="Goal"
          rows={2}
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
        />
        <TextAreaField
          label="Done when"
          rows={2}
          value={doneWhen}
          onChange={(event) => setDoneWhen(event.target.value)}
        />
        <TextAreaField
          label="Stop when"
          rows={2}
          value={stopWhen}
          onChange={(event) => setStopWhen(event.target.value)}
        />
        {missing && <Warning>Give the epic a name first.</Warning>}
        {error && <ErrorPanel error={error} />}
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Saving…" : "Save changes"}
        </Button>
      </Form>
    </Dialog>
  );
}

export function StopEpicDialog({
  isPending,
  error,
  onSave,
  onClose,
}: {
  isPending: boolean;
  error: Error | null;
  onSave: (reason: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!reason.trim()) return setMissing(true);
    onSave(reason.trim());
  }

  return (
    <Dialog title="Stop this epic" onClose={onClose}>
      <Form onSubmit={save} noValidate>
        <TextAreaField
          label="Reason"
          rows={3}
          value={reason}
          onChange={(event) => {
            setReason(event.target.value);
            setMissing(false);
          }}
        />
        {missing && <Warning>Write the reason first.</Warning>}
        {error && <ErrorPanel error={error} />}
        <Button type="submit" variant="danger" disabled={isPending}>
          {isPending ? "Stopping…" : "Stop epic"}
        </Button>
      </Form>
    </Dialog>
  );
}
