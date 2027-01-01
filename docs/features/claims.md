# Claims and their proof

A person traces a claim back to its question and forward to its section, and sees server-computed flags.

Connected to the server.

| Screen | Address |
|---|---|
| [`ClaimsPage`](../../src/features/claims/ClaimsPage.tsx): every claim with its server flags | `/projects/[projectId]/claims` |
| [`ClaimDetailPage`](../../src/features/claims/ClaimDetailPage.tsx): one claim, its proofs and trace chain | `/projects/[projectId]/claims/[claimId]` |

## How it works

Pages load claims through [`data/queries.ts`](../../src/features/claims/data/queries.ts) and [`data/api.ts`](../../src/features/claims/data/api.ts), checked by [`data/claim.ts`](../../src/features/claims/data/claim.ts). Trace chains come from `useTrace` and are converted with [`traceStepsToChain`](../../src/components/records/traceToChain.ts). Trace items with `extended: true` are rendered beside direct items with a link icon and "(from the extended chain)".

A claim opened under another project's address says that it is not in this project. A proof from a paper needs a page number.

## Rules and limits

- Flags always come from the server; the browser never recomputes them.
- Values behind a claim use the shared `DataTable` component.

## Checks

`src/features/claims/claims.test.tsx` and `src/features/claims/claimsPages.test.tsx`.

The claims list filters by paper. Marking a proof as speaking against a claim is not offered: the server cannot yet change a proof's meaning.
