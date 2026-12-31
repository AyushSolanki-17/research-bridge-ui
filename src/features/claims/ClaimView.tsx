"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Chain, type Step } from "@/components/ui/Chain";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { LinkedRecords, type RecordGroup } from "@/components/ui/LinkedRecords";
import { LoadedView } from "@/components/ui/LoadedView";
import { ErrorMessage, Note } from "@/components/ui/Messages";
import { type Crumb, PageHeader, Section, Split } from "@/components/ui/Page";
import { Row, Rows } from "@/components/ui/Rows";
import { StateTag } from "@/components/ui/StateTag";
import { Tag } from "@/components/ui/Tag";
import type { Loaded } from "@/lib/useLoaded";
import { ClaimForm, type NewClaim } from "./ClaimForm";
import { Attention, CurrentValues } from "./ClaimSections";
import { type Claim, changedProofs, proofsAgainst, proofsFor } from "./claims";
import styles from "./claims.module.css";
import { ProofList, ProofQuote, type Target, type Targets } from "./ProofList";

export type ClaimPage = {
  claim: Claim;
  chain: Step[];
  targets: Targets;
  /** A passage that may speak against the claim and is not linked yet. */
  opposing: { id: string; quote: string; page: string; target: Target }[];
  /** Sections, artifacts, the epic and ideas that use the claim. */
  usedIn: RecordGroup[];
  history: { id: string; title: string; detail: string }[];
  questions: { id: string; text: string }[];
  /** Said once the claim and its proof agree again. */
  agreement?: string;
  correctionHref?: string;
  planHref?: string;
};

type Saved = void | Promise<void>;

export type ClaimActions = {
  onEdit: (claim: NewClaim) => Saved;
  /** Says that the person has looked at the new values. */
  onCheck: (proofIds: string[]) => Saved;
  onMarkOpposing: (proofId: string) => Saved;
  onLinkOpposing: (passageId: string) => Saved;
  onAddLink?: () => void;
};

type ClaimViewProps = ClaimActions & { data: Loaded<ClaimPage>; crumbs?: Crumb[] };

/** One claim: where it comes from, what proves it and what no longer does. */
export function ClaimView({ data, ...rest }: ClaimViewProps) {
  return (
    <LoadedView data={data} label="Loading the claim…">
      {(page) => <ReadyClaim page={page} {...rest} />}
    </LoadedView>
  );
}

type ReadyProps = Omit<ClaimViewProps, "data"> & { page: ClaimPage };

function ReadyClaim({ page, crumbs = [], ...actions }: ReadyProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<Error>();
  const { claim, targets } = page;
  const changed = changedProofs(claim);

  async function run(save: () => Saved) {
    setError(undefined);
    try {
      await save();
    } catch (failure) {
      setError(failure instanceof Error ? failure : new Error("We could not save this."));
    }
  }

  return (
    <>
      <PageHeader
        title={claim.text}
        crumbs={crumbs}
        meta={
          <>
            <Tag tone="solid" icon="scale">
              Claim
            </Tag>
            {claim.flags.map((flag) => (
              <StateTag key={flag} kind="claimFlag" state={flag} />
            ))}
          </>
        }
        actions={
          <>
            <Button onClick={() => setIsEditing(true)}>
              <Icon name="penSquare" />
              Edit the claim
            </Button>
            {claim.flags.includes("result_changed") && (
              <Button
                variant="primary"
                onClick={() => run(() => actions.onCheck(changed.map((proof) => proof.id)))}
              >
                <Icon name="refresh" />
                Check again
              </Button>
            )}
            {claim.flags.length === 0 && page.planHref && (
              <ButtonLink variant="primary" href={page.planHref}>
                See it in the paper plan
              </ButtonLink>
            )}
          </>
        }
      />
      {error && <ErrorMessage error={error} />}
      {page.agreement && claim.flags.length === 0 && (
        <div className={styles.agreed}>
          <strong>The claim and its proof agree again</strong>
          <span>{page.agreement}</span>
        </div>
      )}
      <div className={styles.chain}>
        <Chain steps={page.chain} current="claim" />
      </div>
      <Split aside={<Uses page={page} onAddLink={actions.onAddLink} />}>
        <Attention
          claim={claim}
          targets={targets}
          {...(page.correctionHref && { correctionHref: page.correctionHref })}
          onReword={() => setIsEditing(true)}
          onMarkOpposing={(id) => run(() => actions.onMarkOpposing(id))}
        />
        <CurrentValues claim={claim} targets={targets} />
        <Section title="Proof for" count={proofsFor(claim).length}>
          {proofsFor(claim).length === 0 && <Note>Nothing proves it yet.</Note>}
          <ProofList proofs={proofsFor(claim)} targets={targets} />
        </Section>
        <Against page={page} onLink={(id) => run(() => actions.onLinkOpposing(id))} />
      </Split>
      {isEditing && (
        <Dialog title="Edit the claim" onClose={() => setIsEditing(false)}>
          <ClaimForm
            start={claim}
            questions={page.questions}
            onSave={actions.onEdit}
            onDone={() => setIsEditing(false)}
          />
        </Dialog>
      )}
    </>
  );
}

function Against({ page, onLink }: { page: ClaimPage; onLink: (id: string) => void }) {
  const against = proofsAgainst(page.claim);
  return (
    <Section title="Proof against" count={against.length}>
      {against.length === 0 && <Note>None linked.</Note>}
      <ProofList proofs={against} targets={page.targets} />
      {page.opposing.length > 0 && (
        <>
          <Note>This may speak against it:</Note>
          <Rows>
            {page.opposing.map((passage) => (
              <Row
                key={passage.id}
                title={<ProofQuote {...passage} />}
                end={
                  <Button size="small" onClick={() => onLink(passage.id)}>
                    Link as opposing
                  </Button>
                }
              />
            ))}
          </Rows>
        </>
      )}
    </Section>
  );
}

function Uses({ page, onAddLink }: { page: ClaimPage; onAddLink?: (() => void) | undefined }) {
  return (
    <>
      <LinkedRecords
        title="Used in"
        groups={page.usedIn}
        {...(onAddLink && { onAdd: onAddLink })}
      />
      <Section title="History">
        {page.history.length === 0 && <Note>No history yet.</Note>}
        <Rows>
          {page.history.map((entry) => (
            <Row key={entry.id} title={entry.title} detail={entry.detail} />
          ))}
        </Rows>
      </Section>
    </>
  );
}
