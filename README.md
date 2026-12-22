# Research Bridge UI

**A clean web app to search academic papers and explore their citations.** Built with React, TypeScript and Vite.

[![Check](https://github.com/AyushSolanki-17/research-bridge-ui/actions/workflows/check.yml/badge.svg)](https://github.com/AyushSolanki-17/research-bridge-ui/actions/workflows/check.yml)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

![Search results for "graph neural networks"](docs/images/search.png)

## What you can do

- **Search** by title, topic or DOI.
- **Read** a paper's abstract and open its free copy or publisher page.
- **Follow citations** to the papers it cites and the papers that cite it.
- **Share a page.** The address holds the search or paper, so links and the Back button work.
- **See the limits.** Unknown values and missing references are shown as such.

![A paper page with its abstract and citation lists](docs/images/paper.png)

## Quick start

You need Node 24 or newer, and [Research Bridge AI](https://github.com/AyushSolanki-17/research-bridge-ai) running on port 8000.

```sh
git clone https://github.com/AyushSolanki-17/research-bridge-ui.git
cd research-bridge-ui
npm install
npm run dev
```

Open http://localhost:5173. Requests to `/api` go to the backend.

`npm run build` creates the `dist` folder. The backend can serve it when its `WEB_DIR` points there.

## Develop

```sh
make          # list the short commands
make check    # lint, build and tests
```

## Learn more

[How it works](docs/README.md) · [Architecture](docs/architecture.md) · [Plan](docs/plan.md) · [Instructions for coding agents](AGENTS.md)

Paper data comes from [OpenAlex](https://openalex.org). A citation means one paper refers to another, not that it agrees with it.

## License

[Apache-2.0](LICENSE)
