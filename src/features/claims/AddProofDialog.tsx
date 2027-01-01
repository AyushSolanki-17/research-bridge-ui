"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Warning } from "@/components/feedback/Messages";
import { Form, SelectField, TextAreaField, TextField } from "@/components/forms/Form";

type AddProofDialogProps = {
  papers: { id: string; title: string | null; doi: string }[];
  isPending: boolean;
  error: Error | null;
  onSave: (body: {
    kind: "paper";
    target_id: string;
    meaning: "supports" | "partly_supports" | "speaks_against";
    quote?: string;
    page?: string;
  }) => void;
  onClose: () => void;
};

/** Dialog: attaches a paper proof to a claim, picking the paper by title. */
export function AddProofDialog({ papers, isPending, error, onSave, onClose }: AddProofDialogProps) {
  const [targetId, setTargetId] = useState("");
  const [meaning, setMeaning] = useState<"supports" | "partly_supports" | "speaks_against">(
    "supports",
  );
  const [quote, setQuote] = useState("");
  const [page, setPage] = useState("");
  const [missing, setMissing] = useState("");

  function save(event: FormEvent) {
    event.preventDefault();
    if (!targetId) return setMissing("Choose a paper first.");
    if (!page.trim()) return setMissing("Write the page number first.");
    onSave({
      kind: "paper",
      target_id: targetId,
      meaning,
      ...(quote.trim() ? { quote: quote.trim() } : {}),
      page: page.trim(),
    });
  }

  return (
    <Dialog title="Add proof" onClose={onClose}>
      <Form onSubmit={save} noValidate>
        <SelectField
          label="Paper"
          value={targetId}
          disabled={papers.length === 0}
          onChange={(event) => {
            setTargetId(event.target.value);
            setMissing("");
          }}
        >
          <option value="">
            {papers.length === 0 ? "No papers in this project yet" : "Choose a paper"}
          </option>
          {papers.map((paper) => (
            <option key={paper.id} value={paper.id}>
              {paper.title ?? paper.doi}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Meaning"
          value={meaning}
          onChange={(event) =>
            setMeaning(event.target.value as "supports" | "partly_supports" | "speaks_against")
          }
        >
          <option value="supports">Supports</option>
          <option value="partly_supports">Partly supports</option>
          <option value="speaks_against">Speaks against</option>
        </SelectField>
        <TextAreaField
          label="Quote (optional)"
          rows={2}
          value={quote}
          onChange={(event) => setQuote(event.target.value)}
        />
        <TextField
          label="Page"
          value={page}
          onChange={(event) => {
            setPage(event.target.value);
            setMissing("");
          }}
        />
        {missing && <Warning>{missing}</Warning>}
        {error && <ErrorPanel error={error} />}
        <Button type="submit" variant="primary" disabled={isPending || papers.length === 0}>
          {isPending ? "Saving…" : "Save proof"}
        </Button>
      </Form>
    </Dialog>
  );
}
