# Projects

A person sees every project, creates one, and keeps its goal, parts and milestones up to date.

| Address | Screen |
|---|---|
| `/projects` | [`ProjectsView`](../../src/features/projects/list/ProjectsView.tsx): each project with its next deadline |
| `/projects/new` | [`NewProjectView`](../../src/features/projects/new/NewProjectView.tsx) |
| `/projects/<id>` | [`ProjectView`](../../src/features/projects/project/ProjectView.tsx) with [`Milestones`](../../src/features/projects/project/Milestones.tsx) |

## How it works

A screen loads with `useLoaded`. A change goes through `useAction` to [`api.ts`](../../src/features/projects/data/api.ts). The server answers with the whole project, and the screen shows that answer. When it refuses, its message is shown and what was typed stays.

## Rules and limits

- `project.parts` says what to show. The screens never work it out from `kind`.
- The server works out the next deadline and what is overdue.
- The short name is sent in capitals and cannot be edited later.
- There is no way to delete a project yet.

## Checks

`src/features/projects/projects.test.tsx`. By hand: create a project and add, edit and finish a milestone with only the keyboard.
