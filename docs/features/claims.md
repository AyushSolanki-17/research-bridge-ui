# Claims and their proof

A person sees which claims are safe to send and which are not.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | Preview |
|---|---|
| [`ClaimListView`](../../src/features/claims/ClaimListView.tsx): every claim, its proof and flags | `/preview/claims/list` |
| [`ClaimView`](../../src/features/claims/ClaimView.tsx): one claim with its chain, proof and uses | `/preview/claims/claim` |

## Rules and limits

- The server sets the flags. Each has one sentence with the next step, in [`claims.ts`](../../src/features/claims/claims.ts).
- When a result changed, the old and new value stand side by side until the person chooses "Check again". The claim's words never change by themselves.
- Proof for and against is shown apart, as counts and never as one score.

## Checks

`src/features/claims/claims.test.tsx`. By hand: `make try`, then open both previews at 1280px and 400px, in light and dark.
