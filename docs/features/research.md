# Questions, hypotheses and decisions

A person sees what they ask, what they decided and what followed.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | Preview |
|---|---|
| [`QuestionsView`](../../src/features/research/QuestionsView.tsx): every question, hypothesis and decision | `/preview/research/questions` |
| [`QuestionView`](../../src/features/research/QuestionView.tsx): one question with its evidence, claims and ideas | `/preview/research/question` |
| [`DecisionView`](../../src/features/research/DecisionView.tsx): one decision with its chain, reason and history | `/preview/research/decision` |

## How it works

Each view gets its data and its save functions as props. A save function may return a promise: the form stays open and shows the error when the promise is rejected. The types, with the field names of the server, are in [`research.ts`](../../src/features/research/research.ts). The evidence, claims, ideas and other linked records are passed in beside them.

## Rules and limits

- A research question, a hypothesis and a decision need their words. A decision also needs a reason, and each refused option needs a name and why.
- Only a person sets the state of a hypothesis.
- A decision is never edited. It can be replaced once; both stay visible.
- Dropping a question asks for the reason.

## Fields that the server must add

The screens expect these, and the server does not send them yet. A question also has `answer_behind`: the IDs of the evidence and experiments behind its answer.

## Checks

`src/features/research/research.test.tsx`. By hand: `make try`, then open the three previews at 1280px and 400px, in light and dark.
