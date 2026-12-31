# Home

A person sees what needs a decision, what is blocked, what is due and what changed last, across all projects. It is the first screen, at `/`.

## How it works

[`HomePage`](../../src/features/home/home/HomePage.tsx) loads four lists from the server, and [`HomeView`](../../src/features/home/home/HomeView.tsx) shows them. An item opens its ticket, or its project when it has no ticket.

## Rules and limits

- The server chooses the items, their order and their words, so new kinds of items appear without a change here.
- An empty list says that nothing waits.
- It loads again when the person returns to the window, not while it is only watched.

## The day's decisions (screen only)

[`TodayView`](../../src/features/home/today/TodayView.tsx) shows every decision that waits, the first one in full, in the order the server returns them, with what is blocked, due and running. It can be narrowed to research or engineering, permission requests are marked, an answer can be undone, and a new account sees how to start a project. It is **not connected**: the running home page is still [`HomeView`](../../src/features/home/home/HomeView.tsx). See it at `/preview/home/today`. Tests: `src/features/home/today/today.test.tsx`.

## Checks

`src/features/home/home/home.test.tsx`. By hand: move a ticket to Review and find it here.
