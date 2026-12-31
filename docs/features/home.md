# Home

A person sees what needs a decision, what is blocked, what is due and what changed last, across all projects. It is the first screen, at `/`.

## How it works

[`HomeView`](../../src/features/home/HomeView.tsx) loads four lists from the server. An item opens its ticket, or its project when it has no ticket.

## Rules and limits

- The server chooses the items, their order and their words, so new kinds of items appear without a change here.
- An empty list says that nothing waits.
- It loads again when the person returns to the window, not while it is only watched.

## Checks

`src/features/home/home.test.tsx`. By hand: move a ticket to Review and find it here.
