/** What other features and the shell may use. Everything else in this folder is private. */

export { KIND_NAMES, type Part, type Project, type ProjectKind } from "./data/project";
export {
  projectKey,
  useArchiveProject,
  useChangeProject,
  useDeleteProject,
  useProject,
  useProjects,
  useProjectsByState,
  useRestoreProject,
  useUnarchiveProject,
} from "./data/queries";
