---
name: design-code
description: How TypeScript and React code is structured here - where code goes, components, hooks, patterns, naming, errors and types. Use before writing or refactoring any TypeScript, React or CSS in this repository.
---

# Design code

The test for every choice: a developer who has never seen this file must be able to find and fix a bug in it at midnight.

## Where code goes

One folder for each area of the product, such as `projects/` or `tickets/`. Create a file only when it has content.

| File | Holds | Must not |
|---|---|---|
| `ProjectPage.tsx` | A screen: loads data with a hook and arranges components | Call `fetch` or hold rules |
| `ProjectCard.tsx` | One component that shows what it is given | Load data |
| `useProjects.ts` | A hook: loading, saving and screen state | Return JSX |
| `api.ts` | Every request of this area, with typed answers | Know about React |
| `project.ts` | Types and plain functions about them | Import React or call the network |

Imports go one way: screen to hook to `api.ts` to types. One area never imports another area's private files.

A small app does not need all of these. Keep the direction and leave out the files.

## The object-oriented ideas, in React

React uses function components, so do not write component classes. The same principles still apply:

- **Encapsulation:** a hook owns its state and gives out named actions such as `approve(ticket)`, never its raw setter.
- **One responsibility:** a component either loads data or shows it.
- **Composition:** pass `children` or smaller components. Do not add a sixth true/false prop.
- **Dependencies are passed in** through props or context, so a test can replace them.
- Use a class only for something outside React that holds state and has a life of its own, such as a live connection.

## Patterns

Use a pattern when you have the problem in the middle column today.

| Pattern | Use it when | Do not use it when |
|---|---|---|
| Custom hook | A screen has loading, saving or several related states | It would wrap one `useState` |
| Union of states | Something is loading, ready, empty or failed | |
| Reducer | Several values change together, or steps have rules | One value changes |
| Adapter (`api.ts`) | Data comes from outside. Its shape and errors stop here | |
| Context | Many distant components need the same value, such as the current organization | Passing a prop down two levels is enough |
| Lookup object | An `if` chain or `switch` only chooses a value | Each branch does different work |

Avoid global mutable state, files named `utils` or `helpers`, and a shared component before two areas need it.

[references/example.tsx](references/example.tsx) shows these together in one short file. Copy its shape.

## Readable code

- Names use the product's own words: `overdueTickets`, not `data`, `res` or `tmp`. Handlers say what happens: `approveTicket`, not `handleClick`.
- A component usually fits on a screen. Handle loading, error and empty first with early returns, then the main view.
- One statement on a line. No nested `? :`, and no logic inside JSX beyond a simple condition.
- No `any`, no `as` to silence an error, and no `!`. Check data where it enters the app.
- Work out values while rendering. Do not copy props into state, and do not use an effect to react to a click.
- Every exported function, hook and component has a short `/** ... */` that says what it promises, unless the name already says everything.
- Comments explain why. If a comment explains what, rename or split the code.

## Errors

- Every request ends in a visible state: loading, ready, empty or failed. Never an endless spinner.
- An error message says what happened and what the person can do. Show the server's request ID when there is one.
- Never write an empty `catch`. Cancelled requests are the only error to ignore, and the code says so.
- Never write private text, tokens or paper content to the console.

## Screens

- Use the right HTML element first: `button`, `a`, `dialog`, `label`.
- Everything works with a keyboard, and focus is always visible. Never use colour alone to say something.
- Reuse the colours and spacing already defined as CSS variables.
