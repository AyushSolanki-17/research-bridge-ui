# Appearance

A person chooses one of eight colour sets, and light, dark or the computer's setting, at `/settings/appearance`.

## How it works

[`theme.ts`](../../src/features/appearance/data/theme.ts) saves the choice and puts its classes on the page. A short script from the same file runs before the first paint. The colours are in [`themes.css`](../../src/styles/themes.css).

## Rules and limits

- The choice is kept in this browser only. When the browser forbids saving, the screen says so.
- The default is Graphite and the computer's light or dark setting.

## Checks

There are no automated tests for this screen yet. By hand: choose each set in light and dark, then reload.
