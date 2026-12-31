# Papers and notes

A person sees the papers of a project and writes notes on them.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | Preview |
|---|---|
| [`PaperListView`](../../src/features/library/PaperListView.tsx): the papers, with licence, notes and question | `/preview/library/papers` |
| [`PaperView`](../../src/features/library/PaperView.tsx): one paper's notes and facts | `/preview/library/notes` |

## Rules and limits

- A paper is added by its DOI. Missing facts say "not known", and an unknown licence says "Licence not known".
- Removing a paper says how many notes go with it.
- A note can name a ticket or question, shown as a link. The server does not store that link yet.

## Checks

`src/features/library/library.test.tsx`. By hand: `make try`, then open both previews at 1280px and 400px, in light and dark.
