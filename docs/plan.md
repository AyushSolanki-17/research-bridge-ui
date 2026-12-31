# Plan

Work from top to bottom. An item starts once the backend supports it.

## Done

- [x] Search by title, topic or DOI. See [search page](features/search-page.md).
- [x] Paper page with both citation lists. See [paper page](features/paper-page.md).
- [x] Next.js app with one frame for every screen. See [app shell](features/app-shell.md).
- [x] [Home](features/home.md), [projects](features/projects.md), [tickets](features/tickets.md), [sprints](features/sprints.md) and [appearance](features/appearance.md).

## Next

### 1. Citation map

Done when:

- A person can choose direction, number of steps and size, then see a map and a list of the same papers.
- Selecting a paper in one selects it in the other.
- Arrows always point from the citing paper to the cited paper, and the page explains this.
- A map that was cut short says so and says why.
- The list alone is enough for keyboard and screen-reader users.

### 2. Filters

Done when year, citation count, venue and open access can be set and cleared on search and on the map. The address keeps them.

### 3. Source of each fact

Done when a person can select any paper or link and see its source, record ID and fetch time.

### 4. Screens that need a server feature first

Library, notes and knowledge, learning, planner, agents, usage, help and accounts. They are not listed in the app until they work.

### 5. Test with people

Done when five researchers have tried to find a paper and explain what it cites, and the problems found are fixed or added here.

### 6. First release

Done when a tagged release works with the matching backend release and the README explains how to run both.
