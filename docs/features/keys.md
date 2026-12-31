# Keys for scripts

A person makes a key that lets a script add runs to one project, sees it once, and cancels it.

**Not connected yet.** The section takes its data as props. It is shown on the [record screen](runs.md) and under "Run tracking" in [project settings](settings.md).

## How it works

[`KeySection`](../../src/features/keys/KeySection.tsx) lists the keys beside the server's address. "Make a key" opens a form in place with a name and an end date, 90 days ahead unless changed.

## Rules and limits

- The secret is shown once, with a copy button and the words "You cannot see it again".
- A key that ends within 14 days says "Ends soon". A past one says "Ended".
- Cancelling a key asks first.
- The types and date rules are in [`keys.ts`](../../src/features/keys/keys.ts).

## Checks

`src/features/runs/record.test.tsx`. By hand: `make try`, then open `/preview/runs/record` and `/preview/settings/project`.
