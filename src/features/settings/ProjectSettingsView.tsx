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
  onConnect: () => void;
  onDisconnect: (id: string) => void;
  onMakeKey: (request: KeyRequest) => void;
  onRevokeKey: (id: string) => void;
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
            <Repositories repositories={settings.repositories} {...actions} />
            <KeySection
              title="Run tracking"
              keys={settings.keys}
              serverAddress={settings.server_address}
              newKey={newKey}
              {...actions}
            />
          </Split>
        )}
      </LoadedView>
    </>
  );
}
