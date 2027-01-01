"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { type Crumb, PageHeader, Section, Split } from "@/components/layout/Page";
import { Chain, type Step } from "@/components/records/Chain";
import { StateTag } from "@/components/records/StateTag";
import type { Loaded } from "@/core/api/loaded";
import { ClaimForm, type NewClaim } from "./ClaimForm";
import { Attention, CurrentValues } from "./ClaimSections";
import { ClaimUses } from "./ClaimUses";
import { type ClaimWithHistory, changedProofs, proofsAgainst, proofsFor } from "./claims";
import styles from "./claims.module.css";
import { ProofList, ProofQuote, type Target, type Targets } from "./ProofList";

export type ClaimPage = {
  claim: ClaimWithHistory;
  /** The project whose records use the claim. */
  projectId: string;
  chain: Step[];
  targets: Targets;
  /** A passage that may speak against the claim and is not linked yet. */
  opposing: { id: string; quote: string; page: string; target: Target }[];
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
  /** Left out where nothing can save it, and then the button is not offered. */
  onMarkOpposing?: (proofId: string) => Saved;
  onLinkOpposing?: (passageId: string) => Saved;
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

  function run(save: () => Saved) {
    setError(undefined);
    Promise.resolve()
      .then(() => save())
      .then(undefined, (failure: unknown) => {
        setError(failure instanceof Error ? failure : new Error("We could not save this."));
      });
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
      {error && <ErrorPanel error={error} />}
      {page.agreement && claim.flags.length === 0 && (
        <div className={styles.agreed}>
          <strong>The claim and its proof agree again</strong>
          <span>{page.agreement}</span>
        </div>
      )}
      <div className={styles.chain}>
        <Chain steps={page.chain} current="claim" />
      </div>
      <Split
        aside={<ClaimUses claim={claim} projectId={page.projectId} onAddLink={actions.onAddLink} />}
      >
        <Attention
          claim={claim}
          targets={targets}
          {...(page.correctionHref && { correctionHref: page.correctionHref })}
          onReword={() => setIsEditing(true)}
          {...(actions.onMarkOpposing && {
            onMarkOpposing: (id: string) => run(() => actions.onMarkOpposing?.(id)),
          })}
        />
        <CurrentValues claim={claim} targets={targets} />
        <Section title={`Proof for ${proofsFor(claim).length}`}>
          {proofsFor(claim).length === 0 && <Note>Nothing proves it yet.</Note>}
          <ProofList proofs={proofsFor(claim)} targets={targets} />
        </Section>
        <Against
          page={page}
          {...(actions.onLinkOpposing && {
            onLink: (id: string) => run(() => actions.onLinkOpposing?.(id)),
          })}
        />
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

function Against({ page, onLink }: { page: ClaimPage; onLink?: (id: string) => void }) {
  const against = proofsAgainst(page.claim);
  return (
    <Section title={`Proof against ${against.length}`}>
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
                  onLink && (
                    <Button size="small" onClick={() => onLink(passage.id)}>
                      Link as opposing
                    </Button>
                  )
                }
              />
            ))}
          </Rows>
        </>
      )}
    </Section>
  );
}
