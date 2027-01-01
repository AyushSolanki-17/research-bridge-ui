import Link from "next/link";
import { Button } from "@/components/actions/Button";
import { DataTable } from "@/components/data/DataTable";
import { Icon } from "@/components/icons/Icon";
import { StateTag } from "@/components/records/StateTag";
import { formatDay } from "@/core/dates";
import type { Author, Section } from "./manuscripts";
import styles from "./manuscripts.module.css";

/** The addresses that belong to a section. */
export type SectionLinks = { href?: string; claimsHref?: string };

type Question = { id: string; text: string; href: string };

type TableProps = {
  sections: Section[];
  authors: Author[];
  questions: Question[];
  links: Record<string, SectionLinks>;
  onEdit?: ((section: Section) => void) | undefined;
};

type NameProps = { section: Section; href: string | undefined; question: Question | undefined };

function Name({ section, href, question }: NameProps) {
  const title = `${section.order} ${section.name}`;
  const unsourced = section.sentences_without_source;
  return (
    <span className={styles.name}>
      {href ? <Link href={href}>{title}</Link> : <span>{title}</span>}
      {unsourced > 0 && (
        <span className={styles.note}>
          {unsourced} {unsourced === 1 ? "sentence" : "sentences"} without a source
        </span>
      )}
      {section.read_again && (
        <span className={styles.again}>
          <Icon name="refresh" />
          Read again: a claim changed
        </span>
      )}
      {question ? (
        <span className={styles.note}>
          Question: <Link href={question.href}>{question.text}</Link>
        </span>
      ) : (
        <span className={styles.note}>No question linked</span>
      )}
    </span>
  );
}

function Claims({ section, href }: { section: Section; href: string | undefined }) {
  const count = section.claims.length;
  if (count === 0) return "0";
  const unproved = section.claims_without_proof;
  const words = unproved ? `${count}, ${unproved} without proof` : String(count);
  return href ? <Link href={href}>{words}</Link> : words;
}

export function SectionTable({ sections, authors, questions, links, onEdit }: TableProps) {
  return (
    <DataTable
      label="Sections"
      items={sections.toSorted((first, second) => first.order - second.order)}
      keyOf={(section) => section.id}
      columns={[
        {
          heading: "Section",
          cell: (section) => (
            <Name
              section={section}
              href={links[section.id]?.href}
              question={questions.find((item) => item.id === section.question_id)}
            />
          ),
        },
        {
          heading: "State",
          cell: (section) => (
            <span className={styles.whole}>
              <StateTag kind="section" state={section.state} />
            </span>
          ),
        },
        {
          heading: "Who",
          cell: (section) =>
            authors.find((author) => author.id === section.writer_id)?.name ?? "Not set",
        },
        {
          heading: "Claims",
          cell: (section) => <Claims section={section} href={links[section.id]?.claimsHref} />,
        },
        {
          heading: "Due",
          cell: ({ due }) => (
            <span className={styles.whole}>{due ? formatDay(due) : "Not set"}</span>
          ),
        },
        ...(onEdit
          ? [
              {
                heading: "Plan",
                cell: (section: Section) => (
                  <Button
                    size="small"
                    aria-label={`Edit ${section.order} ${section.name}`}
                    onClick={() => onEdit(section)}
                  >
                    Edit
                  </Button>
                ),
              },
            ]
          : []),
      ]}
    />
  );
}
