# Epics

A person groups tickets across sprints into epics, tracks outcomes, and turns epics off when not needed.

Connected to the server.

| Screen | Address |
|---|---|
| [`EpicsPage`](../../src/features/epics/EpicsPage.tsx): every epic of a project | `/projects/[projectId]/epics` |
| [`EpicDetailPage`](../../src/features/epics/EpicDetailPage.tsx): one epic with sprint groups and outcomes | `/projects/[projectId]/epics/[epicId]` |

## How it works

Pages load epics through [`data/queries.ts`](../../src/features/epics/data/queries.ts) and [`data/api.ts`](../../src/features/epics/data/api.ts), checked by [`data/epic.ts`](../../src/features/epics/data/epic.ts). When a project has `uses_epics: false`, the page renders [`PartOff`](../../src/components/layout/PartOff.tsx) instead of an error.

An epic opened under another project's address says that it is not in this project.

A stopped epic can be resumed.

When epics are on, the ticket page puts a ticket into an epic and links to it.

## Checks

`src/features/epics/epics.test.tsx` and `src/features/epics/epicsPages.test.tsx`.
