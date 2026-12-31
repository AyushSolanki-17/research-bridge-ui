# First start and project kinds

A person chooses engineering, research, both or learning, and sees only the screens of that choice.

**Not connected yet.** These screens take their data as props and can be seen only on their preview pages while developing.

| Screen | Preview |
|---|---|
| [`StartView`](../../src/features/start/StartView.tsx): the first choice | `/preview/start/first` |
| [`NewProjectFormView`](../../src/features/projects/new/NewProjectFormView.tsx): kind, name, goal, milestones | `/preview/projects/new` |
| [`ProjectListView`](../../src/features/projects/list/ProjectListView.tsx): active, archived, deleted | `/preview/projects/list` |
| [`OverviewView`](../../src/features/projects/project/OverviewView.tsx): one project in the form of its kind | `/preview/projects/overview` |
| The grouped [`ProjectMenu`](../../src/shell/ProjectMenu.tsx) | `/preview/projects/menu` |

## Rules and limits

- Learning says "Not ready yet" and cannot be chosen.
- An engineering overview has no research part, and a research overview no engineering part. Only a project with both shows the research question and the chain.
- [`menuGroups`](../../src/shell/menuGroups.ts) keeps the groups Plan, Research, Engineering and Project in this order and leaves out an empty one. The running app uses it and lists only screens that work.
- Epics are left out when a project has them turned off.
- The types are in [`project.ts`](../../src/features/projects/data/project.ts) and [`overview.ts`](../../src/features/projects/data/overview.ts). The server does not send all of them yet.

## Checks

`src/features/projects/forms.test.tsx`. By hand: `make try`, open `/preview/start/first` and choose each kind at 1280px and 400px.
