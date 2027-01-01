# Paper plan

A person maps manuscript sections to claims and checks what is left before sending.

Connected to the server.

| Screen | Address |
|---|---|
| [`PaperPlanPage`](../../src/features/manuscripts/PaperPlanPage.tsx): sections, linked claims and readiness counts | `/projects/[projectId]/paper-plan` |

## How it works

The page loads manuscripts through [`data/queries.ts`](../../src/features/manuscripts/data/queries.ts) and [`data/api.ts`](../../src/features/manuscripts/data/api.ts), checked by [`data/manuscript.ts`](../../src/features/manuscripts/data/manuscript.ts), joined with claims and questions.

## Rules and limits

- When a project has no manuscript yet, an empty state is shown with no sample data.

## Checks

`src/features/manuscripts/manuscripts.test.tsx` and `src/features/claims/claimsPages.test.tsx`.
