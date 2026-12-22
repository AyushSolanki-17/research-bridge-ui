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
| Start the app | `npm run dev`, then open http://localhost:5173 |
| Run one test file while you edit | `npx vitest --environment jsdom src/PaperPage.test.tsx` |
| Correct formatting and simple problems | `npm run fix` |
| Find the commit that broke it | `git bisect start`, then mark commits `good` or `bad` |

## Known problems

| You see | Cause | Do |
|---|---|---|
| "The server cannot be reached. Try again." | The backend is not running on port 8000 | Start `research-bridge-ai` |
