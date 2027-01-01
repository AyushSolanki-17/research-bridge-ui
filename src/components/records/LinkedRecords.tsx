import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import styles from "./LinkedRecords.module.css";

export type LinkedRecord = {
  id: string;
  linkId?: string | null;
  title: string;
  /** Left out when this kind of record does not have a screen yet. */
  href?: string | undefined;
  detail?: string;
  /** Usually a state tag. */
  end?: ReactNode;
};

export type RecordGroup = { kind: string; records: LinkedRecord[] };

type LinkedRecordsProps = {
  title?: string;
  groups: RecordGroup[];
  /** Left out when the person cannot add a link. */
  onAdd?: () => void;
  /** Removes a stored link by its link ID. */
  onRemove?: (linkId: string) => void;
};

/** The records linked to the open one, grouped by kind. An empty group is left out. */
export function LinkedRecords({
  title = "Linked records",
  groups,
  onAdd,
  onRemove,
}: LinkedRecordsProps) {
  const filled = groups.filter((group) => group.records.length > 0);
  const add = onAdd && (
    <Button size="small" onClick={onAdd}>
      <Icon name="plus" />
      Add a link
    </Button>
  );
  return (
    <Section title={title} actions={add}>
      {filled.length === 0 && <Note>Nothing is linked yet.</Note>}
      {filled.map((group) => (
        <div key={group.kind} className={styles.group}>
          <h3 className={styles.kind}>{group.kind}</h3>
          <Rows>
            {group.records.map((record) => (
              <Row
                key={record.id}
                title={record.href ? <Link href={record.href}>{record.title}</Link> : record.title}
                detail={record.detail}
                end={
                  <>
                    {record.end}
                    {record.linkId && onRemove && (
                      <Button
                        size="small"
                        variant="ghost"
                        aria-label={`Remove link to ${record.title}`}
                        onClick={() => onRemove(record.linkId as string)}
                      >
                        Remove
                      </Button>
                    )}
                  </>
                }
              />
            ))}
          </Rows>
        </div>
      ))}
    </Section>
  );
}
