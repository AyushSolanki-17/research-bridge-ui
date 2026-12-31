# Architecture

A Next.js app (App Router). It holds no data: it shows what the Python server returns.

```text
src/app/<address>/page.tsx --> SprintsPage --> data/queries.ts --> data/api.ts --> core/api/request.ts
                                    |                                                     |
                               SprintsView                     src/app/api --> server/forward.ts --> Python server
```

## Folders

Imports go down this list only.

| Folder | Job |
|---|---|
| `src/app` | Addresses, the root layout, the crash pages and the way to the API. No screen logic |
| `src/shell` | The frame around every screen, the popups, the bar for a server that is off, and the preview tools |
| `src/features` | One folder for each area of the product |
| `src/components` | [Shared parts](features/shared-parts.md), grouped by what they are for |
| `src/core` | Requests, errors, dates and safe links. No screens |
| `src/server` | Runs on the web server only: settings, the request check, security headers. Browser code cannot import it |
| `src/styles` | Colour sets and base styles |
| `src/testing` | A fake server, a stand-in for the router, and the [architecture test](../src/testing/architecture/rules.ts) |

## A feature

[`sprints`](../src/features/sprints) is the model to copy.

| File | Holds |
|---|---|
| `index.ts` | What other features may use |
| `data/<name>.ts` | Zod schemas, the types made from them, and plain rules |
| `data/api.ts` | One function for each request |
| `data/queries.ts` | One hook for each read or change |
| `<screen>/<Name>Page.tsx` | Reads the address, calls the hooks, gives everything to one view |
| `<screen>/<Name>View.tsx` | Shows what it gets and reports what the person does |

A screen that waits for its server part is only a view with made-up data in `samples.ts`. These still stand directly in their feature's folder. Connecting one adds `data/` and a page.

## Choices

- **Views run in the browser.** Pages load their data there, as the person sees it.
- **One query client holds server data.** Two parts that need the same project load it once, and a change loads everything of its project again.
- **Every answer is checked** with a schema before a screen sees it.
- **CSS Modules and CSS variables.** Each part's styles sit beside it. There is no style or component library.
- **A route, not a rewrite, reaches the API**, so that the check in `server/gate.ts` sees the real host and origin. See [server connection](features/server-connection.md).
- **The filter and search are in the address**, so they can be kept and shared.
- **Share a component only after two features need it.**

The packages are explained in [decision 2](decisions/0002-pages-views-and-queries.md).

## The architecture test

`npm test` refuses imports that go up, a view that loads, raw buttons and fields in a feature, own error handling, colours outside the theme, and more. Each message says how to repair it. [`known-problems.txt`](../src/testing/architecture/known-problems.txt) lists what was wrong before the test existed. It may only shrink. The search for a loop inside a loop finds the usual one-line form only, so a review must look for others.
