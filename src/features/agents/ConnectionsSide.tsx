import Link from "next/link";
import { KeyFacts, Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Choice } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
import {
  type AgentPlaces,
  type Connection,
  NEVER_ALLOWED,
  PERMISSIONS,
  type Permission,
} from "./agents";
import styles from "./agents.module.css";

export type Usage = { agent: string; calls: number };

type ConnectionsSideProps = {
  open: Connection;
  usage: Usage[];
  places: AgentPlaces;
  onAllow: (connectionId: string, permission: Permission, isAllowed: boolean) => void;
};

export function ConnectionsSide({ open, usage, places, onAllow }: ConnectionsSideProps) {
  return (
    <>
      <Section title={`${open.agent} may`}>
        {PERMISSIONS.map((permission) => (
          <Choice
            key={`${open.id}-${permission.id}`}
            type="checkbox"
            isSwitch
            checked={open.permissions.includes(permission.id)}
            onChange={(event) => onAllow(open.id, permission.id, event.target.checked)}
            label={permission.label}
          />
        ))}
      </Section>
      <Section title="No agent may ever">
        <Rows>
          {NEVER_ALLOWED.map((action) => (
            <Row
              key={action}
              title={
                <span className={styles.asked}>
                  <Icon name="cross" size={16} />
                  {action}
                </span>
              }
            />
          ))}
        </Rows>
      </Section>
      <Section title="Used today">
        {usage.length === 0 && <Note>No calls today.</Note>}
        <KeyFacts
          facts={usage.map((item) => ({ name: item.agent, value: `${item.calls} calls` }))}
        />
        <Link href={places.activity}>See the activity log</Link>
      </Section>
    </>
  );
}
