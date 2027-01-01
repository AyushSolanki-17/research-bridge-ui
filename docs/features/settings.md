# Project settings and preferences

A person changes a project's name, short name, type, epics toggle, and archives or deletes it.

Connected to the server.

| Screen | Address |
|---|---|
| [`ProjectSettingsPage`](../../src/features/settings/ProjectSettingsPage.tsx): name, type, archive and delete | `/projects/[projectId]/settings` |

## How it works

`ProjectSettingsPage` uses [`useChangeProject`, `useArchiveProject`, `useUnarchiveProject`, and `useDeleteProject`](../../src/features/projects/data/queries.ts). Changing the project type explains which screens will be hidden and that nothing is deleted. Deleting requires typing the project's short name.

Repositories and run keys are not shown until the app can save them.

## Checks

`src/features/settings/settings.test.tsx` and `src/features/epics/epicsPages.test.tsx`.
