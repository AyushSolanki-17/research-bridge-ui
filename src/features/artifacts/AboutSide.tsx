import { Row, Rows } from "@/components/data/Rows";
import { SelectField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import screen from "@/components/layout/screen.module.css";
import type { AddData } from "./add";
import { KIND_NAMES, type Kind } from "./artifacts";
import type { Draft } from "./draft";

type AboutSideProps = { data: AddData; draft: Draft; onChange: (part: Partial<Draft>) => void };

const KINDS: Kind[] = ["report", "decision_record", "spec", "diagram", "guide", "other"];

/** Where the artifact belongs, and what is checked before it is kept. */
export function AboutSide({ data, draft, onChange }: AboutSideProps) {
  return (
    <>
      <Section title="About it">
        <SelectField
          label="Folder"
          value={draft.kind}
          onChange={(event) => {
            const kind = KINDS.find((item) => item === event.target.value);
            if (kind) onChange({ kind });
          }}
        >
          {KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {KIND_NAMES[kind].folder}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="For"
          value={draft.ticket_id}
          onChange={(event) => onChange({ ticket_id: event.target.value })}
        >
          {data.tickets.map((ticket) => (
            <option key={ticket.id} value={ticket.id}>
              {ticket.label}
            </option>
          ))}
          <option value="">No ticket</option>
        </SelectField>
        <SelectField
          label="Agents may read it"
          value={draft.agents_may_read ? "linked" : "never"}
          onChange={(event) => onChange({ agents_may_read: event.target.value === "linked" })}
        >
          <option value="linked">When their ticket links to it</option>
          <option value="never">Never</option>
        </SelectField>
      </Section>
      <Section title="We check first">
        <Rows>
          <Row
            title={
              <span className={screen.track}>
                <Icon name="key" size={14} />
                Passwords and keys
              </span>
            }
            detail="We stop if we find one"
          />
          <Row
            title={
              <span className={screen.track}>
                <Icon name="listChecks" size={14} />
                The required parts
              </span>
            }
            detail="From its template"
          />
        </Rows>
      </Section>
    </>
  );
}
