# Architecture

A Next.js app (App Router). It holds no data: it shows what the Python server returns.

```text
src/app/<address>/page.tsx --> features/<area> view --> hook --> api.ts --> lib/request.ts
  --> src/app/api/[...path]/route.ts --> Research Bridge AI on port 8000
```

| Folder | Job |
|---|---|
| `src/app` | Addresses, the root layout and the pass-through to the API. No screen logic |
| `src/features` | One folder per area, with its views, types, API calls and tests |
| `src/components/ui` | [Reusable parts](features/shared-parts.md): buttons, tags, states, page header, rows, table, form fields, dialog, messages |
| `src/components/preview` | The frame of the preview pages, which exist only while developing |
| `src/components/shell` | The rail and panel around every screen |
| `src/lib` | Requests, loading, changes, dates and the request check |
| `src/styles` | Colour sets and base styles |
| `src/testing` | A fake server and a stand-in for the Next.js router |

## Choices

- **Views run in the browser.** The pages load their data there, as the person sees it.
- **CSS Modules and CSS variables.** Each part's styles sit beside it. There is no style or component library.
- **A route, not a rewrite, reaches the API**, so that the check in `lib/gate.ts` sees the real host and origin. See [server connection](features/server-connection.md).
- **The filter and search are in the address**, so they can be kept and shared.
- **Share a component only after two places need it.**
- **Types are written by hand** while the API is small.
