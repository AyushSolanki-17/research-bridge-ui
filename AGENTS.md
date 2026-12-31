# Research Bridge UI: agent instructions

The TypeScript web app for finding papers and following their citations. It uses the [Research Bridge AI](https://github.com/AyushSolanki-17/research-bridge-ai) API.

## How to work

1. Read [docs/plan.md](docs/plan.md) and take the next open item, unless the user asks for something else.
2. Say what will work when you are done and how you will check it.
3. Build the smallest version that works from start to finish, following the [code standard](#code-standard).
4. Review your own change, then run every check below. Report what you ran and what failed.
5. Update the docs, then stop. Do not start the next item without being asked.

Commit and push only when the user asks. Use Conventional Commits, such as `feat(search): find papers by DOI`. `npm install` turns on the [hook](.githooks/commit-msg) that refuses other messages, and GitHub checks each pull request's title and commits. Never skip it with `--no-verify`.

## Code standard

A developer who has never seen the code must be able to find and fix a bug in it at midnight. Skills in `.agents/skills/` say how. Read the one you need before you start:

| Skill | Use it |
|---|---|
| [build-feature](.agents/skills/build-feature/SKILL.md) | At the start of any change |
| [design-code](.agents/skills/design-code/SKILL.md) | Before writing code: folders, data, errors, speed, safety, names |
| [debug-problem](.agents/skills/debug-problem/SKILL.md) | When something behaves unexpectedly |
| [test-product](.agents/skills/test-product/SKILL.md) | After building or fixing: does it work for a person, and can it be broken into |
| [review-change](.agents/skills/review-change/SKILL.md) | Before a commit, a pull request or a request for review |
| [write-docs](.agents/skills/write-docs/SKILL.md) | When behaviour, structure or setup changes |

- One job for each file. A page loads, a view shows, `data/` holds the logic. Prefer composition to more props.
- Use a design pattern when it solves a problem you have today, and name it. No layer, setting or option for later.
- Write for the reader: clear names, small functions, one statement on a line, types everywhere. Never write clever or squeezed code.
- Every failure says what happened, to what, and what to do next. Never hide an error or weaken a test, a type or a lint rule to make a check pass.
- Add a dependency only when the current work needs it. No empty folders, placeholders or dead code.
- Test behaviour, not private details. Tests never call real services.
- After two failed fixes for the same problem, stop and find the cause.

## Rules for this repository

- This repository is public. Its files, comments, tests and commit messages must make sense on their own. Write only about features described here.
- Show what the backend returns. Do not repeat its rules or draw conclusions in the browser.
- Handle loading, empty, error and incomplete results on every screen.
- Everything works with a keyboard. Any graph also has a list with the same information.
- Never put keys or secrets in browser code.
- Say "cites" and "cited by". Never describe a citation as support or influence.
- When the API changes, update the schemas in the feature's `data/` in the same change.
- Imports go down only: `app`, `shell`, `features`, `components`, `core`. A test checks it. See [architecture](docs/architecture.md).
- Build screens from the parts in `src/components`. Style with CSS Modules, the variables in `src/styles`, and `rem` units.
- The app and its API have no sign-in. Keep the check in `src/server/gate.ts` and listen on 127.0.0.1 only.

## Knowledge base (mandatory)

The docs are part of the code. A change is not finished until they match it.

- Every feature has its own file in `docs/features/`, listed in [docs/README.md](docs/README.md). Use the template there.
- Before changing a feature, read its file. After changing it, update the file in the same commit.
- A new feature gets its file in the same commit as its first working code. A removed feature loses its file.
- Record what the code does now, including limits and known problems. Plans belong in [docs/plan.md](docs/plan.md).
- When a plan item is done, mark it there and link its feature file.
- Update [docs/architecture.md](docs/architecture.md) when a file, dependency or data flow changes.
- Add a problem that can happen again to [docs/debugging.md](docs/debugging.md).
- Record a choice that is hard to undo as a file in `docs/decisions/`.

## Checks

```sh
npm run check   # style, complexity, types, production build and tests
make e2e api=http://127.0.0.1:8100   # the built app in a real browser, on a server from `make try`
npm run fix     # corrects formatting and simple problems
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
