# Sprints

A person sees which sprints can start and which wait, adds sprints and changes their order, at `/projects/<id>/sprints`. A sprint opens the board with only its tickets.

## How it works

1. The server gives each sprint a status, a column and what it waits for. The app never works these out.
2. [`SprintStages`](../../src/features/sprints/list/SprintStages.tsx) shows one stage for each column, from left to right. The list below says the same in words and holds the buttons.

3. [`SprintsPage`](../../src/features/sprints/list/SprintsPage.tsx) loads and saves with the hooks in [`queries.ts`](../../src/features/sprints/data/queries.ts), and `SprintsView` shows it. This feature is the model for others.

## Rules and limits

- Nobody sets a status. Finishing one sprint frees the next.
- Stages show order, not which sprint needs which. A waiting sprint says in words what it waits for.
- Tickets are put into a sprint in the ticket's own window.
- A sprint cannot be deleted yet.

## Planning screens (not connected)

These take their data as props and can be seen only on their preview pages. The running sprints page is still `SprintsView`.

| Screen | For | Preview |
|---|---|---|
| [`SprintFlowView`](../../src/features/sprints/timeline/SprintFlowView.tsx) | What can run together and what waits | `/preview/sprints/flow` |
| [`SprintDetailView`](../../src/features/sprints/sprint/SprintDetailView.tsx) | One sprint, its epic, tickets, branches and pull requests | `/preview/sprints/sprint` |
| [`FinishSprintView`](../../src/features/sprints/sprint/FinishSprintView.tsx) | Where unfinished tickets go | `/preview/sprints/finish` |
| [`TimelineView`](../../src/features/sprints/timeline/TimelineView.tsx) | Sprints, milestones and paper deadlines, also as a list | `/preview/sprints/timeline` |

The timeline can be shown by month or by week. Its warning offers "See options", which has no screen yet. A sprint cannot be finished while an agent works on one of its tickets. Tests: `src/features/sprints/plan.test.tsx`.

## Checks

`src/features/sprints/sprints.test.tsx`. By hand: open the sprints of a project whose tickets need each other.
