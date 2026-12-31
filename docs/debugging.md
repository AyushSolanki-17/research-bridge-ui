# Debugging

Start here when something is wrong. The [debug-problem skill](../.agents/skills/debug-problem/SKILL.md) has the full method.

## First five minutes

1. Open the browser's developer tools. Read the first error in the Console, then the failed request in Network.
2. Is the answer from `/api` wrong? Then the problem is in `research-bridge-ai`, not here.
3. Run `npm run check`. Does it already fail?
4. Run `git log --oneline -10`. What changed last?

## Useful commands

| To | Run |
|---|---|
| Start the app | `npm run dev`, then open http://localhost:3000 |
| Run one test file while you edit | `npx vitest src/features/paper-search/paper/PaperPage.test.tsx` |
| Correct formatting and simple problems | `npm run fix` |
| Find the commit that broke it | `git bisect start`, then mark commits `good` or `bad` |

## Browser tests

`make e2e api=<address>` builds the app and uses it in Chrome on a real server. Start that server with `make try` in `research-bridge-ai`. Port 8000 is refused, because the tests write projects. A failed test names a trace: `npx playwright show-trace <file>`. Pictures of each screen are in `.e2e/`.

## Known problems

| You see | Cause | Do |
|---|---|---|
| "The server cannot be reached" | The backend is not running on port 8000 | Run `make start` in `research-bridge-ai` |
| "The server sent something this app does not understand (state)" | The API and the schema of that field differ | Compare the answer in Network with the schema in the feature's `data/` |
| A script or image is blocked, with "Content Security Policy" in the Console | It comes from another place than this app | Serve it from the app. Do not loosen [`securityHeaders.ts`](../src/server/securityHeaders.ts) |
| `known-problems.txt` in a failed test | You repaired or moved a file on the list | Lower or remove its line |
| "Open Research Bridge at http://localhost:3000…" | The app was opened under another name | Use one of those addresses |
| An error with a request ID | The server refused or failed | Search for the ID in the server's window |
