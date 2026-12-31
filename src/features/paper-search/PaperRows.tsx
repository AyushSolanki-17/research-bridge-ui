import Link from "next/link";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { byline, citationCount, type PaperSummary, titleOf } from "./data/paper";

export function PaperRows({ papers }: { papers: PaperSummary[] }) {
  return (
    <Rows>
      {papers.map((paper) => (
        <Row
          key={paper.id}
          title={<Link href={`/papers/${paper.id}`}>{titleOf(paper)}</Link>}
          detail={byline(paper)}
          end={
            <>
              {paper.retracted && <Tag tone="red">Retracted</Tag>}
              <Tag>{citationCount(paper)}</Tag>
            </>
          }
        />
      ))}
    </Rows>
  );
}
