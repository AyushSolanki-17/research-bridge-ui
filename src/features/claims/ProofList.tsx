import Link from "next/link";
import { Row, Rows } from "@/components/data/Rows";
import { Icon } from "@/components/icons/Icon";
import { SourceChip } from "@/components/records/SourceChip";
import { StateTag } from "@/components/records/StateTag";
import type { Proof } from "./claims";
import styles from "./claims.module.css";

/** The run or paper that a proof points to. */
export type Target = { title: string; href: string; detail?: string };

type QuoteProps = { quote: string; page: string | null; target: Target };

export function ProofQuote({ quote, page, target }: QuoteProps) {
  return (
    <figure className={styles.quote}>
      <span className={styles.says}>
        <Icon name="quote" />
        Author states
      </span>
      <blockquote>{quote}</blockquote>
      {page ? (
        <SourceChip source={{ kind: "paper", paper: target.title, page, href: target.href }} />
      ) : (
        <Link href={target.href}>{target.title}</Link>
      )}
    </figure>
  );
}

export function ProofList({ proofs, targets }: { proofs: Proof[]; targets: Targets }) {
  return (
    <Rows>
      {proofs.map((proof) => {
        const target = targets[proof.target_id] ?? { title: "Source not found", href: "#" };
        return (
          <Row
            key={proof.id}
            title={
              proof.quote ? (
                <ProofQuote quote={proof.quote} page={proof.page} target={target} />
              ) : (
                <Link href={target.href}>{target.title}</Link>
              )
            }
            detail={proof.quote ? undefined : target.detail}
            end={<StateTag kind="proof" state={proof.meaning} />}
          />
        );
      })}
    </Rows>
  );
}

export type Targets = Record<string, Target>;
