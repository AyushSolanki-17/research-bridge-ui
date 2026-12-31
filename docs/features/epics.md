# Epics

A person sees the big goals that run over several sprints.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | Preview |
|---|---|
| [`EpicListView`](../../src/features/epics/EpicListView.tsx): every epic | `/preview/epics/list` |
| [`EpicView`](../../src/features/epics/EpicView.tsx): goal, tickets by sprint, what came out, stop when | `/preview/epics/epic` |

The ticket page can show a ticket's epic, notes, claims, runs and artifacts with [`TicketRecords`](../../src/features/tickets/ticket/TicketRecords.tsx) (`/preview/tickets/records`). The real page shows them once the server sends `linked`.

## Rules and limits

- The server works out an epic's state from its tickets.
- A project with epics turned off shows a short explanation. Nothing is deleted.

## Fields that the server must add

The screens expect these, and the server does not send them yet. An epic also has `question_id` and `decision_id`. A ticket with its history also has `linked`: `epic`, `notes`, `claims`, `runs` and `artifacts`, each a list of `id`, `title`, `detail` and, for a note, `paper_id`.

## Checks

`src/features/epics/epics.test.tsx`. By hand: `make try`, then open the previews at 1280px and 400px, in light and dark.
