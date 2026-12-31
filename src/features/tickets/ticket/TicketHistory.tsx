import { Row, Rows } from "@/components/data/Rows";
import { Section } from "@/components/layout/Page";
import { formatMoment } from "@/core/dates";
import type { HistoryLine } from "../data/ticket";

/** Everything that happened to a ticket, newest first. */
export function TicketHistory({ lines }: { lines: HistoryLine[] }) {
  return (
    <Section title="History">
      <Rows>
        {lines.map((line) => (
          <Row
            key={`${line.at} ${line.text}`}
            title={line.text}
            detail={
              <>
                <time dateTime={line.at}>{formatMoment(line.at)}</time>
                {line.changes.length > 0 && <Changes line={line} />}
              </>
            }
          />
        ))}
      </Rows>
    </Section>
  );
}

function Changes({ line }: { line: HistoryLine }) {
  return (
    <details>
      <summary>What changed</summary>
      <dl>
        {line.changes.map((change) => (
          <div key={change.field}>
            <dt>{change.field}</dt>
            <dd>
              <del>{showValue(change.before)}</del> <ins>{showValue(change.after)}</ins>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function showValue(value: HistoryLine["changes"][number]["before"]): string {
  const text = Array.isArray(value) ? value.join(", ") : String(value ?? "");
  return text || "nothing";
}
