# Questions, hypotheses and decisions

A person sees what they ask, what they decided and what followed.

Connected to the server.

| Screen | Address |
|---|---|
| [`QuestionsPage`](../../src/features/research/QuestionsPage.tsx): every question, hypothesis and decision | `/projects/[projectId]/questions` and `/projects/[projectId]/decisions` |
| [`QuestionPage`](../../src/features/research/QuestionPage.tsx): one question with its hypotheses, decisions and linked records | `/projects/[projectId]/questions/[questionId]` |
| [`DecisionPage`](../../src/features/research/DecisionPage.tsx): one decision with its trace chain, reason and history | `/projects/[projectId]/decisions/[decisionId]` |

## How it works

The pages load questions, hypotheses and decisions through [`data/queries.ts`](../../src/features/research/data/queries.ts) and [`data/api.ts`](../../src/features/research/data/api.ts), checked by the Zod schemas in [`data/research.ts`](../../src/features/research/data/research.ts). Linked records and the decision trace come from the shared [`useLinks` and `useTrace`](../../src/components/records/useLinks.ts) hooks and [`recordLinks.ts`](../../src/core/recordLinks.ts). Each view receives loaded data and save callbacks. Preview pages still live under `/preview/research/`.

A question or decision opened under another project's address says that it is not in this project.

A question lists the experiments that test its hypotheses, and they can be ticked behind its answer.

## Rules and limits

- A research question, a hypothesis and a decision need their words. A decision also needs a reason, and each refused option needs a name and why.
- Only a person sets the state of a hypothesis.
- A decision is never edited. It can be replaced once; both stay visible.
- Dropping a question asks for the reason.

## Fields that the server must add

The screens expect these, and the server does not send them yet. A question also has `answer_behind`: the IDs of the evidence and experiments behind its answer.

## Checks

`src/features/research/research.test.tsx`. By hand: `make try`, then open the three previews at 1280px and 400px, in light and dark.
