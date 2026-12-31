# Import a backlog

A person looks at what an import would do, chooses for each item, and then confirms.

**Not connected yet.** See [`ImportView`](../../src/features/imports/ImportView.tsx) at `/preview/imports/preview` while developing.

## Rules and limits

- Nothing is saved until the person confirms.
- What the person changed here is kept unless they choose to update it. A possible duplicate is skipped unless they add it.
- An item with a problem shows its line, with Fix and Skip. It is skipped unless it is put right.
- The screen offers Zotero, GitHub Issues, a backlog file, RIS, BibTeX and Free app. The server does not read any of these for this screen yet.

## Checks

`src/features/imports/imports.test.tsx`.
