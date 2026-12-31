# Shared parts and preview pages

The parts that many screens use exist once, and a developer can look at every state of them without a server.

## How it works

The parts are in [`src/components/ui`](../../src/components/ui).

| Part | For |
|---|---|
| `StateTag`, with the words in [`states.ts`](../../src/components/records/states.ts) | The state of a thing: one word, icon and colour everywhere |
| `SourceChip` | A paper and page, or a run and value, linked to that place |
| `Chain` | The strip from question to paper section. A step without a record says "Not recorded" |
| `LinkedRecords` | Linked records by kind, with "Add a link" |
| `MadeBy` | A person, an agent and its model, a script or AI |
| `Tabs`, `Menu`, `FilterMenu`, `ReasonBox`, `CopyBox` | Controls that work with a keyboard |
| `SidePanel` | The column of facts on the right |
| `EmptyState`, `Skeleton` | Nothing yet, and still loading |
| `StepPath` | The numbered strip above a screen that is one step of a longer way |
| `DecisionStrip`, `WhyStrip` in [`Trail`](../../src/components/records/Trail.tsx) | Which decision is open, and why its work exists |
| `ReportedByAgent` | The mark on text that an agent wrote about its own work |
| `FilterMenu` | A small button that narrows a list |
| [`screen.module.css`](../../src/components/layout/screen.module.css) | Small layout classes: filter bar, stacked cell, note, counts |
| `Icon` | The line icons |
| `Tag` | A status in words. A known word gets its icon |
| `Segmented` | A few views of one thing, side by side |
| `AgentBlock` | The agent that speaks on a screen: picture, name and model |

Preview pages are at `/preview/...` while developing, such as `/preview/shared/states`, `/preview/shared/controls` and `/preview/shared/records`. Each sample shows in the light and the dark colours, from [`Preview`](../../src/components/preview/Preview.tsx).

## Rules and limits

- A preview page file is named `page.dev.tsx`. [`next.config.ts`](../../next.config.ts) reads such files only while developing, so a production build does not contain them and answers 404.
- Nothing in the menu links to a preview.
- A new server state gets its word in `states.ts`. A state that is not listed shows as "Not known".
- The light frame of a preview shows the Graphite colours, whatever set the person chose.

## Checks

`src/components/components.test.tsx` and `src/components/preview/preview.test.ts`. By hand: `make try`, then open the three preview pages at 1280px and 400px.
