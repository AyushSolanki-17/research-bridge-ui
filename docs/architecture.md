# Architecture

A single-page React app. It has no server of its own.

```text
main.tsx (header and routes) --> SearchPage.tsx or PaperPage.tsx --> api.ts --> /api
```

| File | Job |
|---|---|
| `src/main.tsx` | Search box and page addresses |
| `src/SearchPage.tsx` | Search results, at `/?q=…` |
| `src/PaperPage.tsx` | One paper, at `/papers/:id` |
| `src/LinkedPapers.tsx` | Its two lists: papers it cites, and papers that cite it |
| `src/PaperList.tsx` | The list of papers used by both pages |
| `src/api.ts` | API types and the `useApi` hook |
| `src/style.css` | All styles |

## Choices

- **Page addresses hold the state**, so results can be shared and the Back button works.
- **`useApi` cancels old requests** and never shows one page's answer on another.
- **No state or component library.** Add one when plain React becomes hard to follow.
- **Types are written by hand** while the API is small.
