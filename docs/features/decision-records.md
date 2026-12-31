# Decision records

A person reads why the code is the way it is, and accepts or sends back a record that an agent wrote.

**Not connected yet.** The screens take their data as props.

| Screen | For | Preview |
|---|---|---|
| [`RecordsView`](../../src/features/decision-records/RecordsView.tsx) | Every record, with filters | `/preview/decision-records/list` |
| [`RecordView`](../../src/features/decision-records/RecordView.tsx) | One record, its options and the person's decision | `/preview/decision-records/record` |

## Rules and limits

- A record stays proposed until a person accepts it. They can change the words first.
- Accept and Send back are in the page header. Sending back needs a comment, written in the side column.
- An accepted record is not edited. A new one replaces it, and both name each other.
- Without the right to write to the repository, the screen gives the text to copy.

## Checks

`src/features/decision-records/records.test.tsx`. By hand: `make try`, then open both previews.
