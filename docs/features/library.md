# Papers and notes

A person sees the papers of a project and writes notes on them.

Connected to the server.

| Screen | Address |
|---|---|
| [`PapersPage`](../../src/features/library/PapersPage.tsx): the papers, with licence, notes and question | `/projects/[projectId]/papers` |
| [`PaperDetailPage`](../../src/features/library/PaperDetailPage.tsx): one paper's notes and facts | `/projects/[projectId]/papers/[paperId]` |

On the explorer paper page (`/papers/[paperId]`), [`AddToProjectSection`](../../src/features/paper-search/paper/AddToProjectSection.tsx) lists the research projects that already have the paper (matched by normalized DOI) and lets you add it to another project. Adding a paper by DOI tells the person that the DOI is sent to OpenAlex.

## Rules and limits

- A paper is added by its DOI. Missing facts say "not known", and an unknown licence says "Licence not known".
- Removing a paper says how many notes go with it.
- A note can name a ticket or question, shown as a link.

A paper's page in another project's address says that it is not in this project.

## Fields that the server must add

The screens expect these, and the server does not send them yet. A note also has `question_id` and `ticket_id`.

## Checks

`src/features/library/library.test.tsx`. By hand: `make try`, then open both previews at 1280px and 400px, in light and dark.
