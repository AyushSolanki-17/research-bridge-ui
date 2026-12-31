"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/actions/Button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/useLoaded";
import type { AgentPlaces, Connection, Permission } from "./agents";
import { ConnectionsSide, type Usage } from "./ConnectionsSide";
import { ConnectionsTable } from "./ConnectionsTable";
import { TokenWarnings } from "./TokenWarnings";

export type ConnectionsData = { connections: Connection[]; used_today: Usage[] };

export type ConnectionActions = {
  onAllow: (connectionId: string, permission: Permission, isAllowed: boolean) => void;
  onDisconnect: (connectionId: string) => void;
  onNewToken: (connectionId: string) => void;
};

type ConnectionsViewProps = ConnectionActions & {
  data: Loaded<ConnectionsData>;
  places: AgentPlaces;
  now?: Date;
};

/** Every connected agent, what it may do, and when its token ends. */
export function ConnectionsView({ data, places, now = new Date(), ...rest }: ConnectionsViewProps) {
  return (
    <>
      <PageHeader
        title="Connected agents"
        crumbs={[{ label: "Agents" }, { label: "Connected agents" }]}
        summary="Programs you start yourself. They reach your work through one connection each."
        actions={
          <ButtonLink href={places.connect} variant="primary">
            <Icon name="plug" size={15} />
            Connect an agent
          </ButtonLink>
        }
      />
      <LoadedView data={data} label="Loading your agents…">
        {(value) => <Connections data={value} places={places} now={now} {...rest} />}
      </LoadedView>
    </>
  );
}

type ConnectionsProps = ConnectionActions & {
  data: ConnectionsData;
  places: AgentPlaces;
  now: Date;
};

/** Holds which agent's permissions are open. */
function Connections({ data, places, now, onAllow, onDisconnect, onNewToken }: ConnectionsProps) {
  const [openId, setOpenId] = useState(data.connections[0]?.id);
  const open = data.connections.find((item) => item.id === openId) ?? data.connections[0];
  if (!open) {
    return (
      <EmptyState
        title="No agent is connected"
        action={
          <ButtonLink href={places.connect}>
            <Icon name="plug" size={15} />
            Connect an agent
          </ButtonLink>
        }
      >
        Connect one, and it can take tasks from the queue.
      </EmptyState>
    );
  }
  return (
    <Split
      aside={
        <ConnectionsSide open={open} usage={data.used_today} places={places} onAllow={onAllow} />
      }
    >
      <ConnectionsTable
        connections={data.connections}
        openId={open.id}
        now={now}
        onOpen={setOpenId}
        onDisconnect={onDisconnect}
      />
      <TokenWarnings connections={data.connections} now={now} onNewToken={onNewToken} />
    </Split>
  );
}
