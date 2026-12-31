"use client";

import { Button } from "@/components/actions/Button";
import { Tag } from "@/components/data/Tag";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Loading, Note, Warning } from "@/components/feedback/Messages";
import { Skeleton } from "@/components/feedback/Skeleton";
import { MadeBy } from "@/components/records/MadeBy";
import { SourceChip } from "@/components/records/SourceChip";
import { type StateOf, StateTag } from "@/components/records/StateTag";
import { STATE_LOOKS, type StateKind } from "@/components/records/states";
import { ApiError } from "@/core/errors/ApiError";
import { PreviewPage, Sample } from "@/shell/preview/Preview";

const LONG =
  "A very long name that goes on and on without a natural place to break, such as LongFormDocumentsWithWindowedAttentionAndSparseReading";

const KINDS = Object.keys(STATE_LOOKS) as StateKind[];

export default function StatesPreview() {
  return (
    <PreviewPage title="Words, chips and waiting">
      <Sample title="State tags">
        {KINDS.map((kind) => (
          <div key={kind} style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            <span style={{ color: "var(--mut)", width: "8rem" }}>{kind}</span>
            {Object.keys(STATE_LOOKS[kind]).map((state) => (
              <StateTag key={state} {...({ kind, state } as StateOf)} />
            ))}
          </div>
        ))}
        <StateTag kind="sprint" state="waiting" label="Waiting for Window experiments" />
      </Sample>
      <Sample title="Plain tags">
        <Tag>Plain</Tag>
        <Tag tone="blue">Draft</Tag>
        <Tag tone="waiting">Waits for you</Tag>
        <Tag tone="solid">Decision</Tag>
        <Tag tone="uncertain">Not known</Tag>
      </Sample>
      <Sample title="Made by">
        <MadeBy maker={{ by: "person", name: "Ada Lovelace" }} />
        <MadeBy maker={{ by: "agent", name: "Claude Code", model: "claude-sonnet" }} />
        <MadeBy maker={{ by: "script", name: "count_scores.py" }} />
        <MadeBy maker={{ by: "ai", model: "claude-sonnet" }} />
        <MadeBy maker={{ by: "person", name: LONG }} />
      </Sample>
      <Sample title="Source chips">
        <SourceChip
          source={{
            kind: "paper",
            paper: "Okafor and Lind",
            page: 6,
            href: "/preview/shared/states",
          }}
        />
        <SourceChip
          source={{ kind: "run", run: "Run 7", value: "80.1", href: "/preview/shared/states" }}
        />
        <SourceChip
          source={{ kind: "paper", paper: LONG, page: 12, href: "/preview/shared/states" }}
        />
      </Sample>
      <Sample title="Loading">
        <Skeleton label="Loading 47 papers…" slowNote="Two sources are still answering." />
        <Loading>Loading the project…</Loading>
      </Sample>
      <Sample title="Empty">
        <EmptyState title="No papers yet" action={<Button variant="primary">Find papers</Button>}>
          Add one, or search for one.
        </EmptyState>
        <EmptyState title={LONG} />
      </Sample>
      <Sample title="Errors and notes">
        <ErrorPanel
          error={
            new ApiError("unavailable", "We could not load the papers. Your library is unharmed.")
          }
        />
        <Warning>LongForm version 2 came out. You decided on version 1.</Warning>
        <Note>38 of 47 papers. Two sources are still answering.</Note>
      </Sample>
    </PreviewPage>
  );
}
