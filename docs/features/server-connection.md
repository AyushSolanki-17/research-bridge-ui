# Server connection

The browser talks to the web app only, which passes `/api` requests to the Python server. A failure is explained in plain words, in the place where it matters.

## How it works

1. A feature's `data/api.ts` calls [`request`](../../src/core/api/request.ts) with a schema for the answer.
2. [`forward`](../../src/server/forward.ts) checks the request with [`gate.ts`](../../src/server/gate.ts) and passes it to `API_URL`, by default `http://127.0.0.1:8000`.
3. A refusal or failure becomes an [`ApiError`](../../src/core/errors/ApiError.ts) with a kind. [`errorGuide.ts`](../../src/core/errors/errorGuide.ts) has the words.

| What fails | What a person sees |
|---|---|
| One field of a form | The reason beside the field, which takes the focus |
| Saving a form | The reason in the form. Everything typed stays |
| Loading a part | The reason in its place, with "Try again" |
| A page's record is missing | A page that says so, with a way out |
| A quick action, such as moving a card | A popup that stays until it is closed |
| The server is off | A bar at the top. It leaves by itself when the server is back |
| The app itself | A page that says so, with "Try again". The menu keeps working |

The request ID is under "Details", to find the server's log lines.

## Rules and limits

- The server has no sign-in. So the web app listens only on 127.0.0.1, answers only to the names `localhost` and `127.0.0.1`, and refuses changes sent by another website. Never host it for others.
- Only scripts of the app itself run, and no other site can show the app inside itself. [`proxy.ts`](../../src/proxy.ts) sets these headers on every page. Inline styles are allowed, because charts need them.
- A read is tried again twice when the server is off or starting, then every five seconds. A change is never sent again by itself.
- When a change gets no answer, nobody knows whether it was saved. The message says to check first.
- A screen that is already loaded stays when loading it again fails, so typed text is not lost. It can then show old records.
- An answer of the wrong shape is refused, with the name of the wrong field but never its value.

## Checks

The tests beside the files in `src/core`, `src/server` and `src/components/forms`, with `src/shell/AppProviders.test.tsx`. By hand: stop the server while a form is open, save, start the server and save again.
