# Search page

Type a title, topic or DOI and get a list of papers.

## How it works

The search box in [main.tsx](../../src/main.tsx) puts the text in the address as `/?q=…`. [SearchPage.tsx](../../src/SearchPage.tsx) reads it and asks the API. [PaperList.tsx](../../src/PaperList.tsx) shows the results.

## Rules and limits

- The page shows the best 20 matches and the total number of matches.
- A DOI shows one result, not the paper page.
- Unknown authors, years and citation counts are called unknown.

## Checks

There are no automated tests for this page yet. By hand: search for a topic, a DOI and nonsense words, and stop the backend to see the error.
