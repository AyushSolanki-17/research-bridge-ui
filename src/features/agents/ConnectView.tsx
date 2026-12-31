"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader, Split } from "@/components/layout/Page";
import { Tabs } from "@/components/layout/Tabs";
import type { Loaded } from "@/core/api/useLoaded";
import { type AgentPlaces, PERMISSIONS } from "./agents";
import { ConnectSide } from "./ConnectSide";
import { GrantStep, RunStep, TestStep } from "./ConnectSteps";
import { AGENT_NAMES, type ConnectData, type Grant, type Setup } from "./connect";

type ConnectViewProps = {
  data: Loaded<ConnectData>;
  places: AgentPlaces;
  onMakeToken: (agent: Setup["agent"], grant: Grant) => void;
  /** A token that was just made. It is shown once. */
  newToken?: string | undefined;
};

/** Three steps to connect one agent: run a command, choose what it may do, and test it. */
export function ConnectView({ data, places, onMakeToken, newToken }: ConnectViewProps) {
  return (
    <>
      <PageHeader
        title="Connect an agent"
        crumbs={[{ label: "Agents" }, { label: "Connect" }]}
        summary="About 2 minutes. It sees only the projects you choose."
        actions={
          <ButtonLink href={places.queue} variant="primary">
            Go to the queue
          </ButtonLink>
        }
      />
      <LoadedView data={data} label="Loading the commands…">
        {(value) => (
          <Steps data={value} places={places} onMakeToken={onMakeToken} newToken={newToken} />
        )}
      </LoadedView>
    </>
  );
}

type StepsProps = Omit<ConnectViewProps, "data"> & { data: ConnectData };

/** Holds the grant and the open agent, so that they stay while the person moves between tabs. */
function Steps({ data, places, onMakeToken, newToken }: StepsProps) {
  const [agent, setAgent] = useState(data.setups[0]?.agent ?? "claude-code");
  const [grant, setGrant] = useState<Grant>({
    permissions: PERMISSIONS.map((permission) => permission.id),
    projects_id: data.projects[0]?.id ?? "",
  });
  const tabs = data.setups.map((setup) => ({
    id: setup.agent,
    label: AGENT_NAMES[setup.agent],
    content: (
      <>
        <RunStep setup={setup} />
        <GrantStep projects={data.projects} grant={grant} onChange={setGrant} />
        <TestStep setup={setup} places={places} />
      </>
    ),
  }));
  return (
    <Split
      aside={
        <ConnectSide
          places={places}
          newToken={newToken}
          onMakeToken={() => onMakeToken(agent, grant)}
        />
      }
    >
      <Tabs
        label="Agent"
        tabs={tabs}
        onChoose={(id) => {
          const opened = data.setups.find((setup) => setup.agent === id);
          if (opened) setAgent(opened.agent);
        }}
      />
    </Split>
  );
}
