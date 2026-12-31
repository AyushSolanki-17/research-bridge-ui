# Code and pull requests

A person sees each pull request with its checks and ticket, the connected repositories, and which runs used each commit.

**Not connected yet.** The screen takes its data as props. See it at `/preview/code/pulls` while developing.

[`CodeView`](../../src/features/code/CodeView.tsx) is the whole screen.

## Rules and limits

- A check with no answer is "Not known". It is never shown as passed.
- When GitHub does not answer, the last state stays and the screen says how old it is.
- "Merged" and "Done" are two different things, and the screen says so.
- The types in [`code.ts`](../../src/features/code/code.ts) may change when the screen is connected.

## Checks

`src/features/code/code.test.tsx`. By hand: `make try`, then open the preview at 1280px and 400px.
