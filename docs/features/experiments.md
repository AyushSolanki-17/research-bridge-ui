# Experiments

A person plans an experiment, follows its runs and writes what it showed.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | Preview |
|---|---|
| [`ExperimentListView`](../../src/features/experiments/ExperimentListView.tsx): every experiment, with filters | `/preview/experiments/list` |
| [`ExperimentView`](../../src/features/experiments/ExperimentView.tsx): plan, runs, results, links and conclusion | `/preview/experiments/experiment` |
| [`ConcludeView`](../../src/features/experiments/ConcludeView.tsx): writing the conclusion | `/preview/experiments/conclude` |

## How it works

The types, with the field names of the server, are in [`experiments.ts`](../../src/features/experiments/experiments.ts). Each view takes its data and addresses as props. After a conclusion is saved, the screen offers to write a claim, answer the question or keep an idea.

## Rules and limits

- No outcome is ever chosen in advance, and the hypothesis keeps its state unless the person picks a new one.
- Failed experiments stay in the list and look like the others.
- Every result shows its range and number of runs. With one run it says "Only one run".
- In "Based on", finished runs with a commit and a seed and no uncommitted code start ticked. Running and not valid runs are not offered.
- The pages to plan an experiment and to record a run do not exist yet; the buttons only take their address.

## Fields that the server must add

The screens expect these, and the server does not send them yet. An experiment also has `based_on` (IDs of runs). A result has `range` and `run_count`, and a run has `settings` as names and values.

## Checks

`src/features/experiments/experiments.test.tsx`. By hand: `make try`, then open the three previews at 1280px and 400px, in light and dark.
