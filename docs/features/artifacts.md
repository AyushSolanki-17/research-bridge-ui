# Artifacts and templates

Everything people and agents wrote for a project is listed in one place, opened safely, added in four ways, and written from templates.

**Not connected yet.** The screens take their data as props and can be seen only on their preview pages while developing.

| Screen | For | Preview |
|---|---|---|
| [`ArtifactsView`](../../src/features/artifacts/ArtifactsView.tsx) | Folders, filters and what needs attention | `/preview/artifacts/list` |
| [`ArtifactView`](../../src/features/artifacts/ArtifactView.tsx) | One artifact, its versions, links and readers | `/preview/artifacts/artifact` |
| [`TemplatesView`](../../src/features/artifacts/TemplatesView.tsx) | Templates and guidelines | `/preview/artifacts/templates` |
| [`AddArtifactView`](../../src/features/artifacts/AddArtifactView.tsx) | From an agent, GitHub, a file or a link | `/preview/artifacts/add` |

## Rules and limits

- A web page made by an agent runs in an `iframe` with `sandbox="allow-scripts"` and never `allow-same-origin`. The screen says above it who made it. The page's address must come from another origin than the app.
- Text is shown as it is written. Markdown is not drawn yet, and comparing two versions shows their text side by side.
- A missing part and "May be out of date" are words, each with a next step.
- A refused file names the line and the kind of secret, never the value.
- The server does not yet define these answers. The types are in [`artifacts.ts`](../../src/features/artifacts/artifacts.ts), [`add.ts`](../../src/features/artifacts/add.ts) and [`templates.ts`](../../src/features/artifacts/templates.ts) and may change when the screens are connected.

## Checks

`src/features/artifacts/artifacts.test.tsx`. By hand: `make try`, then open the previews at 1280px and 400px.
