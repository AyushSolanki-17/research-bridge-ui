# Projects

A person sees every project, creates one, and keeps its goal, parts and milestones up to date.

| Address | Screen |
|---|---|
| `/projects` | [`ProjectsView`](../../src/features/projects/list/ProjectsView.tsx): each project with its next deadline |
| `/projects/new` | [`NewProjectView`](../../src/features/projects/new/NewProjectView.tsx) |
| `/projects/<id>` | [`ProjectView`](../../src/features/projects/project/ProjectView.tsx) with [`Milestones`](../../src/features/projects/project/Milestones.tsx) |

## How it works

Each page uses the hooks in [`queries.ts`](../../src/features/projects/data/queries.ts). The server answers a change with the whole project, and every part that shows it gets that answer. When it refuses, its message is shown and what was typed stays. Deleting a milestone asks first.

## Rules and limits

- `project.parts` says what to show. The screens never work it out from `kind`.
- The server works out the next deadline and what is overdue.
- The short name is sent in capitals and cannot be edited later.
- There is no way to delete a project yet.
- The pictures of the three kinds ([`KindArt`](../../src/features/projects/new/KindArt.tsx)) show only in [`NewProjectFormView`](../../src/features/projects/new/NewProjectFormView.tsx), which `/preview/projects/new` uses. `/projects/new` does not use it yet.

## Checks

`src/features/projects/projects.test.tsx`. By hand: create a project and add, edit and finish a milestone with only the keyboard.
