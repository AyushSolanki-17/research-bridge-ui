import Link from "next/link";
import { DataTable } from "@/components/ui/DataTable";
import { Icon } from "@/components/ui/Icon";
import { StateTag } from "@/components/ui/StateTag";
import { formatDay } from "@/lib/dates";
import type { Section } from "./manuscripts";
import styles from "./manuscripts.module.css";

/** What is known about a section beyond the plan itself. */
export type SectionDetail = {
  href?: string;
  question?: { text: string; href: string };
  note?: string;
  isChanged?: boolean;
  who?: string;
  due?: string;
  claimsHref?: string;
  unproved?: number;
};

export type SectionDetails = Record<string, SectionDetail>;

function Name({ section, detail }: { section: Section; detail: SectionDetail }) {
  const title = `${section.order} ${section.name}`;
  const { href, question, note, isChanged } = detail;
  return (
    <span className={styles.name}>
      {href ? <Link href={href}>{title}</Link> : <span>{title}</span>}
      {note && <span className={styles.note}>{note}</span>}
      {isChanged && (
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

function Claims({ section, detail }: { section: Section; detail: SectionDetail }) {
  const count = section.claims.length;
  if (count === 0) return "0";
  const words = detail.unproved ? `${count}, ${detail.unproved} without proof` : String(count);
  return detail.claimsHref ? <Link href={detail.claimsHref}>{words}</Link> : words;
}

export function SectionTable({ sections, details }: TableProps) {
  const detailOf = (section: Section) => details[section.id] ?? {};
  return (
    <DataTable
      label="Sections"
      items={sections.toSorted((first, second) => first.order - second.order)}
      keyOf={(section) => section.id}
      columns={[
        {
          heading: "Section",
          cell: (section) => <Name section={section} detail={detailOf(section)} />,
        },
        {
          heading: "State",
          cell: (section) => (
            <span className={styles.whole}>
              <StateTag kind="section" state={section.state} />
            </span>
          ),
        },
        { heading: "Who", cell: (section) => detailOf(section).who ?? "Not set" },
        {
          heading: "Claims",
          cell: (section) => <Claims section={section} detail={detailOf(section)} />,
        },
        {
          heading: "Due",
          cell: (section) => {
            const due = detailOf(section).due;
            return <span className={styles.whole}>{due ? formatDay(due) : "Not set"}</span>;
          },
        },
      ]}
    />
  );
}

type TableProps = { sections: Section[]; details: SectionDetails };
