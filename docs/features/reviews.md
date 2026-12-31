# Reviews and work records

A person reviews what an agent did on a ticket, approves it or sends it back with a comment, and reads every earlier attempt.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | For | Preview |
|---|---|---|
| [`ReviewView`](../../src/features/reviews/ReviewView.tsx) | What was asked beside what was done, and the decision | `/preview/reviews/review` |
| [`WorkRecordView`](../../src/features/reviews/WorkRecordView.tsx) | Every attempt, with links to its runs, pull request, commits and artifacts | `/preview/reviews/work-record` |

## Rules and limits

- What the agent did not do stands before its summary, and its text is marked "Reported by the agent".
- Failed and missing checks and the server's warnings stand beside the buttons in words. They never block the person.
- Sending back needs a comment. Every decision carries the version of the ticket that the person saw.
- A missing time, token or cost number shows as "Not reported" or "at least", never as zero. See [`usage.ts`](../../src/core/usage.ts).
- The server does not yet define these answers. The types are in [`reviews.ts`](../../src/features/reviews/reviews.ts) and may change when the screens are connected.

## Checks

`src/features/reviews/reviews.test.tsx`. By hand: `make try`, then open both previews at 1280px and 400px.
