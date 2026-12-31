# 2. Pages, views and one query client

31 December 2026.

**Problem.** Screens loaded, saved, handled errors and drew themselves in one file. Each repeated the same code, and errors looked different everywhere.

**Decision.** A page loads and a view shows. Logic is in each feature's `data/` folder. Three packages do the general work:

| Package | For |
|---|---|
| Zod | Checks every answer of the server and the shape of every form. Types come from the schemas |
| TanStack Query | Loads, shares, refreshes and cancels server data |
| React Hook Form | Holds form values and moves the focus to a wrong field |

`server-only` stops browser code from importing server code.

**Other options.** Our own hooks: they did not share data between parts and needed more code. A component library: the design is our own. A global store such as Redux: nearly all state here belongs to the server.

**What it costs us.** Three packages to keep up to date, and a schema to change when the API changes. An answer of the wrong shape shows an error instead of a half-correct screen.
