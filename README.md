# Research Bridge UI

A web app to find papers and follow their citations. It uses React, TypeScript and Vite.

## Run

Start [Research Bridge AI](https://github.com/AyushSolanki-17/research-bridge-ai) on port 8000. Then, with Node 24 or newer:

```sh
npm install
npm run dev
```

Open http://localhost:5173. Requests to `/api` go to the backend.

`npm run build` creates the `dist` folder. The backend can serve it when its `WEB_DIR` points there.

Run `make` to list the short commands, such as `make setup`, `make dev` and `make check`.

## Learn more

[How it works](docs/README.md) · [Plan](docs/plan.md) · [Instructions for coding agents](AGENTS.md)
