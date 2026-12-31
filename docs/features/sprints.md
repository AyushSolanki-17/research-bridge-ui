# Sprints

A person sees which sprints can start and which wait, adds sprints and changes their order, at `/projects/<id>/sprints`. A sprint opens the board with only its tickets.

## How it works

1. The server gives each sprint a status, a column and what it waits for. The app never works these out.
2. [`SprintStages`](../../src/features/sprints/SprintStages.tsx) shows one stage for each column, from left to right. The list below says the same in words and holds the buttons.

## Rules and limits

- Nobody sets a status. Finishing one sprint frees the next.
- Stages show order, not which sprint needs which. A waiting sprint says in words what it waits for.
- Tickets are put into a sprint in the ticket's own window.
- A sprint cannot be deleted yet.

## Checks

`src/features/sprints/sprints.test.tsx`. By hand: open the sprints of a project whose tickets need each other.
