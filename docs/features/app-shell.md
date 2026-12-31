# App shell and screens

Every screen has the same frame: a rail of areas (Home, Projects, Discover, Settings) and a panel with the screens of the open area. Inside a project, the panel shows that project's screens.

## How it works

1. The folders in [`src/app`](../../src/app) are the addresses. Each page only reads the address and shows one view from [`src/features`](../../src/features).
2. [`AppShell`](../../src/components/shell/AppShell.tsx) draws the rail and panel. [`navigation.ts`](../../src/components/shell/navigation.ts) says what belongs where.
3. [`PageHeader`](../../src/components/ui/Page.tsx) sets the browser title and moves the focus to the heading.

## Rules and limits

- A project's screens are grouped as Plan, Research, Engineering and Project. A group without a screen is left out.
- A project's panel shows its short name and type above its name, and an icon before each screen.
- Only screens that work are listed. There are no placeholders.
- At 896px and narrower, the rail is a bar at the bottom and the panel a strip at the top.
- Sizes are in `rem`, so the reader's text size applies. Controls are larger on touch screens.
- Status is always a word. Yellow is only for things that need a person.

## Checks

`src/features/home/NotFoundView.test.tsx`. By hand: open each area at 390px, 1024px and 1280px wide.
