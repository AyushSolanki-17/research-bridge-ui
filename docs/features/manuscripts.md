# Paper plan

A person sees what is left before a paper can be sent: sections, authors, venue, deadline and claims to check.

**Not connected yet.** The screen takes its data as props and can be seen only on its preview page while developing.

| Screen | Preview |
|---|---|
| [`PaperPlanView`](../../src/features/manuscripts/PaperPlanView.tsx) | `/preview/manuscripts/plan` |

## Rules and limits

- What is left is shown as counts, never as one percentage.
- "Before sending" lists the claims that rest on one run.
- Each section links to its research question, or says that none is linked.
- A person sets who writes a section, when it is due and its question. Without them it says "Not set".

## Fields that the server must add

The screens expect these, and the server does not send them yet. A section also has `writer_id`, `due`, `question_id`, `read_again`, `claims_without_proof` and `sentences_without_source`. A person changes the first three.

## Checks

`src/features/manuscripts/manuscripts.test.tsx`. By hand: `make try`, then open the preview at 1280px and 400px, in light and dark.
