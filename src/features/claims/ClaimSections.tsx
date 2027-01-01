import { Button, ButtonLink } from "@/components/actions/Button";
import { DataTable } from "@/components/data/DataTable";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import { StateTag } from "@/components/records/StateTag";
import { formatDay } from "@/core/dates";
import { type Claim, changedProofs, FLAG_ADVICE, type Proof } from "./claims";
import styles from "./claims.module.css";
import type { Targets } from "./ProofList";

type ValuesProps = { proofs: Proof[]; targets: Targets; showsOld: boolean };

/** The values behind a claim, with the old ones where they changed. */
function Values({ proofs, targets, showsOld }: ValuesProps) {
  const first = proofs[0];
  return (
    <section className={styles.values} aria-label="Values behind the claim">
      <DataTable
        label="Values behind the claim"
        items={proofs}
        keyOf={(proof) => proof.id}
        columns={[
          {
            heading: "Value",
            cell: (proof) => targets[proof.target_id]?.title ?? "Source not found",
          },
          ...(showsOld && first
            ? [
                {
                  heading: `When I linked it, ${formatDay(first.checked_at.slice(0, 10))}`,
                  cell: (proof: Proof) => proof.value_when_linked,
                },
              ]
            : []),
          {
            heading: "Now",
            cell: (proof) => proof.value_now ?? "Not known",
          },
        ]}
      />
    </section>
  );
}

type AttentionProps = {
  claim: Claim;
  targets: Targets;
  correctionHref?: string;
  onReword: () => void;
  onMarkOpposing?: (proofId: string) => void;
};

/** What is wrong with a claim: one sentence for each flag, and the changed values. */
export function Attention(props: AttentionProps) {
  const { claim, targets, correctionHref, onReword, onMarkOpposing } = props;
  if (claim.flags.length === 0) return null;
  const changed = changedProofs(claim);
  return (
    <Section title="What needs a look" tone="needs">
      <ul className={styles.advice}>
        {claim.flags.map((flag) => (
          <li key={flag}>
            <StateTag kind="claimFlag" state={flag} />
            <span>{FLAG_ADVICE[flag]}</span>
          </li>
        ))}
      </ul>
      {changed.length > 0 && (
        <>
          <Values proofs={changed} targets={targets} showsOld />
          <ButtonRow>
            <Button size="small" onClick={onReword}>
              Reword the claim
            </Button>
            {onMarkOpposing &&
              changed
                .filter((proof) => proof.meaning !== "speaks_against")
                .map((proof) => (
                  <Button key={proof.id} size="small" onClick={() => onMarkOpposing(proof.id)}>
                    Mark {targets[proof.target_id]?.title ?? "the proof"} “Speaks against”
                  </Button>
                ))}
            {correctionHref && (
              <ButtonLink size="small" href={correctionHref}>
                See the correction
              </ButtonLink>
            )}
          </ButtonRow>
        </>
      )}
    </Section>
  );
}

export function CurrentValues({ claim, targets }: { claim: Claim; targets: Targets }) {
  const valued = claim.proofs.filter((proof) => proof.value_now !== null);
  if (valued.length === 0 || changedProofs(claim).length > 0) return null;
  return (
    <Section title="Value behind it">
      <Values proofs={valued} targets={targets} showsOld={false} />
    </Section>
  );
}
