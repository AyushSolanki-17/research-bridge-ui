import { Button } from "@/components/actions/Button";
import { type Column, DataTable } from "@/components/data/DataTable";
import { Tag } from "@/components/data/Tag";
import { formatDay } from "@/core/dates";
import { ago, type Connection, isActive, mayWords } from "./agents";
import styles from "./agents.module.css";

type ConnectionsTableProps = {
  connections: Connection[];
  openId: string;
  now: Date;
  onOpen: (connectionId: string) => void;
  onDisconnect: (connectionId: string) => void;
};

function signIn(connection: Connection): string {
  if (!connection.ends_at) return "Signed in";
  return `Token, ends ${formatDay(connection.ends_at.slice(0, 10))}`;
}

function lastUsed(connection: Connection, now: Date) {
  const quiet = connection.no_news_tasks;
  return (
    <span className={styles.stacked}>
      {isActive(connection, now) && (
        <Tag tone="blue" icon="circleDot">
          Active
        </Tag>
      )}
      <span>{connection.last_used_at ? ago(connection.last_used_at, now) : "Never"}</span>
      {quiet > 0 && <small>{`${quiet} ${quiet === 1 ? "task" : "tasks"} with no news`}</small>}
    </span>
  );
}

/** One row for each agent. Its name opens what it may do. */
export function ConnectionsTable(props: ConnectionsTableProps) {
  const { connections, openId, now, onOpen, onDisconnect } = props;
  const columns: Column<Connection>[] = [
    {
      heading: "Agent",
      cell: (item) => (
        <span className={styles.stacked}>
          <button
            type="button"
            className={styles.open}
            aria-pressed={item.id === openId}
            onClick={() => onOpen(item.id)}
          >
            {item.agent}
          </button>
          <small>{signIn(item)}</small>
        </span>
      ),
    },
    { heading: "Where", cell: (item) => item.computer },
    { heading: "Projects", cell: (item) => item.projects.join(", ") },
    { heading: "May", cell: (item) => mayWords(item.permissions) },
    { heading: "Last used", cell: (item) => lastUsed(item, now) },
    {
      heading: "Disconnect",
      isHeadingHidden: true,
      cell: (item) => (
        <Button
          size="small"
          aria-label={`Disconnect ${item.agent} on ${item.computer}`}
          onClick={() => onDisconnect(item.id)}
        >
          Disconnect
        </Button>
      ),
    },
  ];
  return (
    <DataTable
      label="Connected agents"
      items={connections}
      columns={columns}
      keyOf={(item) => item.id}
    />
  );
}
