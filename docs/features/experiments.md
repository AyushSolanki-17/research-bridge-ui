# Experiments

A person follows an experiment from its plan to its conclusion.

Connected to the server.

| Screen | Address |
|---|---|
| [`ExperimentsPage`](../../src/features/experiments/ExperimentsPage.tsx): every experiment of a project | `/projects/[projectId]/experiments` |
| [`ExperimentDetailPage`](../../src/features/experiments/ExperimentDetailPage.tsx): one experiment's plan, links and conclusion | `/projects/[projectId]/experiments/[experimentId]` |
| [`ConcludePage`](../../src/features/experiments/ConcludePage.tsx): conclude an experiment with outcome and next steps | `/projects/[projectId]/experiments/[experimentId]/conclude` |

## How it works

Pages load experiments through [`data/queries.ts`](../../src/features/experiments/data/queries.ts) and [`data/api.ts`](../../src/features/experiments/data/api.ts), checked by [`data/experiment.ts`](../../src/features/experiments/data/experiment.ts). Linked records come from `useLinks`. After concluding, "Write a claim" and "Answer the question" link to the forms with `?experiment=<id>` without filling in text.

An experiment opened under another project's address says that it is not in this project.

## Rules and limits

- Failed experiments stay visible beside the others.
- AI never writes a conclusion or chooses an outcome.

## Checks

`src/features/experiments/experiments.test.tsx` and `src/features/experiments/experimentsPages.test.tsx`.
