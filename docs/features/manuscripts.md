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
- Who writes a section and when it is due are passed in; a section without them says "Not set".

## Checks

`src/features/manuscripts/manuscripts.test.tsx`. By hand: `make try`, then open the preview at 1280px and 400px, in light and dark.
