# Import a backlog

A person looks at what an import would do, chooses for each item, and then confirms.

**Not connected yet.** See [`ImportView`](../../src/features/imports/ImportView.tsx) at `/preview/imports/preview` while developing.

## Rules and limits

- Nothing is saved until the person confirms.
- What the person changed here is kept unless they choose to update it. A possible duplicate is skipped unless they add it.
- An item with a problem is skipped and shows its line.
- The preview offers GitHub Issues and a backlog file. Other sources are not part of this screen.

## Checks

`src/features/imports/imports.test.tsx`.
