# Search page

Type a title, topic or DOI and get a list of papers.

## How it works

At `/discover`, the search box puts the text in the address as `?q=…`. [SearchPage.tsx](../../src/features/paper-search/search/SearchPage.tsx) reads it and asks the API. [PaperRows.tsx](../../src/features/paper-search/PaperRows.tsx) shows the results.

## Rules and limits

- The page shows the best 20 matches and the total number of matches.
- A search that was already made is shown again without a new request, because the paper source has a daily allowance.
- A DOI shows one result, not the paper page.
- Unknown authors, years and citation counts are called unknown.

## Checks

There are no automated tests for this page yet. By hand: search for a topic, a DOI and nonsense words, and stop the backend to see the error.
