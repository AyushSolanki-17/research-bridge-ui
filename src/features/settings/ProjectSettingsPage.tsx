"use client";

import { useRouter } from "next/navigation";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import {
  useArchiveProject,
  useChangeProject,
  useDeleteProject,
  useProject,
  useRestoreProject,
  useUnarchiveProject,
} from "@/features/projects";
import { ProjectSettingsView } from "./ProjectSettingsView";

/** Page: name, type, archive and delete settings for one project. */
export function ProjectSettingsPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const project = useProject(projectId);
  const change = useChangeProject(projectId);
  const archive = useArchiveProject(projectId);
  const unarchive = useUnarchiveProject(projectId);
  const remove = useDeleteProject(projectId);
  const restore = useRestoreProject(projectId);

  const data =
    project.status === "ready"
      ? {
          status: "ready" as const,
          value: {
            name: project.value.name,
            short_name: project.value.short_name,
            kind: project.value.kind,
            uses_epics: project.value.uses_epics ?? true,
            state: project.value.state ?? ("active" as const),
            repositories: [],
            keys: [],
            server_address: "",
          },
        }
      : project;

  return (
    <>
      <ProjectSettingsView
        data={data}
        onSave={(details) => {
          change.mutate({
            name: details.name,
            kind: details.kind,
            uses_epics: details.uses_epics,
          });
        }}
        onConnect={() => undefined}
        onDisconnect={() => undefined}
        onMakeKey={() => undefined}
        onRevokeKey={() => undefined}
        onArchive={() => archive.mutate()}
        onUnarchive={() => unarchive.mutate()}
        onDelete={(shortName) => {
          remove.mutate(shortName, { onSuccess: () => router.push("/projects") });
        }}
        onRestore={() => restore.mutate()}
      />
      {change.error instanceof Error && <ErrorPanel error={change.error} />}
    </>
  );
}
