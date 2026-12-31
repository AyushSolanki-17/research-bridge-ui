# App shell and screens

Every screen has the same frame: a rail of areas, a side menu with the places of the open area, and a top bar. Inside a project, the side menu shows that project's places.

## How it works

1. The folders in [`src/app`](../../src/app) are the addresses. Each page only reads the address and shows one view from [`src/features`](../../src/features).
2. [`AppShell`](../../src/components/shell/AppShell.tsx) gives [`AppFrame`](../../src/components/shell/AppFrame.tsx) its data. [`menus.ts`](../../src/components/shell/menus.ts) lists every place of the app, and [`navigation.ts`](../../src/components/shell/navigation.ts) says which of them have a screen.
   [`TopBar`](../../src/components/shell/TopBar.tsx) shows where the person is, search and Create.
3. [`PageHeader`](../../src/components/ui/Page.tsx) sets the browser title, moves the focus to the heading and hands its path to the top bar.
4. A preview page shows the frame around its screen with made-up names and counts, from [`previewFrame.ts`](../../src/components/preview/previewFrame.ts). The running app does not load it.

## Rules and limits

- A project's places are grouped as Plan, Research, Engineering and Project. A half that the project does not have is left out.
- A project's side menu shows its short name and type above its name, and an icon before each place.
- A place without a screen is listed in grey, cannot be pressed and says "Not built yet". Search is the same. To open a place, add its address to `navigation.ts`.
- Organization, notifications and profile show only when the data has them. The running app says "On this computer".
- At 896px and narrower, the rail is a bar at the bottom with only the areas that open, and the side menu a strip at the top.
- Sizes are in `rem`, so the reader's text size applies. Controls are larger on touch screens.
- Status is always a word. Yellow is only for things that need a person.

## Checks

`src/features/home/NotFoundView.test.tsx`. By hand: open each area at 390px, 1024px and 1280px wide.
