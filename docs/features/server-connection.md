# Server connection

The browser talks to the web app only, which passes `/api` requests to the Python server. Every problem is shown with its request ID.

## How it works

1. A feature's `api.ts` calls [`request`](../../src/core/api/request.ts).
2. The [route](../../src/app/api/[...path]/route.ts) checks the request with [`gate.ts`](../../src/server/gate.ts) and passes it to `API_URL`, by default `http://127.0.0.1:8000`.
3. A refusal or failure becomes a `RequestError`, shown by [`ErrorMessage`](../../src/components/feedback/Messages.tsx).

## Rules and limits

- The server has no sign-in. So the web app listens only on 127.0.0.1, answers only to the names `localhost` and `127.0.0.1`, and refuses changes sent by another website. Never host it for others.
- Nothing but `request` and the route calls `fetch`.
- A screen that is already loaded stays when loading it again fails with no answer or a server error, so typed text is not lost. It can then show old records.
- Types of answers are written by hand, beside each feature's `api.ts`, and not checked while running.

## Checks

`src/server/gate.test.ts`, `src/core/api/request.test.ts` and `src/shell/NotFoundView.test.tsx`. By hand: stop the server and reload.
