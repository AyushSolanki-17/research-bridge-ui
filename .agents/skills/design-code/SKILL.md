---
name: design-code
description: Where TypeScript and React code goes here, and the rules for data, errors, speed, safety and names. Read before writing or refactoring TypeScript, React or CSS.
---

# Design code

Imports go down only: `app` (addresses) → `shell` (frame) → `features` → `components` (shared parts) → `core` (requests, errors, dates). `server/` runs only on the web server.

| In a feature | Holds | Never |
|---|---|---|
| `index.ts` | What other features may import | |
| `data/sprint.ts` | Zod schemas, their types, plain rules | React, requests |
| `data/api.ts` | One function for each request | React |
| `data/queries.ts` | One hook for each read or change | JSX |
| `list/SprintsPage.tsx` | Hooks and the address. Renders one view | Markup |
| `list/SprintsView.tsx` | Shows `data`, reports `on…` | Loading, saving, routing |

A screen that waits for the server is only a view, with `samples.ts`. Connecting it adds `data/` and the page. The model to copy is `src/features/sprints/`.

## Rules

- **Reuse first.** Look in `components/` before you write markup: `DataTable`, `FilterBar`, `Paging`, `ButtonRow`, `FormDialog`, `ConfirmDialog`. Move a part there when a second feature needs it.
- **Server data** lives only in the query client. Never copy it into state or load it in an effect. A change invalidates `projectKey(id)`.
- **States:** a view gets `Loaded<Value>` and shows it with `LoadedView`. Join several with `joinLoaded`.
- **Forms:** `useSaveForm` with a schema. It checks the shape only. The server decides.
- **Errors:** no `try` or `catch` in a feature. Give an `errorTitle` that says what failed, such as "We could not move the ticket". Read [errors.md](references/errors.md) for anything unusual.
- **Speed:** one pass over a list. Build a `Map` or `Set` before a loop, never search inside it. The server filters and pages long lists. Use `useMemo` only for a cost you measured.
- **Safety:** every answer passes a schema. Paths use `` apiPath`/sprints/${id}` ``. Links from outside use `webLink`. No raw HTML, no secrets in the browser, no private text in the console.
- **Types:** no `any`, `!`, or `as` to silence an error.
- **Size:** 300 lines for a file, 80 for a function. More than five props that switch things means two components.
- **Names:** the product's words, `overdueTickets`, not `data` or `utils`. Handlers say what happens: `onMove`, not `handleClick`.
- **Comments** say why, in at most two lines.
- **Patterns:** hook, union of states, lookup table, reducer, adapter. Use one for a problem that exists today. Classes only for state that lives outside React, such as `NoticeList`.
- **People:** real `button`, `a` and `label` elements, visible focus, never colour alone.

`make check` tests most of this and says how to repair it. Repair the code. Never add to `known-problems.txt`.
