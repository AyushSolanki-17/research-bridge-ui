# Runs

A person sees what a number is, where it came from, how to get it again and what rests on it.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | Preview |
|---|---|
| [`RunView`](../../src/features/runs/RunView.tsx): one run | `/preview/runs/run` |
| [`CompareRunsView`](../../src/features/runs/CompareRunsView.tsx): table, chart and what differs | `/preview/runs/compare` |
| [`RunFilesView`](../../src/features/runs/RunFilesView.tsx): the files that runs sent | `/preview/runs/files` |
| [`RecordRunView`](../../src/features/runs/RecordRunView.tsx): how to send a run | `/preview/runs/record` |

## Rules and limits

- Every number has its source in words: counted again by us, sent by the script, reported by an agent or typed by a person.
- A run leads to its ticket, experiment, commit, agent's work, claims and reports. What is missing says "Not recorded".
- A finished run with a replaced value shows as "Corrected". The old value stays in the history.
- A run without a commit or a seed, or with uncommitted code, says that nobody can repeat it.
- A counted score that differs from the sent one shows both, with the repeated answers. Saving needs a number and a reason.
- Marking a run "not valid" needs a reason. Runs that are not valid cannot be chosen for a comparison and are named.
- The chart draws the first result against the second, as SVG, with the same values listed below. Above 12 points, the points have no names in the chart.
- The record screen has tabs for a script, Colab, Kaggle, an agent and a results file, and makes [keys](keys.md) in place.
- With a `localhost` address, the Colab and Kaggle tabs say that they cannot reach it and offer an address or a run file.
- A results file is previewed first. Nothing can be brought in until each column is a setting, a result or left out.
- The types of the record screen are in [`record.ts`](../../src/features/runs/record.ts). Other types are in [`runs.ts`](../../src/features/runs/runs.ts).

## Checks

`src/features/runs/runs.test.tsx` and `record.test.tsx`. By hand: `make try`, then open the four previews at 1280px and 400px, in light and dark.

## Parts that wait for the server

Shown when the data or the function is passed, and in the previews: the steps from decision to paper with their links, the comparison with a baseline run, the note on accuracy, the comparison table that holds a run, a file that changed after its run, and importing from MLflow, Weights and Biases and Trackio.
