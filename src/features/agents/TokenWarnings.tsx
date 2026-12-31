import { Button } from "@/components/actions/Button";
import { Icon } from "@/components/icons/Icon";
import { type Connection, daysLeft } from "./agents";
import styles from "./agents.module.css";

const WARN_DAYS = 30;

type TokenWarningsProps = {
  connections: Connection[];
  now: Date;
  onNewToken: (connectionId: string) => void;
};

function headline(agent: string, days: number): string {
  if (days <= 0) return `${agent}’s token has ended`;
  return `${agent}’s token ends in ${days} ${days === 1 ? "day" : "days"}`;
}

/** Tokens that end soon or have ended, each with the way to make a new one. */
export function TokenWarnings({ connections, now, onNewToken }: TokenWarningsProps) {
  return connections.map((connection) => {
    if (!connection.ends_at) return null;
    const days = daysLeft(connection.ends_at, now);
    if (days > WARN_DAYS) return null;
    return (
      <div key={connection.id} className={`${styles.note} ${styles.warn} ${styles.banner}`}>
        <Icon name="warning" size={16} />
        <div>
          <b>{headline(connection.agent, days)}</b>
          <span>
            {days <= 0 ? "It can read" : "After that it can read"} and report nothing until you make
            a new one.
          </span>
          <Button size="small" onClick={() => onNewToken(connection.id)}>
            Make a new token
          </Button>
        </div>
      </div>
    );
  });
}
