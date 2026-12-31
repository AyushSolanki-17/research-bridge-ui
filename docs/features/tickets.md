# Ticket board and tickets

A person moves tickets through To do, In progress, Review and Done, by dragging or with buttons, and opens a ticket to read and change it.

| Address | Screen |
|---|---|
| `/projects/<id>/board` | [`BoardView`](../../src/features/tickets/board/BoardView.tsx). `side`, `sprint` and `can_start` in the address are the filter |
| `/projects/<id>/tickets` | [`TicketListView`](../../src/features/tickets/list/TicketListView.tsx): every ticket in one table |
| `/projects/<id>/tickets/<id>` | [`TicketView`](../../src/features/tickets/ticket/TicketView.tsx) with its history |

## How it works

1. [`BoardPage`](../../src/features/tickets/board/BoardPage.tsx) loads the project and the tickets that fit the filter, with the hooks in [`queries.ts`](../../src/features/tickets/data/queries.ts).
2. A dragged card, or one of its buttons, moves at once while the server decides.
3. If the server agrees, all tickets load again, because one move can free others. If it refuses, the card goes back and a popup says why.
4. [`TicketDialog`](../../src/features/tickets/TicketDialog.tsx) adds and edits. A person names other tickets by number, such as `RB-1, RB-2`. An unknown number is named beside its field.

## Rules and limits

- The server decides every move. The app does not repeat its rules.
- Every drag has a button. With a pointer, a card's buttons appear when it is pointed at or focused. On touch screens they always show, and dragging does not work.
- After a button, the focus stays on the card, or goes to the heading when the card leaves the filter.
- A side has a word and a shape, not only a colour. The reason is shown only when the project uses research.
- A change sends the version that the person saw. When the server says it is old, what was typed stays.
- With a filter, "down" from the second last card goes to the end of the whole column.
- The server sends all tickets of a project at once, so a very large project loads slowly.
- The table cannot be sorted or filtered yet.

## Checks

`src/features/tickets/tickets.test.tsx`. The table has no test of its own. By hand: drag between and inside columns.
