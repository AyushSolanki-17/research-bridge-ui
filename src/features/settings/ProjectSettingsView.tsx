"use client";

import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader, Split } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import type { KeyRequest, NewKey } from "@/features/keys";
import { KeySection } from "@/features/keys";
import { Repositories } from "./Connections";
import { ArchiveSection, DeleteSection, RestoreSection } from "./DangerSections";
import { NameAndType } from "./NameAndType";
import type { ProjectSettings, SettingsDetails } from "./settings";

export type ProjectSettingsActions = {
  onSave: (details: SettingsDetails) => void;
  onConnect?: () => void;
  onDisconnect?: (id: string) => void;
  onMakeKey?: (request: KeyRequest) => void;
  onRevokeKey?: (id: string) => void;
  onArchive: () => void;
  onUnarchive: () => void;
  onDelete: (shortName: string) => void;
  onRestore?: () => void;
};

type ProjectSettingsViewProps = ProjectSettingsActions & {
  data: Loaded<ProjectSettings>;
  /** A key that was just made. It is shown once. */
  newKey?: NewKey;
};

/** Name, type, repositories, keys for scripts, archive and delete of one project. */
export function ProjectSettingsView({ data, newKey, ...actions }: ProjectSettingsViewProps) {
  return (
    <>
      <PageHeader title="Project settings" />
      <LoadedView data={data} label="Loading the settings…">
        {(settings) => (
          <Split
            aside={
              settings.state === "deleted" && actions.onRestore ? (
                <RestoreSection onRestore={actions.onRestore} />
              ) : (
                <>
                  <ArchiveSection settings={settings} {...actions} />
                  <DeleteSection settings={settings} onDelete={actions.onDelete} />
                </>
              )
            }
          >
            <NameAndType settings={settings} onSave={actions.onSave} />
            <Connected settings={settings} newKey={newKey} {...actions} />
          </Split>
        )}
      </LoadedView>
    </>
  );
}

type ConnectedProps = Partial<ProjectSettingsActions> & {
  settings: ProjectSettings;
  newKey?: NewKey | undefined;
};

/** Repositories and run keys. Each is left out where nothing can save it yet. */
function Connected({ settings, newKey, ...actions }: ConnectedProps) {
  const { onConnect, onDisconnect, onMakeKey, onRevokeKey } = actions;
  return (
    <>
      {onConnect && onDisconnect && (
        <Repositories
          repositories={settings.repositories}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
        />
      )}
      {onMakeKey && onRevokeKey && (
        <KeySection
          title="Run tracking"
          keys={settings.keys}
          serverAddress={settings.server_address}
          newKey={newKey}
          onMakeKey={onMakeKey}
          onRevokeKey={onRevokeKey}
        />
      )}
    </>
  );
}
