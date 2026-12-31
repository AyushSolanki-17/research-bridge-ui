# Research Bridge UI

**A clean web app to search academic papers and explore their citations.** Built with React, TypeScript and Next.js.

[![Check](https://github.com/AyushSolanki-17/research-bridge-ui/actions/workflows/check.yml/badge.svg)](https://github.com/AyushSolanki-17/research-bridge-ui/actions/workflows/check.yml)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)

![A project board with tickets in four columns](docs/images/board.png)

## What you can do

- **Find papers** by title, topic or DOI, and follow what they cite and who cites them.
- **Keep projects** with a goal, milestones and deadlines.
- **Move tickets** across a board, and order them into sprints.
- **See what waits for you** across all projects.
- **Choose how it looks**, in light or dark.

Unknown values and missing references are shown as such.

![A paper page with its abstract and the papers it cites](docs/images/paper.png)

## Quick start

You need Node 24 or newer, and [Research Bridge AI](https://github.com/AyushSolanki-17/research-bridge-ai) running with `make workspace` (port 8000).

```sh
git clone https://github.com/AyushSolanki-17/research-bridge-ui.git
cd research-bridge-ui
npm install
npm run dev
```

Open http://localhost:3000. For a production build, run `npm run build` and `npm start`.

There is no sign-in yet, so the app is only for your own computer.

## Develop

```sh
make          # list the short commands
make check    # lint, build and tests
```

## Learn more

[How it works](docs/README.md) · [Architecture](docs/architecture.md) · [Plan](docs/plan.md) · [Instructions for coding agents](AGENTS.md)

Paper data comes from [OpenAlex](https://openalex.org). A citation means one paper refers to another, not that it agrees with it.

## License

[PolyForm Shield 1.0.0](LICENSE). You may use, change and self-host it, including at work, but not to provide a product that competes with it. The source is available, but this is not an open-source licence. Versions published earlier under Apache-2.0 stay under Apache-2.0.
