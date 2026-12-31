import Link from "next/link";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import type { QuestionDetail } from "./task";

export function QuestionSide({ detail }: { detail: QuestionDetail }) {
  return (
    <>
      <Section title="What it already tried">
        {detail.tried.length === 0 && <Note>It did not report any attempt.</Note>}
        {detail.tried.length > 0 && (
          <Rows>
            {detail.tried.map((item) => (
              <Row
                key={item.id}
                title={item.label}
                detail={item.detail}
                end={
                  item.result === "failed" ? (
                    <Tag tone="red" icon="circleX">
                      Failed
                    </Tag>
                  ) : (
                    <Tag icon="minus">Not used</Tag>
                  )
                }
              />
            ))}
          </Rows>
        )}
      </Section>
      <Section title="What waits">
        {detail.waits.length === 0 && <Note>Nothing else waits for this.</Note>}
        {detail.waits.length > 0 && (
          <Rows>
            {detail.waits.map((item) => (
              <Row
                key={item.key}
                title={<Link href={item.href}>{`${item.key} ${item.title}`}</Link>}
                detail={item.detail}
                end={
                  item.state === "blocked" ? (
                    <Tag tone="red" icon="octagonAlert">
                      Blocked
                    </Tag>
                  ) : (
                    <Tag icon="hourglass">Waiting</Tag>
                  )
                }
              />
            ))}
          </Rows>
        )}
      </Section>
    </>
  );
}
