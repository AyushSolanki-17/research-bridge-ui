# Agents

A person hands a ticket or a sprint to an agent that they start themselves, sees what waits for them, connects agents, and reads what each agent did. The app never starts a program.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | For | Preview |
|---|---|---|
| [`QueueView`](../../src/features/agents/QueueView.tsx) | Questions that wait, then every task | `/preview/agents/queue` |
| [`NewTaskView`](../../src/features/agents/NewTaskView.tsx) | Queue a ticket or sprint | `/preview/agents/new-task` |
| [`ConnectView`](../../src/features/agents/ConnectView.tsx) | Connect Claude Code, Antigravity, Codex or Cursor | `/preview/agents/connect` |
| [`ConnectionsView`](../../src/features/agents/ConnectionsView.tsx) | What each agent may do, token end, disconnect | `/preview/agents/connections` |
| [`ActivityView`](../../src/features/agents/ActivityView.tsx) | Every agent call | `/preview/agents/activity` |
| [`TaskView`](../../src/features/agents/TaskView.tsx) | One running task, with a message to the agent | `/preview/agents/task` |
| [`QuestionView`](../../src/features/agents/QuestionView.tsx) | A question that stops an agent | `/preview/agents/question` |

Reviewing what an agent did is in [reviews](reviews.md).

## How it works

Each view gets `data`, the addresses it leads to (`places`) and functions such as `onQueue`. It never fetches. The types are in [`agents.ts`](../../src/features/agents/agents.ts), [`newTask.ts`](../../src/features/agents/newTask.ts), [`connect.ts`](../../src/features/agents/connect.ts) and [`activity.ts`](../../src/features/agents/activity.ts). The made-up examples are in [`samples.ts`](../../src/features/agents/samples.ts).

## Rules and limits

- What waits for the person stands above the tasks, and filters do not hide it.
- A task with no news offers "Queue again".
- Before a task is queued, the screen says how much text is sent and what is left out.
- The activity log is filtered and paged by the server, because the screen holds one page.
- A warning shows when a token ends within 30 days.
- The server does not yet define these answers. The types are what the screens need and may change when they are connected.
- Nothing in the menu leads here yet.

## Checks

`agents.test.tsx` and `task.test.tsx` in `src/features/agents`. By hand: `make try`, then open the previews at 1280px and 400px, in light and dark.
