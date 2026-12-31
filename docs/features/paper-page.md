# Paper page

Read a paper's details, then move through the papers it cites and the papers that cite it.

## How it works

[PaperPage.tsx](../../src/features/paper-search/paper/PaperPage.tsx) loads the paper and its references together. [LinkedPapers.tsx](../../src/features/paper-search/paper/LinkedPapers.tsx) shows the two lists. Citing papers load when their button is selected, 50 per page.

## Rules and limits

- It says how many references OpenAlex lists but cannot find.
- It says that an empty list may mean an incomplete record.
- It says where the data came from, when it was fetched, and that a citation does not show agreement or influence.
- A link from OpenAlex that is not a web address is left out.
- The first load of a long list can take a few seconds.
- Formulas in abstracts appear as raw LaTeX, such as `${\mathrm{Bi}}_{2}$`.

## Checks

`src/features/paper-search/paper/PaperPage.test.tsx` covers unknown values, missing references, moving between pages and errors.
